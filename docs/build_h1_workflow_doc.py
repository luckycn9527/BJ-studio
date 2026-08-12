from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(r"D:\workspace\BJ-studio")
OUTPUT = ROOT / "output" / "documents" / "H1生图流程与完整提示词_2026-08-06.docx"
ROUND1 = ROOT / "output" / "puffer-white-bg-test-20260805"
ROUND2 = ROOT / "output" / "puffer-white-bg-gpt-round2-20260805"
ROUND3 = ROOT / "output" / "puffer-material-round3-20260805"
FINAL_H1 = ROUND3 / "05-best" / "BEST-H1-GPT-Nano-hybrid.png"

FONT_CN = "Microsoft YaHei"
FONT_CODE = "Microsoft YaHei"
BLUE = "2E74B5"
DARK_BLUE = "1F4D78"
NAVY = "17324D"
INK = "1D2733"
MUTED = "667085"
LIGHT_BLUE = "E8EEF5"
LIGHT_GRAY = "F2F4F7"
PALE_BLUE = "F5F8FC"
WHITE = "FFFFFF"


def set_run_font(run, name=FONT_CN, size=None, color=INK, bold=None, italic=None):
    run.font.name = name
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), name)
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), name)
    run._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), name)
    if size is not None:
        run.font.size = Pt(size)
    if color:
        run.font.color.rgb = RGBColor.from_string(color)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=90, start=120, bottom=90, end=120):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for margin, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{margin}"))
        if node is None:
            node = OxmlElement(f"w:{margin}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_table_geometry(table, widths_dxa, indent_dxa=120):
    table.autofit = False
    tbl_pr = table._tbl.tblPr
    tbl_w = tbl_pr.find(qn("w:tblW"))
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.append(tbl_w)
    tbl_w.set(qn("w:w"), str(sum(widths_dxa)))
    tbl_w.set(qn("w:type"), "dxa")
    tbl_ind = tbl_pr.find(qn("w:tblInd"))
    if tbl_ind is None:
        tbl_ind = OxmlElement("w:tblInd")
        tbl_pr.append(tbl_ind)
    tbl_ind.set(qn("w:w"), str(indent_dxa))
    tbl_ind.set(qn("w:type"), "dxa")
    grid = table._tbl.tblGrid
    for child in list(grid):
        grid.remove(child)
    for width in widths_dxa:
        col = OxmlElement("w:gridCol")
        col.set(qn("w:w"), str(width))
        grid.append(col)
    for row in table.rows:
        for idx, cell in enumerate(row.cells):
            tc_pr = cell._tc.get_or_add_tcPr()
            tc_w = tc_pr.find(qn("w:tcW"))
            if tc_w is None:
                tc_w = OxmlElement("w:tcW")
                tc_pr.append(tc_w)
            tc_w.set(qn("w:w"), str(widths_dxa[idx]))
            tc_w.set(qn("w:type"), "dxa")
            set_cell_margins(cell)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


def set_repeat_table_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def set_paragraph_shading(paragraph, fill):
    p_pr = paragraph._p.get_or_add_pPr()
    shd = p_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        p_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_left_border(paragraph, color=BLUE, size=12, space=8):
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = p_pr.find(qn("w:pBdr"))
    if p_bdr is None:
        p_bdr = OxmlElement("w:pBdr")
        p_pr.append(p_bdr)
    left = p_bdr.find(qn("w:left"))
    if left is None:
        left = OxmlElement("w:left")
        p_bdr.append(left)
    left.set(qn("w:val"), "single")
    left.set(qn("w:sz"), str(size))
    left.set(qn("w:space"), str(space))
    left.set(qn("w:color"), color)


def add_page_field(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = paragraph.add_run("第 ")
    set_run_font(run, size=9, color=MUTED)
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), "PAGE")
    run_el = OxmlElement("w:r")
    text_el = OxmlElement("w:t")
    text_el.text = "1"
    run_el.append(text_el)
    fld.append(run_el)
    paragraph._p.append(fld)
    run = paragraph.add_run(" 页")
    set_run_font(run, size=9, color=MUTED)


def keep_with_next(paragraph):
    paragraph.paragraph_format.keep_with_next = True


def add_title(doc, text, subtitle=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(46)
    p.paragraph_format.space_after = Pt(8)
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    set_run_font(run, size=28, color=NAVY, bold=True)
    if subtitle:
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(20)
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run(subtitle)
        set_run_font(run, size=13, color=MUTED)


def add_kicker(doc, text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(18)
    run = p.add_run(text)
    set_run_font(run, size=10, color=BLUE, bold=True)


def add_h1(doc, text):
    p = doc.add_paragraph(style="Heading 1")
    p.add_run(text)
    keep_with_next(p)
    return p


def add_h2(doc, text):
    p = doc.add_paragraph(style="Heading 2")
    p.add_run(text)
    keep_with_next(p)
    return p


def add_h3(doc, text):
    p = doc.add_paragraph(style="Heading 3")
    p.add_run(text)
    keep_with_next(p)
    return p


def add_body(doc, text, bold_prefix=None, italic=False):
    p = doc.add_paragraph(style="Normal")
    if bold_prefix and text.startswith(bold_prefix):
        run = p.add_run(bold_prefix)
        set_run_font(run, size=10.5, color=INK, bold=True)
        run = p.add_run(text[len(bold_prefix):])
        set_run_font(run, size=10.5, color=INK, italic=italic)
    else:
        run = p.add_run(text)
        set_run_font(run, size=10.5, color=INK, italic=italic)
    return p


def add_bullet(doc, text):
    p = doc.add_paragraph(style="List Bullet")
    run = p.add_run(text)
    set_run_font(run, size=10.5, color=INK)
    return p


def add_number(doc, text):
    p = doc.add_paragraph(style="List Number")
    run = p.add_run(text)
    set_run_font(run, size=10.5, color=INK)
    return p


def add_callout(doc, label, text, fill=PALE_BLUE):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.18)
    p.paragraph_format.right_indent = Inches(0.10)
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(8)
    p.paragraph_format.line_spacing = 1.15
    set_paragraph_shading(p, fill)
    set_left_border(p)
    run = p.add_run(f"{label}：")
    set_run_font(run, size=10, color=DARK_BLUE, bold=True)
    run = p.add_run(text)
    set_run_font(run, size=10, color=INK)
    return p


def add_prompt_block(doc, text):
    for index, part in enumerate(text.strip().split("\n\n")):
        p = doc.add_paragraph(style="Prompt Block")
        if index == 0:
            p.paragraph_format.space_before = Pt(6)
        if index == len(text.strip().split("\n\n")) - 1:
            p.paragraph_format.space_after = Pt(10)
        set_paragraph_shading(p, LIGHT_GRAY)
        set_left_border(p, color="AAB7C4", size=8, space=6)
        run = p.add_run(part.replace("\n", "\n"))
        set_run_font(run, name=FONT_CODE, size=8.5, color="243447")


def add_code_block(doc, text):
    p = doc.add_paragraph(style="Prompt Block")
    set_paragraph_shading(p, "F6F8FA")
    set_left_border(p, color="98A2B3", size=8, space=6)
    run = p.add_run(text)
    set_run_font(run, name=FONT_CODE, size=8.5, color="233043")
    return p


def add_table(doc, headers, rows, widths_dxa):
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    set_table_geometry(table, widths_dxa)
    header = table.rows[0]
    set_repeat_table_header(header)
    for idx, text in enumerate(headers):
        cell = header.cells[idx]
        set_cell_shading(cell, LIGHT_BLUE)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(0)
        run = p.add_run(text)
        set_run_font(run, size=9, color=NAVY, bold=True)
    for row_data in rows:
        row = table.add_row()
        for idx, text in enumerate(row_data):
            cell = row.cells[idx]
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.08
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER if idx == 0 else WD_ALIGN_PARAGRAPH.LEFT
            run = p.add_run(str(text))
            set_run_font(run, size=8.7, color=INK)
    doc.add_paragraph().paragraph_format.space_after = Pt(1)
    return table


def add_page_break(doc):
    p = doc.add_paragraph()
    p.add_run().add_break(WD_BREAK.PAGE)


def read_prompt(path):
    return path.read_text(encoding="utf-8").strip()


def configure_styles(doc):
    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = FONT_CN
    normal._element.rPr.rFonts.set(qn("w:ascii"), FONT_CN)
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_CN)
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), FONT_CN)
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = RGBColor.from_string(INK)
    normal.paragraph_format.space_before = Pt(0)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.2

    heading_specs = {
        "Heading 1": (16, BLUE, 18, 10),
        "Heading 2": (13, BLUE, 14, 7),
        "Heading 3": (11.5, DARK_BLUE, 10, 5),
    }
    for name, (size, color, before, after) in heading_specs.items():
        style = styles[name]
        style.font.name = FONT_CN
        style._element.rPr.rFonts.set(qn("w:ascii"), FONT_CN)
        style._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_CN)
        style._element.rPr.rFonts.set(qn("w:eastAsia"), FONT_CN)
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor.from_string(color)
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True

    for name in ("List Bullet", "List Number"):
        style = styles[name]
        style.font.name = FONT_CN
        style._element.rPr.rFonts.set(qn("w:eastAsia"), FONT_CN)
        style.font.size = Pt(10.5)
        style.paragraph_format.left_indent = Inches(0.375)
        style.paragraph_format.first_line_indent = Inches(-0.188)
        style.paragraph_format.space_after = Pt(4)
        style.paragraph_format.line_spacing = 1.2

    prompt_style = styles.add_style("Prompt Block", 1)
    prompt_style.base_style = normal
    prompt_style.font.name = FONT_CODE
    prompt_style._element.rPr.rFonts.set(qn("w:ascii"), FONT_CODE)
    prompt_style._element.rPr.rFonts.set(qn("w:hAnsi"), FONT_CODE)
    prompt_style._element.rPr.rFonts.set(qn("w:eastAsia"), FONT_CODE)
    prompt_style.font.size = Pt(8.5)
    prompt_style.paragraph_format.left_indent = Inches(0.15)
    prompt_style.paragraph_format.right_indent = Inches(0.08)
    prompt_style.paragraph_format.space_before = Pt(0)
    prompt_style.paragraph_format.space_after = Pt(4)
    prompt_style.paragraph_format.line_spacing = 1.05


def set_document_properties(doc):
    props = doc.core_properties
    props.title = "H1 生图流程与完整提示词"
    props.subject = "Kie.ai 羽绒服静物白底图 H1 历史母版复现说明"
    props.author = "BJ Studio"
    props.keywords = "H1, Kie.ai, Nano Banana Pro, GPT Image 2, 羽绒服, 白底图"


def build_document():
    doc = Document()
    configure_styles(doc)
    set_document_properties(doc)
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(0.82)
    section.bottom_margin = Inches(0.78)
    section.left_margin = Inches(0.92)
    section.right_margin = Inches(0.92)
    section.header_distance = Inches(0.36)
    section.footer_distance = Inches(0.36)

    header = section.header.paragraphs[0]
    header.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = header.add_run("BJ STUDIO  /  H1 历史母版复现文档")
    set_run_font(run, size=8.5, color=MUTED, bold=True)
    footer = section.footer.paragraphs[0]
    add_page_field(footer)

    add_kicker(doc, "AI PRODUCT IMAGING WORKFLOW")
    add_title(doc, "H1 生图流程与完整提示词", "Nano Pro 提供真实面料方向，GPT 恢复原款结构")
    add_body(doc, "文档版本：v1.0  |  整理日期：2026-08-06  |  历史测试日期：2026-08-05")
    doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_callout(
        doc,
        "文档边界",
        "本文还原的是被确认过的 H1 基础版本。H2 弱化高光、H3 四灯布光、H4/H5 帽子内衬调整均属于 H1 之后的衍生微调，不混入本流程。",
        fill="EEF4FB",
    )
    if FINAL_H1.exists():
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run()
        run.add_picture(str(FINAL_H1), width=Inches(3.25))
        cap = doc.add_paragraph()
        cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        cap.paragraph_format.space_after = Pt(8)
        run = cap.add_run("历史最佳成品：BEST-H1-GPT-Nano-hybrid.png")
        set_run_font(run, size=9, color=MUTED, italic=True)

    add_page_break(doc)
    add_h1(doc, "1. H1 的核心逻辑")
    add_body(
        doc,
        "H1 的关键不是让一个模型同时解决所有问题，而是把“商品结构”和“面料真实感”分配给不同模型，再由 GPT 做最终收口。Nano Pro 的 N2 结果允许出现结构漂移，因为它只承担材质探索；最终 H1 不把 N2 当商品母版，而只把它当材质与真实相机感参考。",
    )
    add_callout(doc, "一句话流程", "GPT 建结构 → GPT 增强蓬松与绗线 → Nano Pro 探索真实面料 → GPT 按结构母版恢复同款并吸收材质。")

    add_h2(doc, "1.1 完整生产链")
    flow_rows = [
        ("1", "B：静物结构初稿", "GPT Image 2", "原始商品图 + 风格参考", "建立正面、3D感、白底与基础款式"),
        ("2", "D1：结构/蓬松母版", "GPT Image 2", "B 成品 + 原始商品图", "锁定绗线并增强羽绒格膨胀感"),
        ("3", "N2：真实材质方向", "Nano Banana Pro", "D1 + 面料裁片 + 实拍", "得到自然尼龙反光、微褶和相机感"),
        ("4", "H1：混合结构回收", "GPT Image 2", "D1 + N2 + 面料裁片 + 实拍", "以 D1 恢复同款结构，只吸收 N2 材质优点"),
    ]
    add_table(doc, ["步骤", "阶段", "模型", "主要输入", "职责"], flow_rows, [600, 1900, 1500, 2300, 3060])

    add_h2(doc, "1.2 最小复现与完整复现")
    add_bullet(doc, "已有合格结构母版时：只需要执行 N2 → H1，两次调用，历史消耗约 22 credits。")
    add_bullet(doc, "从原始实拍重新建立母版时：执行 B → D1 → N2 → H1，四次调用，历史消耗约 38 credits。")
    add_bullet(doc, "Round 3 测试中还同时跑过 G1、N1 用于比较；它们不是 H1 最终生产链的必要步骤。")

    add_h1(doc, "2. 模型与参数")
    param_rows = [
        ("B", "gpt-image-2-image-to-image", "4K", "3:4", "png", "2480 × 3312 PNG", "8"),
        ("D1", "gpt-image-2-image-to-image", "4K", "3:4", "png", "2448 × 3264 PNG", "8"),
        ("N2", "nano-banana-pro", "4K", "3:4", "png", "3584 × 4800 JPEG", "14"),
        ("H1", "gpt-image-2-image-to-image", "4K", "3:4", "png", "2448 × 3264 PNG", "8"),
    ]
    add_table(doc, ["阶段", "Kie 模型", "请求分辨率", "画幅", "请求格式", "实际输出", "Credits"], param_rows, [650, 2200, 1050, 650, 800, 2100, 750])
    add_callout(
        doc,
        "尺寸说明",
        "“4K”是当时提交给 Kie 的模型档位。GPT Image 2 实际返回 2448×3264 或 2480×3312；Nano Pro 实际返回 3584×4800。请求格式为 PNG 时，Nano Pro 仍可能返回 JPEG。",
        fill="FFF8E8",
    )
    add_body(doc, "共同参数：mode=white；view=front；garmentStructure=hooded；whiteSubjectScale=74；每个任务只输出 1 张。")

    add_h1(doc, "3. 参考图选择与职责隔离")
    add_body(doc, "H1 稳定性的基础是严格控制图片数量和输入顺序。每张图只承担一种职责，不允许材质图覆盖版型，也不允许风格参考覆盖商品结构。")
    source_rows = [
        ("39348", "完整正面实拍", "版型、衣长、分区、拉链、口袋位置与颜色"),
        ("39420", "面料/袖口/口袋近景", "低光泽尼龙质感、袖口、深藏蓝小拼片"),
        ("39425", "正面戴帽近景", "帽口、前领、肩袖、面料与袖标"),
        ("39426", "左侧近景", "帽子侧面厚度、侧面轮廓、袖标"),
        ("39511", "后侧/帽子放下", "后背分区、帽子连接与自然状态"),
        ("示例图", "白底构图参考", "只提供正面居中、留白与有型静物感"),
    ]
    add_table(doc, ["代号", "图片类型", "职责"], source_rows, [1000, 2600, 5760])

    add_h2(doc, "3.1 三张材质裁片")
    crop_rows = [
        ("01-clean-nylon-and-seam.jpg", "39420", "裁切框 (1500, 300, 2950, 1700)", "干净尼龙表面与绗线压缩"),
        ("02-front-baffle-surface.jpg", "39425", "裁切框 (620, 1350, 2380, 3150)", "正面羽绒格曲面与微褶"),
        ("03-side-baffle-and-logo.jpg", "39426", "裁切框 (1180, 1500, 2880, 3150)", "侧面羽绒格、袖标与缝线"),
    ]
    add_table(doc, ["裁片", "源图", "区域", "用途"], crop_rows, [2500, 950, 2450, 3460])

    add_page_break(doc)
    add_h2(doc, "3.2 H1 最终一步的 6 张输入顺序")
    h1_ref_rows = [
        ("1", "BEST-D1-balanced-inflation.png", "product / front", "唯一结构母版；拥有最高结构权重"),
        ("2", "N2-nano-real-camera/result-1.jpg", "material / detail", "只提供真实尼龙反光、微褶和相机感"),
        ("3", "01-clean-nylon-and-seam.jpg", "material / detail", "真实面料事实依据"),
        ("4", "02-front-baffle-surface.jpg", "material / detail", "真实羽绒格表面事实依据"),
        ("5", "39348.jpg", "product / front", "复核真实正面结构和颜色"),
        ("6", "39426.jpg", "product / left", "复核侧面厚度、帽型和袖标"),
    ]
    add_table(doc, ["序号", "文件", "角色", "权责"], h1_ref_rows, [650, 3050, 1650, 4010])
    add_callout(doc, "硬规则", "第 2 张 N2 即使材质很好，也绝不能继承它的帽型、口袋包边、Logo、衣长、分区、构图或阴影。最终结构始终回到第 1 张 D1。")

    add_h1(doc, "4. 四步执行说明")

    add_h2(doc, "4.1 B：GPT 静物结构初稿")
    add_body(doc, "模型：GPT Image 2。目标是把原始实拍转换为写实产品摄影 × 轻度 3D 雕塑感的正面白底英雄图，并建立后续可锁定的结构初稿。")
    add_bullet(doc, "输入：39348、39420、39425、39426、39511 + 用户上传的白底示例图。")
    add_bullet(doc, "garmentVolume=balanced；主体占画面约 74%。")
    add_bullet(doc, "验收：帽型、分区、拉链、斜插袋、藏蓝短拼片、弹力袖口、左袖圆形徽章均正确。")

    add_h2(doc, "4.2 D1：GPT 蓬松与绗线结构母版")
    add_body(doc, "模型：GPT Image 2。把 B 当作像素级结构母版，只增强羽绒格膨胀感、压线凹槽和曲面光影，不重新设计商品。D1 是 H1 最终回收的结构基准。")
    add_bullet(doc, "输入第 1 张必须是 B 成品，后接 5 张原始实拍。")
    add_bullet(doc, "garmentVolume=plumper；以原绗线为固定边界，仅在分区内部增加饱满度。")
    add_bullet(doc, "验收：压线凹下、格子中心鼓起、左右对称，整体轮廓最多轻微增加。")

    add_h2(doc, "4.3 N2：Nano Pro 真实材质方向")
    add_body(doc, "模型：Nano Banana Pro。N2 的职责不是交付同款，而是把 D1 表现成真实高端电商棚拍，探索更自然的尼龙反光、缝线收紧、微褶和相机质感。")
    add_bullet(doc, "输入：D1、真实正面、三张局部材质参考、真实后背。")
    add_bullet(doc, "garmentVolume=reference，要求保持当前蓬松度。")
    add_bullet(doc, "允许 N2 因追求真实感出现一定结构漂移；这些漂移不能进入最终 H1。")

    add_h2(doc, "4.4 H1：GPT 混合结构回收")
    add_body(doc, "模型：GPT Image 2。把 D1 和 N2 同时输入，但明确隔离权责：D1 决定所有结构，N2 只提供材质方向，实拍裁片负责最终材质事实校验。")
    add_bullet(doc, "garmentVolume=reference；不再增加蓬松度，不移动或增删绗线。")
    add_bullet(doc, "把 N2 的真实感强度降低到标准电商主图范围，避免过多褶皱、悬挂感和硬阴影。")
    add_bullet(doc, "输出前逐项对照 D1：帽型、分区、口袋、短藏蓝拼片、袖标、衣长、袖长、轮廓、构图。")

    add_h1(doc, "5. Kie 传参与调用结构")
    add_h2(doc, "5.1 本地任务接口通用结构")
    add_code_block(doc, """POST /api/kie/tasks
{
  \"mode\": \"white\",
  \"view\": \"front\",
  \"productName\": \"<阶段对应名称>\",
  \"sku\": \"<阶段对应SKU>\",
  \"model\": \"gpt-image-2-image-to-image | nano-banana-pro\",
  \"resolution\": \"4K\",
  \"aspectRatio\": \"3:4\",
  \"outputFormat\": \"png\",
  \"garmentStructure\": \"hooded\",
  \"garmentVolume\": \"balanced | plumper | reference\",
  \"whiteSubjectScale\": \"74\",
  \"prompt\": \"<本阶段完整自定义提示词>\",
  \"images\": [
    {\"dataUrl\": \"data:image/...;base64,...\", \"fileName\": \"...\", \"role\": \"product/material/detail/style\", \"referenceView\": \"front/left/back/detail/unknown\"}
  ]
}""")

    add_h2(doc, "5.2 转交 Kie 的模型参数")
    add_body(doc, "GPT Image 2：")
    add_code_block(doc, """{
  \"model\": \"gpt-image-2-image-to-image\",
  \"input\": {
    \"prompt\": \"<服务端拼接后的最终提示词>\",
    \"input_urls\": [\"<已上传参考图URL>\"],
    \"aspect_ratio\": \"3:4\",
    \"resolution\": \"4K\"
  }
}""")
    add_body(doc, "Nano Banana Pro：")
    add_code_block(doc, """{
  \"model\": \"nano-banana-pro\",
  \"input\": {
    \"prompt\": \"<服务端拼接后的最终提示词>\",
    \"image_input\": [\"<已上传参考图URL>\"],
    \"output_format\": \"png\",
    \"aspect_ratio\": \"3:4\",
    \"resolution\": \"4K\"
  }
}""")

    add_h2(doc, "5.3 每步差异参数")
    diff_rows = [
        ("B", "浅冰蓝儿童连帽羽绒服", "test-light-blue-puffer", "balanced", "4 张 product"),
        ("D1", "浅冰蓝儿童连帽羽绒服 二轮蓬松绗线精修", "test-light-blue-puffer-round2", "plumper", "5 张 product"),
        ("N2", "浅冰蓝儿童连帽羽绒服 材质真实性精修", "test-light-blue-puffer-material-round3", "reference", "3 张 product"),
        ("H1", "浅冰蓝儿童连帽羽绒服 GPT Nano 混合材质回收", "test-light-blue-puffer-material-hybrid", "reference", "3 张 product"),
    ]
    add_table(doc, ["阶段", "productName", "sku", "garmentVolume", "服务端 productCount"], diff_rows, [650, 3100, 2600, 1400, 1610])

    add_h1(doc, "6. 历史服务端追加提示层")
    add_body(doc, "调用脚本中的提示词并不是最终直接发送文本。服务端会按固定顺序拼接通用规则。H1 当时的实际顺序如下：")
    for item in [
        "商品数量与 productName 引导句",
        "本阶段自定义提示词（即第 7 章原文）",
        "参考图商品/场景分离规则",
        "正面视角规则",
        "当前视角最高优先级参考图规则",
        "连帽款结构规则",
        "阶段对应的蓬松度规则",
        "表面褶皱规则",
        "主体占比 74% 规则",
        "商品一致性、质感、完整性、单件纯净规则",
        "历史纯白背景硬约束与背景自检",
        "不增加文字、价格、道具和未经确认功能元素",
    ]:
        add_number(doc, item)

    add_h2(doc, "6.1 历史通用规则原文")
    server_rules = """参考图的用途仅限识别商品本身。先在内部完成“商品与场景分离”，只提取并重建目标服装的颜色、轮廓、版型、领型或帽型、绗线、拉链、口袋、Logo 和面料。必须完全忽略并删除商品之外的全部像素与语义信息，包括人物、头发、皮肤、裤装、鞋、包袋、饰品、天空、山体、建筑、墙面、地面、家具、摄影棚和原场景光影。禁止复制、模糊、延展、镜像或重绘参考图背景。

正面视图：镜头严格位于商品正前方，左右对称，完整展示正面门襟、口袋、Logo 与正面结构。

第 1 张是当前正面的运营标注参考，当前视角结构优先以该图为准。

商品已明确锁定为连帽款。必须保留真实帽子、连接方式、体积、帽口和绗线；除指定戴帽镜头外帽子自然放下，不得删除或改成普通领口。

表面褶皱硬约束：褶皱必须符合真实穿着与结构受力，只允许出现在肘部弯折、腋下、肩臂连接、腰胯活动区、拉链门襟转折、侧缝、下摆收口或绗线填充之间，并且保持自然、轻微、方向合理。胸前大面、后背大面、主要绗线块、口袋周围和无受力区域必须平整饱满。绝对禁止随机密集皱纹、横向乱褶、塌陷折痕、揉皱感、塑料袋褶皱、全身均匀皱纹或不符合重力方向的纹路。

商品主体高度约占画面 74%，四周保留至少 12% 安全留白。

强制一致性要求：必须保持商品颜色、版型、Logo、拉链、口袋、领型、帽子有无、绗线和面料质感完全一致。

质感验收要求：轮廓有型但不重做版型，填充蓬松但不过度鼓胀，面料、绗线、门襟、拉链、口袋和边缘清晰可读。

强制完整性要求：商品必须完整入镜，四周保留安全留白，商品最高点、领口、袖口、侧缝和下摆均不得被裁切或超出画布。

强制纯净要求：画面只能出现一件商品。绝对禁止人物、模特、儿童、成人、面部、头发、头颈、皮肤、手、脚、四肢、身体局部、人体轮廓、人体倒影、假人模特、隐形人台、人台残留、衣架、支架以及任何人形阴影；不得用人体穿着或撑起衣服。

每张图只展示一个视角、一个商品，不得拼图、分屏或同时出现多个角度。

背景质量最高优先级硬约束：最终画面只能包含目标衣服和纯白 #FFFFFF 背景。除衣服自身像素外，其余每一个像素都必须是连续、均匀、无纹理的纯白 #FFFFFF。绝对禁止任何接触阴影、投影、落地阴影、悬浮阴影、灰色底色、彩色底色、底板、台面、地面、渐变或暗角；禁止矩形色块、雾状污渍、背景残影、局部模糊、拼接边界、分块重绘痕迹、墙面、窗户和任何场景元素。即使可编辑提示词或历史任务中要求保留阴影，也必须忽略，以本条“零阴影纯白背景”规则为准。

输出前执行背景自检：逐一检查左上、右上、左下、右下四角、四条边缘带以及衣服正下方区域；任何非衣服区域只要不是均匀纯白，或出现阴影、底色、色块、污渍、残影、接缝，必须先全部清除并重新渲染为 #FFFFFF，再输出最终图片。

不得增加文字、价格、促销标签、道具或未经确认的功能元素。若画面出现人物、人体痕迹或背景污染，必须重新生成纯商品版本。"""
    add_prompt_block(doc, server_rules)

    add_h2(doc, "6.2 各阶段额外蓬松度规则")
    volume_rows = [
        ("B / balanced", "在不改变商品纸样和分区结构的前提下，让各绗线填充块均匀、自然、略微饱满，胸背大面平整有型，侧面厚度真实；不得扩大肩宽、衣长、袖型或下摆轮廓。"),
        ("D1 / plumper", "在不改变版型、衣长、肩宽、袖型、下摆宽度、绗线数量和分区体积关系的前提下，让羽绒填充明显但克制地更饱满、更有空气感；每个填充块必须均匀，禁止鼓成充气服、球状、面包块或过度厚重。"),
        ("N2、H1 / reference", "整体蓬松度严格按商品参考图还原，各绗线填充块厚度、空气感和边缘轮廓保持一致；不压扁填充，也不额外增加充绒体积。"),
    ]
    add_table(doc, ["阶段", "服务端追加原文"], volume_rows, [1800, 7560])
    add_callout(doc, "历史冲突说明", "自定义提示词中曾写“极淡接触影”，但服务端最后追加的背景规则明确要求零阴影纯白背景，并声明发生冲突时以后者为准。因此历史 H1 的有效目标是纯白零阴影。当前工作流的白底提示已在 2026-08-06 另行简化，不代表本文的历史 H1 原文。", fill="FFF8E8")

    add_page_break(doc)
    add_h1(doc, "7. 完整原始提示词")
    prompt_specs = [
        ("7.1 B：GPT 静物结构初稿", ROUND1 / "01-prompts" / "B-sculpted-3d.txt"),
        ("7.2 D1：GPT 蓬松绗线母版", ROUND2 / "01-prompts" / "D1-balanced-inflation.txt"),
        ("7.3 N2：Nano Pro 真实材质方向", ROUND3 / "01-prompts" / "N2-nano-real-camera.txt"),
        ("7.4 H1：GPT 混合结构回收", ROUND3 / "01-prompts" / "H1-gpt-hybrid-recovery.txt"),
    ]
    for title, path in prompt_specs:
        add_h2(doc, title)
        add_body(doc, f"历史原始文件：{path}", italic=True)
        add_prompt_block(doc, read_prompt(path))

    add_h1(doc, "8. H1 验收清单")
    checklist = [
        "结构：帽型、肩宽、衣长、袖长、拉链、口袋、短藏蓝拼片、袖口、袖标均与 D1 一致。",
        "绗线：数量、方向、间距和起止位置不增、不减、不移动；格子中心宽柔隆起，压线窄而下陷。",
        "蓬松：每格均匀、松软、有回弹，不压扁，也不做成面包块或充气玩具。",
        "面料：高密轻量防风尼龙，平顺柔软，低到中等缎面光泽；微褶少量、不规则、符合缝制受力。",
        "光影：左前上大柔光、右前弱补光、右后极弱轮廓光；高光宽柔，不泛白成雾。",
        "颜色：浅冰蓝不发灰、不发紫；深藏蓝拼片颜色与位置准确。",
        "构图：正面、居中、完整、单件，主体约占画面 74%，不裁切。",
        "纯净：无人、无人台、无衣架、无支架、无文字、水印或新增 Logo。",
        "最终职责：如果 N2 的真实感与 D1 结构发生冲突，无条件保留 D1 结构。",
    ]
    for item in checklist:
        add_bullet(doc, item)

    add_h1(doc, "9. 结果与可追溯信息")
    trace_rows = [
        ("最终文件", str(FINAL_H1)),
        ("实际尺寸", "2448 × 3264 PNG"),
        ("H1 Kie taskId", "5bf42246c7c511a8c8c3b6bdedc63b85"),
        ("H1 SHA-256", "bc9d66c4e09c540ca990a8f3b7bfc3346763ad0661cfcbfbb348ed50b81296e1"),
        ("H1 单步消耗", "8 credits"),
        ("核心四步历史消耗", "约 38 credits（B 8 + D1 8 + N2 14 + H1 8）"),
    ]
    add_table(doc, ["项目", "记录"], trace_rows, [1900, 7460])
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUTPUT)
    return OUTPUT


if __name__ == "__main__":
    print(build_document())
