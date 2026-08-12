from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageOps


SOURCE_ROOT = Path(r"C:\Users\admin\Downloads\平铺\（T-6016）X2602419238FWXT")
HOOD_DOWN_STYLE = Path(r"D:\workspace\BJ-studio\output\X2602420042FT\天青蓝_正面静物白底_H1_4K.png")


def save_optimized(source: Path, target: Path, max_edge: int = 3000, quality: int = 94) -> None:
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened).convert("RGB")
        image.thumbnail((max_edge, max_edge), Image.Resampling.LANCZOS)
        target.parent.mkdir(parents=True, exist_ok=True)
        image.save(target, "JPEG", quality=quality, subsampling=0, optimize=True)


def save_crop(source: Path, target: Path, box: tuple[float, float, float, float]) -> None:
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened).convert("RGB")
        width, height = image.size
        crop = image.crop((
            round(width * box[0]), round(height * box[1]),
            round(width * box[2]), round(height * box[3]),
        ))
        crop.thumbnail((2400, 2400), Image.Resampling.LANCZOS)
        target.parent.mkdir(parents=True, exist_ok=True)
        crop.save(target, "JPEG", quality=95, subsampling=0, optimize=True)


def prepare_all(output_dir: Path) -> None:
    blue = SOURCE_ROOT / "X2602419238FWXT浅海蓝"
    pink = SOURCE_ROOT / "X2602419238FWXT樱花粉"
    black = SOURCE_ROOT / "X2602419238FWXT黑色"
    inputs = {
        "blue-front-primary.jpg": blue / "20260629-雪中飞- 397.jpg",
        "blue-left-front.jpg": blue / "20260629-雪中飞- 410.jpg",
        "blue-open-front.jpg": blue / "20260629-雪中飞- 479.jpg",
        "blue-hood-logo-detail.jpg": blue / "20260629-雪中飞- 499.jpg",
        "blue-back.jpg": blue / "4.jpg",
        "pink-front.jpg": pink / "20260629-雪中飞- 252.jpg",
        "pink-left-front.jpg": pink / "20260629-雪中飞- 266.jpg",
        "pink-back.jpg": pink / "20260629-雪中飞- 326.jpg",
        "black-front.jpg": black / "20260629-雪中飞- 103.jpg",
        "black-left-front.jpg": black / "20260629-雪中飞- 118.jpg",
        "black-back.jpg": black / "20260629-雪中飞- 1801.jpg",
        "hood-down-layout-style.jpg": HOOD_DOWN_STYLE,
    }
    missing = [str(source) for source in inputs.values() if not source.is_file()]
    if missing:
        raise FileNotFoundError("Missing reference files:\n" + "\n".join(missing))
    for name, source in inputs.items():
        save_optimized(source, output_dir / name)

    save_crop(blue / "20260629-雪中飞- 410.jpg", output_dir / "blue-material-front-baffle.jpg", (0.20, 0.18, 0.92, 0.70))
    save_crop(blue / "20260629-雪中飞- 499.jpg", output_dir / "blue-material-logo-seam.jpg", (0.08, 0.42, 0.92, 0.96))
    save_crop(blue / "20260629-雪中飞- 479.jpg", output_dir / "blue-zip-pocket-detail.jpg", (0.14, 0.18, 0.94, 0.82))
    save_crop(pink / "20260629-雪中飞- 266.jpg", output_dir / "pink-color-material.jpg", (0.14, 0.16, 0.90, 0.70))
    save_crop(pink / "20260629-雪中飞- 252.jpg", output_dir / "pink-front-color.jpg", (0.20, 0.14, 0.80, 0.68))
    save_crop(black / "20260629-雪中飞- 118.jpg", output_dir / "black-color-material.jpg", (0.14, 0.16, 0.90, 0.70))
    save_crop(black / "20260629-雪中飞- 103.jpg", output_dir / "black-front-color.jpg", (0.20, 0.14, 0.80, 0.68))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("output_dir", nargs="?", type=Path)
    parser.add_argument("--optimize-input", type=Path)
    parser.add_argument("--optimize-output", type=Path)
    parser.add_argument("--max-edge", type=int, default=3000)
    parser.add_argument("--quality", type=int, default=94)
    args = parser.parse_args()
    if args.optimize_input:
        if not args.optimize_output:
            parser.error("--optimize-output is required with --optimize-input")
        save_optimized(args.optimize_input, args.optimize_output, args.max_edge, args.quality)
        return
    if not args.output_dir:
        parser.error("output_dir is required")
    prepare_all(args.output_dir)


if __name__ == "__main__":
    main()
