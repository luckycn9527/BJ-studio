from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt
from PIL import Image, ImageDraw, ImageFont

from build_prd import (
    BLUE,
    BLUE_GRAY,
    DARK_BLUE,
    GOLD,
    GREEN,
    INK,
    LIGHT_GRAY,
    MUTED,
    PALE_GOLD,
    PALE_GREEN,
    PALE_RED,
    RED,
    add_callout,
    add_heading,
    add_list_item,
    add_page_field,
    add_paragraph,
    add_table,
    configure_document,
    create_numbering,
    set_run_font,
)


ROOT = Path(__file__).resolve().parent
OUT = ROOT / "FLY_KID_AI_Studio_Internal_Brand_Platform_PRD_v1.0.docx"
DIAGRAM = ROOT / "platform_closed_loop.png"


def page_break(doc):
    paragraph = doc.add_paragraph()
    paragraph.add_run().add_break(WD_BREAK.PAGE)


def keep_with_next(paragraph):
    paragraph.paragraph_format.keep_with_next = True
    return paragraph


def set_header_footer(doc):
    section = doc.sections[0]
    header = section.header
    paragraph = header.paragraphs[0]
    paragraph.clear()
    paragraph.paragraph_format.space_after = Pt(0)
    paragraph.paragraph_format.tab_stops.add_tab_stop(Inches(6.5), WD_TAB_ALIGNMENT.RIGHT)
    run = paragraph.add_run("FLY / KID AI STUDIO  ·  内部品牌平台产品需求文档")
    set_run_font(run, size=8.5, color=MUTED, bold=True)
    run = paragraph.add_run("\tPRD v1.0")
    set_run_font(run, size=8.5, color=MUTED)

    footer = section.footer
    fp = footer.paragraphs[0]
    fp.clear()
    add_page_field(fp)


def add_kicker(doc, text):
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(4)
    run = paragraph.add_run(text)
    set_run_font(run, size=10.5, color=GREEN, bold=True)
    return paragraph


def add_caption(doc, text):
    paragraph = doc.add_paragraph()
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paragraph.paragraph_format.space_before = Pt(3)
    paragraph.paragraph_format.space_after = Pt(10)
    run = paragraph.add_run(text)
    set_run_font(run, size=9, color=MUTED, italic=True)
    return paragraph


def add_source(doc, title, url):
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(5)
    paragraph.paragraph_format.left_indent = Inches(0.18)
    run = paragraph.add_run(f"{title}：")
    set_run_font(run, size=9.5, color=INK, bold=True)
    run = paragraph.add_run(url)
    set_run_font(run, size=9.5, color=BLUE)


def build_closed_loop_diagram(path):
    width, height = 1600, 780
    image = Image.new("RGB", (width, height), "#FFFFFF")
    draw = ImageDraw.Draw(image)
    font_path = Path("C:/Windows/Fonts/msyh.ttc")
    bold_path = Path("C:/Windows/Fonts/msyhbd.ttc")
    regular = ImageFont.truetype(str(font_path), 25)
    small = ImageFont.truetype(str(font_path), 19)
    bold = ImageFont.truetype(str(bold_path if bold_path.exists() else font_path), 28)
    title = ImageFont.truetype(str(bold_path if bold_path.exists() else font_path), 36)

    draw.text((70, 35), "内部品牌内容与经营增长闭环", fill="#17202A", font=title)
    draw.text(
        (70, 88),
        "统一商品主数据贯穿趋势判断、内容生产、渠道投放与效果回流",
        fill="#5F6B76",
        font=regular,
    )

    nodes = [
        ("趋势与市场信号", "关键词 / 类目 / 颜色 / 价格带", 130, 220, "#E8EEF5", "#2E74B5"),
        ("商品与 SKU 中心", "SPU / SKU / 店铺商品映射", 610, 160, "#EDF6E8", "#5B7F36"),
        ("AI 图片生产", "白底 / 上身 / 场景 / 详情", 1090, 220, "#F2F4F7", "#5F6B76"),
        ("短视频生产", "拆解 / 改写 / 分镜 / 衍生", 1090, 500, "#FFF8E6", "#7A5A00"),
        ("渠道投放与交付", "电商渠道 / 内容平台", 610, 560, "#F2F4F7", "#5F6B76"),
        ("经营数据分析", "流量 / 成交 / 广告 / 退款", 130, 500, "#FDEEEE", "#9B1C1C"),
    ]
    box_w, box_h = 350, 145
    centers = []
    for label, detail, x, y, fill, outline in nodes:
        draw.rounded_rectangle(
            (x, y, x + box_w, y + box_h),
            radius=22,
            fill=fill,
            outline=outline,
            width=4,
        )
        bbox = draw.textbbox((0, 0), label, font=bold)
        tx = x + box_w / 2 - (bbox[2] - bbox[0]) / 2
        draw.text((tx, y + 30), label, fill="#17202A", font=bold)
        bbox = draw.textbbox((0, 0), detail, font=small)
        tx = x + box_w / 2 - (bbox[2] - bbox[0]) / 2
        draw.text((tx, y + 90), detail, fill="#5F6B76", font=small)
        centers.append((x + box_w / 2, y + box_h / 2))

    arrows = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 0)]
    for start, end in arrows:
        x1, y1 = centers[start]
        x2, y2 = centers[end]
        vx, vy = x2 - x1, y2 - y1
        length = max((vx * vx + vy * vy) ** 0.5, 1)
        ux, uy = vx / length, vy / length
        sx, sy = x1 + ux * 185, y1 + uy * 82
        ex, ey = x2 - ux * 185, y2 - uy * 82
        draw.line((sx, sy, ex, ey), fill="#5B7F36", width=5)
        px, py = -uy, ux
        draw.polygon(
            [
                (ex, ey),
                (ex - ux * 18 + px * 10, ey - uy * 18 + py * 10),
                (ex - ux * 18 - px * 10, ey - uy * 18 - py * 10),
            ],
            fill="#5B7F36",
        )

    image.save(path, quality=95)


def add_requirement_table(doc, prefix, rows):
    formatted = []
    for index, (priority, requirement, acceptance) in enumerate(rows, start=1):
        formatted.append((f"{prefix}-{index:03d}", priority, requirement, acceptance))
    return add_table(
        doc,
        ["需求 ID", "优先级", "需求说明", "验收口径"],
        formatted,
        [1300, 900, 3750, 3410],
        font_size=8.55,
    )


def build_document():
    build_closed_loop_diagram(DIAGRAM)
    doc = Document()
    configure_document(doc)
    set_header_footer(doc)
    bullet_id = create_numbering(doc, "bullet")
    decimal_id = create_numbering(doc, "decimal")

    # Cover: memo_masthead pattern, standard_business_brief preset.
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(38)
    paragraph.paragraph_format.space_after = Pt(4)
    run = paragraph.add_run("PRODUCT REQUIREMENTS DOCUMENT")
    set_run_font(run, size=10.5, color=GREEN, bold=True)

    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(6)
    run = paragraph.add_run("FLY / KID AI Studio")
    set_run_font(run, size=26, color=INK, bold=True)

    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_after = Pt(20)
    run = paragraph.add_run("内部品牌电商内容与经营增长平台 PRD")
    set_run_font(run, size=15, color=MUTED)

    meta_rows = [
        ("文档版本", "v1.0 · 内部立项与产品评审稿"),
        ("文档日期", "2026-07-21"),
        ("产品形态", "企业内部单租户桌面端 Web 平台"),
        ("业务范围", "趋势洞察、跨平台经营分析、AI 图片生产、短视频内容生产"),
        ("目标用户", "品牌、内容、视觉、电商运营、数据分析、审核及管理人员"),
        ("核心原则", "以商品为主索引，以授权数据为依据，以内容效果回流驱动优化"),
    ]
    add_table(doc, ["文档属性", "说明"], meta_rows, [1800, 7560], font_size=9.8)
    add_callout(
        doc,
        "产品定位",
        "以企业商品和 SKU 为中心，将服装趋势信号、授权店铺经营数据、AI 图片生产、短视频结构拆解与合规衍生、渠道交付和效果回流整合为一套内部品牌增长平台。",
    )
    add_paragraph(
        doc,
        "本 PRD 在现有 AI 视觉生产原型和 PRD v0.9 基础上扩展，作为内部立项、产品评审、交互设计、研发拆解、数据治理和上线验收的统一基线。",
        after=0,
        color=MUTED,
    )

    page_break(doc)
    add_heading(doc, "阅读导航", 1)
    navigation_rows = [
        ("1-3", "背景、目标、范围与角色", "明确为什么建设、谁使用、做什么与不做什么"),
        ("4-6", "产品架构、业务对象与统一流程", "建立商品、内容、渠道和经营数据的公共语言"),
        ("7-10", "四大业务模块", "视觉生产、趋势雷达、经营分析、短视频生产"),
        ("11-14", "数据、治理、状态机与合规", "确保数据可信、操作可控、内容可追溯"),
        ("15-18", "非功能、验收、路线与风险", "支持研发估算、测试验收和上线决策"),
    ]
    add_table(doc, ["章节", "主题", "阅读目的"], navigation_rows, [1200, 3000, 5160], font_size=9.5)
    add_heading(doc, "版本记录", 2)
    version_rows = [
        ("v0.9", "2026-07-21", "聚焦桌面端 AI 视觉生产、渠道交付与资产治理"),
        ("v1.0", "2026-07-21", "升级为内部品牌平台，新增趋势、经营分析、短视频及统一数据底座"),
    ]
    add_table(doc, ["版本", "日期", "主要变化"], version_rows, [1300, 1800, 6260], font_size=9.6)
    add_callout(
        doc,
        "本版决策",
        "系统定位为企业内部品牌平台，不按 SaaS 多租户或外部付费产品设计；MVP 以桌面端、单企业、多品牌/多店铺、人工确认后交付为边界。",
        fill=BLUE_GRAY,
        accent=DARK_BLUE,
    )

    page_break(doc)
    add_heading(doc, "1. 背景与问题定义", 1)
    add_heading(doc, "1.1 业务背景", 2)
    add_paragraph(
        doc,
        "服装电商的趋势判断、商品企划、视觉制作、短视频生产和经营复盘通常分散在不同团队与工具中。商品编码、素材版本、渠道数据和内容效果缺少统一关联，导致趋势无法快速转化为内容任务，内容表现也无法反向指导下一轮生产。",
    )
    add_heading(doc, "1.2 当前主要痛点", 2)
    pain_points = [
        "趋势判断依赖人工浏览和零散报告，缺少可追溯的数据来源、时间窗和置信等级。",
        "同一商品在不同平台编码、口径和报表结构不一致，跨平台比较需要大量人工清洗。",
        "图片生产虽已形成原型流程，但真实模型、服务端任务、对象存储、权限和审计尚未建设。",
        "爆款视频研究停留在人工观看和模仿，缺少镜头、脚本、卖点和节奏的结构化拆解。",
        "图片、视频和销售结果之间没有统一内容资产 ID，无法判断哪类模板真正带来点击或成交。",
        "公开趋势信号、授权经营数据和估算结论容易混用，存在数据可信度与合规风险。",
    ]
    for text in pain_points:
        add_list_item(doc, text, bullet_id)
    add_heading(doc, "1.3 建设机会", 2)
    add_callout(
        doc,
        "核心机会",
        "把“看趋势、定商品、做内容、投渠道、看效果”从串行人工协作升级为以 SKU 和内容资产为主线的数据闭环。平台价值不只是提高生成速度，而是持续沉淀可复用、可验证的品牌内容方法。",
    )

    add_heading(doc, "2. 产品目标与成功定义", 1)
    add_heading(doc, "2.1 产品目标", 2)
    objectives = [
        "建立企业统一商品、店铺、渠道、素材、模板和指标底座，消除跨系统主数据割裂。",
        "将 AI 图片生产升级为可批量、可预检、可审核、可交付、可追溯的内容生产线。",
        "以公开趋势信号和授权数据形成服装趋势雷达，支持企划和内容选题。",
        "支持上传或授权连接多平台销售、流量、广告和退款数据，统一指标口径并进行横向比较。",
        "将爆款视频转化为结构模板和品牌化脚本，支持使用自有或已授权素材进行批量衍生。",
        "把内容版本与渠道表现关联，为下一轮模板、卖点和投放选择提供依据。",
    ]
    for text in objectives:
        add_list_item(doc, text, bullet_id)

    add_heading(doc, "2.2 成功指标", 2)
    metric_rows = [
        ("内容效率", "任务配置时长、首稿完成时长、人工修改轮次、批量任务闭环率", "上线前建立 4 周基线，按内容类型分层设目标"),
        ("内容质量", "候选选中率、重生成率、渠道退回率、商品真实性质检通过率", "以真实生产样本按周统计"),
        ("数据可信", "数据新鲜度、导入成功率、SKU 映射覆盖率、汇总可复算率", "核心指标必须显示来源、口径和更新时间"),
        ("趋势转化", "趋势卡被收藏、采纳并创建商品/内容任务的比例", "区分浏览、采纳和实际任务创建"),
        ("资产复用", "模板、图片、视频片段和脚本结构的复用率", "按 asset_id 与 template_version 统计"),
        ("经营效果", "内容版本对应的点击、完播、转化及成交变化", "按渠道建立基线，不在上线前承诺固定增长百分比"),
        ("治理合规", "关键操作审计覆盖率、未授权访问拦截、版权字段完备率", "严重权限越权和违规自动发布目标为 0"),
    ]
    add_table(doc, ["维度", "指标", "口径原则"], metric_rows, [1500, 4400, 3460], font_size=8.8)

    page_break(doc)
    add_heading(doc, "3. 用户、角色与权限", 1)
    add_heading(doc, "3.1 目标用户", 2)
    add_paragraph(
        doc,
        "平台服务企业内部品牌、商品、视觉、内容、电商运营、数据分析、审核和管理团队。用户通过统一企业账号进入系统，权限同时受角色、品牌、店铺和数据域限制。",
    )
    role_rows = [
        ("平台管理员", "系统配置与安全兜底", "用户、角色、渠道连接器、模型、存储、审计和全部品牌"),
        ("品牌管理员", "维护品牌规则和商品主数据", "指定品牌的 SKU、素材、模板、人物、场景和品牌规范"),
        ("内容策划", "趋势研究与内容策划", "趋势订阅、趋势卡、Brief、脚本和模板草稿"),
        ("AI 生产运营", "创建和执行图片/视频任务", "生成、暂停、重试、候选选择、导出和资产归档"),
        ("质检与合规审核", "审核商品真实性与内容权属", "候选审核、驳回、合规备注、发布前放行"),
        ("渠道运营", "店铺数据与渠道交付", "店铺授权、报表导入、渠道包、发布/导出回执"),
        ("数据分析师", "经营分析与指标治理", "指标口径、SKU 映射、看板、导出和数据质量处理"),
        ("业务负责人", "查看经营全局并审批高风险动作", "全局只读、高成本任务审批、大批量发布审批"),
        ("审计查看员", "独立检查操作和授权记录", "审计日志、授权凭证、数据导出记录，只读"),
    ]
    add_table(doc, ["角色", "主要职责", "关键权限"], role_rows, [1700, 2750, 4910], font_size=8.65)
    add_heading(doc, "3.2 权限原则", 2)
    permission_principles = [
        "前端隐藏不等于授权，所有写操作、下载、导出、凭证和高风险查询必须由服务端校验。",
        "默认按最小权限授权，数据范围可限定到品牌、店铺、部门或指定项目。",
        "店铺 Token、模型密钥和对象存储密钥不得下发前端或写入普通日志。",
        "大批量生成、外部发布、授权变更和敏感数据导出支持二次确认或审批。",
        "用户离职、角色变更或店铺解绑后，访问权限和连接器凭证立即失效。",
    ]
    for text in permission_principles:
        add_list_item(doc, text, bullet_id)

    add_heading(doc, "4. 产品范围与边界", 1)
    scope_rows = [
        ("MVP 包含", "统一商品/SKU、图片生产服务化、趋势数据导入与分析、跨平台经营报表导入、视频拆解与脚本/分镜、资产库、RBAC、审计与治理后台"),
        ("首批电商渠道", "天猫/淘宝、京东、拼多多、唯品会；抖店作为经营数据与短视频内容协同渠道纳入"),
        ("首批内容平台", "抖音、快手；MVP 以分析和导出为主，发布能力按官方权限分阶段接入"),
        ("数据接入", "官方 API 授权优先；商家后台 Excel/CSV 报表导入兜底；公开网页仅用于低敏趋势信号"),
        ("终端范围", "桌面端 Web，最低建议宽度 1280px；移动端不在 MVP 范围"),
        ("MVP 不包含", "对外 SaaS、公开竞品精确销量、绕过平台登录/验证码的抓取、去水印搬运、无人审核自动发布、真实支付计费"),
        ("后续能力", "更多官方连接器、自动发布与回执、内容 A/B、预测与推荐、成本中心、企业 SSO"),
    ]
    add_table(doc, ["范围类型", "说明"], scope_rows, [1800, 7560], font_size=9.25)
    add_callout(
        doc,
        "数据边界",
        "平台不得把公开热度、互动量或指数解释为准确 GMV；竞品数据统一表述为公开信号、指数或估算区间，并展示来源、时间窗、样本量和置信等级。",
        fill=PALE_GOLD,
        accent=GOLD,
    )

    page_break(doc)
    add_heading(doc, "5. 产品架构与信息架构", 1)
    add_heading(doc, "5.1 业务闭环", 2)
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_after = Pt(4)
    run = paragraph.add_run()
    run.add_picture(str(DIAGRAM), width=Inches(6.5))
    try:
        doc_pr = run._r.xpath(".//wp:docPr")[0]
        doc_pr.set(
            "descr",
            "内部品牌内容与经营增长闭环：趋势与市场信号、商品与SKU中心、AI图片生产、短视频生产、渠道投放与交付、经营数据分析循环反馈",
        )
        doc_pr.set("title", "内部品牌内容与经营增长闭环")
    except (IndexError, AttributeError):
        pass
    add_caption(doc, "图 1  内部品牌内容与经营增长闭环")
    add_heading(doc, "5.2 一级导航", 2)
    nav_rows = [
        ("工作台", "待办、异常、近期趋势、经营摘要、任务进度和快捷入口"),
        ("趋势雷达", "趋势订阅、趋势卡、关键词/类目分析、周报和企划 Brief"),
        ("经营分析", "跨平台总览、商品对比、流量转化、广告、退款和异常预警"),
        ("内容生产", "AI 图片、短视频、任务队列、候选审核和渠道交付"),
        ("商品与资产", "SPU/SKU、平台映射、源素材、模板、成品和授权凭证"),
        ("报告中心", "趋势周报、经营日报/周报、内容效果复盘和导出记录"),
        ("治理后台", "成员、权限、品牌、店铺、渠道、模型、指标、数据源、日志与监控"),
    ]
    add_table(doc, ["导航", "主要内容"], nav_rows, [1800, 7560], font_size=9.45)

    add_heading(doc, "6. 统一业务对象与数据关系", 1)
    object_rows = [
        ("企业/品牌", "组织、品牌、部门、数据域", "权限隔离与品牌规则归属"),
        ("店铺/渠道", "平台、店铺 ID、授权状态、时区、币种", "经营数据和交付目标"),
        ("SPU/SKU", "企业编码、品类、颜色、尺码、季节、价格带", "全平台统一商品主索引"),
        ("平台商品映射", "platform、shop、item_id、sku_id、映射状态/置信度", "跨平台商品归一"),
        ("趋势信号", "来源、关键词、标签、观察时间、样本量、置信等级", "企划与内容选题依据"),
        ("经营指标快照", "店铺、SKU、日期、指标、值、币种、质量状态", "跨平台经营分析"),
        ("内容资产", "asset_id、类型、文件、哈希、权属、授权、版本", "图片与视频统一资产治理"),
        ("模板与 Brief", "类型、适用渠道、字段、模型、提示词、禁止项、版本", "可复用生产方法"),
        ("生产任务", "task_id、商品、素材、模板、参数快照、状态、成本", "异步生产与追溯"),
        ("发布/交付记录", "内容版本、渠道、时间、状态、回执", "连接内容与渠道效果"),
        ("审计事件", "actor、action、entity/version、timestamp、correlation_id", "安全审计和问题定位"),
    ]
    add_table(doc, ["对象", "关键字段", "业务作用"], object_rows, [1750, 4200, 3410], font_size=8.55)
    add_heading(doc, "6.1 主数据规则", 2)
    master_rules = [
        "企业 SPU/SKU 是系统主键，平台商品编码不能直接替代企业主键。",
        "自动映射必须保留匹配依据和置信度；低于阈值进入人工待处理队列，不得静默合并。",
        "商品上下架、颜色/尺码变体、组合装和换款必须保留历史映射，避免覆盖历史报表。",
        "模板、提示词、模型参数、品牌规范和渠道规格均采用版本化快照，历史任务不可被新版本覆盖。",
        "内容效果必须关联具体 content_asset_id 或发布版本，不能只关联文件名。",
    ]
    for text in master_rules:
        add_list_item(doc, text, bullet_id)

    page_break(doc)
    add_heading(doc, "7. AI 视觉生产中心", 1)
    add_heading(doc, "7.1 用户流程", 2)
    image_flow = [
        "选择图片任务类型：商品白底图、模特上身图、场景主图或详情与营销图。",
        "选择一个或多个 SKU，系统带入商品原图、品牌规范和渠道规格。",
        "选择启用模板及所需模特、姿势、场景，设置比例、尺寸和一致性阈值。",
        "系统执行源图、模板、素材、渠道、人物和预算预检。",
        "任务进入异步队列，按 SKU 生成候选；默认每个 SKU 生成 3 张。",
        "生产运营选图，质检人员审核商品真实性、人物和渠道规则。",
        "按已选候选和目标渠道生成唯一交付包，确认交付后归档。",
        "渠道表现回流后，系统按模板、内容版本和 SKU 汇总效果。",
    ]
    for text in image_flow:
        add_list_item(doc, text, decimal_id)

    add_heading(doc, "7.2 功能需求", 2)
    image_requirements = [
        ("P0", "四类图片任务保持独立入口，仅展示该类型相关字段。", "入口、默认模板、必填资产和输出规格随类型正确变化。"),
        ("P0", "支持 SKU 多选、上传源图和即时缩略图，并记录源素材血缘。", "每个候选可追溯至 SKU、source_asset_id 和上传人。"),
        ("P0", "任务提交前执行商品源图、启用模板、渠道和模式资产预检。", "任一必填项失败时明确标红并阻止提交。"),
        ("P0", "模型调用在服务端异步执行，支持暂停、取消、超时、失败和幂等重试。", "相同幂等键重复提交不产生重复任务或重复收费。"),
        ("P0", "按 SKU 查看候选并至少选择 1 张；候选全驳回时允许调整配置重试。", "全部 SKU 完成选图后方可生成渠道包。"),
        ("P0", "商品真实性质检覆盖颜色、版型、Logo、拉链、口袋、绗线、帽型和纹理。", "审核结果和问题标签写入候选记录。"),
        ("P0", "人物类任务仅使用后台启用且模板允许的欧美童模和姿势。", "不符合约束的资产不出现在选择器，服务端再次校验。"),
        ("P0", "交付包按已选 SKU × 目标渠道生成并应用渠道规格。", "同任务、SKU、渠道和版本仅存在一个有效交付包。"),
        ("P1", "支持局部重绘、版本对比、模板 A/B 和批量派生。", "派生版本保留父资产和差异参数。"),
        ("P1", "记录模型用量、耗时、失败原因和估算成本。", "任务与模型调用可按批次关联查询。"),
    ]
    add_requirement_table(doc, "IMG", image_requirements)

    add_heading(doc, "7.3 图片任务状态机", 2)
    image_states = [
        ("草稿", "已创建但未提交", "编辑、删除、预检", "预检通过 / 预检失败"),
        ("生成中", "预检通过并入队", "查看进度、暂停、取消", "待选图 / 异常"),
        ("待选图", "候选生成完成", "选择、驳回、重新生成", "待审核 / 异常"),
        ("待审核", "各 SKU 已选择候选", "通过、驳回、填写问题", "待交付 / 待选图"),
        ("待交付", "审核通过并生成渠道包", "下载、导出、确认交付", "已归档"),
        ("已归档", "全部目标渠道交付确认", "检索、追溯、复用", "终态"),
        ("异常", "预检后端失败、模型失败或候选全驳回", "查看原因、调整并重试", "生成中 / 草稿"),
    ]
    add_table(doc, ["状态", "进入条件", "允许动作", "下一状态"], image_states, [1250, 2750, 3310, 2050], font_size=8.8)

    page_break(doc)
    add_heading(doc, "8. 服装趋势雷达", 1)
    add_heading(doc, "8.1 目标与标签体系", 2)
    add_paragraph(
        doc,
        "趋势雷达用于发现值得关注的服装方向，并把信号转化为商品企划、视觉 Brief 和视频选题。系统不把公开热度等同于销量，而是通过来源、样本量、时间窗和跨来源一致性表达可信程度。",
    )
    taxonomy_rows = [
        ("商品", "品类、版型、颜色、面料、纹理、图案、工艺、功能"),
        ("人群", "年龄、性别、风格、消费层级、使用场景"),
        ("时间", "季节、上市周期、节日、活动窗口、趋势阶段"),
        ("内容", "主题、场景、人物、拍摄手法、卖点、情绪"),
        ("经营", "价格带、折扣、公开互动、榜单、指数和供给变化"),
    ]
    add_table(doc, ["标签维度", "示例"], taxonomy_rows, [1800, 7560], font_size=9.4)
    add_heading(doc, "8.2 功能需求", 2)
    trend_requirements = [
        ("P0", "支持配置关注平台、品类、关键词、品牌、价格带和时间范围。", "配置可保存为订阅并按权限共享。"),
        ("P0", "支持导入已授权数据或标准 CSV，按周聚合关键词、类目、颜色和价格带。", "导入记录包含来源、批次、时间和数据质量结果。"),
        ("P0", "趋势卡展示指标变化、来源、观察时间、样本量和置信等级。", "字段缺失时显示暂无数据，不生成虚构数值。"),
        ("P0", "趋势支持上升、爆发、稳定、衰退和观察中标签。", "判定规则可查看并保留算法版本。"),
        ("P0", "趋势卡可收藏、标记已处理并创建商品企划或内容 Brief。", "下游任务保留 trend_id 和引用快照。"),
        ("P0", "重复数据按 source、source_id 和 observed_at 去重。", "重复导入不造成趋势样本重复计数。"),
        ("P1", "支持图片和文本自动识别服装属性，并允许人工修正。", "修正记录操作者、原值和新值。"),
        ("P1", "支持跨来源趋势对比、异常检测和自动周报。", "报告中的每个结论可回到对应数据来源。"),
        ("P2", "基于历史采纳与经营表现提供机会推荐。", "推荐显示依据，不自动替代人工企划决策。"),
    ]
    add_requirement_table(doc, "TRD", trend_requirements)
    add_heading(doc, "8.3 趋势状态机", 2)
    trend_states = [
        ("采集", "收到数据源记录", "去重、格式校验", "清洗 / 失败"),
        ("清洗", "格式校验通过", "标签映射、异常值处理", "聚合 / 失败"),
        ("聚合", "进入统计窗口", "计算变化、样本量、置信等级", "待审核"),
        ("待审核", "趋势卡已生成", "修正标签、发布、驳回", "已发布 / 观察中"),
        ("已发布", "人工确认可用", "收藏、创建 Brief、引用", "过期"),
        ("过期", "超过有效时间窗", "查看历史、重新观察", "终态 / 采集"),
    ]
    add_table(doc, ["状态", "进入条件", "允许动作", "下一状态"], trend_states, [1250, 2650, 3500, 1960], font_size=8.9)

    page_break(doc)
    add_heading(doc, "9. 跨平台经营分析", 1)
    add_heading(doc, "9.1 数据接入策略", 2)
    ingestion_rows = [
        ("L1 官方 API", "商家或店铺授权后同步本店商品、交易、流量、广告或退款数据", "优先采用；记录授权主体、Scope、到期时间和同步状态"),
        ("L2 报表导入", "用户从平台后台导出 Excel/CSV 后上传", "MVP 兜底；提供模板识别、字段映射和错误明细"),
        ("L3 内部系统", "ERP、OMS、广告平台或企业数据仓库", "按企业现状分阶段接入"),
        ("L4 公开信号", "公开标题、价格、榜单、热度或互动等低敏数据", "仅作趋势代理；遵守平台规则，不绕过访问限制"),
    ]
    add_table(doc, ["层级", "接入内容", "产品规则"], ingestion_rows, [1700, 4050, 3610], font_size=8.9)
    add_heading(doc, "9.2 指标体系", 2)
    metric_dictionary = [
        ("成交", "支付金额、支付订单、支付买家、净成交额", "同时保留平台原始口径；净成交额明确退款扣减窗口"),
        ("流量", "曝光、点击、访客 UV、商品访客、内容引流", "指标不可用时保留空值，不以 0 代替"),
        ("转化", "点击率、加购率、支付转化率", "公式和分母必须可查看，避免跨平台口径误比"),
        ("广告", "消耗、曝光、点击、成交、ROAS", "区分平台归因窗口与自然成交"),
        ("售后", "退款订单、退款金额、退款率、退货原因", "区分申请、成功和结算时间"),
        ("库存", "可售库存、库存周转、缺货天数", "来自企业或平台授权数据时显示来源"),
        ("内容", "播放、完播、互动、商品点击、内容成交", "关联具体发布版本与 content_asset_id"),
    ]
    add_table(doc, ["指标域", "核心指标", "口径要求"], metric_dictionary, [1450, 3650, 4260], font_size=8.85)
    add_heading(doc, "9.3 功能需求", 2)
    analytics_requirements = [
        ("P0", "支持天猫/淘宝、京东、拼多多、唯品会和抖店报表上传。", "系统识别模板版本，展示成功、失败和跳过行数。"),
        ("P0", "按企业 SKU、店铺、平台和日期统一事实数据。", "汇总数据可由已导入明细复算，差异可解释。"),
        ("P0", "未匹配平台商品进入 SKU 映射待处理队列。", "未确认映射的数据不进入企业 SKU 汇总。"),
        ("P0", "提供跨平台总览、同款对比、流量转化、广告和退款分析。", "筛选条件和当前指标口径在页面持续可见。"),
        ("P0", "所有看板展示数据来源、统计周期、更新时间和质量状态。", "缺失、迟到、部分成功与正常状态可区分。"),
        ("P0", "支持日/周筛选、商品与平台下钻，以及带权限控制的 CSV 导出。", "导出记录用户、时间、筛选条件和文件摘要。"),
        ("P0", "数据同步和导入具备幂等键、断点重试与错误明细。", "重复批次不重复累计；部分成功可重试失败分片。"),
        ("P1", "提供流量骤降、转化下跌、退款上升和库存风险预警。", "阈值可配置，预警显示基线和触发原因。"),
        ("P1", "接入优先级最高的官方平台 API 并支持 Token 失效提醒。", "解绑或授权过期后停止同步且不删除历史数据。"),
        ("P2", "把内容版本与渠道效果关联，支持模板和卖点表现对比。", "仅在归因链完整时输出结论，并展示归因覆盖率。"),
    ]
    add_requirement_table(doc, "DAT", analytics_requirements)

    add_heading(doc, "9.4 数据同步状态机", 2)
    sync_states = [
        ("已计划", "手工触发或到达调度时间", "取消、开始", "拉取中"),
        ("拉取中", "连接器已启动", "查看进度", "成功 / 部分成功 / 失败"),
        ("部分成功", "部分分页或文件行失败", "查看错误、重试失败部分", "成功 / 失败"),
        ("成功", "数据校验及入库完成", "查看批次和质量结果", "终态"),
        ("失败", "授权、网络、格式或校验失败", "修复后重试", "拉取中 / 终止"),
    ]
    add_table(doc, ["状态", "进入条件", "允许动作", "下一状态"], sync_states, [1300, 2750, 3370, 1940], font_size=8.9)

    page_break(doc)
    add_heading(doc, "10. 短视频智能生产中心", 1)
    add_heading(doc, "10.1 产品定义", 2)
    add_callout(
        doc,
        "统一口径",
        "短视频模块不是“一键搬运”工具，而是“爆款结构拆解 + 品牌化改写 + 自有/授权素材批量衍生”平台。公开视频仅用于结构分析和公开指标研究，不下载、去水印或复用未授权素材。",
        fill=PALE_GOLD,
        accent=GOLD,
    )
    add_heading(doc, "10.2 分析维度", 2)
    video_dimensions = [
        ("叙事结构", "前三秒钩子、痛点、卖点、证据、优惠、行动号召"),
        ("镜头语言", "镜头数量、时长、景别、机位、运镜、转场和节奏"),
        ("商品表达", "展示顺序、细节部位、穿着场景、人物动作和对比方式"),
        ("声音文字", "口播、字幕密度、关键词、音乐情绪、音效和停顿"),
        ("平台表现", "公开播放/互动指标，或授权账号的完播、点击与成交数据"),
        ("合规信息", "视频权属、人物肖像、声音、音乐、字体和素材授权状态"),
    ]
    add_table(doc, ["维度", "结构化字段"], video_dimensions, [1850, 7510], font_size=9.35)
    add_heading(doc, "10.3 功能需求", 2)
    video_requirements = [
        ("P0", "支持上传自有视频，或登记具有分析权限的视频链接。", "创建时记录来源、权属、授权范围和有效期。"),
        ("P0", "自动识别语音、字幕、镜头切分、节奏、卖点和 CTA。", "分析结果可人工编辑并保留模型与版本。"),
        ("P0", "生成结构摘要、可复用脚本模板和品牌化改写建议。", "输出不得直接复用原视频字幕、人物声音或镜头素材。"),
        ("P0", "基于 SKU、品牌卖点和目标平台批量生成脚本及 3-5 镜头分镜。", "每个分镜包含时长、景别、动作、文案和素材需求。"),
        ("P0", "支持从已归档图片/视频资产选择素材并生成 9:16 草稿。", "每个镜头可追溯 source_asset_id。"),
        ("P0", "发布前校验音乐、肖像、声音、字体和素材授权状态。", "存在未确认权属时阻止导出为待发布成片。"),
        ("P0", "支持人工编辑字幕、口播、镜头顺序和素材替换。", "每次保存形成可追溯版本。"),
        ("P0", "MVP 支持导出 MP4；渲染服务不可用时支持 JSON + 素材包。", "MP4 可播放，项目包可重建相同分镜。"),
        ("P1", "支持批量粗剪、多版本文案、多比例派生和品牌片尾。", "批量任务部分失败可单条重试。"),
        ("P1", "在取得官方权限后支持发布或挂载，并保存平台回执。", "发布必须由有权限用户主动确认。"),
        ("P2", "根据完播、互动、点击和成交反馈推荐结构模板。", "推荐显示样本量和归因覆盖率。"),
    ]
    add_requirement_table(doc, "VID", video_requirements)
    add_heading(doc, "10.4 视频项目状态机", 2)
    video_states = [
        ("草稿", "项目已创建", "编辑商品、平台和素材", "素材校验"),
        ("素材校验", "提交分析或制作", "补充权属、替换素材", "分析中 / 草稿"),
        ("分析中", "素材和权限通过", "查看进度、取消", "脚本确认 / 失败"),
        ("脚本确认", "完成结构拆解和改写", "编辑、审批、生成分镜", "分镜确认"),
        ("分镜确认", "镜头与素材已配置", "替换素材、提交渲染", "渲染中"),
        ("渲染中", "进入异步渲染", "查看进度", "待审核 / 失败"),
        ("待审核", "草稿渲染完成", "通过、驳回、修改", "已导出 / 待发布"),
        ("已导出/已发布", "完成导出或取得平台回执", "查看、复用、追溯", "终态"),
        ("失败", "分析或渲染异常", "查看原因、重试", "分析中 / 渲染中"),
    ]
    add_table(doc, ["状态", "进入条件", "允许动作", "下一状态"], video_states, [1450, 2550, 3410, 1950], font_size=8.65)

    page_break(doc)
    add_heading(doc, "11. 统一工作台与跨模块协同", 1)
    collaboration_requirements = [
        ("P0", "工作台汇总我的待办、异常、授权失效、数据质量问题和任务进度。", "每项待办可跳转到具体对象和可执行动作。"),
        ("P0", "趋势卡可创建商品企划、图片 Brief 或视频选题。", "下游对象保存 trend_id 和创建时快照。"),
        ("P0", "SKU 详情页聚合商品资料、趋势、图片、视频、渠道表现和操作历史。", "用户无需跨模块搜索同一商品。"),
        ("P0", "内容资产详情页展示源素材、生成任务、模板版本、交付渠道和效果数据。", "血缘关系可从成品反查至原图和参数。"),
        ("P1", "经营异常可创建内容优化任务并预填商品、渠道和问题指标。", "任务保留触发预警和指标快照。"),
        ("P1", "报告支持自动生成摘要，但结论必须引用平台内数据卡。", "无数据或口径不一致时明确提示，不生成肯定结论。"),
    ]
    add_requirement_table(doc, "PLT", collaboration_requirements)

    add_heading(doc, "12. 数据质量与指标治理", 1)
    quality_rows = [
        ("唯一性", "平台、店铺、source_id、时间/版本组成唯一键；文件以批次和哈希去重"),
        ("完整性", "核心事实必须包含来源、时间、店铺、指标或商品键；缺失字段进入质量队列"),
        ("一致性", "时间统一以 UTC 存储、Asia/Shanghai 展示；币种、税费和退款口径显式记录"),
        ("有效性", "金额和数量执行范围校验；退款单列，不用负数混入原始成交指标"),
        ("及时性", "数据批次记录 source_updated_at、ingested_at 和 freshness_status"),
        ("可复算", "看板汇总可由权限范围内明细复算；允许展示四舍五入误差说明"),
        ("可追溯", "所有修正保留原值、修正值、操作者、时间和原因"),
        ("不确定性", "趋势和归因结论展示样本量、置信等级、算法版本和适用边界"),
    ]
    add_table(doc, ["规则", "要求"], quality_rows, [1700, 7660], font_size=9.15)
    add_heading(doc, "12.1 指标治理规则", 2)
    for text in [
        "保留平台原始指标，同时建立企业标准指标；页面必须允许查看当前口径。",
        "支付、发货、退款和结算口径不得混用；同一看板只能比较可比指标。",
        "平台未提供的指标保持空值并标记不可用，不得以估算值伪装为实际值。",
        "净成交额、转化率、ROAS 等派生指标必须版本化公式和归因窗口。",
        "迟到数据允许重算历史周期，重算后写入版本和影响范围。",
    ]:
        add_list_item(doc, text, bullet_id)

    add_heading(doc, "13. 治理后台", 1)
    governance_rows = [
        ("成员与权限", "用户、角色、品牌/店铺数据域、审批规则和账号状态"),
        ("品牌与商品", "品牌规范、SPU/SKU、平台映射、上下架和版本"),
        ("渠道与店铺", "渠道规格、店铺授权、Token 状态、同步计划和发布权限"),
        ("趋势数据源", "来源类型、授权、抓取/导入规则、频率、字段映射和置信规则"),
        ("指标治理", "企业指标、平台指标映射、公式、币种、时区和归因窗口"),
        ("模板与工作流", "图片、视频、Brief 模板及其启停、版本和审批流程"),
        ("模型与成本", "模型、密钥、区域、配额、速率、成本、失败率和降级策略"),
        ("存储与生命周期", "源素材、成品、报表、备份、保留期、软删和恢复"),
        ("合规与授权", "音乐、肖像、声音、字体、素材和外部数据授权凭证"),
        ("日志与监控", "审计事件、系统健康、队列、连接器、模型调用和告警"),
    ]
    add_table(doc, ["模块", "配置内容"], governance_rows, [2050, 7310], font_size=9.05)

    page_break(doc)
    add_heading(doc, "14. 合规、安全与风险控制", 1)
    add_heading(doc, "14.1 内容合规", 2)
    compliance_rules = [
        "第三方公开视频只做结构化分析和公开指标研究，不提供去水印下载或一键搬运。",
        "使用第三方视频、音乐、人物肖像、声音、字体或图片前必须记录权属和授权范围。",
        "视频批量衍生必须进行商品、素材、脚本和镜头的实质性改写，并在发布前人工审核。",
        "涉及未成年人形象时执行更严格的品牌规范、年龄范围、肖像和内容安全审查。",
        "生成内容应清晰标记来源和 AI 处理记录，按适用法律及平台规则执行标识。",
        "收到投诉或权属失效时，支持定位全部派生资产、停止发布并执行下架/冻结。",
    ]
    for text in compliance_rules:
        add_list_item(doc, text, bullet_id)
    add_heading(doc, "14.2 数据与系统安全", 2)
    security_rows = [
        ("认证授权", "服务端 RBAC 和数据域校验；高风险动作二次确认或审批"),
        ("凭证安全", "Token/API Key 加密存储、最小 Scope、到期刷新、禁入前端和普通日志"),
        ("传输存储", "全链路 HTTPS；敏感字段加密；对象存储采用私有桶和短期签名 URL"),
        ("审计", "关键写操作、导出、下载、授权变更和发布记录不可由普通角色修改"),
        ("数据保留", "按数据类型设置保留期、软删、恢复和永久删除审批"),
        ("供应商", "记录模型/平台供应商、数据区域、调用内容和服务可用性依赖"),
    ]
    add_table(doc, ["控制域", "要求"], security_rows, [1900, 7460], font_size=9.25)
    add_heading(doc, "14.3 禁止能力", 2)
    forbidden = [
        "绕过登录、验证码、访问频率或平台技术限制进行数据采集。",
        "将公开指数、互动量或估算值标注为真实竞品销量或 GMV。",
        "下载、去水印、镜像、变速或轻微改字幕后批量重传第三方视频。",
        "未经用户确认或平台授权执行批量自动发布。",
        "把店铺 Token、模型密钥、个人信息或未脱敏订单数据暴露给无权限用户。",
    ]
    for text in forbidden:
        add_list_item(doc, text, bullet_id)

    add_heading(doc, "15. 非功能需求", 1)
    nfr_rows = [
        ("性能", "桌面端首屏主要内容 p95 ≤ 2 秒；常用列表和筛选 p95 ≤ 500ms，不含 AI/大文件任务"),
        ("可用性", "试运行窗口核心 API 月度可用性目标 ≥ 99.5%，统计口径排除已公告维护"),
        ("可靠性", "状态写入幂等；重复交付包创建率为 0；异步任务支持重试、超时和死信处理"),
        ("容灾", "MVP 建议 RPO ≤ 24 小时、RTO ≤ 4 小时，具体值随部署方案评审"),
        ("可观测性", "记录队列等待/运行/成功/失败耗时，连接器、模型调用和数据质量均有指标与告警"),
        ("安全", "密钥不落前端；服务端鉴权；敏感导出受控；错误信息不得暴露凭证或内部堆栈"),
        ("兼容性", "桌面端最低 1280px；优先支持 Chrome/Edge 当前企业版本"),
        ("可访问性", "弹窗焦点管理、键盘关闭、明确 aria 标签；状态不只依赖颜色"),
        ("扩展性", "平台连接器、模型、指标、渠道规格和模板均采用可配置适配层"),
    ]
    add_table(doc, ["维度", "验收要求"], nfr_rows, [1800, 7560], font_size=9.0)

    page_break(doc)
    add_heading(doc, "16. MVP 验收标准", 1)
    acceptance_rows = [
        ("统一底座", "用户可按角色和品牌/店铺数据域访问；关键写操作产生包含 actor、timestamp、entity/version、correlation_id 的审计事件"),
        ("商品中心", "可维护企业 SPU/SKU 和平台商品映射；低置信映射进入待处理，历史映射不被覆盖"),
        ("AI 图片", "四类任务完成预检、生成、选图、审核、渠道包和归档；资产可追溯至源图、模板、模型和参数快照"),
        ("趋势雷达", "可导入授权/标准数据，形成带来源、观察时间、样本量和置信等级的趋势卡，并创建内容 Brief"),
        ("经营分析", "首批平台报表可导入并统一至 SKU/渠道/日期；看板显示口径、更新时间和质量状态，汇总可复算"),
        ("短视频", "可上传自有视频并生成结构分析、品牌化脚本和 3-5 镜头分镜；每镜头可追溯素材和权属"),
        ("视频导出", "可导出可播放 MP4，或在渲染服务未就绪时导出可重建的 JSON + 素材包"),
        ("任务可靠性", "图片生成、视频分析/渲染和数据同步均有清晰状态、进度、错误原因及幂等重试"),
        ("数据安全", "平台凭证和模型密钥仅保存在服务端；非授权用户不能访问治理、下载或敏感导出"),
        ("异常体验", "无数据、部分成功、授权失效、字段不匹配和任务失败均显示明确原因和下一步动作"),
    ]
    add_table(doc, ["验收域", "通过条件"], acceptance_rows, [1800, 7560], font_size=9.05)
    add_heading(doc, "16.1 上线门槛", 2)
    launch_gates = [
        "完成核心角色权限矩阵测试，确认前端和服务端权限一致。",
        "完成至少一个真实品牌、两个店铺、多个 SKU 的端到端试运行。",
        "完成报表字段映射、汇总复算和退款口径核验。",
        "完成图片商品真实性、人物规则和视频权属字段抽样检查。",
        "完成备份恢复、队列失败、Token 失效和对象存储异常演练。",
        "运营、数据和审核团队完成 SOP 培训并确认异常处理责任人。",
    ]
    for text in launch_gates:
        add_list_item(doc, text, bullet_id)

    add_heading(doc, "17. 实施路线与组织建议", 1)
    add_heading(doc, "17.1 迭代路线", 2)
    roadmap_rows = [
        ("阶段 0 · 统一基线", "约 4-6 周", "修复现有视觉流程；确定商品、资产、指标、权限和任务状态；完成后端与存储基础架构"),
        ("阶段 1 · MVP", "约 8-12 周", "真实图片任务；报表导入和 SKU 映射；趋势卡；视频拆解、脚本/分镜与导出；统一治理"),
        ("阶段 2 · 自动化", "约 8-12 周", "优先平台官方 API；数据同步与预警；视频粗剪；内容与经营效果关联"),
        ("阶段 3 · 规模化", "持续迭代", "模板 A/B、官方发布回执、推荐与预测、成本配额、企业 SSO 和更多渠道"),
    ]
    add_table(doc, ["阶段", "建议周期", "主要交付"], roadmap_rows, [1800, 1500, 6060], font_size=9.0)
    add_paragraph(doc, "周期为产品规划估算，需在人员、模型供应商、数据授权和部署方式确认后由研发重新评估。", size=9.5, color=MUTED)
    add_heading(doc, "17.2 建议团队", 2)
    team_rows = [
        ("产品与设计", "产品负责人 1、产品经理 1、交互/视觉设计 1"),
        ("研发", "前端 2、后端 2-3、数据工程 1-2、AI/算法 2"),
        ("质量与运维", "测试 1-2、运维/安全支持 0.5-1"),
        ("业务参与", "品牌、视觉、电商运营、数据分析、法务/合规各指定负责人"),
    ]
    add_table(doc, ["职能", "建议配置"], team_rows, [2000, 7360], font_size=9.4)

    page_break(doc)
    add_heading(doc, "18. 风险、依赖与待决策", 1)
    risk_rows = [
        ("平台数据权限", "官方 Scope、审核或授权周期不确定", "MVP 先报表导入；连接器逐个平台验证；保留授权失效降级方案"),
        ("SKU 映射质量", "同款不同编码、组合装和规格变化导致误合并", "置信度 + 人工队列 + 历史映射版本；不静默合并"),
        ("指标不可比", "各平台流量、转化、退款和归因口径不同", "保留原始指标；企业口径版本化；页面提示可比范围"),
        ("AI 商品失真", "颜色、版型、Logo 或细节变化", "源图约束、自动质检、人工审核、模板黑白名单和可追溯快照"),
        ("视频版权", "第三方素材、音乐、肖像或声音权属不足", "权属必填、禁止搬运、发布前审核、投诉定位与冻结"),
        ("模型成本", "批量生成和视频渲染成本波动", "预算预检、配额、速率、成本归属、低成本预览和降级策略"),
        ("数据安全", "订单或店铺数据被越权查看/导出", "数据域隔离、服务端鉴权、导出审计、短期签名 URL 和密钥托管"),
        ("组织协同", "趋势、内容、运营和数据团队口径不一致", "统一数据字典、责任人、评审机制和上线 SOP"),
    ]
    add_table(doc, ["风险", "影响", "缓解措施"], risk_rows, [1700, 3200, 4460], font_size=8.8)
    add_heading(doc, "18.1 待管理层确认", 2)
    decisions = [
        "首批官方 API 接入优先级及对应店铺授权负责人。",
        "系统采用企业内网部署、私有云还是公有云专属环境。",
        "高成本批量生成、敏感导出和外部发布是否采用双人审批。",
        "经营数据 MVP 是否纳入成本、毛利、库存和 ERP/OMS 数据。",
        "涉及童模、音乐、肖像和声音的授权凭证保留期限与审核责任人。",
        "上线后的平台 Owner、数据 Owner、内容合规 Owner 和 SLA 值班机制。",
    ]
    for text in decisions:
        add_list_item(doc, text, bullet_id)

    add_heading(doc, "附录 A. 关键术语", 1)
    glossary_rows = [
        ("SPU", "企业内部定义的一组共享核心属性的商品集合"),
        ("SKU", "可独立销售和库存管理的具体颜色、尺码或规格"),
        ("内容资产", "具有统一 asset_id、文件、版本、权属和血缘的图片、视频、脚本或分镜"),
        ("趋势信号", "由公开或授权数据观察到的热度、供给、价格、内容或搜索变化，不等同于销量"),
        ("指标快照", "某店铺、商品、日期和指标口径下的不可变统计记录"),
        ("置信等级", "综合来源、样本量、新鲜度和跨来源一致性形成的高/中/低或观察中标识"),
        ("渠道交付包", "按商品候选和渠道规格派生的文件及交付元数据集合"),
        ("合规衍生", "在权属明确前提下对脚本、镜头、商品、素材和表达进行实质改写的内容生产"),
    ]
    add_table(doc, ["术语", "定义"], glossary_rows, [1900, 7460], font_size=9.15)

    add_heading(doc, "附录 B. 官方能力核验来源", 1)
    add_paragraph(
        doc,
        "以下来源用于确认平台接入与内容能力边界。具体接口、Scope、审核和限流规则在研发接入前须再次以平台最新官方文档为准。",
        size=9.8,
        color=MUTED,
    )
    sources = [
        ("淘宝开放平台文档中心", "https://developer.alibaba.com/docs/doc.htm?articleId=120732&docType=1&treeId=1"),
        ("拼多多开放平台", "https://open.yangkeduo.com/"),
        ("京东商家开放平台", "https://open.jd.com/"),
        ("抖音开放平台 OpenAPI 列表", "https://partner.open-douyin.com/docs/resource/zh-CN/dop/develop/openapi/list"),
        ("抖音视频数据解决方案", "https://open.douyin.com/platform/resource/docs/ability/open-data/video-data-solution"),
        ("快手开放平台权限说明", "https://open.kuaishou.com/docs/introduction/permission"),
        ("巨量算数/趋势洞察官方说明", "https://www.oceanengine.com/author/4Jeks1ZJaG"),
        ("中华人民共和国著作权法", "https://www.npc.gov.cn/c2/c30834/202011/t20201119_308796.html"),
    ]
    for title, url in sources:
        add_source(doc, title, url)

    props = doc.core_properties
    props.title = "FLY / KID AI Studio 内部品牌电商内容与经营增长平台 PRD"
    props.subject = "趋势洞察、跨平台经营分析、AI 图片生产、短视频内容生产与统一数据治理"
    props.author = "FLY / KID 产品团队"
    props.keywords = "PRD, 内部品牌平台, 服装趋势, 电商数据, AI图片, 短视频, SKU, 内容增长"
    props.comments = "基于现有视觉生产原型与内部品牌平台规划整理"

    doc.save(OUT)
    return OUT


if __name__ == "__main__":
    output = build_document()
    print(output)
