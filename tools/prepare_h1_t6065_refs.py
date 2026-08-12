from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageOps


SOURCE_ROOT = Path(r"C:\Users\admin\Downloads\平铺\（T-6065）X2602419244FWXT")
OLD_STATIC = Path(
    r"D:\workspace\BJ-studio\output\flatlay-pilot-20260805\06-true-h1-clean\T-6065\gpt\result.png"
)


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
        crop = image.crop(
            (
                round(width * box[0]), round(height * box[1]),
                round(width * box[2]), round(height * box[3]),
            )
        )
        crop.thumbnail((2400, 2400), Image.Resampling.LANCZOS)
        target.parent.mkdir(parents=True, exist_ok=True)
        crop.save(target, "JPEG", quality=95, subsampling=0, optimize=True)


def prepare_all(output_dir: Path) -> None:
    gray = SOURCE_ROOT / "中灰"
    pink = SOURCE_ROOT / "灰粉色"
    blue = SOURCE_ROOT / "矿蓝色"
    black = SOURCE_ROOT / "黑色"
    inputs = {
        "gray-front-primary.jpg": gray / "20260629-雪中飞- 730.jpg",
        "gray-left-front.jpg": gray / "20260629-雪中飞- 738.jpg",
        "gray-open-construction.jpg": gray / "20260629-雪中飞- 789.jpg",
        "gray-back.jpg": gray / "20260629-雪中飞- 819.jpg",
        "gray-logo-material-detail.jpg": gray / "20260629-雪中飞- 857.jpg",
        "old-static-style.jpg": OLD_STATIC,
        "pink-front.jpg": pink / "20260629-雪中飞- 1249.jpg",
        "pink-color-detail.jpg": pink / "20260629-雪中飞- 1319.jpg",
        "blue-front.jpg": blue / "20260629-雪中飞- 1089.jpg",
        "blue-color-detail.jpg": blue / "20260629-雪中飞- 1241.jpg",
        "black-front.jpg": black / "20260629-雪中飞- 1413.jpg",
        "black-color-detail.jpg": black / "20260629-雪中飞- 1428.jpg",
    }
    missing = [str(source) for source in inputs.values() if not source.is_file()]
    if missing:
        raise FileNotFoundError("Missing reference files:\n" + "\n".join(missing))
    for name, source in inputs.items():
        save_optimized(source, output_dir / name)

    save_crop(
        gray / "20260629-雪中飞- 730.jpg",
        output_dir / "gray-material-front-baffle.jpg",
        (0.26, 0.34, 0.78, 0.74),
    )
    save_crop(
        gray / "20260629-雪中飞- 738.jpg",
        output_dir / "gray-material-nylon-seam.jpg",
        (0.30, 0.28, 0.78, 0.76),
    )
    save_crop(
        gray / "20260629-雪中飞- 789.jpg",
        output_dir / "gray-badge-logo-construction.jpg",
        (0.25, 0.28, 0.92, 0.80),
    )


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
