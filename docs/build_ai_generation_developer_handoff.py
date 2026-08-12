from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parent
OUT = ROOT / "FLY_KID_AI_STUDIO_开发交接说明_v1.1_2026-08-05.docx"

# Design preset: standard_business_brief
CONTENT_WIDTH_DXA = 9360
TABLE_INDENT_DXA = 120
CELL_MARGINS = {"top": 80, "bottom": 80, "start": 120, "end": 120}

BLUE = "2E74B5"
DARK_BLUE = "1F4D78"
INK = "20262D"
MUTED = "66717C"
GREEN = "4E6B57"
LIGHT_GRAY = "F2F4F7"
LIGHT_BLUE = "EDF3F8"
LIGHT_GREEN = "EEF5EF"
LIGHT_GOLD = "FFF8E8"
BORDER = "CCD3DA"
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
    normal.paragraph_format.line_spacing = 1.10
    normal.paragraph_format.widow_control = True

    specs = {
        "Heading 1": (16, BLUE, 16, 8),
        "Heading 2": (13, BLUE, 12, 6),
        "Heading 3": (12, DARK_BLUE, 8, 4),
    }
    for name, (size, color, before, after) in specs.items():
        style = doc.styles[name]
        set_style_font(style, size=size, color=color, bold=True)
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True


def set_header_footer(doc):
    section = doc.sections[0]
    hp = section.header.paragraphs[0]
    hp.clear()
    hp.paragraph_format.space_after = Pt(0)
    hp.paragraph_format.tab_stops.add_tab_stop(Inches(6.5), WD_TAB_ALIGNMENT.RIGHT)
    r = hp.add_run("FLY / KID AI Studio · 开发交接说明")
    set_run_font(r, size=8.5, color=MUTED)
    r = hp.add_run("\tv1.1 · 2026-08-05")
    set_run_font(r, size=8.5, color=MUTED)

    fp = section.footer.paragraphs[0]
    fp.clear()
    fp.paragraph_format.space_after = Pt(0)
    fp.paragraph_format.tab_stops.add_tab_stop(Inches(6.5), WD_TAB_ALIGNMENT.RIGHT)
    r = fp.add_run("内部开发使用")
    set_run_font(r, size=8.5, color=MUTED)
    r = fp.add_run("\t第 ")
    set_run_font(r, size=8.5, color=MUTED)
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), "PAGE")
    rr = OxmlElement("w:r")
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
    size = {1: 16, 2: 13, 3: 12}[level]
    set_run_font(r, size=size, color=BLUE if level < 3 else DARK_BLUE, bold=True)
    return p


def add_paragraph(doc, text="", *, after=6, size=11, color=INK, bold_lead=None, italic=False):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = 1.10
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
    tab.set(qn("w:pos"), "720")
    tabs.append(tab)
    ppr.append(tabs)
    ind = OxmlElement("w:ind")
    ind.set(qn("w:left"), "720")
    ind.set(qn("w:hanging"), "360")
    ppr.append(ind)
    spacing = OxmlElement("w:spacing")
    spacing.set(qn("w:after"), "160")
    spacing.set(qn("w:line"), "280")
    spacing.set(qn("w:lineRule"), "auto")
    ppr.append(spacing)
    lvl.append(ppr)
    abstract.append(lvl)
    numbering.append(abstract)

    num = OxmlElement("w:num")
    num.set(qn("w:numId"), str(num_id))
    abstract_ref = OxmlElement("w:abstractNumId")
    abstract_ref.set(qn("w:val"), str(abstract_id))
    num.append(abstract_ref)
    numbering.append(num)
    return num_id


def add_list_item(doc, text, num_id, *, size=10.8, bold_lead=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(8)
    p.paragraph_format.line_spacing = 1.167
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


def set_cell_margins(cell):
    tcpr = cell._tc.get_or_add_tcPr()
    tc_mar = tcpr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tcpr.append(tc_mar)
    for edge, value in CELL_MARGINS.items():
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
    hdr = OxmlElement("w:tblHeader")
    hdr.set(qn("w:val"), "true")
    trpr.append(hdr)


def set_row_cant_split(row):
    trpr = row._tr.get_or_add_trPr()
    if trpr.find(qn("w:cantSplit")) is None:
        trpr.append(OxmlElement("w:cantSplit"))


def set_table_geometry(table, widths):
    assert sum(widths) == CONTENT_WIDTH_DXA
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


def set_cell_text(cell, value, *, size=9.1, color=INK, bold=False):
    cell.text = ""
    for index, line in enumerate(str(value).split("\n")):
        p = cell.paragraphs[0] if index == 0 else cell.add_paragraph()
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.10
        r = p.add_run(line)
        set_run_font(r, size=size, color=color, bold=bold)


def add_table(doc, headers, rows, widths, *, font_size=9.1, header_fill=LIGHT_GRAY):
    table = doc.add_table(rows=1, cols=len(headers))
    header = table.rows[0]
    set_repeat_table_header(header)
    for i, text in enumerate(headers):
        set_cell_shading(header.cells[i], header_fill)
        set_cell_text(header.cells[i], text, size=9.2, color=DARK_BLUE, bold=True)
    for row_data in rows:
        cells = table.add_row().cells
        for i, value in enumerate(row_data):
            set_cell_text(cells[i], value, size=font_size)
    set_table_geometry(table, widths)
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(2)
    return table


def add_callout(doc, label, text, *, fill=LIGHT_GREEN, accent=GREEN):
    table = doc.add_table(rows=1, cols=1)
    cell = table.cell(0, 0)
    set_cell_shading(cell, fill)
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.10
    r = p.add_run(f"{label}  ")
    set_run_font(r, size=10.4, color=accent, bold=True)
    r = p.add_run(text)
    set_run_font(r, size=10.4)
    set_table_geometry(table, [CONTENT_WIDTH_DXA])
    set_table_borders(table, color=accent, size="5")
    doc.add_paragraph().paragraph_format.space_after = Pt(2)


def add_flow(doc, labels):
    table = doc.add_table(rows=1, cols=len(labels))
    widths = [CONTENT_WIDTH_DXA // len(labels)] * len(labels)
    widths[-1] += CONTENT_WIDTH_DXA - sum(widths)
    for i, label in enumerate(labels):
        cell = table.cell(0, i)
        set_cell_shading(cell, LIGHT_BLUE if i % 2 == 0 else LIGHT_GRAY)
        cell.text = ""
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(f"{i + 1}\n{label}")
        set_run_font(r, size=9, color=DARK_BLUE, bold=True)
    set_table_geometry(table, widths)
    set_table_borders(table, color=WHITE, size="0")
    doc.add_paragraph().paragraph_format.space_after = Pt(2)


def build_document():
    doc = Document()
    configure_document(doc)
    set_header_footer(doc)
    bullet_id = create_numbering(doc, "bullet")
    decimal_id = create_numbering(doc, "decimal")

    # Cover
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(54)
    p.paragraph_format.space_after = Pt(10)
    r = p.add_run("FLY / KID AI Studio")
    set_run_font(r, size=29, bold=True)

    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(8)
    r = p.add_run("开发交接说明")
    set_run_font(r, size=21, color=DARK_BLUE, bold=True)

    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(28)
    r = p.add_run("把现有演示原型做成一套稳定、可追踪、能长期维护的图片生成后台")
    set_run_font(r, size=12.5, color=MUTED)

    add_table(
        doc,
        ["项目", "说明"],
        [
            ("版本", "v1.1 · 2026-08-05"),
            ("写给谁", "产品、前端、后端，以及后续接手维护的人"),
            ("覆盖范围", "商品白底图、模特上身图、动作参考、单张重试、选图与归档"),
            ("这次重点", "人脸真实感、服装细节、材质、穿搭和身体比例必须稳定"),
        ],
        [1800, 7560],
        font_size=9.7,
    )
    add_callout(
        doc,
        "先看这一句",
        "页面不用推倒重做。开发的重点是把现在散落在前端里的任务、图片、提示词和模型规则搬到后台，并让每一次生成都能查到、能重试、能验收。",
    )
    add_paragraph(
        doc,
        "这份说明刻意少用术语。遇到必须保留的技术词，会在文末用一句话解释。开发如果需要更细的字段和接口样例，可继续参考上一版技术规范。",
        size=9.8,
        color=MUTED,
        after=0,
    )

    page_break(doc)
    add_heading(doc, "1. 先说清楚：这次到底要做什么", 1)
    add_paragraph(doc, "现在的原型已经能把流程跑起来：可以分组上传图片、选择模型、选择动作或动作组、设置数量与画幅，也能生成、重试和选图。问题不在页面有没有功能，而在这些功能还没有真正落到后台。")
    add_heading(doc, "目前最影响使用的四个问题", 2)
    for text in [
        "刷新页面、换电脑或多人协作时，任务和配置容易对不上，因为不少状态仍保存在浏览器里。",
        "同样一组图片，多跑几次结果差别很大。人脸、眼睛、头发、身体比例和服装细节没有被后台统一约束。",
        "模型调用成功不等于图片合格。现在缺少一套明确的检查和退回原因。",
        "4K、模型名称、参考图数量等能力会变。如果写死在前端，模型升级后页面很容易和真实能力不一致。",
    ]:
        add_list_item(doc, text, bullet_id)
    add_heading(doc, "开发完成后，应该达到的状态", 2)
    for text in [
        "用户选择图片和参数时只保存草稿；只有点击“开始生成”才真正调用模型。",
        "每个任务、每次调用、每张结果图都有记录，失败后能知道失败在哪一步。",
        "同一个任务始终使用提交时的模型和提示词版本，不会因为后台后来改配置而中途变化。",
        "生成完成后先进入待选图，只有用户确认的图片才进入正式归档。",
        "系统能拦截明显的人脸变化、服装结构错误、Logo 模糊、颜色偏差和假 4K。",
    ]:
        add_list_item(doc, text, bullet_id)
    add_callout(doc, "硬规则", "选择模型、动作、数量、画幅等操作只更新草稿，不能偷偷发起生成请求。")

    page_break(doc)
    add_heading(doc, "2. 用户看到的流程", 1)
    add_flow(doc, ["上传资料", "选择模型与动作", "确认设置", "开始生成", "检查并选图", "归档成品"])
    add_heading(doc, "2.1 上传图片时怎么分", 2)
    add_table(
        doc,
        ["图片区", "是否必填", "用途"],
        [
            ("衣服原图", "必填", "确认服装版型、颜色、结构和当前视角"),
            ("细节图", "选填", "补充口袋、拉链、绗线、帽子、袖口等细节"),
            ("Logo 图", "选填", "保证标志位置、形状、比例和清晰度"),
            ("材质图", "选填", "补充面料纹理、光泽和填充感"),
            ("模特参考", "上身图必填", "锁定同一个人的脸、肤色、头发和整体气质"),
            ("动作参考", "换动作时必填", "只提供姿势和构图，不借用参考图里的脸或衣服"),
        ],
        [1650, 1250, 6460],
    )
    add_paragraph(doc, "页面上要清楚标注必填和选填。衣服原图没有上传时不能开始；其他资料缺失时可以生成，但后台应提示“细节一致性可能下降”。")
    add_heading(doc, "2.2 点击开始之前", 2)
    for text in [
        "显示本次会使用的模型、图片数量、动作数量、画幅、分辨率和预计调用次数。",
        "上身图模式要显示“穿搭锁定”；裤装默认锁定为直筒裤，除非用户明确修改。",
        "如果参考图超过模型上限，先提示后台将按优先级取图，不要让用户手动猜排序。",
    ]:
        add_list_item(doc, text, bullet_id)

    page_break(doc)
    add_heading(doc, "3. 后台需要补齐的七件事", 1)
    add_table(
        doc,
        ["要做的模块", "它解决什么问题", "做到什么算完成"],
        [
            ("账号与权限", "谁能看、改、生成和归档", "不同账号只能看到授权范围内的任务；重要操作有记录"),
            ("图片管理", "原图、细节、Logo、材质不再混在一起", "上传后有固定地址、图片类型、顺序和文件指纹"),
            ("任务管理", "刷新后任务不丢，多人看到同一状态", "草稿、生成中、待选图、已归档、失败五种状态可查询"),
            ("模型配置", "模型名称和参数不写死在页面", "后台可以启停模型、设置分辨率和参考图上限"),
            ("提示词拼装", "每次生成使用同一套可追踪规则", "人物、服装、动作、画质要求按模块组合，并保存版本"),
            ("生成执行", "模型调用、回调、超时和重试统一处理", "每次调用单独留记录；失败不会把整批结果覆盖"),
            ("选图与归档", "候选图和正式成品分开", "每个 SKU 只能有一张当前正式主图，替换有历史记录"),
        ],
        [1700, 3300, 4360],
        font_size=8.9,
    )
    add_callout(doc, "开发重点", "前端只负责收集用户选择和展示结果。图片排序、提示词组合、模型调用、失败重试和归档判断都放在后台。")
    add_heading(doc, "不要照搬原型的地方", 2)
    for text in [
        "不要继续把正式任务和配置只放在 localStorage。",
        "不要把一整段提示词写死在 app.js 里。",
        "不要用一个“任务状态”同时代表业务进度和模型接口进度。",
        "不要把模型返回 success 当成图片已经通过验收。",
    ]:
        add_list_item(doc, text, bullet_id)

    page_break(doc)
    add_heading(doc, "4. 后台要保存哪些信息", 1)
    add_paragraph(doc, "这里不限定开发必须用哪种数据库，只说明业务上不能丢的内容。表名和字段名可以按现有技术栈调整。")
    add_table(
        doc,
        ["记录", "至少要保存的内容"],
        [
            ("任务", "任务编号、模式、状态、创建人、SKU、模型、画幅、分辨率、创建时间"),
            ("输入图片", "图片地址、所属任务、图片类型、显示顺序、文件指纹、宽高"),
            ("一次调用", "使用的模型、提交参数、接口任务号、开始/结束时间、状态、错误原因、费用"),
            ("结果图", "图片地址、尺寸、对应动作、来自哪次调用、是否通过检查"),
            ("选图与归档", "谁在什么时候选了哪张图，哪张是当前正式图，上一张是什么"),
            ("配置快照", "本次任务实际使用的模型规则、提示词版本、动作组版本和质量阈值"),
            ("操作记录", "谁修改、重试、取消、选图、归档或回滚了任务"),
        ],
        [1900, 7460],
    )
    add_heading(doc, "状态要分清楚", 2)
    add_table(
        doc,
        ["业务状态", "意思"],
        [
            ("草稿", "还在选择图片和设置，没有调用模型"),
            ("生成中", "至少有一次模型调用正在执行"),
            ("待选图", "已经有结果，等用户检查和选择"),
            ("已归档", "选中的图片已经成为正式成品"),
            ("失败", "没有可用结果，或任务无法继续"),
        ],
        [1800, 7560],
    )
    add_paragraph(doc, "模型接口自己的 queued、processing、success、failed 等状态，保存在“一次调用”里。它们不能直接替代上面的业务状态。")
    add_callout(doc, "防止重复扣费", "用户连续点击开始、刷新重试或网络重复提交时，同一个提交编号只能创建一次正式任务。")

    page_break(doc)
    add_heading(doc, "5. 参考图怎么排，后台统一决定", 1)
    add_paragraph(doc, "同一批图片的顺序会直接影响结果。排序不能交给用户临时拖动，也不能因为文件上传先后而变化。")
    add_heading(doc, "模特上身图的固定顺序", 2)
    reference_order_id = create_numbering(doc, "decimal")
    order_items = [
        "模特参考图：先锁定同一个人的脸、肤色、头发和气质。",
        "造型参考图：如果有，用来补充固定穿搭，不改变人物身份。",
        "动作参考图或上一张已通过的结果图：第一张用动作参考，后续图片优先用上一张保持连续。",
        "当前视角的衣服原图：用于锁定版型和主要结构。",
        "其他衣服原图：用于补足看不到的角度。",
        "细节图：口袋、拉链、绗线、帽子和袖口。",
        "Logo 图：标志形状、位置、比例和边缘。",
        "材质图：纹理、光泽和填充感。",
    ]
    for item in order_items:
        add_list_item(doc, item, reference_order_id)
    add_heading(doc, "超过模型可接收数量时", 2)
    add_paragraph(doc, "优先保留人物、当前动作、衣服主图、Logo 和关键结构图；先舍弃重复角度，再舍弃一般材质图。后台要把实际使用了哪些图片写入本次调用记录，便于排查。")
    add_callout(doc, "人物连续性", "后续动作不能只带上一张结果图。仍要带最初的模特参考图，上一张结果只负责连续性，原始参考负责把人拉回真实身份。")

    page_break(doc)
    add_heading(doc, "6. 模型怎么选", 1)
    add_paragraph(doc, "页面只展示后台已经验证过的能力。模型名称、是否可用、可选分辨率和参考图上限，都由后台下发。")
    add_table(
        doc,
        ["模型", "更适合做什么", "接入时注意"],
        [
            ("GPT Image 2", "模特上身、人脸一致性要求高、需要较强指令理解的任务", "使用 input_urls；4K 选项必须经过真实接口和输出尺寸验证后再开放"),
            ("Nano Banana Pro", "商品白底图、复杂服装细节、多参考图任务", "使用 image_input；优先保证参考图排序和服装事实完整"),
            ("Nano Banana 2", "速度优先、批量测试、A/B 对比", "使用 image_input；不要默认把它当作最高保真方案"),
            ("Nano Banana Edit（旧）", "兼容已有任务", "使用 image_urls；只保留兼容，不作为新任务默认模型"),
        ],
        [1900, 3650, 3810],
        font_size=8.9,
    )
    add_heading(doc, "后台选择模型的简单规则", 2)
    for text in [
        "模特上身图默认先走 GPT Image 2；商品白底图默认先走 Nano Banana Pro。",
        "某个模型超时、维护或余额异常时，只能切到后台事先配置好的备用模型。",
        "切换模型后要重新按对应模型的字段和提示词习惯组装请求，不能只换一个模型名。",
        "同一个任务中途不要自动换模型；确实要换时，建立新的调用记录并明确标记。",
    ]:
        add_list_item(doc, text, bullet_id)
    add_callout(doc, "关于 4K", "只有请求参数明确要求原生 4K，并且返回图片的实际宽高达到要求，才能标成 4K。普通图片后期放大不能冒充模型原生 4K。")

    page_break(doc)
    add_heading(doc, "7. 提示词不要再写成一大段", 1)
    add_paragraph(doc, "后台按下面顺序拼装。每一块可以单独修改和测试，最后把本次使用的完整文本和版本保存下来。")
    add_flow(doc, ["允许改什么", "人物保持", "服装事实", "穿搭与比例", "动作与构图", "画质与禁改项"])
    add_heading(doc, "7.1 人脸和真实感", 2)
    add_paragraph(doc, "不要写“美化脸部、完美皮肤、超高清人像、电影级人脸”这类容易把真人重画成 AI 脸的词。要描述可观察的真实细节，并明确人物身份不变。")
    add_callout(
        doc,
        "建议写法",
        "人物身份、五官比例、眼睛颜色与视线、表情、肤色、发色和发型保持与模特参考一致。保留真实皮肤细节：毛孔、轻微肤色不均、自然高光与相机噪点。不要磨皮，不要蜡像或塑料质感。鼻翼、嘴角、耳朵和发际线边缘清楚自然。",
        fill=LIGHT_BLUE,
        accent=DARK_BLUE,
    )
    add_heading(doc, "7.2 服装事实", 2)
    add_paragraph(doc, "提示词从用户上传的资料和商品信息中取值，至少包含：帽子、门襟、拉链、口袋、绗线、袖口、下摆、Logo、面料、目标颜色、蓬松程度和允许的褶皱。不要让模型自行补设计。")
    add_heading(doc, "7.3 当前项目的固定要求", 2)
    for text in [
        "穿搭锁定：未被要求更换的内搭、裤子、鞋和配饰都保持不变。",
        "裤装锁定：默认直筒裤，不变成阔腿裤、束脚裤、紧身裤或喇叭裤。",
        "羽绒服可稍微更蓬松，但轮廓、长度、分区和结构不能改变。",
        "减少杂乱褶皱；帽子区域保持平整，不产生不自然的折痕。",
        "颜色用 Pantone 名称和可供程序使用的颜色值共同表达，并在结果中保留面料明暗。",
    ]:
        add_list_item(doc, text, bullet_id)

    page_break(doc)
    add_heading(doc, "8. 一张图一次调用，质量更容易控制", 1)
    add_paragraph(doc, "用户要几张图，后台就建立几次独立调用。这样其中一张失败时只重跑这一张，也能分别记录每张图的动作、提示词、参考图和费用。")
    add_heading(doc, "上身动作组的执行顺序", 2)
    shot_sequence_id = create_numbering(doc, "decimal")
    for text in [
        "先生成动作组里的第一张。",
        "第一张通过基本检查后，把它设为本组的连续性参考。",
        "从第二张开始按顺序生成，每一张仍带原始模特参考和服装资料。",
        "某一张失败时只重试这一张，不要重做已经通过的图片。",
        "用户单张重绘时，新建一次调用，原结果继续保留。",
    ]:
        add_list_item(doc, text, shot_sequence_id)
    add_heading(doc, "回调、查询和重试", 2)
    add_table(
        doc,
        ["情况", "后台处理"],
        [
            ("模型支持回调", "以回调为主，同时保留定时查询作为兜底"),
            ("暂时性网络错误", "等待后自动重试一次；仍失败则交给用户手动重试"),
            ("参数或图片不合法", "不自动重试，直接显示可理解的原因"),
            ("接口显示成功但没有图片", "按失败处理，不能进入待选图"),
            ("用户取消", "停止尚未提交的调用；已提交的记录保留并标记取消"),
        ],
        [2500, 6860],
    )
    add_callout(doc, "费用保护", "自动重试要有次数上限；同一任务的累计调用次数和费用超过阈值后暂停，并提示管理员。")

    page_break(doc)
    add_heading(doc, "9. 图片出来以后怎么检查", 1)
    add_paragraph(doc, "自动检查只负责提前发现风险，最终是否可用仍由人确认。模型接口返回成功，不代表结果已经合格。")
    add_heading(doc, "9.1 必须人工看的内容", 2)
    add_table(
        doc,
        ["检查对象", "重点看什么"],
        [
            ("人脸", "是不是同一个人；眼睛颜色、视线、神态、肤色、耳朵、鼻翼和嘴角有没有变化"),
            ("头发", "发色、饱和度、发丝质感和发型是否接近参考图，有没有过度锐化或假发感"),
            ("身体", "头身比、肩宽、手臂长度、腰腿比例和动作是否自然"),
            ("服装结构", "帽子、门襟、口袋、拉链、绗线、袖口和下摆是否与原图一致"),
            ("Logo", "位置、形状、比例、文字和边缘是否清楚，没有被改写或糊掉"),
            ("颜色与材质", "目标颜色是否稳定，面料纹理、光泽和羽绒蓬松感是否真实"),
            ("穿搭", "裤子仍为直筒裤，未要求修改的内搭、鞋和配饰没有变化"),
            ("画面", "背景、阴影、边缘、手指、衣领和发丝附近有没有破绽"),
        ],
        [1800, 7560],
        font_size=8.9,
    )
    add_heading(doc, "9.2 哪些问题直接退回", 2)
    for text in [
        "明显换脸，眼睛颜色或神态变化大。",
        "口袋、拉链、帽子、绗线或 Logo 与原图不一致。",
        "衣服颜色明显偏离目标色，或整件衣服被磨成塑料质感。",
        "身体比例异常，手部、耳朵、衣领或边缘出现明显破绽。",
        "输出尺寸没有达到页面承诺的分辨率。",
    ]:
        add_list_item(doc, text, bullet_id)
    add_paragraph(doc, "退回时让用户选择原因，不只写“效果不好”。原因会用于统计哪个模型、动作或提示词模块最容易出问题。")

    page_break(doc)
    add_heading(doc, "10. 后台配置页要能改什么", 1)
    add_paragraph(doc, "以后换模型或调整提示词，不应该每次都改代码。建议做一个简单的管理员配置页，普通用户看不到。")
    add_table(
        doc,
        ["配置项", "管理员能做什么"],
        [
            ("模型", "启用或停用、设置默认用途、分辨率、画幅、参考图上限和备用模型"),
            ("提示词模块", "分别编辑人物、皮肤、服装、穿搭、动作、背景和禁改项"),
            ("动作组", "维护推荐动作、动作顺序、数量和适用场景"),
            ("服装规则", "维护口袋、拉链、帽子、绗线、Logo、材质等可选项"),
            ("质量规则", "设置需要人工复核的项目和明显错误的拦截阈值"),
            ("任务策略", "设置超时、自动重试次数、并发数、费用上限和存储期限"),
        ],
        [1950, 7410],
    )
    add_heading(doc, "配置发布方式", 2)
    config_publish_id = create_numbering(doc, "decimal")
    for text in [
        "修改先保存为草稿，不立即影响线上任务。",
        "用一组固定测试图验证后再发布。",
        "发布后生成新的版本号；正在运行的任务继续用旧版本。",
        "如果效果变差，可以一键回到上一版。",
    ]:
        add_list_item(doc, text, config_publish_id)
    add_callout(doc, "页面与后台的关系", "前端启动时从后台读取已发布的模型、动作组和选项。页面不再自己保存一套“可能已经过期”的配置。")

    page_break(doc)
    add_heading(doc, "11. 前后端需要对接的接口", 1)
    add_paragraph(doc, "下面列的是业务动作，不强制具体 URL 名称。现有项目如果已经有统一接口规范，可以按规范改名。")
    add_table(
        doc,
        ["业务动作", "接口要完成的事"],
        [
            ("上传图片", "保存文件，返回图片编号、地址、宽高和文件指纹"),
            ("新建/修改草稿", "保存图片分组、SKU、模型、动作、画幅和分辨率"),
            ("提交前检查", "检查必填项、模型能力、参考图数量和预计调用次数"),
            ("开始生成", "锁定配置版本，建立每张图的独立调用并进入队列"),
            ("查看任务", "返回业务状态、每张图进度、结果和可理解的错误信息"),
            ("重试单张", "只为指定图片建立新调用，不覆盖旧结果"),
            ("选择图片", "记录用户选择，任务进入待归档或已选状态"),
            ("归档", "把选中图片设为该 SKU 的当前正式图，并保留历史"),
            ("读取配置", "返回已发布的模型、动作组、分辨率和页面选项"),
            ("模型回调", "接收模型进度和结果；验证来源，防止重复处理"),
        ],
        [2300, 7060],
        font_size=8.9,
    )
    add_heading(doc, "统一返回给前端的错误信息", 2)
    for text in [
        "告诉用户发生了什么，例如“Logo 参考图无法读取”，不要只显示 500。",
        "告诉用户下一步能做什么，例如重新上传、减少参考图或稍后重试。",
        "技术错误详情只写日志，不直接把接口密钥、内部地址或完整请求暴露在页面。",
    ]:
        add_list_item(doc, text, bullet_id)

    page_break(doc)
    add_heading(doc, "12. 推荐的开发顺序", 1)
    add_paragraph(doc, "以下顺序按依赖关系安排，不代表固定工期。每一步完成后都能单独验收，避免最后一起联调才发现基础数据没有存好。")
    add_table(
        doc,
        ["步骤", "先做什么", "这一阶段怎么验收"],
        [
            ("1", "账号、图片存储、任务和 SKU 基础数据", "刷新和换浏览器后仍能看到同一任务与图片"),
            ("2", "模型适配、单张调用、状态查询、回调和日志", "能完整追踪一次成功和一次失败调用"),
            ("3", "参考图排序、服装事实和提示词模块", "同样输入重复提交时，请求内容顺序稳定"),
            ("4", "动作组、第一张锚点和后续顺序生成", "单张失败可独立重试，不影响已通过图片"),
            ("5", "人工检查、退回原因、选图和归档", "同一 SKU 只有一张当前正式图，历史可查"),
            ("6", "管理员配置、版本发布和回滚", "改配置不改代码；旧任务不受新配置影响"),
            ("7", "费用、监控、权限和隐私收尾", "异常调用能报警，敏感信息不进入日志"),
        ],
        [850, 3770, 4740],
        font_size=8.9,
    )
    add_heading(doc, "第一期必须完成", 2)
    for text in [
        "正式数据不再只依赖浏览器保存。",
        "只有点击开始才调用模型，并能防止重复提交。",
        "一张图一次调用，单张可重试。",
        "模特、动作、衣服、细节、Logo、材质按固定顺序送入模型。",
        "模型与提示词版本随任务保存。",
        "有待选图、选图和归档流程。",
        "人脸、服装结构、Logo、颜色、身体比例和输出尺寸有验收记录。",
    ]:
        add_list_item(doc, text, bullet_id)

    page_break(doc)
    add_heading(doc, "13. 上线前的验收清单", 1)
    add_table(
        doc,
        ["检查项", "通过标准"],
        [
            ("草稿", "只改选择不会调用模型；离开页面后草稿仍在"),
            ("重复提交", "连点开始、刷新或网络重发不会创建重复正式任务"),
            ("参考图", "后台记录的角色、顺序和实际请求一致"),
            ("人物", "动作变化后仍是同一个人，脸、眼睛、肤色和头发接近参考图"),
            ("服装", "结构、口袋、拉链、帽子、绗线、Logo、颜色和材质通过人工检查"),
            ("穿搭", "直筒裤和未要求修改的搭配保持不变"),
            ("任务", "成功、失败、取消、超时和单张重试都有清楚状态"),
            ("4K", "请求和实际尺寸都达到要求，页面才显示为 4K"),
            ("归档", "同一任务和 SKU 只有一张当前正式图，替换有历史"),
            ("配置", "草稿、测试、发布、回滚可用，运行中任务不漂移"),
            ("安全", "接口密钥不进前端；日志不保存敏感原图和完整密钥"),
        ],
        [1900, 7460],
        font_size=8.9,
    )
    add_callout(doc, "最终判断", "构建通过、接口返回成功都不算最终完成。至少要用真实衣服和真实模特跑一组完整流程，并逐张看图确认。")

    page_break(doc)
    add_heading(doc, "14. 开发开工前需要确认的事情", 1)
    add_paragraph(doc, "下面几项由开发根据现有系统给出方案。产品不需要先懂所有技术细节，但需要确认最终选择会被记录在项目文档里。")
    add_table(
        doc,
        ["要确认什么", "建议方向"],
        [
            ("数据库", "沿用现有生产数据库；保证任务、调用、结果、配置版本和操作记录可查询"),
            ("图片存储", "使用对象存储和临时访问地址，不长期依赖第三方返回链接"),
            ("后台队列", "图片生成走异步队列，页面不等待一个长连接完成"),
            ("账号权限", "沿用平台账号体系；管理员、制作人员和只读人员分开"),
            ("模型密钥", "只放在服务端环境变量或密钥服务中，前端不可见"),
            ("回调地址", "使用可验证来源的 HTTPS 地址，重复回调不能重复写结果"),
            ("费用阈值", "按账号、任务和每日总量设置上限，异常时暂停而不是继续扣费"),
        ],
        [2100, 7260],
    )
    add_heading(doc, "开发拿到本文后，应该能回答", 2)
    for text in [
        "页面上的一次操作会写入哪条后台记录？",
        "一张结果图能不能追到使用了哪些参考图、哪版提示词和哪次模型调用？",
        "模型失败、回调重复、用户连点和单张重试分别怎么处理？",
        "人脸或衣服细节不对时，用户怎么退回，后台怎么统计原因？",
        "模型升级或下线时，能不能不改前端代码就完成切换？",
    ]:
        add_list_item(doc, text, bullet_id)

    page_break(doc)
    add_heading(doc, "附录：几个容易混淆的词", 1)
    add_table(
        doc,
        ["词", "在这个项目里是什么意思"],
        [
            ("任务", "用户点击开始后形成的一次完整制作任务，里面可以有多张图"),
            ("一次调用", "后台向某个模型提交一次请求；本项目默认一次只生成一张图"),
            ("候选图", "模型已经生成，但用户还没有确认为正式成品的图片"),
            ("配置快照", "任务提交时，把实际使用的模型和规则复制一份保存，避免后来变化"),
            ("重复保护", "同一提交重复到达后台时只处理一次，避免重复任务和重复扣费"),
            ("回调", "模型完成后主动通知我们的后台；后台仍会查询一次作为兜底"),
            ("锚点图", "动作组第一张通过的图片，用于帮助后续图片保持人物和服装连续"),
        ],
        [1900, 7460],
    )
    add_heading(doc, "保留的参考资料", 2)
    for text in [
        "Kie GPT Image 2 图生图文档：https://docs.kie.ai/market/gpt/gpt-image-2-image-to-image",
        "Kie Nano Banana 2 文档：https://docs.kie.ai/market/google/nanobanana2",
        "Kie 文档首页：https://docs.kie.ai/",
        "当前 BJ-studio 原型代码与上一版《图生图直出质量与后台实现规范》",
    ]:
        add_list_item(doc, text, bullet_id, size=9.8)
    add_callout(doc, "文档关系", "这份 v1.1 用于日常沟通和开发开工；需要核对具体字段、请求样例和更细的技术边界时，再查看 v1.0 技术规范。")

    doc.core_properties.title = "FLY / KID AI Studio 开发交接说明"
    doc.core_properties.subject = "AI 图生图后台开发交接"
    doc.core_properties.author = "FLY / KID AI Studio"
    doc.core_properties.keywords = "图生图, 后台, 开发交接, 人脸真实感, 服装一致性"
    doc.save(OUT)
    return OUT


if __name__ == "__main__":
    print(build_document())
