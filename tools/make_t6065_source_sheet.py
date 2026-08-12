from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps


SOURCE = Path(r"C:\Users\admin\Downloads\平铺\（T-6065）X2602419244FWXT")
OUTPUT = Path(r"D:\workspace\BJ-studio\output\X2602419244FWXT\00-references\source-contact-sheet.jpg")

files = sorted(SOURCE.glob("*/*.jpg"), key=lambda p: (p.parent.name, p.name))
thumb_w, thumb_h, label_h = 360, 460, 58
cols = 4
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * thumb_w, rows * (thumb_h + label_h)), "white")
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default(size=20)

for index, path in enumerate(files):
    with Image.open(path) as raw:
        image = ImageOps.exif_transpose(raw).convert("RGB")
        fitted = ImageOps.contain(image, (thumb_w - 18, thumb_h - 18))
    x = (index % cols) * thumb_w
    y = (index // cols) * (thumb_h + label_h)
    sheet.paste(fitted, (x + (thumb_w - fitted.width) // 2, y + (thumb_h - fitted.height) // 2))
    draw.rectangle((x, y + thumb_h, x + thumb_w, y + thumb_h + label_h), fill="#f1f1f1")
    draw.text((x + 10, y + thumb_h + 6), f"{index + 1:02d}  {path.parent.name}", fill="#111", font=font)
    draw.text((x + 10, y + thumb_h + 30), path.stem.split("-")[-1].strip(), fill="#555", font=font)

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
sheet.save(OUTPUT, quality=92, subsampling=0)
print(OUTPUT)
