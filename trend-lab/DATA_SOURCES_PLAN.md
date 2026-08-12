# 羽绒趋势研究台数据来源规划

更新日期：2026-08-11

## 1. 目标与边界

这个功能不是简单抓取时尚图片，而是把外部趋势、童装市场热度和内部商品表现组合成可追溯证据。

正式版需要回答四个问题：

1. 现在什么设计元素正在升温。
2. 哪些童装商品和款式在市场端持续热门。
3. 哪些趋势适合 7-12 岁城市通勤羽绒服。
4. 哪些图片可以生产使用，哪些只能作为研究参考。

所有来源必须记录更新时间、采集方式、授权状态、原始链接和证据快照。网页榜单只能说明“榜单热度”，不能直接解释为真实销量。

## 2. 推荐的数据源组合

正式版采用五层证据架构。任何趋势至少跨两层重复出现，并通过内部数据或人工复核后，才能从“待验证”升级为“已验证”。

| 证据层 | 推荐来源 | 主要回答 | 首期方式 | 结论边界 |
| --- | --- | --- | --- | --- |
| 需求搜索 | Google Trends Explore、Google Trends BigQuery、Pinterest Trends API | 用户正在搜索什么，哪些词开始升温 | CSV、BigQuery、授权 API | 相对搜索热度，不是绝对需求量 |
| 社交创意 | TikTok Creative Center、自有抖音与小红书品牌后台 | 哪些视觉表达、话题和内容形式扩散更快 | 人工快照、品牌后台导出 | 内容热度，不等于商品销量 |
| 童装零售 | Childrensalon、大众童装站点、自有平台店铺、Google Merchant Reports | 哪些商品、价格带、颜色和尺码持续热门 | 榜单快照、商家 API、授权报告 | 排名和缺码是代理指标 |
| 专业趋势 | Vogue Runway、Pantone、Lyst、WGSN、Future Snoops、Trendstop、Peclers Paris、Trendology、POP 趋势、蝶讯 DICTION、知衣、T100、EDITED、Heuritech | 哪些宏观主题、色彩、材质、童装款式与商业信号正在形成 | 专题快照、报告摘要、商业订阅、授权接口 | 成人时尚方向不能直接外推到童装，商业内容不得越权复制 |
| 内部验证 | SKU、订单、库存、退货、内容表现、自有图片资产 | 外部趋势是否适合品牌、人群和成本 | 内部 API、数据库视图、DAM | 内部表现决定是否进入设计简报 |

### 2.1 推荐的首期组合

1. 内部 SKU、订单、库存、退货与内容表现。
2. Google Trends Explore 固定关键词 CSV，加 BigQuery Rising Query 发现池。
3. Childrensalon 与 4-5 个大众童装站点的人工周快照。
4. Vogue Runway、Pantone、Lyst 的发布后专题卡片。
5. 自有与授权图片资产治理。

Pinterest、Google Merchant Reports、中国平台商家 API 和商业趋势数据放在授权完成后接入。专业趋势平台先完成试用评分和采购优先级，再建立连接器。首期不依赖无人值守网页抓取，也不把来源数量当作系统成熟度。

## 3. 数据源分层

### P0：第一期必须接入

| 来源 | 接入方式 | 主要字段 | 更新频率 | 用途 |
| --- | --- | --- | --- | --- |
| 内部 SKU、订单与内容数据 | 内部 API、数据库视图或 CSV | 销量、售罄率、点击、收藏、转化、退货原因、毛利、素材表现 | 每日 | 判断外部趋势能否落到商品 |
| Google Trends Explore | 固定关键词 CSV 与可引用图表 | 相对搜索指数、地区、相关词、时间序列 | 每周 | 追踪“儿童羽绒服、面包服、轻量羽绒、廓形、颜色、场景”等固定词组 |
| Google Trends BigQuery | 官方公共数据集 | Top 25、Top 25 Rising、国家或地区、刷新日期 | 每日 | 发现新的上升查询，不负责任意关键词的完整历史曲线 |
| Pinterest Trends API | 官方 Trends API，企业授权 | 热门关键词、周/月/年增长、地区、年龄、性别、年度时间序列 | 每周 | 发现视觉风格、颜色和场景词的提前量 |
| 自有与已授权图片 | 对象存储、DAM 或上传 | 图片、来源、版权、标签、色板、廓形、材质、场景 | 实时 | 进入设计简报和后续生图任务 |

Google Trends Trending Now 支持 CSV 与 RSS，内容偏向近期新闻型搜索跃升，适合作为发现池，不能直接当作服装趋势榜。BigQuery 公共集提供 Top 25 与 Rising Query。固定设计关键词仍应通过 Explore CSV 建立周度曲线。

Pinterest Trends API 可返回周、月、年增长率及过去一年的周度相对搜索量，但当前接口只返回“今天”的趋势结果，单次筛选最多返回 50 条，并要求企业、代理或合作伙伴资格及 `trends_read` 权限。

### P1：童装热门与市场验证

| 来源 | 观察内容 | 首期方式 | 正式方式 |
| --- | --- | --- | --- |
| Childrensalon | Boy/Girl Bestsellers、Most Popular 排序、品牌、品类、价格、折扣、年龄段 | 每周人工快照 | 获得授权后半自动采集或采购数据 |
| UNIQLO Kids | Bestseller 标记、外套品类、功能卖点、评分、评价数、价格、尺码 | 每周人工快照 | 合规页面监测或合作数据 |
| Zara Kids | Best Sellers、New In、Jackets/Puffers、颜色、款式、价格 | 每周人工快照 | 合规页面监测或合作数据 |
| H&M Kids、Gap Kids、Nike Kids | Bestsellers、New Arrivals、外套排序、折扣和尺码覆盖 | 每周人工快照 | 视网站条款与授权决定 |
| 淘宝、天猫、京东、抖店自有店铺 | 商品、订单、库存、退款、内容和广告表现 | 官方导出 | 商家授权 API |
| 小红书自有店铺与品牌账号 | 商品、订单、库存、售后和自有内容表现 | 官方导出 | 商家授权 API 或品牌后台 |
| Google Merchant Reports | Best Sellers、相对需求、库存状态、竞争可见度 | 账户报告导出 | 符合资格的 Merchant Center 授权 API |
| 小红书、抖音全平台内容趋势 | 热门关键词、话题、内容形式、地区和人群 | 人工周报 | 官方营销产品、商业合作或授权数据产品 |

童装站点每次快照建议保存：

```text
site
market
category_path
captured_at
rank
product_id
product_name
brand
age_range
gender
price
discount_rate
color_family
silhouette_tags
function_tags
size_availability
bestseller_badge
rating
review_count
source_url
rights_status
```

其中 `rank`、`bestseller_badge` 和 `size_availability` 是观察信号，不等于销量。连续多期排名、尺码缺货速度和跨站点重复出现，才可形成较强的市场热度证据。

淘宝、京东、抖店和小红书开放平台主要服务已授权商家的商品、订单、库存和履约。它们不能直接提供“全平台竞品热门”结论。若需要平台级类目趋势，应采购官方营销洞察、平台合作数据或合规第三方数据产品。

### P1：专业趋势与秀场验证

| 来源 | 主要内容 | 接入方式 | 权利边界 |
| --- | --- | --- | --- |
| Vogue Runway | 最新秀场、季节、城市、品牌、秀评和街拍 | 人工专题快照，记录链接与标签 | 图片默认 `research_only` |
| Pantone Fashion Color Trend Report | 季节色盘、重点色、跨季中性色 | 人工导入报告和色值词典 | 记录报告来源，不把图直接作为生产素材 |
| Lyst Index | 季度热门品牌、热门单品及方法说明 | 季度快照 | 用作大众时尚热度校验，不代表童装市场 |
| WGSN Fashion / Fashion Buying | 消费趋势、季节色彩、设计方向、外套品类和商业时机 | 企业采购后导入报告摘要或授权文件 | 严格按订阅授权范围使用，不复制完整报告 |
| Future Snoops | 青年文化、生活方式、色彩、材料和创意方向 | 企业订阅后按主题导入内部解读 | 原 Fashion Snoops 已更名，童装结论需要单独验证 |
| Trendstop | 季节预测、秀场、街拍、零售、运动和年轻消费方向 | 企业订阅后导入报告元数据和结论 | 记录预测周期，不把预测当作已发生销量 |
| Peclers Paris | 生活方式、消费者趋势、色彩、材质、产品和创意策略 | 采购趋势书或项目服务后人工结构化 | 趋势书图片与版面不进入生产素材库 |
| Trendology | 婴童、大童色彩、印花、面料、廓形和 CAD 方向 | 优先申请试用，每季导入童装专项标签 | 童装相关性最高，先验证羽绒和外套覆盖深度 |
| POP 趋势 | 国内服装色彩、面辅料、单品、图案、细节和廓形 | 商业订阅、人工专题卡片或授权导出 | 只保存内部允许使用的摘要、标签和来源链接 |
| 蝶讯 DICTION | 童装、运动、秀场、色彩、面料、图案、工艺和款式 | 商业订阅后按童装与羽绒专题导入 | 页面图片默认 `research_only`，下载权限不等于生产版权 |
| 知衣 | 服装电商商品、图像属性、趋势分析、选款和设计协同 | 商务确认 API、模型服务或授权导出 | 明确市场范围、样本覆盖和可展示字段后再接入 |
| T100 服装趋势网 | 童装、羽绒、品牌、色彩、面料、图案和细节 | 商业订阅后建立周度专题快照 | 作为国内设计情报，不直接解释为销量 |
| EDITED | 竞品零售、价格、上新、折扣、售罄和商品结构 | 企业采购 | 不使用未授权网页抓取替代数据产品 |
| Heuritech | 社交图像趋势、颜色和款式预测 | 企业采购 | 用于趋势量化和中长期预测 |

#### 专业平台采购优先级

| 优先级 | 平台组合 | 原因 | 试用验收 |
| --- | --- | --- | --- |
| A | Trendology、POP 趋势、蝶讯 DICTION、T100 | 与童装、羽绒款式和国内落地最接近 | 能否连续输出童装外套的色彩、廓形、面料和细节标签 |
| A | WGSN | 建立跨季宏观方向、消费主题和品类时机 | 能否提前 12 个月以上形成可执行的儿童羽绒主题 |
| B | 知衣、EDITED、Heuritech | 补充电商、零售与社交视觉量化 | 是否有可授权字段可与内部 SKU、价格和图像属性连接 |
| B | Future Snoops、Trendstop、Peclers Paris | 扩充全球创意前瞻和主题差异 | 是否提供 WGSN 之外的独立信号，而非内容重复 |

采购不以平台数量为目标。每个平台用同一张试用评分表评估童装相关性、羽绒深度、预测提前量、中国市场适配、可导出字段、图片权利、接口能力和年费成本。

### P2：灵感素材补充

Pexels、Unsplash 等官方图片 API 只用于场景、材质和氛围参考。素材必须保留作者、来源链接和 API 使用要求，不能替代品牌自有生产素材。

## 4. 三种采集模式

### 自动连接器

- 内部商品、订单和内容 API。
- Google Trends BigQuery Rising Query 发现池。
- Google Trends Trending Now RSS 发现池。
- Pinterest Trends API。
- 淘宝、京东、抖店等已授权自有店铺 API。
- Google Merchant Reports（符合账户资格时）。

### 半自动快照

- Google Trends Explore 固定关键词 CSV。
- TikTok Creative Center 趋势页面。
- Vogue Runway、Pantone、Lyst 报告。
- Childrensalon、UNIQLO Kids、Zara Kids 等童装榜单。

研究员选择市场、品类和时间窗口，系统保存榜单字段、页面链接、采集时间和页面截图。首期不做无人值守全站抓取。

### 商业数据导入

- 全球前瞻：WGSN、Future Snoops、Trendstop、Peclers Paris。
- 童装专项：Trendology。
- 国内设计情报：POP 趋势、蝶讯 DICTION、T100。
- 电商与数据验证：知衣、EDITED、Heuritech。
- 其他经法务和采购确认的数据服务。

支持 CSV、XLSX、JSON 或供应商 API。连接器必须记录合同编号、授权期限和允许展示的字段范围。

## 5. 趋势词典

建议先维护一个中英文设计词典，把站点语言映射到统一标签：

```text
category: down jacket / puffer / parka / padded jacket / 羽绒服 / 棉服
silhouette: relaxed / cocoon / boxy / cropped / longline / 松弛 / 茧型 / 短款
construction: baffle / seamless / quilting / detachable / 分仓 / 绗缝 / 可拆卸
function: lightweight / washable / waterproof / reflective / 轻量 / 可机洗 / 防水
color: cobalt / ice blue / charcoal / oatmeal / orange / 钴蓝 / 冰蓝 / 炭黑
scene: school / commute / outdoor / travel / 校园 / 通勤 / 户外
audience: toddler / kids / tween / teen / 幼童 / 儿童 / 大童 / 青少年
```

所有来源进入统一词典后再统计，避免把 `puffer`、`down parka` 和“羽绒外套”当成三个独立趋势。

## 6. 指标口径

### 趋势信号分数

```text
signal_score = 30% 内部商品表现
             + 25% 搜索和社交增长
             + 20% 童装市场热度
             + 15% 秀场和时尚报告出现频率
             + 10% 来源多样性与新鲜度
```

### 童装市场热度

```text
retail_heat = 35% 榜单排名持续性
            + 25% 尺码缺货或售罄变化
            + 20% 跨站点重复出现
            + 10% 新品与上新频率
            + 10% 评价、折扣和价格带变化
```

若没有授权库存或销量数据，`retail_heat` 必须标记为“代理指标”，不能显示为销售指数。

### 置信度

`confidence` 独立于热度分数，由来源数量、来源独立性、时间连续性、授权等级和人工复核状态决定。单一网页或单期榜单只能标记为“待验证”。

建议把置信度拆成可解释字段：

```text
confidence = 30% 来源独立性
           + 25% 时间连续性
           + 20% 数据新鲜度
           + 15% 授权与可追溯性
           + 10% 人工复核状态
```

页面同时展示热度、置信度和适配度，不能只给一个总分：

- `heat`：市场或内容是否升温。
- `confidence`：证据是否足够可靠。
- `fit`：是否适合品牌、目标年龄、场景、成本和供应链。

高热度、低置信度的信号进入观察池。高热度、高置信度但低适配度的信号只进入研究库，不自动生成设计任务。

## 7. 数据处理链路

```text
连接器 / 文件导入 / 人工快照
  -> 原始证据区 raw_evidence
  -> 去重与内容哈希
  -> 词典映射和视觉标签
  -> 周度指标快照 metric_snapshot
  -> 趋势信号 trend_signal
  -> 人工复核与发布
  -> 首页图表、灵感板和设计简报
```

图片分析可生成颜色占比、廓形、绗缝方式、长度、面料光泽和场景标签，但原图的授权状态不会因为 AI 分析而改变。

## 8. 统一来源记录

```text
source_id
source_group
source_name
source_url
market
captured_at
published_at
query_or_import_method
author_or_brand
raw_metric
normalized_metric
license_or_rights_status
preview_url / storage_key
content_hash
review_status
connector_run_id
```

图片版权状态固定为：

```text
owned          自有，可进入生产候选
licensed       已授权，按授权范围使用
research_only  研究参考，不可直接生产
unknown        未确认，只能留在隔离区
blocked        禁止使用，不进入检索结果
```

## 9. 更新节奏

| 数据 | 建议频率 |
| --- | --- |
| 内部销售、库存、内容表现 | 每日 |
| Google Trends | 每日拉取，周度聚合 |
| Pinterest Trends | 每周 |
| TikTok Creative Center | 每周人工快照 |
| 童装热门和畅销榜 | 旺季每周 2 次，常规每周 1 次 |
| Google Merchant Reports | 每周，按账户可用性 |
| Vogue Runway | 时装周期间每日，其他时间每周 |
| Pantone、Lyst 与专业趋势报告 | 报告发布后入库 |
| WGSN、Future Snoops、Trendstop、Peclers Paris、Trendology | 按订阅和报告发布频率 |
| POP 趋势、蝶讯 DICTION、知衣、T100、EDITED、Heuritech | 按合同、授权导出和接口频率 |

## 10. MVP 实施顺序

### 验收口径

| 能力 | 第一期验收标准 |
| --- | --- |
| 来源登记 | 每条证据都有来源 URL、采集时间、采集方式、市场、权利状态和内容哈希 |
| 固定词追踪 | 至少维护 30 个中英文羽绒服关键词，每周生成可比较曲线 |
| 童装快照 | 至少覆盖 5 个站点，连续 4 周保存排名、价格、颜色和尺码状态 |
| 趋势信号 | 每条已发布信号至少包含 2 个独立来源和 1 条内部或人工验证证据 |
| 图片治理 | 未确认版权图片不能导出，不能自动进入生图任务 |
| 失败状态 | 授权过期、页面变化、字段缺失和重复内容均可在连接器运行记录中解释 |

### 第一期：2-3 周

1. 内部 SKU CSV/API。
2. Google Trends CSV、RSS 或 BigQuery。
3. Childrensalon、UNIQLO Kids、Zara Kids 人工周快照。
4. Vogue、Pantone、Lyst 报告卡片。
5. 统一词典、证据表、版权状态和首页周度图表。
6. 来源连接器运行记录、失败原因和人工复核队列。

### 第二期：3-5 周

1. Pinterest Trends API 申请与连接器。
2. 淘宝、京东、抖店自有店铺授权。
3. 自动词典映射、图片色板和廓形标签。
4. 趋势证据详情页和置信度解释。
5. Google Merchant Reports 资格核验与连接器（适用时）。

### 第三期：采购后

1. 按试用评分接入 WGSN、Future Snoops、Trendstop、Peclers Paris、Trendology、POP 趋势、蝶讯 DICTION、知衣、T100、EDITED、Heuritech。
2. 多市场和多季节预测。
3. 竞品价格、上新、售罄与内部销售联动。

## 11. 正式版接口草案

```text
GET  /api/v1/trend-signals
GET  /api/v1/trend-signals/:id/evidence
GET  /api/v1/trend-signals/series
GET  /api/v1/retail-rankings
POST /api/v1/retail-snapshots
POST /api/v1/inspiration/import-url
GET  /api/v1/inspiration/assets
POST /api/v1/inspiration/assets/:id/analyze
POST /api/v1/design-briefs
POST /api/v1/design-briefs/:id/use-as-draft
GET  /api/v1/source-connectors
POST /api/v1/source-connectors/:id/sync
GET  /api/v1/source-connectors/:id/runs
```

`use-as-draft` 只更新 AI 生图任务草稿，不能直接触发生成。

## 12. 合规原则

- 不默认批量抓取时尚网站、童装网站、淘宝、京东、小红书、抖音或 Pinterest 网页 HTML。
- 自动连接前检查网站条款、robots 规则、接口许可和合同范围。
- 时尚媒体与零售网站图片默认标记为 `research_only`。
- 不把搜索结果页图片 URL 当成永久素材地址。
- 不在浏览器端保存 API Key、OAuth Secret 或完整凭证。
- 不用单一平台点赞数或单次榜单排名作为趋势结论。
- 所有导入、版权状态变更、发布、导出和带入生图都写入审计事件。
- 商家 API 仅用于已授权账户，不推断或展示未授权竞品的交易明细。
- 榜单快照保存原页面时间与截图，页面改版后停止自动解析并进入人工复核。

## 13. 官方参考

- Google Trends CSV、RSS 与引用说明：<https://support.google.com/trends/answer/4365538>
- Google Trends Trending Now：<https://support.google.com/trends/answer/3076011>
- Google Trends BigQuery 数据集：<https://support.google.com/trends/answer/12764470>
- Pinterest Trends API：<https://developers.pinterest.com/docs/analytics-and-reports/trends/>
- Pinterest API 限流与 `trends_read`：<https://developers.pinterest.com/docs/reference/rate-limits/>
- TikTok Creative Center Trends：<https://ads.tiktok.com/help/article/how-to-use-trends>
- Vogue Runway 最新秀场：<https://www.vogue.com/fashion-shows/latest-shows>
- Pantone Fashion Color Trend Report：<https://www.pantone.com/uk/en-gb/articles/fashion-color-trend-report/new-york-fashion-week-autumn-winter-2026>
- Lyst Index：<https://www.lyst.com/data/the-lyst-index/>
- WGSN：<https://www.wgsn.com/en/wgsn>
- WGSN Fashion Buying：<https://www.wgsn.com/en/wgsn-fashion-buying>
- Future Snoops：<https://www.futuresnoops.com/en/discover/fashion-snoops-is-now-future-snoops>
- Trendstop：<https://www.trendstop.com/overview/>
- Peclers Paris：<https://www.peclersparis.com/en/>
- Trendology：<https://trendologybyjz.com/about/?v=b6bb43df4525>
- POP 趋势：<https://www.pop-fashion.com/service_menu>
- 蝶讯 DICTION：<https://www.diexun.com/>
- 知衣：<https://www.zhiyitech.cn/home>
- T100 服装趋势网：<https://bj.t100.cn/>
- Heuritech：<https://heuritech.com/>
- EDITED：<https://edited.com/>
- Childrensalon Boy Bestsellers：<https://www.childrensalon.com/boy/bestsellers>
- Childrensalon Best Sellers：<https://www.childrensalon.com/best-sellers>
- UNIQLO Kids Jackets & Parkas：<https://www.uniqlo.com/us/en/kids/outerwear-and-blazers/jackets-and-parkas>
- Google Merchant Reports：<https://developers.google.com/merchant/api/guides/reports/overview>
- 淘宝开放平台商品 API：<https://developer.alibaba.com/docs/api.htm?apiId=10>
- 京东 API 调用指南：<https://help.jd.com/oapihelp/question-460.html>
- 抖店开放平台：<https://op.jinritemai.com/>
- 小红书开放平台：<https://school.xiaohongshu.com/en/open/index.html>
