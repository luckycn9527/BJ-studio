from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage import color

sys.path.insert(0, str(Path(__file__).resolve().parent))
from run_t6065_industrial_fabric_cleanup_v15 import (  # noqa: E402
    clean_channel,
    diagnostic_sheet,
    largest_foreground_mask,
    sha256,
    smoothstep,
)


def isolated_bright_defects(lightness: np.ndarray, garment: np.ndarray) -> np.ndarray:
    local = ndi.gaussian_filter(lightness, sigma=7.0)
    candidates = (lightness - local > 1.15) & garment
    labels, count = ndi.label(candidates)
    if count == 0:
        return np.zeros_like(lightness, dtype=np.float32)
    sizes = np.bincount(labels.ravel())
    keep = np.zeros(count + 1, dtype=bool)
    # Isolated AI sparkle/snow spots are compact. Long seam highlights form
    # larger connected structures and are not forced into the cleanup region.
    keep[1:] = (sizes[1:] >= 3) & (sizes[1:] <= 1800)
    defects = keep[labels]
    defects = ndi.maximum_filter(defects.astype(np.float32), size=13)
    return np.clip(ndi.gaussian_filter(defects, sigma=2.5), 0.0, 1.0)


def refined_weight(lightness: np.ndarray, garment: np.ndarray) -> tuple[np.ndarray, dict]:
    grad = ndi.gaussian_gradient_magnitude(lightness, sigma=1.2)
    local = ndi.gaussian_filter(lightness, sigma=5.0)

    # Real construction lines have a dark side relative to their immediate
    # neighborhood. This protects seam/stitch/pocket/placket relief without
    # mistakenly protecting isolated bright contamination.
    dark_line = ((local - lightness) > 1.10) & (grad > 0.30) & garment
    line_halo = ndi.maximum_filter(dark_line.astype(np.float32), size=19)
    line_halo = np.clip(ndi.gaussian_filter(line_halo, sigma=3.2), 0.0, 1.0)

    identity_dark = (lightness < 43.0) & garment
    identity_halo = ndi.maximum_filter(identity_dark.astype(np.float32), size=17)
    identity_halo = np.clip(ndi.gaussian_filter(identity_halo, sigma=3.0), 0.0, 1.0)

    boundary_distance = ndi.distance_transform_edt(garment)
    boundary_safe = smoothstep(5.0, 28.0, boundary_distance)
    midtone = smoothstep(40.0, 50.0, lightness) * (1.0 - smoothstep(84.0, 94.0, lightness))
    base = garment.astype(np.float32) * boundary_safe * midtone
    base *= (1.0 - line_halo) * (1.0 - identity_halo)

    bright_defects = isolated_bright_defects(lightness, garment)
    # Force compact bright contaminants into the retouch mask, except directly
    # on identity marks or at the garment silhouette.
    forced = bright_defects * boundary_safe * (1.0 - identity_halo)
    weight = np.maximum(base, forced)
    weight = np.clip(ndi.gaussian_filter(weight, sigma=1.0), 0.0, 1.0)
    stats = {
        "gradientPercentiles": {
            "p50": float(np.percentile(grad[garment], 50)),
            "p90": float(np.percentile(grad[garment], 90)),
            "p99": float(np.percentile(grad[garment], 99)),
        },
        "retouchablePixels": int(np.count_nonzero(weight > 0.50)),
        "protectedDarkLinePixels": int(np.count_nonzero(line_halo > 0.50)),
        "protectedIdentityPixels": int(np.count_nonzero(identity_halo > 0.50)),
        "forcedBrightDefectPixels": int(np.count_nonzero(forced > 0.50)),
    }
    return weight, stats


def main() -> None:
    parser = argparse.ArgumentParser(description="Industrial garment surface cleanup v16")
    parser.add_argument("--input", required=True)
    parser.add_argument("--output-dir", required=True)
    args = parser.parse_args()

    source_path = Path(args.input).resolve()
    output_dir = Path(args.output_dir).resolve()
    output_dir.mkdir(parents=True, exist_ok=True)
    source_image = Image.open(source_path).convert("RGB")
    rgb = np.asarray(source_image, dtype=np.float32) / 255.0
    garment = largest_foreground_mask(rgb)
    lab = color.rgb2lab(rgb).astype(np.float32)
    weight, weight_stats = refined_weight(lab[:, :, 0], garment)
    Image.fromarray(np.uint8(np.clip(weight * 255.0, 0, 255)), mode="L").save(
        output_dir / "diagnostic-v16-retouch-weight.png"
    )

    variants = [
        {
            "id": "C",
            "label": "工业深清-保留曲率",
            "sigma_small": 24.0,
            "sigma_large": 168.0,
            "l_mid_remove": 0.985,
            "l_fine_gain": 0.34,
            "c_mid_remove": 0.985,
            "c_fine_gain": 0.12,
            "a_shift": -0.22,
            "b_shift": 1.45,
        },
        {
            "id": "D",
            "label": "工业超净-平整尼龙",
            "sigma_small": 31.0,
            "sigma_large": 218.0,
            "l_mid_remove": 0.998,
            "l_fine_gain": 0.16,
            "c_mid_remove": 0.998,
            "c_fine_gain": 0.06,
            "a_shift": -0.28,
            "b_shift": 1.65,
        },
    ]
    record = {
        "createdAt": datetime.now(timezone.utc).astimezone().isoformat(),
        "source": str(source_path),
        "sourceSha256": sha256(source_path),
        "dimensions": {"width": source_image.width, "height": source_image.height},
        "method": "identity-locked Lab frequency reconstruction with dark-line protection and isolated bright-defect rejection",
        "weightStatistics": weight_stats,
        "invariants": [
            "pixel coordinates and output dimensions unchanged",
            "no generative redraw and no geometry warp",
            "logos, text, snaps, badge, pocket and placket protected by identity/dark-line masks",
            "background excluded",
        ],
        "variants": [],
    }

    interior = weight > 0.72
    original_grad = ndi.gaussian_gradient_magnitude(lab[:, :, 0], sigma=1.2)
    structural = (((ndi.gaussian_filter(lab[:, :, 0], sigma=5.0) - lab[:, :, 0]) > 1.10)
                  & (original_grad > 0.30) & garment)
    for variant in variants:
        cleaned = lab.copy()
        channels = []
        decompositions = []
        for channel_index, mid_key, fine_key, shift_key in (
            (0, "l_mid_remove", "l_fine_gain", None),
            (1, "c_mid_remove", "c_fine_gain", "a_shift"),
            (2, "c_mid_remove", "c_fine_gain", "b_shift"),
        ):
            result, mid_band, fine = clean_channel(
                lab[:, :, channel_index], garment, weight,
                variant["sigma_small"], variant["sigma_large"],
                variant[mid_key], variant[fine_key], variant[shift_key] if shift_key else 0.0,
            )
            channels.append(result)
            decompositions.append((mid_band, fine))
        cleaned[:, :, 0] = np.clip(channels[0], 0.0, 100.0)
        cleaned[:, :, 1] = channels[1]
        cleaned[:, :, 2] = channels[2]
        out_rgb = np.clip(color.lab2rgb(cleaned), 0.0, 1.0)
        out_image = Image.fromarray(np.uint8(np.round(out_rgb * 255.0)), mode="RGB")
        output_path = output_dir / f"中灰_工业级超净尼龙面料_待确认_v16{variant['id']}.png"
        out_image.save(output_path, compress_level=6)
        sheet_path = output_dir / f"diagnostic-v16{variant['id']}-100pct-comparison.jpg"
        diagnostic_sheet(source_image, out_image, sheet_path, f"v16{variant['id']}")

        mid_band = decompositions[0][0]
        mid_before = float(np.sqrt(np.mean(np.square(mid_band[interior]))))
        mid_predicted = mid_band * (1.0 - variant["l_mid_remove"] * weight)
        mid_after = float(np.sqrt(np.mean(np.square(mid_predicted[interior]))))
        after_grad = ndi.gaussian_gradient_magnitude(cleaned[:, :, 0], sigma=1.2)
        edge_ratio = float(np.mean(after_grad[structural]) / max(np.mean(original_grad[structural]), 1e-6))
        details = {
            "id": variant["id"],
            "label": variant["label"],
            "parameters": variant,
            "output": str(output_path),
            "outputSha256": sha256(output_path),
            "diagnosticSheet": str(sheet_path),
            "metrics": {
                "midBandReductionPercent": (1.0 - mid_after / max(mid_before, 1e-6)) * 100.0,
                "protectedStructuralGradientRatio": edge_ratio,
                "meanAbsoluteLightnessChange": float(np.mean(np.abs(cleaned[:, :, 0] - lab[:, :, 0])[garment])),
                "p99AbsoluteLightnessChange": float(np.percentile(np.abs(cleaned[:, :, 0] - lab[:, :, 0])[garment], 99)),
                "outputMedianLab": [float(x) for x in np.median(cleaned[garment], axis=0)],
            },
        }
        record["variants"].append(details)
        print(json.dumps(details, ensure_ascii=False, indent=2))

    record_path = output_dir / "V16-INDUSTRIAL-CLEANUP-RECORD.json"
    record_path.write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Record: {record_path}")


if __name__ == "__main__":
    main()
