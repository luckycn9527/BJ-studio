from __future__ import annotations

import json
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION_START
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parent
OUT = ROOT / "FLY_KID_AI_STUDIO_图生图直出质量与后台实现规范_v1.0_2026-08-05.docx"

# compact_reference_guide preset
CONTENT_WIDTH_DXA = 9360
TABLE_INDENT_DXA = 120
CELL_MARGINS = {"top": 80, "bottom": 80, "start": 120, "end": 120}

BLUE = "2E74B5"
DARK_BLUE = "1F4D78"
INK = "17202A"
MUTED = "5F6B76"
GREEN = "4F6F52"
PALE_GREEN = "EEF5EF"
LIGHT_BLUE = "E8EEF5"
LIGHT_GRAY = "F2F4F7"
PALE_GOLD = "FFF8E6"
GOLD = "7A5A00"
PALE_RED = "FDEEEE"
RED = "9B1C1C"
BORDER = "C9D1D9"
WHITE = "FFFFFF"


def set_run_font(run, *, size=11, color=INK, bold=False, italic=False, latin="Calibri", east_asia="Microsoft YaHei"):
    run.font.name = latin
    run.font.size = Pt(size)
    run.font.color.rgb = RGBColor.from_string(color)
    run.font.bold = bold
    run.font.italic = italic
    fonts = run._element.get_or_add_rPr().rFonts
    fonts.set(qn("w:ascii"), latin)
    fonts.set(qn("w:hAnsi"), latin)
    fonts.set(qn("w:eastAsia"), east_asia)


def set_style_font(style, *, size, color=INK, bold=False):
    style.font.name = "Calibri"
    style.font.size = Pt(size)
    style.font.color.rgb = RGBColor.from_string(color)
    style.font.bold = bold
    fonts = style.element.get_or_add_rPr().rFonts
    fonts.set(qn("w:ascii"), "Calibri")
    fonts.set(qn("w:hAnsi"), "Calibri")
    fonts.set(qn("w:eastAsia"), "Microsoft YaHei")


def configure_document(doc):
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    normal = doc.styles["Normal"]
    set_style_font(normal, size=11)
    normal.paragraph_format.space_before = Pt(0)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.25
    normal.paragraph_format.widow_control = True

    h1 = doc.styles["Heading 1"]
    set_style_font(h1, size=16, color=BLUE, bold=True)
    h1.paragraph_format.space_before = Pt(18)
    h1.paragraph_format.space_after = Pt(10)
    h1.paragraph_format.keep_with_next = True

    h2 = doc.styles["Heading 2"]
    set_style_font(h2, size=13, color=BLUE, bold=True)
    h2.paragraph_format.space_before = Pt(14)
    h2.paragraph_format.space_after = Pt(7)
    h2.paragraph_format.keep_with_next = True

    h3 = doc.styles["Heading 3"]
    set_style_font(h3, size=12, color=DARK_BLUE, bold=True)
    h3.paragraph_format.space_before = Pt(10)
    h3.paragraph_format.space_after = Pt(5)
    h3.paragraph_format.keep_with_next = True


def set_header_footer(doc):
    section = doc.sections[0]
    header = section.header
    p = header.paragraphs[0]
    p.clear()
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.tab_stops.add_tab_stop(Inches(6.5), WD_TAB_ALIGNMENT.RIGHT)
    r = p.add_run("FLY / KID AI STUDIO  ·  AI 图生图后台实现规范")
    set_run_font(r, size=8.5, color=MUTED, bold=True)
    r = p.add_run("\tv1.0 · 2026-08-05")
    set_run_font(r, size=8.5, color=MUTED)

    footer = section.footer
    fp = footer.paragraphs[0]
    fp.clear()
    fp.paragraph_format.space_after = Pt(0)
    fp.paragraph_format.tab_stops.add_tab_stop(Inches(6.5), WD_TAB_ALIGNMENT.RIGHT)
    r = fp.add_run("开发交付版 · 内部使用")
    set_run_font(r, size=8.5, color=MUTED)
    r = fp.add_run("\t第 ")
    set_run_font(r, size=8.5, color=MUTED)
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), "PAGE")
    rr = OxmlElement("w:r")
    rpr = OxmlElement("w:rPr")
    color = OxmlElement("w:color")
    color.set(qn("w:val"), MUTED)
    size = OxmlElement("w:sz")
    size.set(qn("w:val"), "17")
    rpr.append(color)
    rpr.append(size)
    rr.append(rpr)
    t = OxmlElement("w:t")
    t.text = "1"
    rr.append(t)
    fld.append(rr)
    fp._p.append(fld)
    r = fp.add_run(" 页")
    set_run_font(r, size=8.5, color=MUTED)


def page_break(doc):
    p = doc.add_paragraph()
    p.add_run().add_break(WD_BREAK.PAGE)


def add_heading(doc, text, level=1):
    p = doc.add_paragraph(style=f"Heading {level}")
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    set_run_font(r, size={1: 16, 2: 13, 3: 12}[level], color=BLUE if level < 3 else DARK_BLUE, bold=True)
    return p


def add_paragraph(doc, text="", *, after=6, size=11, color=INK, bold_lead=None, italic=False):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = 1.25
    p.paragraph_format.widow_control = True
    if bold_lead and text.startswith(bold_lead):
        r = p.add_run(bold_lead)
        set_run_font(r, size=size, color=color, bold=True, italic=italic)
        r = p.add_run(text[len(bold_lead):])
        set_run_font(r, size=size, color=color, italic=italic)
    else:
        r = p.add_run(text)
        set_run_font(r, size=size, color=color, italic=italic)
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
    ppr = OxmlElement("w:pPr")
    tabs = OxmlElement("w:tabs")
    tab = OxmlElement("w:tab")
    tab.set(qn("w:val"), "num")
    tab.set(qn("w:pos"), "540")
    tabs.append(tab)
    ppr.append(tabs)
    ind = OxmlElement("w:ind")
    ind.set(qn("w:left"), "540")
    ind.set(qn("w:hanging"), "270")
    ppr.append(ind)
    spacing = OxmlElement("w:spacing")
    spacing.set(qn("w:after"), "80")
    spacing.set(qn("w:line"), "300")
    spacing.set(qn("w:lineRule"), "auto")
    ppr.append(spacing)
    lvl.append(ppr)
    rpr = OxmlElement("w:rPr")
    fonts = OxmlElement("w:rFonts")
    fonts.set(qn("w:ascii"), "Calibri")
    fonts.set(qn("w:hAnsi"), "Calibri")
    fonts.set(qn("w:eastAsia"), "Microsoft YaHei")
    rpr.append(fonts)
    lvl.append(rpr)
    abstract.append(lvl)
    numbering.append(abstract)

    num = OxmlElement("w:num")
    num.set(qn("w:numId"), str(num_id))
    abstract_ref = OxmlElement("w:abstractNumId")
    abstract_ref.set(qn("w:val"), str(abstract_id))
    num.append(abstract_ref)
    numbering.append(num)
    return num_id


def add_list_item(doc, text, num_id, *, size=10.7, bold_lead=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.line_spacing = 1.25
    p.paragraph_format.widow_control = True
    ppr = p._p.get_or_add_pPr()
    num_pr = OxmlElement("w:numPr")
    ilvl = OxmlElement("w:ilvl")
    ilvl.set(qn("w:val"), "0")
    num = OxmlElement("w:numId")
    num.set(qn("w:val"), str(num_id))
    num_pr.append(ilvl)
    num_pr.append(num)
    ppr.append(num_pr)
    if bold_lead and text.startswith(bold_lead):
        r = p.add_run(bold_lead)
        set_run_font(r, size=size, bold=True)
        r = p.add_run(text[len(bold_lead):])
        set_run_font(r, size=size)
    else:
        r = p.add_run(text)
        set_run_font(r, size=size)
    return p


def set_cell_shading(cell, fill):
    tcpr = cell._tc.get_or_add_tcPr()
    shd = tcpr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tcpr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, margins=CELL_MARGINS):
    tcpr = cell._tc.get_or_add_tcPr()
    tc_mar = tcpr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tcpr.append(tc_mar)
    for edge, value in margins.items():
        node = tc_mar.find(qn(f"w:{edge}"))
        if node is None:
            node = OxmlElement(f"w:{edge}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_table_borders(table, color=BORDER, size="4"):
    tblpr = table._tbl.tblPr
    borders = tblpr.first_child_found_in("w:tblBorders")
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tblpr.append(borders)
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
    trpr = row._tr.get_or_add_trPr()
    if trpr.find(qn("w:tblHeader")) is None:
        hdr = OxmlElement("w:tblHeader")
        hdr.set(qn("w:val"), "true")
        trpr.append(hdr)


def set_row_cant_split(row):
    trpr = row._tr.get_or_add_trPr()
    if trpr.find(qn("w:cantSplit")) is None:
        cant = OxmlElement("w:cantSplit")
        cant.set(qn("w:val"), "true")
        trpr.append(cant)


def set_table_geometry(table, widths):
    assert sum(widths) == CONTENT_WIDTH_DXA, (sum(widths), widths)
    table.autofit = False
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    tblpr = table._tbl.tblPr
    tblw = tblpr.first_child_found_in("w:tblW")
    if tblw is None:
        tblw = OxmlElement("w:tblW")
        tblpr.append(tblw)
    tblw.set(qn("w:w"), str(CONTENT_WIDTH_DXA))
    tblw.set(qn("w:type"), "dxa")
    tblind = tblpr.first_child_found_in("w:tblInd")
    if tblind is None:
        tblind = OxmlElement("w:tblInd")
        tblpr.append(tblind)
    tblind.set(qn("w:w"), str(TABLE_INDENT_DXA))
    tblind.set(qn("w:type"), "dxa")
    grid = table._tbl.tblGrid
    for child in list(grid):
        grid.remove(child)
    for width in widths:
        col = OxmlElement("w:gridCol")
        col.set(qn("w:w"), str(width))
        grid.append(col)
    for row in table.rows:
        set_row_cant_split(row)
        for i, cell in enumerate(row.cells):
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_cell_margins(cell)
            tcpr = cell._tc.get_or_add_tcPr()
            tcw = tcpr.first_child_found_in("w:tcW")
            if tcw is None:
                tcw = OxmlElement("w:tcW")
                tcpr.append(tcw)
            tcw.set(qn("w:w"), str(widths[i]))
            tcw.set(qn("w:type"), "dxa")
    set_table_borders(table)


def set_cell_text(cell, value, *, size=8.8, color=INK, bold=False, align=WD_ALIGN_PARAGRAPH.LEFT):
    cell.text = ""
    lines = str(value).split("\n")
    for index, line in enumerate(lines):
        p = cell.paragraphs[0] if index == 0 else cell.add_paragraph()
        p.alignment = align
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.15
        p.paragraph_format.widow_control = True
        r = p.add_run(line)
        set_run_font(r, size=size, color=color, bold=bold)


def add_table(doc, headers, rows, widths, *, font_size=8.8, header_fill=LIGHT_BLUE, aligns=None):
    table = doc.add_table(rows=1, cols=len(headers))
    set_table_geometry(table, widths)
    header = table.rows[0]
    set_repeat_table_header(header)
    for i, text in enumerate(headers):
        set_cell_shading(header.cells[i], header_fill)
        set_cell_text(header.cells[i], text, size=9, color=DARK_BLUE, bold=True, align=aligns[i] if aligns else WD_ALIGN_PARAGRAPH.LEFT)
    for row_data in rows:
        cells = table.add_row().cells
        for i, value in enumerate(row_data):
            set_cell_text(cells[i], value, size=font_size, align=aligns[i] if aligns else WD_ALIGN_PARAGRAPH.LEFT)
    set_table_geometry(table, widths)
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(2)
    return table


def add_callout(doc, label, text, *, fill=PALE_GREEN, accent=GREEN):
    table = doc.add_table(rows=1, cols=1)
    set_table_geometry(table, [CONTENT_WIDTH_DXA])
    set_table_borders(table, color=accent, size="6")
    cell = table.cell(0, 0)
    set_cell_shading(cell, fill)
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.2
    r = p.add_run(f"{label}  ")
    set_run_font(r, size=10.2, color=accent, bold=True)
    r = p.add_run(text)
    set_run_font(r, size=10.2)
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(2)
    return table


def add_code_block(doc, text, *, caption=None):
    if caption:
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(3)
        r = p.add_run(caption)
        set_run_font(r, size=9, color=MUTED, bold=True)
    table = doc.add_table(rows=1, cols=1)
    set_table_geometry(table, [CONTENT_WIDTH_DXA])
    # Code examples may exceed one page. Unlike compact data rows, this row
    # must be allowed to split or LibreOffice can stall while paginating.
    trpr = table.rows[0]._tr.get_or_add_trPr()
    cant_split = trpr.find(qn("w:cantSplit"))
    if cant_split is not None:
        trpr.remove(cant_split)
    set_table_borders(table, color=BORDER, size="4")
    cell = table.cell(0, 0)
    set_cell_shading(cell, "F7F8FA")
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.0
    r = p.add_run(text)
    set_run_font(r, size=8.0, color="27313A", latin="Consolas", east_asia="Microsoft YaHei")
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(2)
    return table


def add_hyperlink(paragraph, text, url):
    part = paragraph.part
    rid = part.relate_to(url, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink", is_external=True)
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), rid)
    run = OxmlElement("w:r")
    rpr = OxmlElement("w:rPr")
    color = OxmlElement("w:color")
    color.set(qn("w:val"), BLUE)
    rpr.append(color)
    underline = OxmlElement("w:u")
    underline.set(qn("w:val"), "single")
    rpr.append(underline)
    fonts = OxmlElement("w:rFonts")
    fonts.set(qn("w:ascii"), "Calibri")
    fonts.set(qn("w:hAnsi"), "Calibri")
    fonts.set(qn("w:eastAsia"), "Microsoft YaHei")
    rpr.append(fonts)
    run.append(rpr)
    t = OxmlElement("w:t")
    t.text = text
    run.append(t)
    hyperlink.append(run)
    paragraph._p.append(hyperlink)


def add_source(doc, number, title, url, note=""):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.15)
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.line_spacing = 1.15
    r = p.add_run(f"[{number}] {title}。")
    set_run_font(r, size=9.2, bold=True)
    add_hyperlink(p, url, url)
    if note:
        r = p.add_run(f"  {note}")
        set_run_font(r, size=9.2, color=MUTED)


def add_flow_table(doc, labels):
    table = doc.add_table(rows=1, cols=len(labels))
    widths = [CONTENT_WIDTH_DXA // len(labels)] * len(labels)
    widths[-1] += CONTENT_WIDTH_DXA - sum(widths)
    set_table_geometry(table, widths)
    set_table_borders(table, color=WHITE, size="0")
    for i, label in enumerate(labels):
        cell = table.cell(0, i)
        set_cell_shading(cell, LIGHT_BLUE if i % 2 == 0 else LIGHT_GRAY)
        set_cell_text(cell, f"{i + 1:02d}\n{label}", size=9.0, color=DARK_BLUE, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(3)


def json_text(value):
    return json.dumps(value, ensure_ascii=False, indent=2)


def build_document():
    doc = Document()
    configure_document(doc)
    set_header_footer(doc)
    bullet_id = create_numbering(doc, "bullet")
    decimal_id = create_numbering(doc, "decimal")

    # Cover — memo_masthead.
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(34)
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run("TECHNICAL REQUIREMENTS & CONFIGURATION SPEC")
    set_run_font(r, size=10.5, color=GREEN, bold=True)

    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run("FLY / KID AI Studio")
    set_run_font(r, size=27, bold=True)

    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run("图生图直出质量与后台实现规范")
    set_run_font(r, size=19, color=DARK_BLUE, bold=True)

    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(20)
    r = p.add_run("面向开发的业务逻辑、数据结构、模型适配、配置规则与验收口径")
    set_run_font(r, size=12.5, color=MUTED)

    meta_rows = [
        ("文档版本", "v1.0 · 开发交付版"),
        ("基线日期", "2026-08-05"),
        ("适用范围", "商品白底图、模特上身图、服装细节图与产品详情页的图生图后台"),
        ("现状依据", "当前 BJ-studio 原型代码 + Kie / Google / OpenAI 官方文档 + 直出质量调研"),
        ("实现目标", "把前端演示逻辑迁移为可配置、可追溯、可重试、可验收的生产服务"),
        ("默认边界", "一张图一次模型调用；生成后人工选图；不以蒙版拼接或后处理冒充模型直出"),
    ]
    add_table(doc, ["文档属性", "说明"], meta_rows, [1800, 7560], font_size=9.5)
    add_callout(
        doc,
        "给开发的核心结论",
        "不要把当前 app.js 中的一大段提示词直接搬到后端。生产实现应拆成资产职责、商品事实、模型能力、提示词模块、任务编排、质量规则和版本快照七层；每层独立配置并在创建任务时锁定版本。",
    )
    add_paragraph(
        doc,
        "本文档是 AI 图生图链路的专项开发规格，与平台总 PRD 配套使用。若平台总 PRD 与本文档冲突：角色、归档与业务状态以平台总 PRD 为准；模型适配、参考图排序、提示词编译、任务尝试和图像验收以本文档为准。",
        size=9.6,
        color=MUTED,
        after=0,
    )

    page_break(doc)
    add_heading(doc, "阅读导航与默认决策", 1)
    navigation_rows = [
        ("1–2", "原型现状与生产边界", "先看哪些已经有、哪些只是前端演示"),
        ("3–5", "架构、数据模型与资产规则", "建立后台对象、参考图角色和服装事实"),
        ("6–7", "模型路由与提示词编译", "实现 Kie 适配器和版本化 Prompt Compiler"),
        ("8–10", "任务编排、API 与配置中心", "实现异步任务、回调、重试、归档和后台配置"),
        ("11–14", "质量、安全、监控与测试", "确保人脸、商品、4K、费用和隐私可控"),
        ("附录", "请求样例、提示词模板与来源", "开发联调时直接复制核对"),
    ]
    add_table(doc, ["章节", "主题", "使用方式"], navigation_rows, [1200, 3000, 5160], font_size=9.3)

    add_heading(doc, "开发无需再决策的默认值", 2)
    defaults = [
        "业务任务状态固定为：草稿、生成中、待选图、已归档、异常；供应商执行状态只存在 generation_attempt，不新增“待审核、待交付、已完成”。",
        "只有点击“开始生成”或“重新生成”才提交；选择模型、动作、视图或提示词只保存草稿，不调用供应商。",
        "每个 SKU、每个视图/动作创建一个 generation_attempt；一次调用只要求返回一张图，套组通过多次调用串联完成。",
        "模特上身图默认 GPT Image 2；备选 Nano Banana Pro / Nano Banana 2；模型路由由后台配置，不写死在前端。",
        "默认 2K 生成和质量确认；只有明确要求交付 4K 时才走原生 4K。禁止用插值放大伪装原生 4K。",
        "模特套组采用首张定妆锚点顺序生成；后续镜头继续携带原始人物母版，连续性图不能覆盖原始人脸和身体比例。",
        "任何自动分数只做告警和排序；人脸、Logo、口袋、拉链、帽型、绗线和颜色的最终放行由人工确认。",
        "所有配置在任务提交时生成不可变快照；后续修改只影响新任务。",
    ]
    for item in defaults:
        add_list_item(doc, item, bullet_id)

    add_callout(
        doc,
        "特别提示",
        "当前服务端把 GPT Image 2 的 resolution 一并发给 Kie，但 Kie 当前公开示例仅明确展示 prompt、input_urls、aspect_ratio。开发必须用 capability flag + 集成测试确认该参数是否真正生效；未验证时不能在 UI 声称原生 4K。",
        fill=PALE_GOLD,
        accent=GOLD,
    )

    add_heading(doc, "版本记录", 2)
    add_table(doc, ["版本", "日期", "说明"], [
        ("v1.0", "2026-08-05", "合并现有直出质量调研与当前原型，实现后台逻辑、配置和验收基线。"),
    ], [1200, 1700, 6460], font_size=9.4)

    add_heading(doc, "1. 当前原型审计", 1)
    add_heading(doc, "1.1 已经存在的可复用能力", 2)
    current_rows = [
        ("参考图分组", "衣服原图必填；细节、Logo、材质可选；服装主图可标正/侧/背。", "保留交互与角色语义；数据改存服务端。", "app.js 140–195, 2949–2973"),
        ("模型选择", "Nano Banana Pro、Nano Banana 2、Nano Banana Edit、GPT Image 2；支持分辨率选择。", "保留 UI；选项来自模型配置 API。", "app.js 1378–1383, 1494–1523"),
        ("自由动作组", "推荐动作：自然走姿、自然转身、轻抬手、自然停步；可选数量和替换动作。", "保留；动作配置化并版本化。", "app.js 1418–1492, 1533–1658"),
        ("人脸与比例锁定", "方案 E 提示词锁定人脸、头发、肤色、年龄感和身体骨架。", "拆成 prompt modules，不允许运营任意删除。", "app.js 261–263; server.mjs 548–592"),
        ("参考职责排序", "人物、穿搭、姿势、连续性、商品、细节、Logo、材质分别标 role。", "迁移到 reference_resolver 服务。", "app.js 3953–4113"),
        ("套组编排", "模特图首张成功后作为连续性锚点，后续顺序提交。", "迁移到 worker / queue；禁止浏览器承担编排。", "app.js 4340–4436"),
        ("单张重生", "只替换目标图；失败时恢复原图。", "后端建立新 attempt，候选资产不可覆盖。", "app.js 4163–4292"),
        ("原生 4K 检查", "校验请求模型/分辨率并读取输出像素；短边不足时阻止交付。", "迁移到服务端文件检查；阈值模型化。", "app.js 4541–4596; server.mjs 705–721"),
        ("Kie 代理", "服务端上传临时文件、创建任务、查询状态；API Key 不下发前端。", "保留代理边界；补回调验签、持久化和幂等。", "server.mjs 323–347, 603–753"),
    ]
    add_table(doc, ["能力", "当前原型", "生产处理", "代码证据"], current_rows, [1450, 3300, 3000, 1610], font_size=8.25)

    add_heading(doc, "1.2 当前只是演示、不能直接上线的部分", 2)
    gaps = [
        "任务、成员、模板、资产和操作日志存于浏览器 localStorage；浏览器清理数据或换电脑即失效，且无法多人协作。",
        "权限依赖前端隐藏按钮；服务端只有 Kie 代理，没有认证、RBAC、SKU 数据域与审计校验。",
        "任务编排和轮询在页面 JavaScript 中执行；关闭页面、刷新、切换设备可能中断连续套组。",
        "当前请求把参考图限制为最多 6 张，和部分底层模型能力不同；上限未按模型、任务类型和角色动态计算。",
        "管理员页面的模型路由、额度、成功率、存储和日志多为静态演示值，不是运行数据。",
        "提示词、品牌规则、动作规则和模型参数散落在 app.js 与 server.mjs，存在双份逻辑和版本漂移。",
        "当前 API 只有 /api/kie/health、POST /api/kie/tasks、GET /api/kie/tasks/:id，不具备业务任务、资产、选图、归档、配置和回调接口。",
        "README 的接入范围和模型说明已落后于代码，不能作为生产实现依据。",
    ]
    for item in gaps:
        add_list_item(doc, item, bullet_id)

    add_heading(doc, "1.3 原型到生产的替换关系", 2)
    add_table(doc, ["原型对象", "生产对象", "迁移要求"], [
        ("window.FlyKidStore / localStorage", "数据库 + 对象存储 + 审计事件", "保留字段含义，不迁移 data URL；图片先入对象存储。"),
        ("state.referenceAssets", "generation_asset + task_reference", "角色、排序、视角、hash、来源、版本全部持久化。"),
        ("taskItems", "generation_task + generation_attempt + candidate_image", "业务任务与供应商尝试分表。"),
        ("KIE_MODEL_OPTIONS", "model_definition + model_config_version", "UI 只读服务端已发布配置。"),
        ("常量提示词", "prompt_module + prompt_template_version", "模块化编译并保存最终 prompt snapshot。"),
        ("setTimeout 轮询", "队列 worker + callback + 补偿轮询", "页面只查询业务任务状态。"),
        ("前端 rolePermissions", "认证 + API RBAC + data_scope", "前端权限仅用于体验，服务端再次校验。"),
    ], [2300, 3000, 4060], font_size=8.7)

    add_heading(doc, "2. 范围与成功定义", 1)
    add_heading(doc, "2.1 本文档覆盖", 2)
    covered = [
        "参考图上传、分类、去重、视角标记、对象存储和短期签名 URL。",
        "模型能力注册、任务类型路由、参数映射、Kie 请求与结果标准化。",
        "商品事实确认、人脸/身体/穿搭/动作/商品职责隔离、提示词模块化编译。",
        "业务任务、生成尝试、首张锚点、套组顺序、回调、补偿轮询、超时和幂等重试。",
        "候选图、人工选图、确认归档、单张重生、版本与血缘。",
        "人脸真实感、服装结构、Logo、颜色、材质、画幅和原生分辨率的自动辅助检查。",
        "模型、提示词、动作、质量阈值、重试、费用、存储和保留期的管理后台配置。",
    ]
    for item in covered:
        add_list_item(doc, item, bullet_id)

    add_heading(doc, "2.2 不在本专项中解决", 2)
    exclusions = [
        "不承诺任一生成模型可以做到像素级完全不改脸；系统只能提高概率、检测偏差并允许拒绝。",
        "不把蒙版拼接、PS 回贴、第三方超分或人脸替换作为“模型直出”成功结果。",
        "不负责外部电商平台自动发布、渠道交付确认或对外 SaaS 多租户。",
        "不由模型虚构商品参数、功能卖点、尺码、充绒量、检测结论或官方 Logo。",
        "不以自动相似度替代人工对儿童人物和商品真实性的最终判断。",
    ]
    for item in exclusions:
        add_list_item(doc, item, bullet_id)

    add_heading(doc, "2.3 上线成功条件", 2)
    add_table(doc, ["维度", "P0 通过条件", "统计口径"], [
        ("可用性", "创建、生成、失败重试、选图、归档完整闭环可跨浏览器/设备继续。", "服务端任务可恢复；页面刷新不丢失。"),
        ("人脸", "身份、眼睛、发色、肤色、神态无明显漂移；真实皮肤不过度磨皮。", "人工逐图判定；自动分仅告警。"),
        ("服装", "口袋、拉链、帽型、绗线、Logo、颜色、材质和穿搭不串款。", "结构清单逐项比对；硬错误 0 容忍。"),
        ("稳定性", "供应商失败可追踪；相同幂等键不重复计费；回调丢失可补偿。", "attempt、账单和审计关联。"),
        ("4K", "只有请求与文件像素均通过时标记 native_4k_verified。", "读取服务端文件头，不信 UI 标签。"),
        ("治理", "密钥不进前端/日志；提示词、模型和规则均有版本快照。", "审计抽查可复现完整请求。"),
    ], [1500, 4700, 3160], font_size=8.6)

    page_break(doc)
    add_heading(doc, "3. 目标后台架构", 1)
    add_heading(doc, "3.1 模块边界", 2)
    architecture_rows = [
        ("API Gateway / Auth", "登录、RBAC、数据范围、限流、幂等键、request_id。"),
        ("Asset Service", "分片/直传、MIME 与尺寸校验、SHA-256 去重、对象存储、签名 URL、保留期。"),
        ("Task Service", "草稿、预检、提交、选图、归档、复制、单张重生和业务状态。"),
        ("Reference Resolver", "按角色、视角、质量和模型容量生成确定性的参考图列表。"),
        ("Garment Fact Service", "保存帽型、口袋、拉链、绗线、Logo、材质、颜色、蓬松度和锁定穿搭。"),
        ("Prompt Compiler", "合并全局规则、模板、商品事实、拍摄配置和模型 envelope；输出版本化快照。"),
        ("Model Router", "按模式、质量、分辨率、能力、费用和健康选择模型，不把供应商字段暴露给前端。"),
        ("Provider Adapter", "Kie/GPT/Nano 参数映射、上传、回调/查询、状态标准化和错误分类。"),
        ("Generation Worker", "一次一图、队列、顺序套组、首张锚点、超时、重试、补偿和取消。"),
        ("Quality Service", "尺寸、非编辑区色偏、Logo/结构告警、人脸与商品对比、人工检查单。"),
        ("Archive Service", "选中候选入库、唯一约束、软删除、版本、下载与血缘。"),
        ("Config & Audit", "模型/提示词/动作/规则发布、版本、回滚、操作日志、用量和告警。"),
    ]
    add_table(doc, ["模块", "职责"], architecture_rows, [2350, 7010], font_size=8.8)

    add_heading(doc, "3.2 一次生成的服务流程", 2)
    add_flow_table(doc, ["保存草稿", "提交预检", "锁定快照", "拆分尝试", "调用模型", "质量检查", "人工选图", "确认归档"])
    flow_steps = [
        "前端上传资产后只保存草稿；下拉选择和动作切换不得创建 generation_attempt。",
        "提交时校验资产角色、模板、模型、画幅、分辨率、商品事实、人物/姿势和权限。",
        "事务内写入 task、reference、prompt snapshot、model config snapshot 和 idempotency_key。",
        "按 SKU × 视图/动作拆分 attempt；模特套组首张之外的 attempt 初始为 blocked_by_anchor。",
        "worker 解析临时 URL，构造供应商 payload；保存脱敏请求、供应商 taskId 和计费信息。",
        "成功结果先入临时对象存储并读像素；运行自动告警，不直接归档。",
        "任务全部必要 attempt 完成后进入待选图；操作员按 SKU 选一张。",
        "确认归档用 task_id + sku_id 唯一约束创建资产；重复请求返回同一结果。",
    ]
    for item in flow_steps:
        add_list_item(doc, item, decimal_id)

    add_heading(doc, "3.3 业务状态与执行状态分离", 2)
    add_table(doc, ["层级", "状态", "说明"], [
        ("generation_task", "draft / generating / pending_selection / archived / failed", "面向用户的五态；中文显示草稿、生成中、待选图、已归档、异常。"),
        ("generation_attempt", "blocked / queued / submitted / running / succeeded / failed / timed_out / cancelled", "一个 SKU 的一个视图/动作的一次供应商调用。"),
        ("quality_review", "not_run / warning / passed / rejected", "辅助检查和人工结论；不新增业务任务状态。"),
        ("candidate_image", "available / selected / superseded / deleted", "重生生成新候选，旧候选保留并可追溯。"),
    ], [1900, 3400, 4060], font_size=8.55)

    page_break(doc)
    add_heading(doc, "4. 数据模型与不可变规则", 1)
    add_heading(doc, "4.1 核心实体", 2)
    entity_rows = [
        ("generation_task", "task_id, mode, status, workspace_id, created_by, template_version_id, submitted_at, idempotency_key", "业务任务主表；提交后关键快照不可变。"),
        ("task_sku", "task_sku_id, task_id, sku_id, order_no, selected_candidate_id", "多 SKU 任务的独立选图状态。"),
        ("generation_asset", "asset_id, storage_key, sha256, mime, width, height, role, owner_scope, retention_until", "所有输入图和输出图的文件记录。"),
        ("task_reference", "reference_id, task_id, asset_id, role, view, priority, sort_order, source_type", "任务引用；同一资产可被多个任务复用。"),
        ("garment_fact_snapshot", "task_id, sku_id, facts_json, confirmed_by, source, version", "商品结构、颜色、穿搭等不可变事实。"),
        ("prompt_snapshot", "prompt_snapshot_id, compiler_version, modules_json, final_prompt, hash", "保存最终发送的完整提示词与模块来源。"),
        ("model_config_snapshot", "model_snapshot_id, model_key, provider, capabilities_json, request_defaults_json, version", "供应商路由与参数映射快照。"),
        ("generation_attempt", "attempt_id, task_sku_id, shot_id, ordinal, status, provider_task_id, parent_attempt_id, anchor_attempt_id", "一次一图的执行记录；重试新增行。"),
        ("provider_request_log", "attempt_id, request_id, payload_redacted, submitted_at, response_code, provider_error", "请求审计；不保存密钥和 base64。"),
        ("candidate_image", "candidate_id, attempt_id, asset_id, native_resolution_verified, selected_at", "供应商成功结果；同一 attempt 可容纳供应商返回多 URL，但业务默认取 1。"),
        ("quality_review", "review_id, candidate_id, checks_json, decision, reason_codes, reviewer_id", "自动告警 + 人工判断。"),
        ("archived_asset", "archive_id, task_id, task_sku_id, candidate_id, asset_id, version_no, archived_by", "成品主图；每 task_id + sku_id 仅一条有效记录。"),
        ("config_version", "config_id, config_type, version, status, config_json, published_by, published_at", "模型、动作、提示词、质量和品牌规则统一版本化。"),
        ("audit_event", "event_id, actor_id, action, entity_type, entity_id, before_json, after_json, result, correlation_id", "关键动作不可修改，按 UTC 存储。"),
    ]
    add_table(doc, ["实体", "关键字段", "规则"], entity_rows, [2300, 4200, 2860], font_size=7.9)

    add_heading(doc, "4.2 必须建立的约束", 2)
    constraints = [
        "UNIQUE(generation_task.workspace_id, generation_task.idempotency_key)：防重复提交与重复计费。",
        "UNIQUE(archived_asset.task_id, archived_asset.task_sku_id) WHERE deleted_at IS NULL：每个 SKU 每个任务只归档一个主图。",
        "UNIQUE(generation_attempt.provider, generation_attempt.provider_task_id)：同一供应商任务只能关联一次。",
        "generation_attempt.parent_attempt_id 记录重试链；重试不能覆盖原记录。",
        "candidate_image.asset_id 指向对象存储文件；外部临时 URL 只做来源，不作为永久成品地址。",
        "task_reference.sort_order 在提交时冻结；后续重试默认复用相同顺序。",
        "prompt_snapshot.hash 和 model_config_snapshot.version 必须写入 attempt，保证问题可复现。",
        "所有时间 UTC 存储，Asia/Shanghai 展示；软删除保留 deleted_at、deleted_by 和 reason。",
    ]
    for item in constraints:
        add_list_item(doc, item, bullet_id)

    add_heading(doc, "4.3 任务快照最小字段", 2)
    snapshot = {
        "task": {"mode": "tryon", "template_version": "tryon-v7", "ratio": "3:4", "resolution": "2K"},
        "sku": {"sku_id": "...", "garment_fact_version": "..."},
        "references": [{"asset_id": "...", "role": "person_identity", "sort_order": 1}],
        "shooting": {"shot_set": "free", "pose_ids": ["free-walk", "free-turn"], "zipper": "preserve"},
        "model": {"model_key": "gpt-image-2-image-to-image", "config_version": 12},
        "prompt": {"compiler_version": "2.1.0", "snapshot_id": "...", "hash": "sha256:..."},
        "governance": {"brand_rule_version": 5, "quality_profile": "kid-garment-strict-v3"},
    }
    add_code_block(doc, json_text(snapshot), caption="提交后锁定的业务快照示例")

    add_heading(doc, "5. 资产角色、参考图排序与商品事实", 1)
    add_heading(doc, "5.1 资产角色定义", 2)
    role_rows = [
        ("garment_main", "衣服原图", "必填；1–6", "颜色、整体轮廓、版型、帽领、门襟、口袋、绗线的最高商品依据。"),
        ("garment_detail", "细节图", "可选；0–4", "只补充局部结构和工艺，不能覆盖整件轮廓。"),
        ("logo", "Logo 图", "可选；0–3", "只确认标志形状、比例、位置、颜色和清晰度。"),
        ("material", "材质图", "可选；0–3", "只确认面料、里料、织纹、光泽、绒感和综合色彩。"),
        ("person_identity", "人物母版", "模特图必填；1", "唯一人物身份、人脸、头发、肤色、年龄感和身体骨架依据。"),
        ("styling", "穿搭参考", "可选；0–1", "只决定非商品内搭、直筒裤、袜鞋和配饰；不得覆盖人物或外套。"),
        ("pose", "动作参考", "首张可选；0–1", "只提供关节角度、朝向和重心；不得复制另一人物身份或身体比例。"),
        ("continuity", "定妆连续性图", "后续镜头；0–1", "只锁定穿搭、背景、灯光和画面质感；人物母版优先级更高。"),
        ("layout", "版式参考", "详情页可选", "只提供构图、层级和留白，忽略其中商品、人物、Logo 和文字事实。"),
        ("data", "参数资料", "详情页必填", "OCR/人工录入后作为结构化事实，不直接让模型猜数值。"),
    ]
    add_table(doc, ["role", "界面名称", "数量", "职责边界"], role_rows, [1700, 1600, 1300, 4760], font_size=8.2)

    add_heading(doc, "5.2 上传与存储规则", 2)
    upload_rules = [
        "支持 JPEG、PNG、WEBP；单张默认不超过 8 MB，限制由 asset_policy 配置。",
        "上传完成后服务端读取真实 MIME、宽高、色彩空间、EXIF 方向和 SHA-256；不信任扩展名。",
        "原图存私有桶；前端通过短期签名 URL 预览。禁止把 data URL、完整 base64 或永久公网地址写入任务 JSON。",
        "同 workspace 下相同 SHA-256 可复用同一文件记录；不得跨品牌/数据域泄露。",
        "人物母版属于高敏感人物影像：默认禁止公共缓存，需记录授权来源、用途、到期日与删除策略。",
        "衣服原图是唯一必填组；只有任务模式额外要求 person_identity、pose、data 等角色时才追加必填条件。",
    ]
    for item in upload_rules:
        add_list_item(doc, item, bullet_id)

    add_heading(doc, "5.3 确定性的参考图排序算法", 2)
    add_callout(
        doc,
        "不可省略",
        "参考图在数组中的位置会改变模型理解。后端必须先计算角色和容量，再生成最终顺序；提示词里的“第 N 张”只能由 Reference Resolver 输出，运营输入不得手写序号。",
        fill=PALE_GOLD,
        accent=GOLD,
    )
    ordering = [
        "对模特上身首张：person_identity → styling（如有）→ pose（如有）→ 与当前视角最匹配的 garment_main → 其他 garment_main → garment_detail → logo → material。",
        "对模特上身后续张：person_identity → styling（如有）→ continuity → 当前视角商品图 → 其他商品/局部参考；不再同时传外部 pose，动作优先用文字约束。",
        "对白底图：当前视角 garment_main → 其他 garment_main → garment_detail → logo → material。真实背面图在 back 任务中永远第一商品依据。",
        "对详情页：product/garment_main → look → detail → data → layout；不同模块按 data/detail/look 重新分配容量。",
        "容量不足时按任务硬事实裁剪：人物身份、当前视角商品主图不能裁；先移除低质量重复图，再移除 layout/material，再移除非当前视角的次要图。",
        "排序结果写入 task_reference.sort_order 和 prompt_snapshot；相同输入、相同配置必须产生相同顺序。",
    ]
    for item in ordering:
        add_list_item(doc, item, decimal_id)

    add_heading(doc, "5.4 商品事实清单", 2)
    fact_rows = [
        ("category", "jacket / vest / pants / accessory", "不得把马甲补成袖子或把高领推断成帽子。"),
        ("hood", "present / absent / detachable / unknown", "帽型、帽口、连接方式、帽腔和绗线。"),
        ("closure", "zipper / buttons / pullover / mixed", "拉链数量、位置、拉头、门襟宽度、开合许可。"),
        ("pockets[]", "type, side, position, opening, trim", "左右数量、位置、形状、开口方向、拉链/袋盖。"),
        ("quilting[]", "direction, count, spacing, boundary", "胸背、袖子、帽子分区分别记录。"),
        ("logo[]", "type, position, color, dimensions, source_asset", "未提供官方图时禁止重画复杂 Logo。"),
        ("material", "fabric, weave, sheen, lining, fill", "纹理尺度和光泽不能扩散到背景。"),
        ("color", "name, Pantone, sRGB/Lab, source_asset", "Pantone 用作业务目标；实际 RGB 需在确认光源下记录。"),
        ("volume", "reference / light / balanced / plumper", "只改填充空气感，不改纸样、肩宽、衣长和绗线数量。"),
        ("wrinkle_policy", "natural_low / reference", "大面平整；只保留受力区轻微真实褶皱。"),
        ("outfit_lock", "top, pants, socks, shoes, accessories", "裤子默认 straight_leg；生成套组不得换装。"),
    ]
    add_table(doc, ["字段", "值", "校验重点"], fact_rows, [2200, 3000, 4160], font_size=8.3)

    add_heading(doc, "5.5 冲突优先级", 2)
    add_paragraph(doc, "从高到低：运营已确认的结构化商品事实 > 当前视角商品主图 > 其他商品主图 > 细节/Logo/材质补充图 > 模板或动作图中的视觉信息 > 自定义自然语言。低优先级内容与高优先级冲突时必须被丢弃，并在预检结果中提示。")

    page_break(doc)
    add_heading(doc, "6. 模型注册、路由与 Kie 适配", 1)
    add_heading(doc, "6.1 当前模型能力矩阵", 2)
    model_rows = [
        ("gpt-image-2-image-to-image", "Kie / GPT Image 2", "input_urls", "人脸与人物一致性、复杂编辑", "Kie 示例未明确 resolution；必须能力探测", "模特图默认"),
        ("nano-banana-pro", "Kie / Gemini 3 Pro Image", "image_input", "复杂指令、品牌与专业资产", "1K / 2K / 4K", "白底/商品高质量；模特备选"),
        ("nano-banana-2", "Kie / Gemini 3.1 Flash Image", "image_input", "通用、速度/成本、多参考", "1K / 2K / 4K；底层最多 10 物体 + 4 人物", "批量与 A/B"),
        ("google/nano-banana-edit", "Kie / legacy edit", "image_urls", "低成本标准编辑", "约 1K；不接受 resolution", "兼容旧任务，不做高质默认"),
    ]
    add_table(doc, ["model_key", "供应商", "图片字段", "适用", "分辨率/容量", "默认路由"], model_rows, [1900, 1500, 1200, 1700, 1900, 1160], font_size=7.8)

    add_paragraph(doc, "Google 官方把 Nano Banana 2 定义为 Gemini 3.1 Flash Image 的通用主力，把 Nano Banana Pro 定义为 Gemini 3 Pro Image 的专业复杂任务模型。官方底层能力不等于 Kie 已完全透传的参数；生产配置必须同时保存 upstream_capability 与 provider_exposed_capability。", size=10.3)

    add_heading(doc, "6.2 model_definition 配置结构", 2)
    model_config = {
        "model_key": "gpt-image-2-image-to-image",
        "provider": "kie",
        "status": "enabled",
        "request": {
            "image_field": "input_urls",
            "supports_resolution_param": False,
            "supported_resolutions": ["1K"],
            "supported_ratios": ["auto", "2:3", "3:2", "3:4", "4:3", "9:16", "16:9"],
            "output_format": "png",
            "max_total_references": 6,
        },
        "routing": {"allowed_modes": ["tryon", "product-detail"], "priority": 100, "fallback_model_key": "nano-banana-pro"},
        "runtime": {"timeout_seconds": 240, "poll_interval_seconds": 5, "max_transient_retries": 1},
        "verification": {"last_probe_at": None, "native_4k_verified": False, "probe_evidence_id": None},
    }
    add_code_block(doc, json_text(model_config), caption="模型注册表示例（初始值保守；能力探测通过后再发布新版本）")

    add_heading(doc, "6.3 路由规则", 2)
    route_rows = [
        ("模特上身", "GPT Image 2", "Nano Banana Pro", "人物母版存在；3:4；2K；质量优先。"),
        ("模特 A/B", "Nano Banana Pro", "Nano Banana 2", "同一快照单独创建不同任务；不在一次调用混模型。"),
        ("商品白底", "Nano Banana Pro", "Nano Banana 2", "结构、Logo、颜色优先；默认 2K。"),
        ("白底 4K", "Pro 2K 清洁底稿 → Pro 原生 4K", "Pro 直接 4K", "两阶段只用于复杂原场景；保存两次 attempt。"),
        ("服装细节", "Nano Banana Pro", "Nano Banana 2", "服装/材质/模板职责明确；一次一张。"),
        ("产品详情页", "GPT Image 2", "Nano Banana Pro", "数据类模块应优先用结构化排版，不让模型生成关键数值。"),
    ]
    add_table(doc, ["任务", "主模型", "备选", "前提"], route_rows, [1600, 2200, 2100, 3460], font_size=8.5)

    add_heading(doc, "6.4 Provider Adapter 字段映射", 2)
    adapter_rows = [
        ("Nano Banana Pro", "model", "nano-banana-pro"),
        ("Nano Banana Pro", "input images", "input.image_input[]"),
        ("Nano Banana Pro", "resolution", "input.resolution = 1K | 2K | 4K"),
        ("Nano Banana 2", "input images", "input.image_input[]"),
        ("GPT Image 2", "input images", "input.input_urls[]"),
        ("GPT Image 2", "resolution", "只有 published capability 允许时才发送；否则省略"),
        ("Nano Banana Edit", "input images", "input.image_urls[]"),
        ("共同", "callback", "requestBody.callBackUrl；生产优先回调，轮询仅补偿"),
        ("共同", "task query", "GET /api/v1/jobs/recordInfo?taskId=..."),
    ]
    add_table(doc, ["模型", "语义", "Kie 字段"], adapter_rows, [2300, 2100, 4960], font_size=8.6)

    add_heading(doc, "6.5 能力探测与发布", 2)
    probe_steps = [
        "管理员点击测试连接，服务端用不含敏感人物的标准夹具图创建最小任务。",
        "分别验证 1K/2K/4K、支持画幅、图片数量上限、输出格式和回调；保存 provider_task_id 与实际输出像素。",
        "探测结果生成 capability_probe 记录；只有通过并经管理员发布，前端才显示对应选项。",
        "若供应商文档或返回行为变化，自动降级为 last_known_good 配置并告警，不能静默继续宣传 4K。",
    ]
    for item in probe_steps:
        add_list_item(doc, item, decimal_id)

    page_break(doc)
    add_heading(doc, "7. Prompt Compiler 与质量规则", 1)
    add_heading(doc, "7.1 编译层级", 2)
    prompt_layers = [
        ("L0 平台安全", "人物授权、儿童影像、禁止违法/欺骗、密钥与敏感信息。", "强制；运营不可关闭。"),
        ("L1 品牌真实性", "颜色、Logo、结构、材质、参数和文字边界。", "来自已发布 brand_rule_version。"),
        ("L2 任务模式", "白底、上身、细节、详情页各自的职责隔离和输出格式。", "来自 mode_template_version。"),
        ("L3 商品事实", "帽型、口袋、拉链、绗线、Logo、Pantone、蓬松度、裤型。", "来自 garment_fact_snapshot。"),
        ("L4 人物与穿搭", "身份母版、真实皮肤、身体比例、内搭、直筒裤、鞋袜。", "模特图强制。"),
        ("L5 拍摄镜头", "动作、朝向、景别、拉链状态、帽子佩戴、灯光。", "shot / pose 配置。"),
        ("L6 模型 envelope", "第 N 张职责、字段限制、该模型特有的简洁表达。", "由 provider adapter 生成。"),
        ("L7 运营补充", "本任务真正需要变化的少量说明。", "最长 1200 字；冲突内容被清洗。"),
    ]
    add_table(doc, ["层", "内容", "来源/权限"], prompt_layers, [1800, 4900, 2660], font_size=8.45)

    add_heading(doc, "7.2 编译原则", 2)
    compiler_rules = [
        "先写本次只允许改变什么，再写不可变事实；避免把“超写实、电影级、极致锐利、完美皮肤”等风格词放在最前。",
        "只保留一份权威设置块。提交前移除历史任务中旧的版型、拉链、灯光、动作和蓬松度指令，再写入当前设置。",
        "所有“第 N 张”都由最终 reference list 动态生成，序号和 role 必须一一对应。",
        "人物真实感用可观察的内容描述：毛孔、轻微肤色不均、自然高光、相机噪点、克制饱和度；禁止用抽象的“更高级、更精致”。",
        "人脸身份提示不要求模型重画、增强或修复面部；明确人物母版是只读身份底片，动作图和连续性图不能覆盖它。",
        "商品结构规则应从结构化事实生成，不能依赖一句“保持完全一致”。",
        "提示词长度设置软阈值；超过阈值时先去重相同禁令，不删除身份、商品硬事实和镜头约束。",
        "编译结果必须保存 modules、最终文本、hash、compiler_version 和冲突清洗日志。",
    ]
    for item in compiler_rules:
        add_list_item(doc, item, bullet_id)

    add_heading(doc, "7.3 模特图核心提示词（中文模板）", 2)
    prompt_template = """任务：只为同一个真实儿童模特更换/呈现指定商品与动作，不重新设计人物。

【允许改变】仅允许改变当前镜头规定的动作、身体朝向、景别，以及已确认的商品颜色/拉链/帽子状态。

【人物身份】第 {person_index} 张是唯一人物身份母版和只读身份底片。保持同一真人的脸型、五官比例、眼睛大小与虹膜颜色、自然神态、肤色、发色、发量、发际线、真实年龄感和身体比例。禁止放大或提亮眼睛、改变神态、提高面部或头发饱和度、增强发丝、磨皮、美妆、锐化或生成 CGI 人脸。

【真实皮肤】保留真实皮肤细节：毛孔、轻微肤色不均、自然高光与相机噪点。禁止过度磨皮、蜡像质感或塑料皮肤。光源方向、阴影结构与人物母版一致；边缘过渡干净，鼻翼与嘴角不糊。

【身体】人物母版的头身比、头部大小、颈长、肩宽、躯干和四肢长度为最高依据。动作参考只提供关节角度，不能复制另一人的身材；禁止长腿化、大头短身、成人比例和广角拉伸。

【商品】第 {garment_indexes} 张为唯一商品事实。严格保持帽型、领型、门襟、拉链、口袋、绗线、Logo、袖口、下摆、材质与版型。羽绒服按 {volume_rule} 呈现，大面平整饱满，只在真实受力区保留少量自然褶皱。

【穿搭】锁定同一内搭、直筒裤、袜子、鞋和配饰。动作图、模板图和连续性图不得改变人物身份、商品或穿搭。

【镜头】{shot_prompt}。每次只输出当前一张图，不拼图、不分屏、不生成其他角度。"""
    add_code_block(doc, prompt_template)

    add_heading(doc, "7.4 禁用或慎用词", 2)
    bad_terms = [
        ("超写实 / hyper-realistic", "容易触发过度细化、饱和、锐化和 CGI 感。", "改写为真实目录摄影、自然相机细节、克制后期。"),
        ("完美皮肤 / flawless", "直接制造磨皮和蜡像感。", "保留毛孔、轻微不均与自然噪点。"),
        ("极致锐利 / ultra sharp", "会增强眼睛、发丝、纹理和轮廓，放大 AI 味。", "中性清晰度、无额外锐化。"),
        ("完全一样 / exact same", "语义过宽，不能替代结构事实。", "逐项列出五官、口袋、Logo、绗线和颜色。"),
        ("修复人脸 / enhance face", "把编辑目标指向脸部。", "人物母版只读；不要重画或增强面部。"),
        ("高饱和 / vibrant", "污染肤色、头发和非编辑区。", "商品色准确；人物维持原图饱和度。"),
    ]
    add_table(doc, ["词", "风险", "替代表达"], bad_terms, [1900, 3600, 3860], font_size=8.45)

    page_break(doc)
    add_heading(doc, "8. 任务编排、重试与 4K", 1)
    add_heading(doc, "8.1 业务任务状态机", 2)
    state_rows = [
        ("草稿", "创建或复制但未提交", "编辑、删除、预检、开始生成", "生成中 / 草稿"),
        ("生成中", "预检通过并成功创建至少一个 attempt", "查看进度、取消；不允许改套组", "待选图 / 异常"),
        ("待选图", "必要 attempt 全部结束且至少有可用候选", "选图、单张重生、复制任务、确认归档", "生成中 / 已归档 / 异常"),
        ("已归档", "每个 SKU 已选主图并完成幂等归档", "查看、下载、复用；不可覆盖", "终态"),
        ("异常", "预检、供应商、回调、超时、存储或质量硬门槛失败", "查看原因、重试失败部分、复制为草稿", "生成中 / 草稿"),
    ]
    add_table(doc, ["状态", "进入条件", "允许操作", "下一状态"], state_rows, [1300, 2800, 3300, 1960], font_size=8.35)

    add_heading(doc, "8.2 一次一图与套组顺序", 2)
    orchestration = [
        "白底三视图：为 front、left、back 分别创建 attempt，可并行；完整四视图再增加 right。",
        "模特套组：第 1 张先生成并人工/自动基本校验；成功图成为 continuity anchor。第 2 张开始顺序生成，避免整套同时漂移。",
        "后续镜头仍必须携带 person_identity。continuity 只提供穿搭、背景、灯光和色调，不得成为唯一人脸依据。",
        "自由动作组按已发布 pose_set_version 自动编排。选择数量只改变草稿；开始生成后动作列表锁定。",
        "产品详情页：每个模块一个 attempt；数据类模块可走结构化渲染，避免模型生成价格、参数或尺码表。",
        "供应商一次返回多个 URL 时，每个 URL 建 candidate；默认只取第一个用于套组锚点，其他仅作为候选。",
    ]
    for item in orchestration:
        add_list_item(doc, item, bullet_id)

    add_heading(doc, "8.3 重试规则", 2)
    retry_rows = [
        ("HTTP 429 / 5xx / 网络断开", "自动重试 1 次，指数退避 + jitter；幂等键不变。", "transient"),
        ("Kie waiting/running 超时", "先查询一次最终状态；仍未完成则 timed_out，可人工重试。", "timeout"),
        ("参数不支持 / 4xx", "不自动重试；标记配置错误并告警管理员。", "configuration"),
        ("返回 success 但无 URL", "失败；允许独立重跑 1–2 次，不把空结果当成功。", "provider_empty"),
        ("人脸/商品人工拒绝", "创建新 attempt，复用同一输入和快照；可选择新的 prompt/module version。", "quality_reject"),
        ("单张重生失败", "保留旧候选；新 attempt 失败不影响组内其他图。", "regeneration"),
        ("已归档后重做", "复制为新任务；不得覆盖原 archived_asset。", "versioning"),
    ]
    add_table(doc, ["场景", "处理", "错误分类"], retry_rows, [2600, 5200, 1560], font_size=8.4)

    add_heading(doc, "8.4 原生 4K 规则", 2)
    fourk_rules = [
        "native_4k_requested 仅表示用户请求；native_4k_verified 只有模型配置允许、供应商回显请求参数、输出文件像素达标三项都通过才为 true。",
        "服务端下载/探测输出文件头读取真实宽高；按模型+画幅配置 expected_dimensions 或最低长边，不使用前端 Image 对象作为唯一证据。",
        "Kie GPT Image 2 的 4K 参数在公开示例中未明确：能力探测未发布前，UI 不显示 2K/4K 或标记“实验性”。",
        "白底 Pro 两阶段：第一阶段用原始参考生成 2K 清洁底稿；第二阶段只用清洁底稿做原生 4K 定稿，避免复杂背景语义再次进入。",
        "两阶段不是超分：第二阶段仍是模型生成，可能改变细节，因此必须再次执行商品结构和 Logo 检查。",
        "禁止将第三方放大结果标记为模型原生 4K；如未来支持 upscale，字段应为 delivery_upscaled=true 并与 native_4k_verified 分离。",
    ]
    for item in fourk_rules:
        add_list_item(doc, item, bullet_id)

    page_break(doc)
    add_heading(doc, "9. 业务 API 设计", 1)
    add_paragraph(doc, "建议对前端提供稳定的 /api/v1 业务接口，把 Kie 的 model、input_urls、image_input、taskId 等供应商字段封装在 Provider Adapter 内。所有写接口支持 Idempotency-Key，所有响应包含 request_id。")

    add_heading(doc, "9.1 接口清单", 2)
    api_rows = [
        ("POST /api/v1/assets", "上传/登记图片资产", "登录用户", "asset_id、预览 URL、hash、宽高和校验结果"),
        ("POST /api/v1/generation-tasks", "创建草稿", "运营操作员", "task_id，status=draft"),
        ("PATCH /api/v1/generation-tasks/:id", "修改草稿配置", "创建人/有权限运营", "仅 draft 可改"),
        ("POST /api/v1/generation-tasks/:id/preflight", "预检", "运营操作员", "错误、警告、最终参考顺序预览"),
        ("POST /api/v1/generation-tasks/:id/submit", "显式开始生成", "运营操作员", "锁定快照并入队；幂等"),
        ("GET /api/v1/generation-tasks/:id", "查看任务与 attempt", "有数据范围权限", "业务状态、进度、候选、错误"),
        ("POST /api/v1/attempts/:id/retry", "重试失败 attempt", "运营操作员", "new_attempt_id"),
        ("POST /api/v1/candidates/:id/regenerate", "单张重生", "运营操作员", "保留旧图并返回 new_attempt_id"),
        ("PUT /api/v1/task-skus/:id/selection", "选择主图", "运营操作员", "selected_candidate_id"),
        ("POST /api/v1/generation-tasks/:id/archive", "确认归档", "运营操作员", "每 SKU 一个 archive_id；幂等"),
        ("GET /api/v1/config/models", "获取已发布模型配置", "登录用户", "前端可见模型、画幅、分辨率和说明"),
        ("GET /api/v1/config/pose-sets", "获取动作组", "登录用户", "套组和 pose version"),
        ("POST /api/v1/admin/model-probes", "能力探测", "超级管理员", "probe_id 与结果"),
        ("POST /api/v1/provider-callbacks/kie", "Kie 回调", "供应商验签/允许列表", "快速 2xx；异步处理"),
    ]
    add_table(doc, ["接口", "用途", "权限", "关键返回/规则"], api_rows, [2900, 1900, 1900, 2660], font_size=7.75)

    add_heading(doc, "9.2 创建草稿请求", 2)
    create_request = {
        "mode": "tryon",
        "name": "6061 Mandarin Orange LOOK",
        "sku_ids": ["sku_6061_277"],
        "template_version_id": "tpl_tryon_7",
        "references": [
            {"asset_id": "ast_person_ivan_v2", "role": "person_identity"},
            {"asset_id": "ast_garment_front", "role": "garment_main", "view": "front"},
            {"asset_id": "ast_logo", "role": "logo"},
        ],
        "shooting": {"shot_set_id": "free", "pose_ids": ["free-walk", "free-turn"], "zipper": "preserve"},
        "garment": {"target_color": {"system": "PANTONE TPG", "code": "16-1459", "name": "Mandarin Orange"}, "volume": "balanced", "pants_style": "straight_leg"},
        "generation": {"model_key": "gpt-image-2-image-to-image", "ratio": "3:4", "resolution": "2K", "output_format": "png"},
    }
    add_code_block(doc, json_text(create_request))

    add_heading(doc, "9.3 预检响应", 2)
    preflight = {
        "ok": True,
        "errors": [],
        "warnings": [{"code": "GPT2_RESOLUTION_UNVERIFIED", "field": "generation.resolution", "message": "当前 Kie GPT Image 2 的 2K 参数尚未通过能力探测。"}],
        "resolved_references": [
            {"sort_order": 1, "role": "person_identity", "asset_id": "ast_person_ivan_v2"},
            {"sort_order": 2, "role": "pose", "source": "pose-set/free-walk"},
            {"sort_order": 3, "role": "garment_main", "view": "front", "asset_id": "ast_garment_front"},
            {"sort_order": 4, "role": "logo", "asset_id": "ast_logo"},
        ],
        "attempt_plan": [{"sku_id": "sku_6061_277", "shot_id": "free-01-walk", "blocked_by_anchor": False}, {"sku_id": "sku_6061_277", "shot_id": "free-02-turn", "blocked_by_anchor": True}],
    }
    add_code_block(doc, json_text(preflight))

    add_heading(doc, "9.4 提交与幂等", 2)
    submit_rules = [
        "前端必须在用户点击开始/重新生成时才调用 submit；编辑草稿、切模型和选动作只调用 PATCH。",
        "submit 请求头 Idempotency-Key 建议为 client-generated UUID；服务端在同 workspace 保留至少 24 小时。",
        "同一幂等键 + 相同 body 返回原 task/attempt；同键不同 body 返回 409 IDEMPOTENCY_CONFLICT。",
        "锁定快照与创建 attempt 必须在同一数据库事务完成；队列投递采用 outbox，避免数据库成功但未入队。",
        "任务提交后禁止 PATCH 关键字段；用户要改模型、参考图或动作时复制为草稿或使用明确的重新生成流程。",
    ]
    for item in submit_rules:
        add_list_item(doc, item, bullet_id)

    add_heading(doc, "9.5 Kie 回调处理", 2)
    callback_rules = [
        "公开回调地址使用不可猜测 token 或签名校验；若 Kie 不提供签名，至少校验 taskId 归属、允许来源、速率和重放。",
        "回调控制器只完成校验、落原始事件和返回 2xx；图片下载、质量检查和状态推进交给 worker。",
        "以 provider + provider_task_id + event state 幂等；重复 success 回调不得重复建 candidate 或重复计费。",
        "回调超时未到时不高频轮询；补偿任务每 1–5 分钟检查 submitted/running 超过阈值的 attempt。",
        "所有外部 URL 先做 SSRF 防护，只允许 https、公开地址、允许的域名/跳转策略和有限文件大小。",
    ]
    for item in callback_rules:
        add_list_item(doc, item, bullet_id)

    page_break(doc)
    add_heading(doc, "10. 管理后台配置规则", 1)
    add_heading(doc, "10.1 配置对象", 2)
    config_rows = [
        ("模型定义", "provider、model_key、图片字段、画幅、分辨率、引用上限、超时、重试、费用、状态", "超级管理员", "测试后发布"),
        ("模型路由", "任务模式、主模型、备选模型、优先级、质量/成本策略", "超级管理员", "发布"),
        ("提示词模块", "人脸、身体、商品、材质、白底、镜头、负向词、模型 envelope", "内容管理员草稿；管理员发布", "版本化"),
        ("动作与套组", "pose_id、名称、镜头文字、景别、拉链、帽子、推荐顺序、数量范围", "内容管理员", "发布后可选"),
        ("商品结构字典", "帽型、口袋、拉链、绗线、Logo、裤型、蓬松度枚举", "内容管理员", "版本化"),
        ("质量配置", "必检项、阈值、硬失败/警告、抽检比例、人工原因码", "超级管理员/质量负责人", "发布"),
        ("存储策略", "桶、目录、签名 URL、保留期、回收站、备份", "超级管理员", "敏感配置加密"),
        ("预算与告警", "日/月额度、单任务上限、模型预算、失败率和延迟阈值", "超级管理员", "即时生效"),
    ]
    add_table(doc, ["配置", "关键字段", "权限", "发布规则"], config_rows, [1700, 5000, 1500, 1160], font_size=8.2)

    add_heading(doc, "10.2 配置生命周期", 2)
    lifecycle = [
        "draft：可编辑，不影响生产。",
        "testing：自动执行 schema 校验、引用完整性检查、标准夹具任务和输出检查。",
        "published：生产新任务可见；版本号不可修改。",
        "deprecated：不再用于新任务，历史任务仍可查询。",
        "rolled_back：发布一个指向上一个稳定内容的新版本，不能篡改旧记录。",
    ]
    for item in lifecycle:
        add_list_item(doc, item, decimal_id)

    add_heading(doc, "10.3 前端显示规则", 2)
    ui_rules = [
        "模型卡片的名称、适用模式、分辨率和提示说明全部来自 GET /config/models，不保留 app.js 常量作为生产真相。",
        "只有衣服原图标“必填”；细节/Logo/材质显示可选。模特模式再独立显示人物母版和动作要求。",
        "分辨率选项由 selected model capability 决定；实验性参数必须显示“实验性，需验证”，不能使用“原生 4K”营销文案。",
        "动作套组选择后显示“尚未提交”；生成中锁定配置。",
        "预检错误必须定位字段；警告可继续时需用户确认并记录 acknowledged_warning_codes。",
        "完整提示词可在高级区查看，但普通用户只编辑“本次变化说明”；平台硬规则不可删除。",
    ]
    for item in ui_rules:
        add_list_item(doc, item, bullet_id)

    add_heading(doc, "10.4 必须删除或改造的现有演示配置", 2)
    add_table(doc, ["现有内容", "问题", "处理"], [
        ("admin.js 默认 Seedream、北京区域、428ms、97.9%", "静态演示值，与当前 Kie 运行链不一致。", "改读 health/usage 聚合；无数据时显示未采集。"),
        ("app.js 与 server.mjs 双份提示词", "容易出现客户端和服务端不一致。", "只保留服务端 Prompt Compiler；前端显示预览。"),
        ("前端 KIE_MODEL_OPTIONS", "能力可能变更。", "改由已发布模型配置 API 返回。"),
        ("前端 setTimeout 编排", "页面关闭即不可靠。", "迁移 worker/queue；前端只读状态。"),
        ("localStorage 审计", "可被用户修改/清空。", "写入服务端 append-only audit_event。"),
    ], [2600, 3400, 3360], font_size=8.45)

    page_break(doc)
    add_heading(doc, "11. 质量检查与人工验收", 1)
    add_heading(doc, "11.1 检查分层", 2)
    quality_layers = [
        ("Q0 文件", "MIME、解码、宽高、长宽比、色彩空间、文件大小、透明度", "硬失败"),
        ("Q1 请求", "模型、分辨率、画幅、参考顺序、prompt hash 与配置快照", "硬失败/告警"),
        ("Q2 人脸", "脸型、五官、眼睛颜色/神态、肤色、发色、饱和、磨皮、年龄感", "人工最终；自动告警"),
        ("Q3 身体", "头身比、头部大小、肩宽、躯干、四肢、手脚、透视", "人工最终；自动告警"),
        ("Q4 商品", "帽型、拉链、门襟、口袋、绗线、Logo、袖口、下摆、颜色", "硬事实 0 容忍"),
        ("Q5 材质", "织纹尺度、光泽、羽绒蓬松、褶皱、局部连续性", "人工最终"),
        ("Q6 穿搭/动作", "直筒裤、鞋袜、配饰、拉链状态、动作遮挡和年龄感", "人工最终"),
        ("Q7 背景/构图", "纯白、残影、色块、安全留白、裁切、拼图和文字", "可部分自动"),
    ]
    add_table(doc, ["层", "检查项", "结论"], quality_layers, [1500, 5600, 2260], font_size=8.45)

    add_heading(doc, "11.2 自动辅助检查", 2)
    auto_checks = [
        ("FILE_DIMENSIONS", "读取服务端文件头；对照模型+画幅+分辨率期望值。", "硬失败"),
        ("REFERENCE_HASH", "输入资产是否与快照一致，是否过期/被替换。", "硬失败"),
        ("FACE_REGION_COLOR_DRIFT", "在人脸/头发区域比较综合色偏、饱和和亮度；不做身份决定。", "告警"),
        ("FACE_STRUCTURE_ALERT", "关键点/embedding 仅用于同任务参考的偏差排序；低分进入人工复核。", "告警"),
        ("NON_EDIT_REGION_DRIFT", "背景与人物非目标区域的颜色/结构差异。", "告警"),
        ("LOGO_OCR_SHAPE", "OCR、轮廓或人工标注框比对；复杂 Logo 低置信直接人工。", "告警/硬失败"),
        ("GARMENT_STRUCTURE", "检测或人工标框校验口袋数量/位置、拉链、帽领、绗线节奏。", "告警"),
        ("BACKGROUND_WHITE", "白底模式四角、边缘带和非商品区域接近 #FFFFFF。", "硬失败"),
        ("SINGLE_IMAGE", "禁止拼图、分屏、多人物和多个视角。", "硬失败"),
    ]
    add_table(doc, ["check_code", "做法", "策略"], auto_checks, [2450, 5300, 1610], font_size=8.3)

    add_heading(doc, "11.3 人工检查单与原因码", 2)
    review_codes = [
        ("FACE_IDENTITY_DRIFT", "脸型或五官不像同一真人"),
        ("EYE_COLOR_EXPRESSION_DRIFT", "眼睛颜色、大小、注视方向或神态改变"),
        ("SKIN_WAXY_OR_OVERSMOOTH", "过度磨皮、蜡像、塑料皮肤"),
        ("HAIR_COLOR_TEXTURE_DRIFT", "发色、饱和、发量或发丝质感改变"),
        ("BODY_PROPORTION_DRIFT", "头身比、肩宽、腿长、手脚或透视异常"),
        ("GARMENT_STRUCTURE_DRIFT", "帽型、口袋、拉链、绗线、袖口或下摆变化"),
        ("LOGO_INCORRECT", "Logo 模糊、变形、镜像、错位、增删"),
        ("COLOR_MISMATCH", "目标 Pantone/商品原色偏差或非编辑区受污染"),
        ("MATERIAL_UNREALISTIC", "塑料感、纹理过密、光泽错误、蓬松失真"),
        ("WRINKLES_EXCESSIVE", "随机密集皱纹或帽子/裤子不应有的褶皱"),
        ("OUTFIT_CHANGED", "内搭、直筒裤、袜鞋或配饰变化"),
        ("BACKGROUND_ARTIFACT", "虚影、色块、接缝、非白背景或裁切"),
    ]
    add_table(doc, ["reason_code", "说明"], review_codes, [3200, 6160], font_size=8.7)

    add_heading(doc, "11.4 放行规则", 2)
    release_rules = [
        "商品硬事实（结构、Logo、颜色、穿搭）任一不通过即拒绝，不能用综合分数平均掉。",
        "人脸明显不是真人母版、眼睛/神态变化、蜡像皮肤或发色漂移时必须拒绝。",
        "自动检查只有 warning 时可进入人工；Q0/Q1/Q7 硬失败不能进入待选图。",
        "自动模型版本、阈值和输入 crop 都写入 quality_review，避免分数不可复现。",
        "用户选择候选不等于通过所有质量项；归档前必须确认硬项无拒绝结论。",
    ]
    for item in release_rules:
        add_list_item(doc, item, bullet_id)

    page_break(doc)
    add_heading(doc, "12. 安全、隐私与存储", 1)
    add_heading(doc, "12.1 儿童人物影像", 2)
    safety = [
        "人物母版上传时记录 rights_basis、consent_id、allowed_uses、expires_at 和 owner_scope；无授权不得用于生产。",
        "人物资产默认私有，不生成永久公网 URL，不进入公共 CDN，不用于模型训练或跨客户复用。",
        "最小权限：运营可在授权范围选择人物资产，但不一定可下载人物母版原文件。",
        "删除请求需同时处理对象存储、缓存、派生缩略图和未归档临时结果；审计记录保留非图像元数据。",
        "日志禁止记录 base64、完整图片 URL 查询串、API Key、Authorization 和人物图内容。",
        "若用人脸 embedding 做同任务偏差告警，应加密存储、设短保留期、禁止用于识别或跨任务画像。",
    ]
    for item in safety:
        add_list_item(doc, item, bullet_id)

    add_heading(doc, "12.2 SSRF 与文件安全", 2)
    file_security = [
        "服务端获取供应商结果时禁止访问 localhost、内网、link-local、metadata IP 和非 http/https 协议。",
        "限制跳转次数、响应大小、下载时长和解码像素；防止压缩炸弹和超大图片占用内存。",
        "重新编码输出到受控格式，移除不需要的 EXIF/GPS；原始文件按业务要求单独保留。",
        "签名 URL 有效期短且绑定权限；归档下载记录 audit_event。",
        "KIE_API_KEY 只在服务端 Secret Manager/环境中读取，配置 API 只返回 secret_ref 和状态。",
    ]
    for item in file_security:
        add_list_item(doc, item, bullet_id)

    add_heading(doc, "12.3 建议保留期", 2)
    add_table(doc, ["对象", "建议", "备注"], [
        ("未提交草稿输入", "30 天可配置", "到期前提醒；人物资产遵从授权到期日。"),
        ("供应商临时 URL", "不作为保留对象", "成功后立即转存；只保存脱敏来源域名和 taskId。"),
        ("未选候选", "90–180 天可配置", "便于复盘和重生；到期软删。"),
        ("归档成品", "按品牌资产政策长期保存", "版本不可覆盖。"),
        ("人脸 embedding / crop", "最短可行，建议 7–30 天", "仅质量告警；加密与权限隔离。"),
        ("审计事件", "至少 180 天或按公司政策", "不含图像正文和密钥。"),
    ], [2500, 2400, 4460], font_size=8.6)

    add_heading(doc, "13. 可观测性、费用与告警", 1)
    add_heading(doc, "13.1 每次 attempt 必须记录", 2)
    observability = [
        "request_id、correlation_id、task_id、attempt_id、workspace_id、sku_id、shot_id。",
        "model_key、model_config_version、prompt_hash、reference role/order/hash、请求画幅和分辨率。",
        "provider_task_id、提交/开始/结束时间、队列等待、运行时长、回调与轮询次数。",
        "供应商状态、标准错误分类、原始错误码/脱敏信息、HTTP 状态。",
        "结果 URL 域名、转存 asset_id、真实宽高、文件大小、格式和 native_4k_verified。",
        "creditsConsumed/费用、重试次数、是否 fallback、是否被人工选择/拒绝和原因码。",
    ]
    for item in observability:
        add_list_item(doc, item, bullet_id)

    add_heading(doc, "13.2 指标与告警", 2)
    metric_rows = [
        ("generation_success_rate", "按 model/mode/version", "15 分钟或 1 小时低于阈值"),
        ("provider_latency_p50/p95", "submitted→terminal", "显著偏离 7 日基线"),
        ("empty_result_rate", "success 无 URL", "任意持续上升"),
        ("native_4k_failure_rate", "请求 4K 但文件未达标", ">0 即检查；连续失败自动隐藏 4K"),
        ("face_reject_rate", "FACE_* 拒绝 / 模特候选", "按模型/提示词版本突增"),
        ("garment_hard_fail_rate", "结构/Logo/颜色失败", "任一模型超过发布阈值"),
        ("retry_and_fallback_rate", "自动/人工重试与降级", "成本或稳定性异常"),
        ("credits_per_selected_asset", "总 credits / 最终选中图", "预算阈值"),
        ("queue_age_p95", "入队至开始", "超过运营 SLA"),
    ]
    add_table(doc, ["指标", "维度/口径", "告警"], metric_rows, [3000, 3200, 3160], font_size=8.45)

    add_heading(doc, "13.3 成本保护", 2)
    cost_rules = [
        "提交前计算 attempts = SKU 数 × 视图/动作数 × 阶段数，展示预计调用次数；2K→4K 两阶段必须翻倍。",
        "单任务、单用户、单 workspace 设置最大调用数和日/月预算；超过时需要管理员审批。",
        "同一候选连续重生设置冷却时间和次数上限，避免误点产生重复计费。",
        "供应商已提交但本地超时，不立即再次创建；先用 provider_task_id 查询终态。",
        "回调和轮询的重复 success 不重复下载、质检或计费。",
    ]
    for item in cost_rules:
        add_list_item(doc, item, bullet_id)

    page_break(doc)
    add_heading(doc, "14. 测试、验收与研发拆分", 1)
    add_heading(doc, "14.1 必测场景", 2)
    test_rows = [
        ("草稿不提交", "切模型、分辨率、动作、套组、参考图", "0 个供应商 POST；草稿可恢复。"),
        ("显式提交幂等", "连续双击开始生成", "只创建一组 task/attempt，只计费一次。"),
        ("参考顺序", "同一资产随机上传顺序", "Resolver 输出确定顺序；prompt 序号一致。"),
        ("模型映射", "Pro / NB2 / GPT2 / Edit", "分别使用 image_input / input_urls / image_urls；不串字段。"),
        ("GPT 分辨率能力", "未验证与已验证配置", "未验证不发送/不展示；已验证保存证据和真实像素。"),
        ("首张锚点", "6 张闭合套组", "首张成功后才提交后续；每张继续带人物母版。"),
        ("锚点失败", "首张失败/被拒绝", "后续保持 blocked；不继续生成整套。"),
        ("单张重生", "第 3 张失败或被拒", "只建新 attempt；其他候选与选图不变。"),
        ("回调重放", "同 success 回调 3 次", "一个 candidate、一次转存、一次计费记录。"),
        ("回调丢失", "不发送回调", "补偿轮询推进到终态。"),
        ("4K 假标", "请求 4K 返回短边不足", "任务异常；禁止归档为 native 4K。"),
        ("权限", "数据查看员直接调用 submit/archive", "API 返回 403；记录审计。"),
        ("隐私", "日志采样", "无 API Key、Authorization、base64、人物 URL 查询串。"),
        ("归档唯一", "重复 archive", "返回同一 archive_id；无重复成品。"),
    ]
    add_table(doc, ["测试", "输入/操作", "通过条件"], test_rows, [2000, 3400, 3960], font_size=8.15)

    add_heading(doc, "14.2 视觉验收样本", 2)
    visual_plan = [
        "建立 10 个代表 SKU：浅色/深色、连帽/无帽、马甲、复杂口袋、复杂 Logo、细密绗线、亮面/哑光和不同肤色/发色人物。",
        "每个 SKU 用固定人物母版与固定动作，分别跑 GPT Image 2、Nano Banana Pro、Nano Banana 2；每模型至少 3 次独立运行。",
        "第一轮统一 2K，确认人脸与商品通过率；只有通过的模型/提示词版本再测试原生 4K。",
        "评审人员不知道模型名称，按人脸、身体、商品、材质、穿搭、构图独立打勾和原因码。",
        "发布模型/提示词版本前保存夹具、请求快照、输出、人工结论和费用；升级供应商模型后必须回归。",
    ]
    for item in visual_plan:
        add_list_item(doc, item, bullet_id)

    add_heading(doc, "14.3 P0 / P1 / P2 研发拆分", 2)
    phase_rows = [
        ("P0-1 基础底座", "认证/RBAC、数据库、对象存储、asset、task、attempt、candidate、audit。", "刷新/换设备可继续；权限服务端生效。"),
        ("P0-2 模型链路", "Model Registry、Kie adapters、callback、补偿轮询、幂等、错误分类。", "四模型字段映射与失败恢复通过。"),
        ("P0-3 参考与提示词", "Reference Resolver、garment facts、Prompt Compiler、版本快照。", "同输入输出确定顺序与 prompt hash。"),
        ("P0-4 模特套组", "一次一图、首张锚点、自由动作组、单张重生、身体/穿搭锁定。", "页面关闭仍能完成；失败不污染其他图。"),
        ("P0-5 选图归档", "待选图、每 SKU 主图、幂等归档、血缘。", "唯一约束和版本不可覆盖。"),
        ("P0-6 基本质量", "文件/分辨率/白底/单图硬检查 + 人工原因码。", "4K 假标和无图成功被拦截。"),
        ("P1 配置治理", "模型探测、提示词/动作/质量发布、预算告警、后台真实数据。", "不再依赖 app.js/admin.js 常量。"),
        ("P1 视觉辅助", "人脸色偏、非编辑区、Logo/结构辅助检查和局部对比 UI。", "只告警，不自动身份判定。"),
        ("P2 优化", "模型自动路由、成本/选中率分析、灰度、A/B 和供应商直连备份。", "基于真实生产数据迭代。"),
    ]
    add_table(doc, ["阶段", "内容", "完成标准"], phase_rows, [1800, 4800, 2760], font_size=8.25)

    add_heading(doc, "14.4 开发交付检查清单", 2)
    checklist = [
        "数据库迁移、唯一约束、索引和回滚脚本已评审。",
        "OpenAPI、错误码、幂等规则、回调安全和 RBAC 已联调。",
        "模型能力配置有标准夹具探测证据，GPT Image 2 分辨率声明与实际一致。",
        "参考图排序、prompt 编译、设置清洗和快照 hash 有单元测试。",
        "worker 支持断点恢复、首张锚点、补偿轮询、重试链和单张重生。",
        "对象存储私有、签名 URL、SSRF 防护、日志脱敏和人物资产保留期已上线。",
        "生成结果真实图片已人工验收；构建/接口通过不等于视觉通过。",
        "管理后台不再显示静态成功率、预算、模型与存储状态。",
        "监控、告警、费用对账和审计查询可用。",
        "README、部署配置和运维手册同步更新。",
    ]
    for item in checklist:
        add_list_item(doc, f"□ {item}", bullet_id)

    page_break(doc)
    add_heading(doc, "附录 A：Kie 请求适配样例", 1)
    pro_payload = {
        "model": "nano-banana-pro",
        "callBackUrl": "https://api.example.com/api/v1/provider-callbacks/kie?token=...",
        "input": {
            "prompt": "<compiled prompt>",
            "image_input": ["<signed-or-provider-upload-url>"],
            "aspect_ratio": "3:4",
            "resolution": "2K",
            "output_format": "png",
        },
    }
    add_code_block(doc, json_text(pro_payload), caption="Nano Banana Pro / Nano Banana 2（model 值不同，字段相同）")

    gpt_payload = {
        "model": "gpt-image-2-image-to-image",
        "callBackUrl": "https://api.example.com/api/v1/provider-callbacks/kie?token=...",
        "input": {"prompt": "<compiled prompt>", "input_urls": ["<reference-url>"], "aspect_ratio": "3:4"},
    }
    add_code_block(doc, json_text(gpt_payload), caption="GPT Image 2（公开示例基线；resolution 仅在能力探测通过后条件性加入）")

    edit_payload = {
        "model": "google/nano-banana-edit",
        "input": {"prompt": "<compiled prompt>", "image_urls": ["<reference-url>"], "aspect_ratio": "1:1", "output_format": "png"},
    }
    add_code_block(doc, json_text(edit_payload), caption="Nano Banana Edit（兼容旧任务）")

    add_heading(doc, "附录 B：错误码建议", 1)
    error_rows = [
        ("ASSET_INVALID_TYPE", "图片类型不支持", "400", "更换文件"),
        ("ASSET_TOO_LARGE", "超过配置大小", "413", "压缩或调整策略"),
        ("REFERENCE_ROLE_MISSING", "缺少任务必填角色", "422", "补充人物/商品/动作等"),
        ("REFERENCE_CAPACITY_EXCEEDED", "参考图超过模型容量", "422", "Resolver 建议裁剪"),
        ("GARMENT_FACT_CONFLICT", "结构化事实与参考图冲突", "422", "运营确认"),
        ("MODEL_CAPABILITY_UNVERIFIED", "请求分辨率/画幅未验证", "422", "改选或管理员探测"),
        ("PROVIDER_REJECTED", "供应商参数或策略拒绝", "502", "检查配置/内容"),
        ("PROVIDER_TIMEOUT", "任务超时", "504", "查询终态后重试"),
        ("PROVIDER_EMPTY_RESULT", "成功但无图片", "502", "独立重跑"),
        ("OUTPUT_DIMENSION_MISMATCH", "实际像素不达标", "422", "拒绝 4K 标记"),
        ("QUALITY_HARD_FAIL", "商品/背景等硬项失败", "422", "重新生成"),
        ("IDEMPOTENCY_CONFLICT", "同键不同请求", "409", "换幂等键"),
        ("ARCHIVE_SELECTION_INCOMPLETE", "存在 SKU 未选主图", "422", "完成选图"),
    ]
    add_table(doc, ["code", "含义", "HTTP", "处理"], error_rows, [3000, 3100, 1000, 2260], font_size=8.25)

    page_break(doc)
    add_heading(doc, "附录 C：代码与资料依据", 1)
    add_heading(doc, "C.1 当前原型代码依据", 2)
    code_sources = [
        ("prototype/app.js 140–195", "衣服原图、细节、Logo、材质四类参考资产及兼容旧字段。"),
        ("prototype/app.js 1378–1658", "模型、分辨率、拍摄套组和自由动作组。"),
        ("prototype/app.js 3410–3821", "创建任务、前置校验、字段快照和立即开始生成。"),
        ("prototype/app.js 3953–4160", "参考图职责、顺序和 Kie 业务 payload。"),
        ("prototype/app.js 4340–4643", "首张锚点、两阶段 4K、轮询和失败恢复。"),
        ("prototype/demo-store.js 1–124", "localStorage 演示持久化与本地审计。"),
        ("prototype/kie-client.js 1–43", "当前浏览器 Kie 代理客户端。"),
        ("server.mjs 603–753", "当前 Kie 模型字段映射、状态查询和三条 API。"),
        ("prototype/admin.js 324–332", "当前模型后台仍为 Seedream 静态演示数据。"),
        ("docs/图生图直出_人脸与服装细节质感优化调研_2026-08-05.md", "人脸、商品细节、模型能力、社区问题与提示词研究。"),
    ]
    add_table(doc, ["位置", "用途"], code_sources, [3500, 5860], font_size=8.6)

    add_heading(doc, "C.2 官方模型与接口文档", 2)
    official_sources = [
        (1, "Kie — Nano Banana 2", "https://docs.kie.ai/market/google/nanobanana2", "示例字段 image_input、aspect_ratio、resolution、output_format；生产推荐 callback。"),
        (2, "Kie — Nano Banana Pro", "https://docs.kie.ai/market/google/pro-image-to-image", "示例字段与 Nano Banana 2 相同。"),
        (3, "Kie — GPT Image 2 Image-to-Image", "https://docs.kie.ai/market/gpt/gpt-image-2-image-to-image", "公开示例为 input_urls + aspect_ratio；未明确展示 resolution。"),
        (4, "Google Gemini API — Nano Banana image generation", "https://ai.google.dev/gemini-api/docs/image-generation", "NB2/Pro 定位、1K/2K/4K、参考图容量与模型选择。"),
        (5, "OpenAI API — Image generation", "https://developers.openai.com/api/docs/guides/image-generation", "GPT Image 2 对所有输入自动高保真；不接受 input_fidelity 调节。"),
        (6, "OpenAI — GPT Image 2 model", "https://developers.openai.com/api/docs/models/gpt-image-2", "模型能力、限制与输出规格。"),
        (7, "OpenAI Cookbook — Image generation prompting guide", "https://developers.openai.com/cookbook/examples/multimodal/image-gen-models-prompting-guide", "参考图角色和可编辑范围的提示实践。"),
    ]
    for number, title, url, note in official_sources:
        add_source(doc, number, title, url, note)

    add_heading(doc, "C.3 问题报告与研究", 2)
    research_sources = [
        (8, "Google AI Developers Forum — Nano Banana 色偏与过饱和", "https://discuss.ai.google.dev/t/consistent-color-shift-oversaturation-in-image-to-image-with-nanobanana-nb-pro-nb2/141554", "说明非编辑区、肤色和背景也可能漂移，提示词不能完全消除。"),
        (9, "Google AI Developers Forum — 蜡像脸与平台回归", "https://discuss.ai.google.dev/t/low-image-quality-in-nano-banana-pro-2-on-vertex-ai-studio/144258", "说明后端模型/平台回归会影响质量，必须保存版本和监控。"),
        (10, "Google AI Developers Forum — 4K 边缘/白框/IMAGE_OTHER", "https://discuss.ai.google.dev/t/gemini-image-generation-repeating-edge-artifacts-white-box-rendering-and-image-other-silent-failures/144669", "说明高分辨率并不自动提升真实感。"),
        (11, "Google AI Developers Forum — Logo 一致性", "https://discuss.ai.google.dev/t/how-to-keep-logo-intact-on-a-product-image/106665", "复杂 Logo 不能只靠一句提示词保证。"),
        (12, "CVPR 2026 Workshop — Nano Banana 2 Restoration", "https://openaccess.thecvf.com/content/CVPR2026W/A4VM/html/Sun_Can_Nano_Banana_2_Replace_Traditional_Image_Restoration_Models_An_CVPRW_2026_paper.html", "简洁、明确保真提示比过度描述更适合还原任务。"),
        (13, "CVPR 2026 — MultiBanana", "https://openaccess.thecvf.com/content/CVPR2026/html/Oshima_MultiBanana_A_Challenging_Benchmark_for_Multi-Reference_Text-to-Image_Generation_CVPR_2026_paper.html", "多参考数量、领域差异和尺度差异会增加失败。"),
        (14, "IDM-VTON", "https://arxiv.org/abs/2403.05139", "虚拟试穿中身份与服装特征保持的研究背景。"),
        (15, "M&M VTO", "https://arxiv.org/abs/2406.04542", "多参考服装和人物条件融合的研究背景。"),
    ]
    for number, title, url, note in research_sources:
        add_source(doc, number, title, url, note)

    add_callout(
        doc,
        "最终实施原则",
        "生产系统的目标不是用更长提示词消灭所有模型随机性，而是让每次生成都具备明确输入职责、确定参考顺序、可验证模型能力、可恢复任务、可追溯快照和可执行验收。只有这样，人脸与服装质量问题才从“反复试提示词”变成可管理的工程问题。",
    )

    # Core properties and update fields on open.
    doc.core_properties.title = "FLY KID AI Studio 图生图直出质量与后台实现规范"
    doc.core_properties.subject = "AI 图生图后台逻辑、模型配置、任务编排与质量验收"
    doc.core_properties.author = "FLY / KID AI Studio"
    doc.core_properties.keywords = "Kie, Nano Banana, GPT Image 2, image-to-image, backend, prompt compiler, quality assurance"
    settings = doc.settings.element
    update_fields = settings.find(qn("w:updateFields"))
    if update_fields is None:
        update_fields = OxmlElement("w:updateFields")
        settings.append(update_fields)
    update_fields.set(qn("w:val"), "true")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUT)
    print(OUT)


if __name__ == "__main__":
    build_document()
