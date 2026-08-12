from __future__ import annotations

import argparse
import gc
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
    diagnostic_sheet,
    largest_foreground_mask,
    resize_float,
    sha256,
    smoothstep,
)


def fast_guided_filter(
    guide_full: np.ndarray,
    source_full: np.ndarray,
    radius_full: int,
    epsilon: float,
    subsample: int = 2,
) -> np.ndarray:
    """Fast guided filter with high-resolution edge reconstruction.

    Coefficients are estimated at half resolution for memory efficiency, then
    applied to the full-resolution guide so seams and printed edges remain at
    their original pixel coordinates.
    """
    h, w = guide_full.shape
    size = (max(2, w // subsample), max(2, h // subsample))
    guide = resize_float(guide_full, size, Image.Resampling.LANCZOS)
    source = resize_float(source_full, size, Image.Resampling.LANCZOS)
    radius = max(2, round(radius_full / subsample))
    window = 2 * radius + 1

    mean_i = ndi.uniform_filter(guide, size=window, mode="reflect")
    mean_p = ndi.uniform_filter(source, size=window, mode="reflect")
    corr_i = ndi.uniform_filter(guide * guide, size=window, mode="reflect")
    corr_ip = ndi.uniform_filter(guide * source, size=window, mode="reflect")
    variance_i = corr_i - mean_i * mean_i
    covariance_ip = corr_ip - mean_i * mean_p
    a = covariance_ip / (variance_i + epsilon)
    b = mean_p - a * mean_i
    mean_a = ndi.uniform_filter(a, size=window, mode="reflect")
    mean_b = ndi.uniform_filter(b, size=window, mode="reflect")
    del guide, source, mean_i, mean_p, corr_i, corr_ip, variance_i, covariance_ip, a, b
    gc.collect()

    full_a = resize_float(mean_a, (w, h), Image.Resampling.BICUBIC)
    full_b = resize_float(mean_b, (w, h), Image.Resampling.BICUBIC)
    result = full_a * guide_full + full_b
    return result.astype(np.float32)


def natural_retouch_weight(lightness: np.ndarray, garment: np.ndarray) -> tuple[np.ndarray, dict]:
    distance = ndi.distance_transform_edt(garment)
    boundary = smoothstep(5.0, 25.0, distance)
    tone = smoothstep(39.0, 49.0, lightness) * (1.0 - smoothstep(86.0, 95.0, lightness))

    # Only identity-critical dark marks get explicit protection. Seam relief is
    # preserved by the guided filter itself, avoiding halo-producing edge masks.
    identity = (lightness < 43.0) & garment
    identity = ndi.maximum_filter(identity.astype(np.float32), size=11)
    identity = np.clip(ndi.gaussian_filter(identity, sigma=2.5), 0.0, 1.0)
    weight = garment.astype(np.float32) * boundary * tone * (1.0 - identity)
    weight = np.clip(ndi.gaussian_filter(weight, sigma=1.4), 0.0, 1.0)
    return weight, {
        "retouchablePixels": int(np.count_nonzero(weight > 0.50)),
        "protectedIdentityPixels": int(np.count_nonzero(identity > 0.50)),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Industrial guided surface cleanup v17")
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
    guide = lab[:, :, 0]
    weight, weight_stats = natural_retouch_weight(guide, garment)
    Image.fromarray(np.uint8(np.clip(weight * 255.0, 0, 255)), mode="L").save(
        output_dir / "diagnostic-v17-retouch-weight.png"
    )

    variants = [
        {
            "id": "E",
            "label": "引导洁净-平衡光泽",
            "passes": [(34, 28.0), (78, 76.0)],
            "lightness_strength": 0.88,
            "chroma_radius": 72,
            "chroma_epsilon": 70.0,
            "chroma_strength": 0.90,
            "a_shift": -0.18,
            "b_shift": 1.20,
        },
        {
            "id": "F",
            "label": "引导洁净-工业超净",
            "passes": [(42, 42.0), (112, 125.0)],
            "lightness_strength": 0.96,
            "chroma_radius": 100,
            "chroma_epsilon": 110.0,
            "chroma_strength": 0.97,
            "a_shift": -0.24,
            "b_shift": 1.50,
        },
    ]
    record = {
        "createdAt": datetime.now(timezone.utc).astimezone().isoformat(),
        "source": str(source_path),
        "sourceSha256": sha256(source_path),
        "dimensions": {"width": source_image.width, "height": source_image.height},
        "method": "multi-pass fast guided filtering in Lab with high-resolution edge reconstruction",
        "weightStatistics": weight_stats,
        "invariants": [
            "no generation, redraw, rescale or spatial warp",
            "full-resolution guide restores seam and print edges at original coordinates",
            "dark identity marks protected",
            "garment silhouette and studio background unchanged",
        ],
        "variants": [],
    }

    grad_before = ndi.gaussian_gradient_magnitude(guide, sigma=1.2)
    structural = (grad_before > 0.72) & garment
    flat_eval = (weight > 0.75) & (grad_before < 0.28)
    for variant in variants:
        target_l = guide.copy()
        for radius, epsilon in variant["passes"]:
            target_l = fast_guided_filter(guide, target_l, radius, epsilon)
        out_l = guide * (1.0 - weight * variant["lightness_strength"])
        out_l += target_l * (weight * variant["lightness_strength"])

        out_chroma = []
        for channel_index, shift in ((1, variant["a_shift"]), (2, variant["b_shift"])):
            target_c = fast_guided_filter(
                guide, lab[:, :, channel_index],
                variant["chroma_radius"], variant["chroma_epsilon"],
            )
            alpha = weight * variant["chroma_strength"]
            channel = lab[:, :, channel_index] * (1.0 - alpha) + (target_c + shift) * alpha
            out_chroma.append(channel.astype(np.float32))

        cleaned = lab.copy()
        cleaned[:, :, 0] = np.clip(out_l, 0.0, 100.0)
        cleaned[:, :, 1] = out_chroma[0]
        cleaned[:, :, 2] = out_chroma[1]
        out_rgb = np.clip(color.lab2rgb(cleaned), 0.0, 1.0)
        out_image = Image.fromarray(np.uint8(np.round(out_rgb * 255.0)), mode="RGB")
        output_path = output_dir / f"中灰_工业级引导洁净面料_待确认_v17{variant['id']}.png"
        out_image.save(output_path, compress_level=6)
        sheet_path = output_dir / f"diagnostic-v17{variant['id']}-100pct-comparison.jpg"
        diagnostic_sheet(source_image, out_image, sheet_path, f"v17{variant['id']}")

        grad_after = ndi.gaussian_gradient_magnitude(cleaned[:, :, 0], sigma=1.2)
        residual_before = guide - ndi.gaussian_filter(guide, sigma=18.0)
        residual_after = cleaned[:, :, 0] - ndi.gaussian_filter(cleaned[:, :, 0], sigma=18.0)
        rms_before = float(np.sqrt(np.mean(np.square(residual_before[flat_eval]))))
        rms_after = float(np.sqrt(np.mean(np.square(residual_after[flat_eval]))))
        details = {
            "id": variant["id"],
            "label": variant["label"],
            "parameters": variant,
            "output": str(output_path),
            "outputSha256": sha256(output_path),
            "diagnosticSheet": str(sheet_path),
            "metrics": {
                "flatFieldResidualReductionPercent": (1.0 - rms_after / max(rms_before, 1e-6)) * 100.0,
                "structuralGradientRatio": float(np.mean(grad_after[structural]) / max(np.mean(grad_before[structural]), 1e-6)),
                "meanAbsoluteLightnessChange": float(np.mean(np.abs(cleaned[:, :, 0] - guide)[garment])),
                "p99AbsoluteLightnessChange": float(np.percentile(np.abs(cleaned[:, :, 0] - guide)[garment], 99)),
                "outputMedianLab": [float(x) for x in np.median(cleaned[garment], axis=0)],
            },
        }
        record["variants"].append(details)
        print(json.dumps(details, ensure_ascii=False, indent=2))

    record_path = output_dir / "V17-INDUSTRIAL-GUIDED-CLEANUP-RECORD.json"
    record_path.write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Record: {record_path}")


if __name__ == "__main__":
    main()
