from pathlib import Path
from datetime import date

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent
OUT = ROOT / "FLY_KID_AI_Studio_PRD_v0.9.docx"
DIAGRAM = ROOT / "prd_business_flow.png"

# standard_business_brief token map
PAGE_WIDTH_DXA = 12240
PAGE_HEIGHT_DXA = 15840
CONTENT_WIDTH_DXA = 9360
TABLE_INDENT_DXA = 120
CELL_MARGINS = {"top": 80, "bottom": 80, "start": 120, "end": 120}
BLUE = "2E74B5"
DARK_BLUE = "1F4D78"
INK = "17202A"
MUTED = "5F6B76"
LIGHT_GRAY = "F2F4F7"
BLUE_GRAY = "E8EEF5"
PALE_GREEN = "EDF6E8"
GREEN = "5B7F36"
PALE_GOLD = "FFF8E6"
GOLD = "7A5A00"
PALE_RED = "FDEEEE"
RED = "9B1C1C"
WHITE = "FFFFFF"
BORDER = "C9D1D9"


def set_run_font(run, latin="Calibri", east_asia="Microsoft YaHei", size=None,
                 color=None, bold=None, italic=None):
    run.font.name = latin
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), latin)
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), latin)
    run._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), east_asia)
    if size is not None:
        run.font.size = Pt(size)
    if color:
        run.font.color.rgb = RGBColor.from_string(color)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def set_style_font(style, size, color=INK, bold=False):
    style.font.name = "Calibri"
    style.font.size = Pt(size)
    style.font.color.rgb = RGBColor.from_string(color)
    style.font.bold = bold
    style.element.get_or_add_rPr().rFonts.set(qn("w:ascii"), "Calibri")
    style.element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), "Calibri")
    style.element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), "Microsoft YaHei")


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, margins=CELL_MARGINS):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for edge, value in margins.items():
        node = tc_mar.find(qn(f"w:{edge}"))
        if node is None:
            node = OxmlElement(f"w:{edge}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_table_borders(table, color=BORDER, size="4"):
    tbl_pr = table._tbl.tblPr
    borders = tbl_pr.first_child_found_in("w:tblBorders")
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        tag = borders.find(qn(f"w:{edge}"))
        if tag is None:
            tag = OxmlElement(f"w:{edge}")
            borders.append(tag)
        tag.set(qn("w:val"), "single")
        tag.set(qn("w:sz"), size)
        tag.set(qn("w:space"), "0")
        tag.set(qn("w:color"), color)


def set_repeat_table_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    header = OxmlElement("w:tblHeader")
    header.set(qn("w:val"), "true")
    tr_pr.append(header)


def set_row_cant_split(row):
    tr_pr = row._tr.get_or_add_trPr()
    if tr_pr.find(qn("w:cantSplit")) is None:
        cant_split = OxmlElement("w:cantSplit")
        cant_split.set(qn("w:val"), "true")
        tr_pr.append(cant_split)


def set_table_geometry(table, widths_dxa):
    assert sum(widths_dxa) == CONTENT_WIDTH_DXA, (sum(widths_dxa), widths_dxa)
    table.autofit = False
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    tbl_pr = table._tbl.tblPr
    tbl_w = tbl_pr.first_child_found_in("w:tblW")
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.append(tbl_w)
    tbl_w.set(qn("w:w"), str(CONTENT_WIDTH_DXA))
    tbl_w.set(qn("w:type"), "dxa")
    tbl_ind = tbl_pr.first_child_found_in("w:tblInd")
    if tbl_ind is None:
        tbl_ind = OxmlElement("w:tblInd")
        tbl_pr.append(tbl_ind)
    tbl_ind.set(qn("w:w"), str(TABLE_INDENT_DXA))
    tbl_ind.set(qn("w:type"), "dxa")
    grid = table._tbl.tblGrid
    for child in list(grid):
        grid.remove(child)
    for width in widths_dxa:
        col = OxmlElement("w:gridCol")
        col.set(qn("w:w"), str(width))
        grid.append(col)
    for row in table.rows:
        set_row_cant_split(row)
        for idx, cell in enumerate(row.cells):
            tc_pr = cell._tc.get_or_add_tcPr()
            tc_w = tc_pr.first_child_found_in("w:tcW")
            if tc_w is None:
                tc_w = OxmlElement("w:tcW")
                tc_pr.append(tc_w)
            tc_w.set(qn("w:w"), str(widths_dxa[idx]))
            tc_w.set(qn("w:type"), "dxa")
            set_cell_margins(cell)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    set_table_borders(table)


def set_para_text(paragraph, text, size=9.5, color=INK, bold=False,
                  align=WD_ALIGN_PARAGRAPH.LEFT):
    paragraph.clear()
    paragraph.alignment = align
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(0)
    paragraph.paragraph_format.line_spacing = 1.08
    run = paragraph.add_run(str(text))
    set_run_font(run, size=size, color=color, bold=bold)


def add_table(doc, headers, rows, widths_dxa, header_fill=LIGHT_GRAY, font_size=9.1,
              alignments=None):
    table = doc.add_table(rows=1, cols=len(headers))
    set_table_geometry(table, widths_dxa)
    header = table.rows[0]
    set_repeat_table_header(header)
    for idx, label in enumerate(headers):
        set_cell_shading(header.cells[idx], header_fill)
        set_para_text(header.cells[idx].paragraphs[0], label, size=9.2, color=DARK_BLUE,
                      bold=True, align=(alignments[idx] if alignments else WD_ALIGN_PARAGRAPH.LEFT))
    for row_data in rows:
        cells = table.add_row().cells
        for idx, value in enumerate(row_data):
            set_para_text(cells[idx].paragraphs[0], value, size=font_size,
                          align=(alignments[idx] if alignments else WD_ALIGN_PARAGRAPH.LEFT))
    set_table_geometry(table, widths_dxa)
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(2)
    return table


def add_callout(doc, label, text, fill=PALE_GREEN, accent=GREEN):
    table = doc.add_table(rows=1, cols=1)
    set_table_geometry(table, [CONTENT_WIDTH_DXA])
    set_table_borders(table, color=accent, size="6")
    cell = table.cell(0, 0)
    set_cell_shading(cell, fill)
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.15
    r = p.add_run(f"{label}  ")
    set_run_font(r, size=10.2, color=accent, bold=True)
    r = p.add_run(text)
    set_run_font(r, size=10.2, color=INK)
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(2)
    return table


def add_paragraph(doc, text="", bold_lead=None, after=6, size=11, color=INK):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = 1.10
    if bold_lead and text.startswith(bold_lead):
        lead = p.add_run(bold_lead)
        set_run_font(lead, size=size, color=color, bold=True)
        rest = p.add_run(text[len(bold_lead):])
        set_run_font(rest, size=size, color=color)
    else:
        run = p.add_run(text)
        set_run_font(run, size=size, color=color)
    return p


def create_numbering(doc, kind="bullet"):
    numbering = doc.part.numbering_part.element
    abstract_ids = [int(el.get(qn("w:abstractNumId"))) for el in numbering.findall(qn("w:abstractNum"))]
    num_ids = [int(el.get(qn("w:numId"))) for el in numbering.findall(qn("w:num"))]
    abstract_id = max(abstract_ids, default=0) + 1
    num_id = max(num_ids, default=0) + 1
    abstract = OxmlElement("w:abstractNum")
    abstract.set(qn("w:abstractNumId"), str(abstract_id))
    multi = OxmlElement("w:multiLevelType")
    multi.set(qn("w:val"), "singleLevel")
    abstract.append(multi)
    lvl = OxmlElement("w:lvl")
    lvl.set(qn("w:ilvl"), "0")
    start = OxmlElement("w:start")
    start.set(qn("w:val"), "1")
    lvl.append(start)
    num_fmt = OxmlElement("w:numFmt")
    num_fmt.set(qn("w:val"), "bullet" if kind == "bullet" else "decimal")
    lvl.append(num_fmt)
    lvl_text = OxmlElement("w:lvlText")
    lvl_text.set(qn("w:val"), "•" if kind == "bullet" else "%1.")
    lvl.append(lvl_text)
    suff = OxmlElement("w:suff")
    suff.set(qn("w:val"), "tab")
    lvl.append(suff)
    p_pr = OxmlElement("w:pPr")
    tabs = OxmlElement("w:tabs")
    tab = OxmlElement("w:tab")
    tab.set(qn("w:val"), "num")
    tab.set(qn("w:pos"), "720")
    tabs.append(tab)
    p_pr.append(tabs)
    ind = OxmlElement("w:ind")
    ind.set(qn("w:left"), "720")
    ind.set(qn("w:hanging"), "360")
    p_pr.append(ind)
    spacing = OxmlElement("w:spacing")
    spacing.set(qn("w:after"), "160")
    spacing.set(qn("w:line"), "280")
    spacing.set(qn("w:lineRule"), "auto")
    p_pr.append(spacing)
    lvl.append(p_pr)
    r_pr = OxmlElement("w:rPr")
    r_fonts = OxmlElement("w:rFonts")
    r_fonts.set(qn("w:ascii"), "Calibri")
    r_fonts.set(qn("w:hAnsi"), "Calibri")
    r_fonts.set(qn("w:eastAsia"), "Microsoft YaHei")
    r_pr.append(r_fonts)
    lvl.append(r_pr)
    abstract.append(lvl)
    numbering.append(abstract)
    num = OxmlElement("w:num")
    num.set(qn("w:numId"), str(num_id))
    abstract_ref = OxmlElement("w:abstractNumId")
    abstract_ref.set(qn("w:val"), str(abstract_id))
    num.append(abstract_ref)
    numbering.append(num)
    return num_id


def add_list_item(doc, text, num_id, bold_lead=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(8)
    p.paragraph_format.line_spacing = 1.167
    p_pr = p._p.get_or_add_pPr()
    num_pr = OxmlElement("w:numPr")
    ilvl = OxmlElement("w:ilvl")
    ilvl.set(qn("w:val"), "0")
    num = OxmlElement("w:numId")
    num.set(qn("w:val"), str(num_id))
    num_pr.append(ilvl)
    num_pr.append(num)
    p_pr.append(num_pr)
    if bold_lead and text.startswith(bold_lead):
        lead = p.add_run(bold_lead)
        set_run_font(lead, size=11, color=INK, bold=True)
        rest = p.add_run(text[len(bold_lead):])
        set_run_font(rest, size=11, color=INK)
    else:
        run = p.add_run(text)
        set_run_font(run, size=11, color=INK)
    return p


def add_heading(doc, text, level=1):
    p = doc.add_paragraph(style=f"Heading {level}")
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    set_run_font(run, size={1: 16, 2: 13, 3: 12}[level],
                 color=BLUE if level < 3 else DARK_BLUE, bold=True)
    return p


def page_break(doc):
    p = doc.add_paragraph()
    p.add_run().add_break(WD_BREAK.PAGE)


def add_page_field(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = paragraph.add_run("第 ")
    set_run_font(run, size=9, color=MUTED)
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), "PAGE")
    r = OxmlElement("w:r")
    r_pr = OxmlElement("w:rPr")
    color = OxmlElement("w:color")
    color.set(qn("w:val"), MUTED)
    size = OxmlElement("w:sz")
    size.set(qn("w:val"), "18")
    r_pr.append(color)
    r_pr.append(size)
    r.append(r_pr)
    t = OxmlElement("w:t")
    t.text = "1"
    r.append(t)
    fld.append(r)
    paragraph._p.append(fld)
    run = paragraph.add_run(" 页")
    set_run_font(run, size=9, color=MUTED)


def build_flow_diagram(path):
    width, height = 1500, 560
    image = Image.new("RGB", (width, height), "#FFFFFF")
    draw = ImageDraw.Draw(image)
    font_path = Path("C:/Windows/Fonts/msyh.ttc")
    bold_path = Path("C:/Windows/Fonts/msyhbd.ttc")
    font = ImageFont.truetype(str(font_path), 27)
    small = ImageFont.truetype(str(font_path), 19)
    bold = ImageFont.truetype(str(bold_path if bold_path.exists() else font_path), 29)
    title = ImageFont.truetype(str(bold_path if bold_path.exists() else font_path), 34)
    draw.text((55, 28), "FLY / KID AI Studio — V1 目标业务流程", fill="#17202A", font=title)
    steps = [
        ("1", "治理预配置", "渠道 / 模板 / 模型 / 品牌"),
        ("2", "选择生成类型", "白底 / 上身 / 场景 / 详情"),
        ("3", "配置任务", "单品、原图、拍摄资产"),
        ("4", "交付预检", "源图 / 模板 / 渠道 / 资产"),
        ("5", "AI 生成候选", "默认 3 张 / 单品"),
        ("6", "运营选图", "每个单品选定候选"),
        ("7", "生成渠道包", "按渠道规格派生"),
        ("8", "交付并归档", "确认交付、资产可追溯"),
    ]
    box_w, box_h = 320, 150
    start_x, gap_x = 55, 38
    ys = [105, 320]
    for idx, (num, label, detail) in enumerate(steps):
        row, logical_col = divmod(idx, 4)
        col = logical_col if row == 0 else 3 - logical_col
        x = start_x + col * (box_w + gap_x)
        y = ys[row]
        fill = "#EDF6E8" if idx in (0, 7) else "#F2F4F7"
        outline = "#5B7F36" if idx in (0, 7) else "#B9C4CE"
        draw.rounded_rectangle((x, y, x + box_w, y + box_h), radius=18,
                               fill=fill, outline=outline, width=3)
        draw.ellipse((x + 18, y + 20, x + 64, y + 66), fill="#5B7F36")
        bbox = draw.textbbox((0, 0), num, font=bold)
        draw.text((x + 41 - (bbox[2] - bbox[0]) / 2, y + 42 - (bbox[3] - bbox[1]) / 2),
                  num, fill="#FFFFFF", font=bold, anchor="mm")
        draw.text((x + 80, y + 23), label, fill="#17202A", font=bold)
        draw.text((x + 22, y + 92), detail, fill="#5F6B76", font=small)
        if row == 0 and logical_col < 3:
            ax = x + box_w + 7
            ay = y + box_h // 2
            draw.line((ax, ay, ax + 22, ay), fill="#5B7F36", width=4)
            draw.polygon([(ax + 22, ay), (ax + 12, ay - 7), (ax + 12, ay + 7)], fill="#5B7F36")
        if row == 1 and logical_col < 3:
            ax = x - 7
            ay = y + box_h // 2
            draw.line((ax, ay, ax - 22, ay), fill="#5B7F36", width=4)
            draw.polygon([(ax - 22, ay), (ax - 12, ay - 7), (ax - 12, ay + 7)], fill="#5B7F36")
    # Step 4 transitions down to step 5; the second row then reads right-to-left.
    x = start_x + 3 * (box_w + gap_x) + box_w // 2
    y1 = ys[0] + box_h + 8
    y2 = ys[1] - 8
    draw.line((x, y1, x, y2), fill="#5B7F36", width=4)
    draw.polygon([(x, y2), (x - 7, y2 - 11), (x + 7, y2 - 11)], fill="#5B7F36")
    image.save(path, quality=95)


def configure_document(doc):
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(1)
    section.right_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    normal = doc.styles["Normal"]
    set_style_font(normal, 11, INK)
    normal.paragraph_format.space_before = Pt(0)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.10

    h1 = doc.styles["Heading 1"]
    set_style_font(h1, 16, BLUE, True)
    h1.paragraph_format.space_before = Pt(16)
    h1.paragraph_format.space_after = Pt(8)
    h1.paragraph_format.keep_with_next = True

    h2 = doc.styles["Heading 2"]
    set_style_font(h2, 13, BLUE, True)
    h2.paragraph_format.space_before = Pt(12)
    h2.paragraph_format.space_after = Pt(6)
    h2.paragraph_format.keep_with_next = True

    h3 = doc.styles["Heading 3"]
    set_style_font(h3, 12, DARK_BLUE, True)
    h3.paragraph_format.space_before = Pt(8)
    h3.paragraph_format.space_after = Pt(4)
    h3.paragraph_format.keep_with_next = True

    header = section.header
    hp = header.paragraphs[0]
    hp.paragraph_format.space_after = Pt(0)
    hp.paragraph_format.tab_stops.add_tab_stop(Inches(6.5), WD_TAB_ALIGNMENT.RIGHT)
    r = hp.add_run("FLY / KID AI STUDIO  ·  产品需求文档")
    set_run_font(r, size=8.5, color=MUTED, bold=True)
    r = hp.add_run("\tPRD v0.9")
    set_run_font(r, size=8.5, color=MUTED)

    fp = section.footer.paragraphs[0]
    add_page_field(fp)


def build_document():
    build_flow_diagram(DIAGRAM)
    doc = Document()
    configure_document(doc)
    bullet_id = create_numbering(doc, "bullet")
    decimal_id = create_numbering(doc, "decimal")

    # Cover / memo masthead — no decorative bottom border.
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(42)
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run("PRODUCT REQUIREMENTS DOCUMENT")
    set_run_font(r, size=10.5, color=GREEN, bold=True)

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(6)
    r = p.add_run("FLY / KID AI Studio")
    set_run_font(r, size=26, color=INK, bold=True)

    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(22)
    r = p.add_run("桌面端电商视觉生产平台 PRD")
    set_run_font(r, size=15, color=MUTED)

    meta_rows = [
        ("文档版本", "v0.9 · 原型评审稿"),
        ("文档日期", "2026-07-21"),
        ("产品范围", "桌面端；移动端不在本期范围"),
        ("业务对象", "童装电商视觉生产、渠道交付与资产治理"),
        ("核心约束", "涉及人物的生成仅允许使用欧美童模"),
    ]
    add_table(doc, ["文档属性", "说明"], meta_rows, [1800, 7560], font_size=10)
    add_callout(
        doc,
        "产品定位",
        "以品牌单品和商品原图为中心，将 AI 图片生成、运营选图、渠道规格派生、交付确认和资产归档串成一条可治理、可追溯的桌面端生产链路。",
    )
    add_paragraph(
        doc,
        "本 PRD 基于当前可运行原型反向梳理，并将“页面已实现”“业务应有规则”和“原型待补齐项”分开表达，作为下一轮产品评审、交互完善及研发拆解的共同基线。",
        after=0,
        color=MUTED,
    )

    page_break(doc)
    add_heading(doc, "1. 文档目标与范围", 1)
    add_heading(doc, "1.1 业务背景", 2)
    add_paragraph(doc, "童装电商视觉生产同时面临多渠道尺寸规则、商品真实性、人物合规、批量效率和素材追溯要求。传统人工修图与分散式文件流转难以稳定复用模板、统一品牌规则，也难以追踪每张成品由哪一张原图、哪个模型和哪组参数产生。")
    add_heading(doc, "1.2 产品目标", 2)
    for text in [
        "用四种明确的生成任务承接主要电商视觉需求，降低创建任务的认知成本。",
        "通过单品、原图、模板、渠道和拍摄资产预检，减少无效生成与渠道退回。",
        "以任务快照和交付包为核心，确保成品可回溯至 SKU、源图、模板、模型、提示词和审核/交付动作。",
        "将渠道、模板、品牌、模型和权限统一纳入治理后台，避免生产端自由配置造成失控。",
    ]:
        add_list_item(doc, text, bullet_id)
    add_heading(doc, "1.3 本期范围", 2)
    scope_rows = [
        ("包含", "桌面端工作台、任务生产、四类图片生成、欧美童模/姿势/场景选择、任务队列、渠道交付包、单品与成品资产、治理后台。"),
        ("首发渠道", "天猫旗舰店、京东自营、拼多多旗舰店、唯品会、淘宝店铺。"),
        ("不包含", "移动端、真实支付/计费、真实 AI 模型调用、渠道 API 自动发布、企业级 SSO、真实 NAS/对象存储接入。"),
        ("演示边界", "当前数据主要存于浏览器 LocalStorage，生成进度、监控和部分日志为模拟数据。"),
    ]
    add_table(doc, ["范围类型", "说明"], scope_rows, [1700, 7660], font_size=9.8)
    page_break(doc)
    add_heading(doc, "1.4 成功指标（上线后建议）", 2)
    metrics = [
        ("生产效率", "单个任务配置时间 ≤ 2 分钟；标准白底图批量任务平均交付时间较人工流程下降 50%。"),
        ("一次通过率", "通过源图、模板、人物和渠道预检后，渠道退回率 ≤ 5%。"),
        ("资产复用", "可复用模板/拍摄资产覆盖率 ≥ 80%；已归档成品可 100% 追溯到任务快照。"),
        ("治理合规", "非授权角色无法访问治理后台；人物生成 100% 使用后台启用的欧美童模。"),
    ]
    add_table(doc, ["指标维度", "建议口径"], metrics, [1900, 7460], font_size=9.6)

    add_heading(doc, "2. 用户角色与权限", 1)
    add_paragraph(doc, "角色权限采用“视图可见 + 动作可执行”双层控制。超级管理员拥有全量权限，其他角色按职责最小化授权。")
    role_rows = [
        ("超级管理员", "系统治理与生产兜底", "全部工作台与治理后台", "成员、渠道、工作流、模型、品牌、模板、存储、日志、监控及所有生产动作"),
        ("运营操作员", "创建任务并推动交付", "工作台、任务、生成、资产、拍摄资产、模板、品牌、数据", "创建/暂停/重试任务、选择拍摄资产、交付确认、下载导出"),
        ("选图归档员", "候选选图与素材归档", "工作台、任务、资产", "选择候选、归档、下载导出、查看来源任务"),
        ("内容管理员", "模板与品牌内容维护", "工作台、任务、资产、拍摄资产、模板、品牌", "模板草稿、品牌规则、品牌素材、拍摄资产复用"),
        ("数据查看员", "查看生产与资产数据", "工作台、资产、数据看板", "只读查看与追溯，不可创建或修改"),
    ]
    add_table(doc, ["角色", "主要职责", "可见范围", "关键权限"], role_rows,
              [1500, 2000, 2300, 3560], font_size=8.8)
    add_callout(doc, "权限规则", "管理后台仅超级管理员可进入；切换演示身份后，应同步刷新导航、按钮和治理入口。角色名称需要在生产端与后台成员模块中保持一致。", fill=PALE_GOLD, accent=GOLD)

    add_heading(doc, "3. 核心业务对象", 1)
    object_rows = [
        ("品牌单品", "SKU、品名、颜色、品类、季节、商品图、源图 ID", "任务输入与资产归属的主索引"),
        ("商品原图", "上传文件或单品库源图", "用于保护颜色、版型、Logo、拉链、口袋和纹理"),
        ("生产模板", "图片类型、提示词、禁止项、可用模特/姿势/场景", "约束生成方法及可用资产"),
        ("拍摄资产", "欧美童模、姿势、场景及状态", "上身图与场景图的必选输入"),
        ("生产任务", "任务名、类型、SKU、渠道、尺寸、模型、工作流、快照、状态", "承载一次生产批次及状态流转"),
        ("候选图", "候选 ID、图片、机评分、选择状态", "每个单品默认生成 3 张，供运营选图"),
        ("渠道交付包", "单品 × 渠道、规格、候选来源、交付状态", "按渠道规则派生的待交付文件"),
        ("成品资产", "任务/候选/源图/模板/模型/审批/交付快照", "交付后归档，可检索、下载和追溯"),
    ]
    add_table(doc, ["对象", "关键字段", "业务作用"], object_rows, [1750, 4050, 3560], font_size=8.9)

    add_heading(doc, "4. 端到端业务流程", 1)
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run()
    run.add_picture(str(DIAGRAM), width=Inches(6.5))
    inline = run._r.getparent().getparent()
    try:
        inline.docPr.set("descr", "V1 目标业务流程：治理预配置、选择生成类型、配置任务、交付预检、AI生成候选、运营选图、生成渠道包、交付并归档")
    except Exception:
        pass
    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap.paragraph_format.space_after = Pt(10)
    r = cap.add_run("图 1  V1 目标业务流程（建议统一状态机）")
    set_run_font(r, size=9, color=MUTED, italic=True)
    flow_steps = [
        "治理预配置：管理员启用首发渠道、工作流和模板，绑定品牌单品及可用拍摄资产。",
        "选择生成类型：运营从左侧 AI 生成菜单进入白底图、模特上身图、场景主图或详情与营销图。",
        "配置任务：选择一个或多个单品，可补充上传原图；设置模板、渠道、比例、尺寸、构图和一致性阈值。",
        "交付预检：系统校验商品源图、模板适配、渠道规格以及人物/姿势/场景资产是否齐全。",
        "AI 生成候选：任务进入队列，按单品生成候选图；默认每个单品 3 张。",
        "运营选图：操作员按单品选择满意候选，必要时驳回或重新生成。",
        "生成渠道包：系统按“已选候选 × 目标渠道”派生交付包，并锁定任务快照。",
        "交付并归档：运营下载或标记已交付；全部渠道确认后任务转已归档，成品进入资产库。",
    ]
    for text in flow_steps:
        add_list_item(doc, text, decimal_id)

    add_heading(doc, "4.1 核心业务原则", 2)
    principles = [
        "先治理、后生产：生产端仅消费后台启用的渠道、工作流、模板和资产。",
        "类型即任务：生成类型拆为独立入口，每类只展示必要字段，避免一个大表单承载所有需求。",
        "上身资产常显：模特上身图的欧美童模和姿势是任务输入，即使模板处于草稿也应显示；但未启用模板时不得最终提交。",
        "交付才归档：生成完成不等于任务完成，所有目标渠道确认交付后才进入已归档。",
        "全链路可追溯：任务创建后锁定字段快照，成品必须保留候选、源图、模板、模型、渠道和操作人关系。",
    ]
    for text in principles:
        add_list_item(doc, text, bullet_id)

    add_heading(doc, "5. 四类图片生成功能", 1)
    mode_rows = [
        ("商品白底图", "标准白底图", "标准白底图 02", "1:1", "无", "纯净白底、主体居中、渠道标准主图"),
        ("模特上身图", "模特图", "欧美童模上身 01", "3:4", "欧美童模 + 姿势", "展示版型与穿着效果；仅欧美童模"),
        ("场景主图", "场景图", "雪地场景主图 01", "1:1", "欧美童模 + 姿势 + 场景", "活动氛围与渠道主图"),
        ("详情与营销图", "详情图", "商品细节特写 03", "3:4", "按模板可选", "商品细节、卖点模块、营销内容"),
    ]
    add_table(doc, ["生成入口", "标准类型", "默认模板", "默认比例", "必选资产", "目标输出"], mode_rows,
              [1350, 1200, 1750, 850, 1800, 2410], font_size=8.5)

    add_heading(doc, "5.1 通用生产配置", 2)
    common_rows = [
        ("单品库", "支持多选；作为 SKU、品类、颜色与源图关系的主输入。", "可选其一：单品或上传原图"),
        ("原图上传", "支持 JPG、PNG、WEBP；单张建议不超过 8 MB。", "与单品至少提供一种来源"),
        ("生产模板", "仅显示与生成类型匹配且已启用的模板。", "提交必选"),
        ("投放渠道", "首发五渠道，可多选；决定交付包数量和规格。", "至少 1 个"),
        ("输出规格", "比例、像素尺寸、文件格式、构图、主体占比、文案安全区。", "比例变化时联动推荐尺寸"),
        ("生成控制", "优先级、模型、自动工作流、一致性阈值。", "默认阈值 95%"),
    ]
    add_table(doc, ["配置项", "规则", "校验"], common_rows, [1650, 5000, 2710], font_size=9)

    add_heading(doc, "5.2 模特上身图专项要求", 2)
    for text in [
        "模特选择器位于生产配置首屏，必须同时显示“更换模特”和“更换姿势”，不能藏在高级设置中。",
        "仅展示后台启用且被当前模板允许的欧美童模；当前原型可选 Noah、Mia、Leo、Sophie、Finn 共 5 个。",
        "模特需展示年龄段、性别和风格；姿势需展示适用年龄段和姿势类型。",
        "人物提示词硬性追加欧美童模约束；禁止成人模特和非欧美童模。",
        "若模板尚未启用，模特/姿势仍可预选，但预检中的模板项应标记为“无可用模板”，提交按钮保持禁用。",
    ]:
        add_list_item(doc, text, bullet_id)
    add_heading(doc, "5.3 场景主图专项要求", 2)
    add_paragraph(doc, "场景主图在欧美童模与姿势之外增加场景资产选择。场景需包含场景类型和画布比例，模板只能开放与活动主题匹配的场景；人物仍遵循欧美童模硬约束。")
    add_heading(doc, "5.4 白底图与详情图专项要求", 2)
    add_paragraph(doc, "白底图默认不需要人物、姿势或场景，强调纯白背景、主体完整性和商品真实性；详情图根据模板生成细节特写或卖点模块，不应强制显示与模板无关的拍摄资产字段。")

    add_heading(doc, "6. 任务创建与预检", 1)
    add_heading(doc, "6.1 创建条件", 2)
    preflight_rows = [
        ("商品源图", "已选择至少 1 个品牌单品，或已上传至少 1 张原图", "否则阻止提交"),
        ("模板适配", "存在与生成类型匹配的已启用模板", "草稿/停用模板不可提交"),
        ("渠道规格", "至少选择 1 个启用渠道", "输出包按渠道数量计算"),
        ("模式资产", "上身图需模特+姿势；场景图另需场景", "模特必须为欧美童模"),
        ("任务名称", "默认由单品/数量与生成类型组合，可编辑", "不能为空"),
    ]
    add_table(doc, ["检查项", "通过条件", "失败处理"], preflight_rows, [1700, 4960, 2700], font_size=9.2)

    add_heading(doc, "6.2 任务规模与输出估算", 2)
    for text in [
        "候选数量 = 每单品候选数 × 单品数量；当前默认每单品 3 张。",
        "渠道交付包数量 = 已选候选单品数 × 目标渠道数。",
        "任务创建时锁定 SKU、源图、模板、模型、工作流、渠道、尺寸、构图、一致性阈值、提示词和禁止项。",
        "任务进入队列后初始状态为“生成中”，展示进度、已完成输出数和任务事件时间线。",
    ]:
        add_list_item(doc, text, bullet_id)

    add_heading(doc, "7. 任务状态机", 1)
    add_callout(doc, "建议统一口径", "V1 采用“生成中 → 待选图 → 待交付 → 已归档”的单一主链路。正式审核中心和发布授权不作为独立必经页面；人工质量门合并到运营选图。", fill=BLUE_GRAY, accent=DARK_BLUE)
    state_rows = [
        ("生成中", "任务提交或异常重试", "展示进度；允许暂停/继续；生成候选", "待选图 / 异常"),
        ("待选图", "候选生成完成", "按单品查看候选、机评分；选择满意候选", "待交付 / 异常"),
        ("待交付", "全部单品已选图并生成渠道包", "下载、导出或标记各渠道已交付", "已归档"),
        ("已归档", "全部目标渠道完成交付确认", "进入成品资产库，可检索、下载和追溯", "终态"),
        ("异常", "生成失败、预检后端失败或候选全部驳回", "展示错误原因；允许重试或调整配置", "生成中"),
    ]
    add_table(doc, ["状态", "进入条件", "允许动作", "下一状态"], state_rows,
              [1300, 2600, 3560, 1900], font_size=9)
    add_heading(doc, "7.1 暂停与重试", 2)
    add_paragraph(doc, "暂停是任务运行标记，不新增业务状态；暂停后保持“生成中”但停止进度推进。异常重试时清除错误信息、恢复生成中并重新进入队列。")

    add_heading(doc, "8. 选图、交付与资产归档", 1)
    add_heading(doc, "8.1 运营选图", 2)
    for text in [
        "按单品查看候选图，显示候选序号、机评分和当前选择状态。",
        "每个单品至少选择 1 张候选；全部单品完成选择后才能生成渠道交付包。",
        "不满意时可驳回当前候选；若全部候选均不通过，任务转异常并支持重新生成。",
    ]:
        add_list_item(doc, text, bullet_id)
    add_heading(doc, "8.2 渠道交付包", 2)
    delivery_rows = [
        ("生成规则", "每个已选单品 × 每个目标渠道生成一个交付包；同任务同渠道避免重复创建。"),
        ("规格规则", "继承任务格式/尺寸，并应用渠道的比例、纯白背景、安全区、文件大小和命名规则。"),
        ("交付动作", "下载、批量导出或手动标记已交付；动作记录操作人和时间。"),
        ("完成规则", "仅当同一任务所有目标渠道均确认交付后，任务转已归档。"),
    ]
    add_table(doc, ["规则", "说明"], delivery_rows, [1800, 7560], font_size=9.6)
    add_heading(doc, "8.3 成品资产追溯", 2)
    add_paragraph(doc, "每个成品资产必须保留 taskId、batch、review/candidateId、SKU、sourceIds、sourceImage、模板与模型、字段快照、目标渠道、交付状态、归档人和归档时间。历史资产若无在线任务，至少保留归档编号并明确提示“原任务不可在线查看”。")

    add_heading(doc, "9. 治理后台", 1)
    governance_rows = [
        ("成员与权限", "成员、角色、状态、权限范围", "决定生产端视图和动作"),
        ("渠道配置", "首发五渠道启用；比例、尺寸、背景、安全区、命名", "决定渠道选择与交付包规则"),
        ("工作流管理", "白底、上身、主图、详情、场景流程；自动归档规则", "决定任务默认流程"),
        ("模型与密钥", "模型服务、区域、连接状态、成功率、配额、密钥", "决定生成模型可用性"),
        ("品牌治理", "商品真实性、人物风险、Logo、字体、色值", "写入提示词与质量约束"),
        ("品牌资产库", "SKU、颜色、品类、季节、商品图、源图关系", "启用后同步到生产单品库"),
        ("模板治理", "图片类型、状态、提示词、禁止项、模型/姿势/场景绑定", "决定生产端模板和资产范围"),
        ("存储与 NAS", "源图目录、成品目录、同步和容量", "当前为待配置演示"),
        ("日志与监控", "操作事件、系统健康、队列、调用质量、异常", "当前部分为静态演示数据"),
    ]
    add_table(doc, ["模块", "配置内容", "生产端联动"], governance_rows, [1650, 4250, 3460], font_size=8.7)
    add_callout(doc, "配置生效", "渠道、工作流、模板和品牌单品保存后写入共享存储，生产端重新读取；模板被下线时不得用于提交，但上身图的模特/姿势选择区仍应保留并明确提示模板未启用。", fill=PALE_GOLD, accent=GOLD)

    add_heading(doc, "10. 关键业务规则", 1)
    rules = [
        "人物规则：涉及人物的模板必须限定欧美童模；不得生成成人模特或非欧美童模。",
        "商品真实性：禁止改变商品颜色、版型、Logo、拉链、口袋、绗线、帽型和主要面料纹理。",
        "模板规则：图片类型与模板类型必须一致；模板状态为已启用方可提交任务。",
        "资产规则：仅展示状态已启用且在模板绑定白名单内的模特、姿势和场景。",
        "渠道规则：首发仅允许五个已启用渠道；每个渠道交付包应用独立规格校验。",
        "权限规则：前端隐藏不等于安全控制，正式系统必须在服务端校验角色、动作和数据范围。",
        "追溯规则：任务提交后配置快照不可被模板后续修改覆盖；成品保留原始快照。",
        "归档规则：交付确认后自动归档；未完成全部渠道交付不得把任务标记为归档。",
    ]
    for text in rules:
        add_list_item(doc, text, bullet_id)

    add_heading(doc, "11. 非功能需求", 1)
    nfr_rows = [
        ("性能", "桌面端首屏主要内容 ≤ 2 秒；列表筛选和弹窗打开 ≤ 300 ms（不含真实 AI 生成）。"),
        ("可靠性", "任务状态变更需幂等；渠道包重复生成必须去重；异常可重试。"),
        ("安全", "密钥仅保存在服务端；管理后台服务端鉴权；操作日志不可被普通角色篡改。"),
        ("可观测性", "记录任务、模型调用、模板版本、交付和权限操作事件；异常可关联批次追踪。"),
        ("兼容性", "本期仅桌面端，建议最低宽度 1280 px；优先 Chrome/Edge 当前企业版本。"),
        ("可访问性", "弹窗具备焦点管理和键盘关闭；按钮提供明确文本/aria 标签；状态不只依赖颜色。"),
    ]
    add_table(doc, ["维度", "要求"], nfr_rows, [1700, 7660], font_size=9.5)

    add_heading(doc, "12. MVP 验收标准", 1)
    acceptance = [
        "用户可从左侧菜单独立进入四类生成任务，且表单只展示该类型相关字段。",
        "模特上身图首屏始终展示欧美童模和姿势选择；弹窗可列出 5 个启用童模并完成回填。",
        "缺少源图、启用模板、渠道或必选拍摄资产时，预检明确标红且禁止提交。",
        "任务提交后按单品生成 3 张候选，能够暂停、继续和异常重试。",
        "运营可为每个单品选图，系统按已选单品 × 目标渠道生成唯一交付包。",
        "所有渠道确认交付后任务自动归档，成品可追溯到任务快照和源图。",
        "切换角色后导航和动作权限正确刷新；非超级管理员无法进入管理后台。",
        "后台启停渠道、模板或品牌单品后，生产端可见范围同步更新。",
        "页面不得出现 undefined、空白死区或点击无反馈；无数据时提供明确下一步说明。",
    ]
    for text in acceptance:
        add_list_item(doc, text, bullet_id)

    page_break(doc)
    add_heading(doc, "13. 当前原型缺口与待决策", 1)
    gap_rows = [
        ("P0", "状态机双轨", "代码同时存在“生成后直接待交付”和“待选图/审核/发布授权”两套路径。", "统一为生成中→待选图→待交付→已归档；删除或隔离旧审核路径。"),
        ("P0", "选图动作未闭环", "权限中存在 select-task-candidate/archive-task，但当前未找到完整事件处理。", "补齐按单品选图、完成判定、渠道包生成和归档处理。"),
        ("P0", "遗留权限函数", "审核/授权路径调用 canReviewTask、canAuthorizeRelease，但当前未发现定义。", "若保留旧审核，补齐服务端权限；若采用简化流程则移除遗留代码。"),
        ("P0", "治理与生产口径", "后台工作流已移除人工审核/发布节点，生产端仍保留旧审核文案和状态。", "以本 PRD 的运营选图质量门为统一口径。"),
        ("P1", "角色名称不一致", "生产端新角色与后台成员列表仍存在旧角色名称。", "统一角色字典并迁移旧数据。"),
        ("P1", "演示存储", "LocalStorage 无并发、权限、版本和数据安全能力。", "建设任务、资产、治理和审计服务。"),
        ("P1", "静态监控/日志", "部分日志、监控和模型数据为固定演示值。", "接入真实事件流、调用指标和告警。"),
        ("P2", "渠道发布", "当前仅生成/下载交付包，不含渠道 API 自动发布。", "按渠道能力逐步接入发布与回执。"),
    ]
    add_table(doc, ["优先级", "问题", "原型现状", "建议处理"], gap_rows,
              [900, 1650, 3300, 3510], font_size=8.5)

    add_heading(doc, "14. 迭代路线建议", 1)
    roadmap_rows = [
        ("P0 · 流程闭环", "统一状态机；补齐选图、渠道包、交付归档；修复权限与旧状态迁移；完成桌面端核心验收。"),
        ("P1 · 服务化", "接入真实 AI 任务服务、对象存储/NAS、服务端 RBAC、版本化模板、审计日志和监控告警。"),
        ("P2 · 规模化", "批量任务策略、渠道 API 发布、效果数据回流、模板 A/B、成本与配额管理。"),
    ]
    add_table(doc, ["阶段", "范围"], roadmap_rows, [1700, 7660], font_size=9.7)
    # Document metadata
    props = doc.core_properties
    props.title = "FLY / KID AI Studio 桌面端电商视觉生产平台 PRD"
    props.subject = "业务流程、功能需求、状态机、治理与验收标准"
    props.author = "FLY / KID 产品团队"
    props.keywords = "PRD, AI电商视觉, 童装, 欧美童模, 渠道交付, 资产治理"
    props.comments = "基于 2026-07-21 当前桌面端原型梳理"

    doc.save(OUT)
    return OUT


if __name__ == "__main__":
    output = build_document()
    print(output)
