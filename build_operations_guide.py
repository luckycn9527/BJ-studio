from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_ALIGN_VERTICAL
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


OUT = Path(r"D:\workspace\BJ-studio\雪中飞KID_电商AI视觉内容生产中台_操作与业务流程说明.docx")

NAVY = "1F4D78"
BLUE = "2E74B5"
INK = "172B3A"
MUTED = "5B6573"
LINE = "D9E2F0"
LIGHT_BLUE = "E8EEF5"
LIGHT_GRAY = "F2F4F7"
CALLOUT = "F4F6F9"
GREEN = "2D6A4F"
AMBER = "7A5A00"
FONT = "Microsoft YaHei"
CONTENT_WIDTH_DXA = 9360


def set_run_font(run, size=None, color=None, bold=None, italic=None):
    run.font.name = FONT
    run._element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
    run._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    run._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    if size is not None:
        run.font.size = Pt(size)
    if color is not None:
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


def set_cell_border(cell, color=LINE, size="6"):
    tc_pr = cell._tc.get_or_add_tcPr()
    borders = tc_pr.first_child_found_in("w:tcBorders")
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        tc_pr.append(borders)
    for edge in ("top", "left", "bottom", "right"):
        tag = f"w:{edge}"
        element = borders.find(qn(tag))
        if element is None:
            element = OxmlElement(tag)
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), size)
        element.set(qn("w:space"), "0")
        element.set(qn("w:color"), color)


def set_cell_margins(cell, top=80, start=120, bottom=80, end=120):
    tc_pr = cell._tc.get_or_add_tcPr()
    mar = tc_pr.first_child_found_in("w:tcMar")
    if mar is None:
        mar = OxmlElement("w:tcMar")
        tc_pr.append(mar)
    for side, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = mar.find(qn(f"w:{side}"))
        if node is None:
            node = OxmlElement(f"w:{side}")
            mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_table_geometry(table, widths, indent=120):
    table.autofit = False
    tbl_pr = table._tbl.tblPr
    tbl_layout = tbl_pr.first_child_found_in("w:tblLayout")
    if tbl_layout is None:
        tbl_layout = OxmlElement("w:tblLayout")
        tbl_pr.append(tbl_layout)
    tbl_layout.set(qn("w:type"), "fixed")

    tbl_w = tbl_pr.first_child_found_in("w:tblW")
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.append(tbl_w)
    tbl_w.set(qn("w:w"), str(sum(widths)))
    tbl_w.set(qn("w:type"), "dxa")

    tbl_ind = tbl_pr.first_child_found_in("w:tblInd")
    if tbl_ind is None:
        tbl_ind = OxmlElement("w:tblInd")
        tbl_pr.append(tbl_ind)
    tbl_ind.set(qn("w:w"), str(indent))
    tbl_ind.set(qn("w:type"), "dxa")

    grid = table._tbl.tblGrid
    for child in list(grid):
        grid.remove(child)
    for width in widths:
        col = OxmlElement("w:gridCol")
        col.set(qn("w:w"), str(width))
        grid.append(col)

    for row in table.rows:
        for index, cell in enumerate(row.cells):
            tc_pr = cell._tc.get_or_add_tcPr()
            tc_w = tc_pr.find(qn("w:tcW"))
            if tc_w is None:
                tc_w = OxmlElement("w:tcW")
                tc_pr.append(tc_w)
            tc_w.set(qn("w:w"), str(widths[index]))
            tc_w.set(qn("w:type"), "dxa")
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            set_cell_margins(cell)
            set_cell_border(cell)


def set_paragraph(paragraph, before=0, after=6, line=1.25, keep_next=False):
    fmt = paragraph.paragraph_format
    fmt.space_before = Pt(before)
    fmt.space_after = Pt(after)
    fmt.line_spacing = line
    fmt.keep_with_next = keep_next


def add_text(doc, text, bold_prefix=None, before=0, after=6, color=INK):
    p = doc.add_paragraph()
    set_paragraph(p, before=before, after=after)
    if bold_prefix and text.startswith(bold_prefix):
        r = p.add_run(bold_prefix)
        set_run_font(r, size=11, color=color, bold=True)
        r = p.add_run(text[len(bold_prefix):])
        set_run_font(r, size=11, color=color)
    else:
        r = p.add_run(text)
        set_run_font(r, size=11, color=color)
    return p


def add_bullet(doc, text, level=0):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.left_indent = Inches(0.375 + 0.25 * level)
    p.paragraph_format.first_line_indent = Inches(-0.188)
    set_paragraph(p, after=4, line=1.25)
    r = p.add_run(text)
    set_run_font(r, size=10.5, color=INK)
    return p


def add_number(doc, text):
    p = doc.add_paragraph(style="List Number")
    p.paragraph_format.left_indent = Inches(0.375)
    p.paragraph_format.first_line_indent = Inches(-0.188)
    set_paragraph(p, after=4, line=1.25)
    r = p.add_run(text)
    set_run_font(r, size=10.5, color=INK)
    return p


def add_callout(doc, title, body):
    table = doc.add_table(rows=1, cols=1)
    set_table_geometry(table, [CONTENT_WIDTH_DXA])
    cell = table.cell(0, 0)
    set_cell_shading(cell, CALLOUT)
    set_cell_border(cell, color="B9C8D8", size="8")
    p = cell.paragraphs[0]
    set_paragraph(p, after=2, line=1.2)
    r = p.add_run(title)
    set_run_font(r, size=10.5, color=NAVY, bold=True)
    p = cell.add_paragraph()
    set_paragraph(p, after=0, line=1.2)
    r = p.add_run(body)
    set_run_font(r, size=10.5, color=INK)
    doc.add_paragraph().paragraph_format.space_after = Pt(3)


def add_table(doc, headers, rows, widths, header_fill=LIGHT_BLUE, font_size=9.5):
    table = doc.add_table(rows=1, cols=len(headers))
    set_table_geometry(table, widths)
    header_cells = table.rows[0].cells
    for index, text in enumerate(headers):
        set_cell_shading(header_cells[index], header_fill)
        p = header_cells[index].paragraphs[0]
        set_paragraph(p, after=0, line=1.12)
        r = p.add_run(text)
        set_run_font(r, size=font_size, color=NAVY, bold=True)
    for row in rows:
        cells = table.add_row().cells
        for index, text in enumerate(row):
            p = cells[index].paragraphs[0]
            set_paragraph(p, after=0, line=1.16)
            r = p.add_run(str(text))
            set_run_font(r, size=font_size, color=INK)
    doc.add_paragraph().paragraph_format.space_after = Pt(4)
    return table


def add_heading(doc, text, level=1):
    p = doc.add_paragraph(style=f"Heading {level}")
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    return p


def add_page_field(paragraph):
    run = paragraph.add_run()
    fld_char1 = OxmlElement("w:fldChar")
    fld_char1.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = " PAGE "
    fld_char2 = OxmlElement("w:fldChar")
    fld_char2.set(qn("w:fldCharType"), "end")
    run._r.append(fld_char1)
    run._r.append(instr)
    run._r.append(fld_char2)
    set_run_font(run, size=8.5, color=MUTED)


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
    normal.font.name = FONT
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
    normal.font.size = Pt(11)
    normal.font.color.rgb = RGBColor.from_string(INK)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.25

    h1 = doc.styles["Heading 1"]
    h1.font.name = FONT
    h1._element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
    h1.font.size = Pt(16)
    h1.font.bold = True
    h1.font.color.rgb = RGBColor.from_string(BLUE)
    h1.paragraph_format.space_before = Pt(18)
    h1.paragraph_format.space_after = Pt(10)

    h2 = doc.styles["Heading 2"]
    h2.font.name = FONT
    h2._element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
    h2.font.size = Pt(13)
    h2.font.bold = True
    h2.font.color.rgb = RGBColor.from_string(BLUE)
    h2.paragraph_format.space_before = Pt(14)
    h2.paragraph_format.space_after = Pt(7)

    h3 = doc.styles["Heading 3"]
    h3.font.name = FONT
    h3._element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
    h3.font.size = Pt(12)
    h3.font.bold = True
    h3.font.color.rgb = RGBColor.from_string(NAVY)
    h3.paragraph_format.space_before = Pt(10)
    h3.paragraph_format.space_after = Pt(5)

    header = section.header
    p = header.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    set_paragraph(p, after=0, line=1.0)
    r = p.add_run("雪中飞 KID 电商 AI 视觉内容生产中台")
    set_run_font(r, size=8.5, color=MUTED, bold=True)
    r = p.add_run("  |  操作与业务流程说明")
    set_run_font(r, size=8.5, color=MUTED)

    footer = section.footer
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_paragraph(p, after=0, line=1.0)
    r = p.add_run("内部操作参考  |  第 ")
    set_run_font(r, size=8.5, color=MUTED)
    add_page_field(p)
    r = p.add_run(" 页")
    set_run_font(r, size=8.5, color=MUTED)


def build_document():
    doc = Document()
    configure_document(doc)

    p = doc.add_paragraph()
    set_paragraph(p, before=0, after=4, line=1.0, keep_next=True)
    r = p.add_run("内部操作手册")
    set_run_font(r, size=10, color=BLUE, bold=True)

    p = doc.add_paragraph()
    set_paragraph(p, before=0, after=6, line=1.08, keep_next=True)
    r = p.add_run("雪中飞 KID 电商 AI 视觉内容生产中台")
    set_run_font(r, size=24, color=INK, bold=True)

    p = doc.add_paragraph()
    set_paragraph(p, before=0, after=18, line=1.15)
    r = p.add_run("当前操作与业务流程说明")
    set_run_font(r, size=14, color=MUTED)

    add_table(doc, ["文档项", "说明"], [
        ["适用范围", "当前静态高仿真原型的生产、交付、资产与后台治理操作"],
        ["流程版本", "简化流程：无人工审核、无发布授权"],
        ["当前日期", "2026 年 7 月 20 日"],
        ["首期渠道", "天猫旗舰店、京东自营、拼多多旗舰店、唯品会、淘宝店铺"],
    ], [2700, 6660], header_fill=LIGHT_GRAY, font_size=10)

    add_callout(
        doc,
        "当前运行原则",
        "生产任务以“单色 SKU × 生产模板”为最小单位。系统完成生成后直接按所选渠道创建交付包；运营人员确认下载或交付后，任务和资产自动进入归档状态。当前流程不设置人工审核或发布授权节点。",
    )

    add_heading(doc, "1. 全局业务流程", 1)
    add_text(doc, "当前原型围绕商品视觉内容的快速生产和标准化渠道交付设计，核心链路如下：")
    add_table(doc, ["阶段", "系统动作", "操作者关注点", "输出"], [
        ["1. 后台准备", "维护商品、渠道、模板、工作流与可用视觉资产", "模板是否启用，图片类型和资产绑定是否完整", "可用生产配置"],
        ["2. 创建任务", "绑定商品源图，选择图片类型、模板、渠道与输出规格", "商品源图有效，模板与图片类型匹配", "生成任务与字段快照"],
        ["3. AI 生成", "按模板、模型和视觉资产生成图片，并完成渠道规格适配", "关注生成进度和异常任务", "候选图片与渠道规格结果"],
        ["4. 生成交付包", "为每个目标渠道创建独立成品、命名和交付记录", "确认待交付渠道包完整", "渠道交付包"],
        ["5. 交付归档", "下载或标记交付；所有渠道完成后自动归档", "确认每个渠道的交付状态", "已交付资产和已完成任务"],
    ], [1200, 3000, 2700, 2460])

    add_heading(doc, "2. 角色与职责", 1)
    add_table(doc, ["角色", "主要操作", "系统边界"], [
        ["运营", "绑定源图、创建任务、查看生成进度、下载或标记渠道交付包", "不直接编辑模板提示词、资产白名单或渠道规则"],
        ["模板管理员", "维护模板、图片类型绑定、提示词、禁止项、模特/姿势/场景白名单", "模板启用后才会显示在生产端"],
        ["系统管理员", "维护渠道规格、工作流、商品数据、模型服务、成员和存储配置", "负责生产配置的可用性与异常处理策略"],
        ["系统", "执行生成、生成渠道交付包、状态同步与归档", "不执行人工审核或发布授权"],
    ], [1650, 4200, 3510])

    add_heading(doc, "3. 后台配置流程", 1)
    add_heading(doc, "3.1 商品与源图准备", 2)
    add_bullet(doc, "首期商品数据由管理员维护或上传，商品至少需要 SKU、颜色、品类、季节和主商品图。")
    add_bullet(doc, "生产任务必须绑定当前 SKU 的商品源图，未绑定源图时系统阻止创建任务。")
    add_bullet(doc, "源图、数字模特、姿势和场景在任务提交时形成快照，保证后续资产可追溯。")

    add_heading(doc, "3.2 模板与图片类型绑定", 2)
    add_text(doc, "模板是生产规则的核心载体。运营端先选择图片类型，系统只显示后台已启用且绑定该类型的模板。若某一类型没有可用模板，前台会提示“后台未配置此图片类型的已启用模板”，并阻止提交。")
    add_table(doc, ["后台模板字段", "用途", "生产端表现"], [
        ["图片类型", "绑定白底图、主图、详情图或场景图", "仅显示对应类型模板"],
        ["正向提示词 / 禁止项", "定义商品结构、构图、背景和禁止生成内容", "对运营端隐藏，提交时自动写入快照"],
        ["可用数字模特", "限制模板可使用的模特资产", "未绑定则不显示模特选择"],
        ["可用姿势资产", "限制模板可使用的姿势", "只显示后台白名单中的姿势"],
        ["可用场景资产", "限制模板可使用的场景", "只显示后台白名单中的场景"],
    ], [2600, 3600, 3160])

    add_heading(doc, "3.3 工作流、渠道与模型", 2)
    add_bullet(doc, "工作流采用全自动节点：源图质检 -> AI 生成 -> 生成渠道交付包 -> 自动归档。")
    add_bullet(doc, "渠道配置维护画布比例、最低尺寸、安全区、文件大小、命名和内容限制。首期渠道为天猫、京东、拼多多、唯品会和淘宝。")
    add_bullet(doc, "模型配置维护图像生成服务、默认模型、超时和异常重试策略。当前原型使用 Doubao Seedream 5.0 Lite 作为默认生成模型。")

    add_heading(doc, "4. 运营端创建任务操作", 1)
    add_text(doc, "入口：工作台“新建任务”或任务中心“新建任务”。创建时不需要填写提示词、审核策略或发布授权信息，这些治理字段均由后台配置决定。")
    add_table(doc, ["步骤", "操作", "系统校验 / 结果"], [
        ["1", "选择商品 / SKU", "自动带出 SKU、品类、季节和商品信息"],
        ["2", "绑定商品源图", "必须绑定；商品切换后需重新绑定当前 SKU 的源图"],
        ["3", "选择图片类型", "只可选择后台支持的白底图、主图变体、详情图模块或活动场景图"],
        ["4", "选择生产模板", "模板列表会按图片类型过滤；未配置模板时不可提交"],
        ["5", "勾选投放渠道", "同一任务可选择多个渠道；系统后续生成独立渠道交付包"],
        ["6", "配置输出规格", "选择比例、像素尺寸、候选数量、文件格式和优先级"],
        ["7", "选择视觉资产", "只展示当前模板后台绑定的数字模特、姿势和场景；未绑定的资产项不显示"],
        ["8", "选择模型与工作流并提交", "系统锁定字段快照，任务进入“生成中”"],
    ], [600, 3600, 5160])

    add_callout(
        doc,
        "任务边界说明",
        "一个任务对应一个单色 SKU 与一个生产模板。任务内可选择多个渠道，但不会为每个渠道创建重复生成任务；系统会在生成完成后派生不同渠道规格的交付包。",
    )

    add_heading(doc, "5. 任务状态与操作", 1)
    add_table(doc, ["状态", "含义", "可执行操作", "下一状态"], [
        ["生成中", "AI 正在生成图片或进行渠道规格适配", "查看详情、暂停 / 继续、复制任务、完成生成并创建交付包", "待交付 / 异常"],
        ["待交付", "图片生成完成，至少一个渠道交付包已创建", "查看成品资产、下载成品、标记渠道已交付", "已完成"],
        ["已完成", "该任务的所有渠道交付均已确认，成品已归档", "查看成品、复用配置创建同款任务", "归档保留"],
        ["异常", "生成、渠道规格适配或模型调用发生错误", "查看异常原因、重新生成、复制任务", "生成中"],
    ], [1200, 3300, 3300, 1560])

    add_heading(doc, "6. 交付与成品资产操作", 1)
    add_text(doc, "生成完成后，系统按已选渠道创建独立成品资产。资产页是交付和追溯入口，不依赖人工审核结果。")
    add_number(doc, "进入“成品资产”，通过渠道、交付状态、类型、搜索词或任务编号定位渠道交付包。")
    add_number(doc, "打开资产详情，查看商品源图、任务批次、渠道交付包、图片规格、生成时间、交付状态和生成模型。")
    add_number(doc, "使用“下载成品”或“标记已交付”确认该渠道完成交付。下载在原型中会同步记录交付状态。")
    add_number(doc, "当同一任务的全部渠道包均为“已交付”后，任务自动变为“已完成”，资产完成归档。")
    add_table(doc, ["资产字段", "说明"], [
        ["任务号 / 批次号", "关联生产任务和同批次生成记录"],
        ["渠道交付包", "对应天猫、京东、拼多多、唯品会或淘宝的独立交付成品"],
        ["字段快照", "记录商品、模板、渠道、视觉资产、规格、模型和工作流"],
        ["交付状态", "待交付、已交付；用于驱动任务的自动归档"],
        ["归档状态", "待交付或已归档，保留历史追溯关系"],
    ], [2600, 6760])

    add_heading(doc, "7. 常见业务规则", 1)
    add_table(doc, ["规则", "当前处理方式"], [
        ["缺少商品源图", "阻止创建任务，要求为当前 SKU 绑定源图"],
        ["图片类型没有启用模板", "前台显示后台未配置提示，并阻止提交"],
        ["资产未被模板绑定", "不在生产端展示，也不能被任务提交使用"],
        ["多渠道交付", "同一任务在生成完成后按渠道创建独立交付包"],
        ["单渠道已交付", "该渠道资产更新为已交付；任务仍保持待交付"],
        ["全部渠道已交付", "任务自动完成并归档"],
        ["生成异常", "任务进入异常状态，可通过重新生成恢复到生成队列"],
        ["模板、渠道或工作流改动", "只影响新建任务；历史任务仍保留创建时字段快照"],
    ], [2600, 6760])

    add_heading(doc, "8. 当前原型边界", 1)
    add_bullet(doc, "当前为静态高仿真原型，数据通过浏览器本地演示存储保持；任务状态、资产、模板和后台配置可在前端模拟联动。")
    add_bullet(doc, "AI 图像推理、对象存储、商品 ERP/PIM 同步、渠道 API 推送和真实下载文件仍需后端服务接入。")
    add_bullet(doc, "“下载”“导出”“标记已交付”属于原型交付动作，真实环境需要接入文件生成、对象存储、渠道回执和失败重试。")
    add_bullet(doc, "模板提示词与视觉资产白名单已经在后台治理模型中预留；真实生产环境应增加模板版本、配置审批、操作审计和权限控制。")

    add_heading(doc, "9. 操作检查清单", 1)
    add_table(doc, ["检查阶段", "完成标准"], [
        ["后台准备", "商品数据可用；目标图片类型有已启用模板；模板已绑定所需视觉资产；渠道规格已启用"],
        ["创建任务", "源图已绑定；模板与图片类型匹配；渠道已勾选；输出规格符合交付目标"],
        ["生成完成", "任务进入待交付；每个目标渠道均生成对应交付包"],
        ["交付确认", "每个渠道包已下载或标记已交付"],
        ["归档完成", "任务为已完成；成品资产可按 SKU、任务或批次追溯"],
    ], [2500, 6860])

    doc.core_properties.title = "雪中飞KID电商AI视觉内容生产中台 操作与业务流程说明"
    doc.core_properties.subject = "当前原型操作与业务流程"
    doc.core_properties.author = "Codex"
    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUT)


if __name__ == "__main__":
    build_document()
