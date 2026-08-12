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
    diagnostic_sheet,
    largest_foreground_mask,
    normalized_gaussian,
    sha256,
    smoothstep,
)


def main() -> None:
    parser = argparse.ArgumentParser(description="Clean nylon broad-luster finishing v18")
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
    lightness = lab[:, :, 0]

    mask = garment.astype(np.float32)
    medium_shape = normalized_gaussian(lightness, mask, sigma_full=54.0)
    broad_shape = normalized_gaussian(lightness, mask, sigma_full=205.0)
    # This band contains baffle curvature and wide studio-light rolloff only.
    # Fine texture and stain frequencies are excluded by construction.
    clean_luster_band = np.clip(medium_shape - broad_shape, -5.5, 5.5)

    distance = ndi.distance_transform_edt(garment)
    boundary = smoothstep(7.0, 34.0, distance)
    midtone = smoothstep(42.0, 51.0, lightness) * (1.0 - smoothstep(82.0, 92.0, lightness))
    finish_weight = mask * boundary * midtone
    finish_weight = np.clip(ndi.gaussian_filter(finish_weight, sigma=2.0), 0.0, 1.0)

    variants = [
        {"id": "G", "label": "超净尼龙-自然微光", "shape_gain": 0.18, "contrast": 1.008},
        {"id": "H", "label": "超净尼龙-清晰曲面光", "shape_gain": 0.27, "contrast": 1.014},
    ]
    garment_median = float(np.median(lightness[garment]))
    record = {
        "createdAt": datetime.now(timezone.utc).astimezone().isoformat(),
        "source": str(source_path),
        "sourceSha256": sha256(source_path),
        "dimensions": {"width": source_image.width, "height": source_image.height},
        "method": "stain-free medium-to-broad luminance band shaping on the accepted clean base",
        "lusterBand": {"mediumSigma": 54.0, "broadSigma": 205.0, "clipLab": 5.5},
        "invariants": [
            "no generative model and no original polluted texture reintroduced",
            "no geometry, seam, print, pocket or hardware displacement",
            "luster is continuous low-frequency shading only; no point highlights",
            "background unchanged",
        ],
        "variants": [],
    }

    for variant in variants:
        target_l = lightness + clean_luster_band * variant["shape_gain"]
        target_l = garment_median + (target_l - garment_median) * variant["contrast"]
        out_l = lightness * (1.0 - finish_weight) + target_l * finish_weight
        cleaned = lab.copy()
        cleaned[:, :, 0] = np.clip(out_l, 0.0, 100.0)
        out_rgb = np.clip(color.lab2rgb(cleaned), 0.0, 1.0)
        out_image = Image.fromarray(np.uint8(np.round(out_rgb * 255.0)), mode="RGB")
        output_path = output_dir / f"中灰_工业级超净微光尼龙_待确认_v18{variant['id']}.png"
        out_image.save(output_path, compress_level=6)
        sheet_path = output_dir / f"diagnostic-v18{variant['id']}-100pct-comparison.jpg"
        diagnostic_sheet(source_image, out_image, sheet_path, f"v18{variant['id']}")
        delta = np.abs(out_l - lightness)
        details = {
            "id": variant["id"],
            "label": variant["label"],
            "parameters": variant,
            "output": str(output_path),
            "outputSha256": sha256(output_path),
            "diagnosticSheet": str(sheet_path),
            "metrics": {
                "meanAbsoluteLightnessChange": float(np.mean(delta[garment])),
                "p99AbsoluteLightnessChange": float(np.percentile(delta[garment], 99)),
                "maximumAbsoluteLightnessChange": float(np.max(delta[garment])),
            },
        }
        record["variants"].append(details)
        print(json.dumps(details, ensure_ascii=False, indent=2))

    record_path = output_dir / "V18-CLEAN-NYLON-LUSTER-RECORD.json"
    record_path.write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Record: {record_path}")


if __name__ == "__main__":
    main()
