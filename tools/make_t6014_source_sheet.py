from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps


SOURCE = Path(r"C:\Users\admin\Downloads\平铺\（T-6014）X2602418040FWXT")
OUTPUT = Path(r"D:\workspace\BJ-studio\output\X2602418040FWXT\00-references\source-contact-sheets")


def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    font = ImageFont.load_default(size=18)
    for folder in sorted(path for path in SOURCE.iterdir() if path.is_dir()):
        files = sorted(folder.glob("*.jpg"))
        thumb_w, thumb_h, label_h, cols = 360, 480, 54, 3
        rows = (len(files) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * thumb_w, rows * (thumb_h + label_h)), "white")
        draw = ImageDraw.Draw(sheet)
        for index, source in enumerate(files):
            with Image.open(source) as opened:
                image = ImageOps.exif_transpose(opened).convert("RGB")
                fitted = ImageOps.contain(image, (thumb_w - 20, thumb_h - 20))
            x = index % cols * thumb_w
            y = index // cols * (thumb_h + label_h)
            sheet.paste(fitted, (x + (thumb_w - fitted.width) // 2, y + (thumb_h - fitted.height) // 2))
            draw.rectangle((x, y + thumb_h, x + thumb_w, y + thumb_h + label_h), fill="#f4f4f4")
            draw.text((x + 10, y + thumb_h + 7), f"{index + 1:02d}  {source.name}", fill="#111111", font=font)
        target = OUTPUT / f"{folder.name}.jpg"
        sheet.save(target, "JPEG", quality=92, subsampling=0)
        print(target)


if __name__ == "__main__":
    main()
