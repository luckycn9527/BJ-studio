from pathlib import Path

from PIL import Image, ImageOps


ROOT = Path(r"D:\workspace\BJ-studio\output\flatlay-pilot-20260805")
RUN_ROOT = ROOT / "06-true-h1-clean"
SOURCE_ROOT = Path(r"C:\Users\admin\Downloads\平铺")


JOBS = {
    "T-6014": {
        "style": "（T-6014）X2602418040FWXT",
        "color_dir": "黑色",
        "front": "2026 6 23 雪中飞37453.jpg",
        "secondary": "2026 6 23 雪中飞37522.jpg",
        "back": "2026 6 23 雪中飞37656.jpg",
        "material_1": ("2026 6 23 雪中飞37522.jpg", (0.18, 0.34, 0.78, 0.74)),
        "material_2": ("2026 6 23 雪中飞37656.jpg", (0.26, 0.34, 0.86, 0.76)),
    },
    "T-6016": {
        "style": "（T-6016）X2602419238FWXT",
        "color_dir": "X2602419238FWXT浅海蓝",
        "front": "20260629-雪中飞- 397.jpg",
        "secondary": "20260629-雪中飞- 410.jpg",
        "back": "4.jpg",
        "material_1": ("20260629-雪中飞- 499.jpg", (0.44, 0.60, 0.96, 0.92)),
        "material_2": ("20260629-雪中飞- 410.jpg", (0.37, 0.36, 0.93, 0.72)),
    },
    "T-6029": {
        "style": "（T-6029）X260247818FWXT",
        "color_dir": "X260247818FWXT灰色",
        "front": "20260628-雪中飞- 1603.jpg",
        "secondary": "20260628-雪中飞- 1622.jpg",
        "back": "20260628-雪中飞- 1696.jpg",
        "material_1": ("20260628-雪中飞- 1702.jpg", (0.24, 0.36, 0.84, 0.76)),
        "material_2": ("20260628-雪中飞- 1622.jpg", (0.34, 0.36, 0.92, 0.74)),
    },
    "T-6037": {
        "style": "（T-6037）X2602420042FT",
        "color_dir": "X2602420042FT天青蓝",
        "front": "2026 6 23 雪中飞37754已修.jpg",
        "secondary": "2026 6 23 雪中飞37767.jpg",
        "back": "2026 6 23 雪中飞37918.jpg",
        "material_1": ("2026 6 23 雪中飞37774.jpg", (0.22, 0.34, 0.82, 0.76)),
        "material_2": ("2026 6 23 雪中飞37787.jpg", (0.28, 0.34, 0.88, 0.76)),
    },
    "T-6065": {
        "style": "（T-6065）X2602419244FWXT",
        "color_dir": "矿蓝色",
        "front": "20260629-雪中飞- 1089.jpg",
        "secondary": "20260629-雪中飞- 1150.jpg",
        "back": "20260629-雪中飞- 1131.jpg",
        "material_1": ("20260629-雪中飞- 1232.jpg", (0.22, 0.34, 0.82, 0.76)),
        "material_2": ("20260629-雪中飞- 1241.jpg", (0.28, 0.34, 0.88, 0.76)),
    },
    "T-6073": {
        "style": "（T-6073）X2602420038FT",
        "color_dir": "X2602420038FT晶蓝色",
        "front": "2026 6 23 雪中飞38242.jpg",
        "secondary": "1.jpg",
        "back": "15.jpg",
        "material_1": ("2.jpg", (0.34, 0.40, 0.95, 0.78)),
        "material_2": ("1.jpg", (0.31, 0.32, 0.78, 0.68)),
    },
    "T-6074": {
        "style": "（T-6074）X2602420040FT",
        "color_dir": "X2602420040FT天青蓝",
        "front": "2026 6 24 雪中飞42168.jpg",
        "secondary": "2.jpg",
        "back": "4.jpg",
        "material_1": ("1.jpg", (0.22, 0.34, 0.82, 0.76)),
        "material_2": ("2.jpg", (0.30, 0.34, 0.90, 0.76)),
    },
}


def save_optimized(source_path: Path, output_path: Path, max_size=(2000, 2800), quality=94):
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source_path) as source:
        image = ImageOps.exif_transpose(source).convert("RGB")
        image.thumbnail(max_size, Image.Resampling.LANCZOS)
        image.save(output_path, "JPEG", quality=quality, optimize=True, progressive=True, subsampling=0)


def save_crop(source_path: Path, output_path: Path, ratios):
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source_path) as source:
        image = ImageOps.exif_transpose(source).convert("RGB")
        width, height = image.size
        left, top, right, bottom = ratios
        crop = image.crop((round(left * width), round(top * height), round(right * width), round(bottom * height)))
        crop.thumbnail((1800, 1800), Image.Resampling.LANCZOS)
        crop.save(output_path, "JPEG", quality=96, optimize=True, progressive=True, subsampling=0)


for sku, job in JOBS.items():
    source_dir = SOURCE_ROOT / job["style"] / job["color_dir"]
    output_dir = RUN_ROOT / "references" / sku
    structure_source = ROOT / "05-hood-down-h1" / sku / "gpt" / "result.png"

    save_optimized(structure_source, output_dir / "01-structure-only.jpg", max_size=(2200, 3000), quality=95)
    save_optimized(source_dir / job["front"], output_dir / "02-original-front.jpg")

    material_name, material_ratios = job["material_1"]
    save_crop(source_dir / material_name, output_dir / "03-real-material-front.jpg", material_ratios)
    material_name, material_ratios = job["material_2"]
    save_crop(source_dir / material_name, output_dir / "04-real-material-seam.jpg", material_ratios)

    save_optimized(source_dir / job["secondary"], output_dir / "05-original-secondary.jpg")
    save_optimized(source_dir / job["back"], output_dir / "06-original-back.jpg")

    for file_path in sorted(output_dir.glob("*.jpg")):
        print(f"{sku}|{file_path.name}|{file_path.stat().st_size}")

