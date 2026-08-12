from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps


ROOT = Path(r"D:\workspace\BJ-studio\output\flatlay-pilot-20260805\06-true-h1-clean")
REVIEW = ROOT / "review"
REVIEW.mkdir(parents=True, exist_ok=True)
OUTPUT = REVIEW / "H1蓝图去脏_7款最终总览.jpg"

jobs = [
    ("T-6014", "（T-6014）X2602418040FWXT", "黑色", ROOT / "T-6014" / "gpt-blueprint" / "result.png", "蓝图 H1"),
    ("T-6016", "（T-6016）X2602419238FWXT", "浅海蓝", ROOT / "T-6016" / "gpt-blueprint" / "result.png", "蓝图 H1"),
    ("T-6029", "（T-6029）X260247818FWXT", "灰色", ROOT / "T-6029" / "gpt-blueprint" / "result.png", "蓝图 H1"),
    ("T-6037", "（T-6037）X2602420042FT", "天青蓝", ROOT / "T-6037" / "gpt-blueprint" / "result.png", "蓝图 H1"),
    ("T-6065", "（T-6065）X2602419244FWXT", "矿蓝色", ROOT / "T-6065" / "gpt-blueprint" / "result.png", "蓝图 H1"),
    ("T-6073", "（T-6073）X2602420038FT", "晶蓝色", ROOT / "T-6073" / "gpt-blueprint" / "result.png", "蓝图 H1"),
    ("T-6074", "（T-6074）X2602420040FT", "天青蓝", ROOT / "T-6074" / "gpt-blueprint" / "result.png", "蓝图 H1"),
]

canvas = Image.new("RGB", (2800, 1880), "#E9EBEF")
draw = ImageDraw.Draw(canvas)
regular = Path(r"C:\Windows\Fonts\msyh.ttc")
bold = Path(r"C:\Windows\Fonts\msyhbd.ttc")
title_font = ImageFont.truetype(str(bold if bold.exists() else regular), 48)
caption_font = ImageFont.truetype(str(regular), 27)
meta_font = ImageFont.truetype(str(regular), 22)
draw.text((60, 34), "完整 H1 · 无材质结构蓝图去脏 · 7款最终验收", fill="#15171A", font=title_font)
draw.text((62, 104), "Kie.ai Nano Banana Pro → GPT Image 2 · 4K模式 · 3:4 · 每款1张", fill="#5B6068", font=meta_font)

cols, card_w, card_h = 4, 650, 805
origin_x, origin_y, gap_x, gap_y = 55, 160, 30, 35
for index, (job_id, style, color, file, flow) in enumerate(jobs):
    row, col = divmod(index, cols)
    x, y = origin_x + col * (card_w + gap_x), origin_y + row * (card_h + gap_y)
    draw.rounded_rectangle((x, y, x + card_w, y + card_h), radius=18, fill="white", outline="#D5D8DD", width=2)
    with Image.open(file) as source:
        product = ImageOps.contain(ImageOps.exif_transpose(source).convert("RGB"), (590, 675), Image.Resampling.LANCZOS)
    canvas.paste(product, (x + (card_w - product.width) // 2, y + 20 + (680 - product.height) // 2))
    draw.line((x + 25, y + 706, x + card_w - 25, y + 706), fill="#ECEEF1", width=2)
    draw.text((x + 28, y + 722), style, fill="#202226", font=caption_font)
    draw.text((x + 28, y + 765), f"{color} · {flow} · 表面洁净/帽子垂下", fill="#666B73", font=meta_font)

canvas.save(OUTPUT, "JPEG", quality=94, optimize=True, subsampling=0)
print(OUTPUT)
