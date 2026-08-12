from pathlib import Path
from PIL import Image, ImageOps


ROOT = Path(r"D:\workspace\BJ-studio\output\flatlay-pilot-20260805")
OUT = ROOT / "05-hood-down-h1" / "references"
SOURCES = {
    "T-6014": [
        Path(r"C:\Users\admin\Downloads\平铺\（T-6014）X2602418040FWXT\黑色\2026 6 23 雪中飞37522.jpg"),
        Path(r"C:\Users\admin\Downloads\平铺\（T-6014）X2602418040FWXT\黑色\2026 6 23 雪中飞37656.jpg"),
    ],
    "T-6016": [
        Path(r"C:\Users\admin\Downloads\平铺\（T-6016）X2602419238FWXT\X2602419238FWXT浅海蓝\20260629-雪中飞- 410.jpg"),
        Path(r"C:\Users\admin\Downloads\平铺\（T-6016）X2602419238FWXT\X2602419238FWXT浅海蓝\4.jpg"),
    ],
    "T-6029": [
        Path(r"C:\Users\admin\Downloads\平铺\（T-6029）X260247818FWXT\X260247818FWXT灰色\20260628-雪中飞- 1622.jpg"),
        Path(r"C:\Users\admin\Downloads\平铺\（T-6029）X260247818FWXT\X260247818FWXT灰色\20260628-雪中飞- 1696.jpg"),
    ],
    "T-6037": [
        Path(r"C:\Users\admin\Downloads\平铺\（T-6037）X2602420042FT\X2602420042FT天青蓝\2026 6 23 雪中飞37754已修.jpg"),
        Path(r"C:\Users\admin\Downloads\平铺\（T-6037）X2602420042FT\X2602420042FT天青蓝\2026 6 23 雪中飞37918.jpg"),
    ],
    "T-6065": [
        Path(r"C:\Users\admin\Downloads\平铺\（T-6065）X2602419244FWXT\矿蓝色\20260629-雪中飞- 1150.jpg"),
    ],
    "T-6073": [
        Path(r"C:\Users\admin\Downloads\平铺\（T-6073）X2602420038FT\X2602420038FT晶蓝色\1.jpg"),
        Path(r"C:\Users\admin\Downloads\平铺\（T-6073）X2602420038FT\X2602420038FT晶蓝色\15.jpg"),
    ],
    "T-6074": [
        Path(r"C:\Users\admin\Downloads\平铺\（T-6074）X2602420040FT\X2602420040FT天青蓝\2.jpg"),
        Path(r"C:\Users\admin\Downloads\平铺\（T-6074）X2602420040FT\X2602420040FT天青蓝\4.jpg"),
    ],
}

for sku, files in SOURCES.items():
    target_dir = OUT / sku
    target_dir.mkdir(parents=True, exist_ok=True)
    for index, source_path in enumerate(files, start=1):
        target = target_dir / f"hood-down-{index:02d}.jpg"
        with Image.open(source_path) as source:
            image = ImageOps.exif_transpose(source).convert("RGB")
            image.thumbnail((1800, 2700), Image.Resampling.LANCZOS)
            image.save(target, "JPEG", quality=88, optimize=True, progressive=True, subsampling=0)
        print(f"{sku}|{target}|{target.stat().st_size}")
