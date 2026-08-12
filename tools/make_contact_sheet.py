from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps


SOURCE = Path(r"C:\Users\admin\Downloads\新建文件夹 (2)")
OUTPUT = Path(r"D:\workspace\BJ-studio\output\puffer-white-bg-test-20260805\00-source-review\contact-sheet.jpg")


files = sorted(SOURCE.glob("*.jpg"))
thumb_w, thumb_h = 300, 390
label_h = 42
cols = 4
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * thumb_w, rows * (thumb_h + label_h)), "white")
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default(size=20)

for index, path in enumerate(files):
    with Image.open(path) as raw:
        image = ImageOps.exif_transpose(raw).convert("RGB")
        fitted = ImageOps.contain(image, (thumb_w - 16, thumb_h - 16))
    x = (index % cols) * thumb_w
    y = (index // cols) * (thumb_h + label_h)
    paste_x = x + (thumb_w - fitted.width) // 2
    paste_y = y + (thumb_h - fitted.height) // 2
    sheet.paste(fitted, (paste_x, paste_y))
    label = path.stem.split()[-1]
    draw.rectangle((x, y + thumb_h, x + thumb_w, y + thumb_h + label_h), fill="#f4f4f4")
    draw.text((x + 12, y + thumb_h + 9), f"{index + 1:02d}  {label}", fill="#111111", font=font)

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
sheet.save(OUTPUT, quality=92, subsampling=0)
print(OUTPUT)
