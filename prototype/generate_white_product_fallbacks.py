from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter


OUT_DIR = Path(__file__).resolve().parent / "assets" / "products"
SIZE = (1200, 1200)


def canvas():
    return Image.new("RGB", SIZE, "white")


def shadow(image, shape):
    layer = Image.new("RGBA", SIZE, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    draw.polygon(shape, fill=(49, 57, 61, 42))
    image.paste(Image.alpha_composite(Image.new("RGBA", SIZE, "white"), layer.filter(ImageFilter.GaussianBlur(22))).convert("RGB"), (0, 0))


def garment(draw, polygon, color, outline):
    draw.polygon(polygon, fill=color, outline=outline, width=5)


def knit_top():
    image = canvas()
    draw = ImageDraw.Draw(image)
    body = [(390, 330), (520, 250), (680, 250), (810, 330), (900, 590), (790, 680), (760, 970), (440, 970), (410, 680), (300, 590)]
    shadow(image, [(430, 990), (775, 990), (810, 1040), (390, 1040)])
    garment(draw, body, "#efe7d7", "#b9ad99")
    draw.ellipse((535, 255, 665, 350), fill="white", outline="#b9ad99", width=5)
    for y in range(410, 920, 34):
        draw.line((430, y, 770, y), fill="#dbd0bd", width=3)
    for x in range(455, 770, 32):
        draw.line((x, 370, x, 950), fill="#e1d7c4", width=2)
    draw.line((445, 955, 755, 955), fill="#b9ad99", width=8)
    image.save(OUT_DIR / "product-knit-top.jpg", quality=94)


def cargo_bottom():
    image = canvas()
    draw = ImageDraw.Draw(image)
    pants = [(405, 260), (795, 260), (825, 420), (760, 535), (770, 980), (585, 980), (555, 610), (520, 610), (450, 980), (270, 980), (290, 535), (375, 420)]
    shadow(image, [(270, 990), (770, 990), (805, 1030), (235, 1030)])
    garment(draw, pants, "#778063", "#515943")
    draw.rectangle((405, 270, 795, 320), fill="#687153", outline="#515943", width=5)
    draw.line((600, 320, 560, 600), fill="#515943", width=5)
    for box in [(300, 510, 435, 640), (745, 510, 880, 640)]:
        draw.rounded_rectangle(box, radius=16, fill="#6c7556", outline="#515943", width=5)
        draw.line((box[0] + 16, box[1] + 38, box[2] - 16, box[1] + 38), fill="#515943", width=4)
    draw.line((295, 835, 450, 835), fill="#515943", width=5)
    draw.line((755, 835, 770, 835), fill="#515943", width=5)
    image.save(OUT_DIR / "product-cargo-bottom.jpg", quality=94)


def quilted_vest():
    image = canvas()
    draw = ImageDraw.Draw(image)
    vest = [(400, 300), (510, 235), (690, 235), (800, 300), (835, 900), (365, 900)]
    shadow(image, [(365, 915), (835, 915), (860, 965), (340, 965)])
    garment(draw, vest, "#334b72", "#1f3150")
    draw.ellipse((535, 235, 665, 360), fill="white", outline="#1f3150", width=5)
    draw.line((600, 350, 600, 890), fill="#1f3150", width=6)
    for y in range(390, 850, 75):
        draw.line((380, y, 820, y), fill="#92a2bd", width=5)
    draw.line((405, 700, 535, 770), fill="#1f3150", width=5)
    draw.line((795, 700, 665, 770), fill="#1f3150", width=5)
    image.save(OUT_DIR / "product-quilted-vest.jpg", quality=94)


def knit_scarf():
    image = canvas()
    draw = ImageDraw.Draw(image)
    shadow(image, [(360, 865), (840, 865), (880, 920), (320, 920)])
    draw.rounded_rectangle((425, 205, 775, 530), radius=155, fill="#7d3441", outline="#58202b", width=6)
    draw.rounded_rectangle((485, 270, 715, 465), radius=95, fill="white", outline="#58202b", width=6)
    draw.polygon([(440, 450), (545, 465), (510, 860), (365, 890)], fill="#8f3d4c", outline="#58202b")
    draw.polygon([(655, 450), (760, 430), (835, 865), (680, 850)], fill="#722a37", outline="#58202b")
    for y in range(530, 855, 34):
        draw.line((400, y, 525, y - 10), fill="#bc7b84", width=3)
        draw.line((690, y - 10, 795, y), fill="#b46b76", width=3)
    for x in range(370, 520, 16):
        draw.line((x, 870, x - 12, 930), fill="#7d3441", width=6)
    for x in range(690, 840, 16):
        draw.line((x, 850, x + 8, 910), fill="#722a37", width=6)
    image.save(OUT_DIR / "product-knit-scarf.jpg", quality=94)


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    knit_top()
    cargo_bottom()
    quilted_vest()
    knit_scarf()


if __name__ == "__main__":
    main()
