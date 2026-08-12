from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps


SOURCE = Path(r"C:\Users\admin\Downloads\新建文件夹 (2)")
OUTPUT = Path(r"D:\workspace\BJ-studio\output\puffer-material-round3-20260805\00-material-references")
OUTPUT.mkdir(parents=True, exist_ok=True)

CROPS = [
    ("01-clean-nylon-and-seam.jpg", "2026 6 23 雪中飞39420.jpg", (1500, 300, 2950, 1700)),
    ("02-front-baffle-surface.jpg", "2026 6 23 雪中飞39425.jpg", (620, 1350, 2380, 3150)),
    ("03-side-baffle-and-logo.jpg", "2026 6 23 雪中飞39426.jpg", (1180, 1500, 2880, 3150)),
]

saved = []
for output_name, source_name, box in CROPS:
    with Image.open(SOURCE / source_name) as raw:
        image = ImageOps.exif_transpose(raw).convert("RGB")
        crop = image.crop(box)
        crop.save(OUTPUT / output_name, quality=97, subsampling=0)
        saved.append((output_name, crop.copy()))

cell_w, image_h, label_h = 520, 520, 58
sheet = Image.new("RGB", (cell_w * len(saved), image_h + label_h), "#eeeeee")
draw = ImageDraw.Draw(sheet)
font_path = Path(r"C:\Windows\Fonts\arial.ttf")
font = ImageFont.truetype(str(font_path), 23) if font_path.exists() else ImageFont.load_default()
for index, (name, image) in enumerate(saved):
    fitted = ImageOps.contain(image, (cell_w - 20, image_h - 20), Image.Resampling.LANCZOS)
    x = index * cell_w
    sheet.paste(fitted, (x + (cell_w - fitted.width) // 2, (image_h - fitted.height) // 2))
    draw.rectangle((x, image_h, x + cell_w, image_h + label_h), fill="white")
    draw.text((x + 12, image_h + 14), name, fill="#1b1b1b", font=font)
    draw.rectangle((x, 0, x + cell_w - 1, image_h + label_h - 1), outline="#c7ccd1", width=2)

sheet.save(OUTPUT / "material-reference-contact-sheet.jpg", quality=94, subsampling=0)
print(OUTPUT)
