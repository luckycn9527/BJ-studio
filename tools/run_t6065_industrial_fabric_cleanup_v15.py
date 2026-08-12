from __future__ import annotations

import argparse
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
from skimage import color


def largest_foreground_mask(rgb: np.ndarray) -> np.ndarray:
    # The product is photographed on a near-white background. Keeping only the
    # largest connected non-white component prevents any correction from
    # touching the studio background.
    rough = np.min(rgb, axis=2) < 0.94
    rough = ndi.binary_closing(rough, iterations=3)
    labels, count = ndi.label(rough)
    if count == 0:
        raise RuntimeError("No foreground garment component detected")
    sizes = np.bincount(labels.ravel())
    sizes[0] = 0
    mask = labels == int(np.argmax(sizes))
    mask = ndi.binary_fill_holes(mask)
    return mask


def resize_float(field: np.ndarray, size: tuple[int, int], resample: int) -> np.ndarray:
    image = Image.fromarray(field.astype(np.float32), mode="F")
    return np.asarray(image.resize(size, resample=resample), dtype=np.float32)


def normalized_gaussian(
    field: np.ndarray,
    mask: np.ndarray,
    sigma_full: float,
    downsample: int = 4,
) -> np.ndarray:
    h, w = field.shape
    sw = max(2, w // downsample)
    sh = max(2, h // downsample)
    small_mask = resize_float(mask, (sw, sh), Image.Resampling.BILINEAR)
    small_value = resize_float(field * mask, (sw, sh), Image.Resampling.LANCZOS)
    sigma = max(0.5, sigma_full / downsample)
    numerator = ndi.gaussian_filter(small_value, sigma=sigma, mode="nearest")
    denominator = ndi.gaussian_filter(small_mask, sigma=sigma, mode="nearest")
    smooth = numerator / np.maximum(denominator, 0.025)
    return resize_float(smooth, (w, h), Image.Resampling.BICUBIC)


def smoothstep(low: float, high: float, values: np.ndarray) -> np.ndarray:
    x = np.clip((values - low) / (high - low), 0.0, 1.0)
    return x * x * (3.0 - 2.0 * x)


def protection_weight(lightness: np.ndarray, garment: np.ndarray) -> tuple[np.ndarray, dict]:
    # Strong gradients are seams, zipper/placket boundaries, pocket edges,
    # embroidery and badge details. They receive an expanded no-retouch halo.
    grad = ndi.gaussian_gradient_magnitude(lightness, sigma=1.25)
    edge_core = grad > 0.72
    edge_halo = ndi.maximum_filter(edge_core.astype(np.float32), size=17)
    edge_halo = np.clip(ndi.gaussian_filter(edge_halo, sigma=3.0), 0.0, 1.0)

    # Dark pixels carry identity-critical logos, text, snaps and inner layers.
    dark_core = lightness < 43.0
    dark_halo = ndi.maximum_filter(dark_core.astype(np.float32), size=15)
    dark_halo = np.clip(ndi.gaussian_filter(dark_halo, sigma=3.0), 0.0, 1.0)

    boundary_distance = ndi.distance_transform_edt(garment)
    boundary_safe = smoothstep(4.0, 24.0, boundary_distance)
    midtone = smoothstep(42.0, 51.0, lightness) * (1.0 - smoothstep(82.0, 92.0, lightness))
    weight = garment.astype(np.float32) * boundary_safe * midtone
    weight *= (1.0 - edge_halo) * (1.0 - dark_halo)
    weight = np.clip(ndi.gaussian_filter(weight, sigma=1.2), 0.0, 1.0)

    stats = {
        "gradient_percentiles": {
            "p50": float(np.percentile(grad[garment], 50)),
            "p90": float(np.percentile(grad[garment], 90)),
            "p99": float(np.percentile(grad[garment], 99)),
        },
        "retouchable_pixels": int(np.count_nonzero(weight > 0.50)),
        "protected_edge_pixels": int(np.count_nonzero(edge_halo > 0.50)),
        "protected_dark_pixels": int(np.count_nonzero(dark_halo > 0.50)),
    }
    return weight, stats


def clean_channel(
    channel: np.ndarray,
    garment: np.ndarray,
    weight: np.ndarray,
    sigma_small: float,
    sigma_large: float,
    mid_remove: float,
    fine_gain: float,
    shift: float = 0.0,
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    mask = garment.astype(np.float32)
    base_small = normalized_gaussian(channel, mask, sigma_small)
    base_large = normalized_gaussian(channel, mask, sigma_large)
    mid_band = base_small - base_large
    fine = channel - base_small
    target = base_large + mid_band * (1.0 - mid_remove) + fine * fine_gain + shift
    cleaned = channel * (1.0 - weight) + target * weight
    return cleaned.astype(np.float32), mid_band, fine


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def add_label(canvas: Image.Image, xy: tuple[int, int], text: str) -> None:
    draw = ImageDraw.Draw(canvas)
    try:
        font = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 28)
    except OSError:
        font = ImageFont.load_default()
    x, y = xy
    box = draw.textbbox((x, y), text, font=font)
    draw.rectangle((box[0] - 8, box[1] - 5, box[2] + 8, box[3] + 5), fill="white")
    draw.text((x, y), text, fill="black", font=font)


def diagnostic_sheet(before: Image.Image, after: Image.Image, output: Path, label: str) -> None:
    w, h = before.size
    crops = [
        (int(w * 0.20), int(h * 0.19), int(w * 0.80), int(h * 0.54)),
        (int(w * 0.22), int(h * 0.49), int(w * 0.78), int(h * 0.88)),
    ]
    pane_w = 900
    rows: list[Image.Image] = []
    for crop in crops:
        pair = []
        for image in (before, after):
            tile = image.crop(crop)
            target_h = round(tile.height * pane_w / tile.width)
            pair.append(tile.resize((pane_w, target_h), Image.Resampling.LANCZOS))
        row = Image.new("RGB", (pane_w * 2, pair[0].height), "white")
        row.paste(pair[0], (0, 0))
        row.paste(pair[1], (pane_w, 0))
        add_label(row, (18, 18), "处理前 100% 对照")
        add_label(row, (pane_w + 18, 18), f"{label} 处理后")
        rows.append(row)
    sheet = Image.new("RGB", (pane_w * 2, sum(row.height for row in rows)), "white")
    y = 0
    for row in rows:
        sheet.paste(row, (0, y))
        y += row.height
    sheet.save(output, quality=94, subsampling=0)


def main() -> None:
    parser = argparse.ArgumentParser(description="Industrial garment surface decontamination")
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
    weight, protect_stats = protection_weight(lab[:, :, 0], garment)

    # Two internal tests are archived. Variant B is intentionally stronger but
    # remains spatially locked: no geometry, seam, logo or hardware can move.
    variants = [
        {
            "id": "A",
            "label": "工业洁净-保守",
            "sigma_small": 15.0,
            "sigma_large": 92.0,
            "l_mid_remove": 0.82,
            "l_fine_gain": 0.86,
            "c_mid_remove": 0.88,
            "c_fine_gain": 0.42,
            "a_shift": -0.18,
            "b_shift": 1.10,
        },
        {
            "id": "B",
            "label": "工业洁净-深清",
            "sigma_small": 19.0,
            "sigma_large": 118.0,
            "l_mid_remove": 0.94,
            "l_fine_gain": 0.72,
            "c_mid_remove": 0.96,
            "c_fine_gain": 0.24,
            "a_shift": -0.25,
            "b_shift": 1.55,
        },
    ]

    mask_png = np.clip(weight * 255.0, 0, 255).astype(np.uint8)
    Image.fromarray(mask_png, mode="L").save(output_dir / "diagnostic-retouch-weight.png")

    record: dict = {
        "createdAt": datetime.now(timezone.utc).astimezone().isoformat(),
        "source": str(source_path),
        "sourceSha256": sha256(source_path),
        "dimensions": {"width": source_image.width, "height": source_image.height},
        "method": "masked multi-scale Lab frequency separation; structure-protected deterministic pixel processing",
        "invariants": [
            "no resampling or spatial warp in final output",
            "garment silhouette and hood geometry unchanged",
            "seams, placket, pockets, hardware, printed text and badges protected",
            "near-white background excluded from retouch",
        ],
        "protection": protect_stats,
        "variants": [],
    }

    original_l = lab[:, :, 0].copy()
    interior = weight > 0.72
    for variant in variants:
        cleaned = lab.copy()
        cleaned_l, mid_l, fine_l = clean_channel(
            lab[:, :, 0], garment, weight,
            variant["sigma_small"], variant["sigma_large"],
            variant["l_mid_remove"], variant["l_fine_gain"],
        )
        cleaned_a, _, _ = clean_channel(
            lab[:, :, 1], garment, weight,
            variant["sigma_small"], variant["sigma_large"],
            variant["c_mid_remove"], variant["c_fine_gain"], variant["a_shift"],
        )
        cleaned_b, _, _ = clean_channel(
            lab[:, :, 2], garment, weight,
            variant["sigma_small"], variant["sigma_large"],
            variant["c_mid_remove"], variant["c_fine_gain"], variant["b_shift"],
        )
        cleaned[:, :, 0] = np.clip(cleaned_l, 0.0, 100.0)
        cleaned[:, :, 1] = cleaned_a
        cleaned[:, :, 2] = cleaned_b
        out_rgb = np.clip(color.lab2rgb(cleaned), 0.0, 1.0)
        out_u8 = np.clip(np.round(out_rgb * 255.0), 0, 255).astype(np.uint8)
        out_image = Image.fromarray(out_u8, mode="RGB")
        output_path = output_dir / f"中灰_工业级洁净面料_待确认_v15{variant['id']}.png"
        out_image.save(output_path, compress_level=6)
        sheet_path = output_dir / f"diagnostic-v15{variant['id']}-100pct-comparison.jpg"
        diagnostic_sheet(source_image, out_image, sheet_path, f"v15{variant['id']}")

        grad_before = ndi.gaussian_gradient_magnitude(original_l, sigma=1.25)
        grad_after = ndi.gaussian_gradient_magnitude(cleaned_l, sigma=1.25)
        protected_edges = (grad_before > 0.72) & garment
        mid_rms = float(np.sqrt(np.mean(np.square(mid_l[interior])))) if np.any(interior) else 0.0
        predicted_mid_after = mid_l * (1.0 - variant["l_mid_remove"] * weight)
        mid_after_rms = float(np.sqrt(np.mean(np.square(predicted_mid_after[interior])))) if np.any(interior) else 0.0
        edge_ratio = float(np.mean(grad_after[protected_edges]) / max(np.mean(grad_before[protected_edges]), 1e-6))
        delta = np.abs(cleaned_l - original_l)
        details = {
            "id": variant["id"],
            "label": variant["label"],
            "parameters": variant,
            "output": str(output_path),
            "outputSha256": sha256(output_path),
            "diagnosticSheet": str(sheet_path),
            "metrics": {
                "interiorMidBandRmsBefore": mid_rms,
                "interiorMidBandRmsPredictedAfter": mid_after_rms,
                "interiorMidBandReductionPercent": (1.0 - mid_after_rms / max(mid_rms, 1e-6)) * 100.0,
                "protectedEdgeGradientRatio": edge_ratio,
                "meanAbsoluteLightnessChange": float(np.mean(delta[garment])),
                "p99AbsoluteLightnessChange": float(np.percentile(delta[garment], 99)),
                "outputMedianLab": [float(x) for x in np.median(cleaned[garment], axis=0)],
            },
        }
        record["variants"].append(details)
        print(json.dumps(details, ensure_ascii=False, indent=2))

    record_path = output_dir / "V15-INDUSTRIAL-CLEANUP-RECORD.json"
    record_path.write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Record: {record_path}")


if __name__ == "__main__":
    main()
