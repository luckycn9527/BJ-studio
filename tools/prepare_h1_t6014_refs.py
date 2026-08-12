from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageOps


SOURCE_ROOT = Path(r"C:\Users\admin\Downloads\平铺\（T-6014）X2602418040FWXT")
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
    navy = SOURCE_ROOT / "藏青色"
    lilac = SOURCE_ROOT / "丁香紫"
    khaki = SOURCE_ROOT / "胡桃卡其"
    black = SOURCE_ROOT / "黑色"
    inputs = {
        "navy-front-primary.jpg": navy / "2026 6 23 雪中飞38531.jpg",
        "navy-left-front.jpg": navy / "2026 6 23 雪中飞38592.jpg",
        "navy-collar-material-detail.jpg": navy / "2026 6 23 雪中飞38690.jpg",
        "navy-hood-profile.jpg": navy / "2026 6 23 雪中飞38699.jpg",
        "khaki-back.jpg": khaki / "2026 6 23 雪中飞39009.jpg",
        "lilac-front.jpg": lilac / "2026 6 23 雪中飞38502.jpg",
        "lilac-hood-front.jpg": lilac / "2026 6 23 雪中飞38781.jpg",
        "lilac-open-front.jpg": lilac / "2026 6 23 雪中飞38841.jpg",
        "khaki-front.jpg": khaki / "2026 6 23 雪中飞39269.jpg",
        "khaki-hood-front.jpg": khaki / "2026 6 23 雪中飞39289.jpg",
        "black-front.jpg": black / "2026 6 23 雪中飞37453.jpg",
        "black-left-front.jpg": black / "2026 6 23 雪中飞37511.jpg",
        "black-right-front.jpg": black / "2026 6 23 雪中飞37522.jpg",
        "hood-down-layout-style.jpg": HOOD_DOWN_STYLE,
    }
    missing = [str(source) for source in inputs.values() if not source.is_file()]
    if missing:
        raise FileNotFoundError("Missing reference files:\n" + "\n".join(missing))
    for name, source in inputs.items():
        save_optimized(source, output_dir / name)

    save_crop(navy / "2026 6 23 雪中飞38690.jpg", output_dir / "navy-material-baffle-seam.jpg", (0.02, 0.52, 0.98, 0.98))
    save_crop(navy / "2026 6 23 雪中飞38592.jpg", output_dir / "navy-pocket-badge-detail.jpg", (0.25, 0.30, 0.98, 0.82))
    save_crop(navy / "2026 6 23 雪中飞38699.jpg", output_dir / "navy-hood-material-detail.jpg", (0.02, 0.10, 0.98, 0.92))
    save_crop(lilac / "2026 6 23 雪中飞38502.jpg", output_dir / "lilac-color-material.jpg", (0.10, 0.20, 0.92, 0.74))
    save_crop(lilac / "2026 6 23 雪中飞38781.jpg", output_dir / "lilac-front-color.jpg", (0.16, 0.12, 0.84, 0.70))
    save_crop(khaki / "2026 6 23 雪中飞39269.jpg", output_dir / "khaki-color-material.jpg", (0.10, 0.18, 0.92, 0.74))
    save_crop(khaki / "2026 6 23 雪中飞39289.jpg", output_dir / "khaki-front-color.jpg", (0.16, 0.12, 0.84, 0.70))
    save_crop(black / "2026 6 23 雪中飞37511.jpg", output_dir / "black-color-material.jpg", (0.10, 0.18, 0.92, 0.74))
    save_crop(black / "2026 6 23 雪中飞37522.jpg", output_dir / "black-front-color.jpg", (0.14, 0.12, 0.86, 0.70))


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
