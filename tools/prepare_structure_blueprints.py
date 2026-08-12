from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter


RUN_ROOT = Path(r"D:\workspace\BJ-studio\output\flatlay-pilot-20260805\06-true-h1-clean")


def make_blueprint(source: Path, target: Path) -> None:
    image = Image.open(source).convert("RGB")
    rgb = np.asarray(image, dtype=np.float32)
    gray = np.asarray(image.convert("L"), dtype=np.float32)

    # The generated masters use a near-white background. This mask keeps the
    # garment silhouette while excluding the seamless background and halo.
    distance_from_white = np.max(255.0 - rgb, axis=2)
    chroma = np.max(rgb, axis=2) - np.min(rgb, axis=2)
    foreground = (distance_from_white > 9.0) | (chroma > 7.0)
    foreground_image = Image.fromarray((foreground.astype(np.uint8) * 255), "L")
    foreground_image = foreground_image.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(3))
    foreground = np.asarray(foreground_image) > 127

    # Use only meaningful geometric gradients. Subtle cloudy/marbled tonal
    # variation remains below the threshold and therefore cannot enter the
    # structure reference.
    gx = np.zeros_like(gray)
    gy = np.zeros_like(gray)
    gx[:, 1:-1] = np.abs(gray[:, 2:] - gray[:, :-2]) * 0.5
    gy[1:-1, :] = np.abs(gray[2:, :] - gray[:-2, :]) * 0.5
    magnitude = np.hypot(gx, gy)
    edge_strength = np.clip((magnitude - 5.0) * 7.0, 0.0, 170.0)

    blueprint = np.full((*gray.shape, 3), 255.0, dtype=np.float32)
    neutral_fill = 222.0
    blueprint[foreground] = neutral_fill
    line_value = np.clip(neutral_fill - edge_strength, 46.0, neutral_fill)
    for channel in range(3):
        blueprint[..., channel] = np.where(foreground, line_value, blueprint[..., channel])

    # Keep only truly dark product details (zippers, badges, hardware and text)
    # in neutral grayscale. This retains construction evidence without carrying
    # any shell color or surface shading from the generated master.
    # A dark or saturated shell must still become neutral; otherwise black and
    # mineral-blue garments would carry the whole old surface into the
    # blueprint. Preserve dark information only where a real geometric edge is
    # present (zipper teeth, badge outlines, hardware rims and printed marks).
    dark_detail = foreground & (gray < 125.0) & (edge_strength > 24.0)
    detail_value = np.clip(118.0 - edge_strength * 0.42, 28.0, 116.0)
    for channel in range(3):
        blueprint[..., channel] = np.where(dark_detail, detail_value, blueprint[..., channel])

    target.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(np.clip(blueprint, 0, 255).astype(np.uint8), "RGB").save(
        target, "JPEG", quality=94, optimize=True, progressive=True
    )


def main() -> None:
    ids = (sys.argv[1] if len(sys.argv) > 1 else "T-6014,T-6016,T-6029,T-6037,T-6065,T-6073,T-6074").split(",")
    for job_id in ids:
        job_id = job_id.strip()
        if not job_id:
            continue
        source = RUN_ROOT / "references" / job_id / "01-structure-only.jpg"
        target = RUN_ROOT / "references" / job_id / "00-structure-blueprint.jpg"
        make_blueprint(source, target)
        print(f"{job_id}|{target}|{target.stat().st_size}")


if __name__ == "__main__":
    main()
