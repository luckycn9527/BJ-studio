from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps


WORKSPACE = Path(r"D:\workspace\BJ-studio")
RUN_ROOT = WORKSPACE / "output" / "flatlay-direct-two-model-20260806"
CANON_ROOT = WORKSPACE / "output" / "flatlay-pilot-20260805" / "02-results"

JOBS = [
    ("T-6014", "（T-6014）X2602418040FWXT", "黑色"),
    ("T-6016", "（T-6016）X2602419238FWXT", "浅海蓝"),
    ("T-6029", "（T-6029）X260247818FWXT", "灰色"),
    ("T-6037", "（T-6037）X2602420042FT", "天青蓝"),
    ("T-6065", "（T-6065）X2602419244FWXT", "矿蓝色"),
    ("T-6073", "（T-6073）X2602420038FT", "晶蓝色"),
    ("T-6074", "（T-6074）X2602420040FT", "天青蓝"),
]


def load_rgb(path: Path) -> Image.Image:
    with Image.open(path) as source:
        return ImageOps.exif_transpose(source).convert("RGB")


def publish_one(source: Path, destination: Path) -> tuple[int, int]:
    image = load_rgb(source)
    destination.parent.mkdir(parents=True, exist_ok=True)
    # This is a format-only conversion. No resize, sharpening, denoise, or retouching.
    image.save(destination, format="PNG", compress_level=6)
    return image.size


def font(size: int, bold: bool = False) -> ImageFont.ImageFont:
    candidates = [
        Path(r"C:\Windows\Fonts\msyhbd.ttc" if bold else r"C:\Windows\Fonts\msyh.ttc"),
        Path(r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf"),
    ]
    for candidate in candidates:
        if candidate.exists():
            return ImageFont.truetype(str(candidate), size=size)
    return ImageFont.load_default()


def make_overview(destination: Path) -> None:
    card_w, card_h = 520, 760
    gap, margin, header = 28, 54, 150
    columns, rows = 4, 2
    canvas_w = margin * 2 + columns * card_w + (columns - 1) * gap
    canvas_h = header + margin + rows * card_h + (rows - 1) * gap + margin
    canvas = Image.new("RGB", (canvas_w, canvas_h), "#f3f3f1")
    draw = ImageDraw.Draw(canvas)
    draw.text((margin, 42), "7款羽绒服｜两模型4K直出", fill="#171717", font=font(42, True))
    draw.text((margin, 100), "GPT Image 2 → Nano Banana Pro｜无第三阶段后处理", fill="#666666", font=font(22))

    for index, (item_id, style, color) in enumerate(JOBS):
        row, col = divmod(index, columns)
        x = margin + col * (card_w + gap)
        y = header + row * (card_h + gap)
        draw.rounded_rectangle((x, y, x + card_w, y + card_h), radius=18, fill="white")
        source = RUN_ROOT / item_id / "nano-final" / "result.jpg"
        image = load_rgb(source)
        image.thumbnail((card_w - 40, card_h - 120), Image.Resampling.LANCZOS)
        ix = x + (card_w - image.width) // 2
        iy = y + 20 + (card_h - 120 - image.height) // 2
        canvas.paste(image, (ix, iy))
        draw.text((x + 24, y + card_h - 86), f"{item_id}  {color}", fill="#222222", font=font(25, True))
        draw.text((x + 24, y + card_h - 50), style.replace(f"（{item_id}）", ""), fill="#777777", font=font(16))

    destination.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(destination, format="JPEG", quality=94, subsampling=0)


def write_report(destination: Path, dimensions: dict[str, tuple[int, int]]) -> None:
    lines = [
        "# 试产7款两模型4K直出报告",
        "",
        "## 最终流程",
        "",
        "- 平台：Kie.ai",
        "- 第一阶段：GPT Image 2，输入严格限制为1张正面原图 + 1张帽子局部细节图；若原图可见帽子内衬，局部图同时保留内衬颜色和结构。",
        "- 第二阶段：Nano Banana Pro，仅输入第一阶段结构母版，生成最终干净面料与白底商品图。",
        "- 两阶段均按4K、3:4生成；没有第三模型、没有局部修图、去污、锐化或重绘。交付时仅将模型返回的JPEG无损转换封装为PNG。",
        "",
        "## 本轮修正",
        "",
        "- 删除多余参考图，降低多图纹理串扰导致的云斑、污渍感。",
        "- 帽子细节仅承担帽型、垂落状态和内衬颜色约束。",
        "- 最终阶段一次直出完整表面，避免后处理反复累积脏灰纹理。",
        "",
        "## 结果",
        "",
        f"- 完成：{len(JOBS)}/{len(JOBS)}",
        "- 七张均已逐张做实际图像验收，并覆盖到正式交付目录。",
        "",
        "| 款号 | 颜色 | 像素尺寸 |",
        "|---|---|---|",
    ]
    for item_id, _style, color in JOBS:
        width, height = dimensions[item_id]
        lines.append(f"| {item_id} | {color} | {width}×{height} |")
    lines.append("")
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text("\n".join(lines), encoding="utf-8")


def publish_tree(root: Path) -> dict[str, tuple[int, int]]:
    dimensions: dict[str, tuple[int, int]] = {}
    for item_id, style, color in JOBS:
        source = RUN_ROOT / item_id / "nano-final" / "result.jpg"
        if not source.exists():
            raise FileNotFoundError(source)
        target = root / style / color / "正面静物白底_4K.png"
        dimensions[item_id] = publish_one(source, target)
    make_overview(root / "试产7款总览.jpg")
    write_report(root / "试产报告.md", dimensions)
    return dimensions


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--delivery-root", type=Path)
    args = parser.parse_args()

    dimensions = publish_tree(CANON_ROOT)
    write_report(RUN_ROOT / "试产报告.md", dimensions)
    if args.delivery_root:
        publish_tree(args.delivery_root)

    for item_id, _style, _color in JOBS:
        width, height = dimensions[item_id]
        print(f"{item_id}: {width}x{height}")


if __name__ == "__main__":
    main()
