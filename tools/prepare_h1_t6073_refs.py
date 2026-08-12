from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageOps


SOURCE_ROOT = Path(r"C:\Users\admin\Downloads\平铺\（T-6073）X2602420038FT")
OLD_STATIC = Path(
    r"D:\workspace\BJ-studio\output\flatlay-pilot-20260805\02-results\（T-6073）X2602420038FT\晶蓝色\正面静物白底_4K.png"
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
    crystal = SOURCE_ROOT / "X2602420038FT晶蓝色"
    pink = SOURCE_ROOT / "X2602420038FT巴黎粉"
    beige = SOURCE_ROOT / "X2602420038FT柔米色"
    black = SOURCE_ROOT / "X2602420038FT黑色"
    inputs = {
        "crystal-front-primary.jpg": crystal / "2026 6 23 雪中飞38242.jpg",
        "crystal-left-front.jpg": crystal / "1.jpg",
        "crystal-back.jpg": crystal / "15.jpg",
        "crystal-hood-worn.jpg": crystal / "2.jpg",
        "old-static-structure.jpg": OLD_STATIC,
        "pink-front.jpg": pink / "2026 6 23 雪中飞37928已修.jpg",
        "pink-color-detail.jpg": pink / "1+50.jpg",
        "beige-front.jpg": beige / "2026 6 23 雪中飞39879.jpg",
        "beige-color-detail.jpg": beige / "2.jpg",
        "black-front.jpg": black / "2026 6 23 雪中飞39710.jpg",
        "black-color-detail.jpg": black / "4.jpg",
    }
    missing = [str(source) for source in inputs.values() if not source.is_file()]
    if missing:
        raise FileNotFoundError("Missing reference files:\n" + "\n".join(missing))
    for name, source in inputs.items():
        save_optimized(source, output_dir / name)

    save_crop(
        crystal / "2026 6 23 雪中飞38242.jpg",
        output_dir / "crystal-material-front-baffle.jpg",
        (0.25, 0.25, 0.78, 0.72),
    )
    save_crop(
        crystal / "1.jpg",
        output_dir / "crystal-material-nylon-seam.jpg",
        (0.25, 0.22, 0.80, 0.76),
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
