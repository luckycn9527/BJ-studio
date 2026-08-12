from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageOps


SOURCE_ROOT = Path(r"C:\Users\admin\Downloads\平铺\（T-6037）X2602420042FT")
OLD_STATIC = Path(
    r"D:\workspace\BJ-studio\output\flatlay-pilot-20260805\06-true-h1-clean\T-6037\gpt\result.png"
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
        crop = image.crop((
            round(width * box[0]), round(height * box[1]),
            round(width * box[2]), round(height * box[3]),
        ))
        crop.thumbnail((2400, 2400), Image.Resampling.LANCZOS)
        target.parent.mkdir(parents=True, exist_ok=True)
        crop.save(target, "JPEG", quality=95, subsampling=0, optimize=True)


def prepare_all(output_dir: Path) -> None:
    sky = SOURCE_ROOT / "X2602420042FT天青蓝"
    prussian = SOURCE_ROOT / "X2602420042FT普鲁士蓝"
    red = SOURCE_ROOT / "X2602420042FT紫酱红"
    black = SOURCE_ROOT / "X2602420042FT黑色"
    inputs = {
        "sky-front-primary.jpg": sky / "2026 6 23 雪中飞37754已修.jpg",
        "sky-left-front.jpg": sky / "2026 6 23 雪中飞37767.jpg",
        "sky-badge-material-detail.jpg": sky / "2026 6 23 雪中飞37774.jpg",
        "sky-hood-detail.jpg": sky / "2026 6 23 雪中飞37787.jpg",
        "sky-back.jpg": sky / "2026 6 23 雪中飞37918.jpg",
        "old-static-style.jpg": OLD_STATIC,
        "prussian-front.jpg": prussian / "2026 6 23 雪中飞40061.jpg",
        "prussian-open-detail.jpg": prussian / "2026 6 23 雪中飞40319.jpg",
        "red-front.jpg": red / "2026 6 24 雪中飞41264.jpg",
        "red-color-detail.jpg": red / "2026 6 24 雪中飞41449.jpg",
        "black-front.jpg": black / "2026 6 24 雪中飞41917.jpg",
        "black-open-detail.jpg": black / "2026 6 24 雪中飞42032.jpg",
    }
    missing = [str(source) for source in inputs.values() if not source.is_file()]
    if missing:
        raise FileNotFoundError("Missing reference files:\n" + "\n".join(missing))
    for name, source in inputs.items():
        save_optimized(source, output_dir / name)

    save_crop(
        sky / "2026 6 23 雪中飞37754已修.jpg",
        output_dir / "sky-material-front-baffle.jpg",
        (0.16, 0.26, 0.86, 0.72),
    )
    save_crop(
        sky / "2026 6 23 雪中飞37774.jpg",
        output_dir / "sky-material-nylon-seam.jpg",
        (0.04, 0.12, 0.90, 0.74),
    )
    save_crop(
        sky / "2026 6 23 雪中飞37774.jpg",
        output_dir / "sky-badge-construction.jpg",
        (0.28, 0.25, 0.98, 0.84),
    )
    save_crop(
        prussian / "2026 6 23 雪中飞40061.jpg",
        output_dir / "prussian-bright-blue-front-fabric.jpg",
        (0.26, 0.19, 0.74, 0.58),
    )
    save_crop(
        prussian / "2026 6 23 雪中飞40319.jpg",
        output_dir / "prussian-bright-blue-side-fabric.jpg",
        (0.47, 0.24, 0.88, 0.66),
    )
    save_crop(
        red / "2026 6 24 雪中飞41264.jpg",
        output_dir / "red-material-front-smooth.jpg",
        (0.24, 0.18, 0.78, 0.68),
    )
    save_crop(
        red / "2026 6 24 雪中飞41449.jpg",
        output_dir / "red-material-side-smooth.jpg",
        (0.20, 0.18, 0.82, 0.72),
    )
    save_crop(
        black / "2026 6 24 雪中飞41917.jpg",
        output_dir / "black-material-front-smooth.jpg",
        (0.26, 0.18, 0.76, 0.68),
    )
    save_crop(
        black / "2026 6 24 雪中飞42032.jpg",
        output_dir / "black-material-side-smooth.jpg",
        (0.22, 0.18, 0.84, 0.72),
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
