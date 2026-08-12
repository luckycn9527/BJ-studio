from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageOps


SOURCE_ROOT = Path(r"C:\Users\admin\Downloads\平铺\（T-6074）X2602420040FT")
STYLE_REFERENCE = Path(
    r"D:\workspace\BJ-studio\output\puffer-material-round3-20260805\05-best\BEST-H1-GPT-Nano-hybrid.png"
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
                round(width * box[0]),
                round(height * box[1]),
                round(width * box[2]),
                round(height * box[3]),
            )
        )
        crop.thumbnail((2400, 2400), Image.Resampling.LANCZOS)
        target.parent.mkdir(parents=True, exist_ok=True)
        crop.save(target, "JPEG", quality=95, subsampling=0, optimize=True)


def prepare_all(output_dir: Path) -> None:
    deep = SOURCE_ROOT / "X2602420040FT深梅紫"
    sky = SOURCE_ROOT / "X2602420040FT天青蓝"
    black = SOURCE_ROOT / "X2602420040FT黑色"

    inputs = {
        "deep-front-primary.jpg": deep / "2026 6 24 雪中飞41811.jpg",
        "deep-front-full.jpg": deep / "2.jpg",
        "deep-left-detail.jpg": deep / "4.jpg",
        "deep-side-open.jpg": deep / "1+50.jpg",
        "deep-back.jpg": deep / "16.jpg",
        "sky-front.jpg": sky / "2026 6 24 雪中飞42168.jpg",
        "sky-color-detail.jpg": sky / "1.jpg",
        "black-front.jpg": black / "2026 6 24 雪中飞42398.jpg",
        "black-color-detail.jpg": black / "2.jpg",
        "h1-style-reference.jpg": STYLE_REFERENCE,
    }
    missing = [str(source) for source in inputs.values() if not source.is_file()]
    if missing:
        raise FileNotFoundError("Missing reference files:\n" + "\n".join(missing))
    for name, source in inputs.items():
        save_optimized(source, output_dir / name)

    save_crop(
        deep / "2026 6 24 雪中飞41811.jpg",
        output_dir / "deep-material-front-baffle.jpg",
        (0.23, 0.22, 0.82, 0.78),
    )
    save_crop(
        deep / "1+50.jpg",
        output_dir / "deep-material-nylon-seam.jpg",
        (0.18, 0.25, 0.78, 0.82),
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
