const state = {
  view: "overview",
  signalTab: "all",
  selectedSignal: "signal-01",
  imageSearch: "",
  imageTag: "全部",
  imageReviewFilter: "all",
  selectedImages: new Set(),
  importedImages: [],
  imageReviews: {},
  savedSignals: new Set(),
  savedBriefs: [
    { id: "brief-core-01", title: "轻机能城市层设计简报", status: "已保存", updated: "今天 09:40" },
    { id: "brief-color-01", title: "奶油底与亮色点题简报", status: "研究草稿", updated: "昨天 17:20" }
  ],
  sourceFilter: "professional",
  crawlRunning: false,
  crawlStats: { evidence: 38, images: 91, deduped: 68, review: 17 },
  crawlRunCount: 0
};

const storageKey = "fly-kid-trend-lab-v2";
let lastFocusedElement = null;

const signals = [
  {
    id: "signal-01",
    stage: "rising",
    stateLabel: "上升信号",
    score: 86,
    confidence: "高",
    evidenceCount: 42,
    lifecycle: "增长期",
    updated: "今天 10:24",
    sourceMix: [["专业趋势", 12], ["童装零售", 11], ["搜索社交", 13], ["内部", 6]],
    title: "轻机能城市层",
    summary: "户外功能被翻译成更轻、更干净的上学通勤外套。重点不是装备感，而是穿起来不臃肿。",
    change: "+24.8% 视觉提及",
    tags: ["通勤", "轻量", "防泼水", "不臃肿"],
    evidence: ["社媒样例中出现 18 个城市通勤造型", "内部灵感库近 30 天收藏集中在轻量面料", "设计师标注的高频词为轻、防风、可叠穿"],
    color: "#2d6b81"
  },
  {
    id: "signal-02",
    stage: "rising",
    stateLabel: "上升信号",
    score: 81,
    confidence: "高",
    evidenceCount: 36,
    lifecycle: "增长期",
    updated: "今天 10:18",
    sourceMix: [["专业趋势", 9], ["童装零售", 10], ["搜索社交", 12], ["内部", 5]],
    title: "柔和亮色点题",
    summary: "低饱和底色继续承担日常穿着，局部亮色用于帽绳、拉链头或内里，让儿童款不显沉闷。",
    change: "+17.3% 配色收藏",
    tags: ["奶油色", "湖蓝", "橙色点缀", "中性"],
    evidence: ["色彩报告新增季节性色群", "样例图片中低饱和底色与亮色配件形成对比", "家长端反馈更偏好耐穿底色，孩子更在意一点亮色"],
    color: "#df744d"
  },
  {
    id: "signal-03",
    stage: "steady",
    stateLabel: "稳定信号",
    score: 74,
    confidence: "中",
    evidenceCount: 28,
    lifecycle: "扩散期",
    updated: "今天 09:46",
    sourceMix: [["专业趋势", 8], ["童装零售", 9], ["搜索社交", 7], ["内部", 4]],
    title: "结构先于装饰",
    summary: "领帽、门襟、口袋和绗线成为主要识别点。图案和大 Logo 退到更小的表达尺度。",
    change: "+8.1% 细节关注",
    tags: ["立领", "可拆帽", "几何绗线", "隐藏口袋"],
    evidence: ["设计拆解中结构属性的标注率最高", "儿童活动场景更依赖可调节结构", "图片比较任务里用户先放大领帽和口袋"],
    color: "#417763"
  },
  {
    id: "signal-04",
    stage: "watch",
    stateLabel: "待验证",
    score: 63,
    confidence: "低",
    evidenceCount: 14,
    lifecycle: "萌芽期",
    updated: "昨天 18:20",
    sourceMix: [["专业趋势", 6], ["童装零售", 2], ["搜索社交", 5], ["内部", 1]],
    title: "短款箱型回潮",
    summary: "短款与箱型有明显视觉吸引力，但需要和儿童活动量、保暖长度一起验证。",
    change: "样本量仍偏小",
    tags: ["短款", "箱型", "宽肩", "活动量"],
    evidence: ["秀场和街拍样例出现率上升", "儿童场景尚缺真实穿着反馈", "需结合尺码和区域气候做 A/B 试款"],
    color: "#a86648"
  },
  {
    id: "signal-05",
    stage: "steady",
    stateLabel: "稳定信号",
    score: 69,
    confidence: "中",
    evidenceCount: 23,
    lifecycle: "扩散期",
    updated: "昨天 17:42",
    sourceMix: [["专业趋势", 7], ["童装零售", 6], ["搜索社交", 7], ["内部", 3]],
    title: "安静的光泽",
    summary: "整体趋向低噪音材质，局部反光只承担识别、夜间安全或层次对比。",
    change: "+6.4% 面料收藏",
    tags: ["哑光", "局部亮面", "静音", "耐磨"],
    evidence: ["面料参考图中柔和光泽占比上升", "夜间安全细节在上学场景被重复提及", "亮面整件款的收藏转化低于局部亮面"],
    color: "#5c7890"
  },
  {
    id: "signal-06",
    stage: "watch",
    stateLabel: "待验证",
    score: 58,
    confidence: "低",
    evidenceCount: 12,
    lifecycle: "萌芽期",
    updated: "昨天 16:05",
    sourceMix: [["专业趋势", 4], ["童装零售", 3], ["搜索社交", 4], ["内部", 1]],
    title: "可变穿法",
    summary: "可拆帽领、内外两穿和收纳结构值得探索，但必须控制复杂度和成本。",
    change: "功能价值待确认",
    tags: ["可拆", "两穿", "收纳", "可调节"],
    evidence: ["竞品样例的结构创新较多", "家长更关心清洗、耐用与易操作", "建议先做一个细节而不是整件叠加"],
    color: "#7e6b57"
  }
];

const evidenceRecords = {
  "signal-01": [
    { source: "Google Trends", type: "需求搜索", title: "轻量羽绒与儿童通勤相关词连续四周增长", metric: "+18.4% 周度指数", date: "2026-08-10", rights: "公开数据", url: "https://trends.google.com/trends/" },
    { source: "Childrensalon", type: "童装零售", title: "轻量短外套在热门排序中跨两期出现", metric: "9 个重复款式", date: "2026-08-08", rights: "研究快照", url: "https://www.childrensalon.com/best-sellers" },
    { source: "POP 趋势 / 蝶讯", type: "专业趋势", title: "城市户外与轻防护细节在童装专题中升温", metric: "12 个结构标签", date: "2026-08-09", rights: "授权摘要", url: "https://www.pop-fashion.com/service_menu" },
    { source: "内部 DAM", type: "内部验证", title: "轻量、防风、可叠穿成为近 30 天高频收藏词", metric: "6 条内部证据", date: "2026-08-11", rights: "内部使用", url: "./DATA_SOURCES_PLAN.md" }
  ],
  "signal-02": [
    { source: "Pantone", type: "专业趋势", title: "低饱和底色与高识别点缀色共同出现", metric: "5 组季节色", date: "2026-08-06", rights: "研究摘要", url: "https://www.pantone.com/" },
    { source: "Pinterest Trends", type: "需求搜索", title: "钴蓝与奶油色儿童外套相关兴趣增长", metric: "+13.7% 相对热度", date: "2026-08-08", rights: "演示记录", url: "https://trends.pinterest.com/" },
    { source: "童装零售观察", type: "童装零售", title: "耐穿底色配亮色拉链的跨站点重复度提高", metric: "10 个重复样本", date: "2026-08-10", rights: "研究快照", url: "./DATA_SOURCES_PLAN.md" }
  ],
  "signal-03": [
    { source: "Trendology", type: "专业趋势", title: "领帽、门襟和口袋结构成为童装外套重点", metric: "8 条专业证据", date: "2026-08-07", rights: "授权摘要", url: "https://trendologybyjz.com/about/?v=b6bb43df4525" },
    { source: "内部图片比较", type: "内部验证", title: "用户查看顺序优先落在领帽、口袋和绗线", metric: "4 轮比较任务", date: "2026-08-10", rights: "内部使用", url: "./DATA_SOURCES_PLAN.md" },
    { source: "童装零售观察", type: "童装零售", title: "大 Logo 下降，隐藏口袋与可拆结构增加", metric: "9 条零售证据", date: "2026-08-09", rights: "研究快照", url: "./DATA_SOURCES_PLAN.md" }
  ]
};

const inspirationImages = [
  { id: "image-01", title: "湖蓝轻量羽绒", image: "./assets/inspiration/jacket-cobalt.jpg", source: "内部 DAM 同步", rights: "自有", rightsClass: "", reviewStatus: "approved", tags: ["湖蓝", "轻量", "城市"], analysis: ["钴蓝主色", "短阔廓形", "哑光轻量面料"], note: "结构清楚", aiConfidence: 96, collected: "今天 10:20" },
  { id: "image-02", title: "奶油橙色点缀", image: "./assets/inspiration/jacket-coral.jpg", source: "内部 DAM 同步", rights: "自有", rightsClass: "", reviewStatus: "approved", tags: ["奶油色", "橙色点缀", "儿童"], analysis: ["暖橙主色", "圆润箱型", "高蓬松绗格"], note: "配色参考", aiConfidence: 94, collected: "今天 10:20" },
  { id: "image-03", title: "城市通勤上身", image: "./assets/inspiration/model-girl-older-urban.jpg", source: "演示采集批次", rights: "研究参考", rightsClass: "research", reviewStatus: "pending", tags: ["通勤", "青少年", "上身"], analysis: ["城市通勤", "大童人群", "研究参考图"], note: "场景参考", aiConfidence: 91, collected: "今天 09:34" },
  { id: "image-04", title: "户外轻机能", image: "./assets/inspiration/model-boy-older-sport.jpg", source: "演示采集批次", rights: "研究参考", rightsClass: "research", reviewStatus: "pending", tags: ["户外", "轻机能", "男童"], analysis: ["轻户外场景", "男童人群", "深色基础层"], note: "人群参考", aiConfidence: 89, collected: "今天 09:34" },
  { id: "image-05", title: "青柠亮色样衣", image: "./assets/inspiration/jacket-lime.jpg", source: "内部 DAM 同步", rights: "自有", rightsClass: "", reviewStatus: "approved", tags: ["亮色", "短款", "样衣"], analysis: ["青柠亮色", "短款结构", "内部样衣"], note: "颜色参考", aiConfidence: 93, collected: "昨天 17:40" },
  { id: "image-06", title: "冬日城市层次", image: "./assets/inspiration/city-winter.jpg", source: "演示采集批次", rights: "研究参考", rightsClass: "research", reviewStatus: "pending", tags: ["城市", "冬日", "场景"], analysis: ["冷灰色板", "城市冬日", "氛围参考"], note: "氛围参考", landscape: true, aiConfidence: 87, collected: "昨天 17:40" }
];

const audiences = [
  { id: "audience-01", age: "2-6 岁", title: "幼童守护型", description: "家长主导购买，先解决保暖、安全和穿脱，再考虑可爱和颜色。", priority: "优先设计", needs: ["易穿脱", "柔软", "防风", "无外露绳带"], accent: "blue", sample: 1260, heat: 72, growth: "+4.8%", price: "399-699", evidence: "家长调研、退货原因、幼童零售快照" },
  { id: "audience-02", age: "7-12 岁", title: "上学轻行动", description: "家长决定预算，孩子影响颜色和版型。希望每天穿得轻松，不像穿装备。", priority: "核心人群", needs: ["轻量", "不臃肿", "耐磨", "可叠穿"], accent: "orange", sample: 2184, heat: 86, growth: "+12.6%", price: "499-899", evidence: "搜索趋势、校服场景、内部内容收藏" },
  { id: "audience-03", age: "13-16 岁", title: "青少年表达", description: "孩子的审美权重快速上升，家长仍然关心质量、保暖和价格。", priority: "机会人群", needs: ["中性", "街头", "撞色", "细节感"], accent: "green", sample: 1476, heat: 74, growth: "+8.3%", price: "599-1099", evidence: "社交趋势、大童零售、设计师访谈" },
  { id: "audience-04", age: "区域叠加", title: "寒冷与通勤", description: "同一年龄段会因气候变化而改变长度、充绒和功能优先级。", priority: "场景变量", needs: ["北方极寒", "南方防潮", "通勤", "户外"], accent: "blue", sample: 986, heat: 68, growth: "+5.1%", price: "699-1299", evidence: "区域气候、库存结构、搜索地区分布" }
];

const sources = [
  { code: "INT", group: "内部验证", mode: "auto", name: "内部 SKU 与交易表现", cadence: "每日", signal: "销量、售罄、转化、退货", description: "连接自有商品、订单、库存和退货数据，用于验证外部趋势是否能变成真实商品机会。", status: "P0 可接", className: "", url: "./DATA_SOURCES_PLAN.md" },
  { code: "CNT", group: "内部验证", mode: "auto", name: "自有内容与素材表现", cadence: "每日", signal: "点击、收藏、素材复用", description: "汇总品牌账号与站内素材表现，把颜色、廓形、场景标签和内容反馈关联起来。", status: "P0 可接", className: "", url: "./DATA_SOURCES_PLAN.md" },
  { code: "GTE", group: "需求搜索", mode: "snapshot", name: "Google Trends Explore", cadence: "每周", signal: "关键词曲线、地区、相关词", description: "对儿童羽绒服、轻量、短款、通勤等固定词组导出 CSV。它适合追踪词，不等同于绝对搜索量。", status: "P0 快照", className: "manual", url: "https://support.google.com/trends/answer/4365538" },
  { code: "GTB", group: "需求搜索", mode: "auto", name: "Google Trends BigQuery", cadence: "每日", signal: "Top 25、Rising Query", description: "自动发现国家和地区级快速上升查询。公开数据只覆盖 Top 与 Rising，不替代固定关键词 Explore 曲线。", status: "P0 可接", className: "", url: "https://support.google.com/trends/answer/12764470" },
  { code: "PIN", group: "需求搜索", mode: "licensed", name: "Pinterest Trends API", cadence: "每周", signal: "周月年增长、年度曲线", description: "返回地区、兴趣、年龄与性别过滤后的热门关键词，含过去一年周度相对搜索量。需要企业资格与 trends_read 权限。", status: "申请权限", className: "pending", url: "https://developers.pinterest.com/docs/analytics-and-reports/trends/" },
  { code: "TIK", group: "社交创意", mode: "snapshot", name: "TikTok Creative Center", cadence: "每周", signal: "标签曲线、视频、人群、地区", description: "按服装行业与时间窗保存热门标签及分析页。首期使用人工快照，不做无人值守网页抓取。", status: "P1 快照", className: "manual", url: "https://ads.tiktok.com/help/article/how-to-use-trends" },
  { code: "KID", group: "童装零售", mode: "snapshot", name: "Childrensalon Bestsellers", cadence: "旺季每周 2 次", signal: "热门排序、品牌、价格、折扣", description: "记录童装畅销与 Most Popular 页面中的排名、新品、品牌、价格和品类。榜单排序只作为热度代理指标。", status: "P1 快照", className: "manual", url: "https://www.childrensalon.com/best-sellers" },
  { code: "MAS", group: "童装零售", mode: "snapshot", name: "大众童装零售观察", cadence: "每周", signal: "上新、颜色、尺码、价格带", description: "观察 UNIQLO Kids、Zara Kids、H&M Kids、Gap Kids 与 Nike Kids 的外套新品、热门标记和尺码变化。", status: "P1 快照", className: "manual", url: "./DATA_SOURCES_PLAN.md" },
  { code: "CNM", group: "童装零售", mode: "licensed", name: "中国平台自有店铺 API", cadence: "每日", signal: "商品、订单、库存、退款", description: "通过淘宝、京东、抖店及小红书商家授权读取自有店铺数据。不能把商家接口当作全平台竞品趋势接口。", status: "待授权", className: "pending", url: "https://op.jinritemai.com/" },
  { code: "GMR", group: "童装零售", mode: "licensed", name: "Google Merchant Reports", cadence: "每周", signal: "畅销排名、相对需求、竞争可见度", description: "在符合账户资格时读取 Best Sellers 与竞争视图，补充跨境零售需求证据。只适用于已授权 Merchant Center 账户。", status: "条件接入", className: "pending", url: "https://developers.google.com/merchant/api/guides/reports/overview" },
  { code: "RUN", group: "时尚方向", mode: "snapshot", name: "Vogue Runway、Pantone、Lyst", cadence: "发布后", signal: "秀场结构、季节色、季度热度", description: "记录秀场季节与品牌、Pantone 季节色盘、Lyst 热门品牌和单品，作为方向证据，不直接代表童装销量。", status: "P1 研究", className: "manual", url: "https://www.vogue.com/fashion-shows/latest-shows" },
  { code: "WGS", group: "专业趋势", mode: "licensed", name: "WGSN Fashion / Fashion Buying", cadence: "按订阅", signal: "宏观、色彩、廓形、品类时机", description: "用于消费趋势与季节方向判断，并通过 Fashion Buying 补充外套品类的商业时机。导入报告摘要、标签和结论，不复制完整报告。", status: "采购评估", className: "pending", url: "https://www.wgsn.com/en/wgsn" },
  { code: "FSN", group: "专业趋势", mode: "licensed", name: "Future Snoops", cadence: "按订阅", signal: "青年、色彩、材料、创意方向", description: "Fashion Snoops 更新后的平台名称。覆盖青年、时尚与生活方式方向，适合作为中长期创意前瞻，童装结论仍需单独验证。", status: "采购评估", className: "pending", url: "https://www.futuresnoops.com/en/discover/fashion-snoops-is-now-future-snoops" },
  { code: "TST", group: "专业趋势", mode: "licensed", name: "Trendstop", cadence: "按订阅", signal: "季节预测、秀场、街拍、零售", description: "提供较长周期的季节预测、秀场与市场观察，可用于确认功能、运动和年轻消费方向的持续性。", status: "采购评估", className: "pending", url: "https://www.trendstop.com/overview/" },
  { code: "PCL", group: "专业趋势", mode: "licensed", name: "Peclers Paris", cadence: "按项目或趋势书", signal: "生活方式、色彩、产品、材质", description: "以生活方式与创意策略为主，适合形成主题、色彩、材质和产品语言。重点导入趋势书元数据与内部解读。", status: "采购评估", className: "pending", url: "https://www.peclersparis.com/en/" },
  { code: "TGY", group: "专业趋势", mode: "licensed", name: "Trendology", cadence: "每季", signal: "童装色彩、印花、面料、廓形", description: "专注婴童与大童市场，是这组来源里与童装设计最贴近的平台。建议优先试用，再评估是否覆盖羽绒与外套深度。", status: "优先试用", className: "pending", url: "https://trendologybyjz.com/about/?v=b6bb43df4525" },
  { code: "POP", group: "专业趋势", mode: "licensed", name: "POP 趋势", cadence: "每日与每季", signal: "色彩、面辅料、单品、图案、廓形", description: "补充中国市场的服装趋势、款式与设计细节，可直接支持羽绒服色彩、面料、工艺和单品企划。", status: "国内评估", className: "pending", url: "https://www.pop-fashion.com/service_menu" },
  { code: "DIC", group: "专业趋势", mode: "licensed", name: "蝶讯 DICTION", cadence: "实时与每日", signal: "童装、秀场、色彩、面料、工艺", description: "覆盖童装、运动与服装设计资讯，适合追踪国内设计要素、秀场更新和款式细节。", status: "国内评估", className: "pending", url: "https://www.diexun.com/" },
  { code: "ZYI", group: "专业趋势", mode: "licensed", name: "知衣", cadence: "每日", signal: "电商商品、图像属性、趋势、选款", description: "以服装电商数据和 AI 商品理解补充商业验证，把图像属性、商品表现与设计趋势连接起来。接口与可展示字段需商务确认。", status: "接口洽谈", className: "pending", url: "https://www.zhiyitech.cn/home" },
  { code: "T100", group: "专业趋势", mode: "licensed", name: "T100 服装趋势网", cadence: "每日与每季", signal: "童装、羽绒、色彩、面料、细节", description: "包含童装和羽绒相关分类，可作为国内款式、面料、细节与品牌动态的快速研究入口。", status: "国内评估", className: "pending", url: "https://bj.t100.cn/" },
  { code: "DAT", group: "专业趋势", mode: "licensed", name: "EDITED 与 Heuritech", cadence: "按合同", signal: "零售监测、社交视觉量化", description: "分别补充竞品价格、上新与售罄结构，以及社交图像中的颜色和款式变化。只导入合同允许的字段和衍生结论。", status: "数据补充", className: "pending", url: "https://edited.com/" },
  { code: "AST", group: "资产治理", mode: "auto", name: "自有与授权图片资产", cadence: "实时", signal: "版权、色板、廓形、材质", description: "只有自有或明确授权的图片可以进入生产候选。媒体和零售网站图片默认保留为 research_only。", status: "P0 已有", className: "", url: "./DATA_SOURCES_PLAN.md" }
];

const crawlJobs = [
  { id: "job-trends", source: "Google Trends", channel: "官方数据", content: "搜索词与地区热度", schedule: "每日 08:00", lastRun: "今天 08:02", evidence: 12, images: 0, status: "done", statusLabel: "已完成" },
  { id: "job-retail", source: "童装零售观察", channel: "公开榜单快照", content: "上新、价格、颜色、尺码", schedule: "每周一、四", lastRun: "今天 09:15", evidence: 9, images: 18, status: "done", statusLabel: "已完成" },
  { id: "job-pop", source: "POP 趋势 / 蝶讯", channel: "授权订阅导入", content: "童装、羽绒、色彩、材质", schedule: "每日 09:30", lastRun: "今天 09:34", evidence: 11, images: 27, status: "review", statusLabel: "待审核" },
  { id: "job-t100", source: "T100 / Trendology", channel: "授权报告解析", content: "童装款式、印花、廓形", schedule: "每周", lastRun: "昨天 17:40", evidence: 6, images: 14, status: "done", statusLabel: "已完成" },
  { id: "job-futuresnoops", source: "Future Snoops 摘要导入", channel: "订阅授权演示", content: "青年、色彩、材料、创意方向", schedule: "每周", lastRun: "今天 08:41", evidence: 0, images: 0, status: "error", statusLabel: "授权已过期", errorMessage: "演示失败状态：订阅导入凭证已过期，没有读取或保存任何受限内容。" },
  { id: "job-pinterest", source: "Pinterest Trends", channel: "企业 API", content: "关键词、人群、年度曲线", schedule: "每周", lastRun: "尚未运行", evidence: 0, images: 0, status: "waiting", statusLabel: "等待授权" },
  { id: "job-dam", source: "NAS / DAM", channel: "内部实时同步", content: "原图、设计稿、样衣图", schedule: "每 2 小时", lastRun: "今天 10:20", evidence: 0, images: 32, status: "done", statusLabel: "已完成" }
];

const tagOptions = ["全部", "城市", "轻量", "奶油色", "亮色", "户外", "青少年", "结构"];

function qs(selector, root = document) { return root.querySelector(selector); }
function qsa(selector, root = document) { return [...root.querySelectorAll(selector)]; }
function escapeHtml(value = "") {
  return String(value).replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
}

function allImages() { return [...inspirationImages, ...state.importedImages]; }

function restorePrototypeState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (!saved) return;
    state.selectedImages = new Set(saved.selectedImages || []);
    state.importedImages = Array.isArray(saved.importedImages) ? saved.importedImages : [];
    state.imageReviews = saved.imageReviews || {};
    state.savedSignals = new Set(saved.savedSignals || []);
    if (Array.isArray(saved.savedBriefs) && saved.savedBriefs.length) state.savedBriefs = saved.savedBriefs;
    if (saved.crawlStats) state.crawlStats = saved.crawlStats;
    if (Number.isFinite(saved.crawlRunCount)) state.crawlRunCount = saved.crawlRunCount;
    if (Array.isArray(saved.crawlJobs)) {
      saved.crawlJobs.forEach(savedJob => {
        const job = crawlJobs.find(item => item.id === savedJob.id);
        if (job) Object.assign(job, savedJob);
      });
    }
  } catch {
    showToast("本地演示状态无法读取，已恢复默认样例");
  }
}

function persistPrototypeState() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      selectedImages: [...state.selectedImages],
      importedImages: state.importedImages,
      imageReviews: state.imageReviews,
      savedSignals: [...state.savedSignals],
      savedBriefs: state.savedBriefs,
      crawlStats: state.crawlStats,
      crawlRunCount: state.crawlRunCount,
      crawlJobs: crawlJobs.map(job => ({ ...job }))
    }));
  } catch {
    showToast("当前浏览器无法保存演示状态");
  }
}

function reviewStatusFor(image) {
  return state.imageReviews[image.id] || image.reviewStatus || "pending";
}

function renderBriefCount() {
  qs("#brief-count").textContent = state.savedBriefs.length;
}

function saveBrief(title, status = "已保存") {
  const existing = state.savedBriefs.find(brief => brief.title === title);
  if (existing) {
    existing.status = status;
    existing.updated = "刚刚更新";
  } else {
    state.savedBriefs.unshift({ id: `brief-${Date.now()}`, title, status, updated: "刚刚保存" });
  }
  persistPrototypeState();
  renderBriefCount();
}

function showToast(message) {
  const region = qs("#toast-region");
  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = message;
  region.append(node);
  window.setTimeout(() => node.remove(), 3000);
}

function activateView(view) {
  const target = qs(`[data-view="${view}"]`);
  if (!target) return;
  state.view = view;
  window.scrollTo(0, 0);
  qsa(".view").forEach(section => section.classList.toggle("is-active", section === target));
  qsa(".nav-item").forEach(item => item.classList.toggle("is-active", item.dataset.nav === view));
  const names = { overview: "首页", signals: "趋势雷达", inspiration: "灵感库", audience: "人群机会", sources: "采集中心" };
  qs("#page-title").textContent = names[view] || "首页";
  window.history.replaceState({}, "", `#${view}`);
  if (view === "signals") renderSignals();
  if (view === "inspiration") renderInspiration();
  if (view === "sources") renderCollectionDashboard();
}

function renderOverviewSignals() {
  const root = qs("#overview-signals");
  const homepageSignals = [
    { title: "轻机能城市层", score: 86, summary: "宽松短阔配轻量防风，优先做一款不臃肿的上学通勤款。", kind: "主方向", icon: "形", count: 12 },
    { title: "奶油底，橙蓝点题", score: 81, summary: "亮色控制在拉链、帽绳和内里，让儿童款醒目但不难穿。", kind: "配色动作", icon: "色", count: 10 },
    { title: "结构先于图案", score: 74, summary: "减少大 Logo，用可拆帽、立领和隐藏口袋建立款式识别。", kind: "细节动作", icon: "构", count: 8 }
  ];
  root.innerHTML = signals.slice(0, 3).map((signal, index) => {
    const display = homepageSignals[index];
    return `
    <article class="signal-card" style="--accent:${signal.color}">
      <div class="signal-card-top"><span class="signal-index">${String(index + 1).padStart(2, "0")}</span><span class="signal-state">${display.kind}</span></div>
      <div class="signal-card-main"><span class="signal-card-mark" aria-hidden="true">${display.icon}</span><div><span class="signal-score">${display.score}<small>信号分</small></span><h3>${escapeHtml(display.title)}</h3><p>${escapeHtml(display.summary)}</p></div></div>
      <div class="signal-card-footer"><span>证据 ${signal.evidenceCount} 条 / 灵感 ${display.count} 张</span><button type="button" data-action="signal-detail" data-id="${signal.id}" aria-label="查看${escapeHtml(display.title)}证据">＋</button></div>
    </article>`;
  }).join("");
}

function visibleSignals() {
  if (state.signalTab === "all") return signals;
  return signals.filter(signal => signal.stage === state.signalTab);
}

function renderSignals() {
  const root = qs("#signal-list");
  const items = visibleSignals();
  const tabLabels = {
    all: `全部 ${signals.length}`,
    rising: `上升 ${signals.filter(signal => signal.stage === "rising").length}`,
    steady: `稳定 ${signals.filter(signal => signal.stage === "steady").length}`,
    watch: `待验证 ${signals.filter(signal => signal.stage === "watch").length}`
  };
  qsa("[data-signal-tab]").forEach(button => {
    const active = button.dataset.signalTab === state.signalTab;
    button.textContent = tabLabels[button.dataset.signalTab];
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  });
  qs("#signal-nav-count").textContent = signals.length;
  root.innerHTML = items.map((signal, index) => `
    <button class="signal-row ${state.selectedSignal === signal.id ? "is-selected" : ""}" type="button" data-action="select-signal" data-id="${signal.id}">
      <span class="signal-number">${String(index + 1).padStart(2, "0")}</span>
      <span><strong>${escapeHtml(signal.title)}</strong><small>${escapeHtml(signal.summary.slice(0, 50))}...</small><span class="signal-facts"><i>${escapeHtml(signal.confidence)}置信</i><i>${signal.evidenceCount} 条证据</i><i>${escapeHtml(signal.lifecycle)}</i><i>${escapeHtml(signal.updated)}</i></span><em class="${signal.stage === "watch" ? "watch" : ""}">${escapeHtml(signal.change)}</em></span>
      <span class="signal-row-score">${signal.score}</span>
      <span class="signal-row-status ${signal.stage === "watch" ? "watch" : ""}">${signal.stage === "watch" ? "待验证" : signal.stage === "steady" ? "稳定" : "上升"}</span>
    </button>`).join("");
  renderSignalDetail();
}

function renderSignalDetail() {
  const root = qs("#signal-detail");
  const signal = signals.find(item => item.id === state.selectedSignal);
  if (!signal) {
    root.innerHTML = `<div class="detail-empty"><span>↗</span><h3>选择一条信号</h3><p>点击左侧信号，查看它为什么值得被设计团队关注。</p></div>`;
    return;
  }
  root.innerHTML = `
    <div class="detail-head"><div><p class="eyebrow">SIGNAL DETAIL</p><h2>${escapeHtml(signal.title)}</h2></div><div class="detail-score">${signal.score}<small>信号分</small></div></div>
    <p class="detail-summary">${escapeHtml(signal.summary)}</p>
    <div class="detail-metrics"><span><small>置信度</small><strong>${escapeHtml(signal.confidence)}</strong></span><span><small>生命周期</small><strong>${escapeHtml(signal.lifecycle)}</strong></span><span><small>有效证据</small><strong>${signal.evidenceCount}</strong></span><span><small>更新时间</small><strong>${escapeHtml(signal.updated)}</strong></span></div>
    <div class="detail-attributes">${signal.tags.map(tag => `<span class="attribute-tag">${escapeHtml(tag)}</span>`).join("")}</div>
    <div class="detail-source-mix"><strong>自动采集证据构成</strong><div>${signal.sourceMix.map(([name, count]) => `<span><b>${count}</b><small>${escapeHtml(name)}</small></span>`).join("")}</div></div>
    <div class="detail-evidence"><strong>为什么现在看</strong>${signal.evidence.map(item => `<div class="evidence-item"><i></i><span>${escapeHtml(item)}</span></div>`).join("")}</div>
    <button class="evidence-link" type="button" data-action="signal-evidence" data-id="${signal.id}">查看代表性证据与原始来源 →</button>
    <div class="detail-actions"><button class="button button-secondary" type="button" data-action="save-signal" data-id="${signal.id}">${state.savedSignals.has(signal.id) ? "取消收藏" : "收藏信号"}</button><button class="button button-primary" type="button" data-action="brief-signal" data-id="${signal.id}">生成设计简报</button></div>`;
}

function filteredImages() {
  const query = state.imageSearch.trim().toLowerCase();
  return allImages().filter(image => {
    const matchesTag = state.imageTag === "全部" || image.tags.includes(state.imageTag);
    const matchesReview = state.imageReviewFilter === "all" || reviewStatusFor(image) === state.imageReviewFilter;
    const haystack = [image.title, image.source, image.note, ...image.tags].join(" ").toLowerCase();
    return matchesTag && matchesReview && (!query || haystack.includes(query));
  });
}

function renderTagFilter() {
  qs("#tag-filter").innerHTML = tagOptions.map(tag => `<button class="${state.imageTag === tag ? "is-active" : ""}" type="button" data-action="image-tag" data-tag="${tag}">${tag}</button>`).join("");
}

function renderCrawlSummary() {
  const values = {
    evidence: state.crawlStats.evidence,
    images: state.crawlStats.images,
    deduped: state.crawlStats.deduped,
    review: state.crawlStats.review
  };
  Object.entries(values).forEach(([key, value]) => {
    qsa(`[data-crawl-stat="${key}"]`).forEach(node => { node.textContent = value; });
  });
}

function renderInspiration() {
  const root = qs("#image-grid");
  const items = filteredImages();
  renderCrawlSummary();
  const pendingCount = allImages().filter(image => reviewStatusFor(image) === "pending").length;
  qs("#result-count").textContent = `${items.length} 张 / 待审核 ${pendingCount}`;
  qsa("[data-review-filter]").forEach(button => {
    const active = button.dataset.reviewFilter === state.imageReviewFilter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  renderTagFilter();
  root.innerHTML = items.length ? items.map(image => `
    <article class="image-card ${image.landscape ? "landscape" : ""} ${state.selectedImages.has(image.id) ? "is-selected" : ""}">
      <button class="image-select" type="button" data-action="toggle-image" data-id="${image.id}" aria-label="选择 ${escapeHtml(image.title)}">${state.selectedImages.has(image.id) ? "✓" : "+"}</button>
      <figure><img src="${escapeHtml(image.image)}" alt="${escapeHtml(image.title)}" loading="lazy" onerror="this.closest('.image-card').classList.add('image-error');" /><figcaption><strong>${escapeHtml(image.title)}</strong><small>${escapeHtml(image.note)} / ${escapeHtml(image.source)}</small><div class="image-ai-row"><span>${Number.isFinite(image.aiConfidence) ? `AI 置信 ${image.aiConfidence}` : "等待 AI 分析"}</span><span>${escapeHtml(image.collected || "刚刚导入")}</span></div><div class="image-meta"><span class="rights-tag ${image.rightsClass}">${escapeHtml(image.rights)}</span><span class="review-status ${reviewStatusFor(image)}">${reviewStatusFor(image) === "approved" ? "已复核" : reviewStatusFor(image) === "rejected" ? "已驳回" : "待审核"}</span><button type="button" data-action="image-detail" data-id="${image.id}">查看分析</button></div></figcaption></figure>
    </article>`).join("") : `<div class="detail-empty"><span>⌕</span><h3>没有匹配图片</h3><p>换一个标签或搜索词，或者导入一条来源链接。</p></div>`;
  renderSelectionPanel();
}

function renderSelectionPanel() {
  const root = qs("#selection-panel");
  const items = allImages().filter(image => state.selectedImages.has(image.id));
  qs("#selected-count").textContent = items.length;
  qs("#saved-count").textContent = String(Math.max(3, items.length + 2)).padStart(2, "0");
  if (!items.length) {
    root.innerHTML = `<div class="selection-empty"><span class="selection-mark">+</span><h3>先选几张图</h3><p>建议选择 2-4 张，分别代表廓形、材质和场景。</p></div>`;
    return;
  }
  root.innerHTML = `<div class="selection-filled"><p class="eyebrow">SELECTED REFERENCES</p><h3>${items.length} 张图片已选</h3><p>可以继续选图，也可以先生成简报。</p><div class="selection-items">${items.map(image => `<div class="selection-item"><img src="${escapeHtml(image.image)}" alt="" /><span><strong>${escapeHtml(image.title)}</strong><small>${escapeHtml(image.rights)}</small></span><button type="button" data-action="remove-image" data-id="${image.id}" aria-label="移除 ${escapeHtml(image.title)}">×</button></div>`).join("")}</div><button class="button button-primary" type="button" data-action="open-brief">生成设计简报</button></div>`;
}

function renderAudiences() {
  qs("#audience-grid").innerHTML = audiences.map(audience => `<article class="audience-card"><div><div class="audience-card-top"><span class="audience-age">${escapeHtml(audience.age)}</span><span class="signal-state ${audience.accent === "orange" ? "watch" : ""}">${escapeHtml(audience.priority)}</span></div><h3>${escapeHtml(audience.title)}</h3><p>${escapeHtml(audience.description)}</p><div class="audience-metrics"><span><b>${audience.heat}</b><small>机会热度</small></span><span><b>${escapeHtml(audience.growth)}</b><small>演示增幅</small></span><span><b>${escapeHtml(audience.price)}</b><small>价格带</small></span></div></div><div><strong>设计优先级</strong><div class="audience-needs">${audience.needs.map(need => `<span>${escapeHtml(need)}</span>`).join("")}</div><button class="audience-brief-link" type="button" data-action="audience-brief" data-id="${audience.id}">基于此人群生成简报</button></div></article>`).join("");
  qs("#audience-evidence").innerHTML = `<div class="audience-evidence-copy"><span class="eyebrow">AUDIENCE SIGNALS</span><h2>上学轻行动是当前核心人群。</h2><p>演示样本将搜索趋势、童装零售观察和内部内容收藏统一映射到年龄与场景。以下数字只用于验证页面信息结构。</p><div class="audience-evidence-notes"><span><b>6,906</b><small>演示样本合计</small></span><span><b>7-12 岁</b><small>优先企划人群</small></span><span><b>499-899</b><small>建议验证价格带</small></span></div></div><div class="audience-opportunity-chart" role="img" aria-label="四类人群机会热度演示图">${audiences.map(audience => `<div><span><strong>${escapeHtml(audience.title)}</strong><small>${audience.sample.toLocaleString()} 样本 / ${escapeHtml(audience.evidence)}</small></span><i><b style="width:${audience.heat}%"></b></i><em>${audience.heat}</em></div>`).join("")}</div>`;
  const rows = [
    ["保暖", "幼童守护型", "上学轻行动", "青少年表达", "寒冷与通勤"],
    ["版型", "高", "高", "中", "高"],
    ["颜色", "中", "高", "高", "中"],
    ["结构", "高", "高", "中", "高"],
    ["表达", "低", "中", "高", "低"]
  ];
  qs("#decision-map").innerHTML = rows.map((row, rowIndex) => row.map((cell, cellIndex) => `<div class="${rowIndex === 0 ? "map-head" : cellIndex === 0 ? "map-row-title" : cell === "高" ? "map-high" : cell === "中" ? "map-mid" : ""}">${escapeHtml(cell)}</div>`).join("")).join("");
}

function renderCollectionDashboard() {
  renderCrawlSummary();
  const root = qs("#crawl-job-list");
  if (!root) return;
  root.innerHTML = crawlJobs.map(job => `<article class="crawl-job">
    <div class="crawl-job-source"><span class="crawl-channel">${escapeHtml(job.channel)}</span><strong>${escapeHtml(job.source)}</strong><small>${escapeHtml(job.content)}</small></div>
    <div><span class="crawl-label">计划</span><strong>${escapeHtml(job.schedule)}</strong><small>${escapeHtml(job.lastRun)}</small></div>
    <div class="crawl-job-yield"><span><b>${job.evidence}</b><small>证据</small></span><span><b>${job.images}</b><small>图片</small></span></div>
    <div class="crawl-job-action"><span class="crawl-status ${escapeHtml(job.status)}">${escapeHtml(job.statusLabel)}</span><button type="button" data-action="job-detail" data-id="${escapeHtml(job.id)}">查看日志</button></div>
  </article>`).join("");
  qsa('[data-action="run-crawl"]').forEach(button => {
    button.disabled = state.crawlRunning;
    button.textContent = state.crawlRunning ? "采集中..." : "立即运行";
  });
}

function runCrawlBatch() {
  if (state.crawlRunning) return;
  state.crawlRunning = true;
  crawlJobs.forEach(job => {
    if (!["waiting", "error"].includes(job.status)) {
      job.status = "running";
      job.statusLabel = "采集中";
    }
  });
  renderCollectionDashboard();
  showToast("采集任务已启动，正在抓取、去重和识别");
  window.setTimeout(() => {
    const runDeltas = {
      "job-trends": { evidence: 2, images: 0 },
      "job-retail": { evidence: 2, images: 5 },
      "job-pop": { evidence: 3, images: 8 },
      "job-t100": { evidence: 1, images: 2 },
      "job-dam": { evidence: 0, images: 2 }
    };
    crawlJobs.forEach(job => {
      if (job.status === "running") {
        const delta = runDeltas[job.id] || { evidence: 0, images: 0 };
        job.evidence += delta.evidence;
        job.images += delta.images;
        job.status = job.id === "job-pop" ? "review" : "done";
        job.statusLabel = job.id === "job-pop" ? "待审核" : "已完成";
        job.lastRun = "刚刚完成";
      }
    });
    state.crawlStats = {
      evidence: crawlJobs.reduce((sum, job) => sum + job.evidence, 0),
      images: crawlJobs.reduce((sum, job) => sum + job.images, 0),
      deduped: state.crawlStats.deduped + 11,
      review: state.crawlStats.review + 2
    };
    state.crawlRunCount += 1;
    state.crawlRunning = false;
    persistPrototypeState();
    renderCollectionDashboard();
    renderCrawlSummary();
    showToast(`演示批次已完成：当前 ${state.crawlStats.evidence} 条证据，${state.crawlStats.images} 张图片进入去重与审核`);
  }, 1200);
}

function openJobDetail(id) {
  const job = crawlJobs.find(item => item.id === id);
  if (!job) return;
  const errorBlock = job.status === "error" ? `<div class="job-error"><strong>本次运行未成功</strong><p>${escapeHtml(job.errorMessage || "连接失败，未写入新数据。")}</p><button class="button button-primary" type="button" data-action="retry-job" data-id="${job.id}">重新验证连接</button></div>` : "";
  openModal(`<header class="modal-head"><div><p class="eyebrow">COLLECTION LOG</p><h2>${escapeHtml(job.source)}</h2><p>${escapeHtml(job.channel)} / ${escapeHtml(job.schedule)}</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="关闭">×</button></header><div class="modal-body"><div class="detail-metrics"><span><small>当前状态</small><strong>${escapeHtml(job.statusLabel)}</strong></span><span><small>最近运行</small><strong>${escapeHtml(job.lastRun)}</strong></span><span><small>新增证据</small><strong>${job.evidence}</strong></span><span><small>新增图片</small><strong>${job.images}</strong></span></div>${errorBlock}<div class="brief-copy"><div class="brief-section"><strong>处理链路</strong><p>抓取或授权导入 → 内容哈希去重 → OCR与图片识别 → 版权规则 → 人工审核 → 关联趋势。</p></div><div class="brief-section"><strong>访问边界</strong><p>自动化只用于官方 API、内部系统、授权订阅导出和允许访问的公开页面。等待授权的连接器不会运行。</p></div><div class="brief-section"><strong>失败处理</strong><p>网络失败、授权过期、页面结构变化和字段缺失会单独记录，可从当前批次安全重试。</p></div></div></div>`);
}

function retryJob(id) {
  const job = crawlJobs.find(item => item.id === id);
  if (!job || job.status !== "error") return;
  job.status = "running";
  job.statusLabel = "验证连接中";
  closeModal();
  renderCollectionDashboard();
  showToast(`${job.source}正在重新验证授权`);
  window.setTimeout(() => {
    job.status = "error";
    job.statusLabel = "重新授权失败";
    job.lastRun = "刚刚验证";
    job.errorMessage = "连接已响应，但订阅授权仍未恢复。请由管理员更新凭证后再次运行。";
    persistPrototypeState();
    renderCollectionDashboard();
    showToast("连接可达，但仍需管理员更新订阅授权");
  }, 900);
}

function openSignalEvidence(id) {
  const signal = signals.find(item => item.id === id);
  if (!signal) return;
  const records = evidenceRecords[id] || signal.evidence.map((title, index) => ({
    source: index === 0 ? "专业趋势摘要" : index === 1 ? "童装零售观察" : "内部研究记录",
    type: index === 2 ? "内部验证" : "代表性证据",
    title,
    metric: "待补充原始指标",
    date: signal.updated,
    rights: "研究参考",
    url: "./DATA_SOURCES_PLAN.md"
  }));
  openModal(`<header class="modal-head"><div><p class="eyebrow">EVIDENCE CHAIN</p><h2>${escapeHtml(signal.title)}的代表性证据</h2><p>当前展示 ${records.length} 条代表记录，信号聚合共 ${signal.evidenceCount} 条有效证据。</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="关闭">×</button></header><div class="modal-body"><div class="evidence-record-list">${records.map(record => `<article><div><span>${escapeHtml(record.type)}</span><strong>${escapeHtml(record.source)}</strong><small>${escapeHtml(record.date)} / ${escapeHtml(record.rights)}</small></div><div><h3>${escapeHtml(record.title)}</h3><p>${escapeHtml(record.metric)}</p></div><a href="${escapeHtml(record.url)}" target="_blank" rel="noreferrer">打开来源</a></article>`).join("")}</div><div class="evidence-disclaimer"><strong>验证边界</strong><p>代表记录用于说明证据结构。正式发布前仍需保存原始链接、采集快照、授权范围、内容哈希和人工复核人。</p></div></div>`);
}

function openBriefLibrary() {
  openModal(`<header class="modal-head"><div><p class="eyebrow">RESEARCH BRIEFS</p><h2>研究简报</h2><p>当前浏览器已保存 ${state.savedBriefs.length} 份演示简报。</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="关闭">×</button></header><div class="modal-body"><div class="brief-library">${state.savedBriefs.map(brief => `<article><div><span>${escapeHtml(brief.status)}</span><h3>${escapeHtml(brief.title)}</h3><small>${escapeHtml(brief.updated)}</small></div><button type="button" data-action="open-brief">查看并继续编辑</button></article>`).join("")}</div><div class="evidence-disclaimer"><strong>原型保存范围</strong><p>简报只保存在当前浏览器，不会同步到团队账户。正式版需要接入用户、权限、版本和审计记录。</p></div></div>`);
}

function openAudienceBrief(id) {
  const audience = audiences.find(item => item.id === id) || audiences[1];
  openModal(`<header class="modal-head"><div><p class="eyebrow">AUDIENCE BRIEF / DRAFT</p><h2>${escapeHtml(audience.title)}人群简报</h2><p>演示样本 ${audience.sample.toLocaleString()}，机会热度 ${audience.heat}，建议价格带 ${escapeHtml(audience.price)}。</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="关闭">×</button></header><div class="modal-body"><div class="brief-copy"><h3>人群判断</h3><p>${escapeHtml(audience.description)}</p><div class="brief-section"><strong>设计优先级</strong><div class="brief-tags">${audience.needs.map(need => `<span>${escapeHtml(need)}</span>`).join("")}</div></div><div class="brief-section"><strong>证据组成</strong><p>${escapeHtml(audience.evidence)}。正式企划前需补充真实样本、地区和渠道口径。</p></div><div class="brief-section"><strong>建议动作</strong><p>先验证一款核心版型，再通过颜色、充绒和结构细节适配不同场景，避免同时叠加过多功能。</p></div></div><footer class="brief-footer"><button class="button button-secondary" type="button" data-action="save-audience-brief" data-id="${audience.id}">保存人群简报</button><button class="button button-primary" type="button" data-action="close-modal">继续研究</button></footer></div>`);
}

function renderSources() {
  const visible = state.sourceFilter === "all"
    ? sources
    : state.sourceFilter === "professional"
      ? sources.filter(source => source.group === "专业趋势")
      : sources.filter(source => source.mode === state.sourceFilter);
  qs("#source-result-count").textContent = state.sourceFilter === "professional" ? `${visible.length} 个专业资讯平台` : `${visible.length} 个来源模块`;
  qs("#source-list").innerHTML = visible.map(source => `<article class="source-card ${source.group === "专业趋势" ? "is-professional" : ""}">
    <div class="source-card-head"><span class="source-mark">${escapeHtml(source.code)}</span><span class="source-group">${escapeHtml(source.group)}</span><span class="source-status ${source.className}">${escapeHtml(source.status)}</span></div>
    <div class="source-card-body"><strong>${escapeHtml(source.name)}</strong><small>${escapeHtml(source.description)}</small></div>
    <div class="source-card-meta"><span><b>频率</b>${escapeHtml(source.cadence)}</span><span><b>证据</b>${escapeHtml(source.signal)}</span><a href="${escapeHtml(source.url)}" target="_blank" rel="noreferrer">查看来源 ↗</a></div>
  </article>`).join("");
}

function openModal(content) {
  const root = qs("#modal-root");
  lastFocusedElement = document.activeElement;
  root.innerHTML = `<section class="modal" role="dialog" aria-modal="true" aria-label="详情对话框">${content}</section>`;
  root.hidden = false;
  requestAnimationFrame(() => qs(".modal-close", root)?.focus());
}

function closeModal() {
  const root = qs("#modal-root");
  root.hidden = true;
  root.innerHTML = "";
  if (lastFocusedElement instanceof HTMLElement && document.contains(lastFocusedElement)) lastFocusedElement.focus();
  lastFocusedElement = null;
}

function openBrief(signalId = state.selectedSignal) {
  const signal = signals.find(item => item.id === signalId) || signals[0];
  const selected = allImages().filter(image => state.selectedImages.has(image.id));
  const references = selected.length ? selected : allImages().slice(0, 2);
  openModal(`
    <header class="modal-head"><div><p class="eyebrow">DESIGN BRIEF / DRAFT</p><h2>${escapeHtml(signal.title)}设计简报</h2><p>这是研究草稿。点击带入后只会更新生图任务草稿，不会自动提交。</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="关闭">×</button></header>
    <div class="modal-body"><div class="brief-grid"><div class="brief-copy"><h3>建议方向</h3><p>为 7-12 岁城市通勤儿童设计一件轻量羽绒服。以清晰的箱型结构和轻机能细节减少臃肿感，颜色以耐穿底色为主，在拉链头或内里加入一处亮色。</p><div class="brief-section"><strong>目标人群</strong><div class="brief-tags"><span>7-12 岁</span><span>上学通勤</span><span>家长决策</span></div></div><div class="brief-section"><strong>设计关键词</strong><div class="brief-tags">${signal.tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join("")}</div></div><div class="brief-section"><strong>需要验证</strong><p>短款长度是否影响寒冷地区的保暖感。可拆结构是否增加儿童操作成本。亮色点缀是否比整件亮色更适合日常穿着。</p></div></div><div><strong class="brief-ref-title">参考图片</strong><div class="brief-references">${references.slice(0, 4).map(image => `<figure><img src="${escapeHtml(image.image)}" alt="${escapeHtml(image.title)}" /><figcaption>${escapeHtml(image.title)}</figcaption></figure>`).join("")}</div></div></div><footer class="brief-footer"><button class="button button-secondary" type="button" data-action="save-brief" data-id="${signal.id}">保存研究简报</button><button class="button button-primary" type="button" data-action="use-brief" data-id="${signal.id}">带入 AI 生图草稿</button></footer></div>`);
}

function openImageDetail(id) {
  const image = allImages().find(item => item.id === id);
  if (!image) return;
  const reviewStatus = reviewStatusFor(image);
  const reviewLabel = reviewStatus === "approved" ? "已复核" : reviewStatus === "rejected" ? "已驳回" : "待审核";
  const analysis = image.analysis?.length ? image.analysis : ["等待 AI 识别与人工标注"];
  const reviewActions = reviewStatus === "pending"
    ? `<footer class="brief-footer review-actions"><button class="button button-secondary" type="button" data-action="review-image" data-id="${image.id}" data-decision="rejected">驳回图片</button><button class="button button-primary" type="button" data-action="review-image" data-id="${image.id}" data-decision="approved">确认研究可用</button></footer>`
    : `<div class="review-result ${reviewStatus}"><strong>${reviewLabel}</strong><span>${reviewStatus === "approved" ? "已通过研究区复核，仍需遵守原始版权范围。" : "已从研究候选中排除，可在审核队列重新处理。"}</span></div>`;
  openModal(`<header class="modal-head"><div><p class="eyebrow">IMAGE RECORD</p><h2>${escapeHtml(image.title)}</h2><p>采集、AI识别和版权状态分开记录，人工确认后才能进入正式素材库。</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="关闭">×</button></header><div class="modal-body"><div class="brief-grid"><div><img src="${escapeHtml(image.image)}" alt="${escapeHtml(image.title)}" class="image-detail-preview" /></div><div class="brief-copy"><div class="review-heading"><h3>采集与分析记录</h3><span class="review-status ${reviewStatus}">${reviewLabel}</span></div><p>${escapeHtml(image.source)} / ${escapeHtml(image.collected || "刚刚导入")}</p><div class="detail-metrics image-detail-metrics"><span><small>AI置信</small><strong>${Number.isFinite(image.aiConfidence) ? image.aiConfidence : "待分析"}</strong></span><span><small>版权</small><strong>${escapeHtml(image.rights)}</strong></span></div><div class="brief-section"><strong>AI识别结论</strong><div class="analysis-list">${analysis.map(item => `<span>${escapeHtml(item)}</span>`).join("")}</div></div><div class="brief-section"><strong>AI建议标签</strong><div class="brief-tags">${image.tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join("")}</div></div><div class="brief-section"><strong>审核边界</strong><p>“研究可用”只代表标签与内容已复核，不代表拥有生产或传播版权。未知或研究参考素材不能直接进入商品图生产。</p></div></div></div>${reviewActions}</div>`);
}

function openImportModal() {
  openModal(`<header class="modal-head"><div><p class="eyebrow">MANUAL IMPORT</p><h2>导入一条来源链接</h2><p>原型只记录链接，不会绕过平台权限批量下载。</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="关闭">×</button></header><div class="modal-body"><form id="import-form"><label class="form-label" for="import-url">图片或网页 URL</label><input class="form-input" id="import-url" name="url" type="url" required placeholder="https://example.com/reference-image" /><label class="form-label" for="import-title">图片名称</label><input class="form-input" id="import-title" name="title" type="text" required placeholder="例如：短款箱型羽绒服" /><p class="form-help">导入后会标记为“未知”，只能用于研究区，确认授权后才能转为生产可用。</p><div class="brief-footer"><button class="button button-secondary" type="button" data-action="close-modal">取消</button><button class="button button-primary" type="submit">保存到研究区</button></div></form></div>`);
}

function handleImport(form) {
  const formData = new FormData(form);
  const item = { id: `import-${Date.now()}`, title: formData.get("title"), image: formData.get("url"), source: "人工导入", rights: "未知", rightsClass: "research", reviewStatus: "pending", tags: ["待标注"], analysis: ["等待 AI 分析"], note: "等待复核", aiConfidence: null, collected: "刚刚导入" };
  state.importedImages.push(item);
  persistPrototypeState();
  closeModal();
  activateView("inspiration");
  renderInspiration();
  showToast("链接已进入研究区，请补充版权状态");
}

function toggleSavedSignal(id) {
  if (state.savedSignals.has(id)) state.savedSignals.delete(id);
  else state.savedSignals.add(id);
  persistPrototypeState();
  renderSignals();
  showToast(state.savedSignals.has(id) ? "信号已保存到研究区" : "已取消保存该信号");
}

function reviewImage(id, decision) {
  const image = allImages().find(item => item.id === id);
  if (!image || !["approved", "rejected"].includes(decision)) return;
  state.imageReviews[id] = decision;
  persistPrototypeState();
  closeModal();
  renderInspiration();
  showToast(decision === "approved" ? "图片已通过研究区复核" : "图片已驳回并从候选中标记排除");
}

function openWorkspaceInfo() {
  openModal(`<header class="modal-head"><div><p class="eyebrow">PROTOTYPE SCOPE</p><h2>演示研究平台</h2><p>这里展示趋势采集、证据分析、图片审核和简报决策的产品闭环。</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="关闭">×</button></header><div class="modal-body"><div class="brief-copy"><div class="brief-section"><strong>当前可用</strong><p>页面筛选、趋势证据详情、灵感图审核、人群简报、采集批次演示和浏览器本地保存。</p></div><div class="brief-section"><strong>仍是演示数据</strong><p>趋势指标、样本量与来源记录用于说明产品结构，不代表已经连接 WGSN、POP趋势、蝶讯或零售平台的实时账户。</p></div><div class="brief-section"><strong>正式接入</strong><p>需要企业授权、来源 API 或订阅导出、任务队列、数据库、用户权限和审计日志。</p></div></div></div>`);
}

document.addEventListener("click", event => {
  const nav = event.target.closest("[data-nav]");
  if (nav) {
    activateView(nav.dataset.nav);
    qs("#primary-navigation")?.classList.remove("is-open");
    qs("[data-action='toggle-mobile-nav']")?.setAttribute("aria-expanded", "false");
    return;
  }
  const actionNode = event.target.closest("[data-action]");
  const action = actionNode?.dataset.action;
  if (!action) return;
  if (action === "close-modal") closeModal();
  if (action === "scan") showToast("已刷新样例信号。正式版会从已授权来源拉取数据。");
  if (action === "run-crawl") runCrawlBatch();
  if (action === "job-detail") openJobDetail(actionNode.dataset.id);
  if (action === "retry-job") retryJob(actionNode.dataset.id);
  if (action === "review-queue") { state.imageReviewFilter = "pending"; activateView("inspiration"); renderInspiration(); showToast(`演示样本中有 ${allImages().filter(image => reviewStatusFor(image) === "pending").length} 张图片等待人工审核`); }
  if (action === "reset-filters") { qsa(".filter-chip").forEach((chip, index) => chip.classList.toggle("is-active", index === 0)); showToast("研究范围已恢复默认"); }
  if (action === "signal-detail") { state.selectedSignal = actionNode.dataset.id; activateView("signals"); }
  if (action === "select-signal") { state.selectedSignal = actionNode.dataset.id; renderSignals(); }
  if (action === "signal-evidence") openSignalEvidence(actionNode.dataset.id);
  if (action === "save-signal") toggleSavedSignal(actionNode.dataset.id);
  if (action === "brief-signal") openBrief(actionNode.dataset.id);
  if (action === "open-brief") openBrief();
  if (action === "toggle-image") { const id = actionNode.dataset.id; state.selectedImages.has(id) ? state.selectedImages.delete(id) : state.selectedImages.add(id); persistPrototypeState(); renderInspiration(); }
  if (action === "remove-image") { state.selectedImages.delete(actionNode.dataset.id); persistPrototypeState(); renderInspiration(); }
  if (action === "image-detail") openImageDetail(actionNode.dataset.id);
  if (action === "review-image") reviewImage(actionNode.dataset.id, actionNode.dataset.decision);
  if (action === "image-tag") { state.imageTag = actionNode.dataset.tag; renderInspiration(); }
  if (action === "import-url") openImportModal();
  if (action === "save-brief") { const signal = signals.find(item => item.id === actionNode.dataset.id) || signals[0]; saveBrief(`${signal.title}设计简报`); closeModal(); showToast("研究简报已保存到当前浏览器"); }
  if (action === "use-brief") { const signal = signals.find(item => item.id === actionNode.dataset.id) || signals[0]; saveBrief(`${signal.title} AI 生图草稿`, "待手动开始"); closeModal(); showToast("已创建生图任务草稿。请在生产端手动开始生成"); }
  if (action === "audience-brief") openAudienceBrief(actionNode.dataset.id);
  if (action === "save-audience-brief") { const audience = audiences.find(item => item.id === actionNode.dataset.id) || audiences[1]; saveBrief(`${audience.title}人群简报`); closeModal(); showToast("人群简报已保存到当前浏览器"); }
  if (action === "briefs") openBriefLibrary();
  if (action === "workspace-info") openWorkspaceInfo();
  if (action === "toggle-mobile-nav") { const menu = qs("#primary-navigation"); const expanded = actionNode.getAttribute("aria-expanded") === "true"; menu?.classList.toggle("is-open", !expanded); actionNode.setAttribute("aria-expanded", String(!expanded)); }
  if (action === "profile") showToast("当前用户：林知夏，内容管理员");
  if (action === "source-help") openModal(`<header class="modal-head"><div><p class="eyebrow">SOURCE POLICY</p><h2>四条接入原则</h2><p>先确认来源边界，再增加自动化程度。</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="关闭">×</button></header><div class="modal-body"><div class="brief-copy"><div class="brief-section"><strong>1. 官方优先</strong><p>趋势和平台数据优先走官方 API、授权导出或合作数据。</p></div><div class="brief-section"><strong>2. 研究与生产分开</strong><p>研究参考图可以帮助判断方向，但不能直接作为生产素材。</p></div><div class="brief-section"><strong>3. 每条证据可追溯</strong><p>来源、时间、作者、版权状态和抓取方式必须进入记录。</p></div><div class="brief-section"><strong>4. 失败可解释</strong><p>来源断开、授权过期或图片不可用时，页面要显示原因和重试入口。</p></div></div><footer class="brief-footer"><button class="button button-primary" type="button" data-action="close-modal">知道了</button></footer></div>`);
});

document.addEventListener("click", event => {
  if (event.target.id === "modal-root") closeModal();
});

document.addEventListener("submit", event => {
  if (event.target.id === "import-form") { event.preventDefault(); handleImport(event.target); }
});

document.addEventListener("input", event => {
  if (event.target.id === "library-search") { state.imageSearch = event.target.value; renderInspiration(); }
  if (event.target.id === "global-search" && event.target.value.trim()) {
    state.imageSearch = event.target.value;
    activateView("inspiration");
    renderInspiration();
  }
});

document.addEventListener("click", event => {
  const tab = event.target.closest("[data-signal-tab]");
  if (tab) { state.signalTab = tab.dataset.signalTab; qsa("[data-signal-tab]").forEach(item => item.classList.toggle("is-active", item === tab)); renderSignals(); }
  const chip = event.target.closest("[data-filter]");
  if (chip) { qsa(".filter-chip").forEach(item => item.classList.toggle("is-active", item === chip)); showToast(`已切换${chip.textContent}研究范围`); }
  const sourceFilter = event.target.closest("[data-source-filter]");
  if (sourceFilter) { state.sourceFilter = sourceFilter.dataset.sourceFilter; qsa("[data-source-filter]").forEach(item => item.classList.toggle("is-active", item === sourceFilter)); renderSources(); }
  const reviewFilter = event.target.closest("[data-review-filter]");
  if (reviewFilter) { state.imageReviewFilter = reviewFilter.dataset.reviewFilter; renderInspiration(); }
});

document.addEventListener("keydown", event => {
  const root = qs("#modal-root");
  if (root.hidden) {
    if (event.key === "Escape") {
      qs("#primary-navigation")?.classList.remove("is-open");
      qs("[data-action='toggle-mobile-nav']")?.setAttribute("aria-expanded", "false");
    }
    return;
  }
  if (event.key === "Escape") {
    event.preventDefault();
    closeModal();
    return;
  }
  if (event.key !== "Tab") return;
  const focusable = qsa('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', root)
    .filter(node => node.offsetParent !== null);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});

restorePrototypeState();
renderOverviewSignals();
renderSignals();
renderInspiration();
renderAudiences();
renderSources();
renderCollectionDashboard();
renderBriefCount();
const initialView = window.location.hash.slice(1);
if (["overview", "signals", "inspiration", "audience", "sources"].includes(initialView)) activateView(initialView);
