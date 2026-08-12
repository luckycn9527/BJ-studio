from pathlib import Path

from PIL import Image, ImageOps


SOURCE_ROOT = Path(r"D:\workspace\BJ-studio\output\flatlay-pilot-20260805\05-hood-down-h1\references")
OUTPUT_ROOT = Path(r"D:\workspace\BJ-studio\output\flatlay-direct-two-model-20260806\hood-details")

# Crops deliberately contain only the real hood, attachment and a small amount
# of shoulder/collar context. They are construction references, not material
# or full-garment references.
CROPS = {
    "T-6014": (SOURCE_ROOT / "T-6014" / "hood-down-02.jpg", (0.18, 0.15, 0.90, 0.54)),
    "T-6016": (SOURCE_ROOT / "T-6016" / "hood-down-02.jpg", (0.18, 0.15, 0.90, 0.54)),
    "T-6029": (SOURCE_ROOT / "T-6029" / "hood-down-02.jpg", (0.18, 0.15, 0.90, 0.54)),
    "T-6037": (SOURCE_ROOT / "T-6037" / "hood-down-02.jpg", (0.22, 0.20, 0.90, 0.51)),
    "T-6065": (
        Path(r"C:\Users\admin\Downloads\平铺\（T-6065）X2602419244FWXT\矿蓝色\20260629-雪中飞- 1071.jpg"),
        (0.22, 0.15, 0.73, 0.41),
    ),
    "T-6073": (SOURCE_ROOT / "T-6073" / "hood-down-02.jpg", (0.18, 0.15, 0.90, 0.54)),
    "T-6074": (SOURCE_ROOT / "T-6074" / "hood-down-02.jpg", (0.18, 0.15, 0.90, 0.54)),
}


OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)
for sku, (source_path, ratios) in CROPS.items():
    output_path = OUTPUT_ROOT / f"{sku}-hood-detail.jpg"
    with Image.open(source_path) as source:
        image = ImageOps.exif_transpose(source).convert("RGB")
        width, height = image.size
        left, top, right, bottom = ratios
        crop = image.crop((round(left * width), round(top * height), round(right * width), round(bottom * height)))
        crop.thumbnail((1600, 1400), Image.Resampling.LANCZOS)
        crop.save(output_path, "JPEG", quality=95, optimize=True, progressive=True, subsampling=0)
    print(f"{sku}|{output_path}|{crop.width}x{crop.height}|{output_path.stat().st_size}")
