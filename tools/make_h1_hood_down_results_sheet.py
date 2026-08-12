import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps


ROOT = Path(r"D:\workspace\BJ-studio\output\flatlay-pilot-20260805")
RUN = ROOT / "05-hood-down-h1"
manifest = json.loads((RUN / "manifest.json").read_text(encoding="utf-8"))
tasks = [item for item in manifest["jobs"] if item.get("stage") == "gpt" and item.get("state") == "success" and item.get("output")]
order = {sku: index for index, sku in enumerate(["T-6014", "T-6016", "T-6029", "T-6037", "T-6065", "T-6073", "T-6074"])}
tasks.sort(key=lambda item: order[item["id"]])

out_dir = RUN / "review"
out_dir.mkdir(parents=True, exist_ok=True)
out_file = out_dir / "H1完整流程_帽子垂下_7款总览.jpg"
canvas = Image.new("RGB", (2800, 1880), "#E9EBEF")
draw = ImageDraw.Draw(canvas)
regular = Path(r"C:\Windows\Fonts\msyh.ttc")
bold = Path(r"C:\Windows\Fonts\msyhbd.ttc")
title_font = ImageFont.truetype(str(bold if bold.exists() else regular), 48)
caption_font = ImageFont.truetype(str(regular), 29)
meta_font = ImageFont.truetype(str(regular), 22)
draw.text((60, 34), "H1完整流程 · 帽子垂下 · 7款最终验收", fill="#15171A", font=title_font)
draw.text((62, 104), "Kie.ai Nano Banana Pro → GPT Image 2 · 4K · 3:4 · 每款1张", fill="#5B6068", font=meta_font)

cols, card_w, card_h = 4, 650, 805
origin_x, origin_y, gap_x, gap_y = 55, 160, 30, 35
for index, task in enumerate(tasks):
    row, col = divmod(index, cols)
    x, y = origin_x + col * (card_w + gap_x), origin_y + row * (card_h + gap_y)
    draw.rounded_rectangle((x, y, x + card_w, y + card_h), radius=18, fill="white", outline="#D5D8DD", width=2)
    with Image.open(task["output"]["file"]) as source:
        image = ImageOps.contain(ImageOps.exif_transpose(source).convert("RGB"), (590, 675), Image.Resampling.LANCZOS)
    canvas.paste(image, (x + (card_w - image.width) // 2, y + 20 + (680 - image.height) // 2))
    draw.line((x + 25, y + 706, x + card_w - 25, y + 706), fill="#ECEEF1", width=2)
    draw.text((x + 28, y + 722), task["styleFolder"], fill="#202226", font=caption_font)
    draw.text((x + 28, y + 765), f"{task['colorFolder']} · H1完整流程 · 帽子垂下", fill="#666B73", font=meta_font)

canvas.save(out_file, "JPEG", quality=94, optimize=True, subsampling=0)
print(out_file)
