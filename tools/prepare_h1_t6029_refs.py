from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageOps


SOURCE_ROOT = Path(r"C:\Users\admin\Downloads\平铺\（T-6029）X260247818FWXT")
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
    gray = SOURCE_ROOT / "X260247818FWXT灰色"
    pink = SOURCE_ROOT / "X260247818FWXT密斯粉"
    blue = SOURCE_ROOT / "X260247818FWXT普鲁士蓝"
    black = SOURCE_ROOT / "X260247818FWXT黑色"
    inputs = {
        "gray-front-primary.jpg": gray / "20260628-雪中飞- 1603.jpg",
        "gray-left-front.jpg": gray / "20260628-雪中飞- 1622.jpg",
        "gray-back.jpg": gray / "20260628-雪中飞- 1696.jpg",
        "gray-hood-detail.jpg": gray / "20260628-雪中飞- 1702.jpg",
        "pink-front.jpg": pink / "20260628-雪中飞- 1744.jpg",
        "pink-left-front.jpg": pink / "20260628-雪中飞- 1758.jpg",
        "blue-front.jpg": blue / "20260628-雪中飞- 1872.jpg",
        "blue-left-front.jpg": blue / "20260628-雪中飞- 1887.jpg",
        "black-front.jpg": black / "20260628-雪中飞- 2175.jpg",
        "black-left-front.jpg": black / "20260628-雪中飞- 2184.jpg",
        "hood-down-layout-style.jpg": HOOD_DOWN_STYLE,
    }
    missing = [str(source) for source in inputs.values() if not source.is_file()]
    if missing:
        raise FileNotFoundError("Missing reference files:\n" + "\n".join(missing))
    for name, source in inputs.items():
        save_optimized(source, output_dir / name)

    save_crop(gray / "20260628-雪中飞- 1622.jpg", output_dir / "gray-material-front-baffle.jpg", (0.18, 0.22, 0.78, 0.68))
    save_crop(gray / "20260628-雪中飞- 1702.jpg", output_dir / "gray-material-nylon-seam.jpg", (0.14, 0.18, 0.82, 0.70))
    save_crop(gray / "20260628-雪中飞- 1622.jpg", output_dir / "gray-badge-pocket-detail.jpg", (0.25, 0.18, 0.96, 0.76))
    save_crop(pink / "20260628-雪中飞- 1758.jpg", output_dir / "pink-color-swatch.jpg", (0.14, 0.18, 0.88, 0.70))
    save_crop(blue / "20260628-雪中飞- 1887.jpg", output_dir / "blue-color-swatch.jpg", (0.14, 0.18, 0.88, 0.70))
    save_crop(black / "20260628-雪中飞- 2184.jpg", output_dir / "black-color-swatch.jpg", (0.14, 0.18, 0.88, 0.70))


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
