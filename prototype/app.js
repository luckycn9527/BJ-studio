const root = document.getElementById('view-root');
const modalRoot = document.getElementById('modal-root');
const toastRegion = document.getElementById('toast-region');
const breadcrumb = document.getElementById('breadcrumb-current');

window.addEventListener('flykid-store-error', event => {
  const message = event.detail?.message || '本地持久化失败，请勿刷新页面并检查浏览器存储空间。';
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i data-lucide="database-zap"></i><span>${message}</span>`;
  toastRegion.appendChild(toast);
  window.lucide?.createIcons?.();
  window.setTimeout(() => toast.remove(), 9000);
});

const images = {
  lime: './assets/products/jacket-lime.jpg',
  blue: './assets/products/jacket-cobalt.jpg',
  coral: './assets/products/jacket-coral.jpg',
  night: './assets/products/jacket-night.jpg',
  productTop: './assets/products/product-knit-top.jpg',
  productBottom: './assets/products/product-cargo-bottom.jpg',
  productVest: './assets/products/product-quilted-vest.jpg',
  productAccessory: './assets/products/product-knit-scarf.jpg',
  scene: './assets/scenes/snow-scene.jpg',
  studioGray: './assets/scenes/studio-gray.jpg',
  cityWinter: './assets/scenes/city-winter.jpg',
  modelBoySmall: './assets/models/model-boy-small-front.jpg',
  modelGirlSmall: './assets/models/model-girl-small-natural.jpg',
  modelBoyMiddle: './assets/models/model-boy-middle-pocket.jpg',
  modelGirlMiddle: './assets/models/model-girl-middle-side.jpg',
  modelBoyOlder: './assets/models/model-boy-older-sport.jpg',
  modelGirlOlder: './assets/models/model-girl-older-urban.jpg',
  modelBoyStudioFront: './assets/models/model-boy-8-front-studio-v2.png',
  modelGirlStudio45: './assets/models/model-girl-9-45-studio-v2.png',
  modelBoyStudioWalk: './assets/models/model-boy-12-walk-studio-v2.png',
  modelGirlStudioSide: './assets/models/model-girl-12-side-studio-v2.png',
  modelIvanLookPlan: './assets/look-plan/model-ivan.jpg',
  modelKamilaLookPlan: './assets/look-plan/model-kamila.jpg',
  modelIvanMaster: './assets/look-plan/model-ivan-master-v2.jpg',
  modelKamilaMaster: './assets/look-plan/model-kamila-master-v2.jpg',
  stylingIvanT6059: './assets/look-plan/t6059-boy-selected-look.jpg',
  stylingKamilaT6059: './assets/look-plan/t6059-girl-selected-look.jpg',
  tryonLime: './assets/models/demo-result-western-tryon.webp',
  demoSource: './assets/products/demo-source-lime-jacket.webp',
  demoWhite: './assets/products/demo-result-white.webp',
  demoTryon: './assets/models/demo-result-western-tryon.webp',
  demoScene: './assets/scenes/demo-result-western-snow.webp',
  demoDetail: './assets/products/demo-result-detail.webp'
};

const createModes = [
  {
    id: 'white',
    title: '商品白底图',
    type: '标准白底图',
    icon: 'scan-line',
    description: '上传一张必填主图和少量局部参考，严格锁定版型与颜色，生成一张正面静物白底图。',
    template: '标准白底图 02',
    workflow: '单款白底图生成与修复',
    ratio: '3:4',
    composition: ['正面居中'],
    result: images.demoWhite,
    outcome: '单张正面静物图 · 主图硬锁定 · 可按意见再次修复',
    apiProvider: 'Kie.ai',
    apiModel: 'gpt-image-2-image-to-image'
  },
  {
    id: 'tryon',
    title: '模特上身图',
    type: '模特上身图',
    icon: 'person-standing',
    description: '选择欧美数字童模，按拉链、敞开全身或敞开半身套组生成标准 LOOK。',
    template: '欧美童模上身 01',
    workflow: '欧美童模上身',
    ratio: '3:4',
    composition: ['正面站姿', '三分构图'],
    result: images.demoTryon,
    outcome: '拉链 6 张 / 敞开全身 5 张 / 敞开半身 5 张',
    apiProvider: 'Kie.ai',
    apiModel: 'gpt-image-2-image-to-image'
  },
  {
    id: 'scene',
    title: '场景主图',
    type: '活动场景图',
    icon: 'image',
    description: '使用欧美童模把商品放入冬季场景，同时控制构图、安全区与渠道比例。',
    template: '雪地场景主图 01',
    workflow: '冬季场景主图',
    ratio: '1:1',
    composition: ['三分构图', '场景陈列'],
    result: images.demoScene,
    outcome: '欧美童模 / 冬季氛围 / 安全留白'
  },
  {
    id: 'detail',
    title: '口袋内衬特写',
    type: '详情图模块',
    icon: 'layout-template',
    description: '输入服装模特图、口袋内衬材质图和拉出内衬动作模板，按真实口袋结构生成右侧留白的单张细节特写。',
    template: '口袋内衬拉出特写 01',
    workflow: '口袋内衬特写工作流',
    ratio: '3:4',
    composition: ['模板构图细节特写'],
    result: images.demoDetail,
    outcome: '真实口袋结构 / 内衬材质精确复刻 / 拉出动作 / 右侧留白',
    apiProvider: 'Kie.ai',
    apiModel: 'google/nano-banana-edit'
  },
  {
    id: 'product-detail-image',
    title: '产品细节图',
    type: '产品细节图',
    icon: 'scan-search',
    description: '把上传图中的真实服装局部转成俯视平铺在白色桌面上的纯商品细节图，不保留人物。',
    template: '平铺静物产品细节 01',
    workflow: '产品细节图套组生产',
    ratio: '3:4',
    composition: ['90° 俯视白桌平铺'],
    result: './assets/product-detail/flatlay-detail-example.png?v=2',
    outcome: '最多上传 8 张 / 逐张选择是否生成 / 模型可选',
    apiProvider: 'Kie.ai',
    apiModel: 'gpt-image-2-image-to-image'
  },
  {
    id: 'product-detail',
    title: '产品详情页',
    type: '产品详情页',
    icon: 'panels-top-left',
    description: '按雪中飞 KIDS 淘系详情页顺序，生成首屏、核心卖点、工艺功能、参数尺码与模特展示模块。',
    template: '雪中飞 KIDS 羽绒服详情页 01',
    workflow: '淘系产品详情页生产',
    ratio: '3:4',
    composition: ['790px 纵向模块'],
    result: images.demoDetail,
    outcome: '12 个可选模块 / GPT Image 2 优先 / 事实参数不虚构',
    apiProvider: 'Kie.ai',
    apiModel: 'gpt-image-2-image-to-image'
  }
];

const PRODUCT_DETAIL_IMAGE_MODULES = [
  {
    id: 'whole-garment', order: 1, title: '整件平铺展示', icon: 'shirt', default: true,
    prompt: '按照参考文件中的整件商品展示方式，只展示当前原图中从帽领到下摆、两侧袖子都清楚可见的真实整件羽绒服。衣身、袖子、帽领或立领、门襟、口袋、绗线、下摆和整体比例必须准确。若整件轮廓或任一主要部件被人物遮挡、裁掉或看不清，则该原图不适合生成整件平铺，不得猜测补全。',
    shot: '全景俯视平铺。完整商品是唯一主体，不能用局部特写代替整件展示。',
    composition: '整件高度约占画面 72%–78%，视觉中心落在衣身中轴；帽顶、左右袖口、侧缝和下摆全部完整入镜，四周各保留约 10%–14% 连续白桌安全留白。门襟大致竖直，左右袖自然舒展但不得为追求绝对对称而改版；不得贴边、截断、倾斜失衡、缩成小物或留下过量空白。',
    beautify: '像专业静物造型师一样轻柔整理整件：均匀铺展衣身和袖子、扶正帽领与门襟、恢复自然饱满填充、抚平非结构性乱褶，使轮廓利落有型；保留真实结构转折和极少自然微褶。',
    reject: '不得缺袖、粘连袖身、左右长度异常、衣身歪斜、下摆波浪、门襟弯曲、帽领塌陷、边缘融入背景或出现任何重复部件。'
  },
  {
    id: 'hood-collar', order: 2, title: '帽子 / 高领', icon: 'scan-face', default: true,
    prompt: '按照参考文件中的帽领特写展示真实帽子、帽口、帽腔、立领或高领及其与门襟的连接。保持帽体体积、领高、开口轮廓、包边、抽绳或扣件、绗线与内里准确；无帽款不得新增帽子，立领不得改成帽子。',
    shot: '中近景结构特写。必须看清帽领主体，也必须保留它与肩部、门襟上端的真实连接。',
    composition: '帽子或高领约占画面 65%–78%，开口与中心拉链位于稳定视觉轴；完整展示帽口/领口上沿、内腔、两侧连接和至少一段肩颈裁片。下半身无关区域应克制裁掉，但不得切断帽口、领尖、抽绳出口或拉链头。',
    beautify: '扶起真实帽体或高领的柔软支撑，整理开口曲线、包边和内里，使体积饱满、边缘清洁、层次可读；只消除压瘪和杂乱折痕，不把软帽修成硬壳。',
    reject: '不得出现多层假领、封死帽腔、帽口左右结构错位、拉链穿透、内外层粘连、凭空增加帽绳/按扣或把立领误做成帽子。'
  },
  {
    id: 'cuff-sleeve', order: 3, title: '袖口 / 袖套', icon: 'scan-search', default: true,
    prompt: '按照参考文件中的袖口平铺特写展示真实袖口、内层袖套或防风收口。保持袖口形状、松紧或罗纹结构、内外层关系、包边宽度、褶量、缝线、拼接和与袖身连接准确，不新增原图中不存在的袖套、魔术贴或扣件。',
    shot: '近景产品特写。以完整袖口为主，带出一段足够判断连接结构的袖身。',
    composition: '袖口及相邻袖身约占画面 68%–82%，袖身可沿 20°–35° 轻微对角线自然展开；完整显示袖口开口、内外层、包边/罗纹、收口宽度和连接缝，四周留有洁净白桌。不得只截取一小块布，也不得让开口或袖端出画。',
    beautify: '轻柔整理袖筒和收口，使包边顺直、罗纹均匀、填充饱满、内外层分离清楚；减少无意义堆褶，但保留松紧结构应有的均匀细褶。',
    reject: '不得生成第二只袖口、漂浮内袖、畸形椭圆开口、罗纹断裂、松紧褶数量突变、缝线悬空、袖口融化或新增魔术贴/扣件。'
  },
  {
    id: 'zipper-hardware', order: 4, title: '拉链 / 拉头', icon: 'scan-line', default: true,
    prompt: '按照参考文件中的拉链五金特写展示真实主拉链、口袋拉链、拉头、拉片、拉链牙、布带和门襟。保持五金款式、品牌压印、数量、颜色、比例、开合状态及周边绗线准确；只有原图明确为双向拉链时才展示双拉头。',
    shot: '微距五金特写。拉头必须成为绝对焦点，同时展示足够长度的拉链牙、布带和周边门襟。',
    composition: '拉链轴线可竖直或以 25°–40° 稳定对角线贯穿画面；完整拉头与拉片位于视觉焦点，拉链及周边结构约占画面 70%–85%，至少保留拉头上下各一段连续链牙和两侧门襟。不得把拉片、品牌压印或关键连接点裁掉。',
    beautify: '精确对焦五金边缘、链牙节奏和真实压印，清理灰尘、指纹、杂乱反光与轻微毛边；使用狭长但柔和的受控高光表现材质，不改变金属/树脂本色和磨损状态。',
    reject: '不得出现双重拉头、缺齿/多齿、链牙错扣、左右布带不连续、拉片穿模、五金融化、虚构压印、镜像 Logo、过曝高光或黑死反射。'
  },
  {
    id: 'pocket-structure', order: 5, title: '口袋结构', icon: 'scan-search', default: true,
    prompt: '按照参考文件中的口袋局部展示真实口袋。保持袋型、开口方向、袋唇或袋盖、包边、拉链、缝线以及与绗线、侧缝和下摆的关系，不新增第二个口袋，不改变开合结构。',
    shot: '近景结构特写。完整口袋开口是主体，并保留能说明其位置与做法的周边裁片。',
    composition: '口袋及周边结构约占画面 65%–80%，完整展示开口两端、袋唇/袋盖/拉链、包边和连接缝，并在四周保留约 15%–22% 衣身上下文。可按真实方向横向、纵向或斜向构图，不得为了摆正而改变口袋角度。',
    beautify: '整理袋口边缘、包边、门襟和周围填充，使线条干净、开口清晰、面片饱满；清除浮尘、线头和非结构性压痕，但不得把真实开口封死或扩大。',
    reject: '不得复制第二个口袋、改变开口方向、生成假拉链/假袋盖、封住袋口、让袋唇厚度突变、缝线断裂或使口袋与绗线/侧缝关系错位。'
  },
  {
    id: 'quilting-stitching', order: 6, title: '绗线 / 缝线', icon: 'route', default: true,
    prompt: '按照参考文件中的 V 字绗线、分格和压线特写展示真实缝线、双针压线、绗线或裁片交汇。逐条保持线迹数量、间距、方向、弧度、起止位置、线色和裁片边界，不新增装饰线或改变绗线分区。',
    shot: '近距离工艺特写。重点是 2–4 个完整绗格、双针线或一个关键裁片交汇，线迹必须可逐条检查。',
    composition: '目标工艺区域约占画面 75%–88%；选择能完整说明 V 字、弧线、平行线或裁片交汇的一段，不把关键起止点切在边缘。让主要线迹沿稳定对角线或水平/竖直节奏展开，周边保留少量真实填充面。',
    beautify: '提高准确对焦和局部微对比，让针脚、线色、间距和面料起伏清晰；整理绗格为均匀自然饱满，只清除与工艺无关的乱褶、浮线和灰尘。',
    reject: '不得断线、双线并成单线、针距跳变、线迹扭曲、缝线漂浮、绗格数量改变、交汇点错位、出现莫尔纹、锯齿、过锐光晕或重复贴图。'
  },
  {
    id: 'logo-badge', order: 7, title: 'Logo / 徽标', icon: 'badge-check', default: true,
    prompt: '按照参考文件中的旗形标与品牌标特写，只展示当前原图中完整、正面、清楚可辨的主 Logo、胸标、袖标或布章。保持原始图形、字形、颜色、材质、比例、朝向、位置和固定方式，不重写、不拼错、不替换品牌，也不把胸标移动到其他部位；源图文字不够清楚时不得猜字或生成该项。',
    shot: '微距标识特写。Logo/徽标完整清晰，同时保留少量服装面片来证明真实固定位置和材质关系。',
    composition: '标识主体约占画面 35%–55%，位于视觉中心或三分线焦点，四周保留足够同一块真实面料和完整固定边缘；标识正向、平整、焦平面一致，不贴边、不裁字、不让无关五金抢焦点。',
    beautify: '只做准确对焦、轻微透视校正、除尘和边缘清洁，保留刺绣针脚、胶章、织标、印花或金属牌的真实质感；禁止把低清文字“美化”为模型重写的假字。',
    reject: '任何错字、漏字、多字、乱码、镜像、字形变化、图形变形、颜色漂移、边框缺口、针脚融化、标识复制、位置迁移或悬浮都视为废片。'
  },
  {
    id: 'drawstring-adjuster', order: 8, title: '抽绳 / 调节扣', icon: 'route', default: true,
    prompt: '按照参考文件中的下摆抽绳特写展示真实抽绳、绳头、调节扣、扣眼和穿出位置。保持数量、颜色、材质、长度关系和连接结构真实，不新增原图中不存在的抽绳、五金或孔位。',
    shot: '微距辅料特写。必须完整呈现从真实穿出口到调节扣、绳段和绳头的连续连接。',
    composition: '整套抽绳系统约占画面 55%–75%，沿真实受力方向自然形成简洁曲线或轻微对角线；扣眼、调节扣、绳头全部在画内，周边保留一段下摆/帽口面片说明安装位置。不得让绳段无故出画或盘成杂乱线团。',
    beautify: '整理绳路和调节扣朝向，消除打结、交叉遮挡、毛边和杂乱阴影，使编织纹、孔位和连接点清晰；保留真实柔软度和轻微自然弧度。',
    reject: '不得多绳少绳、绳子穿模、悬空、断开、无限延长、扣件孔数错误、绳头复制、出口错位、五金融化或凭空增加孔位。'
  },
  {
    id: 'inner-strap', order: 9, title: '内置背带', icon: 'unfold-horizontal', default: true,
    prompt: '按照参考文件中的隐藏背负系统特写，仅在当前参考图明确存在内置背带时展示。保持背带数量、宽度、材质、Logo 压纹、固定点和与内里的连接真实；不得凭文字或品类常识新增背带。',
    shot: '中近景内部结构特写。完整背带系统和固定方式是主体，必须同时看清内里与连接点。',
    composition: '打开并平铺真实内里，背带系统约占画面 65%–82%；若原图有两根背带，应完整展示两根及上/下固定点，形成干净有秩序的纵向或轻微 S 形布局；若只有单侧可见，只拍有证据的一侧，不镜像补齐。',
    beautify: '顺平内里和背带，理顺织带走向，使宽度、织纹、压纹和缝合固定点清晰；减少折叠堆压与遮挡，但保留柔软织带应有的自然弧度。',
    reject: '不得新增背带、镜像凑成双肩、改变固定点、让织带穿过内里、宽度忽粗忽细、生成断裂接缝、错误 Logo、悬浮扣具或混入外部道具。'
  },
  {
    id: 'fabric-texture', order: 10, title: '面料质感', icon: 'swatch-book', default: true,
    prompt: '按照参考文件中的面料微距图展示当前商品真实织纹、厚薄、光泽、细腻度、填充体积和自然起伏。画面强调质感清晰、光感有层次，允许极少细微自然褶皱但不能修得过度，不把羽绒拍扁或做成塑料表面。',
    shot: '微距材质特写。连续面料大面铺满视野，真实微观纹理与柔和曲面是唯一视觉内容。',
    composition: '真实面料覆盖画面约 88%–96%，选择一块光线与对焦最稳定的连续面片；可保留一条真实绗线或裁片边缘辅助说明填充厚度，但不得让拉链、Logo、杂物或大片白桌抢占画面。焦平面覆盖主要材质区域。',
    beautify: '只提升准确对焦、细腻微反差和宽柔光泽层次，清除灰尘、毛屑、污点、噪点与压缩痕迹；让面片自然偏饱满且近乎平整，保留原图真实细密纹理，不人工增加“质感纹”。',
    reject: '不得出现粗糙颗粒、假织纹、重复贴图、摩尔纹、塑料油亮、蜡感、磨砂化、纹理方向跳变、过度锐化、降噪糊面、色块或材质跨缝线污染。'
  },
  {
    id: 'water-repellent', order: 11, title: '防泼水效果', icon: 'droplets', default: true,
    prompt: '按照参考文件中的水珠面料特写，只在当前参考图或运营提供的真实证据明确支持防泼水时展示水珠停留在面料表面的效果。保持真实织纹、涂层质感、水珠大小层次和受光状态；没有证据时不得生成，不得输出任何功能文字或检测结论。',
    shot: '微距功能表现特写。连续面料铺满画面，少量独立水珠与真实材质同时清晰，不做夸张泼水瞬间。',
    composition: '面料覆盖画面约 88%–96%，水珠集中在中部与三分线区域，使用 6–14 颗大小有层次、互不粘连的静止水珠；可保留一条真实缝线或绗线作为结构参照，但不得出现水流、飞溅、容器、手或实验道具。',
    beautify: '水珠边缘清楚、透明、折射克制，只有柔和点状高光和贴合曲面的细小接触阴影；面料颜色、细密织纹、涂层光泽和饱满度仍与原图一致，背景与材质干净无污渍。',
    reject: '不得生成果冻珠、玻璃球、气泡、水银珠、悬浮水滴、重复排列、水珠穿透面料、过曝亮斑、虚假水流/飞溅，也不得输出文字、图标、检测数据或防水结论。'
  },
  {
    id: 'custom-detail', order: 12, title: '其他参考内细节', icon: 'sparkles', default: false,
    prompt: '只展示用户逐图指定、在当前原图清楚可见且符合参考文件拍摄语言的真实结构局部。保持轮廓、数量、位置、连接关系、缝线、辅料、材质、颜色和使用状态准确；不得把文字标签当成补画结构的许可。',
    shot: '按目标尺寸自适应：小五金/标识用微距，单一结构部件用近景，需说明连接关系的部件用中近景；绝不以无关整件远景稀释目标。',
    composition: '让指定细节占画面约 60%–82%；目标越小，放大越充分，同时保留 15%–25% 真实商品上下文说明位置与连接。关键轮廓、起止点、开口、固定点和必要文字必须完整入镜，构图稳定、简洁、无多余内容。',
    beautify: '只做不改变商品事实的专业静物整理：摆正、顺平、除尘、去毛屑、降低非结构性乱褶、优化准确对焦和柔和层次光；根据材质分别保留金属、织物、胶章或树脂件的真实触感。',
    reject: '不得凭名称创造结构，不得裁掉关键连接点，不得复制、镜像、融化、穿模、错字、错色、错材质或混入任何与指定细节无关的商品部件。'
  },
  { id: 'cuff', order: 90, title: '袖口', icon: 'scan-search', default: false, hidden: true, prompt: '兼容旧任务。只展示参考图中清楚可见的真实袖口，保持收口、包边、缝线与袖身连接准确。' },
  { id: 'collar', order: 91, title: '领口 / 门襟', icon: 'scan-face', default: false, hidden: true, prompt: '兼容旧任务。只展示参考图中清楚可见的真实领口或门襟。' },
  { id: 'zipper', order: 92, title: '拉链', icon: 'scan-line', default: false, hidden: true, prompt: '兼容旧任务。只展示参考图中清楚可见的真实拉链。' },
  { id: 'stitching', order: 93, title: '缝线 / 压线', icon: 'route', default: false, hidden: true, prompt: '兼容旧任务。只展示参考图中清楚可见的真实缝线。' },
  { id: 'pocket', order: 94, title: '口袋', icon: 'scan-search', default: false, hidden: true, prompt: '兼容旧任务。只展示参考图中清楚可见的真实口袋。' },
  { id: 'logo', order: 95, title: 'Logo', icon: 'badge', default: false, hidden: true, prompt: '兼容旧任务。只展示参考图中清楚可见的真实 Logo。' },
  { id: 'sleeve-logo', order: 96, title: '袖标 Logo', icon: 'badge-check', default: false, hidden: true, prompt: '兼容旧任务。只展示参考图中清楚可见的真实袖标 Logo。' },
  { id: 'hem', order: 97, title: '下摆 / 罗纹', icon: 'align-end-horizontal', default: false, hidden: true, prompt: '兼容旧任务。只展示参考图中清楚可见的真实下摆、罗纹、包边或收口，保持下摆宽度、轮廓、内外层、松紧褶、缝线和与衣身的连接准确。', shot: '近景结构特写。完整下摆或罗纹收口为主体，并带出一段相邻衣身。', composition: '下摆/罗纹及相邻衣身约占画面 65%–80%，完整显示一段连续下摆边缘、两端关键连接或一个明确收口转折；按真实方向水平或轻微对角展开，不能裁断包边、抽绳出口或侧缝连接。', beautify: '顺平下摆边缘与相邻面片，使罗纹纹路、包边宽度、松紧褶和连接缝清楚均匀；只消除翻卷、堆叠和非结构性乱褶，不拉长或收窄下摆。', reject: '不得改变下摆宽度、生成波浪变形、复制抽绳孔、封死开口、让罗纹纹路断裂/融化、改变松紧褶节奏或新增原图不存在的辅料。' },
  { id: 'drawstring', order: 98, title: '抽绳 / 调节扣', icon: 'route', default: false, hidden: true, prompt: '兼容旧任务。只展示参考图中清楚可见的真实抽绳。' },
  { id: 'fabric', order: 99, title: '面料 / 绗线', icon: 'swatch-book', default: false, hidden: true, prompt: '兼容旧任务。只展示参考图中清楚可见的真实面料与绗线，逐区域保留材质、线迹、绗格和填充关系。', shot: '近距离材质与工艺联合特写。连续面料纹理和 1–3 条真实绗线必须同时清楚。', composition: '目标区域约占画面 80%–92%，让一块连续面片与 1–3 条完整绗线形成稳定水平、竖直或对角节奏；保留足够绗格上下文判断线迹间距和填充厚度，不裁断关键交汇点。', beautify: '提高准确对焦与微反差，让细密材质、针脚和自然填充曲面同时可读；清除灰尘、噪点和无关乱褶，不磨平织纹、不增添假纹理。', reject: '不得出现粗糙假纹、重复贴图、莫尔纹、线迹断裂/漂浮、绗格数量变化、材质跨缝线污染、过锐光晕或塑料油亮。' },
  { id: 'waterproof-fabric', order: 100, title: '防泼水面料', icon: 'droplets', default: false, hidden: true, prompt: '兼容旧任务。只在有真实证据时展示防泼水面料。' },
  { id: 'hood', order: 101, title: '帽子', icon: 'scan-face', default: false, hidden: true, prompt: '兼容旧任务。只展示参考图中清楚可见的真实帽子。' },
  { id: 'pocket-cuff', order: 99, title: '口袋 / 袖口', icon: 'scan-search', default: false, hidden: true, prompt: '兼容旧任务。根据旧任务保存的具体标题，只展示参考图中清楚可见的真实口袋或袖口，准确保留结构、缝线与连接关系；不能判断目标时不得按另一部位猜测。', shot: '近景结构特写。只拍旧任务标题明确指定且在原图清楚可见的口袋或袖口，并保留一段相邻衣片说明连接关系。', composition: '指定结构约占画面 68%–82%，开口、包边、缝线和连接端完整入镜；若旧标题同时写了口袋和袖口而无法判定唯一目标，则停止生成并要求重新逐图选择。', beautify: '顺平相邻面片、清理灰尘毛屑并恢复真实饱满度；只整理指定部位，不把口袋做成袖口，也不把袖口做成口袋。', reject: '不得猜测目标、混合两个部位、复制结构、改变开口方向、松紧结构、包边宽度、线迹或与衣身的连接。' }
];

const PRODUCT_DETAIL_IMAGE_UPLOAD_GROUPS = [
  { id: 'detail', label: '商品参考图', badge: '必填', max: 8, icon: 'image-up', description: '上传整件商品主图、模特上身图、白底图或清晰局部图；人物和原场景只用于识别商品，输出会转成白色桌面俯视平铺纯商品细节。' }
];

const PRODUCT_DETAIL_IMAGE_STYLES = [
  { id: 'clean', title: '俯视白桌平铺', description: '90° 垂直俯拍，只保留商品局部；不新增排版文字，商品原有 Logo 与压印必须保留。', icon: 'camera' }
];

const PRODUCT_DETAIL_MODULES = [
  { id: 'hero', order: 1, phase: '种草', title: '系列首屏', badge: 'GPT 视觉', required: true, prompt: '使用最强的一张模特上身图建立系列氛围首屏，突出商品颜色、廓形与儿童冬季活力。画面简洁，品牌和标题区域保留安全留白。' },
  { id: 'selling-overview', order: 2, phase: '种草', title: '核心卖点总览', badge: 'GPT 视觉', required: true, prompt: '使用商品局部与简洁图标区形成核心卖点总览，控制在 3 至 4 个经过用户资料确认的卖点，不得自行发明功能或数值。' },
  { id: 'design-fit', order: 3, phase: '看款', title: '版型与设计', badge: 'GPT 视觉', required: true, prompt: '组合正面、侧面或背面上身图，解释真实衣长、廓形、帽领、门襟、口袋与绗线设计，商品结构必须与参考图一致。' },
  { id: 'craft-details', order: 4, phase: '看款', title: '工艺细节', badge: 'GPT 视觉', required: true, prompt: '以真实细节照片为依据展示拉链、门襟、袖口、口袋、内衬、帽领或下摆工艺。只展示该款真实存在的结构。' },
  { id: 'down-spec', order: 5, phase: '信任', title: '羽绒参数', badge: '数据排版', required: true, prompt: '围绕用户提供的填充物、绒子含量、充绒量、蓬松度或清洁度资料制作羽绒参数模块。所有数值必须逐字来自上传资料，缺失项留空。' },
  { id: 'warm-tech', order: 6, phase: '信任', title: '保暖科技', badge: '数据排版', required: true, prompt: '使用检测、热成像、远红外、防钻绒或面料科技资料解释该款真实保暖能力。不得把其他款的科技或未提供的测试结论移植到本款。' },
  { id: 'fabric-lining', order: 7, phase: '信任', title: '面料与内里', badge: 'GPT 视觉', required: true, prompt: '使用外层面料和内里细节近景，准确展示颜色、纹理、厚薄、光泽、抓绒或防护特性；纹理必须精细连续，不改变商品原色。' },
  { id: 'colorways', order: 8, phase: '选择', title: '颜色展示', badge: 'GPT 视觉', required: false, prompt: '仅展示用户上传并确认的实际颜色款。每个颜色必须对应真实商品图，不得自动创造不存在的颜色。' },
  { id: 'product-info', order: 9, phase: '选择', title: '产品信息', badge: '数据排版', required: true, prompt: '将货号、面料、里料、填充物、绒子含量、版型、厚度、弹力、柔软度等用户已提供字段制作成清晰产品信息模块，禁止补写未知字段。' },
  { id: 'size-guide', order: 10, phase: '选择', title: '尺码表与推荐', badge: '数据排版', required: true, prompt: '严格按照上传尺码表和试穿资料制作尺码表、建议身高/年龄与试穿提示。数值、单位和尺码顺序必须保持原样。' },
  { id: 'model-reference', order: 11, phase: '选择', title: '模特试穿参考', badge: '数据排版', required: false, prompt: '使用真实模特资料展示身高、体重、试穿尺码和上身效果。人物与商品必须来自已上传参考，不得虚构模特数据。' },
  { id: 'look-gallery', order: 12, phase: '收尾', title: '连续 LOOK 展示', badge: 'GPT 视觉', required: true, prompt: '以 3 至 4 张连续模特上身图收尾，保持同一模特、同一穿搭、同一商品、同一背景和灯光，仅改变动作与角度。' }
];

const PRODUCT_DETAIL_UPLOAD_GROUPS = [
  { id: 'look', label: '模特上身图', badge: '必填', max: 4, icon: 'person-standing', description: '建议上传正面、侧面、背面或动态 LOOK；用于首屏、版型与页面收尾。' },
  { id: 'detail', label: '工艺细节原图', badge: '必填', max: 6, icon: 'scan-search', description: '口袋、拉链、门襟、袖口、帽领、内衬、面料等真实近景。' },
  { id: 'data', label: '参数与尺码资料', badge: '必填', max: 4, icon: 'table-properties', description: '吊牌、检测/科技证明、产品信息表、尺码表和试穿数据；数值不会由模型猜测。' },
  { id: 'layout', label: '详情页版式参考', badge: '可选', max: 3, icon: 'layout-template', description: '品牌既有详情页、字体层级、配色或活动视觉，仅参考版式，不覆盖商品事实。' }
];

const REFERENCE_UPLOAD_GROUPS = [
  { id: 'garment', label: '衣服原图', badge: '必填', max: 6, icon: 'shirt', description: '正面、侧面、背面或内里图。模型以这里的衣服结构、颜色和版型为最高依据。', note: '至少 1 张；也可以直接使用已关联单品库的商品源图。' },
  { id: 'hood', label: '帽子细节图', badge: '可选', max: 1, icon: 'scan-face', description: '只确认帽体、帽口、帽领连接、帽子内衬颜色和绗线。', note: '有帽款建议上传 1 张，局部图不会覆盖主图版型。' },
  { id: 'detail', label: '细节图', badge: '可选', max: 4, icon: 'scan-search', description: '口袋、拉链、袖口、帽领、下摆、绗线和内里等局部近景。', note: '只补充局部事实，不会替换整件衣服。' },
  { id: 'logo', label: 'Logo 图', badge: '可选', max: 3, icon: 'badge', description: 'Logo、胸标、袖标、拉链头和其他需要保持清晰的标识。', note: '建议上传正面清晰原图，避免模型重绘标志。' },
  { id: 'material', label: '材质图', badge: '可选', max: 3, icon: 'swatch-book', description: '面料、里料、绒感、织纹、光泽和颜色的近距离细节。', note: '只用于面料和颜色确认，不会改变衣服结构。' }
];

const WHITE_REFERENCE_UPLOAD_GROUPS = [
  { id: 'garment', label: '主图', badge: '必传', max: 1, icon: 'image-up', description: '整件衣服最清楚的正面图。版型、颜色、衣长、轮廓、口袋、拉链和绗线全部以它为最高依据。', note: '必须上传 1 张，不能只用单品库图片代替。' },
  { id: 'hood', label: '帽子细节图', badge: '可选', max: 1, icon: 'scan-face', description: '用于确认帽子形状、帽口、帽领连接、帽子内衬颜色和褶皱状态。', note: '没有帽子或主图已经足够清楚时可以不传。' },
  { id: 'detail', label: '其他细节图', badge: '可选', max: 4, icon: 'scan-search', description: '口袋、拉链、袖口、下摆、Logo、面料或绗线局部。', note: '每张只补充一个局部事实，建议最多 2 至 3 张。' }
];

function emptyReferenceAssets() {
  return Object.fromEntries(REFERENCE_UPLOAD_GROUPS.map(group => [group.id, []]));
}

function normalizeReferenceAssets(value = {}, legacyImages = [], legacyNames = [], legacyViews = []) {
  const normalized = emptyReferenceAssets();
  REFERENCE_UPLOAD_GROUPS.forEach(group => {
    const rawItems = Array.isArray(value?.[group.id]) ? value[group.id] : [];
    normalized[group.id] = rawItems
      .map((item, index) => {
        const image = typeof item === 'string' ? item : item?.image;
        if (!image) return null;
        const name = typeof item === 'string' ? `${group.label}${index + 1}` : (item.name || `${group.label}${index + 1}`);
        const view = group.id === 'garment'
          ? (typeof item === 'object' && item.view ? item.view : inferProductReferenceView(name, index))
          : 'detail';
        return { image, name, view };
      })
      .filter(Boolean)
      .slice(0, group.max);
  });
  if (!normalized.garment.length && Array.isArray(legacyImages)) {
    normalized.garment = legacyImages
      .map((image, index) => image ? {
        image,
        name: legacyNames?.[index] || `衣服原图${index + 1}`,
        view: legacyViews?.[index] || inferProductReferenceView(legacyNames?.[index], index)
      } : null)
      .filter(Boolean)
      .slice(0, REFERENCE_UPLOAD_GROUPS.find(group => group.id === 'garment')?.max || MAX_ORIGINAL_IMAGES);
  }
  return normalized;
}

function syncReferenceAssetsToTarget(target, value = target?.referenceAssets, legacyImages = target?.originalImages, legacyNames = target?.originalImageNames, legacyViews = target?.originalImageViews) {
  const normalized = normalizeReferenceAssets(value, legacyImages, legacyNames, legacyViews);
  if (target) {
    target.referenceAssets = normalized;
    target.originalImages = normalized.garment.map(item => item.image);
    target.originalImageNames = normalized.garment.map(item => item.name);
    target.originalImageViews = normalized.garment.map(item => item.view);
    target.originalImageCount = normalized.garment.length;
  }
  return normalized;
}

function referenceAssetCounts(value = state?.referenceAssets) {
  const normalized = normalizeReferenceAssets(value, state?.originalImages, state?.originalImageNames, state?.originalImageViews);
  return Object.fromEntries(REFERENCE_UPLOAD_GROUPS.map(group => [group.id, normalized[group.id].length]));
}

const PRODUCT_DETAIL_DEMO_DATA = {
  productId: 'product-demo-lime-jacket',
  look: {
    images: [images.demoTryon],
    names: ['模拟 LOOK｜青柠绿羽绒服全身正面.webp']
  },
  detail: {
    images: [images.demoDetail],
    names: ['模拟工艺细节｜帽领·拉链·面料.webp']
  },
  data: {
    images: [
      './assets/product-detail/demo-product-data.png',
      './assets/product-detail/demo-size-guide.png'
    ],
    names: ['模拟产品事实卡.png', '模拟尺码与试穿表.png']
  },
  layout: {
    images: [images.demoDetail],
    names: ['模拟版式参考｜商品与细节组合.webp']
  },
  modules: PRODUCT_DETAIL_MODULES.map(item => item.id),
  sellingPoints: [
    '【模拟演示文案｜请替换后再生产】',
    '轻量蓬松，儿童活动更自在',
    '连帽防风结构，适合日常通勤与户外',
    '青柠高识别色，冬季穿搭更醒目',
    '细密绗线与弹力袖口，保暖利落'
  ].join('\n'),
  facts: [
    '【模拟演示参数｜非真实商品数据】',
    '货号：XZF-KID-25031-GN',
    '品名：儿童轻量连帽羽绒服',
    '颜色：青柠绿',
    '面料：100% 锦纶',
    '里料：100% 聚酯纤维',
    '填充物：白鸭绒',
    '绒子含量：90%',
    '充绒量：130码 92g / 140码 103g / 150码 115g',
    '版型：常规版',
    '厚度：轻薄'
  ].join('\n'),
  sizeNotes: [
    '【模拟演示尺码｜非真实商品数据】',
    '尺码：110 / 120 / 130 / 140 / 150 / 160',
    '建议身高：105–115 / 115–125 / 125–135 / 135–145 / 145–155 / 155–165cm',
    '演示模特：身高 138cm，体重 31kg，试穿 140 码，常规合身',
    '手工测量存在 1–2cm 误差；实际生产请替换为商品部确认资料。'
  ].join('\n')
};

const DETAIL_FOCUS_OPTIONS = [
  { id: 'template', label: '口袋内衬模板（推荐）', prompt: '严格复用模板中的核心动作和版式：一只手从源服装真实口袋开口伸入并将内衬自然拉出、翻到口袋外侧，让内衬材质清楚可见；服装、口袋和手位于画面左侧约 55% 至 65%，画面右侧约 35% 至 45% 保持干净连续的背景留白。口袋形状仍完全以源服装为准。' },
  { id: 'pocket', label: '口袋内衬细节', prompt: '重点展示源服装真实口袋和被手拉出的口袋内衬。必须保持口袋类型、形状、开口方向、尺寸比例、位置、袋唇或袋盖、拉链、包边、缝线及其与绗线的关系；内衬必须从该真实开口自然翻出，不能变成独立布片、外贴口袋或第二个口袋。' },
  { id: 'zipper', label: '门襟与拉链', prompt: '重点展示源服装真实门襟与拉链，保持门襟宽度、拉链牙、拉头、挡风片、压线和周边分割结构准确。' },
  { id: 'cuff', label: '袖口细节', prompt: '重点展示源服装真实袖口，保持袖口形状、松紧或罗纹结构、拼接、包边、缝线和袖身连接关系准确。' },
  { id: 'hood-collar', label: '帽领细节', prompt: '重点展示源服装真实帽子或领口。无帽款不得新增帽子；保持帽领形状、连接方式、门襟关系、绗线和抽绳辅料准确。' },
  { id: 'fabric', label: '面料与绗线', prompt: '重点展示指定布料材质在源服装真实绗线和分割结构上的细节，保留织物组织、光泽、厚薄、纹理尺度和自然受力褶皱。' }
];

const whiteReferenceIsolationRule = '参考图的用途仅限识别商品本身。先在内部完成“商品与场景分离”，只提取并重建目标服装的颜色、轮廓、版型、领型或帽型、绗线、拉链、口袋、Logo 和面料。必须完全忽略并删除商品之外的全部像素与语义信息，包括人物、头发、皮肤、裤装、鞋、包袋、饰品、天空、山体、建筑、墙面、地面、家具、摄影棚和原场景光影。禁止复制、模糊、延展、镜像或重绘参考图背景。';
const whiteBackgroundIntegrityRule = '背景为纯白色。';
const identityPreservingKieModel = 'gpt-image-2-image-to-image';
const faceIdentityRealismPrompt = '方案 E 人物真实感硬锁定：把原始人物身份参考当作只读身份底片，任务是保持同一个真人的换装或构图编辑，不是重新设计、重画或美化一张脸。面部与头发必须直接继承身份参考的原有比例、自然不对称、眼睛大小与神态、肤色、发色和真实年龄感；保持参考图克制的饱和度、低微对比、柔和相机细节与未经精修的活人质感。禁止放大或提亮眼睛、改变虹膜颜色、磨皮、补妆、提高面部或头发饱和度、增加锐度、增强发丝与皮肤细节、修正不对称、改变表情或生成精致 CGI 人脸。商品图、穿搭图、姿势图、模板图和连续性图都不得覆盖原始身份参考中的脸。';
const bodyProportionPreservationPrompt = '方案 E 身体骨架与比例硬锁定：把原始人物身份参考中的身体骨架和轮廓视为只读人体底片，换装只能把衣服覆盖到该身体上，绝对不得为了适配衣服、姿势或画幅重新塑造人体。逐项保持原有头身比、头部大小、颈部长度、肩宽与肩斜、胸廓和腰胯宽度、躯干长度、手臂长度、肘腕位置、腿身比、裆线、膝盖与脚踝高度、手掌和脚部大小；羽绒服只允许在骨架外增加与商品参考一致的填充厚度，不得把肩膀、躯干、四肢或头部一起放大缩小。禁止大头短身、成人九头身、异常长腿或短腿、短躯干、窄肩细腰、手脚过大过小、关节错位、左右肢体长度不一。姿势参考只能提供关节角度和朝向，不能复制另一个人的骨段长度或身材比例；连续性图只能锁定穿搭和摄影棚，不能覆盖原始身份参考的身体比例。全身镜头使用接近原始身份参考的自然目录摄影透视，保持相机水平、机位约在躯干中部，禁止广角、俯拍、仰拍和透视拉伸。';
const whiteNativeFourKRefinePrompt = '这是已经完成商品与场景分离的纯净 2K 白底商品底稿。只做 Nano Banana Pro 原生 4K 高分辨率定稿，不重新解释原始场景，不重新设计商品。必须逐像素级保持当前商品的视角、轮廓、比例、颜色、版型、领型或帽型、绗线、拉链、口袋、Logo、面料以及画面位置一致。除提升原生纹理清晰度外，不得增加、删除、移动或改变任何商品结构。背景保持纯白色。';
const GARMENT_STRUCTURE_OPTIONS = [
  { id: 'reference', label: '按参考图保持', prompt: '严格按商品参考图保留真实品类与结构，不自行判断或新增帽子、袖子、拉链、领口和可拆卸部件。' },
  { id: 'hooded', label: '连帽款', prompt: '商品明确为连帽款。必须保留真实帽体、帽口、连接方式、体积和绗线，不得删除、缩小或改成普通领口。' },
  { id: 'hoodless', label: '无帽款', prompt: '商品明确为无帽款。高立领或围领不是帽子，领口后方必须保持空白，禁止新增兜帽、帽腔、帽绳或连接帽子的布片。' },
  { id: 'vest', label: '马甲', prompt: '商品明确为马甲。必须保持无袖结构，完整展示肩宽、袖窿、侧面厚度、门襟、口袋和下摆，禁止生成袖子或改变袖窿。' }
];
const WHITE_VIEW_SETS = [
  {
    id: 'front-1',
    label: '正面静物单图',
    note: '只生成一张正面静物白底图，适合逐款逐色校正',
    views: [
      { id: 'front', label: '正面' }
    ]
  },
  {
    id: 'standard-3',
    label: '标准三视图',
    note: '正面、左侧、背面，适合常规商品建档',
    views: [
      { id: 'front', label: '正面' },
      { id: 'left', label: '左侧' },
      { id: 'back', label: '背面' }
    ]
  },
  {
    id: 'complete-4',
    label: '完整四视图',
    note: '正面、左侧、右侧、背面，适合结构验收与上身参考',
    views: [
      { id: 'front', label: '正面' },
      { id: 'left', label: '左侧' },
      { id: 'right', label: '右侧' },
      { id: 'back', label: '背面' }
    ]
  }
];
const WHITE_SUBJECT_SCALE_OPTIONS = [
  { id: '70', label: '70% · 长款安全', prompt: '商品主体高度约占画面 70%，四周保留至少 15% 安全留白。' },
  { id: '74', label: '74% · 标准推荐', prompt: '商品主体高度约占画面 74%，四周保留至少 12% 安全留白。' },
  { id: '78', label: '78% · 结构放大', prompt: '商品主体高度约占画面 78%，仍须保证最高点、袖口、侧缝与下摆完整且四周不贴边。' }
];
const TRYON_STYLING_OPTIONS = [
  { id: 'tonal-clean', label: '顺色简洁', prompt: '内搭、下装、袜鞋采用与商品协调的顺色关系，层次克制，配饰少而精，商品始终是视觉中心。' },
  { id: 'neutral-catalog', label: '中性色目录', prompt: '使用米白、浅灰、藏蓝或低饱和中性色完成干净目录搭配，不使用大图案、强对比 Logo 或抢眼配饰。' },
  { id: 'sport-minimal', label: '轻运动简洁', prompt: '使用简洁运动内搭与利落下装，鞋袜颜色协调，不增加复杂道具或夸张街头元素。' }
];
const GARMENT_VOLUME_OPTIONS = [
  { id: 'light', label: '轻薄低蓬', prompt: '在保留真实羽绒填充和所有绗线分区的前提下，呈现轻薄、利落的低蓬状态；各填充块仍应均匀有型，禁止压扁、抽空、塌陷、贴身或产生真空袋质感。不得改变版型、纸样、衣长、肩宽、袖型和下摆宽度。' },
  { id: 'reference', label: '按原图还原（推荐）', prompt: '整体蓬松度严格按商品参考图还原，各绗线填充块厚度、空气感和边缘轮廓保持一致；不压扁填充，也不额外增加充绒体积。' },
  { id: 'balanced', label: '自然饱满', prompt: '在不改变商品纸样和分区结构的前提下，让各绗线填充块均匀、自然、略微饱满，胸背大面平整有型，侧面厚度真实；不得扩大肩宽、衣长、袖型或下摆轮廓。' },
  { id: 'plumper', label: '适度高蓬', prompt: '在不改变版型、衣长、肩宽、袖型、下摆宽度、绗线数量和分区体积关系的前提下，让羽绒填充明显但克制地更饱满、更有空气感；每个填充块必须均匀，禁止鼓成充气服、球状、面包块或过度厚重。' }
];
const garmentSurfaceWrinklePrompt = '表面褶皱必须符合真实穿着与结构受力：只允许出现在肘部弯折、腋下、肩臂连接、腰胯活动区、拉链门襟转折、侧缝、下摆收口或绗线填充之间的自然轻微褶皱。胸前大面、后背大面、主要绗线块、口袋周围和无受力区域应平整饱满；禁止随机密集皱纹、横向乱褶、塌陷折痕、揉皱感、塑料袋褶皱或不符合重力方向的纹路。';
const productDetailImageFirstPageQualityPrompt = [
  '【《平铺静物拍摄参考》第 1 页｜质感标准】第 1 页只规定摄影品质，不提供商品颜色、面料、纹理、绗线或辅料。绝对禁止把参考页示例的米黄/奶油色调、暖色滤镜、面料外观或结构迁移到当前商品；当前商品原图始终是颜色和材质的唯一依据。',
  '【MATERIAL LOCK｜逐区域材质必须等同原图】当前原图中每个可见区域都是自身材质的唯一样本。分别复制主面料、拼接面料、内里、罗纹、织带、Logo/胶章、缝线以及金属或树脂五金各自的织纹/表面尺度、厚薄、软硬、颗粒度、哑光或光泽和反射方式；只要求同一连续面片内部材质一致，绝对不得把主面料质感覆盖到不同材质的辅料。只允许提高准确对焦与微弱局部反差，不得重绘、替换、想象或风格化材质。禁止纹理尺度失真、无依据地变成粗布/棉布/帆布/磨砂布/皮革/蜡面/塑料、起毛、颗粒噪点、灰雾、油亮、橡胶感、过度锐化、降噪糊面、重复贴图，以及同一面片内材质跳变。各材质边界清楚，无白边、黑边、锯齿或锐化光晕。',
  '【VOLUME TARGET｜自然偏饱满】在不改变版型、裁片、绗线和原图真实填充关系的前提下，把平铺造成的轻微压扁恢复到自然偏饱满状态：主要填充面片均匀撑开，中部呈宽阔、柔和、连续的微鼓曲面；绗线附近只做窄而浅的自然收束，面片之间体积连续，帽领保持柔软支撑和稳定开口。目标是电商整理后的自然饱满与空气感，不是加厚或重新充绒。禁止扁、塌、空、瘪、真空袋感，也禁止气囊感、面包块、球状鼓包、局部过充和改变外轮廓。',
  '【WRINKLE TARGET｜大面近乎平整】褶皱控制为极少、极浅、低对比。胸前、肩部、帽领正面和各主要填充面片至少 85% 的可见面积应平顺、干净、饱满，不出现可读的长褶皱或密集细纹；每个主要面片只允许 0–2 条很短、很浅的微褶，并且只能靠近缝线交汇、拉链门襟、折叠转折或边缘受力处。优先把截图结果中的纵向长褶、放射皱、波浪皱、揉搓皱、纸团皱、硬折痕和随机凹槽整理平整；不得为了表现材质新增皱纹，也不得把结构缝线或真实面料微纹理磨掉。',
  '【整体有型】主体轮廓干净稳定，结构线、门襟、帽领、袖口、口袋和下摆保持原有支撑与比例。拉链门襟平直但不僵硬，帽领饱满立体但保持原图开口和曲率；可以做真实商品拍摄前的轻柔整理、抚平和均匀铺展，但不得拉长、收窄、加宽、对称化、加厚、移动结构或重做版型。',
  '【光感有层次但不制造皱纹】使用中性、柔和、显色准确的大面积漫射棚拍光，以宽而缓慢的明暗渐变表现饱满曲面；只允许很弱的单方向侧光，不得用窄条高光或深阴影刻画虚假褶皱。高光宽、柔、低强度且不过曝、不油亮；暗部浅、透明、不死黑、不蒙灰，白色桌面保持中性白。禁止暖黄或冷青滤镜、综合色调重映射、强 HDR、硬闪光、多方向杂乱高光、局部灼亮和厚重阴影。',
  '【构图高级大气｜细节视觉表达】构图克制、稳定、有呼吸感，目标细节是唯一视觉中心，边缘和留白干净。第 1 页所说“展现卖点”仅指让运营指定的真实细节清楚可读，不生成卖点文案；“不同诠释”仅允许改变裁切、摆放和光线层次，不允许改变商品本身。'
].join('\n');
const productDetailImageCommercialFinishPrompt = [
  '【COMMERCIAL FINISH｜可商用成片】最终结果必须达到品牌电商详情页可直接交付的高端产品摄影标准：第一眼目标明确、构图完整平衡、材质可信、颜色准确、结构无误；在 100% 放大检查时仍无明显生成瑕疵、抠图痕迹或技术缺陷。不得用景深、阴影、裁切或低清晰度掩盖错误。',
  '【洁净修图｜只清理拍摄瑕疵】允许移除不属于商品结构的灰尘、毛屑、头发丝、污点、指纹、孤立线头、传感器斑点、压缩噪点和非结构性细碎乱褶；不得抹除真实缝线、织纹、压印、使用状态或通过修图改变设计。商品边缘必须连续、自然、无白边、黑边、锯齿、毛边、光晕、抠图缺口、背景溢色或半透明污染。',
  '【无杂物白桌】背景只能是连续、中性、洁净的纯白哑光桌面，不得出现桌边、墙地交界、渐变纸、木纹、布纹、污渍、折痕、接缝、夹子、别针、胶带、尺子、手套、衣架、标签卡、包装、摄影器材、植物或任何陪衬道具。只保留极轻、贴合商品底部且方向一致的真实接触阴影，不得悬浮。',
  '【光学与生成瑕疵归零】主目标必须准确对焦，细节清楚但不过锐；禁止虚焦、运动模糊、双影、重影、色散、莫尔纹、条带、噪点、JPEG 方块、涂抹感、重复纹理、局部低清、过曝、死黑、边缘融化、几何扭曲、部件复制、断裂、粘连、穿模和任何 AI 伪影。',
  '【构图终审】目标细节必须完整、大小合适、方向稳定并处于唯一视觉焦点；关键轮廓、开口、起止点、连接点、Logo 或五金不得意外裁断。留白干净且服务主体，不得主体贴边、重心偏斜、上下左右失衡、画面过空、无关衣片大面积抢镜或为了填满画面而放大到失去结构上下文。',
  '【失败处理】若源图不足以同时保证商品事实与商用品质，必须缩小到有充分依据的真实可见区域；仍无法保证时不生成该细节，绝对不得通过猜测、重画、复制、模糊或遮挡来伪造合格结果。'
].join('\n');
const WHITE_REPAIR_ISSUES = [
  { id: 'color', label: '颜色不准', prompt: '校正商品综合色相、明度和饱和度，逐项贴合主图，不得改变任何结构。' },
  { id: 'silhouette', label: '版型轮廓', prompt: '修正版型、衣长、肩宽、袖型和下摆轮廓，严格回到主图，禁止重新设计。' },
  { id: 'hood', label: '帽子结构', prompt: '只修正帽体、帽口、帽领连接、内衬颜色和帽子褶皱，以帽子细节图为局部最高依据。' },
  { id: 'quilting', label: '绗线分格', prompt: '逐条校正绗线数量、方向、间距、起止位置和左右对应关系，分格数量必须与主图一致。' },
  { id: 'pocket', label: '口袋拉链', prompt: '只修正口袋形状、位置、开口方向、门襟、主拉链和拉头，严格复制主图。' },
  { id: 'surface', label: '面料表面', prompt: '清理脏污、灰雾、随机皱纹和过强高光，保留真实细腻的羽绒面料与清晰填充感。' }
];

function sanitizeWhiteGenerationPrompt(prompt = '') {
  return String(prompt)
    .replace(/[^。！？\n]*(?:接触阴影|底部阴影|柔和阴影|自然阴影|商品阴影|落地阴影|悬浮阴影|投影)[^。！？\n]*[。！？]?/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function defaultGenerationPrompt(mode) {
  if (mode?.id === 'white') {
    return '生成专业电商纯商品白底棚拍图。只保留参考图中的目标服装，不保留参考图的构图、环境、人物或光影。商品居中，主体约占画面 74%，四周保留至少 12% 安全留白；商品最高点、领口、袖口、侧缝和下摆必须完整入镜。保持商品颜色、版型、Logo、拉链、口袋、领型、绗线和面料质感一致。每张图只展示一个视角和一件商品，不得拼图、分屏或出现多个角度。';
  }
  if (mode?.id === 'tryon') {
    return '让所选欧美童模自然穿着商品，并参考当前镜头的姿势要求。输出专业电商棚拍风格的欧美童模上身图，童模年龄与身体比例自然；严格按当前镜头指定的全身或半身景别构图，四周保留安全边距，不裁切头部、手臂或商品。严格保持商品颜色、版型、Logo、拉链、口袋、帽型、绗线和面料质感一致。同一拍摄套组必须从头到尾保持同一位模特和同一整套穿搭：脸部、发型、身形、肤色、内搭、下装、袜子、鞋、配饰及其颜色材质都不得变化。棚拍空间也必须一致：背景颜色与纹理、地面、背景交界、灯光方向、亮度、色温、阴影和相机质感不得变化；仅允许当前镜头要求的姿势、视角、景别和拉链状态变化。不得生成成人模特或非欧美童模，不得改变商品结构，不得增加文字、价格或促销标签。';
  }
  if (mode?.id === 'detail') {
    return '生成一张专业电商口袋内衬细节特写。以服装模特图作为真实衣服、口袋结构和人物依据；以布料材质图作为口袋内衬颜色、细密纹理、织物组织、厚薄与光泽的唯一依据；以细节模板图作为手将内衬从口袋中拉出的动作、构图、裁切、镜头角度、景深、灯光和右侧留白参考。必须保留当前衣服自己的口袋、门襟、拉链、绗线和缝线结构，外层羽绒服颜色与面料不得改变，禁止把模板图里的口袋形状或服装结构复制到当前衣服。最终只输出一张完整细节图，不得拼图、分屏、添加文字、标注或水印。';
  }
  if (mode?.id === 'product-detail-image') {
    return [
      '【任务】对参考图中的同一件商品做受控图像编辑，不是重新设计、重构或生成相似款。',
      '【只允许改变】裁切与摆放、必要的透视校正、人物和原背景移除、纯白哑光桌面、克制的层次光、灰尘污点及不影响结构的细碎褶皱清理。',
      '【绝对不变】商品综合色相、明度、饱和度、色块分布、版型轮廓、部件比例与位置、绗线数量与间距、缝线、口袋、拉链五金、Logo、辅料、面料组织、开合状态和真实工艺。背景可校正为中性白，商品本身不得随白平衡改变颜色。',
      '【拍摄结果】只把原图中清楚可见的目标商品局部无痕分离，以正上方 90° 俯视方式自然平铺在连续干净的纯白色哑光桌面上，只保留非常轻微、柔和、真实的接触阴影。',
      '【事实边界】不得补画被人物遮挡、被裁掉或看不清的结构；转换视角需要猜测时，缩小编辑范围并采用更克制的近景裁切。',
      productDetailImageFirstPageQualityPrompt,
      productDetailImageCommercialFinishPrompt,
      '【输出】只输出一张纯商品图片，不出现人物、人体元素或道具；禁止新增商品之外的排版文字、卖点文案、价格、角标或水印。商品本体原有的 Logo、织标、压印和数字标识必须原样保留。'
    ].join('\n');
  }
  if (mode?.id === 'product-detail') {
    return '为雪中飞 KIDS 儿童羽绒服制作淘系产品详情页视觉模块。商品白底或三视图是商品颜色、版型、结构与辅料的最高依据；模特上身图只决定人物、穿搭和上身效果；工艺细节原图只决定局部真实结构；参数与尺码资料是所有文字、数值和功能结论的唯一依据；版式参考只决定视觉语言。严格保持同一款商品，不得虚构功能、科技、认证、颜色、参数或尺码。页面采用轻盈冬季运动感、浅色留白、蓝白或商品主色辅助的雪中飞 KIDS 视觉语言。';
  }
  return '';
}

function detailFocusOption(id) {
  return DETAIL_FOCUS_OPTIONS.find(item => item.id === id) || DETAIL_FOCUS_OPTIONS[0];
}

function selectedDetailFocus(task = activeCreateTask(), useCurrentInputs = true) {
  const selected = useCurrentInputs ? document.getElementById('task-detail-focus')?.value : '';
  return detailFocusOption(selected || task?.detailFocus || state.detailFocus || 'template');
}

function detailReferenceValue(role, task = activeCreateTask()) {
  const key = `detail${role[0].toUpperCase()}${role.slice(1)}Image`;
  const nameKey = `${key}Name`;
  return {
    image: state[key] || task?.[key] || '',
    name: state[nameKey] || task?.[nameKey] || ''
  };
}

function buildDetailWorkflowPrompt(basePrompt, focus = selectedDetailFocus()) {
  const isPocketLining = ['template', 'pocket'].includes(focus.id);
  return [
    basePrompt || defaultGenerationPrompt(createModes.find(mode => mode.id === 'detail')),
    `细节部位 = ${focus.label}：${focus.prompt}`,
    '输入图职责必须严格隔离：第 1 张服装模特图是当前衣服、真实口袋结构、外层面料和人物的唯一事实依据；第 2 张布料材质图是目标细节区域材质的颜色、纹理、织物组织、纹路密度、纹路方向、厚薄、绒毛长度、哑光或光泽的唯一事实依据；第 3 张细节模板图只决定构图、裁切范围、镜头角度、手部动作关系、景深、灯光和背景留白。',
    '结构最高优先级：逐项复制第 1 张图中真实存在的口袋类型、轮廓、开口方向、尺寸比例、位置、袋唇、袋盖、拉链、包边、缝线，以及口袋与门襟、侧缝、下摆和绗线的连接关系。不同衣服的口袋形状可以不同，绝对禁止把第 3 张模板里的口袋、门襟、拉链、绗线或辅料形状套用到当前衣服。',
    '当模板展示口袋但第 1 张衣服的口袋形状不同，保留第 1 张的真实口袋，仅复用模板的镜头和动作；当第 1 张衣服没有该结构时，不得凭空新增口袋或辅料，应改为展示最接近的真实细节。',
    isPocketLining
      ? '口袋内衬动作硬约束：画面中必须是一只解剖正确的手从第 1 张衣服的真实口袋开口处将内衬向外拉出并自然翻开，清楚展示内衬正面；内衬必须仍与口袋内部连接，保持真实受力、翻折、厚度和遮挡关系。禁止把内衬生成成独立布片、围巾、手套、第二个口袋、外贴袋或悬浮材质样本，禁止增加另一只手或多余手指。'
      : '',
    isPocketLining
      ? '构图留白硬约束：严格参考第 3 张模板的近景比例和动作。服装局部、真实口袋、被拉出的内衬和手集中在画面左侧约 55% 至 65%；画面右侧约 35% 至 45% 必须是连续、干净、无物体、无文字、无图案的背景留白。不得把主体重新居中，不得用衣袖、身体、道具或阴影占满右侧留白。'
      : '',
    isPocketLining
      ? '内衬材质像素级锁定：第 2 张材质图只应用于被拉出的口袋内衬及口袋内可见的同一内衬，必须精确复刻其综合色调、明度、细密均匀纹理、织纹方向、纹路间距、薄度、低绒感和哑光程度。纹理要细腻、平整、连续、方向整齐，绒毛短而少，禁止粗颗粒、长毛、卷毛、毛圈、结团、起球、条纹忽粗忽细、重复瓷砖纹、拉伸和塑料感；不得把材质扩散到羽绒服外层、手、拉链、裤装或背景。'
      : '材质迁移必须服从真实纸样与结构边界：把第 2 张材质自然铺设到当前衣服对应目标面片，纹理尺度真实连续，随曲面、绗线、缝线和自然受力正确变化；禁止平铺贴图、重复瓷砖纹、拉伸纹理、塑料感或把材质覆盖到皮肤、头发、内搭、拉链和背景。',
    isPocketLining
      ? '外层锁定：除口袋内衬材质替换和模板要求的手部动作外，第 1 张服装模特图中的羽绒服外层颜色、面料、蓬松度、绗线、门襟、口袋开口、缝线、袖口、下摆、人物、白平衡和曝光全部保持不变。口袋周边羽绒只允许出现由手拉动造成的轻微自然受力褶皱，边缘必须整洁。'
      : '',
    '模板隔离：必须忽略第 3 张模板中的人物身份、脸部、服装款式、口袋形状、商品颜色、面料、Logo、文字和水印。若画面出现脸部或手部，人物身份、肤色、手指数量、姿势连贯性和遮挡关系以第 1 张模特图为准，不得换人或生成畸形手。',
    '输出为单张写实电商细节摄影，主体清晰、边缘干净、材质可读、景深自然。禁止拼图、分屏、前后对比、材质样本块、箭头、说明文字、价格、促销信息、Logo 水印或边框。',
    '输出前自检：当前衣服和口袋结构必须来自第 1 张，目标区域材质必须精确来自第 2 张，拉出内衬动作、左侧主体和右侧留白必须来自第 3 张；任何模板服装结构污染、口袋变形、内衬未拉出、右侧无留白、纹理粗乱、材质越界、人物变化或多余文字都必须先修正。'
  ].filter(Boolean).join(' ');
}

function productDetailImageModule(id) {
  return PRODUCT_DETAIL_IMAGE_MODULES.find(item => item.id === id)
    || PRODUCT_DETAIL_IMAGE_MODULES.find(item => item.id === 'custom-detail');
}

function productDetailImagePresentationProfile(module = {}) {
  const aliases = {
    cuff: 'cuff-sleeve',
    collar: 'hood-collar',
    zipper: 'zipper-hardware',
    stitching: 'quilting-stitching',
    pocket: 'pocket-structure',
    logo: 'logo-badge',
    'sleeve-logo': 'logo-badge',
    drawstring: 'drawstring-adjuster',
    'waterproof-fabric': 'water-repellent',
    hood: 'hood-collar'
  };
  if (module.id === 'pocket-cuff') {
    const label = String(module.title || module.label || '').toLowerCase();
    if (/袖口|袖套|cuff|sleeve/.test(label) && !/口袋|pocket/.test(label)) return productDetailImageModule('cuff-sleeve');
    if (/口袋|pocket/.test(label) && !/袖口|袖套|cuff|sleeve/.test(label)) return productDetailImageModule('pocket-structure');
    return PRODUCT_DETAIL_IMAGE_MODULES.find(item => item.id === 'pocket-cuff') || productDetailImageModule('custom-detail');
  }
  if (module.shot && module.composition && module.beautify && module.reject) return module;
  const profileId = aliases[module.id] || module.id || 'custom-detail';
  return PRODUCT_DETAIL_IMAGE_MODULES.find(item => item.id === profileId && !item.hidden)
    || PRODUCT_DETAIL_IMAGE_MODULES.find(item => item.id === 'custom-detail')
    || module;
}

function productDetailImageAssetValue(groupId, task = activeCreateTask(), useCurrentState = true) {
  const key = `productDetailImage${groupId[0].toUpperCase()}${groupId.slice(1)}Images`;
  const nameKey = `${key}Names`;
  return {
    images: useCurrentState && Array.isArray(state[key]) ? state[key] : (Array.isArray(task?.[key]) ? task[key] : []),
    names: useCurrentState && Array.isArray(state[nameKey]) ? state[nameKey] : (Array.isArray(task?.[nameKey]) ? task[nameKey] : [])
  };
}

function productDetailImageSelectedModuleIdsForSources(task = activeCreateTask(), useCurrentState = true) {
  const value = productDetailImageAssetValue('detail', task, useCurrentState);
  const validIds = new Set(PRODUCT_DETAIL_IMAGE_MODULES.map(item => item.id));
  const currentIds = useCurrentState && Array.isArray(state.productDetailImageDetailImageModuleIds)
    ? state.productDetailImageDetailImageModuleIds
    : Array.isArray(task?.productDetailImageDetailImageModuleIds)
      ? task.productDetailImageDetailImageModuleIds
      : [];
  const legacyIds = !currentIds.length && !useCurrentState && Array.isArray(task?.productDetailImageModuleIds)
    ? task.productDetailImageModuleIds
    : [];
  const activeLegacyIds = useCurrentState
    && task
    && !task.productDetailImageDetailImageModuleIds?.length
    && Array.isArray(task.productDetailImageModuleIds)
      ? new Map(task.productDetailImageModuleIds.map((id, jobIndex) => [Number(task.productDetailImageSourceIndexes?.[jobIndex] ?? jobIndex), id]))
      : null;
  return value.images.map((_, index) => {
    const id = activeLegacyIds?.get(index) || currentIds[index] || legacyIds[index] || '';
    return validIds.has(id) ? id : '';
  });
}

function productDetailImageModuleIdsForSources(task = activeCreateTask(), useCurrentState = true) {
  const selectedIds = productDetailImageSelectedModuleIdsForSources(task, useCurrentState);
  const labels = productDetailImageLabelsForSources(task, useCurrentState);
  return selectedIds.map((id, index) => {
    if (!labels[index]) return '';
    if (id) return id;
    const exactModule = PRODUCT_DETAIL_IMAGE_MODULES.find(item => item.id !== 'custom-detail' && item.title === labels[index]);
    return exactModule?.id || 'custom-detail';
  });
}

function productDetailImageLabelsForSources(task = activeCreateTask(), useCurrentState = true) {
  const value = productDetailImageAssetValue('detail', task, useCurrentState);
  const currentLabels = useCurrentState && Array.isArray(state.productDetailImageDetailImageLabels)
    ? state.productDetailImageDetailImageLabels
    : Array.isArray(task?.productDetailImageDetailImageLabels)
      ? task.productDetailImageDetailImageLabels
      : [];
  const selectedIds = productDetailImageSelectedModuleIdsForSources(task, useCurrentState);
  const activeLegacyLabels = useCurrentState
    && task
    && !task.productDetailImageDetailImageModuleIds?.length
    && Array.isArray(task.productDetailImageModuleIds)
      ? new Map(task.productDetailImageModuleIds.map((id, jobIndex) => [
          Number(task.productDetailImageSourceIndexes?.[jobIndex] ?? jobIndex),
          String(task.productDetailImageModuleLabels?.[jobIndex] || productDetailImageModule(id)?.title || '').trim().slice(0, 40)
        ]))
      : null;
  return value.images.map((_, index) => {
    const label = activeLegacyLabels?.get(index) || String(currentLabels[index] || '').trim().slice(0, 40);
    const id = selectedIds[index] || '';
    if (label && !PRODUCT_DETAIL_IMAGE_MODULES.some(item => item.hidden && item.id === id)) return label;
    if (label && id === 'custom-detail') return label;
    if (label && !id) return label;
    return id && id !== 'custom-detail' ? productDetailImageModule(id)?.title || '' : '';
  });
}

function productDetailImageGenerationJobs(task = activeCreateTask(), useCurrentState = true) {
  const value = productDetailImageAssetValue('detail', task, useCurrentState);
  const hasPerImageMapping = useCurrentState
    || (Array.isArray(task?.productDetailImageDetailImageModuleIds) && task.productDetailImageDetailImageModuleIds.length > 0);
  if (!hasPerImageMapping && Array.isArray(task?.productDetailImageModuleIds)) {
    return task.productDetailImageModuleIds.flatMap((moduleId, jobIndex) => {
      const sourceIndex = Number(task.productDetailImageSourceIndexes?.[jobIndex] ?? jobIndex);
      const detailLabel = String(task.productDetailImageModuleLabels?.[jobIndex] || productDetailImageModule(moduleId)?.title || '').trim().slice(0, 40);
      if (!Number.isInteger(sourceIndex) || sourceIndex < 0 || !value.images[sourceIndex] || !detailLabel) return [];
      const baseModule = productDetailImageModule(moduleId);
      const module = { ...baseModule, order: jobIndex + 1, title: detailLabel };
      return [{
        ...module,
        module,
        sourceIndex,
        sourceName: task.productDetailImageSourceNames?.[jobIndex] || value.names[sourceIndex] || `商品参考图 ${sourceIndex + 1}`,
        sourceImage: value.images[sourceIndex],
        jobId: `${module.id}::${sourceIndex}`,
        label: `${module.title} · 图 ${sourceIndex + 1}`
      }];
    });
  }
  const moduleIds = productDetailImageModuleIdsForSources(task, useCurrentState);
  const labels = productDetailImageLabelsForSources(task, useCurrentState);
  return moduleIds.flatMap((moduleId, sourceIndex) => {
    const detailLabel = labels[sourceIndex];
    if (!moduleId || !detailLabel || !value.images[sourceIndex]) return [];
    const baseModule = productDetailImageModule(moduleId);
    const module = {
      ...baseModule,
      order: sourceIndex + 1,
      title: detailLabel,
      prompt: moduleId === 'custom-detail'
      ? `只展示当前参考图中清楚可见的“${detailLabel}”。准确保留该部位的轮廓、数量、方向、位置、连接关系、压线、缝线、辅料、材质、综合色彩与开合或受力状态；若文字描述与原图冲突，以原图事实为准，不得补画不存在或看不清的结构。`
      : baseModule.prompt
    };
    return [{
      ...module,
      module,
      sourceIndex,
      sourceName: value.names[sourceIndex] || `商品参考图 ${sourceIndex + 1}`,
      sourceImage: value.images[sourceIndex],
      jobId: `${module.id}::${sourceIndex}`,
      label: `${module.title} · 图 ${sourceIndex + 1}`
    }];
  });
}

function selectedProductDetailImageModules(task = activeCreateTask(), useCurrentInputs = true) {
  return productDetailImageGenerationJobs(task, useCurrentInputs).map(job => job.module);
}

function selectedProductDetailImageStyle(task = activeCreateTask(), useCurrentInputs = true) {
  const selected = useCurrentInputs
    ? document.querySelector('input[name="task-product-detail-image-style"]:checked')?.value
    : '';
  const id = selected || task?.productDetailImageStyle || state.productDetailImageStyle || 'clean';
  return PRODUCT_DETAIL_IMAGE_STYLES.find(item => item.id === id) || PRODUCT_DETAIL_IMAGE_STYLES[0];
}

function normalizeProductDetailImageBasePrompt(prompt = '') {
  const current = String(prompt || '').trim();
  const defaultPrompt = defaultGenerationPrompt(createModes.find(mode => mode.id === 'product-detail-image'));
  if (
    !current
    || current === defaultPrompt
    || current.includes('重构为专业电商俯视平铺产品细节图')
    || current.includes('【品质与输出】质感清晰、羽绒蓬松、整体有型、光感有层次')
  ) {
    return defaultPrompt;
  }
  if (current.startsWith(defaultPrompt)) return current.slice(defaultPrompt.length).trim();
  return current;
}

function buildProductDetailImageModulePrompt(basePrompt, module, task = activeCreateTask(), useCurrentInputs = false) {
  const defaultBasePrompt = defaultGenerationPrompt(createModes.find(mode => mode.id === 'product-detail-image'));
  const normalizedBasePrompt = normalizeProductDetailImageBasePrompt(basePrompt);
  const presentationProfile = productDetailImagePresentationProfile(module);
  const isWaterRepellent = ['water-repellent', 'waterproof-fabric'].includes(module.id);
  return [
    '【任务类型】REFERENCE IMAGE EDIT。编辑参考图中的同一件商品，不是从零生成，不设计新款，不把它改成相似款。以下商品锁定高于任何与其冲突的描述。',
    `【本张唯一目标】细节套组第 ${module.order} 张“${module.title}”。${module.prompt}`,
    `【本项景别】${module.shot || presentationProfile.shot || '使用与目标尺寸匹配的近景或微距，主体必须完整清晰。'}`,
    `【本项构图】${module.composition || presentationProfile.composition || '让目标细节成为唯一视觉中心，完整保留关键轮廓、开口、起止点和连接关系。'}`,
    `【本项美化】${module.beautify || presentationProfile.beautify || '只整理拍摄呈现、除尘、抚平非结构性乱褶并优化准确对焦，不改变商品设计。'}`,
    `【本项禁错】${module.reject || presentationProfile.reject || '不得裁断关键结构，不得复制、变形、穿模、错色、错材质或生成原图不存在的部件。'}`,
    '【唯一事实图】本请求只携带当前映射的一张商品原图。它同时是编辑底图，以及商品身份、颜色、版型、结构、零件、材质与工艺的唯一事实来源。当前目标必须在图中清楚可见。',
    '【COLOR LOCK｜颜色锁定】商品主色、辅色、综合色相、明度、饱和度、色块边界，以及 Logo、拉链、拉头、扣件、抽绳和缝线的颜色必须逐项复制原图。不得改色、提亮成浅色、压暗成深色、增艳、降饱和、偏暖、偏冷或统一色调。桌面和环境可以校正为中性白，但白平衡、曝光和光效不得改变商品的可见原色。',
    '【SHAPE LOCK｜版型结构锁定】保持原图可见的外轮廓、长宽比例、面片形状、部件大小与位置、左右关系、帽领形状、袖型、门襟、口袋、下摆、填充厚度、绗线数量/方向/间距/起止点、缝线、五金款式与数量、Logo 内容/比例/位置、开合状态完全一致。禁止拉长、缩短、收窄、加宽、对称化、重新充绒、移动部件、重排绗线或替换五金。',
    `【ONLY EDIT THESE｜唯一允许修改】只允许进行目标区域裁切、位置摆正、必要且克制的透视校正、移除人物和原背景、替换为纯白哑光桌面、优化中性层次光、清理灰尘污点及不影响结构的细碎乱褶${isWaterRepellent ? '；本项仅在用户已确认商品真实具备防泼水属性后，额外允许在原面料表面添加少量静止演示水珠，水珠不得改变面料或商品结构' : ''}。美化只能作用于拍摄呈现，不能作用于商品设计本身。`,
    '【不可见区域处理】不要展开、补齐或推断被人物、手臂、头发、其他衣片遮挡或被画面裁掉的部分。若变成完整平铺需要发明新像素，改用更近、更克制的局部裁切，仅展示原图有依据的可见面片和结构。',
    '【构图与隔离】相机固定在纯白色哑光桌面正上方 90° 垂直俯视。目标局部自然平铺，主体清楚，四周保留干净白桌，只允许很轻的真实接触阴影。最终完全移除人物、模特、手、皮肤、脸、头发、身体、裤装、鞋、饰品、衣架、假人、道具和原场景；禁止斜拍、挂拍、上身展示、渐变背景、木纹、布景或悬浮阴影。',
    productDetailImageFirstPageQualityPrompt,
    productDetailImageCommercialFinishPrompt,
    normalizedBasePrompt && normalizedBasePrompt !== defaultBasePrompt ? `【运营补充要求｜低于商品锁定】${normalizedBasePrompt}` : '',
    '【输出】只输出一张独立、完整、写实的电商俯视平铺产品细节摄影。不拼图、不分屏、不做前后对比；禁止新增商品之外的标题、数字、图标、卖点、功能说明、价格、促销、角标、边框或水印。商品本体原有的 Logo、织标、压印、尺码/数字标识必须按原图原样保留，不能删除、重写或模糊。',
    '【FINAL COMPARE｜输出前逐项对照原图】按顺序验收：1 商品主色/辅色零偏移；2 外轮廓、比例和所有结构不变；3 各区域材质类别、纹理尺度、颗粒度和光泽分别等同原图；4 主要填充面片均匀自然偏饱满，无扁塌也无气囊鼓包；5 胸前、肩部、帽领正面和主要面片至少 85% 平顺，每面片仅 0–2 条短浅微褶；6 本项要求的景别、主体占比、连接关系和关键边缘全部完整；7 画面无人物、杂物、灰尘、污点、商品外新增文字、抠图边、重影、穿模、重复部件、技术噪点和 AI 伪影，商品原有 Logo/压印完整；8 高光宽柔、暗部浅透明，不用光影制造假皱纹。任一项失败都先修正再输出；源图证据不足则不生成。'
  ].filter(Boolean).join('\n');
}

function renderProductDetailImageUploadGroup(group, task = activeCreateTask()) {
  const value = productDetailImageAssetValue(group.id, task);
  const moduleIds = productDetailImageModuleIdsForSources(task, true);
  const selectedModuleIds = productDetailImageSelectedModuleIdsForSources(task, true);
  const labels = productDetailImageLabelsForSources(task, true);
  const full = value.images.length >= group.max;
  return `<article class="product-detail-image-upload-card ${value.images.length ? 'is-ready' : ''}">
    <header><span><i data-lucide="${group.icon}"></i></span><div><small>${group.badge} · 最多 ${group.max} 张</small><strong>${group.label}</strong></div><b>${value.images.length} / ${group.max}</b></header>
    ${value.images.length
      ? `<div class="product-detail-image-upload-thumbs">${value.images.map((image, index) => `<figure class="${moduleIds[index] ? 'is-mapped' : 'is-unmapped'}"><img src="${escapeHtml(image)}" alt="${escapeHtml(value.names[index] || `${group.label}${index + 1}`)}" /><figcaption>${escapeHtml(value.names[index] || `图片 ${index + 1}`)}</figcaption><label><span>${moduleIds[index] ? '这张图生成' : selectedModuleIds[index] === 'custom-detail' ? '请填写其他真实细节' : '请选择这张图生成什么'}</span><select data-product-detail-image-module-index="${index}" aria-label="选择${escapeHtml(value.names[index] || `图片 ${index + 1}`)}的生成细节"><option value="">不生成 / 待确认</option>${PRODUCT_DETAIL_IMAGE_MODULES.filter(module => !module.hidden).map(module => `<option value="${module.id}" ${selectedModuleIds[index] === module.id ? 'selected' : ''}>${module.title}</option>`).join('')}</select>${selectedModuleIds[index] === 'custom-detail' ? `<input data-product-detail-image-custom-label-index="${index}" maxlength="40" value="${escapeHtml(labels[index] || '')}" placeholder="例如：内置背带" aria-label="填写${escapeHtml(value.names[index] || `图片 ${index + 1}`)}的其他细节" />` : ''}${selectedModuleIds[index] === 'water-repellent' ? '<small class="product-detail-image-evidence-note"><i data-lucide="shield-alert"></i>选择即确认该商品真实具备防泼水属性；模型只做水珠摄影演示，不生成检测结论。</small>' : ''}</label><button type="button" data-action="clear-product-detail-image-asset" data-group="${group.id}" data-index="${index}" aria-label="移除${escapeHtml(value.names[index] || '图片')}"><i data-lucide="x"></i></button></figure>`).join('')}</div>`
      : `<div class="product-detail-image-upload-empty"><i data-lucide="${group.icon}"></i><span>等待上传</span></div>`}
    <p>${group.description}</p>
    <label class="btn btn-quiet product-detail-image-upload-button ${full ? 'is-disabled' : ''}"><i data-lucide="${full ? 'circle-check' : 'upload'}"></i>${full ? '已达到上限' : value.images.length ? '继续添加' : `上传${group.label}`}<input type="file" accept="image/jpeg,image/png,image/webp" multiple data-product-detail-image-upload="${group.id}" ${full ? 'disabled' : ''} /></label>
  </article>`;
}

function renderProductDetailImagePlanner(task = activeCreateTask()) {
  const value = productDetailImageAssetValue('detail', task);
  const jobs = productDetailImageGenerationJobs(task, true);
  const unmappedCount = Math.max(0, value.images.length - jobs.length);
  return `<section id="product-detail-image-planner" class="primary-asset-section full product-detail-image-planner" aria-labelledby="product-detail-image-title">
    <div class="primary-asset-head"><span class="primary-asset-icon"><i data-lucide="scan-search"></i></span><div><h3 id="product-detail-image-title">参考文件标准的平铺静物细节图</h3><p>一张原图只生成一个指定展示项；模型可选，选择项、质感和构图均以《平铺静物拍摄参考》为标准。</p></div><span class="product-detail-image-count"><strong>${jobs.length}</strong><small>张待生成</small></span></div>
    <div class="product-detail-image-standard"><i data-lucide="badge-check"></i><span><strong>商用终版：12 项均已独立锁定景别、构图、美化与禁错</strong><small>小五金与 Logo 用微距，结构件保留连接关系，整件完整留白；材质等同原图、自然偏饱满、大面近乎平整，画面无杂物、无抠图痕迹、无 AI 瑕疵。</small></span></div>
    <div class="product-detail-image-upload-grid is-single">${PRODUCT_DETAIL_IMAGE_UPLOAD_GROUPS.map(group => renderProductDetailImageUploadGroup(group, task)).join('')}</div>
    <div class="product-detail-image-section-head"><span><strong>逐张选择参考文件中的展示项</strong><small>包含整件平铺、帽子或高领、袖口或袖套、拉链五金、口袋、绗线、Logo、抽绳、内置背带、面料质感和防泼水效果；其他内容须符合参考文件拍摄语言。</small></span><b>一图一任务</b></div>
    <div class="product-detail-image-guard ${unmappedCount ? 'is-warning' : ''}"><i data-lucide="${unmappedCount ? 'circle-alert' : 'shield-check'}"></i><span><strong>${unmappedCount ? `有 ${unmappedCount} 张未选择，将自动跳过` : jobs.length ? '已选图片均完成一对一映射' : '上传后逐张选择生成内容'}</strong><small>只生成已选择具体细节的图片，未选择的图片不会提交。参考图里没有或看不清的细节不要指定，模型不得凭空补造。</small></span></div>
  </section>`;
}

function updateProductDetailImagePlannerStatus(task = activeCreateTask()) {
  const value = productDetailImageAssetValue('detail', task);
  const jobs = productDetailImageGenerationJobs(task, true);
  const unmappedCount = Math.max(0, value.images.length - jobs.length);
  const countNode = document.querySelector('.product-detail-image-count strong');
  if (countNode) countNode.textContent = String(jobs.length);
  const guard = document.querySelector('.product-detail-image-guard');
  if (!guard) return;
  guard.classList.toggle('is-warning', Boolean(unmappedCount));
  const iconName = unmappedCount ? 'circle-alert' : 'shield-check';
  const icon = guard.querySelector('[data-lucide]');
  if (icon && icon.getAttribute('data-lucide') !== iconName) {
    const replacement = document.createElement('i');
    replacement.setAttribute('data-lucide', iconName);
    icon.replaceWith(replacement);
  }
  const title = guard.querySelector('strong');
  if (title) title.textContent = unmappedCount
    ? `有 ${unmappedCount} 张未选择，将自动跳过`
    : jobs.length ? '已选图片均完成一对一映射' : '上传后逐张选择生成内容';
}

function productDetailModule(id) {
  return PRODUCT_DETAIL_MODULES.find(item => item.id === id) || PRODUCT_DETAIL_MODULES[0];
}

function productDetailAssetValue(groupId, task = activeCreateTask()) {
  const key = `productDetail${groupId[0].toUpperCase()}${groupId.slice(1)}Images`;
  const nameKey = `${key}Names`;
  return {
    images: Array.isArray(state[key]) && state[key].length ? state[key] : (Array.isArray(task?.[key]) ? task[key] : []),
    names: Array.isArray(state[nameKey]) && state[nameKey].length ? state[nameKey] : (Array.isArray(task?.[nameKey]) ? task[nameKey] : [])
  };
}

function selectedProductDetailModules(task = activeCreateTask(), useCurrentInputs = true) {
  const moduleInputs = useCurrentInputs
    ? [...document.querySelectorAll('input[name="task-product-detail-module"]')]
    : [];
  const ids = moduleInputs.length
    ? moduleInputs.filter(input => input.checked).map(input => input.value)
    : Array.isArray(task?.productDetailModuleIds)
      ? task.productDetailModuleIds
      : Array.isArray(state.productDetailModuleIds)
        ? state.productDetailModuleIds
        : PRODUCT_DETAIL_MODULES.map(item => item.id);
  return PRODUCT_DETAIL_MODULES.filter(item => ids.includes(item.id));
}

function productDetailFacts(task = activeCreateTask(), useCurrentInputs = true) {
  return {
    sellingPoints: (useCurrentInputs ? document.getElementById('task-product-detail-selling-points')?.value : '') || task?.productDetailSellingPoints || state.productDetailSellingPoints || '',
    facts: (useCurrentInputs ? document.getElementById('task-product-detail-facts')?.value : '') || task?.productDetailFacts || state.productDetailFacts || '',
    sizeNotes: (useCurrentInputs ? document.getElementById('task-product-detail-size-notes')?.value : '') || task?.productDetailSizeNotes || state.productDetailSizeNotes || ''
  };
}

function buildProductDetailModulePrompt(basePrompt, module, task = activeCreateTask()) {
  const facts = productDetailFacts(task);
  return [
    basePrompt || defaultGenerationPrompt(createModes.find(mode => mode.id === 'product-detail')),
    `当前只制作详情页第 ${module.order} 模块“${module.title}”（阶段：${module.phase}）。${module.prompt}`,
    '参考图职责隔离：商品白底图/三视图只决定商品；模特上身图只决定人物、穿搭和上身呈现；工艺细节图只决定真实局部；参数与尺码资料只决定文字、数值、功能和结论；版式参考只决定字体层级、留白、配色节奏和图文关系。',
    '商品真实性硬锁定：颜色、版型、衣长、领型或帽型、门襟、拉链、口袋、绗线、Logo、辅料、面料和蓬松度必须与商品参考一致。不同款式不得串款，禁止把版式参考中的商品、模特或卖点复制进本款。',
    facts.sellingPoints ? `运营确认卖点：${facts.sellingPoints}` : '未提供运营确认卖点时，不得自行撰写功能性卖点。',
    facts.facts ? `运营确认产品事实：${facts.facts}` : '产品参数以已上传的数据资料图为唯一依据；看不清或未提供的字段必须留空，不得猜测。',
    facts.sizeNotes ? `运营确认尺码与试穿信息：${facts.sizeNotes}` : '尺码和试穿信息以已上传资料为唯一依据；不得生成未经确认的数值。',
    '使用模特时，人物身份必须始终来自模特上身参考，详情版式和商品资料不得替换人物。',
    faceIdentityRealismPrompt,
    bodyProportionPreservationPrompt,
    '版式规范：单模块使用淘宝详情页常见的 790px 宽纵向画布逻辑，信息层级清晰，浅色大留白，商品或模特为视觉中心；同一详情页的背景色、主色、字体风格、圆角、图标、留白和页边距保持一致。',
    '文字与数据规范：仅使用用户提供且确认的中文文案和数据。货号、百分比、克重、厘米、尺码、温度、检测结论和功能名称必须逐字准确；禁止乱码、错别字、伪造认证和虚构实验。无法可靠排版的字段保留干净文字区域，不得输出错误内容。',
    '输出一张独立的 3:4 纵向详情页模块图，不输出整页长图，不拼接其他模块，不添加价格、优惠券、销量、平台角标、未经授权的 Logo 或水印。'
  ].filter(Boolean).join(' ');
}

function renderProductDetailUploadGroup(group, task = activeCreateTask()) {
  const value = productDetailAssetValue(group.id, task);
  const full = value.images.length >= group.max;
  return `<article class="product-detail-upload-card ${value.images.length ? 'is-ready' : ''}">
    <header><span><i data-lucide="${group.icon}"></i></span><div><small>${group.badge} · 最多 ${group.max} 张</small><strong>${group.label}</strong></div><b>${value.images.length} / ${group.max}</b></header>
    ${value.images.length
      ? `<div class="product-detail-upload-thumbs">${value.images.map((image, index) => `<figure><img src="${escapeHtml(image)}" alt="${escapeHtml(value.names[index] || `${group.label}${index + 1}`)}" /><figcaption>${escapeHtml(value.names[index] || `图片 ${index + 1}`)}</figcaption><button type="button" data-action="clear-product-detail-asset" data-group="${group.id}" data-index="${index}" aria-label="移除${escapeHtml(value.names[index] || '图片')}"><i data-lucide="x"></i></button></figure>`).join('')}</div>`
      : `<div class="product-detail-upload-empty"><i data-lucide="${group.icon}"></i><span>等待上传</span></div>`}
    <p>${group.description}</p>
    <label class="btn btn-quiet product-detail-upload-button ${full ? 'is-disabled' : ''}"><i data-lucide="${full ? 'circle-check' : 'upload'}"></i>${full ? '已达到上限' : value.images.length ? '继续添加' : `上传${group.label}`}<input type="file" accept="image/jpeg,image/png,image/webp" multiple data-product-detail-upload="${group.id}" ${full ? 'disabled' : ''} /></label>
  </article>`;
}

function renderProductDetailPagePlanner(task = activeCreateTask()) {
  const selectedIds = selectedProductDetailModules(task, false).map(item => item.id);
  const facts = productDetailFacts(task, false);
  return `<section id="product-detail-page-planner" class="primary-asset-section full product-detail-page-planner" aria-labelledby="product-detail-page-title">
    <div class="primary-asset-head"><span class="primary-asset-icon"><i data-lucide="panels-top-left"></i></span><div><h3 id="product-detail-page-title">雪中飞 KIDS 产品详情页规划</h3><p>顺序来自雪中飞 KIDS 淘系羽绒服详情页样本：先种草与看款，再建立参数信任，最后完成颜色、尺码选择和连续 LOOK 收尾。</p></div></div>
    <div class="product-detail-research-note"><i data-lucide="search-check"></i><span><strong>调研基线已锁定</strong><small>系列首屏 → 核心卖点 → 版型设计 → 工艺细节 → 羽绒参数/保暖科技 → 面料内里 → 颜色 → 产品信息 → 尺码/试穿 → 连续模特展示</small></span><button type="button" class="btn btn-primary product-detail-demo-button ${state.productDetailDemoLoaded ? 'is-loaded' : ''}" data-action="load-product-detail-demo"><i data-lucide="${state.productDetailDemoLoaded ? 'refresh-cw' : 'database-zap'}"></i>${state.productDetailDemoLoaded ? '重新载入演示数据' : '加载完整演示数据'}</button></div>
    <div class="product-detail-upload-grid">${PRODUCT_DETAIL_UPLOAD_GROUPS.map(group => renderProductDetailUploadGroup(group, task)).join('')}</div>
    <div class="product-detail-copy-grid">
      <div class="form-field"><label for="task-product-detail-selling-points">核心卖点文案 <small>建议 3-4 条</small></label><textarea id="task-product-detail-selling-points" maxlength="500" placeholder="每行一条，例如：轻盈蓬松 / 防风保暖 / 舒适有型">${escapeHtml(facts.sellingPoints)}</textarea></div>
      <div class="form-field"><label for="task-product-detail-facts">产品事实与参数 <small>不得由模型猜测</small></label><textarea id="task-product-detail-facts" maxlength="1200" placeholder="货号、面料、里料、填充物、绒子含量、充绒量、蓬松度、清洁度、科技证明等">${escapeHtml(facts.facts)}</textarea></div>
      <div class="form-field full"><label for="task-product-detail-size-notes">尺码与试穿信息 <small>可配合上传尺码表</small></label><textarea id="task-product-detail-size-notes" maxlength="1000" placeholder="尺码表、建议身高、模特身高/体重/试穿尺码、测量误差说明">${escapeHtml(facts.sizeNotes)}</textarea></div>
    </div>
    <div class="product-detail-module-head"><span><strong>详情页模块与顺序</strong><small>可取消不适用模块；模块会按编号分别生成，支持后续单张重生。</small></span><b>${selectedIds.length} 个模块</b></div>
    <div class="product-detail-module-grid">${PRODUCT_DETAIL_MODULES.map(module => `<label class="product-detail-module-option"><input type="checkbox" name="task-product-detail-module" value="${module.id}" ${selectedIds.includes(module.id) ? 'checked' : ''} /><span><em>${String(module.order).padStart(2, '0')}</em><span><small>${module.phase} · ${module.badge}${module.required ? ' · 建议保留' : ''}</small><strong>${module.title}</strong></span><i data-lucide="grip-vertical"></i></span></label>`).join('')}</div>
    <div class="product-detail-gpt-lock"><i data-lucide="${state.productDetailDemoLoaded ? 'flask-conical' : 'sparkles'}"></i><span><strong>${state.productDetailDemoLoaded ? '当前为模拟演示提交' : '生图优先：Kie.ai GPT Image 2'}</strong><small>${state.productDetailDemoLoaded ? '点击底部提交会创建 12 个本地模拟模块，不调用、不扣除 Kie.ai 额度。重新进入产品详情页并上传真实资料后恢复正式生图。' : 'GPT 负责视觉模块生成与图文理解；商品参数、尺码、认证和功能结论仍只取自运营上传资料。'}</small></span></div>
  </section>`;
}

function loadProductDetailDemoData() {
  const product = productCatalog.find(item => item.id === PRODUCT_DETAIL_DEMO_DATA.productId) || availableBrandProducts()[0];
  if (!product) return showToast('当前没有可用于演示的已启用商品', 'package-x');

  state.createMode = 'product-detail';
  state.activeCreateTaskId = '';
  state.createResultProductId = '';
  state.createResultCandidateIndex = 0;
  state.createProductId = product.id;
  state.createProductIds = [product.id];
  state.uploadedSources = true;
  state.sourceProductId = product.id;
  state.sourceProductIds = [product.id];
  state.selectedSourceIds = productSourceIds(product);
  state.originalImages = [];
  state.originalImageNames = [];
  state.originalImageViews = [];

  PRODUCT_DETAIL_UPLOAD_GROUPS.forEach(group => {
    const key = `productDetail${group.id[0].toUpperCase()}${group.id.slice(1)}Images`;
    const demoGroup = PRODUCT_DETAIL_DEMO_DATA[group.id] || { images: [], names: [] };
    state[key] = [...demoGroup.images];
    state[`${key}Names`] = [...demoGroup.names];
  });

  state.productDetailModuleIds = [...PRODUCT_DETAIL_DEMO_DATA.modules];
  state.productDetailSellingPoints = PRODUCT_DETAIL_DEMO_DATA.sellingPoints;
  state.productDetailFacts = PRODUCT_DETAIL_DEMO_DATA.facts;
  state.productDetailSizeNotes = PRODUCT_DETAIL_DEMO_DATA.sizeNotes;
  state.productDetailDemoLoaded = true;
  state.generationPrompts['product-detail'] = defaultGenerationPrompt(createModes.find(mode => mode.id === 'product-detail'));
  state.kieModelByMode['product-detail'] = 'gpt-image-2-image-to-image';

  setView('create');
  return showToast('完整演示数据已载入；点击提交会创建本地模拟结果，不调用 Kie.ai', 'database-zap');
}

function productDetailDemoResultImage(moduleId) {
  const resultByModule = {
    hero: images.demoScene,
    'selling-overview': './assets/product-detail/demo-product-data.png',
    'design-fit': images.demoTryon,
    'craft-details': images.demoDetail,
    'down-spec': './assets/product-detail/demo-product-data.png',
    'warm-tech': './assets/product-detail/demo-product-data.png',
    'fabric-lining': images.demoDetail,
    colorways: images.demoWhite,
    'product-info': './assets/product-detail/demo-product-data.png',
    'size-guide': './assets/product-detail/demo-size-guide.png',
    'model-reference': images.demoTryon,
    'look-gallery': images.demoScene
  };
  return resultByModule[moduleId] || images.demoDetail;
}

function selectedGarmentStructure() {
  const task = activeCreateTask();
  return document.getElementById('task-garment-structure')?.value || task?.garmentStructure || task?.hoodType || state.garmentStructure || state.whiteHoodType || 'reference';
}

function selectedGarmentVolume(task = activeCreateTask(), useCurrentInputs = true) {
  const selected = useCurrentInputs ? document.getElementById('task-garment-volume')?.value : '';
  const id = selected || task?.garmentVolume || state.garmentVolume || 'reference';
  return GARMENT_VOLUME_OPTIONS.find(item => item.id === id) || GARMENT_VOLUME_OPTIONS.find(item => item.id === 'reference') || GARMENT_VOLUME_OPTIONS[0];
}

function whiteViewSet(id) {
  return WHITE_VIEW_SETS.find(item => item.id === id) || WHITE_VIEW_SETS[0];
}

function selectedWhiteViewSet(task = activeCreateTask(), useCurrentInputs = true) {
  const selected = useCurrentInputs ? document.querySelector('input[name="task-white-view-set"]:checked')?.value : '';
  return whiteViewSet(selected || task?.whiteViewSet || state.whiteViewSet || 'front-1');
}

function whiteSubjectScale(id) {
  return WHITE_SUBJECT_SCALE_OPTIONS.find(item => item.id === String(id || '')) || WHITE_SUBJECT_SCALE_OPTIONS[1];
}

function selectedWhiteSubjectScale(task = activeCreateTask(), useCurrentInputs = true) {
  const selected = useCurrentInputs ? document.getElementById('task-white-subject-scale')?.value : '';
  return whiteSubjectScale(selected || task?.whiteSubjectScale || state.whiteSubjectScale || '74');
}

function selectedFourKStrategy() {
  const task = activeCreateTask();
  return document.getElementById('task-four-k-strategy')?.value || task?.fourKStrategy || state.fourKStrategy || 'clean-two-pass';
}

function garmentStructurePrompt(structure = selectedGarmentStructure()) {
  return GARMENT_STRUCTURE_OPTIONS.find(item => item.id === structure)?.prompt || GARMENT_STRUCTURE_OPTIONS[0].prompt;
}

function completeGenerationPromptVariants(mode, basePrompt) {
  const task = activeCreateTask();
  const product = selectedCreateProducts()[0];
  const productName = product?.name || task?.productNames?.[0] || task?.name || document.getElementById('task-name')?.value || '当前商品';
  const referenceCount = Math.max(1, Number(state.originalImages?.length || task?.originalImageCount || 0) + (product?.image ? 1 : 0));
  const digitalModel = modelItems.find(item => item.id === (document.getElementById('task-digital-model')?.value || state.createDigitalModelId));
  const pose = poseItems.find(item => item.id === (document.getElementById('task-pose')?.value || state.createPoseId));
  if (mode?.id === 'white') {
    const structurePrompt = garmentStructurePrompt();
    const volume = selectedGarmentVolume(task);
    const viewSet = selectedWhiteViewSet(task);
    const scale = selectedWhiteSubjectScale(task);
    const sanitizedBasePrompt = sanitizeWhiteGenerationPrompt(basePrompt);
    const selectedResolution = document.getElementById('task-resolution')?.value || task?.resolution || state.kieResolution || '4K';
    const selectedModel = document.getElementById('task-model')?.value || selectedKieModelForMode(mode, task);
    const usesCleanFourK = selectedModel === 'nano-banana-pro' && selectedResolution === '4K' && selectedFourKStrategy() === 'clean-two-pass';
    const referenceViews = (state.originalImages?.length ? state.originalImages : task?.originalImages || []).map((_, index) =>
      state.originalImageViews?.[index] || task?.originalImageViews?.[index] || inferProductReferenceView(state.originalImageNames?.[index] || task?.originalImageNames?.[index], index)
    );
    const hasBackReference = referenceViews.includes('back');
    const viewRules = {
      front: '正面视图：镜头严格位于商品正前方，左右对称，完整展示正面门襟、口袋、Logo 与正面结构。',
      left: '左侧视图：将同一商品向左水平旋转 90 度，完整展示左侧轮廓、厚度、袖型或袖窿、衣长和侧缝，不得混入正面或背面。',
      right: '右侧视图：将同一商品向右水平旋转 90 度，完整展示右侧轮廓、厚度、袖型或袖窿、衣长和侧缝，不得镜像复制左侧细节。',
      back: `背面视图：把同一件商品水平旋转 180 度，镜头严格位于商品正后方，只展示真实后背；正面拉链、门襟、口袋、胸标和正面装饰必须完全不可见。完整展示后背版型、后背绗线、帽子与后领连接、侧缝和下摆，禁止生成“背面身体但保留正面部件”的伪背面。${hasBackReference ? '已提供真实背面参考，必须以背面参考为最高结构依据，不得被正面参考覆盖。' : '当前没有真实背面参考，只能进行保守重建：不得虚构未经参考确认的后背 Logo、口袋、装饰、拼接或特殊绗线。'}`
    };
    const views = viewSet.views.map(view => ({ ...view, rule: `${viewRules[view.id]} 画面必须是无人、无人台、无人体痕迹的纯商品静物图。` }));
    const assemblePrompt = (view, prompt, count) => [
      `以提供的 ${count} 张参考图中的“${productName}”为唯一商品依据。`,
      prompt,
      whiteReferenceIsolationRule,
      view.rule,
      structurePrompt,
      volume.prompt,
      garmentSurfaceWrinklePrompt,
      scale.prompt,
      '强制一致性要求：必须保持商品颜色、版型、Logo、拉链、口袋、领型、帽子有无、绗线和面料质感完全一致。',
      '质感验收要求：轮廓有型但不重做版型，填充蓬松但不过度鼓胀，面料、绗线、门襟、拉链、口袋和边缘清晰可读。',
      '强制完整性要求：商品必须完整入镜，四周保留安全留白，商品最高点、领口、袖口、侧缝和下摆均不得被裁切或超出画布。',
      '强制纯净要求：画面只能出现一件商品。绝对禁止人物、模特、儿童、成人、面部、头发、头颈、皮肤、手、脚、四肢、身体局部、人体轮廓、人体倒影、假人模特、隐形人台、人台残留、衣架、支架以及任何人形阴影；不得用人体穿着或撑起衣服。',
      '每张图只展示一个视角、一个商品，不得拼图、分屏或同时出现多个角度。',
      whiteBackgroundIntegrityRule,
      '不得增加文字、价格、促销标签、道具或未经确认的功能元素。'
    ].filter(Boolean).join(' ');
    const draftVariants = views.map(view => ({
      ...view,
      label: usesCleanFourK ? `${view.label} 2K 纯净底稿` : view.label,
      prompt: assemblePrompt(view, sanitizedBasePrompt, referenceCount)
    }));
    if (!usesCleanFourK) return draftVariants;
    return [
      ...draftVariants,
      ...views.map(view => ({
        ...view,
        id: `${view.id}-4k-final`,
        label: `${view.label} 原生 4K 定稿`,
        prompt: assemblePrompt(view, whiteNativeFourKRefinePrompt, 1)
      }))
    ];
  }
  if (mode?.id === 'tryon') {
    const presentation = selectedTryonPresentation(task);
    const shotSet = selectedTryonShotSet(task);
    const whiteReference = selectedTryonWhiteReference(task);
    const overriddenPrompt = applyTryonSettingsToPrompt(basePrompt, presentation);
    return shotSet.shots.map(shot => ({
      id: shot.id,
      label: `${shotSet.label} · ${shot.label}`,
      prompt: [
        `使用商品参考图中的“${productName}”。`,
        overriddenPrompt,
        `当前拍摄套组：${shotSet.label}；当前镜头：${shot.label}。${shot.prompt}`,
        `指定童模：${digitalModel?.name || task?.digitalModelName || '所选欧美童模'}。首张使用系统匹配的姿势参考建立定妆；后续镜头只沿用首张人物、穿搭和背景，动作与景别按当前镜头文字硬约束执行。`,
        digitalModel?.stylingReferenceImage || task?.stylingReferenceImage
          ? `PDF 穿搭参考：${digitalModel?.stylingReferenceName || task?.stylingReferenceName || '已绑定搭配'}。${digitalModel?.stylingReferenceInstruction || task?.stylingReferenceInstruction || '只用于锁定内搭、下装、袜鞋和配饰，不得覆盖模特身份或商品外套。'}`
          : '',
        whiteReference ? `商品参考来源：${whiteReference.name}，按正面、侧面、背面三视图共同锁定商品。` : '商品参考来源：当前单品原图或运营上传原图。',
        '商品图、模特图、穿搭图和姿势图必须严格隔离用途：商品图只决定外套；模特图只决定人物身份；穿搭图只决定内搭、下装、袜鞋与配饰；姿势图只决定动作。不得交叉复制其他参考图中的人物、外套或背景。',
        '人物与整套穿搭连续性硬锁定：首张生成图作为本套组唯一的定妆基准。后续每张必须保持同一童模、同一脸部五官、同一发型、同一身形比例、同一肤色、同一内搭、同一下装、同一袜子、同一鞋、同一配饰，以及完全一致的颜色、材质和搭配方式；不得出现相似但不同的模特。',
        faceIdentityRealismPrompt,
        bodyProportionPreservationPrompt,
        '棚拍背景连续性硬锁定：后续每张必须逐项复制首张的背景颜色与纹理、地面材质、背景与地面交界、灯光方向、亮度、色温、曝光、阴影软硬和相机成像质感。仅允许当前镜头指定的视角、动作和套组拉链状态变化，不得更换摄影棚、背景或灯光方案。',
        '标准棚拍环境：使用同一白色无影墙，背景到地面过渡干净，光线柔和、自然、略偏暖；阴影轻而有方向，禁止脏点、杂色、硬折线、过曝和重黑硬影。',
        '强制版型锁定：商品三视图优先级最高，肩线、胸围轮廓、衣长、袖长、下摆宽度、充绒体积、分割比例和绗线间距不得改变。版型选项只用于选择合适的穿着松量，禁止重做纸样。',
        '强制材质锁定：保持参考图中的面料组织、厚薄、蓬松度、哑光或光泽、褶皱方式、走线和填充质感，不得替换成其他面料、塑料感、皮革感或过度磨皮。',
        presentation.volume.prompt,
        garmentSurfaceWrinklePrompt,
        '除明确选择的拉链开合状态外，必须保持商品颜色、Logo、拉链结构、拉头、门襟、口袋、帽型和绗线完全一致。',
        shot.framing === 'half'
          ? '半身景别硬锁定：构图范围从头顶到大腿中部，头部、双臂、衣服领口到下摆及口袋必须完整入镜；腿部和鞋不要求入镜。不得裁成胸像、头像或商品局部特写。'
          : '全身景别硬锁定：必须从头顶到鞋底完整入镜，头部、双臂、衣服、腿部和鞋均不得被裁切；人物高度约占画面 72% 至 80%，四周保留稳定安全留白。',
        '输出前逐项自检：同一模特、同一脸、同一发型、同一头身比、肩宽、躯干长度、腿身比与关节位置、同一商品、同一内搭与下装、同一鞋袜配饰、同一背景与灯光；商品轮廓有型、羽绒蓬松、材质清晰、镜头景别正确。任一项变化都必须先修正再输出。',
        '不得生成成人模特或非欧美童模，不得改变商品结构，不得增加文字、价格或促销标签。'
      ].filter(Boolean).join(' ')
    }));
  }
  if (mode?.id === 'detail') {
    const focus = selectedDetailFocus(task);
    return [{
      id: 'detail',
      label: `口袋内衬特写 · ${focus.label.replace('（推荐）', '')}`,
      prompt: buildDetailWorkflowPrompt(basePrompt, focus)
    }];
  }
  if (mode?.id === 'product-detail-image') {
    return selectedProductDetailImageModules(task).map(module => ({
      id: module.id,
      label: `${String(module.order).padStart(2, '0')} · ${module.title}`,
      prompt: buildProductDetailImageModulePrompt(basePrompt, module, task, true)
    }));
  }
  if (mode?.id === 'product-detail') {
    return selectedProductDetailModules(task).map(module => ({
      id: module.id,
      label: `${String(module.order).padStart(2, '0')} · ${module.title}`,
      prompt: buildProductDetailModulePrompt(basePrompt, module, task)
    }));
  }
  return [];
}

function renderCompletePromptPreview(mode, basePrompt) {
  const variants = completeGenerationPromptVariants(mode, basePrompt);
  if (!variants.length && mode?.id === 'product-detail-image') {
    return '<section id="complete-generation-prompts" class="complete-generation-prompts is-empty full"><header><span><strong>模型最终收到的完整提示词</strong><small>选择至少一张图片的生成细节后显示</small></span><b>0 条</b></header></section>';
  }
  if (!variants.length) return '';
  return `<section id="complete-generation-prompts" class="complete-generation-prompts full"><header><span><strong>模型最终收到的完整提示词</strong><small>包含可编辑内容和系统强制规则</small></span><b>${variants.length} 条</b></header><div>${variants.map(variant => `<article><div><strong>${escapeHtml(variant.label)}</strong><small>${variant.prompt.length} 字</small></div><pre>${escapeHtml(variant.prompt)}</pre></article>`).join('')}</div></section>`;
}

function updateCompletePromptPreview() {
  const mode = activeCreateMode();
  const preview = document.getElementById('complete-generation-prompts');
  const field = document.getElementById('task-generation-prompt');
  if (!mode?.apiModel || !preview || !field) return;
  preview.outerHTML = renderCompletePromptPreview(mode, field.value.trim());
}

function ensureCompletePromptPreview() {
  const mode = activeCreateMode();
  const field = document.getElementById('task-generation-prompt');
  if (!mode?.apiModel || !field) return;
  const next = renderCompletePromptPreview(mode, field.value.trim());
  const current = document.getElementById('complete-generation-prompts');
  if (current) current.outerHTML = next;
  else document.querySelector('.generation-prompt-field')?.insertAdjacentHTML('beforeend', next);
}

function activeCreateMode() {
  return createModes.find(mode => mode.id === state.createMode) || null;
}

const viewNames = {
  dashboard: '工作台',
  tasks: '任务',
  create: '新建任务',
  assets: '单品与成品',
  shooting: '拍摄资产',
  templates: '模板中心',
  brand: '品牌规范',
  analytics: '数据看板',
  admin: '管理后台',
  settings: '系统设置'
};

const reviewItems = [
  { id: 'rev-01', taskId: 'task-0717-021', reviewStatus: '待审核', image: images.lime, generated: images.lime, name: '轻量连帽羽绒服 · 青柠绿', sku: 'XZF-KID-25031-GN', type: '场景主图', count: 6, time: '12 分钟前', model: 'Doubao Seedream 5.0 Lite', template: '雪地场景 01' },
  { id: 'rev-02', taskId: 'task-0717-020', reviewStatus: '待审核', image: images.blue, generated: images.blue, name: '儿童三防羽绒服 · 湖蓝', sku: 'XZF-KID-25028-BL', type: '白底图', count: 8, time: '28 分钟前', model: 'Doubao Seedream 5.0 Lite', template: '标准白底 02' },
  { id: 'rev-03', taskId: 'task-0717-019', reviewStatus: '待审核', image: images.coral, generated: images.coral, name: '蓬松保暖短款 · 珊瑚红', sku: 'XZF-KID-25019-RD', type: '详情模块', count: 5, time: '43 分钟前', model: 'Doubao Seedream 5.0 Lite', template: '保暖卖点 03' },
  { id: 'rev-04', taskId: 'task-0717-018', reviewStatus: '待审核', image: images.night, generated: images.scene, name: '户外机能羽绒服 · 曜石黑', sku: 'XZF-KID-25044-BK', type: '主图变体', count: 4, time: '1 小时前', model: 'Doubao Seedream 5.0 Lite', template: '暗色陈列 01' }
];

const assetItems = [
  { image: images.lime, title: '轻量连帽羽绒服 · 主图', meta: 'XZF-KID-25031-GN · 1:1', type: '主图', time: '今天 14:26' },
  { image: images.scene, title: '雪地机能场景 · 候选 03', meta: 'XZF-KID-25044-BK · 4:3', type: '场景图', time: '今天 14:18' },
  { image: images.blue, title: '儿童三防羽绒服 · 白底', meta: 'XZF-KID-25028-BL · 1:1', type: '白底图', time: '今天 13:42' },
  { image: images.coral, title: '蓬松保暖短款 · 主图', meta: 'XZF-KID-25019-RD · 1:1', type: '主图', time: '今天 13:20' },
  { image: images.night, title: '户外机能羽绒服 · 细节', meta: 'XZF-KID-25044-BK · 3:4', type: '详情图', time: '昨天 18:36' },
  { image: images.lime, title: '青柠绿面料细节 · 候选 02', meta: 'XZF-KID-25031-GN · 3:4', type: '详情图', time: '昨天 17:54' },
  { image: images.blue, title: '湖蓝款正面标准照', meta: 'XZF-KID-25028-BL · 1:1', type: '白底图', time: '昨天 16:28' },
  { image: images.coral, title: '珊瑚红活动主图 · 候选 04', meta: 'XZF-KID-25019-RD · 1:1', type: '活动图', time: '昨天 15:09' }
].map((item, index) => ({
  ...item,
  id: `asset-${String(index + 1).padStart(2, '0')}`,
  sku: item.meta.split(' · ')[0],
  ratio: item.meta.split(' · ')[1],
  channel: ['天猫旗舰店', '全渠道适配', '京东自营', '抖音商城', '全渠道适配', '天猫旗舰店', '京东自营', '抖音商城'][index],
  template: ['标准白底图 02', '雪地场景主图 01', '标准白底图 02', '上新活动主图 02', '商品细节特写 03', '商品细节特写 03', '标准白底图 02', '上新活动主图 02'][index],
  dimensions: item.meta.endsWith('3:4') ? '1500 × 2000 px' : item.meta.endsWith('4:3') ? '2000 × 1500 px' : '2000 × 2000 px',
  size: `${(3.1 + index * .27).toFixed(1)} MB`,
  usage: [32, 18, 41, 27, 15, 12, 36, 22][index],
  favorite: false
}));

const templateItems = [
  { id: 'tpl-01', image: images.blue, title: '标准白底图 02', description: '抠图、零阴影纯白背景与居中构图', usage: 286, status: '已启用', type: '白底图' },
  { id: 'tpl-02', image: images.demoScene, title: '雪地场景主图 01', description: '欧美童模冬季雪景、商品主体保护与渠道安全留白', usage: 124, status: '已启用', type: '场景图', prompt: '使用欧美童模（欧美面孔、自然儿童比例）展示商品，置于真实冬季雪地场景；保持商品颜色、版型、拉链、口袋与绗线一致，并为渠道文案预留安全区。', negativePrompt: '不得生成成人模特或非欧美童模；禁止改变商品颜色、版型、Logo、拉链、口袋和绗线；禁止遮挡商品主体。' },
  { id: 'tpl-03', image: images.night, title: '商品细节特写 03', description: '面料、拉链、绗线与帽型局部放大', usage: 98, status: '已启用', type: '详情图' },
  { id: 'tpl-04', image: images.coral, title: '保暖卖点详情 03', description: '模块化卖点区、参数位与商品细节组合', usage: 76, status: '已启用', type: '详情图' },
  { id: 'tpl-05', image: images.lime, title: '全渠道比例适配', description: '1:1、3:4、4:3 与 16:9 智能扩图', usage: 215, status: '草稿', type: '尺寸适配' },
  { id: 'tpl-06', image: images.coral, title: '上新活动主图 02', description: '活动信息位、卖点留白与受控背景替换', usage: 61, status: '草稿', type: '活动图' },
  { id: 'tpl-07', image: images.demoTryon, title: '欧美童模上身 01', description: '欧美数字童模、专业姿势、版型与商品颜色保护', usage: 42, status: '已启用', type: '模特图', prompt: '使用欧美童模（欧美面孔、自然儿童比例）按所选姿势完整穿着商品；保持商品颜色、版型、帽型、拉链、口袋与绗线完全一致，并按照已选版型、衣长、神态和棚拍灯光完成专业服装目录拍摄。', negativePrompt: '不得生成成人模特或非欧美童模；禁止改变商品颜色、版型、Logo、拉链、口袋和绗线；禁止夸张姿势、不自然肢体或成人化神态。' },
  { id: 'tpl-08', image: images.demoDetail, title: '雪中飞 KIDS 羽绒服详情页 01', description: '淘系顺序：首屏、卖点、版型工艺、羽绒科技、参数尺码与连续 LOOK', usage: 0, status: '已启用', type: '产品详情页', prompt: '按雪中飞 KIDS 羽绒服详情页调研顺序生成独立纵向模块；商品与数据真实性优先，页面视觉统一，卖点、参数和尺码只使用运营确认资料。', negativePrompt: '禁止串款、改色、改变商品结构、虚构功能科技认证、编造参数尺码、输出乱码或未经授权的价格促销信息。' },
  { id: 'tpl-09', image: images.demoDetail, title: '平铺静物产品细节 01', description: '按参考文件逐张生成整件、帽领、袖口、拉链、口袋、绗线、Logo、抽绳、背带、面料和防泼水展示', usage: 0, status: '已启用', type: '产品细节图', prompt: '使用当前选择的图像编辑模型，以商品参考图为唯一事实依据，选择项、构图、质感和表现以《平铺静物拍摄参考》为标准。逐张生成 90° 俯视白色桌面平铺纯商品摄影，必须质感清晰、羽绒蓬松、整体有型、光感有层次，保留细微自然褶皱，不能修得过度或把羽绒做扁做塌。必须去除人物、手、皮肤、头发、衣架、道具和原场景。参考图中没有或看不清的细节不生成，不改变商品结构、颜色、Logo、辅料和面料组织。', negativePrompt: '禁止人物、模特、手、人体元素、衣架、假人、道具、原场景、斜拍、侧拍、挂拍；禁止串款、改色、凭空新增或补画结构；禁止改变绗线和辅料、压扁或夸张羽绒填充、过度修图、磨平真实纹理、生成拼图、伪文字、价格、促销标签或水印。' }
];

const modelItems = [
  { id: 'ai-kid-001', code: 'KID-M01', name: 'Noah', image: images.modelBoySmall, resultImage: images.tryonLime, ageGroup: '3-6 岁', age: 5, gender: '男', style: '欧美自然', hair: '浅棕短发', poseCount: 6, usage: 42, status: '已启用', favorite: true, version: 'ID v1.3', quality: 97, created: '7 月 20 日', note: '欧美童模，纯白棚拍底图，适合上装正面展示。' },
  { id: 'ai-kid-002', code: 'KID-M02', name: 'Mia', image: images.modelGirlSmall, ageGroup: '3-6 岁', age: 6, gender: '女', style: '欧美自然', hair: '金棕齐肩发', poseCount: 5, usage: 36, status: '已启用', favorite: false, version: 'ID v1.2', quality: 96, created: '7 月 20 日', note: '欧美童模，纯白棚拍底图，适合针织上装与配件展示。' },
  { id: 'ai-kid-003', code: 'KID-M03', name: 'Leo', image: images.modelBoyMiddle, resultImage: images.tryonLime, ageGroup: '7-10 岁', age: 9, gender: '男', style: '欧美运动', hair: '浅棕短发', poseCount: 8, usage: 67, status: '已启用', favorite: true, version: 'ID v1.5', quality: 98, created: '7 月 20 日', note: '欧美童模，纯白棚拍底图，适合下装与机能单品展示。' },
  { id: 'ai-kid-004', code: 'KID-M04', name: 'Sophie', image: images.modelGirlMiddle, ageGroup: '7-10 岁', age: 10, gender: '女', style: '欧美清新', hair: '浅金马尾', poseCount: 7, usage: 53, status: '已启用', favorite: false, version: 'ID v1.4', quality: 97, created: '7 月 20 日', note: '欧美童模，纯白棚拍底图，适合马甲与侧身版型展示。' },
  { id: 'ai-kid-005', code: 'KID-M05', name: 'Finn', image: images.modelBoyOlder, ageGroup: '11-14 岁', age: 13, gender: '男', style: '欧美运动', hair: '深金短发', poseCount: 6, usage: 31, status: '已启用', favorite: false, version: 'ID v1.1', quality: 95, created: '7 月 20 日', note: '欧美大童模特，纯白棚拍底图，适合裤装与层搭展示。' },
  { id: 'ai-kid-006', code: 'KID-M06', name: 'Clara', image: images.modelGirlOlder, ageGroup: '11-14 岁', age: 14, gender: '女', style: '欧美简约', hair: '赤棕中长发', poseCount: 6, usage: 28, status: '草稿', favorite: false, version: 'ID v1.0', quality: 94, created: '7 月 20 日', note: '欧美大童模特，纯白棚拍底图，适合针织与城市简约单品。' },
  { id: 'ai-kid-007', code: 'KID-M07', name: 'Oliver', image: images.modelBoyStudioFront, ageGroup: '7-10 岁', age: 8, gender: '男', style: '欧美棚拍', hair: '浅棕短发', poseCount: 4, usage: 0, status: '已启用', favorite: false, version: 'ID v2.0', quality: 98, created: '7 月 28 日', note: 'Nano Banana Pro 生成。正面标准展示，表情沉稳，适合基础上装与版型对比。' },
  { id: 'ai-kid-008', code: 'KID-M08', name: 'Ella', image: images.modelGirlStudio45, ageGroup: '7-10 岁', age: 9, gender: '女', style: '欧美棚拍', hair: '浅金低马尾', poseCount: 4, usage: 0, status: '已启用', favorite: false, version: 'ID v2.0', quality: 98, created: '7 月 28 日', note: 'Nano Banana Pro 生成。45 度自然站姿与轻微微笑，适合侧身版型展示。' },
  { id: 'ai-kid-009', code: 'KID-M09', name: 'Mason', image: images.modelBoyStudioWalk, ageGroup: '11-14 岁', age: 12, gender: '男', style: '欧美棚拍', hair: '深金短发', poseCount: 4, usage: 0, status: '已启用', favorite: false, version: 'ID v2.0', quality: 98, created: '7 月 28 日', note: 'Nano Banana Pro 生成。受控自然行走姿态，适合机能款与中长款动态展示。' },
  { id: 'ai-kid-010', code: 'KID-M10', name: 'Ruby', image: images.modelGirlStudioSide, ageGroup: '11-14 岁', age: 12, gender: '女', style: '欧美棚拍', hair: '赤棕中长发', poseCount: 4, usage: 0, status: '已启用', favorite: false, version: 'ID v2.0', quality: 98, created: '7 月 28 日', note: 'Nano Banana Pro 生成。三分之四侧身与自然神态，适合修身与中长款轮廓展示。' },
  {
    id: 'look-plan-ivan',
    code: 'LOOK-IVAN',
    name: 'Ivan',
    image: images.modelIvanMaster,
    stylingReferenceImage: images.stylingIvanT6059,
    stylingReferenceName: 'PDF T-6059 男童搭配',
    stylingReferenceInstruction: '只采用搭配页右侧方案中的浅蓝衬衫、米色麻花针织内搭、驼色宽松长裤和米色低帮鞋；忽略搭配页人物的脸、身体、姿势、帽子、商品外套和背景。',
    ageGroup: '11-14 岁',
    age: 12,
    gender: '男',
    style: '欧美自然 · PDF 指定',
    hair: '浅棕自然卷发',
    poseCount: 6,
    usage: 0,
    status: '已启用',
    favorite: true,
    version: 'LOOK 2026',
    quality: 99,
    created: '7 月 30 日',
    sourceLabel: 'LOOK 拍摄执行方案',
    note: 'PDF 指定男模。生成时自动绑定 T-6059 男童内搭、下装与鞋履参考，脸部以 Ivan 母版为唯一依据。'
  },
  {
    id: 'look-plan-kamila',
    code: 'LOOK-KAMILA',
    name: 'Kamila',
    image: images.modelKamilaMaster,
    stylingReferenceImage: images.stylingKamilaT6059,
    stylingReferenceName: 'PDF T-6059 女童搭配',
    stylingReferenceInstruction: '只采用搭配页最右侧方案中的浅紫针织内搭、白色小翻领、浅灰针织短裙、米色罗纹袜套和白棕系带鞋；忽略搭配页人物的脸、身体、姿势、眼镜、手袋、商品外套和背景。',
    ageGroup: '11-14 岁',
    age: 11,
    gender: '女',
    style: '欧美自然 · PDF 指定',
    hair: '棕色长卷发',
    poseCount: 6,
    usage: 0,
    status: '已启用',
    favorite: true,
    version: 'LOOK 2026',
    quality: 99,
    created: '7 月 30 日',
    sourceLabel: 'LOOK 拍摄执行方案',
    note: 'PDF 指定女模。生成时自动绑定 T-6059 女童内搭、下装与鞋履参考，脸部以 Kamila 母版为唯一依据。'
  }
];

const poseItems = [
  { id: 'pose-front', name: '正面自然站立', image: images.modelBoySmall, ageGroup: '全年龄段', type: '标准展示', usage: 128, status: '已启用' },
  { id: 'pose-pocket', name: '双手轻放裤袋', image: images.modelBoyMiddle, ageGroup: '7-14 岁', type: '机能展示', usage: 86, status: '已启用' },
  { id: 'pose-side', name: '45 度侧身', image: images.modelGirlMiddle, ageGroup: '7-14 岁', type: '版型展示', usage: 74, status: '已启用' },
  { id: 'pose-straight', name: '大童正面站姿', image: images.modelGirlOlder, ageGroup: '11-14 岁', type: '长款展示', usage: 43, status: '已启用' },
  { id: 'pose-softbox-front', name: '正面标准展示（柔光）', image: images.modelBoyStudioFront, ageGroup: '7-10 岁', type: '基础版型', usage: 0, status: '已启用', expression: '沉稳自然', lighting: '双柔光棚拍' },
  { id: 'pose-45-silhouette', name: '45 度版型展示', image: images.modelGirlStudio45, ageGroup: '7-10 岁', type: '侧身版型', usage: 0, status: '已启用', expression: '轻微微笑', lighting: '柔和主辅光' },
  { id: 'pose-walk-controlled', name: '受控自然行走', image: images.modelBoyStudioWalk, ageGroup: '11-14 岁', type: '动态展示', usage: 0, status: '已启用', expression: '专注平静', lighting: '高显色柔光' },
  { id: 'pose-three-quarter-side', name: '三分之四侧身回望', image: images.modelGirlStudioSide, ageGroup: '11-14 岁', type: '中长款轮廓', usage: 0, status: '已启用', expression: '自信自然', lighting: '定向柔光与轮廓光' },
  { id: 'pose-contrapposto-kid', name: '轻重心转移', image: './assets/models/pose-girl-7-contrapposto-v1.png', ageGroup: '3-10 岁', type: '休闲正面', usage: 0, status: '已启用', expression: '沉稳自然', lighting: '标准双柔光' },
  { id: 'pose-clean-profile', name: '标准侧面轮廓', image: './assets/models/pose-boy-10-profile-v1.png', ageGroup: '7-14 岁', type: '侧面结构', usage: 0, status: '已启用', expression: '沉稳自然', lighting: '轮廓展示柔光' },
  { id: 'pose-back-three-quarter', name: '三分之四背面回望', image: './assets/models/pose-girl-11-back-45-v2.png', ageGroup: '7-14 岁', type: '背部版型', usage: 0, status: '已启用', expression: '自信中性', lighting: '标准双柔光' },
  { id: 'pose-sleeve-readability', name: '袖型自然展示', image: './assets/models/pose-boy-8-sleeve-display-v1.png', ageGroup: '3-10 岁', type: '袖型细节', usage: 0, status: '已启用', expression: '沉稳自然', lighting: '标准双柔光' },
  { id: 'pose-step-turn', name: '自然行走转身', image: './assets/models/pose-girl-9-step-turn-v1.png', ageGroup: '7-14 岁', type: '动态轮廓', usage: 0, status: '已启用', expression: '轻微微笑', lighting: '标准双柔光' },
  { id: 'pose-hem-check', name: '下摆版型展示', image: './assets/models/pose-boy-12-jacket-check-v1.png', ageGroup: '11-14 岁', type: '外套下摆', usage: 0, status: '已启用', expression: '自信中性', lighting: '轮廓展示柔光' },
  { id: 'pose-playful-skip', name: '童趣小跳步', image: './assets/models/pose-playful-girl-7-skip-v2.png', ageGroup: '3-10 岁', type: '童趣动态', usage: 0, status: '已启用', expression: '开朗自然', lighting: '标准双柔光' },
  { id: 'pose-playful-lean', name: '藏手好奇前倾', image: './assets/models/pose-playful-boy-8-lean-v1.png', ageGroup: '3-10 岁', type: '童趣互动', usage: 0, status: '已启用', expression: '好奇微笑', lighting: '标准双柔光' },
  { id: 'pose-playful-toe-tap', name: '侧向轻点步', image: './assets/models/pose-playful-girl-9-toe-tap-v1.png', ageGroup: '7-14 岁', type: '童趣站姿', usage: 0, status: '已启用', expression: '轻微微笑', lighting: '标准双柔光' },
  { id: 'pose-playful-airplane', name: '小飞机展开', image: './assets/models/pose-playful-boy-10-airplane-v1.png', ageGroup: '7-14 岁', type: '童趣动态', usage: 0, status: '已启用', expression: '开朗自然', lighting: '标准双柔光' },
  { id: 'pose-playful-turn-run', name: '回头轻快步', image: './assets/models/pose-playful-girl-11-turn-run-v1.png', ageGroup: '7-14 岁', type: '童趣动态', usage: 0, status: '已启用', expression: '自然笑容', lighting: '标准双柔光' },
  { id: 'pose-playful-wave', name: '交叉步轻挥手', image: './assets/models/pose-playful-boy-12-wave-v1.png', ageGroup: '11-14 岁', type: '童趣互动', usage: 0, status: '已启用', expression: '友好微笑', lighting: '标准双柔光' }
];

const sceneItems = [
  { id: 'scene-studio-gray', name: '中性灰棚拍', image: images.studioGray, type: '棚拍', ratio: '1:1 / 3:4', usage: 156, status: '已启用', note: '稳定呈现商品颜色与版型，适合主图和详情图。' },
  { id: 'scene-city-winter', name: '城市冬日步道', image: images.cityWinter, type: '户外', ratio: '3:4 / 4:3', usage: 82, status: '已启用', note: '冷灰城市空间，适合大童与机能系列。' },
  { id: 'scene-snow-forest', name: '雪地松林', image: images.scene, type: '户外', ratio: '1:1 / 4:3', usage: 124, status: '已启用', note: '冬季氛围明显，适合羽绒服活动主图。' }
];

const taskItems = [
  { id: 'task-0717-024', batch: 'KID-AI-0717-24', name: '青柠绿轻量羽绒服雪地场景', sku: 'XZF-KID-25031-GN', image: images.lime, outputImage: images.lime, type: '场景主图', channel: '天猫旗舰店', status: '生成中', progress: 68, outputs: '4 / 6', owner: '许言', created: '今天 14:32', updated: '2 分钟前', template: '雪地场景主图 01', model: 'Doubao Seedream 5.0 Lite', note: '保留商品版型、青柠色与面料纹理，生成冬季雪地陈列场景。' },
  { id: 'task-0717-023', batch: 'KID-AI-0717-23', name: '湖蓝三防款全渠道白底图', sku: 'XZF-KID-25028-BL', image: images.blue, outputImage: images.blue, type: '白底图', channel: '全渠道适配', status: '生成中', progress: 36, outputs: '3 / 8', owner: '系统', created: '今天 14:18', updated: '5 分钟前', template: '标准白底图 02', model: 'Doubao Seedream 5.0 Lite', note: '保持商品色彩，统一纯白背景、阴影和主体占比。' },
  { id: 'task-0717-021', batch: 'KID-AI-0717-21', name: '青柠绿轻量款场景主图交付', sku: 'XZF-KID-25031-GN', image: images.lime, outputImage: images.scene, type: '场景主图', channel: '天猫旗舰店', status: '待交付', progress: 100, outputs: '6 / 6', owner: '系统', created: '今天 13:46', updated: '12 分钟前', template: '雪地场景主图 01', model: 'Doubao Seedream 5.0 Lite', note: '生成完成，已创建天猫渠道交付包。' },
  { id: 'task-0717-020', batch: 'KID-AI-0717-20', name: '湖蓝三防款标准白底图交付', sku: 'XZF-KID-25028-BL', image: images.blue, outputImage: images.blue, type: '白底图', channel: '京东自营', status: '待交付', progress: 100, outputs: '8 / 8', owner: '系统', created: '今天 13:31', updated: '28 分钟前', template: '标准白底图 02', model: 'Doubao Seedream 5.0 Lite', note: '生成完成，已创建京东渠道交付包。' },
  { id: 'task-0717-019', batch: 'KID-AI-0717-19', name: '珊瑚红短款保暖详情模块', sku: 'XZF-KID-25019-RD', image: images.coral, outputImage: images.coral, type: '详情图', channel: '拼多多旗舰店', status: '待交付', progress: 100, outputs: '5 / 5', owner: '系统', created: '今天 13:08', updated: '43 分钟前', template: '保暖卖点详情 03', model: 'Doubao Seedream 5.0 Lite', note: '生成完成，已创建拼多多渠道交付包。' },
  { id: 'task-0717-018', batch: 'KID-AI-0717-18', name: '曜石黑机能款主图变体', sku: 'XZF-KID-25044-BK', image: images.night, outputImage: images.scene, type: '主图变体', channel: '多渠道交付', status: '待交付', progress: 100, outputs: '4 / 4', owner: '系统', created: '今天 12:42', updated: '1 小时前', template: '暗色陈列 01', model: 'Doubao Seedream 5.0 Lite', note: '生成完成，已创建多渠道交付包。' },
  { id: 'task-0717-017', batch: 'KID-AI-0717-17', name: '湖蓝款正面标准照归档', sku: 'XZF-KID-25028-BL', image: images.blue, outputImage: images.blue, type: '白底图', channel: '天猫旗舰店', status: '已完成', progress: 100, outputs: '8 / 8', owner: '系统', created: '今天 11:26', updated: '今天 12:04', template: '标准白底图 02', model: 'Doubao Seedream 5.0 Lite', note: '渠道交付已确认，已归档至成品资产库。' },
  { id: 'task-0717-016', batch: 'KID-AI-0717-16', name: '珊瑚红活动主图渠道适配', sku: 'XZF-KID-25019-RD', image: images.coral, outputImage: images.coral, type: '活动图', channel: '京东自营', status: '异常', progress: 47, outputs: '2 / 6', owner: '系统', created: '今天 10:54', updated: '今天 11:07', template: '上新活动主图 02', model: 'Doubao Seedream 5.0 Lite', note: '任务在渠道规格适配阶段中断。', error: '渠道安全区校验失败：商品下摆超出京东主图安全区域。' }
];

const productionStore = window.FlyKidStore;
const firstReleaseChannels = ['天猫旗舰店', '京东自营', '拼多多旗舰店', '唯品会', '淘宝店铺'];
const demoUsers = [
  { id: 'user-admin', name: '陈澈', initials: '陈', role: '超级管理员', scope: '生产与系统治理' },
  { id: 'user-operator', name: '林知夏', initials: '林', role: '运营操作员', scope: '创建任务、选图归档与资产管理' }
];
let currentUser = productionStore ? productionStore.get('currentUser', demoUsers[0]) : demoUsers[0];

const roleAliases = { 运营: '运营操作员', 视觉审核员: '选图归档员', 模板管理员: '内容管理员', 只读访客: '数据查看员' };
if (roleAliases[currentUser?.role]) {
  currentUser = { ...currentUser, role: roleAliases[currentUser.role] };
  productionStore?.set('currentUser', currentUser);
}

function isSuperAdmin() {
  return currentUser?.role === '超级管理员';
}

const rolePermissions = {
  超级管理员: { views: ['dashboard', 'tasks', 'create', 'assets', 'shooting', 'templates', 'brand', 'analytics', 'admin', 'settings'], actions: null },
  运营操作员: { views: ['dashboard', 'tasks', 'create', 'assets', 'shooting', 'templates'], actions: ['open-create', 'choose-create-mode', 'reset-create-mode', 'reset-generation-prompt', 'resume-create-task', 'create-result-product', 'create-result-candidate', 'regenerate-result-image', 'create-result-select', 'create-result-delivery', 'clear-detail-reference', 'clear-product-detail-image-asset', 'clear-product-detail-asset', 'clear-original-images', 'batch-upload', 'upload-source', 'submit-task', 'submit-page-task', 'save-task-draft', 'bulk-pause', 'bulk-retry', 'pause-task', 'retry-task', 'complete-generation', 'duplicate-task', 'reuse-asset', 'use-brand-product', 'favorite', 'deliver-asset', 'download', 'export-assets', 'use-template', 'shooting-use', 'shooting-favorite', 'select-task-candidate', 'archive-task'] },
  选图归档员: { views: ['dashboard', 'tasks', 'assets'], actions: ['open-task', 'select-task-candidate', 'archive-task', 'download', 'export-assets', 'favorite', 'asset-detail', 'locate-asset-task', 'view-task-assets'] },
  内容管理员: { views: ['dashboard', 'tasks', 'assets', 'shooting', 'templates', 'brand'], actions: ['open-create', 'use-template', 'new-template', 'submit-template-draft', 'template-import', 'brand-edit', 'save-brand', 'upload-brand-assets', 'shooting-use', 'asset-detail', 'download'] },
  数据查看员: { views: ['dashboard', 'assets', 'analytics'], actions: ['asset-detail', 'locate-asset-task', 'view-task-assets'] }
};

const sharedSessionActions = new Set([
  'user-menu',
  'switch-user',
  'close-modal',
  'workspace-menu',
  'notifications',
  'help'
]);

const sharedInterfaceActions = new Set([
  'go-dashboard',
  'go-assets',
  'show-all-tasks',
  'task-status',
  'refresh-tasks',
  'reset-task-filters',
  'clear-selection',
  'task-select',
  'select-visible',
  'open-task',
  'asset-library',
  'asset-quick',
  'asset-filter',
  'toggle-grid',
  'reset-asset-filters',
  'brand-product-category',
  'reset-brand-product-search',
  'asset-detail',
  'locate-asset-task',
  'preview-result-image',
  'preview-result-previous',
  'preview-result-next',
  'download-result-image',
  'revalidate-kie-results',
  'view-task-assets',
  'template-filter',
  'reset-template-filters',
  'shooting-tab',
  'shooting-reset',
  'clear-products',
  'clear-original-images',
  'remove-reference-asset',
  'clear-reference-group',
  'clear-product-detail-asset',
  'load-product-detail-demo',
  'open-shooting-picker',
  'choose-shooting-asset',
  'preview-create-mode'
]);

function canAccessView(view) {
  return Boolean(rolePermissions[currentUser?.role]?.views.includes(view));
}

function canPerformAction(action) {
  if (sharedSessionActions.has(action) || sharedInterfaceActions.has(action)) return true;
  const permissions = rolePermissions[currentUser?.role];
  return Boolean(permissions && (permissions.actions === null || permissions.actions.includes(action)));
}

function taskChannels(task) {
  const channels = Array.isArray(task?.targetChannels) ? task.targetChannels.filter(Boolean) : [];
  if (channels.length) return channels;
  return task?.channel === '全渠道适配' ? [...firstReleaseChannels] : [task?.channel || firstReleaseChannels[0]];
}

function channelSummary(task) {
  const channels = taskChannels(task);
  return channels.length > 1 ? `${channels.length} 个渠道` : channels[0];
}

function applyRolePermissions() {
  document.querySelectorAll('[data-view]').forEach(element => { element.hidden = !canAccessView(element.dataset.view); });
  document.querySelectorAll('[data-view-group]').forEach(element => { element.hidden = !canAccessView(element.dataset.viewGroup); });
  document.querySelectorAll('[data-action]').forEach(element => {
    element.hidden = !canPerformAction(element.dataset.action);
  });
}

const demoJacketProduct = { id: 'product-demo-lime-jacket', sku: 'XZF-KID-25031-GN', name: '轻量连帽羽绒服', color: '青柠绿', category: '儿童上装', season: '2026 秋冬', image: images.demoSource, sourceIds: ['source-product-demo-lime-jacket-front'], status: '已启用' };
const defaultBrandProducts = [
  demoJacketProduct,
  { id: 'product-knit-top', sku: 'XZF-KID-26001-IV', name: '撞色圆领针织上衣', color: '奶油白', category: '儿童上装', season: '2026 秋冬', image: images.productTop, sourceIds: ['source-product-knit-top-front'], status: '已启用' },
  { id: 'product-cargo-bottom', sku: 'XZF-KID-26002-OG', name: '轻量机能工装长裤', color: '橄榄绿', category: '儿童下装', season: '2026 秋冬', image: images.productBottom, sourceIds: ['source-product-cargo-bottom-front'], status: '已启用' },
  { id: 'product-quilted-vest', sku: 'XZF-KID-26003-NV', name: '菱格轻薄羽绒马甲', color: '海军蓝', category: '儿童马甲', season: '2026 秋冬', image: images.productVest, sourceIds: ['source-product-quilted-vest-front'], status: '已启用' },
  { id: 'product-knit-scarf', sku: 'XZF-KID-26004-RD', name: '羊毛混纺流苏围巾', color: '酒红', category: '儿童配件', season: '2026 秋冬', image: images.productAccessory, sourceIds: ['source-product-knit-scarf-front'], status: '已启用' }
];
const storedProductCatalog = productionStore ? productionStore.get('brandProducts', defaultBrandProducts) : defaultBrandProducts;
const productCatalog = Array.isArray(storedProductCatalog) ? storedProductCatalog : defaultBrandProducts.map(product => ({ ...product }));
if (!Array.isArray(storedProductCatalog)) productionStore?.set('brandProducts', productCatalog);
const legacyProductIds = new Set(['product-lime', 'product-blue', 'product-coral', 'product-night']);
const legacyProducts = productCatalog.filter(product => legacyProductIds.has(product.id));
if (legacyProducts.length) {
  const modernProducts = productCatalog.filter(product => !legacyProductIds.has(product.id));
  productCatalog.splice(0, productCatalog.length, ...(modernProducts.length ? modernProducts : defaultBrandProducts.map(product => ({ ...product }))));
  productionStore?.set('brandProducts', productCatalog);
}
if (!productCatalog.some(product => product.id === demoJacketProduct.id)) {
  productCatalog.unshift({ ...demoJacketProduct });
  productionStore?.set('brandProducts', productCatalog);
}

productCatalog.forEach(product => {
  product.status ||= '已启用';
  product.sourceIds ||= [`source-${product.id}-front`];
});

function availableBrandProducts() {
  return productCatalog.filter(product => product.status === '已启用' && Boolean(product.image));
}

function productSourceIds(product) {
  if (Array.isArray(product?.sourceIds) && product.sourceIds.length) return product.sourceIds;
  return product?.image ? [`source-${product.id}-front`] : [];
}

const productPartOrder = ['儿童上装', '儿童下装', '儿童马甲', '儿童配件'];

function selectedCreateProducts() {
  const selectedIds = Array.isArray(state?.createProductIds) ? state.createProductIds : [];
  return availableBrandProducts().filter(product => selectedIds.includes(product.id));
}

function selectedProductIdsFromForm(prefix) {
  return [...document.querySelectorAll(`input[name="${prefix}-products"]:checked`)].map(input => input.value);
}

function uniqueEntityId(prefix) {
  let id = '';
  do {
    const suffix = globalThis.crypto?.randomUUID?.()
      || `${Date.now()}-${Math.random().toString(16).slice(2, 12)}`;
    id = `${prefix}-${suffix}`;
  } while (taskItems.some(task => task.id === id));
  return id;
}

function renderProductPicker(prefix, compact = false) {
  const products = availableBrandProducts();
  const selectedIds = new Set(state.createProductIds || []);
  const singleSelect = prefix === 'task' && ['white', 'detail', 'product-detail-image', 'product-detail'].includes(activeCreateMode()?.id);
  const categories = [...productPartOrder.filter(category => products.some(product => product.category === category)), ...new Set(products.map(product => product.category || '未分类').filter(category => !productPartOrder.includes(category)))];
  if (!products.length) return `<div class="template-asset-note"><i data-lucide="package-x"></i><span>品牌资产库暂无可用单品，可继续创建不关联单品的任务。</span></div>`;
  return `<details class="product-picker-dropdown ${compact ? 'is-compact' : ''}" data-product-picker="${prefix}">
    <summary class="product-picker-trigger"><span><strong data-product-selected-label>${selectedIds.size ? `已选 ${selectedIds.size} 件单品` : '从单品库选择'}</strong><small>${singleSelect ? '可选，仅关联 1 个 SKU' : '按部位筛选，可多选'}</small></span><i data-lucide="chevron-down"></i></summary>
    <div class="product-picker-menu"><div class="product-picker-summary"><span>已选 <strong data-product-selected-count>${selectedIds.size}</strong> 件</span><button type="button" data-action="clear-products" data-prefix="${prefix}" ${selectedIds.size ? '' : 'disabled'}>清空</button></div>
    <div class="product-picker-groups">${categories.map(category => {
      const items = products.filter(product => (product.category || '未分类') === category);
      return `<section class="product-picker-group"><header><span>${escapeHtml(category.replace('儿童', ''))}</span><small>${items.length} 件</small></header><div class="product-picker-options">${items.map(product => `<label class="product-choice"><input type="${singleSelect ? 'radio' : 'checkbox'}" name="${prefix}-products" value="${escapeHtml(product.id)}" ${selectedIds.has(product.id) ? 'checked' : ''} /><span class="product-choice-card"><span class="product-choice-image"><img src="${escapeHtml(product.image || images.productTop)}" alt="${escapeHtml(product.name)} 白底商品图" /></span><span class="product-choice-copy"><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(product.sku)}</small><em>${escapeHtml(product.color || '未设置颜色')}</em></span><span class="product-choice-check"><i data-lucide="check"></i></span></span></label>`).join('')}</div></section>`;
    }).join('')}</div>
    <small class="field-help">${singleSelect ? (activeCreateMode()?.id === 'white' ? '单品库只关联 SKU。无论是否选择单品，本次都必须单独上传 1 张主图。' : activeCreateMode()?.id === 'product-detail' || activeCreateMode()?.id === 'product-detail-image' ? '不关联 SKU 时必须上传商品主图或白底图。' : '不选择时仍可生成，任务将使用服装模特图作为唯一衣服来源。') : '不选择时将创建无单品任务。'}</small></div>
  </details>`;
}

function replaceWithStored(namespace, target) {
  if (!productionStore) return;
  const stored = productionStore.get(namespace, target);
  target.splice(0, target.length, ...stored);
}

function mergeStoredAssetDefaults(namespace, target, refreshIds = []) {
  if (!productionStore) return;
  const stored = productionStore.get(namespace, []);
  if (!Array.isArray(stored) || !stored.length) return;
  const storedById = new Map(stored.filter(item => item?.id).map(item => [item.id, item]));
  const refreshedDefaults = new Set(refreshIds);
  const defaultIds = new Set(target.map(item => item.id));
  const hasNewDefaults = target.some(item => !storedById.has(item.id));
  const merged = [
    ...target.map(item => {
      const storedItem = storedById.get(item.id);
      if (!storedItem) return item;
      if (!refreshedDefaults.has(item.id)) return { ...item, ...storedItem };
      return {
        ...storedItem,
        ...item,
        status: storedItem.status || item.status,
        favorite: storedItem.favorite ?? item.favorite,
        usage: storedItem.usage ?? item.usage
      };
    }),
    ...stored.filter(item => item?.id && !defaultIds.has(item.id))
  ];
  target.splice(0, target.length, ...merged);
  if (hasNewDefaults || refreshedDefaults.size) productionStore.set(namespace, merged);
}

replaceWithStored('tasks', taskItems);
replaceWithStored('reviews', reviewItems);
replaceWithStored('assets', assetItems);
mergeStoredAssetDefaults('productionTemplates', templateItems, ['tpl-09']);
mergeStoredAssetDefaults('digitalModels', modelItems, ['look-plan-ivan', 'look-plan-kamila']);
mergeStoredAssetDefaults('poseAssets', poseItems);
replaceWithStored('sceneAssets', sceneItems);

taskItems.forEach(task => {
  const product = productCatalog.find(item => item.sku === task.sku) || productCatalog[0];
  task.productId ||= product?.id || 'product-lime';
  task.productIds ||= task.productId ? [task.productId] : [];
  task.skus ||= task.sku ? [task.sku] : [];
  task.sourceProductIds ||= task.productIds;
  task.sourceIds ||= [`source-${task.productId}`];
  task.originalImages ||= [];
  task.originalImageNames ||= [];
  task.originalImageViews ||= task.originalImageNames.map((name, index) => inferProductReferenceView(name, index));
  syncReferenceAssetsToTarget(task, task.referenceAssets, task.originalImages, task.originalImageNames, task.originalImageViews);
  task.ratio ||= ['详情图', '产品细节图', '产品详情页'].includes(task.type) ? '3:4' : '1:1';
  task.dimensions ||= task.ratio === '3:4' ? '1500 × 2000 px' : '2000 × 2000 px';
  if (task.integration === 'kie') {
    task.kieModelId ||= ['模特图', '产品细节图', '产品详情页'].includes(task.type)
      ? identityPreservingKieModel
      : String(task.model || '').includes('Pro') ? 'nano-banana-pro' : 'google/nano-banana-edit';
    task.resolution ||= ['nano-banana-pro', 'nano-banana-2', identityPreservingKieModel].includes(task.kieModelId) ? '2K' : 'default';
    if (!task.fourKStrategy) {
      task.fourKStrategy = task.type === '白底图' && task.resolution === '4K' && task.status === '异常'
        ? 'clean-two-pass'
        : 'direct';
    }
  }
  task.candidateCount ||= Number(task.outputs?.split('/')[1]?.trim()) || (task.type === '产品细节图' ? task.productDetailImageModuleIds?.length : 0) || PRODUCT_DETAIL_IMAGE_MODULES.length;
  const minimumCandidates = task.integration === 'kie' ? 1 : 3;
  task.candidatesPerProduct = Math.max(minimumCandidates, Number(task.candidatesPerProduct || Math.ceil(task.candidateCount / Math.max(1, task.productIds.length))));
  task.candidateCount = Math.max(task.candidateCount, task.candidatesPerProduct * Math.max(1, task.productIds.length));
  task.repairComparisons ||= {};
  task.generatedOutputsByProduct ||= (task.productIds || []).map(productId => {
    const product = productCatalog.find(item => item.id === productId);
    const image = product?.image || task.outputImage || task.image || images.lime;
    return { productId, sku: product?.sku || task.sku, candidateCount: Math.max(minimumCandidates, task.candidatesPerProduct), images: Array.from({ length: Math.max(minimumCandidates, task.candidatesPerProduct) }, () => image) };
  });
  task.workflow ||= task.type === '白底图' ? '标准白底图生产' : task.type === '详情图' ? '详情图模块生产' : task.type === '产品细节图' ? '产品细节图套组生产' : task.type === '产品详情页' ? '淘系产品详情页生产' : '全渠道主图变体';
  task.priority ||= '普通';
  task.archiveRule ||= '交付确认后自动归档';
  task.targetChannels ||= task.channel === '全渠道适配' ? [...firstReleaseChannels] : [task.channel || firstReleaseChannels[0]];
  if (['待审核', '待发布授权', '待交付'].includes(task.status)) {
    task.status = '待选图';
    task.note = 'AI 已返回候选图，等待操作员选择满意图片后归档。';
    task.events = [...(task.events || []), { title: '候选图已返回，等待操作员选图归档', time: '刚刚', state: 'is-current' }];
  }
  if (task.status === '已完成') task.status = '已归档';
  task.prompt ||= task.note;
  task.negativePrompt ||= '禁止改变商品颜色、版型、Logo、拉链、口袋和绗线。';
  task.events ||= [{ title: '任务已创建，源图校验通过', time: task.created, state: 'is-done' }];
});

function buildReviewCandidates(review, task) {
  const model = modelItems.find(item => item.id === task?.digitalModelId);
  const scene = sceneItems.find(item => item.id === task?.sceneAssetId);
  const pool = [...new Set([review.generated, task?.outputImage, model?.resultImage, model?.image, scene?.image, review.image].filter(Boolean))];
  const count = Math.max(1, Number(review.count || task?.candidateCount || 6));
  return Array.from({ length: count }, (_, index) => ({
    id: `${review.id}-candidate-${String(index + 1).padStart(2, '0')}`,
    image: pool[index % pool.length] || images.lime,
    score: Math.max(82, Number(review.machineScore || task?.consistency || 95) - (index % 4)),
    status: review.reviewStatus === '已通过' && index === 0 ? '已通过' : review.reviewStatus === '已驳回' ? '已驳回' : '待审核',
    reviewedBy: review.reviewStatus === '待审核' ? '' : review.reviewedBy || '林知夏'
  }));
}

reviewItems.forEach(review => {
  const linkedTask = taskItems.find(task => task.id === review.taskId);
  review.batch ||= linkedTask?.batch || '';
  review.snapshot ||= linkedTask ? taskFieldSnapshot(linkedTask) : {};
  review.machineScore ||= linkedTask?.consistency || 94;
  review.candidates ||= buildReviewCandidates(review, linkedTask);
});

assetItems.forEach((asset, index) => {
  const currentTask = taskItems.find(task => task.id === asset.taskId);
  const linkedTask = currentTask?.status === '已完成' ? currentTask : taskItems.find(task => task.sku === asset.sku && task.status === '已完成');
  const isSeedAsset = /^asset-\d/.test(asset.id);
  if (isSeedAsset && !linkedTask) {
    asset.taskId = `task-archive-${String(index + 1).padStart(2, '0')}`;
    asset.batch = `KID-HISTORY-${String(index + 1).padStart(2, '0')}`;
    asset.reviewId = `review-archive-${String(index + 1).padStart(2, '0')}`;
  } else {
    asset.taskId ||= linkedTask?.id || `task-archive-${String(index + 1).padStart(2, '0')}`;
    asset.batch ||= linkedTask?.batch || `KID-HISTORY-${String(index + 1).padStart(2, '0')}`;
    const linkedReview = reviewItems.find(review => review.taskId === asset.taskId && review.reviewStatus === '已通过');
    asset.reviewId ||= linkedReview?.id || `review-archive-${String(index + 1).padStart(2, '0')}`;
  }
  asset.model ||= linkedTask?.model || 'Doubao Seedream 5.0 Lite';
  asset.fieldSnapshot ||= linkedTask ? taskFieldSnapshot(linkedTask) : {};
  asset.sourceIds ||= linkedTask?.sourceIds || [`source-${asset.sku}-front`];
  asset.sourceImage ||= linkedTask?.image || productCatalog.find(product => product.sku === asset.sku)?.image || asset.image;
  asset.archivedBy ||= '林知夏';
  asset.archivedAt ||= asset.time;
  asset.archiveState = '已归档';
  asset.deliveryStatus = '已归档';
  asset.format ||= 'JPG';
});

taskItems.filter(task => task.status === '待选图').forEach(task => {
  task.selectedCandidates ||= {};
});

function persistProduction(module, action, target, details = {}) {
  if (!productionStore) return;
  const namespaces = {
    tasks: taskItems,
    reviews: reviewItems,
    assets: assetItems,
    productionTemplates: templateItems,
    digitalModels: modelItems,
    poseAssets: poseItems,
    sceneAssets: sceneItems
  };
  if (productionStore.setMany) {
    productionStore.setMany(namespaces, action ? { module, action, target, details } : null);
    return;
  }
  Object.entries(namespaces).forEach(([namespace, value]) => productionStore.set(namespace, value));
  if (action) productionStore.record(module, action, target, details);
}

function configuredChannels() {
  const fallback = firstReleaseChannels;
  if (!productionStore) return fallback;
  const configured = productionStore.get('adminChannels', []);
  const enabled = configured.filter(channel => channel.status === '已启用' && firstReleaseChannels.includes(channel.name)).map(channel => channel.name);
  const policyInitialized = firstReleaseChannels.every(name => configured.some(channel => channel.name === name));
  return policyInitialized ? enabled : fallback;
}

function renderChannelSelector(channels, selected = channels, inputName = 'task-target-channel') {
  const selectedSet = new Set(selected);
  return `<div class="channel-selector" role="group" aria-label="投放渠道">${channels.map(channel => `<label><input type="checkbox" name="${inputName}" value="${channel}" ${selectedSet.has(channel) ? 'checked' : ''} /><span>${channel}</span></label>`).join('')}</div>`;
}

function selectedTargetChannels(prefix, fallback = configuredChannels()) {
  const inputs = [...document.querySelectorAll(`input[name="${prefix}-target-channel"], input[name="task-target-channel"]`)];
  const selected = inputs.filter(input => input.checked).map(input => input.value);
  return inputs.length ? selected : fallback;
}

function configuredWorkflows() {
  const fallback = ['标准白底图生产', '欧美童模上身', '全渠道主图变体', '详情图模块生产', '产品细节图套组生产', '淘系产品详情页生产', '冬季场景主图'];
  if (!productionStore) return fallback;
  const configured = productionStore.get('adminWorkflows', []);
  if (!configured.length) return fallback;
  const governedByName = new Map(configured.map(flow => [flow.name, flow]));
  const governedNames = new Set(configured.map(flow => flow.name));
  const coreEnabled = fallback.filter(name => !governedByName.has(name) || governedByName.get(name).status === '已启用');
  const extraEnabled = configured.filter(flow => flow.status === '已启用' && !fallback.includes(flow.name)).map(flow => flow.name);
  return [...coreEnabled, ...extraEnabled].filter(name => !governedNames.has(name) || governedByName.get(name).status === '已启用');
}

function workflowGovernance(name) {
  const fallback = {
    reviewPolicy: '生成完成后直接进入交付确认',
    archiveRule: '交付确认后自动归档'
  };
  if (!productionStore) return fallback;
  const workflow = productionStore.get('adminWorkflows', []).find(item => item.name === name);
  return {
    reviewPolicy: workflow?.reviewPolicy || fallback.reviewPolicy,
    archiveRule: workflow?.archiveRule || '交付确认后自动归档'
  };
}

function configuredTemplateItems() {
  if (!productionStore) return templateItems.filter(item => item.status === '已启用');
  const governed = productionStore.get('adminTemplates', []);
  if (!governed.length) return templateItems.filter(item => item.status === '已启用');
  const governedItems = governed.filter(item => item.status === '已启用').map(item => {
    const existing = templateItems.find(template => template.title === (item.name || item.title));
    return existing || {
      id: `governed-${item.id}`,
      image: item.image || images.lime,
      title: item.name || item.title,
      description: item.prompt || '由管理后台发布的生产模板',
      usage: Number(item.usage || 0),
      status: '已启用',
      type: item.type || '主图'
    };
  });
  const governedNames = new Set(governed.map(item => item.name || item.title));
  return [...governedItems, ...templateItems.filter(item => item.status === '已启用' && !governedNames.has(item.title))];
}

function templateGenerationRules(name) {
  const fallback = {
    prompt: '保持商品颜色、绗线、拉链与帽型完全一致，背景简洁，主体居中，儿童羽绒服质感真实。',
    negativePrompt: '禁止改变商品颜色、版型、Logo、拉链、口袋和绗线；禁止生成价格、促销文字和未经确认的功能宣称。'
  };
  const local = templateItems.find(item => item.title === name);
  const governed = productionStore ? productionStore.get('adminTemplates', []).find(item => (item.name || item.title) === name) : null;
  const prompt = governed?.prompt || local?.prompt || fallback.prompt;
  const negativePrompt = governed?.negativePrompt || local?.negativePrompt || fallback.negativePrompt;
  const requiresWesternChildModel = ['欧美童模上身 01', '雪地场景主图 01'].includes(name);
  return {
    prompt: requiresWesternChildModel ? `${prompt} 硬性要求：人物必须为欧美童模（欧美面孔、自然儿童年龄与比例）。` : prompt,
    negativePrompt: requiresWesternChildModel ? `${negativePrompt} 不得生成成人模特或非欧美童模。` : negativePrompt
  };
}

function normalizedImageType(rawType) {
  return ({ '标准白底图': '白底图', '模特上身图': '模特图', '主图变体': '主图', '详情图模块': '详情图', '活动场景图': '场景图', '产品细节图套组': '产品细节图' })[rawType] || rawType || '白底图';
}

function templatesForImageType(rawType) {
  const type = normalizedImageType(rawType);
  return configuredTemplateItems().filter(template => template.type === type);
}

function templateAssetPolicy(name) {
  const fallback = {
    '标准白底图 02': { modelIds: [], poseIds: [], sceneIds: [] },
    '欧美童模上身 01': { modelIds: ['look-plan-ivan', 'look-plan-kamila', 'ai-kid-001', 'ai-kid-002', 'ai-kid-003', 'ai-kid-004', 'ai-kid-005', 'ai-kid-006', 'ai-kid-007', 'ai-kid-008', 'ai-kid-009', 'ai-kid-010'], poseIds: ['pose-front', 'pose-pocket', 'pose-side', 'pose-straight', 'pose-softbox-front', 'pose-45-silhouette', 'pose-walk-controlled', 'pose-three-quarter-side', 'pose-contrapposto-kid', 'pose-clean-profile', 'pose-back-three-quarter', 'pose-sleeve-readability', 'pose-step-turn', 'pose-hem-check', 'pose-playful-skip', 'pose-playful-lean', 'pose-playful-toe-tap', 'pose-playful-airplane', 'pose-playful-turn-run', 'pose-playful-wave'], sceneIds: [] },
    '雪地场景主图 01': { modelIds: ['ai-kid-001', 'ai-kid-002', 'ai-kid-003', 'ai-kid-004'], poseIds: ['pose-front', 'pose-pocket'], sceneIds: ['scene-snow-forest'] },
    '商品细节特写 03': { modelIds: [], poseIds: [], sceneIds: [] },
    '保暖卖点详情 03': { modelIds: [], poseIds: [], sceneIds: [] }
  };
  const governed = productionStore ? productionStore.get('adminTemplates', []).find(item => (item.name || item.title) === name) : null;
  const defaultPolicy = fallback[name] || { modelIds: [], poseIds: [], sceneIds: [] };
  if (!governed) return defaultPolicy;
  const requiredBindings = {
    '欧美童模上身 01': ['modelIds', 'poseIds'],
    '雪地场景主图 01': ['modelIds', 'poseIds', 'sceneIds']
  }[name] || [];
  return ['modelIds', 'poseIds', 'sceneIds'].reduce((policy, key) => {
    const governedIds = Array.isArray(governed[key]) ? governed[key] : [];
    if (name === '欧美童模上身 01' && requiredBindings.includes(key)) {
      policy[key] = [...new Set([...defaultPolicy[key], ...governedIds])];
    } else {
      policy[key] = requiredBindings.includes(key) && !governedIds.length ? defaultPolicy[key] : governedIds;
    }
    return policy;
  }, {});
}

function templateAssetItems(kind, templateName) {
  const key = { model: 'modelIds', pose: 'poseIds', scene: 'sceneIds' }[kind];
  const meta = shootingPickerMeta[kind];
  const allowedIds = templateAssetPolicy(templateName)[key] || [];
  const itemsById = new Map(meta.items.map(item => [item.id, item]));
  return allowedIds.map(id => itemsById.get(id)).filter(item => item?.status === '已启用');
}

function selectableShootingAssets(items, selectedId, detail) {
  return items.filter(item => item.status === '已启用').map(item => `<option value="${item.id}" ${item.id === selectedId ? 'selected' : ''}>${item.name}${item.code ? ` · ${item.code}` : ''}${detail ? ` · ${detail(item)}` : ''}</option>`).join('');
}

function selectedShootingAsset(items, id) {
  return items.find(item => item.id === id) || items.find(item => item.status === '已启用') || items[0];
}

const shootingPickerMeta = {
  model: { title: '选择欧美童模', action: '更换模特', empty: '当前模板没有绑定可用的欧美童模，请在“治理后台 → 模板治理”中补充。', items: modelItems, stateKey: 'createDigitalModelId', detail: item => item.sourceLabel ? `${item.ageGroup} / ${item.gender} / PDF 指定穿搭` : `${item.ageGroup} · ${item.gender} · ${item.style}` },
  pose: { title: '选择姿势资产', action: '更换姿势', empty: '当前模板没有绑定可用的姿势，请在“治理后台 → 模板治理”中补充。', items: poseItems, stateKey: 'createPoseId', detail: item => `${item.ageGroup} · ${item.type}` },
  scene: { title: '选择场景资产', action: '更换场景', empty: '当前模板没有绑定可用的场景，请在“治理后台 → 模板治理”中补充。', items: sceneItems, stateKey: 'createSceneId', detail: item => `${item.type} · ${item.ratio}` }
};

function renderShootingAssetPicker(fieldId, kind, selectedId, items = shootingPickerMeta[kind].items.filter(item => item.status === '已启用'), templateName = '') {
  const meta = shootingPickerMeta[kind];
  const item = selectedShootingAsset(items, selectedId);
  return `<span class="shooting-selector-shell" data-shooting-field="${fieldId}"><input id="${fieldId}" type="hidden" value="${item?.id || ''}" /><button type="button" class="shooting-selector" data-action="open-shooting-picker" data-kind="${kind}" data-field="${fieldId}" data-template="${escapeHtml(templateName)}" aria-haspopup="dialog" title="${meta.action}"><span class="shooting-selector-image"><img src="${item?.image || images.lime}" alt="${item?.name || meta.title}" /></span><span class="shooting-selector-copy"><strong>${item?.name || '未选择'}</strong><small>${item ? meta.detail(item) : '请选择资产'}</small>${item?.stylingReferenceName ? `<em>${escapeHtml(item.stylingReferenceName)}自动带入</em>` : ''}</span><span class="shooting-selector-action">${meta.action}<i data-lucide="chevron-right"></i></span></button></span>`;
}

function renderTemplateAssetFields(templateName) {
  const fields = [
    ['model', 'task-digital-model', '欧美童模', 'createDigitalModelId'],
    ['pose', 'task-pose', '姿势资产', 'createPoseId'],
    ['scene', 'task-scene-asset', '场景资产', 'createSceneId']
  ].map(([kind, fieldId, label, stateKey]) => {
    if (kind === 'scene' && activeCreateMode()?.id === 'scene') return '';
    if (kind === 'pose' && activeCreateMode()?.id === 'tryon') return '';
    const items = templateAssetItems(kind, templateName);
    if (!items.length) return '';
    const selectedId = items.some(item => item.id === state[stateKey]) ? state[stateKey] : items[0].id;
    state[stateKey] = selectedId;
    return `<div class="form-field"><label for="${fieldId}">${label}</label>${renderShootingAssetPicker(fieldId, kind, selectedId, items, templateName)}</div>`;
  }).join('');
  return fields || '<div class="template-asset-note"><i data-lucide="layers-3"></i><span>当前模板无需选择场景、数字模特或姿势资产。</span></div>';
}

function refreshTemplateBoundFields() {
  const mode = activeCreateMode();
  const templateName = document.getElementById('task-template')?.value || (['tryon', 'scene'].includes(mode?.id) ? mode.template : '');
  const container = document.getElementById('template-bound-assets');
  if (!container) return;
  container.innerHTML = templateName ? renderTemplateAssetFields(templateName) : '<div class="template-asset-note"><i data-lucide="shield-alert"></i><span>请先由管理员为该图片类型启用并绑定生产模板。</span></div>';
  refreshIcons();
}

function openShootingPicker(kind, fieldId, fallbackTemplateName = '') {
  const meta = shootingPickerMeta[kind];
  if (!meta) return;
  const templateField = fieldId.startsWith('quick-') ? 'quick-template' : 'task-template';
  const templateName = document.getElementById(templateField)?.value || fallbackTemplateName;
  const items = templateAssetItems(kind, templateName);
  const selectedId = document.getElementById(fieldId)?.value || state[meta.stateKey];
  document.querySelector('[data-shooting-picker]')?.remove();
  const content = items.length
    ? `<div class="shooting-picker-grid">${items.map(item => `<button type="button" class="shooting-picker-option ${item.id === selectedId ? 'is-selected' : ''}" data-action="choose-shooting-asset" data-kind="${kind}" data-field="${fieldId}" data-template="${escapeHtml(templateName)}" data-id="${item.id}"><span class="shooting-picker-option-visual"><img src="${item.image}" alt="${item.name}" /></span><span class="shooting-picker-option-copy"><strong>${item.name}${item.code ? ` · ${item.code}` : ''}</strong><small>${meta.detail(item)}</small>${item.stylingReferenceName ? `<em>${escapeHtml(item.stylingReferenceName)}已锁定</em>` : ''}</span>${item.id === selectedId ? '<i data-lucide="circle-check"></i>' : ''}</button>`).join('')}</div>`
    : `<div class="shooting-picker-empty"><i data-lucide="circle-alert"></i><strong>暂无可选资产</strong><p>${meta.empty}</p></div>`;
  modalRoot.insertAdjacentHTML('beforeend', `<div class="modal-backdrop shooting-picker-backdrop" data-action="close-modal" data-shooting-picker><section class="modal shooting-picker-modal" role="dialog" aria-modal="true" aria-labelledby="shooting-picker-title" data-modal-content><div class="modal-head"><div><h2 id="shooting-picker-title">${meta.title}</h2><p>${items.length ? `当前模板已开放 ${items.length} 个选项，点击后立即回填` : '当前模板尚未配置此类资产'}</p></div><button type="button" class="modal-close" title="关闭" data-action="close-modal"><i data-lucide="x"></i></button></div><div class="modal-body">${content}</div></section></div>`);
  refreshIcons();
  requestAnimationFrame(() => document.querySelector('.shooting-picker-option.is-selected, .shooting-picker-option, .shooting-picker-modal .modal-close')?.focus());
}

const requestedParams = new URLSearchParams(window.location.search);
const requestedView = requestedParams.get('view');
const requestedCreateMode = requestedParams.get('mode');
const requestedCreateTask = requestedParams.get('task');
const MAX_ORIGINAL_IMAGES = 6;
const PRODUCT_REFERENCE_VIEW_OPTIONS = [
  { id: 'front', label: '正面参考' },
  { id: 'left', label: '左侧参考' },
  { id: 'right', label: '右侧参考' },
  { id: 'back', label: '背面参考' },
  { id: 'detail', label: '细节参考' },
  { id: 'unknown', label: '未标注' }
];

function inferProductReferenceView(fileName = '', index = 0) {
  const normalized = String(fileName || '').toLowerCase();
  if (/(背面|后背|背部|back|rear)/i.test(normalized)) return 'back';
  if (/(左侧|左面|left)/i.test(normalized)) return 'left';
  if (/(右侧|右面|right)/i.test(normalized)) return 'right';
  if (/(侧面|侧身|side|profile)/i.test(normalized)) return index === 1 ? 'left' : 'right';
  if (/(正面|前面|正身|front)/i.test(normalized)) return 'front';
  if (/(细节|局部|detail|close)/i.test(normalized)) return 'detail';
  return index === 0 ? 'front' : 'unknown';
}

function referenceViewLabel(view) {
  return PRODUCT_REFERENCE_VIEW_OPTIONS.find(item => item.id === view)?.label || '未标注';
}

const KIE_LIVE_TYPES = new Set(['白底图', '模特图', '详情图', '产品细节图', '产品详情页']);
const KIE_FOUR_K_MIN_LONG_EDGE = 3264;
const KIE_MODEL_OPTIONS = [
  { id: 'nano-banana-pro', label: 'Nano Banana Pro', note: '支持 1K / 2K / 4K', resolutions: ['1K', '2K', '4K'] },
  { id: 'nano-banana-2', label: 'Nano Banana 2', note: '支持最多 14 张参考图与原生 1K / 2K / 4K', resolutions: ['1K', '2K', '4K'] },
  { id: 'google/nano-banana-edit', label: 'Nano Banana Edit', note: '标准清晰度，模型原生输出', resolutions: ['default'] },
  { id: 'gpt-image-2-image-to-image', label: 'GPT Image 2', note: '方案 E · 支持原生 1K / 2K / 4K', resolutions: ['1K', '2K', '4K'] }
];
const FOUR_K_STRATEGIES = [
  { id: 'clean-two-pass', label: '纯净两阶段（推荐）', note: '先生成 2K 纯净底稿，再由 Nano Banana Pro 原生生成 4K。每个单品共 6 次调用。' },
  { id: 'direct', label: '直接原生 4K', note: '每个单品共 3 次调用。复杂场景原图可能在 4K 中产生背景分块残留。' }
];
const TRYON_FIT_OPTIONS = [
  { id: 'relaxed', label: '宽松', prompt: '宽松但符合真实尺码的上身效果，衣服与身体之间保留自然活动量，避免夸张膨胀或过度遮挡轮廓。' },
  { id: 'regular', label: '标准合体', prompt: '标准合体的上身效果，真实呈现肩线、胸围、袖长与下摆位置，不紧绷也不刻意放大。' },
  { id: 'slim', label: '修身', prompt: '修身但舒适的上身效果，贴合真实人体比例，清晰展示腰线与侧面轮廓，禁止把商品收窄或改造成不真实版型。' }
];
const TRYON_LENGTH_OPTIONS = [
  { id: 'short', label: '短款', prompt: '短款衣长呈现，应在腰线至胯部上方自然收束，完整展示下摆。' },
  { id: 'regular', label: '常规款', prompt: '常规衣长呈现，应自然覆盖腰胯区域，保持商品原始下摆结构。' },
  { id: 'mid-long', label: '中长款', prompt: '中长款衣长呈现，应自然落在臀部至大腿中上段，完整展示侧缝、下摆与纵向比例。' },
  { id: 'long', label: '长款', prompt: '长款衣长呈现，应完整展示纵向轮廓和下摆位置，不得裁切或缩短。' }
];
const TRYON_EXPRESSION_OPTIONS = [
  { id: 'calm', label: '沉稳自然', prompt: '神态沉稳放松，眼神自然专注，避免僵硬、夸张或成人化表情。' },
  { id: 'soft-smile', label: '轻微微笑', prompt: '保持轻微、克制的闭口微笑，亲和但不夸张，符合专业儿童服装目录拍摄。' },
  { id: 'confident', label: '自信中性', prompt: '保持自信中性的模特神态，面部自然、目光稳定，不做夸张表演。' },
  { id: 'bright-curious', label: '自然明亮', prompt: '呈现明亮自然的儿童神态，双眼有神，可有轻微好奇感；活泼但不过度表演，不改变既定姿势和商品展示角度。' }
];
const TRYON_LIGHTING_OPTIONS = [
  { id: 'natural-balanced', label: '中性自然日光（推荐）', prompt: '模拟高显色的大面积北向窗光：主光从镜头前侧约 45 度柔和照射，使用自然填充光控制明暗比，白平衡保持 5200–5600K。肤色、发色与商品颜色必须准确，浅色商品保留高光层次，深色商品保留暗部纹理；背景保持干净标准白，脚下只留极轻的真实接触影。禁止偏黄、偏绿、偏蓝、局部过曝、死黑暗部、硬边阴影、光斑和暗角；整套图的光位、亮度、色温、曝光与阴影完全一致。' },
  { id: 'warm-soft', label: '柔暖自然日光', prompt: '模拟冬日下午的大面积柔和自然窗光，主光从镜头前侧约 45 度进入，白平衡控制在 4800–5200K，只保留轻微暖感。肤色健康自然，商品原色准确，羽绒填充和面料纹理清晰，背景维持标准白；禁止发黄、橙色污染、过曝高光、重黑阴影和明显光斑，整套图保持同一光位、色温与曝光。' },
  { id: 'neutral-soft', label: '中性目录柔光', prompt: '使用 5200–5500K 高显色中性目录柔光，正侧主光与柔和补光比例稳定，白平衡准确，白色无缝背景保持干净。控制浅色商品高光并保留深色商品暗部层次，禁止灰雾、偏色、过曝和硬阴影；整套图光线完全一致。' },
  { id: 'softbox', label: '标准双柔光', prompt: '使用高显色双柔光棚拍：大面积主光柔和塑形，低强度补光均匀提亮暗部，仅保留克制的轮廓分离和接触影。肤色真实，商品颜色、蓬松度、绗线和面料纹理清晰；禁止扁平无层次、塑料高光或硬阴影，整套参数保持一致。' },
  { id: 'contour', label: '轮廓展示柔光', prompt: '使用柔和定向主光与克制轮廓光，背景仍为同一标准白色无缝棚景，清晰呈现侧面厚度、肩线与下摆。轮廓光不得染色、溢出或形成硬边，面部与商品正面仍需曝光准确；整套图保持同一光位、色温、曝光与阴影。' }
];
const TRYON_ZIPPER_OPTIONS = [
  { id: 'preserve', label: '保持原图状态', prompt: '严格保持商品参考图中的拉链开合状态、拉头位置、门襟覆盖方式和拉链牙结构，不得自行拉上或敞开。' },
  { id: 'closed', label: '拉链拉上', prompt: '商品原本有拉链时，将原有拉链完整拉至领口或参考图允许的最高位置；只允许改变拉头位置和门襟开合，不得改变拉链结构、衣服版型、领型或新增部件。商品原本没有拉链时保持原结构，绝对不得新增拉链。' },
  { id: 'open', label: '拉链完全敞开', prompt: '最高优先级编辑指令：商品原本有拉链时，必须把拉头移动到最底端，拉链从领口到下摆完全解开，左右门襟明显、自然地分离，拉链牙不得咬合，模特内搭应从敞开的前襟区域清楚可见。原图中的闭合状态仅用于识别拉链结构，不得复制到结果图。只允许改变开合状态，不得删除拉链、改变版型或虚构夸张内里。商品原本没有拉链时保持原结构，绝对不得新增拉链。输出前检查：只要拉头不在底端、门襟仍闭合或拉链牙仍咬合，都必须重新生成。' }
];
const TRYON_FREE_POSE_OPTIONS = [
  {
    id: 'free-walk',
    label: '自然走姿',
    poseId: 'pose-walk-controlled',
    prompt: '全身自然走姿，步幅轻缓克制，身体重心与摆臂真实，从头顶到鞋底完整入镜；动作松弛但商品正面、门襟、口袋、袖型和下摆仍清楚可见，不得用手臂或腿遮挡商品。'
  },
  {
    id: 'free-turn',
    label: '自然转身',
    poseId: 'pose-step-turn',
    prompt: '全身自然转身动作，以轻微三分之四角度展示侧面轮廓，转体幅度克制，关节与重心真实；头顶到鞋底完整入镜，商品肩线、侧缝、衣长和下摆不得被遮挡。'
  },
  {
    id: 'free-hand-lift',
    label: '轻抬手',
    poseId: 'pose-sleeve-readability',
    prompt: '全身自然站立并轻抬一只手，动作只用于展示袖型、袖口与活动松量；手臂不得抬过肩、不得遮挡脸部、门襟、拉链、口袋或商品主体，姿态保持儿童自然感。'
  },
  {
    id: 'free-pause',
    label: '自然停步',
    poseId: 'pose-contrapposto-kid',
    prompt: '全身自然停步，重心轻微落在一侧，双腿与双臂放松，保持真实儿童站姿；不得摆出成人化时尚姿态，商品正面轮廓、门襟、口袋、袖型与下摆完整可读。'
  }
];
const TRYON_FREE_DEFAULT_COUNT = TRYON_FREE_POSE_OPTIONS.length;
const TRYON_SHOT_SETS = [
  {
    id: 'closed',
    label: '拉链套组',
    zipper: 'closed',
    note: '前 4 张全身，后 2 张半身；拉链全程拉上',
    shots: [
      { id: 'closed-front', label: '正面', framing: 'full', hoodWear: 'down', poseId: 'pose-softbox-front', prompt: '拉链必须从下摆到领口完整拉合，拉头位于领口，左右门襟闭合且正面不露内搭。全身正面自然站立，镜头严格位于正前方，双臂自然下垂，从头顶到鞋底完整入镜，完整展示闭合门襟、口袋和正面版型。帽子必须放下并自然贴于后背，不得戴在头上。' },
      { id: 'closed-left', label: '左侧', framing: 'full', hoodWear: 'down', poseId: 'pose-clean-profile', prompt: '拉链必须保持从下摆到领口完整拉合，门襟不得因转身而敞开或露出内搭。全身左侧标准侧面，身体向左转 90 度，从头顶到鞋底完整入镜，完整展示左侧肩线、袖型、厚度和侧缝。帽子必须放下并自然贴于后背，不得戴在头上。' },
      { id: 'closed-right', label: '右侧', framing: 'full', hoodWear: 'down', poseId: 'pose-clean-profile', prompt: '拉链必须保持从下摆到领口完整拉合，门襟不得因转身而敞开或露出内搭。全身右侧标准侧面，身体向右转 90 度，从头顶到鞋底完整入镜，完整展示右侧肩线、袖型、厚度和侧缝。帽子必须放下并自然贴于后背，不得戴在头上。' },
      { id: 'closed-back', label: '背面', framing: 'full', hoodWear: 'down', poseId: 'pose-back-three-quarter', prompt: '拉链套组的闭合状态必须保持不变。全身正背面，镜头严格位于正后方，不得回头或变成三分之四角度；从头顶到鞋底完整入镜，完整展示后背版型、帽型、绗线和下摆。帽子必须放下并自然贴于后背。' },
      { id: 'closed-half-45', label: '正侧半身 45°·插口袋', framing: 'half', hoodWear: 'down', poseId: 'pose-pocket', prompt: '拉链必须从下摆到领口完整拉合，拉头位于领口，左右门襟贴合且不得露出内搭。正侧 45 度半身构图，画面从头顶到大腿中部，一只手自然插入商品口袋，头部、双臂、领口、闭合门襟、口袋和衣服下摆必须完整入镜。帽子必须放下并自然贴于后背，不得戴在头上。' },
      { id: 'closed-hood-45', label: '正侧半身 45°·戴帽', framing: 'half', hoodWear: 'worn', poseId: 'pose-45-silhouette', prompt: '拉链必须从下摆到领口完整拉合，拉头位于领口，左右门襟贴合且不得露出内搭。正侧 45 度半身构图，画面从头顶到大腿中部；商品原本有帽时必须自然戴帽并保持帽型准确，无帽款绝对不得新增帽子，改为清晰展示原有领型。头部、双臂和衣服下摆必须完整入镜。' }
    ]
  },
  {
    id: 'open',
    label: '敞开全身套组',
    zipper: 'open',
    note: '拉链完全敞开，正面、左右侧与双向走姿',
    shots: [
      { id: 'open-front', label: '正面·敞开', framing: 'full', hoodWear: 'down', poseId: 'pose-softbox-front', prompt: '全身正面自然站立，从头顶到鞋底完整入镜，拉链完全敞开，左右门襟自然分离，内搭清楚可见。帽子保持放下。' },
      { id: 'open-left', label: '左侧·敞开', framing: 'full', hoodWear: 'down', poseId: 'pose-clean-profile', prompt: '全身左侧标准侧面，身体向左转 90 度，从头顶到鞋底完整入镜，拉链完全敞开，清楚展示左侧肩线、袖型、开襟、侧面厚度与衣长。帽子保持放下。' },
      { id: 'open-right', label: '右侧·敞开', framing: 'full', hoodWear: 'down', poseId: 'pose-clean-profile', prompt: '全身右侧标准侧面，身体向右转 90 度，从头顶到鞋底完整入镜，拉链完全敞开，清楚展示右侧肩线、袖型、开襟、侧面厚度与衣长。帽子保持放下。' },
      { id: 'open-walk-left', label: '向左走姿·敞开', framing: 'full', hoodWear: 'down', poseId: 'pose-walk-controlled', prompt: '全身自然向画面左侧行走，从头顶到鞋底完整入镜，步幅克制，拉链完全敞开，门襟随动作自然分离但不得遮挡商品。帽子保持放下。' },
      { id: 'open-walk-right', label: '向右走姿·敞开', framing: 'full', hoodWear: 'down', poseId: 'pose-step-turn', prompt: '全身自然向画面右侧行走，从头顶到鞋底完整入镜，步幅克制，拉链完全敞开，门襟随动作自然分离但不得遮挡商品。帽子保持放下。' }
    ]
  },
  {
    id: 'open-half',
    label: '敞开半身套组',
    zipper: 'open',
    note: '衣型与质感优先，覆盖正面、双侧、45° 与背侧',
    shots: [
      { id: 'open-half-front', label: '半身正面·敞开', framing: 'half', hoodWear: 'down', poseId: 'pose-softbox-front', prompt: '半身正面构图，画面从头顶到大腿中部，拉链完全敞开，头部、双臂、领口、门襟、口袋和衣服下摆必须完整入镜。帽子保持放下。' },
      { id: 'open-half-left', label: '左侧半身·敞开', framing: 'half', hoodWear: 'down', poseId: 'pose-clean-profile', prompt: '左侧标准半身，身体向左转 90 度，画面从头顶到大腿中部，完整展示左侧肩线、袖型、侧面厚度、衣长和敞开门襟。帽子保持放下。' },
      { id: 'open-half-right', label: '右侧半身·敞开', framing: 'half', hoodWear: 'down', poseId: 'pose-clean-profile', prompt: '右侧标准半身，身体向右转 90 度，画面从头顶到大腿中部，完整展示右侧肩线、袖型、侧面厚度、衣长和敞开门襟。帽子保持放下。' },
      { id: 'open-half-45', label: '正侧半身 45°·敞开', framing: 'half', hoodWear: 'down', poseId: 'pose-45-silhouette', prompt: '正侧 45 度半身构图，画面从头顶到大腿中部，拉链完全敞开，完整展示领口、肩线、门襟、口袋、侧面厚度和下摆。帽子保持放下。' },
      { id: 'open-half-back', label: '背侧半身·敞开', framing: 'half', hoodWear: 'down', poseId: 'pose-back-three-quarter', prompt: '背侧半身构图，画面从头顶到大腿中部，身体保持明确背侧方向，完整展示后背绗线、帽型或领型、侧面厚度和下摆，不得裁成背部特写。' }
    ]
  },
  {
    id: 'free',
    label: '自由动作组',
    zipper: 'preserve',
    note: '按 LOOK 视觉规范自动编排，可选择数量并替换动作',
    shots: []
  }
];
const KIE_ASPECT_RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9', 'auto'];

function kieModelOption(modelId) {
  return KIE_MODEL_OPTIONS.find(item => item.id === modelId) || KIE_MODEL_OPTIONS[0];
}

function defaultKieModelForMode(modeId) {
  return ['tryon', 'model-master', 'product-detail-image', 'product-detail'].includes(modeId) ? identityPreservingKieModel : 'nano-banana-pro';
}

function selectedKieModelForMode(mode = activeCreateMode(), task = activeCreateTask()) {
  if (mode?.id === 'model-master') return identityPreservingKieModel;
  return task?.kieModelId
    || state.kieModelByMode?.[mode?.id]
    || (mode?.id === 'product-detail' ? defaultKieModelForMode(mode.id) : state.kieModelId)
    || defaultKieModelForMode(mode?.id);
}

function kieResolutionOptions(modelId, selectedResolution) {
  const model = kieModelOption(modelId);
  if (model.resolutions.length === 1 && model.resolutions[0] === 'default') return '<option value="default" selected>模型原生 · 约 1K</option>';
  const selected = model.resolutions.includes(selectedResolution) ? selectedResolution : '2K';
  return model.resolutions.map(resolution => `<option value="${resolution}" ${resolution === selected ? 'selected' : ''}>${resolution}${resolution === '4K' ? ' · 高清交付' : ''}</option>`).join('');
}

function kieOutputSpec(modelId, resolution) {
  const model = kieModelOption(modelId);
  if (model.resolutions.includes(resolution)) return `Kie ${model.label} 原生 ${resolution}`;
  return 'Kie 模型原生 · 约 1K';
}

function tryonOption(options, id, fallbackId) {
  return options.find(item => item.id === id) || options.find(item => item.id === fallbackId) || options[0];
}

function tryonShotSet(id) {
  return TRYON_SHOT_SETS.find(item => item.id === id) || TRYON_SHOT_SETS[0];
}

function normalizedTryonFreePoseCount(value) {
  return Math.min(TRYON_FREE_POSE_OPTIONS.length, Math.max(1, Number(value) || TRYON_FREE_DEFAULT_COUNT));
}

function normalizedTryonFreePoseIds(ids, count = TRYON_FREE_DEFAULT_COUNT) {
  const allowedIds = new Set(TRYON_FREE_POSE_OPTIONS.map(item => item.id));
  const selected = [...new Set(Array.isArray(ids) ? ids.filter(id => allowedIds.has(id)) : [])];
  TRYON_FREE_POSE_OPTIONS.forEach(item => {
    if (selected.length < count && !selected.includes(item.id)) selected.push(item.id);
  });
  return selected.slice(0, count);
}

function selectedTryonFreePoseCount(task = activeCreateTask(), useCurrentInputs = true) {
  const current = useCurrentInputs ? document.getElementById('task-tryon-free-count')?.value : '';
  const draftTaskId = task?.id || 'new';
  const draftValue = state.tryonShotSetDraftTaskId === draftTaskId ? state.tryonFreePoseCount : '';
  return normalizedTryonFreePoseCount(current || draftValue || task?.tryonFreePoseCount || state.tryonFreePoseCount);
}

function selectedTryonFreePoseIds(task = activeCreateTask(), useCurrentInputs = true) {
  const count = selectedTryonFreePoseCount(task, useCurrentInputs);
  const current = useCurrentInputs
    ? [...document.querySelectorAll('input[name="task-tryon-free-pose"]:checked')].map(input => input.value)
    : [];
  const draftTaskId = task?.id || 'new';
  const draftValue = state.tryonShotSetDraftTaskId === draftTaskId ? state.tryonFreePoseIds : [];
  const storedOrder = draftValue?.length ? draftValue : task?.tryonFreePoseIds || state.tryonFreePoseIds;
  const currentSet = new Set(current);
  const orderedCurrent = current.length
    ? [...storedOrder.filter(id => currentSet.has(id)), ...current.filter(id => !storedOrder.includes(id))]
    : storedOrder;
  return normalizedTryonFreePoseIds(orderedCurrent, count);
}

function selectedTryonFreeZipper(task = activeCreateTask(), useCurrentInputs = true) {
  const current = useCurrentInputs ? document.getElementById('task-tryon-free-zipper')?.value : '';
  const draftTaskId = task?.id || 'new';
  const draftValue = state.tryonShotSetDraftTaskId === draftTaskId ? state.tryonFreeZipper : '';
  const taskValue = task?.tryonShotSet === 'free' ? task.tryonZipper : '';
  const requested = current || draftValue || taskValue || state.tryonFreeZipper || 'preserve';
  return TRYON_ZIPPER_OPTIONS.some(item => item.id === requested) ? requested : 'preserve';
}

function buildTryonFreeShotSet(task = activeCreateTask(), useCurrentInputs = true, source = {}) {
  const base = tryonShotSet('free');
  const count = normalizedTryonFreePoseCount(source.count || selectedTryonFreePoseCount(task, useCurrentInputs));
  const poseIds = normalizedTryonFreePoseIds(source.poseIds || selectedTryonFreePoseIds(task, useCurrentInputs), count);
  const zipper = source.zipper || selectedTryonFreeZipper(task, useCurrentInputs);
  return {
    ...base,
    zipper,
    shots: poseIds.map((id, index) => {
      const pose = TRYON_FREE_POSE_OPTIONS.find(item => item.id === id) || TRYON_FREE_POSE_OPTIONS[index];
      return {
        id: `free-${String(index + 1).padStart(2, '0')}-${pose.id.replace(/^free-/, '')}`,
        label: pose.label,
        framing: 'full',
        hoodWear: 'down',
        poseId: pose.poseId,
        prompt: `${pose.prompt} 帽子保持放下。自由动作必须服务于商品展示，避免跳跃过大、夸张挥手、成人化姿态或遮挡商品。`
      };
    })
  };
}

function resolvedTryonShotSet(task) {
  const set = tryonShotSet(task?.tryonShotSet || 'closed');
  if (set.id !== 'free') return set;
  return buildTryonFreeShotSet(task, false, {
    count: task?.tryonFreePoseCount,
    poseIds: task?.tryonFreePoseIds,
    zipper: task?.tryonZipper || 'preserve'
  });
}

function selectedTryonShotSet(task = activeCreateTask(), useCurrentInputs = true) {
  const selected = useCurrentInputs ? document.querySelector('input[name="task-tryon-shot-set"]:checked')?.value : '';
  const draftTaskId = task?.id || 'new';
  const draftSelection = state.tryonShotSetDraftTaskId === draftTaskId ? state.tryonShotSet : '';
  const set = tryonShotSet(selected || draftSelection || task?.tryonShotSet || state.tryonShotSet || 'closed');
  return set.id === 'free' ? buildTryonFreeShotSet(task, useCurrentInputs) : set;
}

function selectedTryonPresentation(task = activeCreateTask(), useCurrentInputs = true) {
  const currentValue = id => useCurrentInputs ? document.getElementById(id)?.value : '';
  const shotSet = selectedTryonShotSet(task, useCurrentInputs);
  return {
    fit: tryonOption(TRYON_FIT_OPTIONS, currentValue('task-tryon-fit') || task?.tryonFit || state.tryonFit, 'regular'),
    length: tryonOption(TRYON_LENGTH_OPTIONS, currentValue('task-tryon-length') || task?.tryonLength || state.tryonLength, 'regular'),
    zipper: tryonOption(TRYON_ZIPPER_OPTIONS, shotSet.zipper, shotSet.id === 'free' ? 'preserve' : 'closed'),
    expression: tryonOption(TRYON_EXPRESSION_OPTIONS, currentValue('task-tryon-expression') || task?.tryonExpression || state.tryonExpression, 'calm'),
    lighting: tryonOption(TRYON_LIGHTING_OPTIONS, currentValue('task-tryon-lighting') || task?.tryonLighting || state.tryonLighting, 'natural-balanced'),
    styling: tryonOption(TRYON_STYLING_OPTIONS, currentValue('task-tryon-styling') || task?.tryonStyling || state.tryonStyling, 'tonal-clean'),
    structure: GARMENT_STRUCTURE_OPTIONS.find(item => item.id === selectedGarmentStructure()) || GARMENT_STRUCTURE_OPTIONS[0],
    volume: selectedGarmentVolume(task, useCurrentInputs)
  };
}

function renderTryonShotSetPicker(task = activeCreateTask()) {
  const selected = selectedTryonShotSet(task, false);
  const generationLocked = task?.status === '生成中';
  const freeCount = selectedTryonFreePoseCount(task, false);
  const freePoseIds = selectedTryonFreePoseIds(task, false);
  const freeZipper = selectedTryonFreeZipper(task, false);
  const setCard = set => {
    const displaySet = set.id === 'free' ? buildTryonFreeShotSet(task, false) : set;
    return `<label class="tryon-shot-set-option ${generationLocked ? 'is-disabled' : ''}"><input type="radio" name="task-tryon-shot-set" value="${set.id}" ${set.id === selected.id ? 'checked' : ''} ${generationLocked ? 'disabled' : ''} /><span><span class="tryon-shot-set-head"><strong>${set.label}</strong><b>${displaySet.shots.length} 张</b></span><small>${set.note}</small><span class="tryon-shot-list">${displaySet.shots.map((shot, index) => `<i><em>${index + 1}</em>${escapeHtml(shot.label)}</i>`).join('')}</span></span></label>`;
  };
  const freeConfig = selected.id === 'free' ? `<div class="tryon-free-config">
    <header><div><small>《雪中飞 LOOK 视觉规范 2026》</small><strong>规范推荐：走、转、轻抬手、自然停步</strong><p>先按推荐顺序自动编排；点击未选动作可替换当前最早动作。自由动作仍以商品为主角，禁止大幅跳跃和成人化姿态。</p></div><b>已选 ${freePoseIds.length} / ${freeCount}</b></header>
    <div class="tryon-free-toolbar">
      <label><span>生成数量</span><select id="task-tryon-free-count" ${generationLocked ? 'disabled' : ''}>${TRYON_FREE_POSE_OPTIONS.map((_, index) => `<option value="${index + 1}" ${index + 1 === freeCount ? 'selected' : ''}>${index + 1} 张</option>`).join('')}</select></label>
      <label><span>拉链状态</span><select id="task-tryon-free-zipper" ${generationLocked ? 'disabled' : ''}>${TRYON_ZIPPER_OPTIONS.map(item => `<option value="${item.id}" ${item.id === freeZipper ? 'selected' : ''}>${item.label}</option>`).join('')}</select></label>
    </div>
    <div class="tryon-free-pose-grid">${TRYON_FREE_POSE_OPTIONS.map(item => {
      const pose = poseItems.find(poseItem => poseItem.id === item.poseId);
      const order = freePoseIds.indexOf(item.id);
      return `<label class="tryon-free-pose-option"><input type="checkbox" name="task-tryon-free-pose" value="${item.id}" ${order >= 0 ? 'checked' : ''} ${generationLocked ? 'disabled' : ''} /><span><img src="${pose?.image || images.modelBoyStudioFront}" alt="${escapeHtml(item.label)}" /><span><small>规范推荐${order >= 0 ? ` · 动作 ${order + 1}` : ''}</small><strong>${escapeHtml(item.label)}</strong><em>${escapeHtml(pose?.type || '自然动态')}</em></span><i data-lucide="check"></i></span></label>`;
    }).join('')}</div>
  </div>` : '';
  return `<section class="tryon-shot-set-section full" aria-labelledby="tryon-shot-set-title">
    <div class="primary-asset-head"><span class="primary-asset-icon"><i data-lucide="camera"></i></span><div><h3 id="tryon-shot-set-title">选择拍摄套组</h3><p>${generationLocked ? '当前任务正在生成，套组已锁定；生成结束后再调整。' : '选择只会更新配置，不会自动生成；点击“开始生成”或“重新生成”后才会提交。'}</p></div></div>
    <div class="tryon-shot-set-grid">${TRYON_SHOT_SETS.map(setCard).join('')}</div>
    ${freeConfig}
  </section>`;
}

function renderWhiteViewSetPicker(task = activeCreateTask()) {
  const selected = task?.whiteViewSet && task.whiteViewSet !== 'front-1'
    ? selectedWhiteViewSet(task, false)
    : whiteViewSet('front-1');
  return `<section class="white-view-set-section full" aria-labelledby="white-view-set-title">
    <input type="hidden" name="task-white-view-set" value="${escapeHtml(selected.id)}" />
    <div class="white-single-output-lock"><span><i data-lucide="scan"></i></span><div><strong>${escapeHtml(selected.label)}</strong><small>${escapeHtml(selected.note)}</small></div><b>只出 1 张</b></div>
  </section>`;
}

const TRYON_SETTINGS_BLOCK_START = '【运营设置覆盖】';
const TRYON_SETTINGS_BLOCK_END = '【运营设置结束】';

function stripTryonSettingsBlock(prompt = '') {
  const withoutBlock = String(prompt).replace(/【运营设置覆盖】[\s\S]*?【运营设置结束】/g, '');
  const legacyFieldPatterns = [
    /(?:上身版型|穿着版型|版型选择|呈现为(?:宽松|修身|标准合体))/,
    /(?:衣长呈现|衣长选择|短款衣长|常规衣长|中长款衣长|长款衣长)/,
    /(?:拉链状态|拉链拉上|拉链敞开|拉链完全敞开|保持原图状态)/,
    /(?:神态与表情|专业模特表现|沉稳自然|轻微微笑|自信中性|开心露齿笑|明亮好奇|俏皮自信|元气活力)/,
    /(?:棚拍灯光|中性自然日光|柔暖自然日光|柔和偏暖自然光|中性目录柔光|轮廓展示柔光|标准双柔光|明亮高键棚拍)/,
    /(?:搭配策略|顺色简洁|中性色目录|轻运动简洁)/,
    /(?:商品结构|连帽款|无帽款|马甲|按参考图保持)/,
    /(?:表面褶皱|蓬松度|轻薄低蓬|按原图还原|自然饱满|适度高蓬|适度更蓬松)/,
    /(?:一致性锁定|首张为唯一人物)/
  ];
  return withoutBlock
    .split(/\r?\n/)
    .filter(line => !legacyFieldPatterns.some(pattern => pattern.test(line)))
    .join('\n')
    .replace(/[^。！？\n]*(?:拉链[^。！？\n]{0,100}(?:敞开|拉开|打开|解开|闭合|拉合|拉上|拉至|拉到|开合状态|拉头[^。！？\n]{0,30}(?:底端|领口|胸腹))|(?:左右)?门襟[^。！？\n]{0,100}(?:分离|分开|贴合|闭合|敞开)|内搭[^。！？\n]{0,60}(?:可见|清楚可见|不得露出|不露出))[^。！？\n]*[。！？]?/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function applyTryonSettingsToPrompt(prompt, presentation = selectedTryonPresentation()) {
  const basePrompt = stripTryonSettingsBlock(prompt);
  const settingsBlock = [
    TRYON_SETTINGS_BLOCK_START,
    '以下字段已直接替换模板中的旧值。模板或自定义内容中与这些字段冲突的描述全部失效，只能执行这里的当前值。',
    `上身版型 = ${presentation.fit.label}：${presentation.fit.prompt}`,
    `衣长呈现 = ${presentation.length.label}：${presentation.length.prompt}`,
    `拉链状态 = ${presentation.zipper.label}：${presentation.zipper.prompt}`,
    `神态与表情 = ${presentation.expression.label}：${presentation.expression.prompt}`,
    `棚拍灯光 = ${presentation.lighting.label}：${presentation.lighting.prompt}`,
    `搭配策略 = ${presentation.styling.label}：${presentation.styling.prompt}`,
    `商品结构 = ${presentation.structure.label}：${presentation.structure.prompt}`,
    `蓬松度 = ${presentation.volume.label}：${presentation.volume.prompt}`,
    `表面褶皱 = ${garmentSurfaceWrinklePrompt}`,
    '一致性锁定 = 首张为唯一人物、穿搭、商品和摄影棚基准；后续仅允许改变镜头规定的视角、动作、景别与拉链状态。',
    TRYON_SETTINGS_BLOCK_END
  ].join('\n');
  return [basePrompt, settingsBlock].filter(Boolean).join('\n\n').trim();
}

function normalizedWhiteReferenceViews(images = [], labels = []) {
  const fallbackLabels = ['正面', '左侧', '右侧', '背面'];
  const views = images.map((image, index) => ({
    image,
    label: String(labels[index] || fallbackLabels[index] || `视图 ${index + 1}`)
  })).filter(view => typeof view.image === 'string' && view.image.trim());
  const match = patterns => views.find(view => patterns.some(pattern => pattern.test(view.label)));
  const front = match([/正面/, /front/i]) || views[0];
  const side = match([/左侧/, /left/i])
    || match([/侧面/, /side/i])
    || match([/右侧/, /right/i])
    || views[1];
  const back = match([/背面/, /back/i]) || views[views.length >= 4 ? 3 : 2];
  return [
    front && { image: front.image, label: '正面' },
    side && { image: side.image, label: '侧面' },
    back && { image: back.image, label: '背面' }
  ].filter(Boolean);
}

function whiteReferenceSetsForTryon() {
  const sets = [];
  const completedStatuses = new Set(['待选图', '待交付', '已完成', '已归档']);
  taskItems.filter(task => task.type === '白底图' && completedStatuses.has(task.status)).forEach(task => {
    (task.generatedOutputsByProduct || []).forEach((group, index) => {
      const views = normalizedWhiteReferenceViews(group.images || [], group.viewLabels || task.outputViewLabels || []);
      if (views.length < 3) return;
      const product = productCatalog.find(item => item.id === group.productId || item.sku === group.sku);
      sets.push({
        id: `task:${task.id}:${group.productId || group.sku || index}`,
        taskId: task.id,
        productId: group.productId || product?.id || task.productIds?.[index] || task.productId || '',
        sku: group.sku || product?.sku || task.skus?.[index] || task.sku || '',
        name: `${product?.name || task.productNames?.[index] || task.name} · ${task.batch}`,
        views
      });
    });
  });
  assetItems.filter(asset => asset.type === '白底图').forEach(asset => {
    const views = normalizedWhiteReferenceViews(asset.outputImages || [], asset.outputViewLabels || []);
    if (views.length < 3) return;
    sets.push({
      id: `asset:${asset.id}`,
      taskId: asset.taskId || '',
      productId: asset.productId || '',
      sku: asset.sku || '',
      name: `${asset.productName || asset.title || '白底三视图'} · ${asset.batch || asset.sku || '已归档'}`,
      views
    });
  });
  const seen = new Set();
  return sets.filter(set => {
    const key = set.views.map(view => view.image).join('|');
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function selectedTryonWhiteReference(task = activeCreateTask(), useCurrentInputs = true) {
  const input = useCurrentInputs ? document.querySelector('input[name="task-white-reference"]:checked') : null;
  const selectedId = input ? input.value : (task?.tryonWhiteSourceId || state.tryonWhiteSourceId || '');
  if (!selectedId) return null;
  const source = whiteReferenceSetsForTryon().find(item => item.id === selectedId);
  if (source) return source;
  const savedViews = normalizedWhiteReferenceViews(task?.tryonReferenceImages || [], task?.tryonReferenceLabels || []);
  if (savedViews.length < 3) return null;
  return { id: selectedId, name: task.tryonWhiteSourceName || '已锁定白底三视图', productId: task.productId || '', sku: task.sku || '', views: savedViews };
}

function renderTryonWhiteReferencePicker(task = activeCreateTask()) {
  const products = selectedCreateProducts();
  const product = products.length === 1 ? products[0] : null;
  const allSources = whiteReferenceSetsForTryon();
  const matchingSources = product ? allSources.filter(source => source.productId === product.id || source.sku === product.sku) : [];
  const otherSources = allSources.filter(source => !matchingSources.some(match => match.id === source.id));
  const sources = [...matchingSources, ...otherSources];
  const savedSource = selectedTryonWhiteReference(task, false);
  if (savedSource && !sources.some(source => source.id === savedSource.id)) {
    sources.unshift(savedSource);
  }
  const requestedId = task?.tryonWhiteSourceId || state.tryonWhiteSourceId || '';
  const selectedId = sources.some(source => source.id === requestedId) ? requestedId : '';
  if (!task?.tryonWhiteSourceId && requestedId && !selectedId) state.tryonWhiteSourceId = '';
  const directOption = `<label class="tryon-white-reference-option is-direct"><input type="radio" name="task-white-reference" value="" ${selectedId ? '' : 'checked'} /><span><i data-lucide="image"></i><strong>使用单品原图 / 手动上传图</strong><small>未选择白底套图时使用</small></span></label>`;
  const sourceOptions = sources.map(source => {
    const isMatched = Boolean(product && (source.productId === product.id || source.sku === product.sku));
    const sourceMeta = source.sku && source.sku !== '未关联 SKU'
      ? `${source.sku}${isMatched ? ' · 当前单品' : ''}`
      : '未关联 SKU · 可直接作为原图';
    return `<label class="tryon-white-reference-option"><input type="radio" name="task-white-reference" value="${escapeHtml(source.id)}" ${source.id === selectedId ? 'checked' : ''} /><span><span class="tryon-white-reference-images">${source.views.map(view => `<figure><img src="${escapeHtml(view.image)}" alt="${escapeHtml(source.name)} ${escapeHtml(view.label)}" /><figcaption>${escapeHtml(view.label)}</figcaption></figure>`).join('')}</span><strong>${escapeHtml(source.name)}</strong><small>${escapeHtml(sourceMeta)} · 三视图共同锁定版型与材质</small></span></label>`;
  }).join('');
  const selectionNote = products.length > 1
    ? '当前选择了多个单品。白底三视图一次只能用于一件衣服，提交前请保留一个单品，或直接清空单品选择。'
    : product
      ? '与当前单品匹配的结果排在前面，也可以直接选择其他已完成的白底三视图。'
      : '无需先选择单品。可直接选择之前生成的白底正、侧、背结果作为本次上身原图。';
  return `<section id="tryon-white-reference-picker" class="tryon-white-reference-picker"><header><div><strong>上身商品参考图</strong><small>${selectionNote}</small></div><span>${sources.length} 套可用</span></header><div class="tryon-white-reference-list">${directOption}${sourceOptions || '<div class="tryon-white-reference-empty">暂无完整的白底正、侧、背结果，请先完成一次商品白底图生成。</div>'}</div></section>`;
}

function sceneTryonResultSources() {
  const completedStatuses = new Set(['待选图', '待交付', '已完成', '已归档']);
  const sources = [];
  taskItems.filter(task => task.type === '模特图' && completedStatuses.has(task.status)).forEach(task => {
    (task.generatedOutputsByProduct || []).forEach((group, groupIndex) => {
      (group.images || []).forEach((image, imageIndex) => {
        if (!image) return;
        const product = productCatalog.find(item => item.id === group.productId || item.sku === group.sku);
        sources.push({
          id: `task:${task.id}:${group.productId || group.sku || groupIndex}:${imageIndex}`,
          taskId: task.id,
          productId: group.productId || product?.id || task.productIds?.[groupIndex] || task.productId || '',
          sku: group.sku || product?.sku || task.skus?.[groupIndex] || task.sku || '',
          name: `${product?.name || task.productNames?.[groupIndex] || task.name} · ${group.viewLabels?.[imageIndex] || '上身效果'}`,
          batch: task.batch || '',
          image
        });
      });
    });
  });
  assetItems.filter(asset => asset.type === '模特图').forEach(asset => {
    (asset.outputImages || [asset.image]).filter(Boolean).forEach((image, index) => {
      sources.push({
        id: `asset:${asset.id}:${index}`,
        taskId: asset.taskId || '',
        productId: asset.productId || '',
        sku: asset.sku || '',
        name: `${asset.productName || asset.title || '模特上身图'} · ${asset.outputViewLabels?.[index] || '已归档成品'}`,
        batch: asset.batch || '',
        image
      });
    });
  });
  const seen = new Set();
  return sources.filter(source => {
    if (!source.image || seen.has(source.image)) return false;
    seen.add(source.image);
    return true;
  });
}

function selectedSceneTryonSource(task = activeCreateTask(), useCurrentInputs = true) {
  const input = useCurrentInputs ? document.querySelector('input[name="task-scene-tryon-source"]:checked') : null;
  const selectedId = input ? input.value : (task?.sceneSourceId || state.sceneTryonSourceId || '');
  if (!selectedId) return null;
  const source = sceneTryonResultSources().find(item => item.id === selectedId);
  if (source) return source;
  if (!task?.sceneSourceImage) return null;
  return {
    id: selectedId,
    taskId: task.sceneSourceTaskId || '',
    productId: task.productId || '',
    sku: task.sku || '',
    name: task.sceneSourceName || '已锁定模特上身图',
    batch: '',
    image: task.sceneSourceImage
  };
}

function renderSceneTryonSourcePicker(task = activeCreateTask()) {
  const sources = sceneTryonResultSources();
  const savedSource = selectedSceneTryonSource(task, false);
  if (savedSource && !sources.some(source => source.id === savedSource.id)) sources.unshift(savedSource);
  const requestedId = task?.sceneSourceId || state.sceneTryonSourceId || '';
  const selectedId = sources.some(source => source.id === requestedId) ? requestedId : '';
  const directOption = `<label class="scene-source-option is-direct"><input type="radio" name="task-scene-tryon-source" value="" ${selectedId ? '' : 'checked'} /><span><i data-lucide="image-plus"></i><strong>不使用上一步结果</strong><small>改用单品原图或手动上传图，并重新选择模特与姿势</small></span></label>`;
  const resultOptions = sources.map(source => `<label class="scene-source-option"><input type="radio" name="task-scene-tryon-source" value="${escapeHtml(source.id)}" ${source.id === selectedId ? 'checked' : ''} /><span><span class="scene-source-image"><img src="${escapeHtml(source.image)}" alt="${escapeHtml(source.name)}" /></span><strong>${escapeHtml(source.name)}</strong><small>${escapeHtml(source.sku || '未关联 SKU')}${source.batch ? ` · ${escapeHtml(source.batch)}` : ''}</small></span></label>`).join('');
  return `<section id="scene-tryon-source-picker" class="scene-stage-section"><header><div><span>上一步</span><strong>选择模特上身图结果</strong><small>直接承接已经确认的模特、姿势和服装效果，场景阶段只替换背景与构图。</small></div><b>${sources.length} 张可用</b></header><div class="scene-source-list">${directOption}${resultOptions || '<div class="scene-stage-empty">暂无已完成的模特上身图。可先完成上身图生成，或继续使用单品原图。</div>'}</div></section>`;
}

function selectedSceneBackground(task = activeCreateTask(), useCurrentInputs = true) {
  const input = useCurrentInputs ? document.querySelector('input[name="task-scene-background"]:checked') : null;
  const selectedId = input ? input.value : (task?.sceneAssetId || state.createSceneId || '');
  return sceneItems.find(item => item.id === selectedId && item.status === '已启用')
    || sceneItems.find(item => item.status === '已启用')
    || null;
}

function renderSceneBackgroundPresets(task = activeCreateTask()) {
  const presets = sceneItems.filter(item => item.status === '已启用');
  const selected = selectedSceneBackground(task, false);
  return `<section id="scene-background-presets" class="scene-stage-section"><header><div><span>本阶段</span><strong>选择背景预设</strong><small>背景只控制环境、色调和空间氛围，不得改变上一阶段的人物、服装、动作和商品细节。</small></div><b>${presets.length} 个预设</b></header><div class="scene-preset-grid">${presets.map(item => `<label class="scene-preset-option"><input type="radio" name="task-scene-background" value="${item.id}" ${item.id === selected?.id ? 'checked' : ''} /><span><span class="scene-preset-image"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}背景预设" /></span><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.type)} · ${escapeHtml(item.ratio)}</small><p>${escapeHtml(item.note)}</p></span></label>`).join('')}</div></section>`;
}

let kieApiHealth = { checked: false, configured: false, message: '正在检查 Kie.ai 接口' };

let state = {
  view: viewNames[requestedView] && canAccessView(requestedView) ? requestedView : 'dashboard',
  selectedReview: 'rev-01',
  reviewCandidateIndex: 0,
  reviewFilter: '待审核',
  reviewType: '全部图片类型',
  reviewSort: '按优先级排序',
  assetFilter: '全部类型',
  assetSearch: '',
  assetSort: '最近更新',
  assetView: 'grid',
  assetLibrary: 'deliveries',
  brandProductSearch: '',
  brandProductCategory: '全部类型',
  assetQuick: '全部成品',
  assetChannel: '全部渠道',
  assetDelivery: '全部交付状态',
  shootingTab: '数字模特',
  shootingAge: '全部年龄段',
  shootingSearch: '',
  templateFilter: '全部模板',
  templateType: '全部图片类型',
  templatePreset: '标准白底图 02',
  settingsTab: '基础设置',
  analyticsRange: '最近 7 天',
  taskStatus: '全部',
  taskSearch: '',
  taskChannel: '全部渠道',
  taskType: '全部类型',
  taskOwner: '全部负责人',
  selectedTasks: new Set(),
  taskLoading: false,
  uploadedSources: false,
  sourceProductId: '',
  sourceProductIds: [],
  selectedSourceIds: [],
  originalImages: [],
  originalImageNames: [],
  originalImageViews: [],
  referenceAssets: emptyReferenceAssets(),
  createDigitalModelId: modelItems.find(item => item.status === '已启用')?.id || modelItems[0]?.id || '',
  createPoseId: poseItems[0]?.id || '',
  createSceneId: sceneItems[0]?.id || '',
  createProductId: '',
  createProductIds: [],
  detailSellingPoints: '',
  detailGarmentImage: '',
  detailGarmentImageName: '',
  detailMaterialImage: '',
  detailMaterialImageName: '',
  detailTemplateImage: '',
  detailTemplateImageName: '',
  detailFocus: 'template',
  productDetailImageDetailImages: [],
  productDetailImageDetailImagesNames: [],
  productDetailImageFunctionImages: [],
  productDetailImageFunctionImagesNames: [],
  productDetailImageColorImages: [],
  productDetailImageColorImagesNames: [],
  productDetailImageLayoutImages: [],
  productDetailImageLayoutImagesNames: [],
  productDetailImageDetailImageModuleIds: [],
  productDetailImageDetailImageLabels: [],
  productDetailImageModuleIds: PRODUCT_DETAIL_IMAGE_MODULES.filter(item => item.default).map(item => item.id),
  productDetailImageStyle: 'clean',
  productDetailImageSellingPoints: '',
  productDetailLookImages: [],
  productDetailLookImagesNames: [],
  productDetailDetailImages: [],
  productDetailDetailImagesNames: [],
  productDetailDataImages: [],
  productDetailDataImagesNames: [],
  productDetailLayoutImages: [],
  productDetailLayoutImagesNames: [],
  productDetailModuleIds: PRODUCT_DETAIL_MODULES.map(item => item.id),
  productDetailSellingPoints: '',
  productDetailFacts: '',
  productDetailSizeNotes: '',
  productDetailDemoLoaded: false,
  generationPrompts: {},
  kieModelByMode: { white: identityPreservingKieModel, tryon: identityPreservingKieModel, 'product-detail-image': identityPreservingKieModel, 'product-detail': identityPreservingKieModel },
  whiteHoodType: 'reference',
  garmentStructure: 'reference',
  garmentVolume: 'reference',
  whiteViewSet: 'front-1',
  whiteSubjectScale: '74',
  kieModelId: identityPreservingKieModel,
  kieResolution: '4K',
  fourKStrategy: 'clean-two-pass',
  tryonFit: 'regular',
  tryonLength: 'regular',
  tryonShotSet: 'closed',
  tryonShotSetDraftTaskId: '',
  tryonFreePoseCount: TRYON_FREE_DEFAULT_COUNT,
  tryonFreePoseIds: TRYON_FREE_POSE_OPTIONS.map(item => item.id),
  tryonFreeZipper: 'preserve',
  tryonZipper: 'closed',
  tryonExpression: 'calm',
  tryonLighting: 'natural-balanced',
  tryonStyling: 'tonal-clean',
  tryonWhiteSourceId: '',
  sceneTryonSourceId: '',
  createMode: requestedView === 'create' && createModes.some(mode => mode.id === requestedCreateMode) ? requestedCreateMode : '',
  activeCreateTaskId: requestedView === 'create' && taskItems.some(task => task.id === requestedCreateTask) ? requestedCreateTask : '',
  createResultProductId: '',
  createResultCandidateIndex: 0
};

if (state.activeCreateTaskId && !state.createMode) {
  state.createMode = createModeForTask(activeCreateTask())?.id || '';
}
if (state.activeCreateTaskId) {
  const activeTask = activeCreateTask();
  state.referenceAssets = syncReferenceAssetsToTarget({ referenceAssets: activeTask?.referenceAssets, originalImages: activeTask?.originalImages, originalImageNames: activeTask?.originalImageNames, originalImageViews: activeTask?.originalImageViews });
  syncReferenceAssetsToTarget(state, state.referenceAssets, state.originalImages, state.originalImageNames, state.originalImageViews);
  state.tryonShotSet = activeTask?.tryonShotSet || state.tryonShotSet;
  state.tryonFreePoseCount = normalizedTryonFreePoseCount(activeTask?.tryonFreePoseCount || state.tryonFreePoseCount);
  state.tryonFreePoseIds = normalizedTryonFreePoseIds(activeTask?.tryonFreePoseIds || state.tryonFreePoseIds, state.tryonFreePoseCount);
  state.tryonFreeZipper = activeTask?.tryonShotSet === 'free' ? activeTask.tryonZipper || 'preserve' : state.tryonFreeZipper;
  state.tryonZipper = activeTask?.tryonZipper || state.tryonZipper;
  state.tryonFit = activeTask?.tryonFit || state.tryonFit;
  state.tryonLength = activeTask?.tryonLength || state.tryonLength;
  state.tryonExpression = activeTask?.tryonExpression || state.tryonExpression;
  state.tryonLighting = activeTask?.tryonLighting || state.tryonLighting;
  state.tryonStyling = activeTask?.tryonStyling || state.tryonStyling;
  state.garmentStructure = activeTask?.garmentStructure || activeTask?.hoodType || state.garmentStructure;
  state.garmentVolume = activeTask?.garmentVolume || state.garmentVolume;
  state.whiteViewSet = activeTask?.whiteViewSet || state.whiteViewSet;
  state.whiteSubjectScale = activeTask?.whiteSubjectScale || state.whiteSubjectScale;
  state.detailGarmentImage = activeTask?.detailGarmentImage || state.detailGarmentImage;
  state.detailGarmentImageName = activeTask?.detailGarmentImageName || state.detailGarmentImageName;
  state.detailMaterialImage = activeTask?.detailMaterialImage || state.detailMaterialImage;
  state.detailMaterialImageName = activeTask?.detailMaterialImageName || state.detailMaterialImageName;
  state.detailTemplateImage = activeTask?.detailTemplateImage || state.detailTemplateImage;
  state.detailTemplateImageName = activeTask?.detailTemplateImageName || state.detailTemplateImageName;
  state.detailFocus = activeTask?.detailFocus || state.detailFocus;
  PRODUCT_DETAIL_IMAGE_UPLOAD_GROUPS.forEach(group => {
    const key = `productDetailImage${group.id[0].toUpperCase()}${group.id.slice(1)}Images`;
    const nameKey = `${key}Names`;
    state[key] = activeTask?.[key] || state[key];
    state[nameKey] = activeTask?.[nameKey] || state[nameKey];
  });
  state.productDetailImageDetailImageModuleIds = [...(activeTask?.productDetailImageDetailImageModuleIds || activeTask?.productDetailImageModuleIds || [])].slice(0, state.productDetailImageDetailImages.length);
  state.productDetailImageDetailImageLabels = [...(activeTask?.productDetailImageDetailImageLabels || activeTask?.productDetailImageModuleLabels || [])].slice(0, state.productDetailImageDetailImages.length);
  state.productDetailImageModuleIds = activeTask?.productDetailImageModuleIds || state.productDetailImageModuleIds;
  state.productDetailImageStyle = activeTask?.productDetailImageStyle || state.productDetailImageStyle;
  state.productDetailImageSellingPoints = activeTask?.productDetailImageSellingPoints ?? state.productDetailImageSellingPoints;
  PRODUCT_DETAIL_UPLOAD_GROUPS.forEach(group => {
    const key = `productDetail${group.id[0].toUpperCase()}${group.id.slice(1)}Images`;
    const nameKey = `${key}Names`;
    state[key] = activeTask?.[key] || state[key];
    state[nameKey] = activeTask?.[nameKey] || state[nameKey];
  });
  state.productDetailModuleIds = activeTask?.productDetailModuleIds || state.productDetailModuleIds;
  state.productDetailSellingPoints = activeTask?.productDetailSellingPoints || state.productDetailSellingPoints;
  state.productDetailFacts = activeTask?.productDetailFacts || state.productDetailFacts;
  state.productDetailSizeNotes = activeTask?.productDetailSizeNotes || state.productDetailSizeNotes;
}

if (requestedView === 'admin' && !isSuperAdmin()) {
  const safeUrl = new URL(window.location.href);
  safeUrl.searchParams.delete('view');
  window.history.replaceState({}, '', safeUrl);
}

function refreshIcons(scope = document) {
  if (!window.lucide) return;
  const icons = [
    ...(scope instanceof Element && scope.matches('i[data-lucide]') ? [scope] : []),
    ...scope.querySelectorAll('i[data-lucide]')
  ];
  if (!icons.length) return;
  const staging = document.createElement('div');
  icons.forEach(icon => staging.appendChild(icon.cloneNode(true)));
  window.lucide.createIcons({ root: staging, attrs: { 'stroke-width': 1.8 } });
  [...staging.children].forEach((rendered, index) => icons[index]?.replaceWith(rendered));
}

function renderKieApiStatus(mode, modelOverride = '', resolutionOverride = '') {
  if (!mode?.apiModel) return '';
  if (mode.id === 'product-detail' && state.productDetailDemoLoaded) {
    return `<div class="kie-api-status is-ready" data-kie-api-status><i data-lucide="flask-conical"></i><span><strong>模拟演示提交已就绪</strong><small>提交后生成 12 个本地模拟模块，不调用、不扣除 Kie.ai 额度；正式生产请重新进入产品详情页并上传真实资料。</small></span></div>`;
  }
  const className = !kieApiHealth.checked ? 'is-checking' : kieApiHealth.configured ? 'is-ready' : 'is-missing';
  const label = !kieApiHealth.checked ? '正在检查接口' : kieApiHealth.configured ? '实时接口已就绪' : '接口未配置';
  const currentTask = activeCreateTask();
  const model = kieModelOption(modelOverride || selectedKieModelForMode(mode, currentTask));
  const selectedResolution = resolutionOverride || currentTask?.resolution || state.kieResolution || (model.resolutions.includes('2K') ? '2K' : 'default');
  const resolution = model.resolutions.includes(selectedResolution) ? ` · ${selectedResolution}` : '';
  const tryonSet = currentTask ? resolvedTryonShotSet(currentTask) : selectedTryonShotSet(null, false);
  const outputSummary = mode.id === 'white'
    ? '正面 1 张'
    : mode.id === 'tryon'
      ? `${tryonSet.label} ${tryonSet.shots.length} 张`
      : mode.id === 'product-detail-image'
        ? `${selectedProductDetailImageModules(currentTask, !currentTask).length} 张细节套组`
      : mode.id === 'product-detail'
        ? `${selectedProductDetailModules(currentTask, false).length} 个详情页模块`
        : '1 张';
  const detail = kieApiHealth.configured
    ? `${mode.apiProvider} · ${model.label}${resolution} · 每个 SKU 实时生成 ${outputSummary}`
    : '请使用 node server.mjs 启动，并在服务器环境变量中配置 KIE_API_KEY';
  return `<div class="kie-api-status ${className}" data-kie-api-status><i data-lucide="${kieApiHealth.configured ? 'plug-zap' : 'key-round'}"></i><span><strong>${label}</strong><small>${detail}</small></span></div>`;
}

function renderSimpleModelSelector(mode, task, modelId) {
  if (!mode?.apiModel || !['white', 'tryon', 'product-detail-image'].includes(mode.id)) return '';
  const selected = kieModelOption(modelId);
  const modelLocked = task?.integration === 'kie' && task.status === '生成中';
  const productDetailModelNotes = {
    'gpt-image-2-image-to-image': '建议优先测试：适合颜色、结构和材质一致性要求高的单图编辑。',
    'nano-banana-2': '适合俯视平铺转换；人物图转静物时需重点复核颜色、领型和面料质感。',
    'nano-banana-pro': '适合高分辨率和质感表现；仍需逐项复核商品结构与综合色彩。',
    'google/nano-banana-edit': '适合标准清晰度的轻量图像编辑，用于低成本对比测试。'
  };
  const modelNote = item => mode.id === 'product-detail-image' ? productDetailModelNotes[item.id] : item.note;
  const helper = mode.id === 'tryon'
    ? '默认使用 GPT Image 2 保持人物身份；需要时可切换 Nano Banana 2 或 Pro 做对比。'
    : mode.id === 'product-detail-image'
      ? '当前结果出现颜色偏暖和面料重塑时，建议先用 GPT Image 2 对比，也可切换 Nano Banana 系列；每次提交都会锁定当前所选模型。'
      : '模型只负责生成当前商品视图，衣服原图和分组参考资料仍是最高依据。';
  return `<section class="simple-model-section full" aria-labelledby="simple-model-title">
    <div class="simple-model-head"><span class="simple-model-icon"><i data-lucide="cpu"></i></span><div><h3 id="simple-model-title">选择生成模型</h3><p>${helper}</p></div><span class="simple-model-current">当前 · ${selected.label}</span></div>
    <div class="simple-model-control"><label for="task-model">生成模型</label><select id="task-model" ${modelLocked ? 'disabled' : ''}>${KIE_MODEL_OPTIONS.map(item => `<option value="${item.id}" ${item.id === modelId ? 'selected' : ''}>${item.label}</option>`).join('')}</select><small>${modelLocked ? '当前任务已经提交，整套图片锁定同一模型；完成后可复制或重试并更换。' : modelNote(selected)}</small></div>
    <div class="simple-model-options" aria-label="模型说明">${KIE_MODEL_OPTIONS.map(item => `<div class="simple-model-option ${item.id === modelId ? 'is-selected' : ''}" data-model-option="${item.id}"><strong>${item.label}</strong><span>${modelNote(item)}</span></div>`).join('')}</div>
  </section>`;
}

async function checkKieApiHealth() {
  if (!window.KieClient) {
    kieApiHealth = { checked: true, configured: false, message: 'Kie 客户端未加载' };
    return;
  }
  try {
    const health = await window.KieClient.health();
    kieApiHealth = { checked: true, configured: Boolean(health.configured), message: health.configured ? '接口已就绪' : 'KIE_API_KEY 未配置' };
  } catch (error) {
    kieApiHealth = { checked: true, configured: false, message: error.message || '代理服务不可用' };
  }
  const statusNode = document.querySelector('[data-kie-api-status]');
  if (statusNode && activeCreateMode()?.apiModel) {
    statusNode.outerHTML = renderKieApiStatus(activeCreateMode());
    refreshIcons();
    updateCreateSummary();
  }
}

function pageHeader(title, description, actions = '') {
  return `
    <div class="page-title-row">
      <div><h1>${title}</h1><p>${description}</p></div>
      <div class="page-actions">${actions}</div>
    </div>`;
}

function status(label, className = 'is-pending') {
  return `<span class="status ${className}">${escapeHtml(label)}</span>`;
}

function escapeHtml(value = '') {
  const chars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return String(value).replace(/[&<>"']/g, char => chars[char]);
}

function taskStatusClass(label) {
  return ({ '生成中': 'is-processing', '待选图': 'is-pending', '待交付': 'is-pending', '已归档': 'is-approved', '已完成': 'is-approved', '异常': 'is-rejected' })[label] || 'is-processing';
}

function taskBadge(task) {
  const label = task.paused ? '已暂停' : task.status;
  return status(label, taskStatusClass(task.status));
}

function taskCounts() {
  return taskItems.reduce((counts, task) => {
    counts.全部 += 1;
    counts[task.status] = (counts[task.status] || 0) + 1;
    return counts;
  }, { 全部: 0, 生成中: 0, 待交付: 0, 已完成: 0, 待选图: 0, 已归档: 0, 异常: 0 });
}

function getFilteredTasks() {
  const term = state.taskSearch.trim().toLowerCase();
  return taskItems.filter(task => {
    const matchesStatus = state.taskStatus === '全部' || task.status === state.taskStatus;
    const matchesChannel = state.taskChannel === '全部渠道' || taskChannels(task).includes(state.taskChannel);
    const matchesType = state.taskType === '全部类型' || task.type === state.taskType;
    const matchesOwner = state.taskOwner === '全部负责人' || task.owner === state.taskOwner;
    const haystack = `${task.id} ${task.name} ${task.sku} ${task.batch}`.toLowerCase();
    return matchesStatus && matchesChannel && matchesType && matchesOwner && (!term || haystack.includes(term));
  });
}

function renderTasks() {
  const counts = taskCounts();
  const shown = getFilteredTasks();
  const allShownSelected = shown.length > 0 && shown.every(task => state.selectedTasks.has(task.id));
  const statusTabs = ['全部', '生成中', '待交付', '已完成', '异常'];
  const channels = ['全部渠道', ...new Set(taskItems.flatMap(task => taskChannels(task)))];
  const types = ['全部类型', ...new Set(taskItems.map(task => task.type))];
  const owners = ['全部负责人', ...new Set(taskItems.map(task => task.owner))];

  root.innerHTML = `
    ${pageHeader('任务', '统一查看从源图、AI 生成到渠道交付归档的生产任务', `
      <button class="btn" data-action="refresh-tasks" title="刷新任务列表"><i data-lucide="refresh-cw"></i>刷新</button>
      <button class="btn btn-primary" data-action="open-create"><i data-lucide="plus"></i>新建任务</button>`)}

    <div class="task-controls">
      <div class="segmented task-segments" role="tablist" aria-label="按状态筛选">
        ${statusTabs.map(label => `<button class="segment ${state.taskStatus === label ? 'is-active' : ''}" data-action="task-status" data-filter="${label}">${label} <span>${counts[label]}</span></button>`).join('')}
      </div>
      <label class="task-search"><i data-lucide="search"></i><input id="task-search" type="search" value="${escapeHtml(state.taskSearch)}" placeholder="搜索任务、SKU、批次号" /></label>
      <div class="task-filter-row">
        ${taskSelect('task-channel', channels, state.taskChannel)}
        ${taskSelect('task-type', types, state.taskType)}
        ${taskSelect('task-owner', owners, state.taskOwner)}
      </div>
    </div>

    ${state.selectedTasks.size ? `<div class="bulk-bar"><span><strong>${state.selectedTasks.size}</strong> 个任务已选择</span><div><button class="btn btn-sm" data-action="bulk-pause"><i data-lucide="pause"></i>暂停</button><button class="btn btn-sm" data-action="bulk-retry"><i data-lucide="rotate-ccw"></i>重试异常</button><button class="btn btn-sm btn-quiet" data-action="clear-selection">取消选择</button></div></div>` : ''}

    ${state.taskLoading ? renderTaskSkeleton() : shown.length ? `
      <section class="task-table-panel" aria-label="任务列表">
        <div class="task-table-head">
          <label class="check-control" title="选择当前结果"><input type="checkbox" data-action="select-visible" ${allShownSelected ? 'checked' : ''} /><span></span></label>
          <span>任务 / 商品</span><span>类型与渠道</span><span>进度</span><span>状态</span><span>负责人</span><span>创建时间</span><span></span>
        </div>
        <div class="task-list">${shown.map(renderTaskRow).join('')}</div>
        <footer class="task-table-foot"><span>显示 ${shown.length} / ${taskItems.length} 个任务</span><span>数据更新时间：刚刚</span></footer>
      </section>` : renderTaskEmpty()}
  `;
}

function taskSelect(id, options, selected) {
  return `<select id="${id}" class="filter-select" aria-label="任务筛选">${options.map(option => `<option ${option === selected ? 'selected' : ''}>${escapeHtml(option)}</option>`).join('')}</select>`;
}

function renderTaskRow(task) {
  const checked = state.selectedTasks.has(task.id);
  const progressLabel = task.status === '异常' ? '已中断' : task.paused ? '已暂停' : task.status === '待交付' ? '生成完成' : task.status === '已完成' ? '已归档' : `${task.progress}%`;
  return `<article class="task-row" data-action="open-task" data-id="${escapeHtml(task.id)}" tabindex="0" role="button" aria-label="查看任务 ${escapeHtml(task.name)}">
    <label class="check-control" title="选择任务"><input type="checkbox" data-action="task-select" data-id="${escapeHtml(task.id)}" ${checked ? 'checked' : ''} /><span></span></label>
    <div class="task-primary"><span class="task-thumb"><img src="${escapeHtml(task.image)}" alt="${escapeHtml(task.name)} 商品图" /></span><span><strong>${escapeHtml(task.name)}</strong><small>${escapeHtml(task.sku)} · ${escapeHtml(task.batch)}</small></span></div>
    <div class="task-meta"><strong>${escapeHtml(task.type)}</strong><small>${escapeHtml(task.channel)}</small></div>
    <div class="task-progress"><div><span style="width:${Math.max(0, Math.min(100, Number(task.progress) || 0))}%"></span></div><small>${escapeHtml(progressLabel)} · ${escapeHtml(task.outputs)} 张</small></div>
    <div class="task-status-cell">${taskBadge(task)}</div>
    <div class="task-person"><span class="person-dot">${escapeHtml(task.owner.slice(0, 1))}</span><span>${escapeHtml(task.owner)}</span></div>
    <div class="task-time"><strong>${escapeHtml(task.created)}</strong><small>${escapeHtml(task.updated)}</small></div>
    <button class="row-action" data-action="open-task" data-id="${escapeHtml(task.id)}" title="查看任务详情" aria-label="查看任务详情"><i data-lucide="chevron-right"></i></button>
  </article>`;
}

function renderTaskSkeleton() {
  return `<section class="task-table-panel task-skeleton" aria-label="任务加载中"><div class="task-table-head"><span></span><span>正在同步任务队列...</span></div>${Array.from({ length: 5 }, () => `<div class="skeleton-row"><span></span><span></span><span></span><span></span></div>`).join('')}</section>`;
}

function renderTaskEmpty() {
  const hasFilters = state.taskSearch || state.taskStatus !== '全部' || state.taskChannel !== '全部渠道' || state.taskType !== '全部类型' || state.taskOwner !== '全部负责人';
  return `<div class="empty-panel"><div><span class="empty-icon"><i data-lucide="${hasFilters ? 'list-filter' : 'list-plus'}"></i></span><h2>${hasFilters ? '没有匹配的任务' : '还没有生产任务'}</h2><p>${hasFilters ? '可以清除搜索词或筛选条件后重新查看。' : '创建首个任务后，生成、交付与归档状态会显示在这里。'}</p><button class="btn btn-primary" data-action="${hasFilters ? 'reset-task-filters' : 'open-create'}"><i data-lucide="${hasFilters ? 'rotate-ccw' : 'plus'}"></i>${hasFilters ? '重置筛选' : '新建任务'}</button></div></div>`;
}

function openTaskDrawer(taskId) {
  const task = taskItems.find(item => item.id === taskId);
  if (!task) return;
  const timeline = taskTimeline(task);
  const taskProducts = (task.productIds || []).map(id => productCatalog.find(product => product.id === id)).filter(Boolean);
  const originalVisuals = (task.originalImages || []).slice(0, MAX_ORIGINAL_IMAGES).map((image, index) => `<figure><img src="${image}" alt="上传原图 ${index + 1}" /><figcaption>${escapeHtml(task.originalImageNames?.[index] || `上传原图 ${index + 1}`)} · ${referenceViewLabel(task.originalImageViews?.[index] || inferProductReferenceView(task.originalImageNames?.[index], index))}</figcaption></figure>`).join('');
  const productVisuals = taskProducts.length
    ? taskProducts.map(product => `<figure><img src="${product.image}" alt="${product.name} 白底商品图" /><figcaption>${product.category.replace('儿童', '')} · ${product.name}</figcaption></figure>`).join('')
    : originalVisuals ? '' : `<figure><img src="${task.image}" alt="任务商品源图" /><figcaption>商品源图</figcaption></figure>`;
  modalRoot.innerHTML = `<div class="drawer-backdrop" data-action="close-modal">
    <aside class="task-drawer" role="dialog" aria-modal="true" aria-labelledby="task-drawer-title" data-modal-content>
      <header class="drawer-head"><div><span class="drawer-kicker">${task.batch}</span><h2 id="task-drawer-title">${task.name}</h2><p>${task.sku} · ${channelSummary(task)}</p></div><button class="modal-close" data-action="close-modal" title="关闭详情" aria-label="关闭详情"><i data-lucide="x"></i></button></header>
      <div class="drawer-body">
        <div class="drawer-status-row"><div>${taskBadge(task)}<span>${task.updated}更新</span></div><strong>${task.outputs} 张输出</strong></div>
        <div class="drawer-visuals">${originalVisuals}${productVisuals}<figure><img src="${task.outputImage}" alt="AI 生成结果" /><figcaption>最新 AI 结果</figcaption></figure></div>
        <section class="drawer-section"><div class="drawer-section-title"><h3>生产进度</h3><span>${task.progress}%</span></div><div class="drawer-progress"><span style="width:${task.progress}%"></span></div><p>${task.note}</p></section>
        ${task.error ? `<div class="task-error"><i data-lucide="triangle-alert"></i><div><strong>任务异常</strong><p>${task.error}</p></div></div>` : ''}
        <section class="drawer-section"><div class="drawer-section-title"><h3>任务字段快照</h3><span>已锁定</span></div><dl class="task-detail-grid"><div><dt>上传原图</dt><dd>${task.originalImageCount ? `${task.originalImageCount} 张 · ${(task.originalImageNames || []).join('、')}` : '未上传'}</dd></div><div><dt>关联单品</dt><dd>${taskProducts.length ? `${taskProducts.length} 件 · ${[...new Set(taskProducts.map(product => product.category.replace('儿童', '')))].join('、')}` : '未关联'}</dd></div><div><dt>SKU</dt><dd>${(task.skus || [task.sku]).join('、')}</dd></div><div><dt>图片类型</dt><dd>${task.type}</dd></div><div><dt>生产模板</dt><dd>${task.template}</dd></div><div><dt>投放渠道</dt><dd>${taskChannels(task).join('、')}</dd></div><div><dt>画布规格</dt><dd>${task.ratio} · ${task.dimensions}</dd></div><div><dt>生成模型</dt><dd>${task.model}</dd></div><div><dt>自动工作流</dt><dd>${task.workflow}</dd></div>${taskSellingPoints(task).length ? `<div class="detail-selling-points-snapshot"><dt>自定义卖点文案</dt><dd>${escapeHtml(taskSellingPoints(task).join(' / '))}</dd></div>` : ''}<div><dt>交付策略</dt><dd>生成后创建渠道交付包</dd></div><div><dt>归档策略</dt><dd>${task.archiveRule}</dd></div></dl></section>
        <section class="drawer-section"><div class="drawer-section-title"><h3>任务时间线</h3></div><ol class="task-timeline">${timeline.map(item => `<li class="${item.state}"><span></span><div><strong>${item.title}</strong><small>${item.time}</small></div></li>`).join('')}</ol></section>
      </div>
      <footer class="drawer-foot">${taskDrawerActions(task)}</footer>
    </aside>
  </div>`;
  refreshIcons();
}

function taskTimeline(task) {
  if (Array.isArray(task.events) && task.events.length > 1) return task.events;
  const base = [
    { title: '任务已创建，源图校验通过', time: task.created, state: 'is-done' },
    { title: '模板与渠道规格已装配', time: '自动完成', state: 'is-done' }
  ];
  if (task.status === '生成中') return [...base, { title: task.paused ? 'AI 生成已暂停' : 'AI 正在生成图片', time: task.updated, state: 'is-current' }, { title: '生成渠道交付包', time: '未开始', state: '' }];
  if (task.status === '待交付') return [...base, { title: 'AI 生成完成，渠道交付包已创建', time: task.updated, state: 'is-done' }, { title: '等待交付确认并归档', time: '当前节点', state: 'is-current' }];
  if (task.status === '异常') return [...base, { title: '渠道适配发生异常', time: task.updated, state: 'is-error' }, { title: '等待重试', time: '未开始', state: '' }];
  return [...base, { title: '渠道交付已确认', time: task.updated, state: 'is-done' }, { title: '成品素材已归档', time: task.updated, state: 'is-done' }];
}

function taskDrawerActions(task) {
  if (task.status === '生成中') return `<button class="btn" data-action="pause-task" data-id="${task.id}"><i data-lucide="${task.paused ? 'play' : 'pause'}"></i>${task.paused ? '继续生成' : '暂停任务'}</button><button class="btn" data-action="duplicate-task" data-id="${task.id}"><i data-lucide="copy-plus"></i>复制任务</button><button class="btn btn-primary" data-action="complete-generation" data-id="${task.id}"><i data-lucide="package-check"></i>完成生成并创建交付包</button>`;
  if (task.status === '异常') return `<button class="btn" data-action="duplicate-task" data-id="${task.id}"><i data-lucide="copy-plus"></i>复制任务</button><button class="btn btn-primary" data-action="retry-task" data-id="${task.id}"><i data-lucide="rotate-ccw"></i>重新生成</button>`;
  return `<button class="btn" data-action="duplicate-task" data-id="${task.id}"><i data-lucide="copy-plus"></i>复用配置</button><button class="btn btn-primary" data-action="view-task-assets" data-id="${task.id}"><i data-lucide="archive"></i>查看成品</button>`;
}

function renderDashboard() {
  const counts = taskCounts();
  const pendingDeliveries = assetItems.filter(item => item.deliveryStatus === '待交付');
  const deliveredAssets = assetItems.filter(item => item.deliveryStatus === '已交付' || item.deliveryStatus === '已归档' || item.archiveState === '已归档');
  const continueTask = taskItems.find(task => ['生成中', '异常', '待选图', '待交付'].includes(task.status)) || taskItems[0] || null;
  const continueMode = createModeForTask(continueTask);
  const recentResults = taskItems
    .filter(task => task.status !== '生成中' && task.status !== '异常')
    .flatMap(task => createResultGroups(task).slice(0, 1).map(group => ({ task, group, image: task.outputImage || group.images?.[task.selectedCandidates?.[group.productId] ?? 0] || task.image })))
    .slice(0, 6);
  const needsAttention = taskItems.filter(task => ['生成中', '异常', '待选图', '待交付'].includes(task.status)).slice(0, 5);
  const archivedTasks = counts['已归档'] + counts['已完成'];
  root.innerHTML = `
    ${pageHeader('工作台', '从一个明确的视觉任务开始，生成结果会直接回到工作区。', `<button class="btn btn-primary" data-action="open-create"><i data-lucide="plus"></i>开始新任务</button>`)}

    <section class="workspace-primary-grid" aria-label="快速开始">
      <article class="workspace-continue-card ${continueTask ? '' : 'is-empty'}">
        ${continueTask ? `<div class="workspace-continue-visual"><img src="${continueTask.outputImage || continueTask.image}" alt="${escapeHtml(continueTask.name)}最近结果" /></div>
          <div class="workspace-continue-copy"><div class="workspace-section-label"><i data-lucide="history"></i><span>继续最近任务</span></div><div>${taskBadge(continueTask)}<span class="workspace-batch">${escapeHtml(continueTask.batch)}</span></div><h2>${escapeHtml(continueTask.name)}</h2><p>${escapeHtml(continueTask.note || '任务配置与生成结果已保存。')}</p><div class="workspace-progress"><div><span style="width:${Math.max(4, Math.min(100, continueTask.progress || 0))}%"></span></div><small>${continueTask.status === '生成中' ? `生成进度 ${continueTask.progress}%` : continueTask.status === '异常' ? '需要处理异常' : '候选图和渠道包已就绪'}</small></div><div class="workspace-card-actions"><button class="btn btn-primary" data-action="resume-create-task" data-id="${continueTask.id}"><i data-lucide="${continueTask.status === '生成中' ? 'sparkles' : 'images'}"></i>${continueTask.status === '生成中' ? '查看生成进度' : '查看生成结果'}</button><button class="btn" data-action="open-task" data-id="${continueTask.id}">任务详情</button></div></div>` : `<div class="workspace-empty-start"><span><i data-lucide="wand-sparkles"></i></span><h2>创建第一组商品图</h2><p>选择一种生成类型，完成商品和模板配置后即可在当前页面查看结果。</p><button class="btn btn-primary" data-action="open-create"><i data-lucide="plus"></i>开始新任务</button></div>`}
      </article>

      <section class="panel workspace-quick-panel">
        <div class="panel-head"><div class="panel-title"><h2>想生成什么</h2><span>选择后只显示相关配置</span></div></div>
        <div class="workspace-mode-list">${createModes.map(mode => `<button data-action="choose-create-mode" data-mode="${mode.id}"><span class="workspace-mode-icon"><i data-lucide="${mode.icon}"></i></span><span><strong>${mode.title}</strong><small>${mode.description}</small></span><img src="${mode.result}" alt="${escapeHtml(mode.title)}效果示例" /><i data-lucide="chevron-right"></i></button>`).join('')}</div>
      </section>
    </section>

    <section class="panel workspace-results-panel">
      <div class="panel-head"><div class="panel-title"><h2>最近生成</h2><span>候选图与成品结果</span></div><button class="link-button" data-action="go-assets">查看全部资产<i data-lucide="arrow-right"></i></button></div>
      ${recentResults.length ? `<div class="workspace-result-grid">${recentResults.map(({ task, group, image }, index) => {
        const product = productCatalog.find(item => item.id === group.productId);
        return `<button data-action="resume-create-task" data-id="${task.id}" aria-label="查看 ${escapeHtml(task.name)} 生成结果"><div><img src="${image}" alt="${escapeHtml(task.name)}候选图" /><span>${escapeHtml(task.type)}</span></div><strong>${escapeHtml(product?.name || task.name)}</strong><small>${escapeHtml(group.sku || task.sku)} · ${escapeHtml(task.updated || task.created)}</small></button>`;
      }).join('')}</div>` : `<div class="workspace-results-empty"><i data-lucide="images"></i><strong>还没有生成结果</strong><span>完成首个任务后，候选图会显示在这里。</span></div>`}
    </section>

    <section class="workspace-secondary-grid">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><h2>需要我处理</h2><span>${needsAttention.length} 个进行中事项</span></div><button class="link-button" data-action="show-all-tasks">任务列表<i data-lucide="arrow-right"></i></button></div>
        <div class="workspace-action-list">${needsAttention.length ? needsAttention.map(task => `<button data-action="open-task" data-id="${task.id}"><span class="thumb"><img src="${task.outputImage || task.image}" alt="${escapeHtml(task.name)}" /></span><span><strong>${escapeHtml(task.name)}</strong><small>${task.status === '生成中' ? `正在生成 ${task.progress}%` : task.status === '异常' ? escapeHtml(task.error || '等待重新生成') : '等待选图或交付确认'}</small></span>${taskBadge(task)}</button>`).join('') : `<div class="compact-empty"><i data-lucide="circle-check-big"></i><span>当前没有需要处理的事项</span></div>`}</div>
      </section>
      <section class="panel workspace-overview-panel">
        <div class="panel-head"><div class="panel-title"><h2>生产概览</h2><span>今天的任务状态</span></div></div>
        <div class="workspace-overview-list">
          <button data-action="show-all-tasks"><span><i data-lucide="sparkles"></i>生成中</span><strong>${String(counts['生成中']).padStart(2, '0')}</strong><small>查看实时队列</small></button>
          <button data-action="go-assets"><span><i data-lucide="send"></i>待交付</span><strong>${String(pendingDeliveries.length).padStart(2, '0')}</strong><small>确认渠道包</small></button>
          <button data-action="go-assets"><span><i data-lucide="archive"></i>已归档</span><strong>${String(archivedTasks).padStart(2, '0')}</strong><small>${deliveredAssets.length} 个成品资产</small></button>
        </div>
      </section>
    </section>`;
}

function metric(label, value, icon, foot) {
  return `<article class="metric-card"><div class="metric-top"><span>${label}</span><span class="metric-icon"><i data-lucide="${icon}"></i></span></div><div><div class="metric-value">${value}</div><div class="metric-foot">${foot}</div></div></article>`;
}

function reviewRow(item, channel, priority, due) {
  return `<button class="review-row" data-action="open-review-item" data-id="${item.id}" aria-label="审核 ${item.name}">
    <span class="thumb"><img src="${item.image}" alt="${item.name} 商品图" /></span>
    <span class="review-name"><strong>${item.name}</strong><span>${item.sku} · ${item.type}</span></span>
    <span class="review-cell"><strong>${channel}</strong><span>${priority}</span></span>
    <span class="review-cell"><strong>今日 ${due}</strong><span>截止时间</span></span>
    ${status('待审核')}
  </button>`;
}

function quickItem(index, title, note, action) {
  return `<button class="side-item" data-action="${action}"><span class="side-index">${index}</span><span class="side-copy"><strong>${title}</strong><span>${note}</span></span><span class="side-arrow"><i data-lucide="chevron-right"></i></span></button>`;
}

function activity(icon, title, note, time) {
  return `<div class="activity-item"><span class="activity-icon"><i data-lucide="${icon}"></i></span><div class="activity-copy"><strong>${title}</strong><p>${note}</p></div><span class="activity-time">${time}</span></div>`;
}

function renderRecentActivities() {
  const events = productionStore ? productionStore.events().slice(0, 4) : [];
  if (!events.length) return [
    activity('package-check', '渠道交付包已生成', '系统 · 儿童三防羽绒服', '5 分钟'),
    activity('layers-3', '模板更新为 v1.4', '周屿 · 标准白底图 02', '22 分钟'),
    activity('archive', '素材包已归档', '系统 · 天猫上新批次', '41 分钟'),
    activity('wand-sparkles', '新任务进入生成队列', '许言 · 雪地场景主图', '1 小时')
  ].join('');
  const iconMap = { 任务: 'wand-sparkles', 资产: 'archive', 后台: 'settings-2' };
  return events.map(event => activity(iconMap[event.module] || 'activity', event.action, `${event.actor} · ${event.target}`, formatEventTime(event.at))).join('');
}

function formatEventTime(value) {
  const delta = Date.now() - new Date(value).getTime();
  if (!Number.isFinite(delta) || delta < 60000) return '刚刚';
  if (delta < 3600000) return `${Math.floor(delta / 60000)} 分钟`;
  if (delta < 86400000) return `${Math.floor(delta / 3600000)} 小时`;
  return `${Math.floor(delta / 86400000)} 天`;
}

function renderCreateModeComparison(mode, compact = false) {
  return `<div class="create-mode-visuals mode-${mode.id} ${compact ? 'is-compact' : ''}" aria-label="${escapeHtml(mode.title)}原图与效果对比">
    <figure><button type="button" class="create-mode-image" data-action="preview-create-mode" data-mode="${mode.id}" aria-label="完整查看${escapeHtml(mode.title)}示例"><img src="${images.demoSource}" alt="青柠绿儿童羽绒服示例原图" loading="eager" decoding="async" /></button><figcaption>示例原图</figcaption></figure>
    <span class="create-mode-arrow"><i data-lucide="arrow-right"></i></span>
    <figure><button type="button" class="create-mode-image" data-action="preview-create-mode" data-mode="${mode.id}" aria-label="完整查看${escapeHtml(mode.title)}生成效果"><img src="${mode.result}" alt="${escapeHtml(mode.title)}示例效果" loading="eager" decoding="async" /></button><figcaption>示例效果</figcaption></figure>
  </div>`;
}

function renderDetailReferenceCard(role, title, authority, help, icon, task = activeCreateTask()) {
  const reference = detailReferenceValue(role, task);
  const inputId = `task-detail-${role}-image`;
  return `<article class="detail-reference-card ${reference.image ? 'is-ready' : ''}" data-detail-reference-field="${role}">
    <input id="${inputId}" class="original-upload-input" type="file" accept="image/jpeg,image/png,image/webp" data-detail-reference-upload="${role}" />
    <header><span><i data-lucide="${icon}"></i></span><div><em>${authority}</em><strong>${title}</strong></div>${reference.image ? '<b><i data-lucide="circle-check"></i>已就绪</b>' : '<b>必填</b>'}</header>
    ${reference.image
      ? `<div class="detail-reference-preview"><img src="${reference.image}" alt="${escapeHtml(title)}预览" /><span><strong>${escapeHtml(reference.name || title)}</strong><small>${escapeHtml(help)}</small></span><div><label for="${inputId}">替换</label><button type="button" data-action="clear-detail-reference" data-role="${role}">清除</button></div></div>`
      : `<label class="detail-reference-empty" for="${inputId}"><i data-lucide="image-up"></i><span><strong>上传${title}</strong><small>${escapeHtml(help)}</small></span><i data-lucide="chevron-right"></i></label>`}
  </article>`;
}

function renderDetailWorkflowInputs(task = activeCreateTask()) {
  const focus = selectedDetailFocus(task, false);
  return `<section id="detail-workflow-inputs" class="primary-asset-section full detail-workflow-section" aria-labelledby="detail-workflow-title">
    <div class="primary-asset-head"><span class="primary-asset-icon"><i data-lucide="workflow"></i></span><div><h3 id="detail-workflow-title">口袋内衬特写工作流</h3><p>依次提供三张参考图。每张图只负责一种信息，系统不会把模板衣服的口袋形状套到当前衣服上。</p></div></div>
    <div class="detail-reference-grid">
      ${renderDetailReferenceCard('garment', '服装模特图', '结构与人物最高依据', '识别当前衣服真实口袋、开口方向、门襟、绗线、辅料及模特手部。', 'person-standing', task)}
      ${renderDetailReferenceCard('material', '口袋内衬材质图', '内衬纹理与颜色唯一依据', '精确复刻细密纹理、织纹方向、薄度、短绒和综合色调；不得改变羽绒服外层。', 'swatch-book', task)}
      ${renderDetailReferenceCard('template', '拉出内衬动作模板', '动作与右侧留白依据', '手从真实口袋拉出内衬，主体靠左，右侧保留干净连续留白；不复制模板口袋形状。', 'layout-template', task)}
    </div>
    <div class="detail-workflow-controls">
      <div class="form-field"><label for="task-detail-focus">细节部位</label><select id="task-detail-focus">${DETAIL_FOCUS_OPTIONS.map(item => `<option value="${item.id}" ${item.id === focus.id ? 'selected' : ''}>${item.label}</option>`).join('')}</select><small class="field-help">默认按模板完成“拉出内衬 + 主体靠左 + 右侧留白”，口袋形状仍以当前衣服为准。</small></div>
      <div class="detail-structure-lock"><i data-lucide="shield-check"></i><span><strong>口袋结构保护已锁定</strong><small>口袋形状、开口方向、位置、袋唇或袋盖、拉链和缝线全部来自服装模特图；模板只控制画面表现。</small></span></div>
    </div>
  </section>`;
}

function openCreateModePreview(modeId) {
  const mode = createModes.find(item => item.id === modeId);
  if (!mode) return;
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal create-preview-modal" role="dialog" aria-modal="true" aria-labelledby="create-preview-title" data-modal-content>
    <div class="modal-head"><div><h2 id="create-preview-title">${mode.title}效果示例</h2><p>完整查看示例原图与生成结果，创建任务时会替换为所选单品源图。</p></div><button class="modal-close" title="关闭" data-action="close-modal"><i data-lucide="x"></i></button></div>
    <div class="modal-body"><div class="create-preview-grid">
      <figure><div><img src="${images.demoSource}" alt="青柠绿儿童羽绒服示例原图" /></div><figcaption><strong>示例原图</strong><span>用于展示输入商品的颜色、版型与结构</span></figcaption></figure>
      <span class="create-preview-arrow"><i data-lucide="arrow-right"></i></span>
      <figure><div><img src="${mode.result}" alt="${escapeHtml(mode.title)}完整生成效果" /></div><figcaption><strong>示例效果</strong><span>${mode.outcome}</span></figcaption></figure>
    </div></div>
  </section></div>`;
  refreshIcons();
}

function openResultImagePreview(taskId, productId, candidateIndex = 0, kind = 'result') {
  const task = taskItems.find(item => item.id === taskId);
  if (!task) return;
  const normalizedProductId = productId || 'uploaded-source';
  const group = createResultGroups(task).find(item => (item.productId || 'uploaded-source') === normalizedProductId) || createResultGroups(task)[0];
  const resultImages = group?.images?.length ? group.images : [task.outputImage || task.image];
  const sourceImage = createResultSourceImage(task, normalizedProductId);
  const previewImages = kind === 'source' ? [sourceImage] : resultImages;
  const index = Math.max(0, Math.min(Number(candidateIndex || 0), previewImages.length - 1));
  const image = previewImages[index];
  if (!image) return showToast('当前图片暂不可预览', 'image-off');
  const labels = kind === 'source' ? ['商品原图'] : previewImages.map((_, itemIndex) => group?.viewLabels?.[itemIndex] || `候选 ${itemIndex + 1}`);
  const label = labels[index];
  modalRoot.innerHTML = `<div class="modal-backdrop result-preview-backdrop" data-action="close-modal"><section class="modal result-preview-modal" role="dialog" aria-modal="true" aria-labelledby="result-preview-title" data-modal-content data-result-preview data-task-id="${task.id}" data-product-id="${escapeHtml(normalizedProductId)}" data-preview-kind="${kind}" data-preview-index="${index}">
    <header class="result-preview-head"><div><span>${escapeHtml(task.batch)}</span><h2 id="result-preview-title">${escapeHtml(label)}</h2><p>${kind === 'source' ? '商品原始参考图' : `${index + 1} / ${previewImages.length} · 点击缩略图或使用方向键切换`}</p></div><div><a class="btn btn-quiet" href="${escapeHtml(image)}" target="_blank" rel="noopener noreferrer"><i data-lucide="external-link"></i>原图尺寸</a><button class="modal-close" title="关闭预览" data-action="close-modal"><i data-lucide="x"></i></button></div></header>
    <div class="result-preview-stage ${previewImages.length > 1 ? '' : 'is-single'}">
      ${previewImages.length > 1 ? `<button type="button" class="result-preview-nav is-previous" data-action="preview-result-previous" aria-label="查看上一张"><i data-lucide="chevron-left"></i></button>` : ''}
      <figure><img src="${escapeHtml(image)}" alt="${escapeHtml(label)}大图预览" /><figcaption><strong>${escapeHtml(label)}</strong><span>${kind === 'source' ? '原始参考图' : `完整画布 · ${task.ratio || '原比例'}`}</span></figcaption></figure>
      ${previewImages.length > 1 ? `<button type="button" class="result-preview-nav is-next" data-action="preview-result-next" aria-label="查看下一张"><i data-lucide="chevron-right"></i></button>` : ''}
    </div>
    ${previewImages.length > 1 ? `<div class="result-preview-thumbnails" role="list" aria-label="生成结果切换">${previewImages.map((item, itemIndex) => `<button type="button" class="${itemIndex === index ? 'is-active' : ''}" data-action="preview-result-image" data-task-id="${task.id}" data-product-id="${escapeHtml(normalizedProductId)}" data-kind="result" data-index="${itemIndex}" role="listitem"><img src="${escapeHtml(item)}" alt="${escapeHtml(labels[itemIndex])}" /><span>${escapeHtml(labels[itemIndex])}</span></button>`).join('')}</div>` : ''}
  </section></div>`;
  refreshIcons();
  requestAnimationFrame(() => modalRoot.querySelector('.result-preview-modal .modal-close')?.focus());
}

function createModeAssetStatus(mode, templateName) {
  const sceneSource = mode?.id === 'scene' ? selectedSceneTryonSource(activeCreateTask(), false) : null;
  const requirements = {
    tryon: [
      { kind: 'model', stateKey: 'createDigitalModelId' },
      { kind: 'pose', stateKey: 'createPoseId' }
    ],
    scene: sceneSource
      ? [{ kind: 'scene', stateKey: 'createSceneId' }]
      : [
          { kind: 'model', stateKey: 'createDigitalModelId' },
          { kind: 'pose', stateKey: 'createPoseId' },
          { kind: 'scene', stateKey: 'createSceneId' }
        ]
  }[mode?.id] || [];
  const selections = requirements.map(requirement => {
    const options = requirement.kind === 'scene' && mode?.id === 'scene'
      ? sceneItems.filter(item => item.status === '已启用')
      : templateAssetItems(requirement.kind, templateName);
    const selected = requirement.kind === 'scene' && mode?.id === 'scene'
      ? selectedSceneBackground(activeCreateTask(), false)
      : selectedShootingAsset(options, state[requirement.stateKey]);
    const isWesternModel = requirement.kind !== 'model' || selected?.style?.includes('欧美');
    return { ...requirement, options, selected, ready: Boolean(options.length && selected && isWesternModel) };
  });
  return {
    required: requirements.length > 0,
    ready: selections.every(item => item.ready),
    label: mode?.id === 'tryon' ? '欧美童模与姿势' : mode?.id === 'scene' ? (sceneSource ? '上身图结果与背景预设' : '欧美童模、姿势与背景预设') : '品牌规则',
    summary: [sceneSource?.name, ...selections.map(item => item.selected?.name)].filter(Boolean).join(' / ') || (requirements.length ? '缺少绑定资产' : '无需额外资产')
  };
}

function renderCreateModeHub() {
  root.innerHTML = `
    ${pageHeader('选择生成类型', '按明确的电商视觉目标创建任务，每类功能只保留相关参数和模板。', `<button class="btn btn-quiet" data-action="go-dashboard"><i data-lucide="arrow-left"></i>返回工作台</button>`)}
    <section class="create-mode-intro">
      <div><span class="create-mode-intro-icon"><i data-lucide="route"></i></span><div><strong>先选要完成的视觉任务</strong><p>原图、模板、渠道与成品仍进入同一套生产和归档流程。</p></div></div>
      <span>桌面端生产工作台</span>
    </section>
    <div class="create-mode-grid">
      ${createModes.map(mode => `<article class="create-mode-card">
        <header><span class="create-mode-icon"><i data-lucide="${mode.icon}"></i></span></header>
        ${renderCreateModeComparison(mode)}
        <div class="create-mode-copy"><h2>${mode.title}</h2><p>${mode.description}</p><small>${mode.outcome}</small></div>
        <button class="btn create-mode-action" data-action="choose-create-mode" data-mode="${mode.id}"><span>创建${mode.title}</span><i data-lucide="arrow-up-right"></i></button>
      </article>`).join('')}
    </div>`;
}

function createModeForTask(task) {
  const modeByType = { '白底图': 'white', '模特图': 'tryon', '场景图': 'scene', '主图': 'scene', '详情图': 'detail', '产品细节图': 'product-detail-image', '产品详情页': 'product-detail' };
  return createModes.find(mode => mode.id === modeByType[task?.type]) || createModes.find(mode => mode.id === state.createMode) || null;
}

function activeCreateTask() {
  return taskItems.find(task => task.id === state.activeCreateTaskId) || null;
}

function createResultGroups(task) {
  if (!task) return [];
  const groups = Array.isArray(task.generatedOutputsByProduct) ? task.generatedOutputsByProduct : [];
  if (groups.length) return groups;
  const minimumCandidates = task.integration === 'kie' ? 1 : 3;
  const candidateCount = Math.max(minimumCandidates, task.candidatesPerProduct || minimumCandidates);
  return [{ productId: task.productId || 'uploaded-source', sku: task.sku, candidateCount, images: Array.from({ length: candidateCount }, () => task.outputImage || task.image) }];
}

function createResultSourceImage(task, productId) {
  const product = productCatalog.find(item => item.id === productId);
  if (task?.type === '详情图' && task.detailGarmentImage) return task.detailGarmentImage;
  return task?.originalImages?.[0] || product?.image || task?.image || images.demoSource;
}

function taskSellingPoints(task) {
  return Array.isArray(task?.sellingPoints) ? task.sellingPoints.filter(Boolean) : [];
}

function renderDetailSellingPoints(task) {
  const points = taskSellingPoints(task);
  if (!points.length) return '';
  return `<div class="detail-selling-points-preview"><span><i data-lucide="type"></i>本次卖点文案</span><div>${points.map(point => `<b>${escapeHtml(point)}</b>`).join('')}</div></div>`;
}

function renderVisualStandardChecklist(task) {
  if (!task || !['白底图', '模特图', '详情图', '产品细节图', '产品详情页'].includes(task.type)) return '';
  const volumeLabel = GARMENT_VOLUME_OPTIONS.find(item => item.id === task.garmentVolume)?.label.replace('（推荐）', '') || '按原图还原';
  const lightingLabel = TRYON_LIGHTING_OPTIONS.find(item => item.id === task.tryonLighting)?.label.replace('（推荐）', '') || '中性自然日光';
  const checks = task.type === '产品细节图'
    ? ['参考文件中的展示项', '质感清晰、光感有层次', '羽绒蓬松且整体有型', '保留细微自然褶皱', '无人物、手或人体元素', '每张只对应一个展示主题']
    : task.type === '产品详情页'
    ? ['模块顺序符合调研基线', '商品结构与颜色不串款', '模特、穿搭与背景一致', '参数尺码逐字来自资料', '无虚构科技、认证或颜色', '每张仅对应一个详情模块']
    : task.type === '详情图'
    ? ['衣服与人物来自模特图', '口袋形状与位置真实', '面料颜色和纹理来自材质图', '只复用模板构图与动作', '材质不越过结构边界', '单张成图、无文字水印']
    : task.type === '白底图'
    ? ['#FFFFFF 纯白零阴影', '商品完整且安全留白', '褶皱仅在真实结构受力处', `${volumeLabel}且不改版型`, '结构、颜色与材质一致', '单图单视角、无人物人台']
    : [
        '同一模特脸部与发型',
        '同一整套穿搭与鞋履',
        task.tryonShotSet === 'closed' ? '拉链牙全段咬合、拉头位于领口且不露内搭' : '拉链状态符合所选套组',
        '褶皱仅在真实穿着受力处',
        `${volumeLabel}且不改版型`,
        `整套保持${lightingLabel}`
      ];
  return `<div class="visual-standard-checklist"><span><i data-lucide="clipboard-check"></i><strong>视觉规范验收</strong><small>生成结果需逐张人工确认，不以虚拟一致性分数代替验收。</small></span><div>${checks.map(check => `<i><em></em>${check}</i>`).join('')}</div></div>`;
}

function whiteRepairInstruction(task) {
  const selected = new Set(Array.isArray(task?.whiteRepairIssueIds) ? task.whiteRepairIssueIds : []);
  const issuePrompt = WHITE_REPAIR_ISSUES.filter(item => selected.has(item.id)).map(item => item.prompt).join(' ');
  const custom = String(task?.whiteRepairInstruction || '').trim();
  return [issuePrompt, custom].filter(Boolean).join(' ');
}

function repairComparisonKey(productId, candidateIndex) {
  return `${encodeURIComponent(productId || 'uploaded-source')}::${Number(candidateIndex) || 0}`;
}

function repairComparisonFor(task, productId, candidateIndex, candidateImage = '') {
  const comparison = task?.repairComparisons?.[repairComparisonKey(productId, candidateIndex)];
  if (!comparison?.beforeImage || !comparison?.afterImage) return null;
  if (candidateImage && comparison.afterImage !== candidateImage) return null;
  return comparison;
}

function resultDownloadFileName(task, sku, label, phase) {
  const extension = String(task?.format || 'PNG').toLowerCase().replace('jpeg', 'jpg');
  return `${task?.batch || 'KIE'}-${sku || task?.sku || 'product'}-${label || 'result'}-${phase}.${extension}`.replace(/[\\/:*?"<>|]+/g, '-');
}

function renderRepairComparison(task, comparison, productId, candidateIndex, sku, candidateLabel) {
  const beforeFileName = resultDownloadFileName(task, sku, candidateLabel, 'repair-before');
  const afterFileName = resultDownloadFileName(task, sku, candidateLabel, 'repair-after');
  const requireNativeFourK = task.resolution === '4K' ? 'true' : 'false';
  return `<figure class="is-result is-repair-comparison" data-repair-comparison>
    <div class="repair-comparison-stage">
      <img class="repair-comparison-before" src="${comparison.beforeImage}" alt="${escapeHtml(candidateLabel)}修复前" />
      <div class="repair-comparison-after" data-repair-compare-after style="clip-path:inset(0 50% 0 0)"><img src="${comparison.afterImage}" alt="${escapeHtml(candidateLabel)}修复后" data-generated-result /></div>
      <span class="repair-comparison-label is-before">修复前</span><span class="repair-comparison-label is-after">修复后</span>
      <span class="repair-comparison-divider" data-repair-compare-divider style="left:50%"><i data-lucide="grip-vertical"></i></span>
      <input class="repair-comparison-slider" type="range" min="0" max="100" value="50" aria-label="滑动对比修复前后效果" data-repair-compare-slider />
    </div>
    <figcaption><span>${escapeHtml(candidateLabel)} · 修复前后对比</span><small><b data-actual-result-size>${escapeHtml(task.dimensions || '读取实际尺寸')}</b> · 左右滑动查看</small></figcaption>
    <div class="repair-comparison-actions">
      <button type="button" class="repair-download-button is-before" data-action="download-result-image" data-url="${encodeURIComponent(comparison.beforeImage)}" data-filename="${escapeHtml(beforeFileName)}" data-require-native-four-k="${requireNativeFourK}"><span class="repair-download-icon"><i data-lucide="download"></i></span><span class="repair-download-copy"><strong>修复前</strong><small>下载原始版本</small></span></button>
      <button type="button" class="repair-download-button is-after" data-action="download-result-image" data-url="${encodeURIComponent(comparison.afterImage)}" data-filename="${escapeHtml(afterFileName)}" data-require-native-four-k="${requireNativeFourK}"><span class="repair-download-icon"><i data-lucide="download"></i></span><span class="repair-download-copy"><strong>修复后</strong><small>下载当前版本</small></span></button>
    </div>
  </figure>`;
}

function renderWhiteRepairPanel(task, productId, candidateIndex) {
  if (!task || task.type !== '白底图' || task.status === '生成中') return '';
  const selected = new Set(Array.isArray(task.whiteRepairIssueIds) ? task.whiteRepairIssueIds : []);
  if (!task.whiteRepairDraftOpen) {
    return `<section class="white-repair-panel is-collapsed"><div><span><i data-lucide="wand-sparkles"></i></span><div><strong>结果有偏差时，按问题再次修复</strong><small>修复会同时带回当前结果、原始主图和局部参考。主图继续锁定版型与颜色。</small></div></div><button type="button" class="btn btn-primary" data-action="open-white-repair" data-task-id="${task.id}" data-product-id="${escapeHtml(productId)}" data-index="${candidateIndex}"><i data-lucide="scan-search"></i>再次修复</button></section>`;
  }
  return `<section class="white-repair-panel" id="white-repair-panel"><header><div><span><i data-lucide="scan-search"></i></span><div><strong>告诉模型哪里需要修复</strong><small>先选问题或补充一句具体要求。此处只更新修复草稿，点击“开始修复”后才提交。</small></div></div><button type="button" class="white-repair-close" data-action="close-white-repair" data-task-id="${task.id}" aria-label="关闭修复设置"><i data-lucide="x"></i></button></header><div class="white-repair-issues">${WHITE_REPAIR_ISSUES.map(item => `<button type="button" class="${selected.has(item.id) ? 'is-selected' : ''}" data-action="toggle-white-repair-issue" data-task-id="${task.id}" data-issue-id="${item.id}" aria-pressed="${selected.has(item.id)}">${item.label}<i data-lucide="check"></i></button>`).join('')}</div><label class="white-repair-input"><span>补充修复要求 <small>可选</small></span><textarea id="white-repair-instruction" maxlength="1000" data-task-id="${task.id}" placeholder="例如：原版左右各四条绗线，帽子扣合，左侧口袋开口位置按主图恢复。">${escapeHtml(task.whiteRepairInstruction || '')}</textarea><small>不需要重复描述白底、光影或质感。系统会继续执行固定母版。</small></label><footer><div><i data-lucide="lock-keyhole"></i><span><strong>不可改项</strong><small>主图版型、颜色、Logo、口袋、拉链、绗线总结构</small></span></div><button type="button" class="btn btn-primary" data-action="submit-white-repair" data-task-id="${task.id}" data-product-id="${escapeHtml(productId)}" data-index="${candidateIndex}"><i data-lucide="sparkles"></i>开始修复</button></footer></section>`;
}

function renderCreateResultWorkspace(task, mode) {
  if (!task) {
    return `<section id="create-result-workspace" class="create-result-workspace is-empty" aria-live="polite">
      <header class="create-result-head"><div><span class="create-result-kicker">生成结果</span><h2>配置一次，结果就在这里出现</h2><p>完成商品、模板和必选拍摄资产后开始生成，不会跳转到任务列表。</p></div>${status('等待配置')}</header>
      <div class="create-result-empty-visual">
        <figure><img src="${mode.result}" alt="${escapeHtml(mode.title)}效果示例" /><figcaption>生成完成后，可在这里直接比较原图和${mode.id === 'white' ? '所选商品标准视图套组' : mode.apiModel ? '实时生成结果' : '3张候选图'}</figcaption></figure>
      </div>
      <ol class="create-result-guide" aria-label="生成流程">
        <li><span>1</span><div><strong>完成配置</strong><small>选择商品和必要资产</small></div></li>
        <li><span>2</span><div><strong>原位生成</strong><small>查看实时进度和状态</small></div></li>
        <li><span>3</span><div><strong>选择成品</strong><small>直接进入渠道交付</small></div></li>
      </ol>
    </section>`;
  }

  const retainedGroups = createResultGroups(task);
  const isSingleRegenerating = task.status === '生成中'
    && Boolean(task.singleRegeneration)
    && retainedGroups.some(group => group.images?.length);
  const pendingTryonShotSet = task.type === '模特图' && state.tryonShotSetDraftTaskId === task.id
    ? selectedTryonShotSet(task, false)
    : null;
  const freePoseDraftChanged = pendingTryonShotSet?.id === 'free' && (
    Number(task.tryonFreePoseCount || 0) !== pendingTryonShotSet.shots.length
    || JSON.stringify(task.tryonFreePoseIds || []) !== JSON.stringify(selectedTryonFreePoseIds(task, false))
    || (task.tryonZipper || 'preserve') !== pendingTryonShotSet.zipper
  );
  const draftTryonShotSet = pendingTryonShotSet
    && (pendingTryonShotSet.id !== (task.tryonShotSet || 'closed') || freePoseDraftChanged)
      ? pendingTryonShotSet
      : null;
  const draftTryonNotice = draftTryonShotSet
    ? `<div class="tryon-shot-set-draft-banner"><i data-lucide="settings-2"></i><span><strong>已调整${escapeHtml(draftTryonShotSet.label)}，尚未提交生成</strong><small>当前右侧仍显示上一次生成的旧图。只有点击“按新配置重新生成整套”后，才会从新的首张定妆图开始生成。</small></span><button class="btn btn-primary btn-sm" data-action="retry-task" data-id="${task.id}"><i data-lucide="rotate-ccw"></i>按新配置重新生成整套</button></div>`
    : '';

  if (task.status === '生成中' && !isSingleRegenerating) {
    const completed = Math.max(0, Number(String(task.outputs || '0').split('/')[0].trim()) || 0);
    const minimumCandidates = task.integration === 'kie' ? 1 : 3;
    const total = Math.max(minimumCandidates, Number(task.candidateCount || minimumCandidates));
    const progressLabels = task.type === '白底图' && task.integration === 'kie'
      ? whiteViewSet(task.whiteViewSet).views.map(view => view.label)
      : [];
    return `<section id="create-result-workspace" class="create-result-workspace is-generating" aria-live="polite">
      <header class="create-result-head"><div><span class="create-result-kicker">${escapeHtml(task.batch)}</span><h2>${task.paused ? '任务已暂停' : '正在生成候选图'}</h2><p>${task.paused ? '继续任务后，将从当前阶段恢复生成。' : `正在处理 ${Math.max(1, task.productIds?.length || 1)} 件单品，结果会自动出现在当前页面。`}</p></div>${taskBadge(task)}</header>
      <div class="create-live-progress"><div><span style="width:${Math.max(8, Math.min(100, task.progress))}%"></span></div><p><strong>${task.progress}%</strong><span>已返回 ${completed} / ${total} 张候选</span></p></div>
      ${renderDetailSellingPoints(task)}
      <div class="create-result-skeletons">${Array.from({ length: Math.min(3, total) }, (_, index) => `<div class="create-result-skeleton ${index < completed ? 'is-ready' : ''}"><span></span><small>${index < completed ? `${progressLabels[index] || `候选 ${index + 1}`}已返回` : `${progressLabels[index] || `候选 ${index + 1}`}生成中`}</small></div>`).join('')}</div>
      <div class="create-generation-note"><i data-lucide="sparkles"></i><span><strong>${task.events?.find(event => event.state === 'is-current')?.title || 'AI 正在生成候选图'}</strong><small>可以留在当前页面，任务完成后会自动刷新结果。</small></span></div>
    </section>`;
  }

  if (task.status === '异常') {
    const canRevalidateExistingResults = task.integration === 'kie'
      && task.externalTasks?.length
      && task.externalTasks.every(remote => remote.taskId);
    return `<section id="create-result-workspace" class="create-result-workspace is-error" aria-live="polite">
      <header class="create-result-head"><div><span class="create-result-kicker">${escapeHtml(task.batch)}</span><h2>本次生成未完成</h2><p>${escapeHtml(task.error || '生成服务返回异常，请检查配置后重试。')}</p></div>${taskBadge(task)}</header>
      ${draftTryonNotice}
      <div class="create-result-error"><i data-lucide="triangle-alert"></i><div><strong>${escapeHtml(task.error || '候选图暂未生成')}</strong><p>源图和任务配置已保留。请根据上方接口原因处理后重新生成；再次失败时可直接查看服务端日志定位。</p></div></div>
      <div class="create-result-actions"><button class="btn" data-action="open-task" data-id="${task.id}"><i data-lucide="list-tree"></i>查看任务详情</button>${canRevalidateExistingResults ? `<button class="btn btn-primary" data-action="revalidate-kie-results" data-id="${task.id}"><i data-lucide="scan-search"></i>重新校验现有结果</button>` : ''}<button class="btn ${canRevalidateExistingResults ? '' : 'btn-primary'}" data-action="retry-task" data-id="${task.id}"><i data-lucide="rotate-ccw"></i>重新生成</button></div>
    </section>`;
  }

  const groups = retainedGroups;
  const activeGroup = groups.find(group => group.productId === state.createResultProductId) || groups[0];
  const candidates = activeGroup?.images?.length ? activeGroup.images : [task.outputImage || task.image];
  const candidateIndex = Math.min(state.createResultCandidateIndex, candidates.length - 1);
  const candidateImage = candidates[candidateIndex] || task.outputImage || task.image;
  const product = productCatalog.find(item => item.id === activeGroup?.productId);
  const selectedIndex = task.selectedCandidates?.[activeGroup?.productId || 'uploaded-source'];
  const hasSelected = Number.isInteger(selectedIndex);
  const isWhiteSet = task.type === '白底图' && task.integration === 'kie';
  const candidateLabel = activeGroup?.viewLabels?.[candidateIndex] || `候选 ${candidateIndex + 1}`;
  const sourceImage = createResultSourceImage(task, activeGroup?.productId);
  const activeProductId = activeGroup?.productId || 'uploaded-source';
  const repairComparison = repairComparisonFor(task, activeProductId, candidateIndex, candidateImage);
  return `<section id="create-result-workspace" class="create-result-workspace is-complete ${isSingleRegenerating ? 'is-single-regenerating' : ''}" aria-live="polite">
    <header class="create-result-head"><div><span class="create-result-kicker">${escapeHtml(task.batch)}</span><h2>${isSingleRegenerating ? `正在更新${escapeHtml(task.singleRegeneration?.label || '单张图片')}` : isWhiteSet ? '商品标准视图已生成' : task.type === '产品细节图' ? '产品细节套组已生成' : task.type === '产品详情页' ? '详情页模块已生成' : '拍摄套组已生成'}</h2><p>${isSingleRegenerating ? '当前旧图会保留到新结果返回，组内其它图片不会重新生成。' : isWhiteSet ? `${escapeHtml(task.whiteViewSetLabel || '商品视图套组')}已保留为交付图片，可选择其中一张作为成品封面。` : task.type === '产品细节图' ? '逐张检查材质、蓬松度和商品结构准确性，可对任意单张图片独立重试。' : task.type === '产品详情页' ? '按模块检查商品、模特、数据与版式准确性，可对任意单张模块独立重生。' : '按套组逐张检查模特、服装、穿搭、背景和镜头一致性，再选择成品。'}</p></div>${taskBadge(task)}</header>
    ${draftTryonNotice}
    ${isSingleRegenerating ? `<div class="single-regeneration-banner"><i data-lucide="refresh-cw"></i><span><strong>${escapeHtml(task.singleRegeneration?.label || '该图片')}正在重新生成</strong><small>${task.type === '模特图' ? '以首张定妆图锁定同一模特、同一服装、同一内搭与同一背景' : '按当前商品结构、纯白零阴影与安全留白规范单独重生'}；其它 ${Math.max(0, candidates.length - 1)} 张保持不变。</small></span></div>` : ''}
    ${groups.length > 1 ? `<div class="create-result-products" role="tablist" aria-label="按单品查看候选结果">${groups.map((group, index) => {
      const item = productCatalog.find(productItem => productItem.id === group.productId);
      return `<button class="${group === activeGroup ? 'is-active' : ''}" data-action="create-result-product" data-product-id="${group.productId}"><img src="${item?.image || group.images?.[0] || task.image}" alt="${escapeHtml(item?.name || group.sku || `单品 ${index + 1}`)}" /><span><strong>${escapeHtml(item?.name || `单品 ${index + 1}`)}</strong><small>${escapeHtml(group.sku || '')}</small></span></button>`;
    }).join('')}</div>` : ''}
    <div class="create-result-compare">
      <figure class="is-source"><button type="button" class="result-image-trigger" data-action="preview-result-image" data-task-id="${task.id}" data-product-id="${activeGroup?.productId || 'uploaded-source'}" data-kind="source" data-index="0" aria-label="放大查看商品原图"><img src="${sourceImage}" alt="商品原图" /><span><i data-lucide="maximize-2"></i>放大查看</span></button><figcaption><span>商品原图</span><small>${escapeHtml(product?.sku || activeGroup?.sku || task.sku)}</small></figcaption></figure>
      ${repairComparison
        ? renderRepairComparison(task, repairComparison, activeProductId, candidateIndex, activeGroup?.sku || task.sku, candidateLabel)
        : `<figure class="is-result"><button type="button" class="result-image-trigger" data-action="preview-result-image" data-task-id="${task.id}" data-product-id="${activeProductId}" data-kind="result" data-index="${candidateIndex}" aria-label="放大查看${escapeHtml(candidateLabel)}"><img src="${candidateImage}" alt="AI 生成${escapeHtml(candidateLabel)}" data-generated-result /><span><i data-lucide="maximize-2"></i>放大查看</span></button><figcaption><span>${escapeHtml(candidateLabel)}</span><small><b data-actual-result-size>${escapeHtml(task.dimensions || '读取实际尺寸')}</b> · 待按视觉规范验收</small></figcaption></figure>`}
    </div>
    ${renderDetailSellingPoints(task)}
    ${renderVisualStandardChecklist(task)}
    ${renderWhiteRepairPanel(task, activeGroup?.productId || 'uploaded-source', candidateIndex)}
    <div class="create-candidate-strip" role="list" aria-label="${isWhiteSet ? '商品标准视图' : task.type === '产品细节图' ? '产品细节模块图片' : task.type === '产品详情页' ? '详情页模块图片' : '拍摄套组图片'}">${candidates.map((candidate, index) => { const label = activeGroup?.viewLabels?.[index] || `候选 ${index + 1}`; const extension = String(task.format || 'PNG').toLowerCase().replace('jpeg', 'jpg'); const viewName = ({ 正面: 'front', 左侧: 'left', 右侧: 'right', 侧面: 'side', 背面: 'back', 上身效果: 'tryon' })[label] || `candidate-${index + 1}`; const fileName = `${task.batch || 'KIE'}-${activeGroup?.sku || task.sku || 'product'}-${viewName}.${extension}`.replace(/[\\/:*?"<>|]+/g, '-'); const canRegenerate = task.integration === 'kie' && ['白底图', '模特图', '详情图', '产品细节图', '产品详情页'].includes(task.type) && !['已完成', '已归档'].includes(task.status); const isRegeneratingThis = isSingleRegenerating && Number(task.singleRegeneration?.candidateIndex) === index && task.singleRegeneration?.productId === (activeGroup?.productId || 'uploaded-source'); return `<div class="create-candidate-item ${index === candidateIndex ? 'is-active' : ''} ${selectedIndex === index ? 'is-selected' : ''} ${isRegeneratingThis ? 'is-regenerating' : ''}" role="listitem"><button class="create-candidate-select" data-action="create-result-candidate" data-product-id="${activeGroup?.productId || 'uploaded-source'}" data-index="${index}"><img src="${candidate}" alt="${escapeHtml(label)}" /><span><strong>${escapeHtml(label)}</strong><small>${isRegeneratingThis ? '新图生成中，当前为原图' : selectedIndex === index ? '已选为封面' : '待按规范验收'}</small></span>${selectedIndex === index ? '<i data-lucide="circle-check"></i>' : ''}</button>${canRegenerate ? `<button type="button" class="candidate-regenerate-button" data-action="regenerate-result-image" data-task-id="${task.id}" data-product-id="${activeGroup?.productId || 'uploaded-source'}" data-index="${index}" ${isSingleRegenerating ? 'disabled' : ''} aria-label="重新生成${escapeHtml(label)}"><i data-lucide="${isRegeneratingThis ? 'loader-circle' : 'refresh-cw'}"></i><span>${isRegeneratingThis ? '生成中' : '重生'}</span></button>` : ''}<button type="button" class="candidate-download-button" data-action="download-result-image" data-url="${encodeURIComponent(candidate)}" data-filename="${escapeHtml(fileName)}" data-require-native-four-k="${task.resolution === '4K' ? 'true' : 'false'}" aria-label="下载${escapeHtml(label)}"><i data-lucide="download"></i><span>下载</span></button></div>`; }).join('')}</div>
    <footer class="create-result-footer"><div><strong>${hasSelected ? `已选择${activeGroup?.viewLabels?.[selectedIndex] || `候选 ${selectedIndex + 1}`}` : (isWhiteSet ? '请选择一张作为成品封面' : '请选择一张套组图片')}</strong><span>${isWhiteSet ? '整套标准视图都会进入交付包，封面仅用于列表展示' : hasSelected ? '渠道交付包已同步为当前候选' : '选中后仍可切换，不会覆盖原始套组'}</span></div><div class="create-result-actions"><button class="btn" data-action="open-task" data-id="${task.id}"><i data-lucide="list-tree"></i>任务详情</button><button class="btn ${hasSelected && selectedIndex === candidateIndex ? '' : 'btn-primary'}" data-action="create-result-select" data-task-id="${task.id}" data-product-id="${activeGroup?.productId || 'uploaded-source'}" data-index="${candidateIndex}"><i data-lucide="${hasSelected && selectedIndex === candidateIndex ? 'circle-check' : 'check'}"></i>${hasSelected && selectedIndex === candidateIndex ? '当前封面' : (isWhiteSet ? '设为封面' : '选为成品')}</button>${hasSelected ? `<button class="btn btn-primary" data-action="create-result-delivery" data-task-id="${task.id}"><i data-lucide="send"></i>查看交付包</button>` : ''}</div></footer>
  </section>`;
}

function syncGeneratedResultDimensions(scope = document) {
  scope.querySelectorAll('img[data-generated-result]').forEach(image => {
    const update = () => {
      if (!image.naturalWidth || !image.naturalHeight) return;
      const label = image.closest('figure')?.querySelector('[data-actual-result-size]');
      if (label) label.textContent = `${image.naturalWidth} × ${image.naturalHeight} px`;
    };
    if (image.complete) update();
    else image.addEventListener('load', update, { once: true });
  });
}

function refreshCreateResultWorkspace(task = activeCreateTask()) {
  if (state.view !== 'create') return;
  const workspace = document.getElementById('create-result-workspace');
  const mode = activeCreateMode();
  if (!workspace || !mode) return;
  workspace.outerHTML = renderCreateResultWorkspace(task, mode);
  refreshIcons();
  applyRolePermissions();
  syncGeneratedResultDimensions(document.getElementById('create-result-workspace'));
}

function renderCreate() {
  const mode = activeCreateMode();
  if (!mode) return renderCreateModeHub();

  const selectableProducts = availableBrandProducts();
  if (['detail', 'product-detail-image', 'product-detail'].includes(mode.id) && state.createProductIds.length > 1) state.createProductIds = state.createProductIds.slice(0, 1);
  const selectedProducts = selectableProducts.filter(product => state.createProductIds.includes(product.id));
  const selectedProduct = selectedProducts[0] || null;
  state.createProductId = selectedProduct?.id || '';
  const channels = configuredChannels();
  const workflows = [...new Set([mode.workflow, ...configuredWorkflows()].filter(Boolean))];
  const compatibleTemplates = templatesForImageType(mode.type);
  const selectedTemplate = compatibleTemplates.find(template => template.title === mode.template) || compatibleTemplates[0];
  const assetTemplateName = selectedTemplate?.title || mode.template;
  const modeAssets = createModeAssetStatus(mode, assetTemplateName);
  const currentTask = activeCreateTask();
  const ratioDefaults = { '1:1': '2000 × 2000 px', '3:4': '1500 × 2000 px', '4:3': '2000 × 1500 px', '16:9': '1920 × 1080 px' };
  const taskName = selectedProducts.length > 1
    ? `${selectedProducts.length} 件单品 · ${mode.title}`
    : selectedProduct ? `${selectedProduct.name} · ${selectedProduct.color}${mode.title}` : `${mode.title}任务`;
  const detailSellingPoints = currentTask?.sellingPoints?.join('\n') || state.detailSellingPoints;
  const tryonPresentation = selectedTryonPresentation(currentTask, false);
  const tryonShots = selectedTryonShotSet(currentTask, false);
  const hasTryonShotSetDraft = mode.id === 'tryon'
    && state.tryonShotSetDraftTaskId === (currentTask?.id || 'new');
  const storedGenerationPrompt = hasTryonShotSetDraft
    ? state.generationPrompts?.[mode.id] || currentTask?.prompt || defaultGenerationPrompt(mode)
    : currentTask?.prompt || state.generationPrompts?.[mode.id] || defaultGenerationPrompt(mode);
  const generationPrompt = mode.id === 'white'
    ? sanitizeWhiteGenerationPrompt(storedGenerationPrompt)
    : mode.id === 'tryon'
      ? applyTryonSettingsToPrompt(storedGenerationPrompt, tryonPresentation)
      : mode.id === 'product-detail-image'
        ? normalizeProductDetailImageBasePrompt(storedGenerationPrompt)
        : storedGenerationPrompt;
  const garmentStructure = currentTask?.garmentStructure || currentTask?.hoodType || state.garmentStructure || state.whiteHoodType || 'reference';
  const garmentVolume = currentTask?.garmentVolume || state.garmentVolume || 'reference';
  const whiteScale = selectedWhiteSubjectScale(currentTask, false);
  const kieModelId = selectedKieModelForMode(mode, currentTask);
  const kieResolution = currentTask?.resolution || state.kieResolution || (kieModelId === 'nano-banana-pro' ? '2K' : 'default');
  const fourKStrategy = currentTask?.fourKStrategy || state.fourKStrategy || 'clean-two-pass';
  root.innerHTML = `
    ${pageHeader(mode.title, mode.description, `<button class="btn btn-quiet" data-action="reset-create-mode"><i data-lucide="layout-grid"></i>更换类型</button><button class="btn btn-quiet" data-action="go-dashboard"><i data-lucide="arrow-left"></i>返回工作台</button>`)}
    <section class="create-mode-lock">
      <div class="create-mode-lock-copy"><span class="create-mode-icon"><i data-lucide="${mode.icon}"></i></span><div><small>当前生成类型</small><strong>${mode.title}</strong><p>${mode.outcome}</p></div></div>
      ${renderCreateModeComparison(mode, true)}
    </section>
    <div class="create-layout">
      <div class="create-config-column">
      <section class="panel create-form-panel">
        <div class="panel-head"><div class="panel-title"><h2>生产配置</h2><span>已按${mode.title}收敛字段，关键参数会随任务锁定</span></div></div>
        <div class="panel-body">
          <form id="create-page-form" class="form-grid generation-form">
            <input id="task-type" type="hidden" value="${mode.type}" />
            ${renderKieApiStatus(mode)}
            ${renderSimpleModelSelector(mode, currentTask, kieModelId)}
            ${mode.id === 'scene' ? `${renderSceneTryonSourcePicker(currentTask)}${renderSceneBackgroundPresets(currentTask)}` : ''}
            ${mode.id === 'white' ? renderWhiteViewSetPicker(currentTask) : ''}
            ${mode.id === 'tryon' ? renderTryonShotSetPicker(currentTask) : ''}
            ${mode.id === 'detail' ? renderDetailWorkflowInputs(currentTask) : ''}
            ${mode.id === 'product-detail-image' ? renderProductDetailImagePlanner(currentTask) : ''}
            ${mode.id === 'product-detail' ? renderProductDetailPagePlanner(currentTask) : ''}
            ${modeAssets.required ? `<section class="primary-asset-section full" aria-labelledby="primary-asset-title">
              <div class="primary-asset-head"><span class="primary-asset-icon"><i data-lucide="${mode.id === 'scene' ? 'images' : 'person-standing'}"></i></span><div><h3 id="primary-asset-title">${modeAssets.label}</h3><p>${mode.id === 'scene' ? '未选择上一步上身图时，可在这里重新指定欧美童模与姿势；已选择上身图时，这些资产仅作为回退，不会覆盖上一步人物。' : '点击下方卡片，选择本次上身效果使用的欧美童模和展示姿势。'}</p></div></div>
              <div id="template-bound-assets" class="template-bound-assets">${renderTemplateAssetFields(assetTemplateName)}</div>
            </section>` : ''}
            ${mode.id === 'tryon' ? `<section class="primary-asset-section full tryon-presentation-section" aria-labelledby="tryon-presentation-title">
              <div class="primary-asset-head"><span class="primary-asset-icon"><i data-lucide="shirt"></i></span><div><h3 id="tryon-presentation-title">上身版型与专业表现</h3><p>套组决定镜头、景别与拉链状态。这里锁定穿着松量、衣长、整体蓬松度、搭配、神态和自然光方案。</p></div></div>
              <div class="tryon-continuity-lock"><i data-lucide="link-2"></i><span><strong>首张定妆图是唯一一致性锚点</strong><small>后续镜头锁定同一模特脸部、发型、全套穿搭、鞋履、标准白色无缝背景、地面、灯光与阴影，只改变规定视角和动作。</small></span></div>
              <div class="tryon-presentation-grid">
                <div class="form-field"><label for="task-tryon-fit">上身版型</label><select id="task-tryon-fit">${TRYON_FIT_OPTIONS.map(item => `<option value="${item.id}" ${item.id === tryonPresentation.fit.id ? 'selected' : ''}>${item.label}</option>`).join('')}</select></div>
                <div class="form-field"><label for="task-tryon-length">衣长呈现</label><select id="task-tryon-length">${TRYON_LENGTH_OPTIONS.map(item => `<option value="${item.id}" ${item.id === tryonPresentation.length.id ? 'selected' : ''}>${item.label}</option>`).join('')}</select></div>
                <div class="form-field"><label>拉链状态</label><input id="task-tryon-zipper" type="hidden" value="${tryonShots.zipper}" /><div class="tryon-zipper-lock"><i data-lucide="${tryonShots.zipper === 'open' ? 'unfold-vertical' : 'lock-keyhole'}"></i><span><strong>${tryonPresentation.zipper.label}</strong><small>由${tryonShots.label}自动锁定</small></span></div></div>
                <div class="form-field"><label for="task-tryon-expression">神态与表情</label><select id="task-tryon-expression">${TRYON_EXPRESSION_OPTIONS.map(item => `<option value="${item.id}" ${item.id === tryonPresentation.expression.id ? 'selected' : ''}>${item.label}</option>`).join('')}</select></div>
                <div class="form-field"><label for="task-tryon-lighting">自然光方案</label><select id="task-tryon-lighting">${TRYON_LIGHTING_OPTIONS.map(item => `<option value="${item.id}" ${item.id === tryonPresentation.lighting.id ? 'selected' : ''}>${item.label}</option>`).join('')}</select><small class="field-help">整套图锁定同一光位、色温、曝光和阴影；推荐中性自然日光，商品颜色最稳定。</small></div>
                <div class="form-field"><label for="task-garment-volume">整体蓬松度</label><select id="task-garment-volume">${GARMENT_VOLUME_OPTIONS.map(item => `<option value="${item.id}" ${item.id === garmentVolume ? 'selected' : ''}>${item.label}</option>`).join('')}</select><small class="field-help">只调整填充饱满程度，不改变版型、衣长、肩宽、袖型、绗线或下摆轮廓。</small></div>
                <div class="form-field full"><label for="task-tryon-styling">整套搭配</label><select id="task-tryon-styling">${TRYON_STYLING_OPTIONS.map(item => `<option value="${item.id}" ${item.id === tryonPresentation.styling.id ? 'selected' : ''}>${item.label}</option>`).join('')}</select><small class="field-help">搭配会在首张定妆时确定，后续套组不得更换内搭、下装、袜子、鞋子或配饰。</small></div>
              </div>
              <small class="field-help">版型和衣长仅控制穿着松量，不允许重构纸样。选择敞开套组时，如参考图未展示内里，建议补充一张内里图。</small>
            </section>` : ''}
            <div class="form-field full"><label>单品库 <small>${['white', 'detail', 'product-detail-image', 'product-detail'].includes(mode.id) ? '可选，仅关联 SKU；最多选择 1 件' : '可多选'}</small></label>${renderProductPicker('task')}</div>
            ${mode.id === 'tryon' ? renderTryonWhiteReferencePicker(currentTask) : ''}
            ${mode.id === 'white' || mode.id === 'tryon' ? renderReferenceUploadGroups('task', currentTask, selectedProducts) : !['detail', 'product-detail-image'].includes(mode.id) ? `<div class="form-field full"><label for="task-original-images">${mode.id === 'product-detail' ? '商品白底图 / 三视图' : mode.id === 'scene' ? '补充原图' : '原图'} <small>${mode.id === 'product-detail' ? '必填；已关联单品有源图时可不上传' : '可选'}</small></label>${renderOriginalUpload('task')}${mode.id === 'scene' ? '<small class="field-help">选择上一步模特上身图后，该结果将作为人物商品主参考；这里上传的图片仅在未选择上身图结果时使用。</small>' : mode.id === 'product-detail' ? '<small class="field-help">优先上传正面、左侧、右侧、背面和颜色款白底图；这些图片是商品颜色、版型与结构的最高依据。</small>' : ''}</div>` : ''}
            <div class="form-field full"><label for="task-name">任务名称</label><input id="task-name" value="${escapeHtml(taskName)}" /></div>

            <div class="form-field"><label>生成类型</label><div class="create-type-readonly"><i data-lucide="${mode.icon}"></i><span><strong>${mode.title}</strong><small>独立功能 · 参数已收敛</small></span></div></div>
            <div class="form-field"><label for="task-template">生产模板</label><select id="task-template">${compatibleTemplates.length ? compatibleTemplates.map(template => `<option ${template.title === selectedTemplate?.title ? 'selected' : ''}>${template.title}</option>`).join('') : '<option value="">后台未配置此图片类型的已启用模板</option>'}</select><small class="field-help">仅显示与${mode.title}匹配的已启用模板。</small></div>
            ${['white', 'tryon'].includes(mode.id) ? `<div class="form-field full hood-structure-lock"><label for="task-garment-structure">商品结构 <small>硬锁定，不允许模型猜测</small></label><select id="task-garment-structure">${GARMENT_STRUCTURE_OPTIONS.map(item => `<option value="${item.id}" ${item.id === garmentStructure ? 'selected' : ''}>${item.label}</option>`).join('')}</select><small class="field-help">优先选择明确结构；仅在源图清楚且结构无歧义时使用“按参考图保持”。高立领不等于连帽。</small></div>` : ''}
            ${mode.id === 'white' ? `<div class="form-field full garment-surface-lock"><label for="task-garment-volume">羽绒表面状态 <small>褶皱规则固定，蓬松度可选</small></label><select id="task-garment-volume">${GARMENT_VOLUME_OPTIONS.map(item => `<option value="${item.id}" ${item.id === garmentVolume ? 'selected' : ''}>${item.label}</option>`).join('')}</select><small class="field-help">肘部、腋下、门襟、侧缝和下摆等真实受力处允许自然轻褶；胸背大面与无受力区域保持平整，不生成随机乱褶或塌陷折痕。</small></div>` : ''}
            ${mode.id === 'white' ? `<div class="visual-standard-lock full"><i data-lucide="badge-check"></i><span><strong>白底图视觉规范已锁定</strong><small>#FFFFFF 纯白、无地面投影、商品完整不裁切、四周安全留白、颜色材质与结构不得变化。</small></span></div>` : ''}
            ${mode.id === 'tryon' ? `<div class="visual-standard-lock full"><i data-lucide="scan-face"></i><span><strong>方案 E 人物身份与身体比例已锁定</strong><small>固定使用 GPT Image 2 与多参考隔离；保留原始人脸真实感以及头身比、肩宽、躯干与腿长、关节位置和自然相机透视，衣服只能覆盖身体，不能重塑人体。</small></span></div>` : ''}

            <details class="advanced-settings full">
              <summary><span><strong>高级设置</strong><small>渠道、尺寸、提示词与一致性要求</small></span><i data-lucide="chevron-down"></i></summary>
              <div class="advanced-settings-grid form-grid">
                ${mode.apiModel ? `<div class="form-field full generation-prompt-field"><label for="task-generation-prompt">可编辑提示词 <small>${mode.id === 'tryon' ? '模板 + 当前设置覆盖' : '公共部分'}</small></label><textarea id="task-generation-prompt" maxlength="5000" spellcheck="false">${escapeHtml(generationPrompt)}</textarea><div class="prompt-editor-meta"><small>${mode.id === 'tryon' ? '切换版型、衣长、拉链、神态、自然光或蓬松度后，对应字段会直接替换，不会与模板旧值并存。' : mode.id === 'product-detail-image' ? '只需在系统基线后追加简短运营要求；系统会自动去重基线，最终完整提示词超限时阻止提交。' : '这里修改的是公共内容。下方同步展示实际提交给模型的全部提示词，包括商品上下文、视角规则和强制约束。'}</small><span><b id="generation-prompt-count">${generationPrompt.length}</b> / 5000</span></div><button type="button" class="btn btn-quiet prompt-reset-button" data-action="reset-generation-prompt"><i data-lucide="rotate-ccw"></i>恢复默认提示词</button></div>${renderCompletePromptPreview(mode, generationPrompt)}` : ''}
                <div class="form-field full"><label>投放渠道</label>${renderChannelSelector(channels)}<small class="field-help">生成完成后按渠道规格派生交付包。</small></div>
                <div class="form-field"><label for="task-ratio">画布比例 <small>Kie 参数 aspect_ratio</small></label><select id="task-ratio">${(mode.id === 'white' ? ['3:4', '4:3', '2:3', '3:2'] : mode.id === 'tryon' ? ['3:4', '4:5', '2:3'] : mode.id === 'product-detail-image' ? ['3:4', '1:1', '4:3', '4:5'] : mode.id === 'product-detail' ? ['3:4', '4:5', 'auto'] : mode.apiModel ? KIE_ASPECT_RATIOS : ['1:1', '3:4', '4:3', '16:9']).map(ratio => `<option value="${ratio}" ${ratio === (currentTask?.ratio || mode.ratio) ? 'selected' : ''}>${ratio === 'auto' ? 'auto · 跟随参考图' : ratio}</option>`).join('')}</select></div>
                ${mode.apiModel ? `<div class="form-field"><label for="task-resolution">输出分辨率 <small>Kie 参数 resolution</small></label><select id="task-resolution">${kieResolutionOptions(kieModelId, kieResolution)}</select><small class="field-help">GPT Image 2、Nano Banana 2 和 Pro 均支持原生 4K；返回图片长边不足 3500 px 时任务直接标记异常。GPT Image 2 的 auto / 4:5 / 5:4 只能输出 1K，1:1 不支持 4K。</small></div>` : `<div class="form-field"><label for="task-dimensions">像素尺寸</label><select id="task-dimensions">${Object.entries(ratioDefaults).map(([ratio, dimensions]) => `<option ${ratio === mode.ratio ? 'selected' : ''}>${dimensions}</option>`).join('')}</select></div>`}
                ${mode.id === 'white' ? `<div class="form-field full"><label for="task-four-k-strategy">4K 生成策略 <small>仅 Nano Banana Pro 4K 生效</small></label><select id="task-four-k-strategy" ${kieResolution === '4K' && kieModelId === 'nano-banana-pro' ? '' : 'disabled'}>${FOUR_K_STRATEGIES.map(item => `<option value="${item.id}" ${item.id === fourKStrategy ? 'selected' : ''}>${item.label}</option>`).join('')}</select><small id="four-k-strategy-help" class="field-help">${kieModelId === 'nano-banana-pro' ? escapeHtml(FOUR_K_STRATEGIES.find(item => item.id === fourKStrategy)?.note || FOUR_K_STRATEGIES[0].note) : 'GPT Image 2 与 Nano Banana 2 使用模型原生单阶段 4K。'}</small></div>` : ''}
                <div class="form-field"><label for="task-format">文件格式 <small>${kieModelId === 'gpt-image-2-image-to-image' ? 'GPT Image 2 固定输出' : 'Kie 参数 output_format'}</small></label><select id="task-format" ${kieModelId === 'gpt-image-2-image-to-image' ? 'disabled' : ''}><option ${kieModelId === 'gpt-image-2-image-to-image' || currentTask?.format === 'PNG' ? 'selected' : ''}>PNG</option>${kieModelId === 'gpt-image-2-image-to-image' ? '' : `<option ${currentTask?.format === 'JPG' ? 'selected' : ''}>JPG</option>`}</select></div>
                <div class="form-field"><label for="task-priority">优先级</label><select id="task-priority"><option>普通</option><option>高优先级</option><option>活动加急</option></select></div>
                ${['white', 'tryon'].includes(mode.id) ? `<div class="form-field"><label>构图</label><div class="spec-readonly"><i data-lucide="lock-keyhole"></i><span>${mode.id === 'white' ? '由商品视图套组锁定' : '由拍摄镜头套组锁定'}</span></div></div>` : `<div class="form-field"><label for="task-composition">构图</label><select id="task-composition">${mode.composition.map(item => `<option>${item}</option>`).join('')}</select></div>`}
                ${modeAssets.required ? '' : `<div id="template-bound-assets" class="template-bound-assets full">${renderTemplateAssetFields(selectedTemplate?.title)}</div>`}
                ${mode.id === 'white' ? `<div class="form-field"><label for="task-white-subject-scale">商品占画布高度</label><select id="task-white-subject-scale">${WHITE_SUBJECT_SCALE_OPTIONS.map(item => `<option value="${item.id}" ${item.id === whiteScale.id ? 'selected' : ''}>${item.label}</option>`).join('')}</select></div>` : mode.id === 'tryon' ? `<div class="form-field"><label>人物景别</label><div class="spec-readonly"><i data-lucide="scan"></i><span>全身 72–80% / 半身至大腿中部</span></div></div>` : mode.id === 'product-detail-image' ? `<div class="form-field"><label>主体占比</label><div class="spec-readonly"><i data-lucide="scan"></i><span>由每张细节类型自动锁定</span></div></div>` : `<div class="form-field"><label for="task-subject-scale">主体占比</label><select id="task-subject-scale"><option>78%</option><option>72%</option><option>84%</option></select></div>`}
                ${mode.id === 'product-detail-image' ? '' : ['white', 'tryon'].includes(mode.id) ? `<div class="form-field"><label>安全留白</label><div class="spec-readonly"><i data-lucide="shield-check"></i><span>按视觉规范自动锁定</span></div></div>` : `<div class="form-field"><label for="task-safety-zone">文案安全区</label><select id="task-safety-zone"><option>顶部 16%</option><option>左侧 24%</option><option>右侧 24%</option><option>不预留</option></select></div>`}
                ${['white', 'tryon', 'product-detail-image'].includes(mode.id) ? `<div class="form-field"><label>生成模型</label><div id="task-model-lock-summary" class="spec-readonly"><i data-lucide="cpu"></i><span>${kieModelOption(kieModelId).label}<small>已在上方选择，提交时会锁定</small></span></div></div>` : `<div class="form-field"><label for="task-model">生成模型 <small>Kie 参数 model</small></label><select id="task-model">${mode.apiModel ? KIE_MODEL_OPTIONS.map(item => `<option value="${item.id}" ${item.id === kieModelId ? 'selected' : ''}>${item.label} · ${item.note}</option>`).join('') : '<option>Doubao Seedream 5.0 Lite</option>'}</select></div>`}
                <div class="form-field"><label for="task-workflow">自动工作流</label><select id="task-workflow">${workflows.map(workflow => `<option ${workflow === mode.workflow ? 'selected' : ''}>${workflow}</option>`).join('')}</select></div>
                <div class="form-field full consistency-field"><label for="task-consistency">商品一致性阈值 <strong id="consistency-value">95%</strong></label><input id="task-consistency" type="range" min="80" max="100" value="95" /></div>
              </div>
            </details>
          </form>
        </div>
      </section>
      <div class="create-submit-bar">
        <button class="btn btn-primary create-submit" data-action="submit-page-task"><i data-lucide="sparkles"></i><span id="create-submit-label">请先完成必填项</span></button>
      </div>
      </div>
      <aside class="create-result-column">${renderCreateResultWorkspace(currentTask, mode)}</aside>
    </div>`;
}

function syncProductSelection(prefix) {
  state.createProductIds = selectedProductIdsFromForm(prefix);
  state.createProductId = state.createProductIds[0] || '';
  const products = selectedCreateProducts();
  state.uploadedSources = Boolean(products.length);
  state.sourceProductId = state.createProductId;
  state.sourceProductIds = [...state.createProductIds];
  state.selectedSourceIds = products.flatMap(productSourceIds);
  const picker = document.querySelector(`[data-product-picker="${prefix}"]`);
  const count = picker?.querySelector('[data-product-selected-count]');
  const label = picker?.querySelector('[data-product-selected-label]');
  const clear = picker?.querySelector('[data-action="clear-products"]');
  if (count) count.textContent = String(products.length);
  if (label) label.textContent = products.length ? `已选 ${products.length} 件单品` : '从单品库选择';
  if (clear) clear.disabled = !products.length;
  return products;
}

function updateCreateSummary(productsChanged = false, templateChanged = false) {
  if (!document.getElementById('create-page-form')) return;
  const mode = activeCreateMode();
  const products = selectedCreateProducts();
  const product = products[0] || null;
  const referenceAssets = normalizeReferenceAssets(state.referenceAssets, state.originalImages, state.originalImageNames, state.originalImageViews);
  const referenceCounts = Object.fromEntries(REFERENCE_UPLOAD_GROUPS.map(group => [group.id, referenceAssets[group.id].length]));
  const garmentReferenceReady = mode?.id === 'white'
    ? referenceCounts.garment === 1
    : referenceCounts.garment > 0 || products.some(item => Boolean(item.image));
  if (productsChanged) {
    const sourceField = document.getElementById('task-source-field');
    if (sourceField) sourceField.innerHTML = `<label>商品源图 <small>可选</small></label>${renderSourcePicker()}`;
    const whiteReferencePicker = document.getElementById('tryon-white-reference-picker');
    if (whiteReferencePicker && mode?.id === 'tryon') whiteReferencePicker.outerHTML = renderTryonWhiteReferencePicker();
  }
  const setValue = (id, value) => { const element = document.getElementById(id); if (element) element.value = value; };
  const setText = (id, value) => { const element = document.getElementById(id); if (element) element.textContent = value; };
  const type = document.getElementById('task-type')?.value || mode?.type || '标准白底图';
  const templateSelect = document.getElementById('task-template');
  const compatibleTemplates = templatesForImageType(type);
  if (templateSelect) {
    if (compatibleTemplates.length && !compatibleTemplates.some(item => item.title === templateSelect.value)) {
      templateSelect.innerHTML = compatibleTemplates.map(item => `<option>${item.title}</option>`).join('');
    }
    if (!compatibleTemplates.length) templateSelect.innerHTML = '<option value="">后台未配置此图片类型的已启用模板</option>';
  }
  setValue('task-sku', products.map(item => item.sku).join('、'));
  setValue('task-category', [...new Set(products.map(item => item.category.replace('儿童', '')))].join('、'));
  setValue('task-season', [...new Set(products.map(item => item.season))].join('、'));
  if (productsChanged) setValue('task-name', products.length > 1 ? `${products.length} 件单品 · ${mode?.title || '视觉素材'}` : product ? `${product.name} · ${product.color}${mode?.title || '视觉素材'}` : `${mode?.title || '视觉素材'}任务`);
  const candidatesPerProduct = mode?.id === 'white'
    ? selectedWhiteViewSet().views.length
    : mode?.id === 'tryon'
      ? selectedTryonShotSet().shots.length
      : mode?.id === 'detail'
        ? 1
        : mode?.id === 'product-detail-image'
          ? productDetailImageGenerationJobs().length
        : mode?.id === 'product-detail'
          ? selectedProductDetailModules().length
        : 3;
  const productMultiplier = Math.max(1, products.length);
  const candidates = candidatesPerProduct * productMultiplier;
  const ratio = document.getElementById('task-ratio')?.value || '1:1';
  const ratioDefaults = { '1:1': '2000 × 2000 px', '3:4': '1500 × 2000 px', '4:3': '2000 × 1500 px', '16:9': '1920 × 1080 px' };
  const kieModelId = document.getElementById('task-model')?.value || selectedKieModelForMode(mode);
  const resolution = document.getElementById('task-resolution')?.value || state.kieResolution || (kieModelOption(kieModelId).resolutions.includes('2K') ? '2K' : 'default');
  const fourKStrategy = document.getElementById('task-four-k-strategy')?.value || state.fourKStrategy || 'clean-two-pass';
  const usesCleanFourK = mode?.id === 'white' && kieModelId === 'nano-banana-pro' && resolution === '4K' && fourKStrategy === 'clean-two-pass';
  if (!mode?.apiModel && document.activeElement?.id === 'task-ratio') setValue('task-dimensions', ratioDefaults[ratio] || '2000 × 2000 px');
  const dimensions = mode?.apiModel ? kieOutputSpec(kieModelId, resolution) : (document.getElementById('task-dimensions')?.value || ratioDefaults[ratio] || '2000 × 2000 px');
  const configuredTemplate = document.getElementById('task-template')?.value || '';
  const template = configuredTemplate || mode?.template || '标准模板';
  if (templateChanged) refreshTemplateBoundFields();
  const modeAssets = createModeAssetStatus(mode, template);
  const targetChannels = selectedTargetChannels('task', configuredChannels());
  const workflow = document.getElementById('task-workflow')?.value || mode?.workflow || '全渠道主图变体';
  const consistency = document.getElementById('task-consistency')?.value || 95;
  const tryonWhiteReference = mode?.id === 'tryon' ? selectedTryonWhiteReference() : null;
  const sceneTryonSource = mode?.id === 'scene' ? selectedSceneTryonSource() : null;
  const sceneBackground = mode?.id === 'scene' ? selectedSceneBackground() : null;
  const detailReferencesReady = mode?.id === 'detail'
    && Boolean(detailReferenceValue('garment').image)
    && Boolean(detailReferenceValue('material').image)
    && Boolean(detailReferenceValue('template').image);
  const productDetailImageUploadCounts = Object.fromEntries(PRODUCT_DETAIL_IMAGE_UPLOAD_GROUPS.map(group => [group.id, productDetailImageAssetValue(group.id).images.length]));
  const productDetailImageJobs = mode?.id === 'product-detail-image' ? productDetailImageGenerationJobs() : [];
  const productDetailImageModules = productDetailImageJobs.map(job => job.module);
  const productDetailImageReferencesReady = mode?.id === 'product-detail-image'
    && productDetailImageJobs.length > 0;
  const productDetailImageProductReady = productDetailImageUploadCounts.detail > 0;
  const productDetailUploadCounts = Object.fromEntries(PRODUCT_DETAIL_UPLOAD_GROUPS.map(group => [group.id, productDetailAssetValue(group.id).images.length]));
  const productDetailModules = mode?.id === 'product-detail' ? selectedProductDetailModules() : [];
  const productDetailReferencesReady = mode?.id === 'product-detail'
    && productDetailUploadCounts.look > 0
    && productDetailUploadCounts.detail > 0
    && productDetailUploadCounts.data > 0
    && productDetailModules.length > 0;
  const productDetailProductReady = products.length > 0 || Boolean(state.originalImages?.length);
  const isProductDetailDemo = mode?.id === 'product-detail' && state.productDetailDemoLoaded;
  const hasProductSource = mode?.id === 'detail'
    ? detailReferencesReady
    : mode?.id === 'product-detail-image'
      ? productDetailImageProductReady && productDetailImageReferencesReady
    : mode?.id === 'product-detail'
      ? productDetailProductReady && productDetailReferencesReady
    : ['white', 'tryon'].includes(mode?.id)
      ? garmentReferenceReady || (mode?.id !== 'white' && (Boolean(tryonWhiteReference) || Boolean(sceneTryonSource)))
      : products.length > 0 || Boolean(state.originalImages?.length) || Boolean(tryonWhiteReference) || Boolean(sceneTryonSource);
  const hasTemplate = compatibleTemplates.length > 0 && Boolean(configuredTemplate);
  const hasChannels = targetChannels.length > 0;
  const apiReady = isProductDetailDemo || !mode?.apiModel || (kieApiHealth.checked && kieApiHealth.configured);
  const readyChecks = [hasProductSource, hasTemplate, hasChannels, modeAssets.ready, apiReady];
  const isReady = readyChecks.every(Boolean);
  const updateCheck = (id, ready, readyLabel, pendingLabel) => {
    const row = document.getElementById(id);
    if (!row) return;
    row.classList.toggle('is-ready', ready);
    row.classList.toggle('is-attention', !ready);
    const iconName = ready ? 'circle-check' : 'circle-alert';
    const icon = row.querySelector('[data-lucide]');
    const value = row.querySelector('strong');
    if (icon && icon.getAttribute('data-lucide') !== iconName) {
      const replacement = document.createElement('i');
      replacement.setAttribute('data-lucide', iconName);
      icon.replaceWith(replacement);
    }
    if (value) value.textContent = ready ? readyLabel : pendingLabel;
  };
  setText('estimate-original', detailReferencesReady
    ? '三类参考图已齐'
    : mode?.id === 'detail'
      ? '待上传 3 张'
      : mode?.id === 'product-detail'
        ? `${Number(state.originalImages?.length || 0) + Object.values(productDetailUploadCounts).reduce((sum, count) => sum + count, 0)} 张资料`
        : mode?.id === 'product-detail-image'
          ? `${productDetailImageUploadCounts.detail || 0} 张商品参考`
        : ['white', 'tryon'].includes(mode?.id)
          ? garmentReferenceReady ? (mode?.id === 'white' ? `主图 1 · 帽子 ${referenceCounts.hood || 0} · 其他细节 ${referenceCounts.detail || 0}` : referenceCounts.garment ? `衣服图 ${referenceCounts.garment} · 细节 ${referenceCounts.detail} · Logo ${referenceCounts.logo} · 材质 ${referenceCounts.material}` : `已关联单品库源图 · 细节 ${referenceCounts.detail} · Logo ${referenceCounts.logo} · 材质 ${referenceCounts.material}`) : (mode?.id === 'white' ? '待上传 1 张主图' : '待上传衣服原图')
          : tryonWhiteReference ? '已选白底三视图' : sceneTryonSource ? '已选上身图结果' : state.originalImages?.length ? `${state.originalImages.length} 张` : '未上传');
  setText('estimate-product', products.length ? `${products.length} 件 · ${[...new Set(products.map(item => item.category.replace('儿童', '')))].join(' / ')}` : tryonWhiteReference ? (tryonWhiteReference.sku || '白底结果') : sceneTryonSource ? (sceneTryonSource.sku || '上身图结果') : '未指定');
  setText('estimate-spec', `${ratio} · ${dimensions.replace(' px', '')}`);
  setText('estimate-time', mode?.apiModel ? `约 ${Math.max(2, candidates * (usesCleanFourK ? 4 : 2))} 分钟` : `约 ${Math.max(3, Math.ceil(candidates * .8))} 分钟`);
  setText('estimate-output', `${candidates} 张候选 · ${Math.max(1, targetChannels.length)} 个交付包`);
  setText('estimate-assets', modeAssets.summary);
  const callsPerProduct = ['white', 'tryon', 'product-detail-image', 'product-detail'].includes(mode?.id) ? candidatesPerProduct : 1;
  const apiCallCount = productMultiplier * callsPerProduct * (usesCleanFourK ? 2 : 1);
  setText('estimate-cost', mode?.apiModel ? `${apiCallCount} 次 ${kieModelOption(kieModelId).label} 调用${usesCleanFourK ? ' · 2K 底稿 + 原生 4K' : resolution === '4K' ? ' · 直接 4K' : ''}` : `${candidates * 4} 点`);
  setText('snapshot-product', products.length ? products.map(item => `${item.name} · ${item.sku}`).join('、') : tryonWhiteReference ? `${tryonWhiteReference.name} · 白底三视图` : sceneTryonSource ? `${sceneTryonSource.name} · 上身图结果` : '未关联单品');
  setText('snapshot-route', `${template}${sceneBackground ? ` · ${sceneBackground.name}` : ''} · ${targetChannels.length} 个渠道`);
  setText('snapshot-policy', `${workflow} · 生成渠道交付包 · 交付确认后归档`);
  setText('consistency-value', `${consistency}%`);
  updateCheck('preflight-source', hasProductSource,
    detailReferencesReady
      ? '三类参考已齐'
      : productDetailImageReferencesReady && productDetailImageProductReady
        ? `${productDetailImageJobs.length} 张原图映射已齐`
      : productDetailReferencesReady && productDetailProductReady
        ? `${productDetailModules.length} 个模块资料已齐`
        : ['white', 'tryon'].includes(mode?.id) && referenceCounts.garment ? (mode?.id === 'white' ? '主图已锁定' : `衣服原图已齐 · ${referenceCounts.garment} 张`) : tryonWhiteReference ? '已选三视图' : sceneTryonSource ? '已选上身图' : products.length ? '已关联' : '已上传',
    mode?.id === 'detail' ? '缺少三类参考图' : mode?.id === 'product-detail-image' ? (productDetailImageUploadCounts.detail ? '请至少选择一张要生成的细节' : '请上传商品参考图') : mode?.id === 'product-detail' ? '缺商品/模特/细节/数据资料' : mode?.id === 'white' ? '请上传 1 张正面主图' : mode?.id === 'tryon' ? '请上传衣服原图或选择单品库源图' : '待补充');
  updateCheck('preflight-template', hasTemplate, '已匹配', '无可用模板');
  updateCheck('preflight-channel', hasChannels, '可交付', '请选择渠道');
  updateCheck('preflight-brand', modeAssets.ready, modeAssets.required ? `已绑定 · ${consistency}%` : `一致性 ${consistency}%`, modeAssets.required ? '缺少资产' : '待加载');
  setText('preflight-status', isReady ? '可创建' : (mode?.apiModel && !apiReady ? '接口未就绪' : '需补充'));
  setText('preflight-note', isReady ? '提交后将在当前页面实时展示生成进度和结果。' : (mode?.apiModel && !apiReady ? (kieApiHealth.checked ? '请先在服务端配置 KIE_API_KEY。' : '正在检查 Kie.ai 接口状态。') : '补齐标记项后再提交，可降低生成返工与渠道退回风险。'));
  const submitLabel = document.getElementById('create-submit-label');
  if (submitLabel) submitLabel.textContent = isReady
    ? (isProductDetailDemo ? `创建 ${candidates} 张模拟演示结果` : mode?.apiModel ? `调用 ${kieModelOption(kieModelId).label} 生成 ${candidates} 张` : `开始生成 ${candidates} 张候选`)
    : (mode?.apiModel && !apiReady ? (kieApiHealth.checked ? 'Kie.ai 接口未配置' : '正在检查 Kie.ai 接口') : '请先完成必填项');
  const submitButton = document.querySelector('[data-action="submit-page-task"]');
  if (submitButton) submitButton.disabled = !isReady;
  updateCompletePromptPreview();
  refreshIcons(document.getElementById('create-page-form'));
}

function workflowStep(icon, index, title, note, owner, review = false) {
  return `<div class="workflow-step ${review ? 'is-review' : ''}"><span class="workflow-index">${index}</span><span class="workflow-icon"><i data-lucide="${icon}"></i></span><span class="workflow-copy"><strong>${title}</strong><small>${note}</small></span><span class="workflow-owner">${owner}</span></div>`;
}

function renderSourcePicker(compact = false) {
  const products = selectedCreateProducts();
  if (!products.length) return `<div class="template-asset-note"><i data-lucide="package-open"></i><span>未关联单品，本任务将不携带商品源图。</span></div>`;
  const selectedIds = state.selectedSourceIds.length ? state.selectedSourceIds : products.flatMap(productSourceIds);
  if (!selectedIds.length) return `<button type="button" class="drop-zone" data-action="upload-source"><span><i data-lucide="cloud-upload"></i><strong>选择商品正面源图</strong><span>${compact ? '请先在后台品牌资产库为当前 SKU 维护源图' : '请在后台品牌资产库上传或绑定商品源图'}</span></span></button>`;
  return `<button type="button" class="source-selection is-governed-source" data-action="upload-source"><span class="source-thumbs">${products.map(product => `<img src="${product.image}" alt="${product.name}源图" />`).join('')}</span><span class="source-selection-copy"><strong>已关联 ${products.length} 个单品白底源图</strong><small>${products.map(product => product.sku).join('、')} · 共 ${selectedIds.length} 个源文件</small></span><i data-lucide="circle-check"></i></button>`;
}

function renderOriginalUpload(prefix = 'task') {
  const images = Array.isArray(state.originalImages) ? state.originalImages : [];
  const names = Array.isArray(state.originalImageNames) ? state.originalImageNames : [];
  const views = images.map((_, index) => state.originalImageViews?.[index] || inferProductReferenceView(names[index], index));
  const inputId = `${prefix}-original-images`;
  const isWhiteTask = prefix === 'task' && activeCreateMode()?.id === 'white';
  const hasBackReference = views.includes('back');
  return `<div class="original-upload" data-original-upload-field="${prefix}">
    <input id="${inputId}" class="original-upload-input" type="file" accept="image/jpeg,image/png,image/webp" multiple data-original-upload="${prefix}" />
    ${images.length ? `<div class="original-upload-filled"><span class="original-preview-grid">${images.slice(0, 2).map((image, index) => `<img src="${image}" alt="上传原图 ${index + 1}" />`).join('')}${images.length > 2 ? `<em>+${images.length - 2}</em>` : ''}</span><span class="original-upload-copy"><strong>已上传 ${images.length} / ${MAX_ORIGINAL_IMAGES} 张</strong><small>请确认每张图片的真实视角，背面图会优先使用“背面参考”。</small></span><div class="original-upload-actions">${images.length < MAX_ORIGINAL_IMAGES ? `<label class="original-upload-add" for="${inputId}"><i data-lucide="plus"></i>继续添加</label>` : ''}<button type="button" class="original-upload-clear" data-action="clear-original-images" data-prefix="${prefix}">清空</button></div></div><div class="original-reference-view-grid">${images.map((image, index) => `<label><img src="${image}" alt="${escapeHtml(names[index] || `上传原图 ${index + 1}`)}" /><span><strong>${escapeHtml(names[index] || `上传原图 ${index + 1}`)}</strong><select data-original-image-view-index="${index}" aria-label="设置${escapeHtml(names[index] || `上传原图 ${index + 1}`)}的参考视角">${PRODUCT_REFERENCE_VIEW_OPTIONS.map(option => `<option value="${option.id}" ${option.id === views[index] ? 'selected' : ''}>${option.label}</option>`).join('')}</select></span></label>`).join('')}</div>${isWhiteTask ? `<div class="white-back-reference-status ${hasBackReference ? 'is-ready' : 'is-warning'}"><i data-lucide="${hasBackReference ? 'circle-check' : 'triangle-alert'}"></i><span><strong>${hasBackReference ? '已提供明确背面参考' : '未提供背面参考，背面只能保守推断'}</strong><small>${hasBackReference ? '生成背面时会把该图排在参考图第一位，并锁定真实后背结构。' : '若背部绗线、帽子连接、Logo 或结构与正面不同，请补充并标记一张背面参考图。'}</small></span></div>` : ''}` : `<label class="original-upload-label" for="${inputId}"><span class="original-upload-icon"><i data-lucide="image-up"></i></span><span class="original-upload-copy"><strong>上传原图</strong><small>可一次选择多张，最多 ${MAX_ORIGINAL_IMAGES} 张。白底三视图建议至少上传并标注正面、侧面和背面参考。</small></span><i data-lucide="chevron-right"></i></label>${isWhiteTask ? '<div class="white-back-reference-status is-warning"><i data-lucide="triangle-alert"></i><span><strong>单品库当前只有正面源图</strong><small>背面结构将由模型推断；需要准确背面时，请补充真实背面参考。</small></span></div>' : ''}`}
  </div>`;
}

function referenceUploadGroupsForMode(mode = activeCreateMode()) {
  return mode?.id === 'white' ? WHITE_REFERENCE_UPLOAD_GROUPS : REFERENCE_UPLOAD_GROUPS;
}

function referenceUploadGroup(groupId, mode = activeCreateMode()) {
  return referenceUploadGroupsForMode(mode).find(item => item.id === groupId)
    || REFERENCE_UPLOAD_GROUPS.find(item => item.id === groupId);
}

function renderReferenceUploadGroups(prefix = 'task', task = activeCreateTask(), products = selectedCreateProducts()) {
  const assets = normalizeReferenceAssets(state.referenceAssets, state.originalImages, state.originalImageNames, state.originalImageViews);
  const mode = activeCreateMode();
  const groups = referenceUploadGroupsForMode(mode);
  const isWhiteWorkflow = mode?.id === 'white';
  const garmentReady = isWhiteWorkflow ? assets.garment.length === 1 : assets.garment.length > 0 || products.some(product => Boolean(product.image));
  const total = groups.reduce((sum, group) => sum + (assets[group.id]?.length || 0), 0);
  const readyLabel = assets.garment.length
    ? `${isWhiteWorkflow ? '主图' : '衣服原图'}已就绪 · 共 ${total} 张参考`
    : products.some(product => Boolean(product.image))
      ? (isWhiteWorkflow ? '仍需上传主图' : '已关联单品库源图')
      : `还差${isWhiteWorkflow ? '主图' : '衣服原图'}`;
  return `<section class="reference-upload-section full" data-reference-upload-section aria-labelledby="reference-upload-title">
    <div class="reference-upload-head"><span class="reference-upload-icon"><i data-lucide="folders"></i></span><div><h3 id="reference-upload-title">${isWhiteWorkflow ? '上传商品参考' : '分组上传参考资料'}</h3><p>${isWhiteWorkflow ? '主图必须上传，帽子和其他细节按需补充。生成和每次修复都会把主图作为版型与颜色的最高依据。' : '按资料职责上传，模型更容易保持衣服结构和标识。只有“衣服原图”是必填，细节、Logo、材质图都可以稍后补充。'}</p></div><span class="reference-upload-status ${garmentReady ? 'is-ready' : 'is-required'}"><i data-lucide="${garmentReady ? 'circle-check' : 'circle-alert'}"></i>${readyLabel}</span></div>
    <div class="reference-upload-grid ${isWhiteWorkflow ? 'is-white-workflow' : ''}">${groups.map(group => {
      const items = assets[group.id] || [];
      const visibleItems = items.slice(0, group.max);
      const isRequired = ['必填', '必传'].includes(group.badge);
      const linkedSource = !isWhiteWorkflow && group.id === 'garment' && !items.length && products.some(product => Boolean(product.image));
      const inputId = `${prefix}-reference-${group.id}`;
      return `<article class="reference-upload-card ${isRequired ? 'is-required' : ''} ${visibleItems.length || linkedSource ? 'is-ready' : ''}" data-reference-group="${group.id}">
        <header><span class="reference-upload-card-icon"><i data-lucide="${group.icon}"></i></span><div><strong>${group.label}</strong><span class="reference-upload-badge ${isRequired ? 'is-required' : ''}">${group.badge}</span></div><span class="reference-upload-count">${items.length}/${group.max}</span></header>
        <p>${group.description}</p>
        ${linkedSource ? `<div class="reference-linked-source"><i data-lucide="package-check"></i><span><strong>已关联单品库源图</strong><small>${products.map(product => escapeHtml(product.sku || product.name)).join('、')}</small></span></div>` : ''}
        ${visibleItems.length ? `<div class="reference-asset-list">${visibleItems.map((item, index) => `<figure><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" /><figcaption><span title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</span>${group.id === 'garment' && !isWhiteWorkflow ? `<select data-reference-garment-view-index="${index}" aria-label="设置${escapeHtml(item.name)}的参考视角">${PRODUCT_REFERENCE_VIEW_OPTIONS.map(option => `<option value="${option.id}" ${option.id === item.view ? 'selected' : ''}>${option.label}</option>`).join('')}</select>` : `<small>${group.id === 'garment' ? '版型与颜色主依据' : '局部参考'}</small>`}</figcaption><button type="button" class="reference-asset-remove" data-action="remove-reference-asset" data-group="${group.id}" data-index="${index}" aria-label="移除${escapeHtml(item.name)}"><i data-lucide="x"></i></button></figure>`).join('')}</div>` : `<div class="reference-upload-empty"><i data-lucide="${group.icon}"></i><span>${linkedSource ? '已使用单品库源图' : `等待${group.label}`}</span></div>`}
        <footer><small>${group.note}</small><label class="reference-upload-button ${items.length >= group.max ? 'is-disabled' : ''}" for="${inputId}"><i data-lucide="${items.length >= group.max ? 'circle-check' : 'upload'}"></i>${items.length >= group.max ? '已上传' : items.length ? '继续添加' : `上传${group.label}`}<input id="${inputId}" type="file" accept="image/jpeg,image/png,image/webp" ${group.max > 1 ? 'multiple' : ''} data-reference-upload="${group.id}" ${items.length >= group.max ? 'disabled' : ''} /></label>${items.length ? `<button type="button" class="reference-upload-clear" data-action="clear-reference-group" data-group="${group.id}">清空</button>` : ''}</footer>
      </article>`;
    }).join('')}</div>
    <div class="reference-upload-tip"><i data-lucide="lightbulb"></i><span><strong>${isWhiteWorkflow ? '传图原则' : '推荐顺序'}</strong>${isWhiteWorkflow ? '先只传一张最清楚的正面主图。只有帽子内衬、口袋、绗线或材质看不清时，再补对应局部图，避免多图互相污染。' : '先上传 1 张正面衣服原图，再补充能看清口袋、Logo 或材质的局部图；上传后可在缩略图下方标记正面、侧面或背面。'}</span></div>
  </section>`;
}

function renderReview() {
  const typeMatches = item => state.reviewType === '全部图片类型' || (state.reviewType === '详情图' ? item.type.includes('详情') : item.type.includes(state.reviewType.replace('图', '')));
  const visibleItems = reviewItems.filter(item => item.reviewStatus === state.reviewFilter && typeMatches(item));
  if (state.reviewSort === '按创建时间') visibleItems.reverse();
  const selected = visibleItems.find(item => item.id === state.selectedReview) || visibleItems[0];
  if (selected && state.selectedReview !== selected.id) state.selectedReview = selected.id;
  const candidates = selected?.candidates || [];
  const candidateIndex = candidates.length ? Math.min(state.reviewCandidateIndex, candidates.length - 1) : 0;
  const candidate = candidates[candidateIndex];
  const linkedTask = selected ? taskItems.find(task => task.id === selected.taskId) : null;
  const reviewAllowed = !linkedTask || canReviewTask(linkedTask);
  const reviewCounts = reviewItems.reduce((counts, item) => { counts[item.reviewStatus] = (counts[item.reviewStatus] || 0) + 1; return counts; }, { '待审核': 0, '已通过': 0, '已驳回': 0 });
  root.innerHTML = `
    ${pageHeader('审核中心', '对照源图和 AI 结果，集中处理商品真实性与视觉质量', `<button class="btn" data-action="review-rules"><i data-lucide="shield-check"></i>审核规则</button>`)}
    <div class="view-toolbar">
      <div class="segmented" role="tablist">
        ${['待审核', '已通过', '已驳回'].map(label => `<button class="segment ${state.reviewFilter === label ? 'is-active' : ''}" data-action="review-filter" data-filter="${label}">${label} ${reviewCounts[label]}</button>`).join('')}
      </div>
      <div class="filter-row"><select id="review-type" class="filter-select"><option ${state.reviewType === '全部图片类型' ? 'selected' : ''}>全部图片类型</option><option ${state.reviewType === '白底图' ? 'selected' : ''}>白底图</option><option ${state.reviewType === '主图' ? 'selected' : ''}>主图</option><option ${state.reviewType === '详情图' ? 'selected' : ''}>详情图</option></select><select id="review-sort" class="filter-select"><option ${state.reviewSort === '按优先级排序' ? 'selected' : ''}>按优先级排序</option><option ${state.reviewSort === '按创建时间' ? 'selected' : ''}>按创建时间</option></select></div>
    </div>
    ${selected ? `<div class="review-workspace">
      <div class="queue-list">
        ${visibleItems.map(item => `<button class="queue-card ${item.id === selected.id ? 'is-selected' : ''}" data-action="select-review" data-id="${item.id}"><span class="thumb"><img src="${item.image}" alt="${item.name} 缩略图" /></span><span><strong>${item.name}</strong><span>${item.sku} · ${item.type} · ${item.time}</span></span><span class="queue-count">${item.count} 张</span></button>`).join('')}
      </div>
      <section class="preview-panel">
        <div class="preview-top"><div><h2>${selected.name}</h2><p>${selected.sku} · ${selected.type}</p></div><div class="preview-meta">批次 ${selected.batch || '历史批次'}<br />候选 ${String(candidateIndex + 1).padStart(2, '0')} / ${String(candidates.length).padStart(2, '0')}</div></div>
        <div class="compare-grid">
          <div class="compare-card"><img src="${selected.image}" alt="商品源图" /><div class="compare-label"><strong>商品源图</strong><span>已确认</span></div></div>
          <div class="compare-card"><img src="${candidate?.image || selected.generated}" alt="AI 生成候选图 ${candidateIndex + 1}" /><div class="compare-label"><strong>AI 候选图 ${String(candidateIndex + 1).padStart(2, '0')}</strong>${status(candidate?.status || '待审核', candidate?.status === '已通过' ? 'is-approved' : candidate?.status === '已驳回' ? 'is-rejected' : 'is-pending')}</div></div>
        </div>
        <div class="candidate-strip" aria-label="候选图列表">${candidates.map((item, index) => `<button class="candidate-thumb ${index === candidateIndex ? 'is-active' : ''} ${item.status === '已通过' ? 'is-approved' : item.status === '已驳回' ? 'is-rejected' : ''}" data-action="select-candidate" data-index="${index}" title="候选 ${index + 1}，${item.status}"><img src="${item.image}" alt="候选图 ${index + 1}" /><span>${String(index + 1).padStart(2, '0')}</span></button>`).join('')}</div>
        <div class="preview-fields">
          <div class="field-chip"><span>使用模板</span><strong>${selected.template}</strong></div>
          <div class="field-chip"><span>生成模型</span><strong>${selected.model}</strong></div>
          <div class="field-chip"><span>质量评分</span><strong>${candidate?.score || selected.machineScore || 94} / 100</strong></div>
          <div class="field-chip"><span>风险等级</span><strong>${linkedTask?.riskLevel || '低风险'}${linkedTask?.riskReasons?.length ? ` · ${linkedTask.riskReasons.join('、')}` : ''}</strong></div>
        </div>
        <div class="review-handoff"><i data-lucide="badge-check"></i><span>质量审核通过后，任务将进入品牌视觉负责人发布授权，不会直接对外交付。</span></div>
        ${reviewAllowed ? '' : `<div class="review-permission-note"><i data-lucide="shield-alert"></i><span>该任务要求超级管理员审核，当前账号只能查看。</span></div>`}
        <div class="review-actions">
          <button class="btn btn-quiet" data-action="previous-candidate" ${candidateIndex === 0 ? 'disabled' : ''}><i data-lucide="chevron-left"></i>上一张</button>
          <button class="btn btn-quiet" data-action="next-candidate" ${candidateIndex === candidates.length - 1 ? 'disabled' : ''}>下一张<i data-lucide="chevron-right"></i></button>
          <span class="spacer"></span>
          ${state.reviewFilter === '待审核' ? `<button class="btn btn-danger" data-action="reject" ${reviewAllowed ? '' : 'disabled'}><i data-lucide="x"></i>驳回此图</button><button class="btn btn-primary" data-action="approve" ${reviewAllowed ? '' : 'disabled'}><i data-lucide="check"></i>通过此图</button>` : `<button class="btn btn-primary" data-action="return-pending" ${reviewAllowed ? '' : 'disabled'}><i data-lucide="rotate-ccw"></i>重新审核</button>`}
        </div>
      </section>
    </div>` : `<div class="empty-panel"><div><span class="empty-icon"><i data-lucide="scan-eye"></i></span><h2>${state.reviewFilter}列表为空</h2><p>当前没有需要处理的内容，可以切换其他审核状态。</p><button class="btn" data-action="review-filter" data-filter="待审核">查看待审核</button></div></div>`}`;
}

function assetDeliveryTone(label) {
  return label === '已交付' ? 'is-approved' : label === '已归档' ? 'is-processing' : 'is-pending';
}

function getFilteredAssets() {
  const term = state.assetSearch.trim().toLowerCase();
  let shown = [...assetItems];
  if (state.assetQuick === '今日生成') shown = shown.filter(item => `${item.time}`.includes('今天') || `${item.time}`.includes('刚刚'));
  if (state.assetQuick === '待交付' || state.assetQuick === '已交付') shown = shown.filter(item => item.deliveryStatus === state.assetQuick);
  if (state.assetQuick === '收藏') shown = shown.filter(item => item.favorite);
  if (state.assetFilter !== '全部类型') shown = shown.filter(item => item.type === state.assetFilter);
  if (state.assetChannel !== '全部渠道') shown = shown.filter(item => item.channel === state.assetChannel);
  if (state.assetDelivery !== '全部交付状态') shown = shown.filter(item => item.deliveryStatus === state.assetDelivery);
  if (term) shown = shown.filter(item => `${item.title} ${item.sku} ${item.taskId} ${item.batch} ${item.reviewId} ${item.channel} ${item.template}`.toLowerCase().includes(term));
  if (state.assetSort === '使用次数') shown = [...shown].sort((a, b) => b.usage - a.usage);
  if (state.assetSort === '生成时间') shown = [...shown].reverse();
  return shown;
}

function renderAssetLibraryTabs() {
  return `<div class="asset-library-tabs segmented" role="tablist" aria-label="资产库类型"><button class="segment ${state.assetLibrary === 'deliveries' ? 'is-active' : ''}" data-action="asset-library" data-library="deliveries"><i data-lucide="package-check"></i>渠道成品</button><button class="segment ${state.assetLibrary === 'brand' ? 'is-active' : ''}" data-action="asset-library" data-library="brand"><i data-lucide="package-plus"></i>品牌资产库</button></div>`;
}

function getFilteredBrandProducts() {
  const term = state.brandProductSearch.trim().toLowerCase();
  return availableBrandProducts().filter(product => {
    const matchesCategory = state.brandProductCategory === '全部类型' || (product.category || '未分类') === state.brandProductCategory;
    const matchesSearch = !term || `${product.name} ${product.sku} ${product.color} ${product.category} ${product.season}`.toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });
}

function brandProductCard(product) {
  const sourceCount = productSourceIds(product).length;
  return `<article class="brand-product-card"><div class="brand-product-image"><img src="${escapeHtml(product.image || images.lime)}" alt="${escapeHtml(product.name)} 商品源图" /><span><i data-lucide="shield-check"></i>已绑定源图</span></div><div class="brand-product-body"><div><strong>${escapeHtml(product.name)}</strong><span>${escapeHtml(product.sku)}</span></div><p>${escapeHtml(product.color || '未设置颜色')} · ${escapeHtml(product.category || '未设置品类')} · ${escapeHtml(product.season || '未设置季节')}</p><footer><small><i data-lucide="image"></i>${sourceCount} 张源图</small><button class="btn btn-sm" data-action="use-brand-product" data-id="${escapeHtml(product.id)}">选择单品<i data-lucide="arrow-right"></i></button></footer></div></article>`;
}

function renderBrandProductLibrary() {
  const availableProducts = availableBrandProducts();
  const categories = [...new Set(availableProducts.map(product => product.category || '未分类'))];
  const preferredCategories = ['儿童上装', '儿童下装', '儿童马甲', '儿童配件'];
  const sortedCategories = [
    ...preferredCategories.filter(category => categories.includes(category)),
    ...categories.filter(category => !preferredCategories.includes(category)).sort((a, b) => a.localeCompare(b, 'zh-CN'))
  ];
  if (state.brandProductCategory !== '全部类型' && !sortedCategories.includes(state.brandProductCategory)) state.brandProductCategory = '全部类型';
  const products = getFilteredBrandProducts();
  const term = state.brandProductSearch.trim().toLowerCase();
  const matchingSearchProducts = availableProducts.filter(product => !term || `${product.name} ${product.sku} ${product.color} ${product.category} ${product.season}`.toLowerCase().includes(term));
  const categoryLabel = category => category === '全部类型' || category === '未分类' ? category : category.replace(/^儿童/, '');
  root.innerHTML = `
    ${pageHeader('单品与成品', '从单品库查看真实源图，或追溯已生成的渠道交付成品', `<button class="btn btn-primary" data-action="open-create"><i data-lucide="plus"></i>新建任务</button>`)}
    ${renderAssetLibraryTabs()}
    <div class="brand-product-toolbar"><div><h2>可选品牌单品</h2><p>单品、SKU、商品属性和真实性源图由后台统一配置。</p></div><label class="compact-search"><i data-lucide="search"></i><input id="brand-product-search" type="search" value="${escapeHtml(state.brandProductSearch)}" placeholder="搜索商品、SKU、颜色或品类" /></label></div>
    <div class="brand-product-filter-row"><div class="brand-product-type-tabs" role="tablist" aria-label="按单品类型筛选">${['全部类型', ...sortedCategories].map(category => { const count = category === '全部类型' ? matchingSearchProducts.length : matchingSearchProducts.filter(product => (product.category || '未分类') === category).length; const isActive = state.brandProductCategory === category; return `<button class="brand-product-type ${isActive ? 'is-active' : ''}" type="button" role="tab" aria-selected="${isActive}" data-action="brand-product-category" data-category="${escapeHtml(category)}"><span>${escapeHtml(categoryLabel(category))}</span><strong>${count}</strong></button>`; }).join('')}</div><span class="brand-product-filter-note">按类型快速定位适合本次生成的单品</span></div>
    ${products.length ? `<div class="brand-product-grid">${products.map(brandProductCard).join('')}</div>` : `<div class="empty-panel"><div><span class="empty-icon"><i data-lucide="package-x"></i></span><h2>没有匹配的品牌单品</h2><p>请调整类型或搜索条件，或由管理员在后台新增并启用单品。</p><button class="btn" data-action="reset-brand-product-search"><i data-lucide="rotate-ccw"></i>重置筛选</button></div></div>`}`;
}

function renderAssets() {
  if (state.assetLibrary === 'brand') return renderBrandProductLibrary();
  const shown = getFilteredAssets();
  const approved = assetItems;
  const quickViews = ['全部成品', '待交付', '已交付'];
  if (!quickViews.includes(state.assetQuick)) state.assetQuick = '全部成品';
  const typeTabs = ['全部类型', '白底图', '主图', '详情图', '场景图', '活动图'];
  const channels = ['全部渠道', ...new Set(approved.map(item => item.channel).filter(Boolean))];
  const quickCount = label => label === '全部成品' ? approved.length : approved.filter(item => item.deliveryStatus === label).length;
  root.innerHTML = `
    ${pageHeader('单品与成品', '查看渠道交付包，追溯生成字段并完成交付确认', `<button class="btn" data-action="export-assets"><i data-lucide="package-check"></i>导出当前结果</button><button class="btn btn-primary" data-action="open-create"><i data-lucide="plus"></i>新建任务</button>`)}
    ${renderAssetLibraryTabs()}
    <div class="asset-filter-stack">
      <div class="asset-quick-views">${quickViews.map(label => `<button class="asset-quick ${state.assetQuick === label ? 'is-active' : ''}" data-action="asset-quick" data-filter="${label}"><span>${label}</span><strong>${quickCount(label)}</strong></button>`).join('')}</div>
      <div class="view-toolbar asset-toolbar">
        <div class="filter-row">
          <label class="compact-search"><i data-lucide="search"></i><input id="asset-search" type="search" value="${escapeHtml(state.assetSearch)}" placeholder="商品、SKU、任务号、批次、审核号" /></label>
          <select id="asset-type" class="filter-select" aria-label="图片类型筛选">${typeTabs.map(tab => `<option ${state.assetFilter === tab ? 'selected' : ''}>${tab}</option>`).join('')}</select>
          <select id="asset-channel" class="filter-select" aria-label="渠道筛选">${channels.map(channel => `<option ${state.assetChannel === channel ? 'selected' : ''}>${channel}</option>`).join('')}</select>
        </div>
      </div>
      <div class="asset-result-line"><span>当前显示 <strong>${shown.length}</strong> 个成品</span><button data-action="reset-asset-filters">清除筛选</button></div>
    </div>
    ${shown.length ? `<div class="asset-grid ${state.assetView === 'list' ? 'is-list' : ''}">${shown.map(assetCard).join('')}</div>` : `<div class="empty-panel"><div><span class="empty-icon"><i data-lucide="archive-x"></i></span><h2>没有匹配的成品资产</h2><p>可以清除筛选，或新建任务生成新的渠道交付包。</p><button class="btn" data-action="reset-asset-filters"><i data-lucide="rotate-ccw"></i>重置筛选</button></div></div>`}`;
}

function renderShooting() {
  const tabs = [
    ['数字模特', 'users-round', modelItems],
    ['姿势库', 'accessibility', poseItems],
    ['场景库', 'image', sceneItems]
  ];
  const active = tabs.find(([name]) => name === state.shootingTab) || tabs[0];
  const [tabName, tabIcon, source] = active;
  const ageOptions = ['全部年龄段', '3-6 岁', '7-10 岁', '11-14 岁'];
  const term = state.shootingSearch.trim().toLowerCase();
  const shown = source.filter(item => {
    const ageMatches = !item.ageGroup || state.shootingAge === '全部年龄段' || item.ageGroup === state.shootingAge || item.ageGroup === '全年龄段';
    const text = `${item.name} ${item.code || ''} ${item.style || ''} ${item.type || ''}`.toLowerCase();
    return ageMatches && (!term || text.includes(term));
  });
  const enabledCount = modelItems.filter(item => item.status === '已启用').length;
  const totalUses = source.reduce((sum, item) => sum + Number(item.usage || 0), 0);
  root.innerHTML = `
    ${pageHeader('拍摄资产', '沉淀可控的数字模特、姿势与场景，让每次视觉生产保持稳定可复用', `<button class="btn" data-action="shooting-reset"><i data-lucide="rotate-ccw"></i>重置筛选</button><button class="btn btn-primary" data-action="open-create"><i data-lucide="plus"></i>新建任务</button>`)}
    <section class="shooting-summary" aria-label="拍摄资产概览">
      <div><span><i data-lucide="users-round"></i></span><p>已启用数字模特<strong>${enabledCount} 位</strong></p></div>
      <div><span><i data-lucide="accessibility"></i></span><p>标准姿势资产<strong>${poseItems.length} 组</strong></p></div>
      <div><span><i data-lucide="image"></i></span><p>可用拍摄场景<strong>${sceneItems.length} 个</strong></p></div>
      <div><span><i data-lucide="repeat-2"></i></span><p>${tabName}累计复用<strong>${totalUses} 次</strong></p></div>
    </section>
    <div class="shooting-toolbar">
      <div class="segmented shooting-tabs">${tabs.map(([name, icon, items]) => `<button class="segment ${state.shootingTab === name ? 'is-active' : ''}" data-action="shooting-tab" data-tab="${name}"><i data-lucide="${icon}"></i>${name}<span>${items.length}</span></button>`).join('')}</div>
      <div class="shooting-controls">
        ${tabName !== '场景库' ? `<select id="shooting-age" class="filter-select" aria-label="按年龄段筛选">${ageOptions.map(option => `<option ${option === state.shootingAge ? 'selected' : ''}>${option}</option>`).join('')}</select>` : ''}
        <label class="compact-search"><i data-lucide="search"></i><input id="shooting-search" type="search" value="${state.shootingSearch}" placeholder="搜索${tabName}" /></label>
      </div>
    </div>
    <div class="shooting-result-line"><span>当前显示 <strong>${shown.length}</strong> 个${tabName}</span><span>全部资产均为 Demo 内置的 AI 虚拟素材</span></div>
    ${shown.length ? `<div class="shooting-grid">${shown.map(item => shootingCard(item, tabName)).join('')}</div>` : `<div class="empty-panel"><div><span class="empty-icon"><i data-lucide="search-x"></i></span><h2>没有匹配的${tabName}</h2><p>可以调整年龄段筛选或清除搜索词后重新查看。</p><button class="btn" data-action="shooting-reset"><i data-lucide="rotate-ccw"></i>重置筛选</button></div></div>`}`;
}

function shootingCard(item, tabName) {
  const kindClass = tabName === '数字模特' ? 'is-model' : '';
  const title = tabName === '数字模特' ? `${item.name} · ${item.code}` : item.name;
  const details = tabName === '数字模特'
    ? `${item.ageGroup} · ${item.gender} · ${item.style}`
    : tabName === '姿势库'
      ? `${item.ageGroup} · ${item.type}`
      : `${item.type} · ${item.ratio}`;
  const note = item.note || `${item.poseCount} 组可控姿势，可用于标准商品拍摄。`;
  const actionLabel = tabName === '数字模特' ? '带入任务' : '复用资产';
  return `<article class="shooting-card ${kindClass}">
    <div class="shooting-preview"><img src="${item.image}" alt="${title}" />${item.favorite ? '<span class="shooting-favorite"><i data-lucide="star"></i></span>' : ''}</div>
    <div class="shooting-card-body"><div class="shooting-card-title"><div><strong>${title}</strong><span>${details}</span></div>${status(item.status, item.status === '已启用' ? 'is-approved' : 'is-processing')}</div>
    <p>${note}</p><div class="shooting-card-foot"><span>已复用 ${item.usage} 次</span><div>${tabName === '数字模特' ? `<button class="shooting-icon-action ${item.favorite ? 'is-active' : ''}" data-action="shooting-favorite" data-id="${item.id}" title="${item.favorite ? '取消收藏' : '收藏'}"><i data-lucide="star"></i></button>` : ''}<button class="link-button" data-action="shooting-use" data-kind="${tabName}" data-id="${item.id}">${actionLabel}<i data-lucide="arrow-right"></i></button></div></div></div>
  </article>`;
}

function assetCard(item) {
  const id = escapeHtml(item.id);
  return `<article class="asset-card"><button class="asset-image" data-action="asset-detail" data-id="${id}" aria-label="查看 ${escapeHtml(item.title)} 详情"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" /><span class="asset-badge">${status(escapeHtml(item.deliveryStatus), assetDeliveryTone(item.deliveryStatus))}</span></button><div class="asset-content"><div class="asset-title-line"><strong>${escapeHtml(item.title)}</strong>${item.favorite ? '<i data-lucide="star" aria-label="已收藏"></i>' : ''}</div><p>${escapeHtml(item.sku)} · ${escapeHtml(item.ratio)} · ${escapeHtml(item.format)}</p><div class="asset-list-meta"><span>${escapeHtml(item.channel)}</span><span>${escapeHtml(item.template)}</span><span>${escapeHtml(item.batch || '历史批次')}</span></div><div class="asset-foot"><span>${escapeHtml(item.time)}生成</span><div class="asset-actions"><button class="${item.favorite ? 'is-favorite' : ''}" title="${item.favorite ? '取消收藏' : '收藏'}" data-action="favorite" data-id="${id}"><i data-lucide="star"></i></button><button title="查看血缘详情" data-action="asset-detail" data-id="${id}"><i data-lucide="waypoints"></i></button><button title="下载并标记交付" data-action="download" data-id="${id}"><i data-lucide="download"></i></button></div></div></div></article>`;
}

function assetSnapshotHtml(asset) {
  const snapshot = asset.fieldSnapshot || {};
  const fields = [['图片类型', snapshot.type || asset.type], ['模板', snapshot.template || asset.template], ['本次渠道包', asset.channel], ['任务渠道', (snapshot.targetChannels || [snapshot.channel || asset.channel]).join('、')], ['商品源图', (snapshot.sourceIds || asset.sourceIds || []).join(', ') || '未记录'], ['数字模特', snapshot.digitalModelName || '未使用'], ['指定穿搭', snapshot.stylingReferenceName || '未使用'], ['姿势资产', snapshot.poseName || '未使用'], ['场景资产', snapshot.sceneAssetName || snapshot.scene || '未使用'], ['画布规格', `${snapshot.ratio || asset.ratio} · ${snapshot.dimensions || asset.dimensions}`], ['构图', snapshot.composition || '正面居中'], ['工作流', snapshot.workflow || '全渠道主图变体'], ['交付策略', snapshot.reviewPolicy || '生成完成后直接进入交付确认'], ['风险等级', snapshot.riskLevel || '低风险']];
  const sellingPoints = Array.isArray(snapshot.sellingPoints) ? snapshot.sellingPoints.filter(Boolean) : [];
  if (sellingPoints.length) fields.splice(10, 0, ['自定义卖点', sellingPoints.join(' / ')]);
  return fields.map(([label, value]) => `<div><dt>${label}</dt><dd>${escapeHtml(value)}</dd></div>`).join('');
}

function openAssetDrawer(assetId) {
  const asset = assetItems.find(item => item.id === assetId);
  if (!asset) return;
  const linkedTask = taskItems.find(task => task.id === asset.taskId);
  const sourceImage = asset.sourceImage || linkedTask?.image || asset.image;
  modalRoot.innerHTML = `<div class="drawer-backdrop" data-action="close-modal"><aside class="task-drawer asset-drawer" role="dialog" aria-modal="true" aria-labelledby="asset-drawer-title" data-modal-content>
    <header class="drawer-head"><div><span class="drawer-kicker">成品资产 · ${asset.id.toUpperCase()}</span><h2 id="asset-drawer-title">${asset.title}</h2><p>${asset.sku} · ${asset.channel}</p></div><button class="modal-close" data-action="close-modal" title="关闭详情" aria-label="关闭详情"><i data-lucide="x"></i></button></header>
    <div class="drawer-body">
      <div class="asset-lineage-visuals"><figure><img src="${sourceImage}" alt="${asset.title} 商品源图" /><figcaption><strong>商品源图</strong><span>${asset.sourceIds?.length || 1} 个源文件</span></figcaption></figure><figure><img src="${asset.image}" alt="${asset.title} 生成成品" /><figcaption><strong>渠道交付成品</strong>${status(asset.deliveryStatus, assetDeliveryTone(asset.deliveryStatus))}</figcaption></figure></div>
      <section class="drawer-section"><div class="drawer-section-title"><h3>资产血缘</h3>${linkedTask ? `<button class="link-button" data-action="locate-asset-task" data-id="${asset.id}">定位原任务<i data-lucide="arrow-up-right"></i></button>` : '<span>历史归档记录</span>'}</div><dl class="task-detail-grid lineage-grid"><div><dt>任务号</dt><dd>${asset.taskId || '历史任务'}</dd></div><div><dt>批次号</dt><dd>${asset.batch || '历史批次'}</dd></div><div><dt>渠道交付包</dt><dd>${asset.channel}</dd></div><div><dt>图片规格</dt><dd>${asset.ratio} · ${asset.dimensions}</dd></div><div><dt>生成时间</dt><dd>${asset.time}</dd></div><div><dt>交付状态</dt><dd>${asset.deliveryStatus}</dd></div><div><dt>归档状态</dt><dd>${asset.archiveState || '已归档'}</dd></div><div><dt>生成模型</dt><dd>${asset.model}</dd></div></dl></section>
      <section class="drawer-section"><div class="drawer-section-title"><h3>生成字段快照</h3><span>提交后锁定</span></div><dl class="task-detail-grid snapshot-grid">${assetSnapshotHtml(asset)}</dl></section>
      <section class="drawer-section"><div class="drawer-section-title"><h3>生成、交付与归档</h3><span>生成评分 ${asset.machineScore} / 100</span></div><ol class="task-timeline"><li class="is-done"><span></span><div><strong>AI 生成完成</strong><small>${asset.model}</small></div></li><li class="is-done"><span></span><div><strong>渠道交付包已生成</strong><small>${asset.channel} · ${asset.dimensions}</small></div></li><li class="${asset.deliveryStatus === '已交付' ? 'is-done' : 'is-current'}"><span></span><div><strong>${asset.deliveryStatus === '已交付' ? '渠道交付完成并归档' : '等待交付确认归档'}</strong><small>${asset.batch || asset.channel}</small></div></li></ol></section>
    </div>
    <footer class="drawer-foot asset-drawer-actions"><button class="btn" data-action="favorite" data-id="${asset.id}" title="${asset.favorite ? '取消收藏' : '收藏'}"><i data-lucide="star"></i>${asset.favorite ? '取消收藏' : '收藏'}</button><button class="btn" data-action="reuse-asset" data-id="${asset.id}"><i data-lucide="copy-plus"></i>同款新建</button>${asset.deliveryStatus !== '已交付' ? `<button class="btn" data-action="deliver-asset" data-id="${asset.id}"><i data-lucide="send"></i>标记已交付</button>` : ''}<button class="btn btn-primary" data-action="download" data-id="${asset.id}"><i data-lucide="download"></i>下载成品</button></footer>
  </aside></div>`;
  refreshIcons();
}

function renderTemplates() {
  const counts = { '全部模板': templateItems.length, '已启用': templateItems.filter(item => item.status === '已启用').length, '草稿': templateItems.filter(item => item.status === '草稿').length };
  const shown = templateItems.filter(item => (state.templateFilter === '全部模板' || item.status === state.templateFilter) && (state.templateType === '全部图片类型' || item.type === state.templateType));
  root.innerHTML = `
    ${pageHeader('模板中心', '将优秀视觉方案沉淀为可复用的生产标准', `<button class="btn" data-action="template-import"><i data-lucide="upload"></i>导入模板</button><button class="btn btn-primary" data-action="new-template"><i data-lucide="plus"></i>创建模板</button>`)}
    <div class="view-toolbar"><div class="segmented">${['全部模板', '已启用', '草稿'].map(filter => `<button class="segment ${state.templateFilter === filter ? 'is-active' : ''}" data-action="template-filter" data-filter="${filter}">${filter} ${counts[filter]}</button>`).join('')}</div><div class="filter-row"><select id="template-type" class="filter-select"><option ${state.templateType === '全部图片类型' ? 'selected' : ''}>全部图片类型</option>${['白底图', '主图', '详情图', '活动图', '尺寸适配'].map(type => `<option ${state.templateType === type ? 'selected' : ''}>${type}</option>`).join('')}</select></div></div>
    ${shown.length ? `<div class="template-grid">${shown.map(item => `<article class="template-card"><div class="template-preview"><img src="${item.image}" alt="${item.title} 模板示例" /></div><div class="template-content"><div class="template-title-line"><strong>${item.title}</strong>${status(item.status, item.status === '已启用' ? 'is-approved' : 'is-processing')}</div><p>${item.description}</p><div class="template-foot"><span>使用 ${item.usage} 次</span><button class="link-button" data-action="use-template" data-id="${item.id}">使用模板<i data-lucide="arrow-right"></i></button></div></div></article>`).join('')}</div>` : `<div class="empty-panel"><div><span class="empty-icon"><i data-lucide="layers-3"></i></span><h2>没有匹配的模板</h2><p>调整模板状态或图片类型筛选。</p><button class="btn" data-action="reset-template-filters"><i data-lucide="rotate-ccw"></i>重置筛选</button></div></div>`}`;
}

function openTemplateModal() {
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="template-modal-title" data-modal-content><div class="modal-head"><div><h2 id="template-modal-title">创建生产模板</h2><p>将稳定的提示词、构图和渠道规格沉淀为模板草稿</p></div><button class="modal-close" data-action="close-modal" title="关闭"><i data-lucide="x"></i></button></div><div class="modal-body"><form class="form-grid"><div class="form-field"><label for="template-draft-name">模板名称</label><input id="template-draft-name" value="儿童羽绒服标准主图" /></div><div class="form-field"><label for="template-draft-type">图片类型</label><select id="template-draft-type"><option>主图</option><option>白底图</option><option>详情图</option><option>活动图</option></select></div><div class="form-field full"><label>视觉参考</label><div class="template-reference"><img src="${images.lime}" alt="模板视觉参考" /><div><strong>青柠绿羽绒服主图样例</strong><span>方舟生成的 Demo 参考图</span></div>${status('已载入', 'is-approved')}</div></div><div class="form-field full"><label for="template-draft-prompt">生成约束</label><textarea id="template-draft-prompt">保持商品结构、颜色与面料纹理；主体居中；预留渠道安全区；禁止生成价格与促销文字。</textarea></div></form><div class="modal-foot"><button class="btn" data-action="close-modal">取消</button><button class="btn btn-primary" data-action="submit-template-draft"><i data-lucide="save"></i>保存为草稿</button></div></div></section></div>`;
  refreshIcons();
}

function renderBrand() {
  root.innerHTML = `
    ${pageHeader('品牌规范', '控制颜色、商品真实性、Logo 和场景使用边界', `<button class="btn" data-action="brand-history"><i data-lucide="history"></i>版本记录</button><button class="btn btn-primary" data-action="brand-edit"><i data-lucide="pencil"></i>编辑规范</button>`)}
    <div class="brand-notice"><span class="brand-notice-icon"><i data-lucide="clipboard-list"></i></span><div><strong>首版规范草案</strong><p>商品真实性与渠道安全规则已启用，品牌 Logo、标准字与官方色值仍待管理员补充。</p></div>${status('待完善', 'is-pending')}<button class="btn btn-sm" data-action="upload-brand-assets"><i data-lucide="upload"></i>上传品牌资产</button></div>
    <div class="brand-grid">
      <section class="brand-panel"><h3>系统色彩</h3><p>首版色板用于模板与审核预警，商品颜色不受系统色板替换。</p><div class="swatch-row"><div class="swatch"><div class="swatch-color" style="background:#0b0f0d"></div><span>墨黑<br />#0B0F0D</span></div><div class="swatch"><div class="swatch-color" style="background:#f0f5f1"></div><span>雪白<br />#F0F5F1</span></div><div class="swatch"><div class="swatch-color" style="background:#b9f84c"></div><span>青柠<br />#B9F84C</span></div><div class="swatch"><div class="swatch-color" style="background:#617167"></div><span>松灰<br />#617167</span></div><div class="swatch"><div class="swatch-color" style="background:#26332b"></div><span>森林<br />#26332B</span></div></div></section>
      <section class="brand-panel"><h3>商品真实性规则</h3><p>以下字段在所有生成任务中默认启用保护。</p><div class="rule-list">${rule('shield-check', '颜色与面料纹理', '不得改变实物色相、光泽和绗线走向。')}${rule('badge-check', 'Logo 与图案', '仅使用品牌资产库中的确认版本。')}${rule('scan-eye', '结构与辅料', '帽型、拉链、口袋和袖口必须与源图一致。')}</div></section>
      <section class="brand-panel"><h3>场景使用原则</h3><p>场景服务于商品信息，不制造与实际功能不符的使用暗示。</p><div class="rule-list">${rule('mountain-snow', '冬季户外', '允许雪地、松林、城市冬日等受控场景。')}${rule('users', '儿童人物', '涉及人物和肖像时必须进入高风险人工复核。')}${rule('type', '文字与卖点', '价格、参数和功能卖点不由模型自由生成。')}</div></section>
      <section class="brand-panel"><h3>渠道安全区</h3><p>不同平台的标题、角标和促销信息使用独立安全区域。</p><div class="rule-list">${rule('square', '1:1 主图', '商品主体占画面 72% 至 84%，四周保留安全留白。')}${rule('rectangle-vertical', '3:4 详情图', '主体完整，不裁切帽沿、袖口和下摆。')}${rule('monitor-smartphone', '全渠道导出', '按渠道规格版本自动校验尺寸和命名。')}</div></section>
    </div>`;
}

function openBrandEditor() {
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal modal-wide" role="dialog" aria-modal="true" aria-labelledby="brand-editor-title" data-modal-content><div class="modal-head"><div><h2 id="brand-editor-title">编辑品牌规范</h2><p>调整后将影响新创建的任务与机器质检规则</p></div><button class="modal-close" data-action="close-modal" title="关闭"><i data-lucide="x"></i></button></div><div class="modal-body"><form class="form-grid"><div class="form-field"><label for="brand-name">品牌名称</label><input id="brand-name" value="雪中飞 KID" /></div><div class="form-field"><label for="brand-version">规范版本</label><input id="brand-version" value="首版草案 0.1" /></div><div class="form-field full"><label>真实性保护</label><div class="setting-toggle-list">${settingToggle('保护商品颜色与面料纹理', '阻止模型改变实物色相、光泽和绗线。', true)}${settingToggle('保护结构与辅料', '帽型、拉链、口袋、袖口必须与源图一致。', true)}${settingToggle('儿童人物高风险复核', '涉及儿童人物时必须进入人工审核。', true)}</div></div><div class="form-field full"><label for="brand-prohibited">禁止生成内容</label><textarea id="brand-prohibited">未经确认的价格、促销文字、功能参数、品牌 Logo；与商品实际功能不符的极端场景。</textarea></div></form><div class="modal-foot"><button class="btn" data-action="close-modal">取消</button><button class="btn btn-primary" data-action="save-brand"><i data-lucide="save"></i>保存草案</button></div></div></section></div>`;
  refreshIcons();
}

function openBrandHistory() {
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="brand-history-title" data-modal-content><div class="modal-head"><div><h2 id="brand-history-title">规范版本记录</h2><p>查看规则变更与发布状态</p></div><button class="modal-close" data-action="close-modal" title="关闭"><i data-lucide="x"></i></button></div><div class="modal-body"><div class="version-list"><div class="version-item is-current"><span>0.1</span><div><strong>首版规范草案</strong><p>建立商品真实性、场景和渠道安全规则。</p></div>${status('当前草案', 'is-pending')}</div><div class="version-item"><span>初始化</span><div><strong>工作空间建立</strong><p>创建雪中飞 KID 视觉生产工作空间。</p></div><small>2026-07-10</small></div></div><div class="modal-foot"><button class="btn btn-primary" data-action="close-modal">关闭</button></div></div></section></div>`;
  refreshIcons();
}

function settingToggle(title, note, checked = false) {
  return `<label class="setting-toggle"><span><strong>${title}</strong><small>${note}</small></span><input type="checkbox" ${checked ? 'checked' : ''} /><i></i></label>`;
}

function openReviewRules() {
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="review-rules-title" data-modal-content><div class="modal-head"><div><h2 id="review-rules-title">审核规则</h2><p>人工审核只处理模型无法可靠判断的关键节点</p></div><button class="modal-close" data-action="close-modal" title="关闭"><i data-lucide="x"></i></button></div><div class="modal-body"><div class="review-rule-summary"><span><strong>4</strong><small>必须检查</small></span><span><strong>94</strong><small>机器质检分</small></span><span><strong>1m 42s</strong><small>平均审核</small></span></div><div class="review-checklist">${rule('palette', '颜色与面料', '对照源图检查颜色、光泽、纹理与绗线。')}${rule('scan-eye', '商品结构', '检查帽型、袖口、拉链、口袋与下摆。')}${rule('maximize', '构图与安全区', '确认主体完整且满足渠道裁切安全区。')}${rule('shield-alert', '儿童与营销风险', '人物肖像、文字、价格和功能宣称必须人工确认。')}</div><div class="modal-foot"><button class="btn btn-primary" data-action="close-modal"><i data-lucide="check"></i>知道了</button></div></div></section></div>`;
  refreshIcons();
}

function rule(icon, title, text) {
  return `<div class="rule-item"><span class="rule-icon"><i data-lucide="${icon}"></i></span><div><strong>${title}</strong><p>${text}</p></div></div>`;
}

function renderAnalytics() {
  const isMonthly = state.analyticsRange === '最近 30 天';
  const chartData = isMonthly ? [['第 1 周',54],['第 2 周',69],['第 3 周',82],['第 4 周',76]] : [['周一',42],['周二',55],['周三',61],['周四',78],['周五',86],['周六',58],['周日',64]];
  const generatedCount = taskItems.reduce((sum, task) => sum + Number(String(task.outputs || '0').split('/')[0].trim() || 0), 0);
  const deliveryRate = assetItems.length ? Math.round((assetItems.filter(item => item.deliveryStatus === '已交付').length / assetItems.length) * 100) : 0;
  const reuseCount = assetItems.reduce((sum, asset) => sum + Number(asset.usage || 0), 0);
  const anomalyRate = taskItems.length ? ((taskItems.filter(task => task.status === '异常').length / taskItems.length) * 100).toFixed(1) : '0.0';
  const templateReuseRate = taskItems.length ? Math.round((taskItems.filter(task => task.template).length / taskItems.length) * 100) : 0;
  root.innerHTML = `
    ${pageHeader('数据看板', '跟踪产能、交付、复用与 AI 消耗趋势', `<button class="btn" data-action="export-report"><i data-lucide="file-down"></i>导出报告</button>`)}
    <section class="metric-grid">
      ${metric('累计生成图片', String(generatedCount), 'images', `<strong>${assetItems.length} 个</strong> 渠道交付包`)}
      ${metric('闭环任务', String(taskItems.filter(task => task.status === '已完成').length), 'circle-check-big', `<strong>${taskItems.length} 个</strong> 总任务`)}
      ${metric('模板装配率', `${templateReuseRate}%`, 'layers-3', `<strong>${templateItems.length} 个</strong> 生产模板`)}
      ${metric('AI 模拟消耗', String(generatedCount * 4), 'cpu', '按候选图 4 点计算')}
    </section>
    <div class="analytics-grid">
      <section class="panel"><div class="panel-head"><div class="panel-title"><h2>${isMonthly ? '近 30 日' : '近 7 日'}素材产出</h2><span>生成图片数量</span></div><select id="analytics-range" class="filter-select"><option ${!isMonthly ? 'selected' : ''}>最近 7 天</option><option ${isMonthly ? 'selected' : ''}>最近 30 天</option></select></div><div class="chart"><div class="chart-grid"><span></span><span></span><span></span><span></span></div><div class="chart-y"><span>${isMonthly ? '960' : '240'}</span><span>${isMonthly ? '720' : '180'}</span><span>${isMonthly ? '480' : '120'}</span><span>${isMonthly ? '240' : '60'}</span></div><div class="bars" style="grid-template-columns:repeat(${chartData.length},1fr)">${chartData.map(([d,h]) => `<div class="bar-col"><div class="bar-track"><span class="bar" style="height:${h}%"></span></div><span class="bar-label">${d}</span></div>`).join('')}</div><span class="chart-caption">单位：张</span></div></section>
      <section class="panel"><div class="panel-head"><div class="panel-title"><h3>交付与效率</h3></div></div><div class="data-list"><div class="data-row"><span>渠道交付完成率</span><strong class="green">${deliveryRate}%</strong></div><div class="data-row"><span>已生成渠道包</span><strong>${assetItems.length} 个</strong></div><div class="data-row"><span>已交付渠道包</span><strong>${assetItems.filter(item => item.deliveryStatus === '已交付').length} 个</strong></div><div class="data-row"><span>素材复用次数</span><strong>${reuseCount} 次</strong></div><div class="data-row"><span>待交付资产</span><strong>${assetItems.filter(item => item.deliveryStatus === '待交付').length} 个</strong></div><div class="data-row"><span>任务异常率</span><strong>${anomalyRate}%</strong></div></div></section>
    </div>`;
}

function renderEmbeddedAdmin() {
  root.innerHTML = `<iframe class="embedded-admin-frame" src="./admin.html?embed=1" title="雪中飞 KID 管理后台"></iframe>`;
}

function renderSettings() {
  const tabs = [['基础设置', 'settings-2'], ['成员权限', 'users'], ['渠道规格', 'store'], ['AI 模型', 'cpu'], ['操作日志', 'scroll-text']];
  root.innerHTML = `
    ${pageHeader('系统设置', '管理成员、渠道规格、模型与交付策略', `<button class="btn btn-primary" data-action="save-settings"><i data-lucide="save"></i>保存设置</button>`)}
    <div class="settings-shell">
      <nav class="settings-tabs" aria-label="系统设置分区">${tabs.map(([label, icon]) => `<button class="settings-tab ${state.settingsTab === label ? 'is-active' : ''}" data-action="settings-tab" data-tab="${label}"><i data-lucide="${icon}"></i><span>${label}</span></button>`).join('')}</nav>
      <div class="settings-content">${renderSettingsContent()}</div>
    </div>`;
}

function renderSettingsContent() {
  if (state.settingsTab === '成员权限') return settingsMembers();
  if (state.settingsTab === '渠道规格') return settingsChannels();
  if (state.settingsTab === 'AI 模型') return settingsModels();
  if (state.settingsTab === '操作日志') return settingsLogs();
  return settingsBasic();
}

function settingsSection(title, description, content, action = '') {
  return `<section class="settings-panel"><header><div><h2>${title}</h2><p>${description}</p></div>${action}</header><div class="settings-panel-body">${content}</div></section>`;
}

function settingsBasic() {
  return `${settingsSection('工作空间', '配置任务默认值和素材来源。', `<div class="settings-form-grid"><div class="form-field"><label>工作空间名称</label><input value="雪中飞 KID" /></div><div class="form-field"><label>默认交付方式</label><select><option>下载渠道交付包</option></select></div><div class="form-field full"><label>NAS 素材来源</label><div class="connection-row"><span class="connection-icon"><i data-lucide="hard-drive"></i></span><div><strong>运营手动上传</strong><small>当前未启用 NAS 自动同步</small></div>${status('按需上传', 'is-processing')}<button class="btn btn-sm" data-action="test-nas">测试连接</button></div></div></div>`)}
  ${settingsSection('自动化策略', '控制生成、交付与归档的默认行为。', `<div class="setting-toggle-list">${settingToggle('生成完成后自动创建渠道交付包', '每个已选渠道生成独立尺寸、命名与文件包。', true)}${settingToggle('交付确认后自动归档', '全部渠道包交付后，任务自动进入已完成。', true)}${settingToggle('异常任务自动重试一次', '网络或模型服务异常时自动执行一次重试。', true)}</div>`)}`;
}

function settingsMembers() {
  const members = [['林知夏', '运营', '创建任务、交付与资产管理', '在线'], ['许言', '运营', '创建任务、查看成品', '在线'], ['周屿', '模板管理员', '模板、品牌规范', '2 小时前'], ['陈澈', '系统管理员', '全部权限', '昨天']];
  return settingsSection('成员与权限', '按角色控制生产、交付和管理权限。', `<div class="admin-table"><div class="admin-table-head"><span>成员</span><span>角色</span><span>权限范围</span><span>最近活跃</span><span></span></div>${members.map(member => `<div class="admin-table-row"><span class="member-cell"><i>${member[0].slice(0, 1)}</i><strong>${member[0]}</strong></span><span>${member[1]}</span><span>${member[2]}</span><span>${member[3]}</span><button class="row-action" data-action="edit-member" title="编辑成员"><i data-lucide="more-horizontal"></i></button></div>`).join('')}</div>`, `<button class="btn btn-sm btn-primary" data-action="invite-member"><i data-lucide="user-plus"></i>邀请成员</button>`);
}

function settingsChannels() {
  const channels = [
    ['天猫旗舰店', '1:1 主图 · 800 × 800 px 起', '自动命名 / 安全区校验', '已启用'],
    ['京东自营', '1:1 主图 · 800 × 800 px 起', '纯白背景 / 主体占比校验', '已启用'],
    ['抖音商城', '1:1 主图 · 600 × 600 px 起', '内容风险 / 文字区域校验', '已启用'],
    ['小红书店铺', '3:4 商品图 · 1242 × 1660 px', '构图扩展 / 标题留白', '草稿']
  ];
  return settingsSection('渠道规格', '管理导出尺寸、命名方式和安全区规则。', `<div class="channel-grid">${channels.map(channel => `<article class="channel-card"><div><span class="channel-mark">${channel[0].slice(0, 1)}</span><div><strong>${channel[0]}</strong><small>${channel[1]}</small></div>${status(channel[3], channel[3] === '已启用' ? 'is-approved' : 'is-processing')}</div><p>${channel[2]}</p><button class="btn btn-sm" data-action="edit-channel"><i data-lucide="sliders-horizontal"></i>编辑规格</button></article>`).join('')}</div>`, `<button class="btn btn-sm btn-primary" data-action="new-channel"><i data-lucide="plus"></i>新增渠道</button>`);
}

function settingsModels() {
  return `${settingsSection('图像生成模型', '配置生产模型与服务连接状态。', `<div class="model-card"><span class="model-icon"><i data-lucide="sparkles"></i></span><div><strong>Doubao Seedream 5.0 Lite</strong><p>主图、白底图、详情图和场景图的默认生成模型。</p><span>方舟图像生成服务 · 北京区域</span></div>${status('连接正常', 'is-approved')}<button class="btn btn-sm" data-action="test-model"><i data-lucide="plug-zap"></i>测试连接</button></div>`)}
  ${settingsSection('密钥与用量', '密钥仅保存在服务端环境变量中。', `<div class="settings-form-grid"><div class="form-field full"><label>API Key</label><div class="secret-field"><code>ARK_IMAGE_API_KEY · ••••••••••••••••</code>${status('已配置', 'is-approved')}</div></div><div class="form-field"><label>月度任务预算</label><input value="20,000 次" /></div><div class="form-field"><label>用量预警阈值</label><select><option>达到 80% 时提醒</option><option>达到 90% 时提醒</option></select></div></div>`)}`;
}

function settingsLogs() {
  const logs = [['badge-check', '林知夏', '通过审核', 'XZF-KID-25031-GN 场景主图', '今天 14:41'], ['rotate-ccw', '系统', '重试异常任务', 'KID-AI-0717-16', '今天 14:09'], ['layers-3', '周屿', '更新模板', '标准白底图 02', '今天 13:26'], ['settings-2', '陈澈', '修改渠道规格', '京东主图安全区', '昨天 18:12'], ['user-plus', '陈澈', '邀请成员', '许言 · 运营角色', '昨天 16:45']];
  return settingsSection('操作日志', '记录关键配置与生产治理操作。', `<div class="log-list">${logs.map(log => `<div class="log-row"><span class="log-icon"><i data-lucide="${log[0]}"></i></span><div><strong>${log[1]} · ${log[2]}</strong><small>${log[3]}</small></div><time>${log[4]}</time></div>`).join('')}</div>`, `<button class="btn btn-sm" data-action="export-logs"><i data-lucide="download"></i>导出日志</button>`);
}

function render() {
  if (state.view === 'admin' && !isSuperAdmin()) {
    state.view = 'dashboard';
    const url = new URL(window.location.href);
    url.searchParams.delete('view');
    window.history.replaceState({}, '', url);
  }
  root.classList.toggle('is-admin-view', state.view === 'admin');
  breadcrumb.textContent = state.view === 'create' && activeCreateMode() ? activeCreateMode().title : viewNames[state.view];
  document.querySelectorAll('[data-role-required]').forEach(element => {
    element.hidden = element.dataset.roleRequired !== currentUser.role;
  });
  document.querySelectorAll('.nav-item').forEach(item => {
    const isCreateItem = item.dataset.view === 'create';
    const createMode = item.dataset.createMode || '';
    const isActive = item.dataset.view === state.view && (!isCreateItem || (createMode ? createMode === state.createMode : !state.createMode));
    item.classList.toggle('is-active', isActive);
    item.classList.toggle('is-parent-active', item.dataset.createHub === 'true' && state.view === 'create' && Boolean(state.createMode));
  });
  updateUserChrome();
  updateNavCounts();
  const renderers = { dashboard: renderDashboard, tasks: renderTasks, create: renderCreate, assets: renderAssets, shooting: renderShooting, templates: renderTemplates, brand: renderBrand, analytics: renderAnalytics, admin: renderEmbeddedAdmin, settings: renderSettings };
  renderers[state.view]();
  refreshIcons();
  if (state.view === 'create') updateCreateSummary();
  applyRolePermissions();
  if (state.view === 'create') syncGeneratedResultDimensions(root);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateUserChrome() {
  const values = {
    'sidebar-user-name': currentUser.name,
    'sidebar-user-role': currentUser.role,
    'sidebar-user-avatar': currentUser.initials,
    'top-user-name': currentUser.name,
    'top-user-role': currentUser.role,
    'top-user-avatar': currentUser.initials
  };
  Object.entries(values).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  });
}

function updateNavCounts() {
  const taskCount = document.getElementById('task-nav-count');
  if (taskCount) taskCount.textContent = taskItems.filter(task => task.status !== '已完成').length;
}

function setView(view) {
  if (!viewNames[view]) return;
  if (!canAccessView(view)) return showToast('当前角色没有该模块权限', 'shield-alert');
  if (view === 'admin' && !isSuperAdmin()) return showToast('管理后台仅对超级管理员开放', 'shield-alert');
  state.view = view;
  const url = new URL(window.location.href);
  if (view === 'dashboard') url.searchParams.delete('view');
  else url.searchParams.set('view', view);
  if (view === 'create' && state.createMode) url.searchParams.set('mode', state.createMode);
  else url.searchParams.delete('mode');
  if (view === 'create' && state.activeCreateTaskId) url.searchParams.set('task', state.activeCreateTaskId);
  else url.searchParams.delete('task');
  window.history.replaceState({}, '', url);
  render();
}

function showToast(message, icon = 'circle-check') {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i data-lucide="${icon}"></i><span>${message}</span>`;
  toastRegion.appendChild(toast);
  refreshIcons();
  window.setTimeout(() => toast.remove(), 2800);
}

function openIdentityMenu() {
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal identity-modal" role="dialog" aria-modal="true" aria-labelledby="identity-modal-title" data-modal-content><div class="modal-head"><div><h2 id="identity-modal-title">当前身份</h2><p>选择演示账号以验证角色可见范围</p></div><button class="modal-close" title="关闭" data-action="close-modal"><i data-lucide="x"></i></button></div><div class="modal-body"><div class="identity-list">${demoUsers.map(user => `<button class="identity-option ${user.id === currentUser.id ? 'is-active' : ''}" data-action="switch-user" data-id="${user.id}"><span>${user.initials}</span><span><strong>${user.name}</strong><small>${user.role} · ${user.scope}</small></span>${user.id === currentUser.id ? '<i data-lucide="circle-check"></i>' : '<i data-lucide="chevron-right"></i>'}</button>`).join('')}</div><div class="permission-note"><i data-lucide="shield-check"></i><span>管理后台入口仅向超级管理员显示</span></div></div></section></div>`;
  refreshIcons();
}

function openCreateModal() {
  const templates = configuredTemplateItems();
  const preset = templates.find(item => item.title === state.templatePreset) || templates[0] || templateItems[0];
  const compatibleTemplates = templatesForImageType(preset.type || '白底图');
  const channels = configuredChannels();
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal modal-wide" role="dialog" aria-modal="true" aria-labelledby="modal-title" data-modal-content><div class="modal-head"><div><h2 id="modal-title">快速创建任务</h2><p>先选单品和模板，其他设置可稍后调整</p></div><button class="modal-close" title="关闭" data-action="close-modal"><i data-lucide="x"></i></button></div><div class="modal-body"><form id="quick-task-form" class="form-grid"><div class="form-field"><label for="quick-name">任务名称</label><input id="quick-name" required value="${escapeHtml(preset.title)}生成任务" /></div><div class="form-field"><label for="quick-type">图片类型</label><select id="quick-type"><option ${preset.type === '白底图' ? 'selected' : ''}>标准白底图</option><option ${preset.type === '主图' ? 'selected' : ''}>主图变体</option><option ${preset.type === '详情图' ? 'selected' : ''}>详情图模块</option><option ${preset.type === '场景图' ? 'selected' : ''}>活动场景图</option></select></div><div class="form-field full"><label>单品库 <small>可多选</small></label>${renderProductPicker('quick', true)}</div><div class="form-field full"><label for="quick-original-images">原图 <small>可选</small></label>${renderOriginalUpload('quick')}</div><div class="form-field full"><label for="quick-template">模板</label><select id="quick-template">${compatibleTemplates.map(item => `<option ${item.title === preset.title ? 'selected' : ''}>${escapeHtml(item.title)}</option>`).join('')}</select></div><details class="advanced-settings full"><summary><span><strong>高级设置</strong><small>投放渠道、数字模特、姿势和场景</small></span><i data-lucide="chevron-down"></i></summary><div class="advanced-settings-grid form-grid"><div class="form-field full"><label>投放渠道</label>${renderChannelSelector(channels)}<small class="field-help">创建后按每个渠道分别生成交付包。</small></div><div class="form-field"><label for="quick-digital-model">数字模特</label>${renderShootingAssetPicker('quick-digital-model', 'model', state.createDigitalModelId)}</div><div class="form-field"><label for="quick-pose">姿势资产</label>${renderShootingAssetPicker('quick-pose', 'pose', state.createPoseId)}</div><div class="form-field full"><label for="quick-scene-asset">场景资产</label>${renderShootingAssetPicker('quick-scene-asset', 'scene', state.createSceneId)}</div></div></details></form><div class="modal-foot"><button class="btn" data-action="close-modal">取消</button><button class="btn btn-primary" data-action="submit-task"><i data-lucide="sparkles"></i>创建并生成</button></div></div></section></div>`;
  refreshIcons();
}

function createTaskFromForm(isQuick) {
  const prefix = isQuick ? 'quick' : 'task';
  const createMode = isQuick ? null : activeCreateMode();
  const isDetailWorkflow = !isQuick && createMode?.id === 'detail';
  const isProductDetailImage = !isQuick && createMode?.id === 'product-detail-image';
  const isProductDetailPage = !isQuick && createMode?.id === 'product-detail';
  const isProductDetailDemoTask = isProductDetailPage && state.productDetailDemoLoaded;
  const detailGarment = isDetailWorkflow ? detailReferenceValue('garment') : { image: '', name: '' };
  const detailMaterial = isDetailWorkflow ? detailReferenceValue('material') : { image: '', name: '' };
  const detailTemplate = isDetailWorkflow ? detailReferenceValue('template') : { image: '', name: '' };
  const productDetailImageAssets = Object.fromEntries(PRODUCT_DETAIL_IMAGE_UPLOAD_GROUPS.map(group => [group.id, productDetailImageAssetValue(group.id)]));
  const productDetailImageJobs = isProductDetailImage ? productDetailImageGenerationJobs() : [];
  const productDetailImageModules = productDetailImageJobs.map(job => job.module);
  const productDetailImageStyle = isProductDetailImage ? selectedProductDetailImageStyle() : PRODUCT_DETAIL_IMAGE_STYLES[0];
  const productDetailImageCopy = '';
  const productDetailAssets = Object.fromEntries(PRODUCT_DETAIL_UPLOAD_GROUPS.map(group => [group.id, productDetailAssetValue(group.id)]));
  const productDetailModules = isProductDetailPage ? selectedProductDetailModules() : [];
  const productDetailCopy = isProductDetailPage ? productDetailFacts() : { sellingPoints: '', facts: '', sizeNotes: '' };
  const name = document.getElementById(`${prefix}-name`)?.value.trim();
  if (!name) {
    showToast('请先填写任务名称', 'info');
    return null;
  }
  let productIds = selectedProductIdsFromForm(prefix);
  let products = productIds.map(id => productCatalog.find(item => item.id === id)).filter(Boolean);
  if ((createMode?.id === 'white' || isDetailWorkflow || isProductDetailImage || isProductDetailPage) && products.length > 1) {
    if (createMode?.id === 'white') {
      showToast('单款白底图一次只处理一个 SKU，请只保留 1 件单品', 'copy-x');
      return null;
    }
    showToast(isProductDetailPage ? '一个产品详情页只对应一个 SKU，单品库最多关联 1 件' : isProductDetailImage ? '一组产品细节图只对应一个 SKU，单品库最多关联 1 件' : '一张口袋内衬特写只对应一件衣服，单品库最多关联 1 件', 'copy-x');
    return null;
  }
  if (isDetailWorkflow) {
    const missingReferences = [
      ['服装模特图', detailGarment.image],
      ['布料材质图', detailMaterial.image],
      ['细节模板图', detailTemplate.image]
    ].filter(([, image]) => !image).map(([label]) => label);
    if (missingReferences.length) {
      showToast(`请先上传${missingReferences.join('、')}`, 'image-off');
      return null;
    }
  }
  if (isProductDetailImage) {
    if (!productDetailImageAssets.detail?.images?.length) {
      showToast('请先上传商品参考图', 'image-off');
      return null;
    }
    if (!productDetailImageJobs.length) {
      showToast('请为至少 1 张参考图确认要生成的细节', 'scan-search');
      return null;
    }
  }
  if (isProductDetailPage) {
    const missingGroups = PRODUCT_DETAIL_UPLOAD_GROUPS
      .filter(group => group.badge === '必填' && !productDetailAssets[group.id]?.images?.length)
      .map(group => group.label);
    if (missingGroups.length) {
      showToast(`请先上传${missingGroups.join('、')}`, 'image-off');
      return null;
    }
    if (!productDetailModules.length) {
      showToast('请至少选择一个详情页模块', 'panels-top-left');
      return null;
    }
  }
  const tryonWhiteReferenceCandidate = !isQuick && activeCreateMode()?.id === 'tryon' ? selectedTryonWhiteReference() : null;
  const sceneTryonSourceCandidate = !isQuick && activeCreateMode()?.id === 'scene' ? selectedSceneTryonSource() : null;
  if (tryonWhiteReferenceCandidate && products.length > 1) {
    showToast('白底三视图一次只对应一件衣服，请保留一个单品或清空单品选择', 'copy-x');
    return null;
  }
  const linkedWhiteProduct = tryonWhiteReferenceCandidate
    ? productCatalog.find(item => item.id === tryonWhiteReferenceCandidate.productId || item.sku === tryonWhiteReferenceCandidate.sku)
    : null;
  if (tryonWhiteReferenceCandidate && linkedWhiteProduct && (!products.length || products[0].id !== linkedWhiteProduct.id)) {
    productIds = [linkedWhiteProduct.id];
    products = [linkedWhiteProduct];
  }
  if (sceneTryonSourceCandidate && products.length > 1) {
    showToast('一个上身图结果只对应一件衣服，请保留一个单品或清空单品选择', 'copy-x');
    return null;
  }
  const linkedSceneProduct = sceneTryonSourceCandidate
    ? productCatalog.find(item => item.id === sceneTryonSourceCandidate.productId || item.sku === sceneTryonSourceCandidate.sku)
    : null;
  if (sceneTryonSourceCandidate && linkedSceneProduct && (!products.length || products[0].id !== linkedSceneProduct.id)) {
    productIds = [linkedSceneProduct.id];
    products = [linkedSceneProduct];
  }
  const product = products[0] || null;
  const missingProductImages = tryonWhiteReferenceCandidate || sceneTryonSourceCandidate || isDetailWorkflow ? [] : products.filter(item => !item.image);
  if (missingProductImages.length) {
    showToast(`${missingProductImages.length} 个单品缺少真实源图，请先在单品库补图`, 'image-off');
    return null;
  }
  const originalImages = isProductDetailImage ? [] : Array.isArray(state.originalImages) ? [...state.originalImages] : [];
  const originalImageNames = isProductDetailImage ? [] : Array.isArray(state.originalImageNames) ? [...state.originalImageNames] : [];
  const originalImageViews = originalImages.map((_, index) => state.originalImageViews?.[index] || inferProductReferenceView(originalImageNames[index], index));
  const referenceAssets = syncReferenceAssetsToTarget({ referenceAssets: state.referenceAssets, originalImages, originalImageNames, originalImageViews });
  const hasBackReference = originalImageViews.includes('back');
  const hasGarmentReference = referenceAssets.garment.length > 0 || products.some(item => Boolean(item.image));
  if (createMode?.id === 'white' && referenceAssets.garment.length !== 1) {
    showToast('请上传 1 张正面主图。单品库图片只能用于关联 SKU，不能替代本次主图', 'image-off');
    return null;
  }
  if (!products.length && !hasGarmentReference && !tryonWhiteReferenceCandidate && !sceneTryonSourceCandidate && !detailGarment.image && !productDetailImageAssets.detail?.images?.length) {
    showToast('请先上传衣服原图，或选择一个已有商品源图的单品；细节、Logo、材质图可选', 'image-off');
    return null;
  }
  const uploadedSourceIds = [
    ...REFERENCE_UPLOAD_GROUPS.flatMap(group => referenceAssets[group.id].map((_, index) => `upload:${group.id}:${index + 1}`)),
    ...(isDetailWorkflow ? ['detail-upload:garment', 'detail-upload:material', 'detail-upload:template'] : []),
    ...(isProductDetailImage ? PRODUCT_DETAIL_IMAGE_UPLOAD_GROUPS.flatMap(group => productDetailImageAssets[group.id].images.map((_, index) => `product-detail-image:${group.id}:${index + 1}`)) : []),
    ...(isProductDetailPage ? PRODUCT_DETAIL_UPLOAD_GROUPS.flatMap(group => productDetailAssets[group.id].images.map((_, index) => `product-detail:${group.id}:${index + 1}`)) : [])
  ];
  let sourceIds = [...products.flatMap(productSourceIds), ...uploadedSourceIds];
  const rawType = document.getElementById(`${prefix}-type`)?.value || '标准白底图';
  const templateName = document.getElementById(`${prefix}-template`)?.value || '';
  if (!templateName) {
    showToast('当前图片类型没有后台启用的生产模板', 'shield-alert');
    return null;
  }
  const type = normalizedImageType(rawType);
  if (isQuick && type === '详情图') {
    showToast('口袋内衬特写需要分别上传三类参考图，请进入完整创建页', 'workflow');
    return null;
  }
  const isKieLiveTask = KIE_LIVE_TYPES.has(type) && !isProductDetailDemoTask;
  if (isKieLiveTask && (!kieApiHealth.checked || !kieApiHealth.configured)) {
    showToast(!kieApiHealth.checked ? '正在检查 Kie.ai 接口，请稍后再试' : (kieApiHealth.message || 'Kie.ai 接口未配置，请先配置 KIE_API_KEY'), 'key-round');
    return null;
  }
  const sellingPointText = type === '详情图'
    ? (document.getElementById(`${prefix}-detail-selling-points`)?.value || '').trim()
    : '';
  const sellingPoints = sellingPointText.split(/\r?\n/).map(point => point.trim()).filter(Boolean);
  if ((type === '详情图' && sellingPoints.length > 3) || sellingPoints.some(point => point.length > 28)) {
    showToast('口袋内衬特写卖点最多 3 条，每条不超过 28 个字', 'type');
    return null;
  }
  if (!templatesForImageType(rawType).some(template => template.title === templateName)) {
    showToast(`模板“${templateName}”未绑定到${type}，请重新选择后台已配置的模板`, 'shield-alert');
    return null;
  }
  const modelOptions = templateAssetItems('model', templateName);
  const poseOptions = templateAssetItems('pose', templateName);
  const sceneOptions = type === '场景图'
    ? sceneItems.filter(item => item.status === '已启用')
    : templateAssetItems('scene', templateName);
  const digitalModel = modelOptions.length ? selectedShootingAsset(modelOptions, document.getElementById(`${prefix}-digital-model`)?.value || state.createDigitalModelId) : null;
  const pose = poseOptions.length ? selectedShootingAsset(poseOptions, document.getElementById(`${prefix}-pose`)?.value || state.createPoseId) : null;
  const sceneAsset = type === '场景图'
    ? selectedSceneBackground()
    : sceneOptions.length ? selectedShootingAsset(sceneOptions, document.getElementById(`${prefix}-scene-asset`)?.value || state.createSceneId) : null;
  const requiredAssets = {
    '欧美童模上身 01': [['欧美童模', digitalModel], ['姿势资产', pose]],
    '雪地场景主图 01': sceneTryonSourceCandidate
      ? [['背景预设', sceneAsset]]
      : [['欧美童模', digitalModel], ['姿势资产', pose], ['背景预设', sceneAsset]]
  }[templateName] || [];
  const missingAssets = requiredAssets.filter(([, asset]) => !asset).map(([label]) => label);
  if (missingAssets.length) {
    showToast(`当前模板缺少已启用的${missingAssets.join('、')}，请先完成资产绑定`, 'shield-alert');
    return null;
  }
  if (requiredAssets.some(([label]) => label === '欧美童模') && !digitalModel?.style?.includes('欧美')) {
    showToast('当前模板只允许使用欧美童模，请重新选择数字模特', 'shield-alert');
    return null;
  }
  const tryonShotSetSelection = type === '模特图' ? selectedTryonShotSet() : null;
  const whiteViewSetSelection = type === '白底图' ? (isQuick ? whiteViewSet('front-1') : selectedWhiteViewSet()) : null;
  const candidatesPerProduct = type === '白底图' && isKieLiveTask
    ? whiteViewSetSelection.views.length
    : type === '模特图' && isKieLiveTask
      ? tryonShotSetSelection.shots.length
      : type === '详情图' && isKieLiveTask
        ? 1
      : type === '产品细节图' && isKieLiveTask
        ? productDetailImageJobs.length
      : type === '产品详情页'
        ? productDetailModules.length
        : 3;
  const candidateCount = candidatesPerProduct * Math.max(1, products.length);
  const ratio = document.getElementById(`${prefix}-ratio`)?.value || createMode?.ratio || '1:1';
  const requestedKieModelId = document.getElementById(`${prefix}-model`)?.value || selectedKieModelForMode(createMode);
  const kieModelId = isKieLiveTask && KIE_MODEL_OPTIONS.some(item => item.id === requestedKieModelId)
    ? requestedKieModelId
    : isKieLiveTask ? defaultKieModelForMode(createMode?.id) : '';
  const resolution = isKieLiveTask
    ? (document.getElementById(`${prefix}-resolution`)?.value || (kieModelOption(kieModelId).resolutions.includes('2K') ? state.kieResolution || '2K' : 'default'))
    : '';
  if (kieModelId === identityPreservingKieModel && resolution !== '1K' && ['auto', '4:5', '5:4'].includes(ratio)) {
    showToast('GPT Image 2 的 auto、4:5 和 5:4 画幅只支持 1K；请选择明确的其它画幅后再请求 2K/4K', 'shield-alert');
    return null;
  }
  if (kieModelId === identityPreservingKieModel && resolution === '4K' && ratio === '1:1') {
    showToast('GPT Image 2 不支持 1:1 原生 4K；请选择 2:3、3:2、3:4、4:3、9:16 或 16:9', 'shield-alert');
    return null;
  }
  const fourKStrategy = type === '白底图' && resolution === '4K' && kieModelId === 'nano-banana-pro'
    ? (document.getElementById(`${prefix}-four-k-strategy`)?.value || state.fourKStrategy || 'clean-two-pass')
    : 'direct';
  const tryonPresentation = type === '模特图' ? selectedTryonPresentation() : null;
  const detailFocus = type === '详情图' ? selectedDetailFocus() : null;
  const tryonWhiteReference = type === '模特图' ? tryonWhiteReferenceCandidate : null;
  if (tryonWhiteReference && products.length !== 1) {
    if (products.length > 1) {
      showToast('白底三视图一次只对应一件衣服，请保留一个单品', 'copy-x');
      return null;
    }
  }
  if (tryonWhiteReference) sourceIds = [...new Set([...sourceIds, `white-reference:${tryonWhiteReference.id}`])];
  if (sceneTryonSourceCandidate) sourceIds = [...new Set([...sourceIds, `tryon-result:${sceneTryonSourceCandidate.id}`])];
  const dimensions = isProductDetailDemoTask
    ? '1536 × 2048 px · 模拟'
    : isKieLiveTask
      ? kieOutputSpec(kieModelId, resolution)
      : (document.getElementById(`${prefix}-dimensions`)?.value || '2000 × 2000 px');
  const referenceImage = detailGarment.image || sceneTryonSourceCandidate?.image || tryonWhiteReference?.views?.[0]?.image || productDetailImageAssets.detail?.images?.[0] || originalImages[0] || product?.image || images.lime;
  const outputImage = createMode?.result || digitalModel?.resultImage || (type === '场景图' ? sceneAsset?.image : referenceImage) || images.lime;
  const outputProducts = products.length ? products : [{ id: 'uploaded-source', sku: '未关联 SKU' }];
  const generatedOutputsByProduct = outputProducts.map(item => ({
    productId: item.id,
    sku: item.sku,
    candidateCount: candidatesPerProduct,
    images: isProductDetailDemoTask
      ? productDetailModules.map(module => productDetailDemoResultImage(module.id))
      : Array.from({ length: candidatesPerProduct }, () => outputImage)
  }));
  const workflowName = document.getElementById(`${prefix}-workflow`)?.value || createMode?.workflow || (type === '白底图' ? '标准白底图生产' : '全渠道主图变体');
  const governance = workflowGovernance(workflowName);
  const { prompt: templatePrompt, negativePrompt } = templateGenerationRules(templateName);
  const rawGenerationPrompt = isKieLiveTask
    ? (document.getElementById(`${prefix}-generation-prompt`)?.value || defaultGenerationPrompt(createMode)).trim()
    : templatePrompt;
  const generationPrompt = type === '白底图'
    ? sanitizeWhiteGenerationPrompt(rawGenerationPrompt)
    : type === '模特图'
      ? applyTryonSettingsToPrompt(rawGenerationPrompt, tryonPresentation)
      : type === '场景图'
        ? [
            rawGenerationPrompt,
            `人物商品原图：${sceneTryonSourceCandidate ? `${sceneTryonSourceCandidate.name}。该上身图的人物身份、脸部、姿势、服装版型、材质、颜色和拉链状态全部锁定，不得重新生成或修改。` : '使用当前单品原图或手动上传图，并按所选欧美童模与姿势生成。'}`,
            `背景预设：${sceneAsset?.name || '未选择'}。${sceneAsset?.note || ''}`,
            sceneTryonSourceCandidate ? '本阶段只允许替换背景、环境光和渠道构图，不得改变上一阶段人物与商品。' : ''
          ].filter(Boolean).join(' ')
        : rawGenerationPrompt;
  if (isProductDetailImage) {
    const oversizedPrompt = productDetailImageModules.find(module =>
      buildProductDetailImageModulePrompt(generationPrompt, module, null, false).length > 16_000
    );
    if (oversizedPrompt) {
      showToast(`“${oversizedPrompt.title}”完整提示词超过 16000 字符，请缩短运营补充要求`, 'text-cursor-input');
      return null;
    }
  }
  const garmentStructure = ['白底图', '模特图'].includes(type)
    ? (document.getElementById(`${prefix}-garment-structure`)?.value || state.garmentStructure || state.whiteHoodType || 'reference')
    : '';
  const garmentVolume = ['白底图', '模特图'].includes(type)
    ? (document.getElementById(`${prefix}-garment-volume`)?.value || state.garmentVolume || 'reference')
    : '';
  const whiteSubjectScale = type === '白底图'
    ? (document.getElementById(`${prefix}-white-subject-scale`)?.value || state.whiteSubjectScale || '74')
    : '';
  const targetChannels = selectedTargetChannels(prefix, document.getElementById(`${prefix}-channel`)?.value ? [document.getElementById(`${prefix}-channel`).value] : configuredChannels());
  if (!targetChannels.length) {
    showToast('请至少选择一个已启用的投放渠道', 'send');
    return null;
  }
  const serial = 25 + taskItems.filter(task => task.id.startsWith('task-user-')).length;
  const createdAt = new Date().toISOString();
  const task = {
    id: uniqueEntityId('task-user'),
    batch: `KID-AI-0718-${serial}`,
    name,
    productId: product?.id || '',
    productIds: [...productIds],
    productNames: products.map(item => item.name),
    sku: products.length ? products.map(item => item.sku).join(' / ') : '未关联 SKU',
    skus: products.map(item => item.sku),
    productCategories: [...new Set(products.map(item => item.category))],
    image: referenceImage,
    productImages: products.map(item => item.image),
    referenceAssets,
    originalImages,
    originalImageNames,
    originalImageViews,
    originalImageCount: originalImages.length,
    outputImage,
    generatedOutputsByProduct,
    sourceIds: [...sourceIds],
    sourceCount: sourceIds.length,
    sourceProductId: product?.id || '',
    sourceProductIds: [...productIds],
    sellingPoints,
    detailGarmentImage: detailGarment.image,
    detailGarmentImageName: detailGarment.name,
    detailMaterialImage: detailMaterial.image,
    detailMaterialImageName: detailMaterial.name,
    detailTemplateImage: detailTemplate.image,
    detailTemplateImageName: detailTemplate.name,
    detailFocus: detailFocus?.id || '',
    detailFocusLabel: detailFocus?.label || '',
    productDetailImageDetailImages: isProductDetailImage ? [...(productDetailImageAssets.detail?.images || [])] : [],
    productDetailImageDetailImagesNames: isProductDetailImage ? [...(productDetailImageAssets.detail?.names || [])] : [],
    productDetailImageFunctionImages: isProductDetailImage ? [...(productDetailImageAssets.function?.images || [])] : [],
    productDetailImageFunctionImagesNames: isProductDetailImage ? [...(productDetailImageAssets.function?.names || [])] : [],
    productDetailImageColorImages: isProductDetailImage ? [...(productDetailImageAssets.color?.images || [])] : [],
    productDetailImageColorImagesNames: isProductDetailImage ? [...(productDetailImageAssets.color?.names || [])] : [],
    productDetailImageLayoutImages: isProductDetailImage ? [...(productDetailImageAssets.layout?.images || [])] : [],
    productDetailImageLayoutImagesNames: isProductDetailImage ? [...(productDetailImageAssets.layout?.names || [])] : [],
    productDetailImageDetailImageModuleIds: isProductDetailImage ? [...productDetailImageModuleIdsForSources(null, true)] : [],
    productDetailImageDetailImageLabels: isProductDetailImage ? [...productDetailImageLabelsForSources(null, true)] : [],
    productDetailImageModuleIds: productDetailImageJobs.map(job => job.id),
    productDetailImageModuleLabels: productDetailImageJobs.map(job => job.module.title),
    productDetailImageSourceIndexes: productDetailImageJobs.map(job => job.sourceIndex),
    productDetailImageSourceNames: productDetailImageJobs.map(job => job.sourceName),
    productDetailImageStyle: productDetailImageStyle.id,
    productDetailImageStyleLabel: productDetailImageStyle.title,
    productDetailImageSellingPoints: productDetailImageCopy,
    productDetailLookImages: isProductDetailPage ? [...(productDetailAssets.look?.images || [])] : [],
    productDetailLookImagesNames: isProductDetailPage ? [...(productDetailAssets.look?.names || [])] : [],
    productDetailDetailImages: isProductDetailPage ? [...(productDetailAssets.detail?.images || [])] : [],
    productDetailDetailImagesNames: isProductDetailPage ? [...(productDetailAssets.detail?.names || [])] : [],
    productDetailDataImages: isProductDetailPage ? [...(productDetailAssets.data?.images || [])] : [],
    productDetailDataImagesNames: isProductDetailPage ? [...(productDetailAssets.data?.names || [])] : [],
    productDetailLayoutImages: isProductDetailPage ? [...(productDetailAssets.layout?.images || [])] : [],
    productDetailLayoutImagesNames: isProductDetailPage ? [...(productDetailAssets.layout?.names || [])] : [],
    productDetailModuleIds: productDetailModules.map(module => module.id),
    productDetailModuleLabels: productDetailModules.map(module => module.title),
    productDetailSellingPoints: productDetailCopy.sellingPoints,
    productDetailFacts: productDetailCopy.facts,
    productDetailSizeNotes: productDetailCopy.sizeNotes,
    productDetailDemo: isProductDetailDemoTask,
    digitalModelId: digitalModel?.id || '',
    digitalModelName: digitalModel?.name || '',
    digitalModelImage: digitalModel?.image || '',
    stylingReferenceImage: digitalModel?.stylingReferenceImage || '',
    stylingReferenceName: digitalModel?.stylingReferenceName || '',
    stylingReferenceInstruction: digitalModel?.stylingReferenceInstruction || '',
    poseId: pose?.id || '',
    poseName: pose?.name || '',
    poseImage: pose?.image || '',
    sceneAssetId: sceneAsset?.id || '',
    sceneAssetName: sceneAsset?.name || '',
    sceneSourceId: sceneTryonSourceCandidate?.id || '',
    sceneSourceTaskId: sceneTryonSourceCandidate?.taskId || '',
    sceneSourceName: sceneTryonSourceCandidate?.name || '',
    sceneSourceImage: sceneTryonSourceCandidate?.image || '',
    tryonFit: tryonPresentation?.fit.id || '',
    tryonLength: tryonPresentation?.length.id || '',
    tryonShotSet: tryonShotSetSelection?.id || '',
    tryonShotSetLabel: tryonShotSetSelection?.label || '',
    tryonFreePoseCount: tryonShotSetSelection?.id === 'free' ? tryonShotSetSelection.shots.length : 0,
    tryonFreePoseIds: tryonShotSetSelection?.id === 'free' ? selectedTryonFreePoseIds() : [],
    tryonZipper: tryonPresentation?.zipper.id || '',
    tryonExpression: tryonPresentation?.expression.id || '',
    tryonLighting: tryonPresentation?.lighting.id || '',
    tryonStyling: tryonPresentation?.styling.id || '',
    tryonWhiteSourceId: tryonWhiteReference?.id || '',
    tryonWhiteSourceName: tryonWhiteReference?.name || '',
    tryonReferenceImages: tryonWhiteReference?.views?.map(view => view.image) || [],
    tryonReferenceLabels: tryonWhiteReference?.views?.map(view => view.label) || [],
    garmentStructure,
    hoodType: garmentStructure,
    garmentVolume,
    whiteViewSet: whiteViewSetSelection?.id || '',
    whiteViewSetLabel: whiteViewSetSelection?.label || '',
    whiteSubjectScale,
    type,
    channel: targetChannels.length > 1 ? '多渠道交付' : targetChannels[0],
    targetChannels,
    status: '生成中',
    progress: 8,
    outputs: `0 / ${candidateCount}`,
    candidateCount,
    candidatesPerProduct,
    ratio,
    dimensions,
    resolution,
    fourKStrategy,
    fourKPhase: type === '白底图' && resolution === '4K' && fourKStrategy === 'clean-two-pass' ? 'base' : 'final',
    baseExternalTasks: [],
    format: kieModelId === 'gpt-image-2-image-to-image' ? 'PNG' : (document.getElementById(`${prefix}-format`)?.value || (isKieLiveTask ? 'PNG' : 'JPG')),
    owner: '系统',
    created: '刚刚',
    updated: '刚刚',
    template: templateName,
    model: isProductDetailDemoTask ? '本地模拟演示引擎' : isKieLiveTask ? `Kie.ai · ${kieModelOption(kieModelId).label}` : (document.getElementById(`${prefix}-model`)?.value || 'Doubao Seedream 5.0 Lite'),
    kieModelId,
    provider: isKieLiveTask ? 'Kie.ai' : '演示引擎',
    integration: isKieLiveTask ? 'kie' : 'simulation',
    externalTasks: [],
    workflow: workflowName,
    priority: document.getElementById(`${prefix}-priority`)?.value || '普通',
    reviewPolicy: governance.reviewPolicy,
    archiveRule: governance.archiveRule,
    scene: sceneAsset?.name || document.getElementById('task-scene')?.value || '纯白背景',
    composition: ['白底图', '模特图'].includes(type) ? (type === '白底图' ? whiteViewSetSelection?.label : tryonShotSetSelection?.label) : (document.getElementById('task-composition')?.value || createMode?.composition?.[0] || '正面居中'),
    subjectScale: type === '白底图' ? `${whiteSubjectScale}%` : type === '模特图' ? '套组景别锁定' : type === '产品细节图' ? '按细节类型自动锁定' : (document.getElementById('task-subject-scale')?.value || '78%'),
    safetyZone: type === '产品细节图' ? '不预留文字区域' : ['白底图', '模特图'].includes(type) ? '视觉规范安全留白' : (document.getElementById('task-safety-zone')?.value || '顶部 16%'),
    consistency: Number(document.getElementById('task-consistency')?.value || 95),
    prompt: generationPrompt,
    negativePrompt,
    note: isProductDetailDemoTask
      ? `模拟演示资料和 ${productDetailModules.length} 个详情页模块已锁定，正在本地创建可交互的模拟结果；本任务不会调用或扣除 Kie.ai 额度。`
      : isKieLiveTask
      ? type === '模特图'
        ? `已选择${tryonShotSetSelection.label}（${tryonShotSetSelection.shots.length} 张），并锁定${tryonPresentation.fit.label}、${tryonPresentation.length.label}、${tryonPresentation.zipper.label}、${tryonPresentation.styling.label}、${tryonPresentation.volume.label}、${tryonPresentation.expression.label}与${tryonPresentation.lighting.label}${tryonWhiteReference ? '，同时启用白底三视图强一致性参考' : ''}，正在提交 Kie.ai Nano Banana。`
        : type === '详情图'
          ? `三类参考图已锁定，细节部位为${detailFocus.label}；真实口袋取自服装模特图，内衬纹理与颜色精确取自材质图，模板锁定拉出动作和右侧留白，正在提交 Kie.ai Nano Banana。`
          : type === '产品细节图'
            ? `已锁定 ${productDetailImageJobs.length} 组一图一任务映射，正在提交 Kie.ai ${kieModelOption(kieModelId).label}。`
          : type === '产品详情页'
            ? `已按雪中飞 KIDS 淘系顺序锁定 ${productDetailModules.length} 个详情页模块；商品、模特、细节和数据资料职责已隔离，正在优先提交 Kie.ai ${kieModelOption(kieModelId).label}。`
          : `已选择${whiteViewSetSelection.label}（${whiteViewSetSelection.views.length} 张），锁定${GARMENT_STRUCTURE_OPTIONS.find(item => item.id === garmentStructure)?.label || '商品结构'}、${GARMENT_VOLUME_OPTIONS.find(item => item.id === garmentVolume)?.label || '按原图还原'}、${whiteSubjectScale}% 主体占比、纯白无影与安全留白${hasBackReference ? '，背面参考已优先锁定' : '；当前无真实背面参考，背面将按保守结构规则推断'}，正在提交 Kie.ai Nano Banana。`
      : type === '场景图'
        ? `已锁定${sceneTryonSourceCandidate ? `上身图结果“${sceneTryonSourceCandidate.name}”与` : ''}背景预设“${sceneAsset?.name || '默认背景'}”，正在生成场景主图。`
        : sellingPoints.length
          ? `已锁定 ${sellingPoints.length} 条卖点文案，任务正在执行 AI 生成。`
          : '字段快照已锁定，任务正在执行 AI 生成。',
    createdAt,
    autoAdvanceAt: Date.now() + 2200,
    events: [
      { title: '任务已创建，字段快照已锁定', time: '刚刚', state: 'is-done' },
      { title: isDetailWorkflow ? '服装模特图、布料材质图和细节模板图已分别锁定' : isProductDetailImage ? '商品主图与产品细节参考职责已分组锁定' : isProductDetailPage ? '商品、模特、工艺细节、参数尺码与版式资料已分组锁定' : sceneTryonSourceCandidate ? `上一步模特上身图已锁定 · ${sceneTryonSourceCandidate.name}` : tryonWhiteReference ? `白底正侧背三视图已锁定 · ${tryonWhiteReference.name}` : referenceAssets.garment.length ? `衣服原图已锁定 · ${REFERENCE_UPLOAD_GROUPS.map(group => `${group.label}${referenceAssets[group.id].length} 张`).join('、')}` : products.length ? `${products.length} 个单品源图质检通过` : '未上传原图且未关联单品', time: '刚刚', state: 'is-done' },
      ...(sellingPoints.length ? [{ title: `${sellingPoints.length} 条详情卖点文案已锁定`, time: '刚刚', state: 'is-done' }] : []),
      ...(type === '白底图' ? [{ title: `${whiteViewSetSelection.label}、纯白无影与 ${whiteSubjectScale}% 主体占比已锁定`, time: '刚刚', state: 'is-done' }] : []),
      ...(type === '白底图' ? [{ title: hasBackReference ? '真实背面参考已识别并设为背面最高依据' : '未提供真实背面参考，已启用保守背面重建规则', time: '刚刚', state: 'is-done' }] : []),
      ...(type === '模特图' ? [{ title: `${tryonShotSetSelection.label}与首张一致性锚点已锁定`, time: '刚刚', state: 'is-done' }] : []),
      ...(type === '详情图' ? [{ title: `${detailFocus.label}与口袋结构保护规则已锁定`, time: '刚刚', state: 'is-done' }] : []),
      ...(type === '产品细节图' ? [{ title: `${productDetailImageJobs.length} 组原图与细节的一对一映射已锁定`, time: '刚刚', state: 'is-done' }] : []),
      ...(type === '产品详情页' ? [{ title: `${productDetailModules.length} 个详情页模块与雪中飞 KIDS 顺序已锁定`, time: '刚刚', state: 'is-done' }] : []),
      ...(type === '场景图' && sceneAsset ? [{ title: `背景预设已锁定 · ${sceneAsset.name}`, time: '刚刚', state: 'is-done' }] : []),
      { title: '模板、资产与渠道配置已锁定', time: '刚刚', state: 'is-done' },
      { title: isProductDetailDemoTask ? '正在创建本地模拟演示结果' : isKieLiveTask ? `正在提交 Kie.ai ${kieModelOption(kieModelId).label} 任务` : 'AI 正在生成候选图', time: '当前节点', state: 'is-current' }
    ]
  };
  [digitalModel, pose, sceneAsset].filter(Boolean).forEach(asset => { asset.usage = Number(asset.usage || 0) + 1; });
  taskItems.unshift(task);
  state.referenceAssets = emptyReferenceAssets();
  state.originalImages = [];
  state.originalImageNames = [];
  state.originalImageViews = [];
  state.detailSellingPoints = '';
  state.detailGarmentImage = '';
  state.detailGarmentImageName = '';
  state.detailMaterialImage = '';
  state.detailMaterialImageName = '';
  state.detailTemplateImage = '';
  state.detailTemplateImageName = '';
  PRODUCT_DETAIL_IMAGE_UPLOAD_GROUPS.forEach(group => {
    const key = `productDetailImage${group.id[0].toUpperCase()}${group.id.slice(1)}Images`;
    state[key] = [];
    state[`${key}Names`] = [];
  });
  state.productDetailImageDetailImageModuleIds = [];
  state.productDetailImageDetailImageLabels = [];
  state.productDetailImageModuleIds = PRODUCT_DETAIL_IMAGE_MODULES.filter(item => item.default).map(item => item.id);
  state.productDetailImageStyle = 'clean';
  state.productDetailImageSellingPoints = '';
  PRODUCT_DETAIL_UPLOAD_GROUPS.forEach(group => {
    const key = `productDetail${group.id[0].toUpperCase()}${group.id.slice(1)}Images`;
    state[key] = [];
    state[`${key}Names`] = [];
  });
  state.productDetailModuleIds = PRODUCT_DETAIL_MODULES.map(item => item.id);
  state.productDetailSellingPoints = '';
  state.productDetailFacts = '';
  state.productDetailSizeNotes = '';
  state.productDetailDemoLoaded = false;
  state.taskStatus = '全部';
  state.taskSearch = '';
  state.selectedTasks.clear();
  persistProduction('任务', '创建生成任务', task.batch, { taskId: task.id, skus: task.skus, sourceIds: task.sourceIds, shootingAssets: { digitalModelId: task.digitalModelId, poseId: task.poseId, sceneAssetId: task.sceneAssetId }, snapshot: taskFieldSnapshot(task) });
  startTaskGeneration(task);
  updateNavCounts();
  return task;
}

function taskFieldSnapshot(task) {
  const snapshotReferenceAssets = normalizeReferenceAssets(task.referenceAssets, task.originalImages, task.originalImageNames, task.originalImageViews);
  return {
    productId: task.productId,
    productIds: task.productIds || (task.productId ? [task.productId] : []),
    productNames: task.productNames || [],
    sku: task.sku,
    skus: task.skus || (task.sku ? [task.sku] : []),
    productCategories: task.productCategories || [],
    productImages: task.productImages || [],
    referenceAssets: Object.fromEntries(REFERENCE_UPLOAD_GROUPS.map(group => [group.id, snapshotReferenceAssets[group.id].map(item => ({ name: item.name, view: item.view }))])),
    originalImageNames: task.originalImageNames || [],
    originalImageViews: task.originalImageViews || [],
    originalImageCount: Number(task.originalImageCount || task.originalImages?.length || 0),
    sellingPoints: taskSellingPoints(task),
    detailGarmentImageName: task.detailGarmentImageName || '',
    detailMaterialImageName: task.detailMaterialImageName || '',
    detailTemplateImageName: task.detailTemplateImageName || '',
    detailFocus: task.detailFocus || '',
    detailFocusLabel: task.detailFocusLabel || '',
    productDetailImageDetailImagesNames: task.productDetailImageDetailImagesNames || [],
    productDetailImageFunctionImagesNames: task.productDetailImageFunctionImagesNames || [],
    productDetailImageColorImagesNames: task.productDetailImageColorImagesNames || [],
    productDetailImageLayoutImagesNames: task.productDetailImageLayoutImagesNames || [],
    productDetailImageDetailImageModuleIds: task.productDetailImageDetailImageModuleIds || [],
    productDetailImageDetailImageLabels: task.productDetailImageDetailImageLabels || task.productDetailImageModuleLabels || [],
    productDetailImageModuleIds: task.productDetailImageModuleIds || [],
    productDetailImageModuleLabels: task.productDetailImageModuleLabels || [],
    productDetailImageSourceIndexes: task.productDetailImageSourceIndexes || [],
    productDetailImageSourceNames: task.productDetailImageSourceNames || [],
    productDetailImageStyle: task.productDetailImageStyle || 'clean',
    productDetailImageStyleLabel: task.productDetailImageStyleLabel || '',
    productDetailImageSellingPoints: task.productDetailImageSellingPoints || '',
    productDetailLookImagesNames: task.productDetailLookImagesNames || [],
    productDetailDetailImagesNames: task.productDetailDetailImagesNames || [],
    productDetailDataImagesNames: task.productDetailDataImagesNames || [],
    productDetailLayoutImagesNames: task.productDetailLayoutImagesNames || [],
    productDetailModuleIds: task.productDetailModuleIds || [],
    productDetailModuleLabels: task.productDetailModuleLabels || [],
    productDetailSellingPoints: task.productDetailSellingPoints || '',
    productDetailFacts: task.productDetailFacts || '',
    productDetailSizeNotes: task.productDetailSizeNotes || '',
    productDetailDemo: Boolean(task.productDetailDemo),
    sourceIds: task.sourceIds,
    sourceProductId: task.sourceProductId,
    sourceProductIds: task.sourceProductIds || [],
    generatedOutputsByProduct: task.generatedOutputsByProduct || [],
    digitalModelId: task.digitalModelId,
    digitalModelName: task.digitalModelName,
    digitalModelImage: task.digitalModelImage || '',
    stylingReferenceImage: task.stylingReferenceImage || '',
    stylingReferenceName: task.stylingReferenceName || '',
    stylingReferenceInstruction: task.stylingReferenceInstruction || '',
    poseId: task.poseId,
    poseName: task.poseName,
    poseImage: task.poseImage || '',
    tryonFit: task.tryonFit || '',
    tryonLength: task.tryonLength || '',
    tryonShotSet: task.tryonShotSet || 'closed',
    tryonShotSetLabel: task.tryonShotSetLabel || '',
    tryonFreePoseCount: Number(task.tryonFreePoseCount || 0),
    tryonFreePoseIds: task.tryonFreePoseIds || [],
    tryonZipper: task.tryonZipper || 'preserve',
    tryonExpression: task.tryonExpression || '',
    tryonLighting: task.tryonLighting || '',
    tryonStyling: task.tryonStyling || '',
    tryonWhiteSourceId: task.tryonWhiteSourceId || '',
    tryonWhiteSourceName: task.tryonWhiteSourceName || '',
    tryonReferenceImages: task.tryonReferenceImages || [],
    tryonReferenceLabels: task.tryonReferenceLabels || [],
    sceneAssetId: task.sceneAssetId,
    sceneAssetName: task.sceneAssetName,
    sceneSourceId: task.sceneSourceId || '',
    sceneSourceTaskId: task.sceneSourceTaskId || '',
    sceneSourceName: task.sceneSourceName || '',
    sceneSourceImage: task.sceneSourceImage || '',
    garmentStructure: task.garmentStructure || task.hoodType || 'reference',
    hoodType: task.hoodType || task.garmentStructure || 'reference',
    garmentVolume: task.garmentVolume || 'reference',
    whiteViewSet: task.whiteViewSet || 'standard-3',
    whiteViewSetLabel: task.whiteViewSetLabel || '',
    whiteSubjectScale: task.whiteSubjectScale || '74',
    type: task.type,
    template: task.template,
    channel: task.channel,
    targetChannels: taskChannels(task),
    ratio: task.ratio,
    dimensions: task.dimensions,
    resolution: task.resolution || '',
    fourKStrategy: task.fourKStrategy || 'direct',
    fourKPhase: task.fourKPhase || '',
    candidateCount: task.candidateCount,
    candidatesPerProduct: task.candidatesPerProduct || task.candidateCount,
    format: task.format,
    scene: task.scene,
    composition: task.composition,
    subjectScale: task.subjectScale,
    safetyZone: task.safetyZone,
    model: task.model,
    kieModelId: task.kieModelId || '',
    provider: task.provider || '',
    integration: task.integration || 'simulation',
    externalTasks: task.externalTasks || [],
    workflow: task.workflow,
    reviewPolicy: task.reviewPolicy || '生成完成后直接进入交付确认',
    archiveRule: task.archiveRule,
    consistency: task.consistency,
    prompt: task.prompt,
    negativePrompt: task.negativePrompt
  };
}

const scheduledTaskIds = new Set();
const scheduledKieTaskIds = new Set();
const submittingKieImageRegenerations = new Set();
const submittingKieTaskIds = new Set();

function refreshTaskGenerationUI(task) {
  updateNavCounts();
  if (['tasks', 'dashboard', 'assets'].includes(state.view)) render();
  if (state.view === 'create' && state.activeCreateTaskId === task.id) refreshCreateResultWorkspace(task);
}

function taskGenerationProducts(task) {
  const products = (task.productIds || []).map(id => productCatalog.find(item => item.id === id)).filter(Boolean);
  if (products.length) {
    if (task.type === '产品细节图' && task.productDetailImageDetailImages?.[0]) {
      return products.map(product => ({ ...product, image: task.productDetailImageDetailImages[0] }));
    }
    return products;
  }
  return [{ id: 'uploaded-source', sku: task.sku || '未关联 SKU', name: task.name, image: task.originalImages?.[0] || task.image }];
}

async function kieImagePayload(source, fileName, role, referenceView = 'unknown') {
  return {
    dataUrl: await window.KieClient.toDataUrl(source),
    fileName,
    role,
    referenceView
  };
}

function usesCleanTwoPassFourK(task) {
  return task?.type === '白底图' && task?.kieModelId === 'nano-banana-pro' && task?.resolution === '4K' && task?.fourKStrategy === 'clean-two-pass';
}

function taskReferenceRecords(task, product) {
  const assets = normalizeReferenceAssets(task?.referenceAssets, task?.originalImages, task?.originalImageNames, task?.originalImageViews);
  const records = [];
  REFERENCE_UPLOAD_GROUPS.forEach(group => {
    assets[group.id].forEach((item, index) => {
      if (!item?.image || records.some(record => record.source === item.image)) return;
      records.push({
        source: item.image,
        fileName: item.name || `${product?.sku || 'product'}-${group.id}-${index + 1}.png`,
        role: group.id === 'garment' ? 'product' : group.id,
        referenceView: group.id === 'garment' ? (item.view || inferProductReferenceView(item.name, index)) : 'detail',
        groupId: group.id
      });
    });
  });
  if (product?.image && !records.some(record => record.source === product.image)) {
    records.push({ source: product.image, fileName: `${product.sku || 'product'}-source.png`, role: 'product', referenceView: 'front', groupId: 'garment' });
  }
  return records;
}

async function buildKieTaskPayload(task, product, view = '', options = {}) {
  const resolution = options.resolution || task.resolution || '2K';
  const continuityUrl = String(options.continuityUrl || '');
  const shotPose = task.type === '模特图'
    ? (poseItems.find(item => item.id === options.poseId) || poseItems.find(item => item.id === task.poseId))
    : null;
  let images;
  if (Array.isArray(options.images) && options.images.length) {
    images = options.images.map((image, index) => ({
      ...(image.url ? { url: image.url } : { dataUrl: image.dataUrl }),
      fileName: image.fileName || `${product.sku || 'product'}-${view || index + 1}.png`,
      role: image.role || 'product',
      referenceView: image.referenceView || 'unknown'
    }));
  } else if (task.type === '详情图') {
    if (!task.detailGarmentImage || !task.detailMaterialImage || !task.detailTemplateImage) {
      throw new Error('口袋内衬特写缺少服装模特图、布料材质图或细节模板图');
    }
    images = await Promise.all([
      kieImagePayload(task.detailGarmentImage, task.detailGarmentImageName || `${task.sku || 'garment'}-model.png`, 'garment', 'detail'),
      kieImagePayload(task.detailMaterialImage, task.detailMaterialImageName || `${task.sku || 'garment'}-material.png`, 'material', 'detail'),
      kieImagePayload(task.detailTemplateImage, task.detailTemplateImageName || `${task.sku || 'garment'}-detail-template.png`, 'template', 'detail')
    ]);
  } else if (task.type === '产品细节图') {
    const sourceImages = task.productDetailImageDetailImages || [];
    const sourceNames = task.productDetailImageDetailImagesNames || [];
    const requestedSourceIndex = Number(options.sourceIndex);
    const legacyModuleIndex = Math.max(0, (task.productDetailImageModuleIds || []).indexOf(view));
    const sourceIndex = Number.isInteger(requestedSourceIndex) && requestedSourceIndex >= 0
      ? requestedSourceIndex
      : Number(task.productDetailImageSourceIndexes?.[legacyModuleIndex] ?? legacyModuleIndex);
    const source = sourceImages[sourceIndex];
    if (!source) throw new Error('产品细节图缺少当前映射的商品参考图');
    images = [await kieImagePayload(
      source,
      sourceNames[sourceIndex] || `${product.sku || 'product'}-detail-${sourceIndex + 1}.png`,
      'product',
      'detail'
    )];
  } else if (task.type === '产品详情页') {
    const productSources = [];
    (task.originalImages || []).forEach((source, index) => {
      if (!source || productSources.some(item => item.source === source)) return;
      productSources.push({
        source,
        fileName: task.originalImageNames?.[index] || `${product.sku || 'product'}-${index + 1}.png`,
        referenceView: task.originalImageViews?.[index] || inferProductReferenceView(task.originalImageNames?.[index], index)
      });
    });
    if (product.image && !productSources.some(item => item.source === product.image)) {
      productSources.push({ source: product.image, fileName: `${product.sku || 'product'}-source.png`, referenceView: 'front' });
    }
    if (!productSources.length) throw new Error('产品详情页缺少商品白底图或三视图');
    if (!task.productDetailLookImages?.length || !task.productDetailDetailImages?.length || !task.productDetailDataImages?.length) {
      throw new Error('产品详情页缺少模特上身图、工艺细节原图或参数与尺码资料');
    }
    const selectedSources = [];
    const addGroupSources = (groupId, limit) => {
      const groupKey = `productDetail${groupId[0].toUpperCase()}${groupId.slice(1)}Images`;
      const namesKey = `${groupKey}Names`;
      (task[groupKey] || []).slice(0, limit).forEach((source, index) => selectedSources.push({
        source,
        fileName: task[namesKey]?.[index] || `${product.sku || 'product'}-${groupId}-${index + 1}.png`,
        role: groupId,
        referenceView: 'detail'
      }));
    };
    const dataModules = new Set(['down-spec', 'warm-tech', 'product-info', 'size-guide']);
    const detailModules = new Set(['craft-details', 'fabric-lining']);
    const productModules = new Set(['colorways']);
    selectedSources.push(...productSources.slice(0, productModules.has(view) ? 2 : 1).map(item => ({ ...item, role: 'product' })));
    if (dataModules.has(view)) {
      addGroupSources('data', 2);
      addGroupSources('detail', 1);
      addGroupSources('look', 1);
    } else if (detailModules.has(view)) {
      addGroupSources('detail', 2);
      addGroupSources('look', 1);
      addGroupSources('data', 1);
    } else {
      addGroupSources('look', productModules.has(view) ? 1 : 2);
      addGroupSources('detail', 1);
      addGroupSources('data', 1);
    }
    addGroupSources('layout', 1);
    if (selectedSources.length < 6) {
      const preferredGroup = dataModules.has(view) ? 'data' : detailModules.has(view) ? 'detail' : 'look';
      const groupKey = `productDetail${preferredGroup[0].toUpperCase()}${preferredGroup.slice(1)}Images`;
      const namesKey = `${groupKey}Names`;
      (task[groupKey] || []).forEach((source, index) => {
        if (selectedSources.length >= 6 || selectedSources.some(item => item.source === source)) return;
        selectedSources.push({
          source,
          fileName: task[namesKey]?.[index] || `${product.sku || 'product'}-${preferredGroup}-${index + 1}.png`,
          role: preferredGroup,
          referenceView: 'detail'
        });
      });
    }
    images = await Promise.all(selectedSources.slice(0, 6).map(item =>
      kieImagePayload(item.source, item.fileName, item.role, item.referenceView)
    ));
  } else {
    const usesPoseReference = task.type === '模特图' && !continuityUrl && Boolean(shotPose?.image);
    const usesStylingReference = task.type === '模特图' && Boolean(task.stylingReferenceImage);
    const reservedAssets = task.type === '模特图'
      ? 1 + (continuityUrl || usesPoseReference ? 1 : 0) + (usesStylingReference ? 1 : 0)
      : 0;
    const productLimit = Math.max(1, 6 - reservedAssets);
    const lockedWhiteViews = task.type === '模特图'
      ? normalizedWhiteReferenceViews(task.tryonReferenceImages || [], task.tryonReferenceLabels || [])
      : [];
    if (lockedWhiteViews.length >= 3) {
      images = lockedWhiteViews.map((viewItem, index) => ({
        url: viewItem.image,
        fileName: `${product.sku || 'product'}-${['front', 'side', 'back'][index] || index + 1}.png`,
        role: 'product',
        referenceView: ['front', 'left', 'back'][index] || 'unknown'
      }));
    } else {
      const productSources = taskReferenceRecords(task, product);
      const requestedView = view === 'side' ? 'left' : view;
      const referencePriority = referenceView => {
        if (referenceView === requestedView) return 0;
        if (['left', 'right'].includes(requestedView) && ['left', 'right'].includes(referenceView)) return 1;
        if (referenceView === 'detail') return 2;
        if (requestedView === 'back' && ['left', 'right'].includes(referenceView)) return 3;
        if (referenceView === 'front') return requestedView === 'back' ? 4 : 3;
        if (referenceView === 'back') return requestedView === 'front' ? 4 : 3;
        return 5;
      };
      productSources.sort((a, b) => {
        const rolePriority = a.role === 'product' && b.role !== 'product' ? -1 : a.role !== 'product' && b.role === 'product' ? 1 : 0;
        return rolePriority || referencePriority(a.referenceView) - referencePriority(b.referenceView);
      });
      images = await Promise.all(productSources.slice(0, productLimit).map(item => kieImagePayload(item.source, item.fileName, item.role, item.referenceView)));
    }
    if (task.type === '模特图') {
      const modelReference = await kieImagePayload(task.digitalModelImage, `${task.digitalModelId || 'western-model'}.png`, 'model');
      const stylingReference = usesStylingReference
        ? await kieImagePayload(task.stylingReferenceImage, `${task.digitalModelId || 'western-model'}-styling.png`, 'styling')
        : null;
      if (continuityUrl) {
        images = [
          modelReference,
          ...(stylingReference ? [stylingReference] : []),
          { url: continuityUrl, fileName: `${product.sku || 'product'}-look-continuity.png`, role: 'continuity' },
          ...images
        ];
      } else if (shotPose?.image) {
        const poseReference = await kieImagePayload(shotPose.image, `${shotPose.id || 'shot-pose'}.png`, 'pose');
        images = [modelReference, ...(stylingReference ? [stylingReference] : []), poseReference, ...images];
      } else {
        images = [modelReference, ...(stylingReference ? [stylingReference] : []), ...images];
      }
    }
  }
  return {
    clientRequestId: String(options.clientRequestId || ''),
    mode: task.type === '模特图' ? 'tryon' : task.type === '详情图' ? 'detail-workflow' : task.type === '产品细节图' ? 'product-detail-image' : task.type === '产品详情页' ? 'product-detail' : 'white',
    productName: product.name || task.name,
    sku: product.sku || task.sku,
    digitalModelName: task.digitalModelName,
    stylingReferenceName: task.stylingReferenceName || '',
    stylingReferenceInstruction: task.stylingReferenceInstruction || '',
    poseName: shotPose?.name || task.poseName,
    tryonFit: task.tryonFit,
    tryonLength: task.tryonLength,
    tryonZipper: task.tryonZipper || 'preserve',
    tryonExpression: task.tryonExpression,
    tryonLighting: task.tryonLighting,
    tryonStyling: task.tryonStyling,
    tryonShotSet: task.tryonShotSet || 'closed',
    tryonShotId: view,
    tryonShotLabel: options.shotLabel || '',
    tryonShotPrompt: options.shotPrompt || '',
    tryonFraming: options.framing || 'full',
    tryonHoodWear: options.hoodWear || 'down',
    tryonContinuityMode: 'first-shot-anchor',
    tryonReferenceLabels: task.tryonReferenceLabels || [],
    tryonWhiteSourceName: task.tryonWhiteSourceName || '',
    garmentStructure: task.garmentStructure || task.hoodType || 'reference',
    hoodType: task.hoodType || task.garmentStructure || 'reference',
    garmentVolume: task.garmentVolume || 'reference',
    whiteViewSet: task.whiteViewSet || 'standard-3',
    whiteSubjectScale: task.whiteSubjectScale || '74',
    detailFocus: task.detailFocus || 'template',
    detailFocusLabel: task.detailFocusLabel || '',
    productDetailImageModuleId: task.type === '产品细节图' ? view : '',
    productDetailImageModuleLabel: task.type === '产品细节图' ? (options.moduleLabel || productDetailImageModule(view).title) : '',
    productDetailImageModuleOrder: task.type === '产品细节图' ? (options.moduleOrder || productDetailImageModule(view).order) : 0,
    productDetailImageStyle: task.productDetailImageStyle || 'clean',
    productDetailImageSellingPoints: task.productDetailImageSellingPoints || '',
    productDetailModuleId: task.type === '产品详情页' ? view : '',
    productDetailModuleLabel: task.type === '产品详情页' ? (options.moduleLabel || productDetailModule(view).title) : '',
    productDetailModuleOrder: task.type === '产品详情页' ? (options.moduleOrder || productDetailModule(view).order) : 0,
    productDetailSellingPoints: task.productDetailSellingPoints || '',
    productDetailFacts: task.productDetailFacts || '',
    productDetailSizeNotes: task.productDetailSizeNotes || '',
    operation: options.operation || 'generate',
    repairInstruction: options.repairInstruction || '',
    prompt: options.prompt || task.prompt,
    view,
    aspectRatio: task.ratio,
    model: options.model || (task.type === '模特图'
      ? (task.kieModelId || identityPreservingKieModel)
      : (task.kieModelId || (['产品细节图', '产品详情页'].includes(task.type) ? identityPreservingKieModel : 'nano-banana-pro'))),
    resolution,
    outputFormat: String(task.format || 'PNG').toLowerCase(),
    images
  };
}

async function regenerateKieResultImage(task, productId, candidateIndex, repairInstruction = '') {
  if (!task || task.integration !== 'kie' || !['白底图', '模特图', '详情图', '产品细节图', '产品详情页'].includes(task.type)) {
    return showToast('当前仅支持 Kie 白底图、模特上身图、口袋内衬特写、产品细节图和产品详情页模块单张重生', 'info');
  }
  if (!window.KieClient) return showToast('Kie 客户端未加载，请刷新页面后重试', 'triangle-alert');
  if (task.status === '生成中' || task.singleRegeneration || submittingKieImageRegenerations.has(task.id)) {
    return showToast('已有图片正在重新生成，请等待当前任务完成', 'loader-circle');
  }
  if (['已完成', '已归档'].includes(task.status)) {
    return showToast('已归档任务不可直接改图，请先复制为新任务', 'archive');
  }

  const normalizedProductId = productId || 'uploaded-source';
  const group = createResultGroups(task).find(item => (item.productId || 'uploaded-source') === normalizedProductId);
  const currentImage = group?.images?.[candidateIndex];
  if (!currentImage) return showToast('没有找到要重新生成的图片', 'image-off');
  if (task.type === '白底图' && !String(repairInstruction).trim()) {
    task.whiteRepairDraftOpen = true;
    refreshCreateResultWorkspace(task);
    requestAnimationFrame(() => document.getElementById('white-repair-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    return;
  }

  const flattenedRemotes = [];
  (task.externalTasks || []).forEach((remote, remoteIndex) => {
    if ((remote.productId || 'uploaded-source') !== normalizedProductId) return;
    (remote.resultUrls || []).forEach((url, resultIndex) => flattenedRemotes.push({ remote, remoteIndex, resultIndex, url }));
  });
  const target = flattenedRemotes[candidateIndex];
  if (!target?.remote?.taskId) return showToast('该图片缺少原始生成记录，暂时无法单张重生', 'triangle-alert');

  const isTryon = task.type === '模特图';
  const isDetail = task.type === '详情图';
  const isProductDetailImage = task.type === '产品细节图';
  const isProductDetail = task.type === '产品详情页';
  const viewSet = isTryon
    ? resolvedTryonShotSet(task).shots
    : isDetail
      ? [{ id: 'detail', label: task.detailFocusLabel || '口袋内衬特写' }]
      : isProductDetailImage
        ? productDetailImageGenerationJobs(task, false)
      : isProductDetail
        ? (task.productDetailModuleIds || PRODUCT_DETAIL_MODULES.map(item => item.id)).map(productDetailModule).map(item => ({ ...item, label: item.title }))
        : whiteViewSet(task.whiteViewSet).views;
  const shot = viewSet.find(item => (item.jobId || item.id) === target.remote.view) || viewSet[candidateIndex];
  if (!shot) return showToast(`没有找到该图片对应的${isTryon ? '拍摄镜头' : isDetail ? '细节模板' : isProductDetailImage ? '产品细节模块' : isProductDetail ? '详情页模块' : '商品视角'}`, 'camera-off');
  const product = taskGenerationProducts(task).find(item => item.id === normalizedProductId) || taskGenerationProducts(task)[0];
  const firstShot = viewSet[0];
  const firstRemote = isTryon ? (task.externalTasks || []).find(remote =>
    (remote.productId || 'uploaded-source') === normalizedProductId
    && remote.view === firstShot?.id
    && remote.state === 'success'
    && remote.resultUrls?.[0]
  ) : null;
  const isClosedTryonSet = isTryon && task.tryonShotSet === 'closed';
  const isRegeneratingFirstTryonShot = isTryon && shot.id === firstShot?.id;
  const verifiedClosedAnchor = isClosedTryonSet
    && firstRemote?.tryonShotSetId === 'closed'
    && firstRemote?.submittedTryonZipper === 'closed'
    && firstRemote?.resultUrls?.[0]
      ? firstRemote.resultUrls[0]
      : '';
  const continuityUrl = isTryon
    ? isClosedTryonSet
      ? (isRegeneratingFirstTryonShot ? '' : verifiedClosedAnchor)
      : (firstRemote?.resultUrls?.[0] || group.images?.[0] || '')
    : '';
  if (isTryon && !isClosedTryonSet && !continuityUrl) return showToast('缺少首张定妆图，无法保证模特、服装和背景一致', 'image-off');

  submittingKieImageRegenerations.add(task.id);
  try {
    let repairImages;
    if (task.type === '白底图') {
      const assets = normalizeReferenceAssets(task.referenceAssets, task.originalImages, task.originalImageNames, task.originalImageViews);
      const main = assets.garment[0];
      if (!main?.image) throw new Error('原始主图缺失，无法执行严格修复');
      const localReferences = [
        { ...main, role: 'product', referenceView: 'front' },
        ...assets.hood.slice(0, 1).map(item => ({ ...item, role: 'hood', referenceView: 'detail' })),
        ...assets.detail.slice(0, 3).map(item => ({ ...item, role: 'detail', referenceView: 'detail' }))
      ];
      const targetInput = String(currentImage).startsWith('data:')
        ? { dataUrl: currentImage, fileName: `${product.sku || task.sku || 'product'}-current-result.png`, role: 'target', referenceView: 'front' }
        : { url: currentImage, fileName: `${product.sku || task.sku || 'product'}-current-result.png`, role: 'target', referenceView: 'front' };
      const referenceInputs = await Promise.all(localReferences.map((item, index) =>
        kieImagePayload(item.image, item.name || `${product.sku || 'product'}-repair-${index + 1}.png`, item.role, item.referenceView)
      ));
      repairImages = [targetInput, ...referenceInputs].slice(0, 6);
    }
    const payload = await buildKieTaskPayload(task, product, shot.id, {
      clientRequestId: `${task.id}:single-regeneration:${normalizedProductId}:${shot.jobId || shot.id}:${Date.now()}`,
      resolution: target.remote.submittedResolution || task.resolution || '2K',
      poseId: shot.poseId,
      shotLabel: shot.label,
      shotPrompt: shot.prompt,
      framing: shot.framing,
      hoodWear: shot.hoodWear,
      continuityUrl,
      moduleLabel: shot.title || shot.label,
      moduleOrder: shot.order,
      sourceIndex: shot.sourceIndex,
      prompt: isProductDetailImage ? buildProductDetailImageModulePrompt(task.prompt, shot, task) : isProductDetail ? buildProductDetailModulePrompt(task.prompt, shot, task) : undefined,
      ...(task.type === '白底图' ? {
        operation: 'repair',
        repairInstruction: String(repairInstruction).trim(),
        images: repairImages,
        model: identityPreservingKieModel
      } : {})
    });
    const remote = await window.KieClient.createTask(payload);
    const previousRemote = {
      ...target.remote,
      resultUrls: [...(target.remote.resultUrls || [])]
    };
    task.singleRegeneration = {
      productId: normalizedProductId,
      candidateIndex,
      remoteIndex: target.remoteIndex,
      resultIndex: target.resultIndex,
      label: shot.label,
      beforeImage: currentImage,
      model: task.type === '白底图' ? identityPreservingKieModel : (remote.model || task.kieModelId),
      returnStatus: task.status,
      previousRemote
    };
    task.externalTasks[target.remoteIndex] = {
      taskId: remote.taskId,
      productId: normalizedProductId,
      sku: product.sku || task.sku,
      view: shot.jobId || shot.id,
      viewModuleId: isProductDetailImage ? shot.id : '',
      sourceIndex: isProductDetailImage ? shot.sourceIndex : null,
      viewLabel: shot.label,
      generationPhase: 'single-regeneration',
      submittedModel: remote.model || task.kieModelId,
      submittedResolution: remote.resolution || task.resolution || '2K',
      submittedAspectRatio: remote.aspectRatio || task.ratio,
      submittedOutputFormat: remote.outputFormat || String(task.format || 'PNG').toLowerCase(),
      tryonContinuityMode: isTryon ? 'first-shot-anchor' : '',
      continuityAnchorTaskId: isTryon ? (firstRemote?.taskId || target.remote.taskId) : '',
      tryonShotSetId: isTryon ? task.tryonShotSet || 'closed' : '',
      submittedTryonZipper: isTryon ? task.tryonZipper || resolvedTryonShotSet(task).zipper : '',
      state: 'waiting',
      resultUrls: []
    };
    task.status = '生成中';
    task.progress = Math.max(20, Math.round(((task.externalTasks.length - 1) / Math.max(1, task.externalTasks.length)) * 100));
    task.outputs = `${Math.max(0, task.externalTasks.length - 1)} / ${task.externalTasks.length}`;
    task.updated = '刚刚';
    task.note = task.type === '白底图' ? `正在按修复意见更新 ${shot.label}，原始主图继续锁定版型与颜色。` : `正在重新生成 ${shot.label}，其余图片保持不变。`;
    if (task.type === '白底图') {
      task.whiteRepairDraftOpen = false;
      task.lastWhiteRepairInstruction = String(repairInstruction).trim();
    }
    task.events = [
      ...(task.events || []).filter(event => event.state !== 'is-current'),
      { title: `${shot.label}已提交单张重生`, time: '刚刚', state: 'is-done' },
      { title: isTryon ? (isClosedTryonSet && !continuityUrl ? '正在隔离旧敞开定妆图，并按闭合拉链重新生成' : '正在继承已验证套组的模特、服装与背景') : isDetail ? '正在按三类参考图和真实口袋结构重新生成' : isProductDetailImage ? '正在按商品主图、局部参考和模块证据隔离规则重生' : isProductDetail ? '正在按商品、模特、细节、数据和版式职责隔离规则重生' : '正在以当前结果为编辑底稿，并用原始主图校正版型与颜色', time: '当前节点', state: 'is-current' }
    ];
    persistProduction('任务', '单张图片重新生成', task.batch, {
      taskId: task.id,
      productId: normalizedProductId,
      candidateIndex,
      view: shot.id,
      remoteTaskId: remote.taskId,
      repairInstruction: task.type === '白底图' ? String(repairInstruction).trim() : ''
    });
    refreshTaskGenerationUI(task);
    scheduleKiePoll(task, 1000);
    showToast(`${shot.label}正在重新生成，其余图片不会变化`, 'refresh-cw');
  } catch (error) {
    showToast(`单张重生提交失败：${error?.message || error}`, 'triangle-alert');
  } finally {
    submittingKieImageRegenerations.delete(task.id);
  }
}

function failKieGeneration(task, error) {
  const regeneration = task.singleRegeneration;
  if (regeneration) {
    if (regeneration.previousRemote && Number.isInteger(regeneration.remoteIndex)) {
      task.externalTasks[regeneration.remoteIndex] = regeneration.previousRemote;
    }
    task.status = regeneration.returnStatus || '待交付';
    task.progress = 100;
    task.outputs = `${task.candidateCount} / ${task.candidateCount}`;
    task.updated = '刚刚';
    task.note = `${regeneration.label || '该图片'}重新生成失败，原图已保留：${error?.message || error}`;
    task.events = [
      ...(task.events || []).filter(event => event.state !== 'is-current'),
      { title: `${regeneration.label || '单张图片'}重新生成失败，原图已保留`, time: '刚刚', state: 'is-error' },
      { title: '原组图未受影响，可再次尝试', time: '当前节点', state: 'is-current' }
    ];
    delete task.singleRegeneration;
    persistProduction('任务', '单张图片重新生成失败并恢复原图', task.batch, {
      taskId: task.id,
      error: error?.message || String(error || '')
    });
    refreshTaskGenerationUI(task);
    return showToast(`${regeneration.label || '图片'}重生失败，原图已保留`, 'triangle-alert');
  }
  task.status = '异常';
  task.progress = 100;
  task.updated = '刚刚';
  task.error = error?.message || String(error || 'Kie.ai 生成失败');
  task.note = `Kie.ai ${kieModelOption(task.kieModelId).label} 任务未完成：${task.error}`;
  task.events = [
    ...(task.events || []).filter(event => event.state !== 'is-current'),
    { title: 'Kie.ai 任务执行失败', time: '刚刚', state: 'is-error' },
    { title: task.error, time: '当前节点', state: 'is-current' }
  ];
  persistProduction('任务', 'Kie.ai 生成失败', task.batch, {
    taskId: task.id,
    error: task.error,
    fourKPhase: task.fourKPhase || '',
    baseExternalTasks: task.baseExternalTasks || [],
    externalTasks: task.externalTasks || []
  });
  refreshTaskGenerationUI(task);
  showToast(`${task.batch} 生成失败：${task.error}`, 'triangle-alert');
}

async function startKieGeneration(task) {
  if (!window.KieClient) return failKieGeneration(task, new Error('Kie 客户端未加载'));
  if (submittingKieTaskIds.has(task.id)) return;
  if (productionStore?.withLock) {
    return productionStore.withLock(`kie-submit:${task.id}`, async () => {
      await productionStore.refresh?.();
      const storedTasks = productionStore.get('tasks', []);
      const storedTask = storedTasks.find(item => item.id === task.id);
      if (storedTask) Object.assign(task, storedTask);
      if (storedTask && storedTask.status !== '生成中') return;
      return startKieGenerationUnlocked(task);
    });
  }
  return startKieGenerationUnlocked(task);
}

async function startKieGenerationUnlocked(task) {
  if (submittingKieTaskIds.has(task.id)) return;
  submittingKieTaskIds.add(task.id);
  try {
    const twoPassFourK = usesCleanTwoPassFourK(task);
    if (twoPassFourK && !['base', 'final'].includes(task.fourKPhase)) task.fourKPhase = 'base';
    const phase = twoPassFourK ? task.fourKPhase : 'final';
    const submittedResolution = phase === 'base' ? '2K' : (task.resolution || '2K');
    const products = taskGenerationProducts(task);
    const submittedModel = task.submittedKieModelId || task.kieModelId || (['模特图', '产品细节图', '产品详情页'].includes(task.type) ? identityPreservingKieModel : 'nano-banana-pro');
    task.submittedKieModelId = submittedModel;
    const views = task.type === '白底图'
      ? whiteViewSet(task.whiteViewSet).views
      : task.type === '模特图'
        ? resolvedTryonShotSet(task).shots
        : task.type === '产品细节图'
          ? productDetailImageGenerationJobs(task, false)
        : task.type === '产品详情页'
          ? (task.productDetailModuleIds || PRODUCT_DETAIL_MODULES.map(item => item.id)).map(productDetailModule).map(item => ({ ...item, label: item.title }))
          : [{ id: 'detail', label: task.detailFocusLabel || '口袋内衬特写' }];
    const jobs = products.flatMap(product => views.map(view => ({ product, view })));
    const sequentialTryon = task.type === '模特图';
    task.externalTasks ||= [];
    for (const job of jobs) {
      const { product, view } = job;
      const viewKey = view.jobId || view.id;
      if (task.externalTasks.some(item => item.productId === product.id && (item.view || '') === viewKey && item.taskId)) continue;
      const firstView = views[0];
      const firstResult = task.externalTasks.find(item =>
        item.productId === product.id
        && item.view === (firstView.jobId || firstView.id)
        && item.state === 'success'
        && item.resultUrls?.[0]
      );
      const continuityUrl = sequentialTryon && view.id !== firstView.id ? firstResult?.resultUrls?.[0] || '' : '';
      if (sequentialTryon && view.id !== firstView.id && !continuityUrl) break;
      const draft = phase === 'final' && twoPassFourK
        ? (task.baseExternalTasks || []).find(item => item.productId === product.id && (item.view || '') === viewKey)
        : null;
      const draftUrl = draft?.resultUrls?.[0] || '';
      if (phase === 'final' && twoPassFourK && !draftUrl) {
        throw new Error(`${product.sku || '商品'} · ${view.label}缺少可用的 2K 纯净底稿，已停止 4K 定稿。`);
      }
      task.note = phase === 'base'
        ? `正在提交 ${product.sku || '商品'} · ${view.label} 2K 纯净底稿。`
        : `正在提交 ${product.sku || '商品'} · ${view.label}${twoPassFourK ? '原生 4K 定稿' : '生成任务'}。`;
      const phaseStart = phase === 'base' ? 10 : twoPassFourK ? 55 : 10;
      const phaseSpan = twoPassFourK ? 12 : 15;
      task.progress = Math.max(phaseStart, Math.round(phaseStart + (task.externalTasks.length / Math.max(1, jobs.length)) * phaseSpan));
      refreshTaskGenerationUI(task);
      const clientRequestId = `${task.id}:${phase}:${product.id}:${viewKey}`;
      const payload = await buildKieTaskPayload(task, product, view.id, phase === 'final' && twoPassFourK
        ? {
            resolution: '4K',
            prompt: whiteNativeFourKRefinePrompt,
            images: [{ url: draftUrl, fileName: `${product.sku || 'product'}-${view.id}-clean-2k.png`, role: 'product', referenceView: view.id }],
            clientRequestId
          }
        : {
            resolution: submittedResolution,
            poseId: view.poseId,
            shotLabel: view.label,
            shotPrompt: view.prompt,
            framing: view.framing,
            hoodWear: view.hoodWear,
            continuityUrl,
            moduleLabel: view.title || view.label,
            moduleOrder: view.order,
            sourceIndex: view.sourceIndex,
            model: submittedModel,
            clientRequestId,
            prompt: task.type === '产品细节图' ? buildProductDetailImageModulePrompt(task.prompt, view, task) : task.type === '产品详情页' ? buildProductDetailModulePrompt(task.prompt, view, task) : undefined
          });
      const remote = await window.KieClient.createTask(payload);
      task.externalTasks.push({
        taskId: remote.taskId,
        productId: product.id,
        sku: product.sku || task.sku,
        view: viewKey,
        viewModuleId: task.type === '产品细节图' ? view.id : '',
        sourceIndex: task.type === '产品细节图' ? view.sourceIndex : null,
        viewLabel: view.label,
        tryonShotSetId: sequentialTryon ? task.tryonShotSet || 'closed' : '',
        submittedTryonZipper: sequentialTryon ? task.tryonZipper || resolvedTryonShotSet(task).zipper : '',
        generationPhase: phase,
        submittedModel: remote.model || task.kieModelId,
        submittedResolution: remote.resolution || submittedResolution,
        submittedAspectRatio: remote.aspectRatio || task.ratio,
        submittedOutputFormat: remote.outputFormat || String(task.format || 'PNG').toLowerCase(),
        tryonContinuityMode: sequentialTryon ? 'first-shot-anchor' : '',
        continuityAnchorTaskId: continuityUrl ? firstResult?.taskId || '' : '',
        state: 'waiting',
        resultUrls: []
      });
      persistProduction();
      if (sequentialTryon) break;
    }
    task.note = phase === 'base'
      ? `已提交 ${task.externalTasks.length} 个 2K 纯净底稿任务，完成后将自动进入原生 4K 定稿。`
      : sequentialTryon
        ? `已提交 ${task.externalTasks.length} / ${jobs.length} 个上身镜头。首张作为定妆参考，后续镜头将依次继承整套服装。`
        : `已提交 ${task.externalTasks.length} 个${twoPassFourK ? '原生 4K 定稿' : ` Kie.ai ${kieModelOption(task.kieModelId).label}`}任务，正在等待结果。`;
    task.events = [
      ...(task.events || []).filter(event => event.state !== 'is-current'),
      { title: `${task.externalTasks.length} 个${phase === 'base' ? ' 2K 纯净底稿' : twoPassFourK ? '原生 4K 定稿' : ' Kie.ai'}任务已提交`, time: '刚刚', state: 'is-done' },
      { title: phase === 'base' ? '正在清除复杂原图的场景信息' : twoPassFourK ? 'Nano Banana Pro 正在生成原生 4K 定稿' : `${kieModelOption(task.kieModelId).label} 正在生成图片`, time: '当前节点', state: 'is-current' }
    ];
    task.progress = Math.max(phase === 'base' ? 20 : twoPassFourK ? 60 : 20, task.progress);
    persistProduction();
    scheduleKiePoll(task, 1000);
  } catch (error) {
    failKieGeneration(task, error);
  } finally {
    submittingKieTaskIds.delete(task.id);
  }
}

function startNativeFourKFinalPass(task) {
  const drafts = task.externalTasks || [];
  const missingDraft = drafts.find(remote => remote.state !== 'success' || !remote.resultUrls?.length);
  if (missingDraft) return failKieGeneration(task, new Error(`${missingDraft.viewLabel || '商品'}的 2K 纯净底稿不可用，无法进入原生 4K 定稿。`));
  task.baseExternalTasks = drafts.map(remote => ({ ...remote }));
  task.externalTasks = [];
  task.fourKPhase = 'final';
  task.progress = 55;
  task.outputs = `0 / ${task.baseExternalTasks.length}`;
  task.updated = '刚刚';
  task.note = '2K 纯净底稿已完成。原始场景图已从链路中移除，正在仅使用纯净底稿生成 Nano Banana Pro 原生 4K。';
  task.events = [
    ...(task.events || []).filter(event => event.state !== 'is-current'),
    { title: `${task.baseExternalTasks.length} 张 2K 纯净底稿已完成`, time: '刚刚', state: 'is-done' },
    { title: '原始场景图已隔离，正在提交原生 4K 定稿', time: '当前节点', state: 'is-current' }
  ];
  persistProduction('任务', '进入原生 4K 定稿', task.batch, {
    taskId: task.id,
    draftTaskIds: task.baseExternalTasks.map(remote => remote.taskId)
  });
  refreshTaskGenerationUI(task);
  return startKieGeneration(task);
}

function completeKieGeneration(task) {
  const regeneration = task.singleRegeneration;
  const groupMap = new Map();
  (task.externalTasks || []).forEach(remote => {
    const productId = remote.productId || 'uploaded-source';
    if (!groupMap.has(productId)) groupMap.set(productId, { productId, sku: remote.sku || task.sku, images: [], viewLabels: [] });
    const group = groupMap.get(productId);
    (remote.resultUrls || []).forEach((url, index) => {
      group.images.push(url);
      group.viewLabels.push(index ? `${remote.viewLabel || '效果'} ${index + 1}` : (remote.viewLabel || '上身效果'));
    });
  });
  const groups = [...groupMap.values()].filter(group => group.images.length).map(group => ({ ...group, candidateCount: group.images.length }));
  if (!groups.length) return failKieGeneration(task, new Error('Kie.ai 返回成功，但没有生成图片地址'));
  task.generatedOutputsByProduct = groups;
  task.candidatesPerProduct = Math.max(1, ...groups.map(group => group.images.length));
  task.candidateCount = groups.reduce((count, group) => count + group.images.length, 0);
  task.outputImage = groups[0].images[0];
  task.outputs = `${task.candidateCount} / ${task.candidateCount}`;
  if (regeneration) {
    task.kieHistoricalCreditsConsumed = Number(task.kieHistoricalCreditsConsumed || 0) + Number(regeneration.previousRemote?.creditsConsumed || 0);
  }
  task.kieCreditsConsumed = Number(task.kieHistoricalCreditsConsumed || 0) + [...(task.baseExternalTasks || []), ...(task.externalTasks || [])]
    .reduce((sum, remote) => sum + Number(remote.creditsConsumed || 0), 0);
  if (regeneration) {
    const regeneratedGroup = groups.find(group => (group.productId || 'uploaded-source') === regeneration.productId);
    const regeneratedImage = regeneratedGroup?.images?.[regeneration.candidateIndex];
    const repairBeforeImage = regeneration.beforeImage
      || regeneration.previousRemote?.resultUrls?.[Number(regeneration.resultIndex) || 0]
      || '';
    if (regeneratedImage && repairBeforeImage) {
      task.repairComparisons ||= {};
      task.repairComparisons[repairComparisonKey(regeneration.productId, regeneration.candidateIndex)] = {
        beforeImage: repairBeforeImage,
        afterImage: regeneratedImage,
        label: regeneration.label || '单张图片',
        repairedAt: new Date().toISOString()
      };
    }
    const selectedIndex = task.selectedCandidates?.[regeneration.productId];
    if (Number.isInteger(selectedIndex)) {
      const selectedImage = regeneratedGroup?.images?.[selectedIndex];
      if (selectedImage) task.outputImage = selectedImage;
    }
    if (regeneratedImage && selectedIndex === regeneration.candidateIndex) {
      assetItems
        .filter(asset => asset.taskId === task.id && (asset.productId || 'uploaded-source') === regeneration.productId)
        .forEach(asset => { asset.image = regeneratedImage; });
    }
    task.status = regeneration.returnStatus || '待交付';
    task.progress = 100;
    task.updated = '刚刚';
    task.error = '';
    task.note = `${regeneration.label || '单张图片'}已重新生成，可滑动对比修复前后并分别下载。组内其它图片保持不变。`;
    task.events = [
      ...(task.events || []).filter(event => event.state !== 'is-current'),
      { title: `${regeneration.label || '单张图片'}重新生成完成`, time: '刚刚', state: 'is-done' },
      { title: '等待选图与交付确认', time: '当前节点', state: 'is-current' }
    ];
    delete task.singleRegeneration;
    persistProduction('任务', '单张图片重新生成完成', task.batch, {
      taskId: task.id,
      productId: regeneration.productId,
      candidateIndex: regeneration.candidateIndex,
      comparisonSaved: Boolean(regeneratedImage && repairBeforeImage)
    });
    refreshTaskGenerationUI(task);
    return showToast(`${regeneration.label || '图片'}已更新，其余图片保持不变`, 'circle-check');
  }
  completeTaskGeneration(task);
}

function readRemoteImageDimensions(url) {
  return new Promise(resolve => {
    const image = new Image();
    const timeout = window.setTimeout(() => resolve({ width: 0, height: 0 }), 15000);
    image.onload = () => {
      window.clearTimeout(timeout);
      resolve({ width: image.naturalWidth || 0, height: image.naturalHeight || 0 });
    };
    image.onerror = () => {
      window.clearTimeout(timeout);
      resolve({ width: 0, height: 0 });
    };
    image.src = url;
  });
}

async function validateNativeFourK(task) {
  const remotes = task.externalTasks || [];
  const expectedModel = task.singleRegeneration?.model || task.kieModelId || (task.type === '模特图' ? identityPreservingKieModel : 'nano-banana-pro');
  const requestMismatch = remotes.find(remote =>
    (remote.requestModel || remote.submittedModel) !== expectedModel
    || (remote.requestResolution || remote.submittedResolution) !== '4K'
  );
  if (requestMismatch) {
    failKieGeneration(task, new Error(`4K请求校验失败：Kie 实际收到的模型为 ${requestMismatch.requestModel || requestMismatch.submittedModel || '未知'}，分辨率为 ${requestMismatch.requestResolution || requestMismatch.submittedResolution || '未知'}。已阻止低分辨率结果进入交付。`));
    return false;
  }
  const outputs = remotes.flatMap(remote => (remote.resultUrls || []).map(url => ({ remote, url })));
  const dimensions = await Promise.all(outputs.map(async output => {
    const inspected = output.remote.resultImages?.find(image => image.url === output.url);
    if (inspected?.width && inspected?.height) {
      return {
        width: inspected.width,
        height: inspected.height,
        source: 'server',
        error: '',
      };
    }
    const browserSize = await readRemoteImageDimensions(output.url);
    return {
      ...browserSize,
      source: 'browser',
      error: inspected?.error || (!browserSize.width || !browserSize.height ? '浏览器加载图片失败或超过 15 秒' : ''),
    };
  }));
  dimensions.forEach((size, index) => {
    outputs[index].remote.actualDimensions = size.width && size.height ? `${size.width} × ${size.height} px` : `无法读取：${size.error || '未知原因'}`;
  });
  const unreadable = dimensions.findIndex(size => !size.width || !size.height);
  if (unreadable >= 0) {
    const output = outputs[unreadable];
    const size = dimensions[unreadable];
    const label = output?.remote?.viewLabel || `候选 ${unreadable + 1}`;
    let host = '未知域名';
    try {
      host = new URL(output?.url || '').hostname || host;
    } catch {
      // The server diagnostic below already contains the useful URL error.
    }
    failKieGeneration(task, new Error(`Kie 已生成${label}，但无法读取图片文件头。任务 ID：${output?.remote?.taskId || '未知'}；结果域名：${host}；诊断：${size.error || '未知读取错误'}。这不是低分辨率结论，请检查结果地址是否过期或被图片源站拒绝访问。`));
    return false;
  }
  const undersized = dimensions.findIndex(size => Math.max(size.width, size.height) < KIE_FOUR_K_MIN_LONG_EDGE);
  if (undersized >= 0) {
    const size = dimensions[undersized];
    const label = outputs[undersized]?.remote?.viewLabel || `候选 ${undersized + 1}`;
    failKieGeneration(task, new Error(`Kie 4K档高清校验未通过：${label} 实际为 ${size.width || '?'} × ${size.height || '?'} px，最长边需至少 ${KIE_FOUR_K_MIN_LONG_EDGE} px。系统不会使用插值或第三方放大，请重新生成。`));
    return false;
  }
  task.actualDimensions = dimensions[0] ? `${dimensions[0].width} × ${dimensions[0].height} px` : '';
  task.nativeFourKVerified = true;
  return true;
}

function scheduleKiePoll(task, delay = 3000) {
  if (!task || task.integration !== 'kie' || task.status !== '生成中' || scheduledKieTaskIds.has(task.id)) return;
  scheduledKieTaskIds.add(task.id);
  window.setTimeout(async () => {
    scheduledKieTaskIds.delete(task.id);
    if (task.status !== '生成中') return;
    try {
      if (!task.externalTasks?.length) return startKieGeneration(task);
      const records = await Promise.all(task.externalTasks.map(remote => window.KieClient.getTask(remote.taskId)));
      records.forEach((record, index) => {
        Object.assign(task.externalTasks[index], record);
      });
      const failed = task.externalTasks.find(remote => remote.state === 'fail');
      if (failed) return failKieGeneration(task, new Error(failed.failMsg || failed.failCode || 'Kie.ai 生成失败'));
      const completed = task.externalTasks.filter(remote => remote.state === 'success' && remote.resultUrls?.length).length;
      const expectedTotal = task.type === '模特图'
        ? Math.max(resolvedTryonShotSet(task).shots.length * taskGenerationProducts(task).length, task.externalTasks.length)
        : task.type === '产品细节图'
          ? Math.max(productDetailImageGenerationJobs(task, false).length * taskGenerationProducts(task).length, task.externalTasks.length)
        : task.externalTasks.length;
      const progressValues = task.externalTasks.map(remote => remote.state === 'success' ? 100 : remote.progress || (remote.state === 'generating' ? 60 : 30));
      const remoteProgress = Math.round(progressValues.reduce((sum, value) => sum + value, 0) / Math.max(1, expectedTotal));
      task.progress = usesCleanTwoPassFourK(task)
        ? task.fourKPhase === 'base'
          ? Math.max(20, Math.min(50, Math.round(15 + remoteProgress * .35)))
          : Math.max(60, Math.min(99, Math.round(55 + remoteProgress * .44)))
        : Math.max(20, Math.min(99, remoteProgress));
      task.outputs = `${completed} / ${expectedTotal}`;
      task.updated = '刚刚';
      task.kiePollErrors = 0;
      persistProduction();
      refreshTaskGenerationUI(task);
      if (completed === task.externalTasks.length) {
        if (['模特图', '产品细节图'].includes(task.type) && task.externalTasks.length < expectedTotal) return startKieGeneration(task);
        if (usesCleanTwoPassFourK(task) && task.fourKPhase === 'base') return startNativeFourKFinalPass(task);
        if (task.resolution === '4K' && !(await validateNativeFourK(task))) return;
        return completeKieGeneration(task);
      }
      scheduleKiePoll(task, 3000);
    } catch (error) {
      task.kiePollErrors = Number(task.kiePollErrors || 0) + 1;
      if (task.kiePollErrors >= 5) return failKieGeneration(task, error);
      task.note = `查询 Kie.ai 状态暂时失败，正在重试（${task.kiePollErrors}/5）。`;
      persistProduction();
      scheduleKiePoll(task, 5000);
    }
  }, Math.max(0, delay));
}

function startTaskGeneration(task) {
  if (task?.integration === 'kie') {
    startKieGeneration(task);
    return;
  }
  scheduleTaskSimulation(task);
}

function scheduleTaskSimulation(task) {
  if (!task || task.status !== '生成中' || task.paused || scheduledTaskIds.has(task.id)) return;
  scheduledTaskIds.add(task.id);
  const completeDelay = Math.max(500, Number(task.autoAdvanceAt || Date.now() + 2200) - Date.now());
  window.setTimeout(() => {
    if (task.status !== '生成中' || task.paused) return;
    task.progress = Math.max(task.progress, 58);
    task.outputs = `${Math.max(1, Math.floor(task.candidateCount / 2))} / ${task.candidateCount}`;
    task.updated = '刚刚';
    persistProduction();
    if (state.view === 'tasks') render();
    if (state.view === 'create' && state.activeCreateTaskId === task.id) refreshCreateResultWorkspace(task);
  }, Math.max(250, completeDelay / 2));
  window.setTimeout(() => {
    scheduledTaskIds.delete(task.id);
    if (task.status !== '生成中' || task.paused) return;
    completeTaskGeneration(task);
  }, completeDelay);
}

function completeTaskGeneration(task) {
  if (!task || task.status !== '生成中') return;
  if (task.type === '产品细节图' && task.integration === 'kie') {
    task.status = '待选图';
    task.progress = 100;
    task.outputs = `${task.candidateCount} / ${task.candidateCount}`;
    task.owner = '系统';
    task.updated = '刚刚';
    task.autoAdvanceAt = null;
    task.visualQcRequired = true;
    task.note = '细节图已全部返回。由于颜色、结构、Logo、人物残留和 AI 瑕疵必须逐图视觉验收，本套组尚未创建交付包；请逐张检查并选择合格图片。';
    task.events = [
      ...(task.events || []).filter(event => event.state !== 'is-current'),
      { title: '产品细节图全部返回', time: '刚刚', state: 'is-done' },
      { title: '等待逐图商用视觉验收', time: '当前节点', state: 'is-current' }
    ];
    persistProduction('任务', '产品细节图进入视觉验收', task.batch, { taskId: task.id, imageCount: task.candidateCount });
    updateNavCounts();
    if (['tasks', 'dashboard', 'assets'].includes(state.view)) render();
    if (state.view === 'create' && state.activeCreateTaskId === task.id) refreshCreateResultWorkspace(task);
    showToast(`${task.batch} 已返回，需逐图验收后才能交付`, 'scan-search');
    return;
  }
  task.status = '待交付';
  task.progress = 100;
  task.outputs = `${task.candidateCount} / ${task.candidateCount}`;
  task.owner = '系统';
  task.updated = '刚刚';
  task.autoAdvanceAt = null;
  const assetsCreated = createDeliveryAssets(task);
  task.note = task.productDetailDemo
    ? `模拟演示结果已完成，共生成 ${task.candidateCount} 个详情页模块，并创建 ${assetsCreated} 个模拟渠道交付包。`
    : `AI 生成完成，已创建 ${assetsCreated} 个单品×渠道交付包，等待交付确认。`;
  task.events = [
    ...(task.events || []).filter(event => event.state !== 'is-current'),
    { title: task.productDetailDemo ? '模拟演示结果创建完成' : 'AI 图片生成完成', time: '刚刚', state: 'is-done' },
    { title: `已生成 ${assetsCreated} 个单品×渠道交付包`, time: '刚刚', state: 'is-done' },
    { title: '等待交付确认并归档', time: '当前节点', state: 'is-current' }
  ];
  persistProduction('任务', '生成完成并创建渠道交付包', task.batch, { taskId: task.id, sku: task.sku, channels: taskChannels(task) });
  updateNavCounts();
  if (['tasks', 'dashboard', 'assets'].includes(state.view)) render();
  if (state.view === 'create' && state.activeCreateTaskId === task.id) refreshCreateResultWorkspace(task);
  showToast(task.productDetailDemo ? `${task.batch} 模拟演示结果已创建` : `${task.batch} 已完成生成，渠道交付包已创建`, 'package-check');
}

function createDeliveryAssets(task) {
  const channels = taskChannels(task);
  const ratio = task.ratio || (task.type.includes('详情') ? '3:4' : '1:1');
  const selectedProducts = (task.productIds || []).map(id => productCatalog.find(product => product.id === id)).filter(Boolean);
  const deliveryProducts = selectedProducts.length ? selectedProducts : [{ id: '', name: task.name, sku: task.sku, image: task.image, sourceIds: task.sourceIds || [] }];
  const generatedByProduct = new Map((task.generatedOutputsByProduct || []).map(output => [output.productId, output]));
  let created = 0;
  channels.forEach(channel => {
    deliveryProducts.forEach((product, productIndex) => {
      if (assetItems.some(asset => asset.taskId === task.id && asset.channel === channel && (asset.productId || '') === (product.id || ''))) return;
      const sourceIds = [...new Set([...(task.sourceIds || []), ...(product.sourceIds || [])])];
      const productOutput = generatedByProduct.get(product.id) || generatedByProduct.get('uploaded-source');
      const image = productOutput?.images?.[0] || product.image || task.outputImage || task.image;
      assetItems.unshift({
        id: `asset-user-${Date.now()}-${channels.indexOf(channel)}-${productIndex}`,
        image,
        sourceImage: task.originalImages?.[0] || product.image || task.image,
        title: `${task.name} · ${product.name || '未关联单品'} · ${channel}交付成品`,
        meta: `${product.sku || task.sku} · ${ratio}`,
        sku: product.sku || task.sku,
        productId: product.id || '',
        productName: product.name || '',
        ratio,
        type: task.type,
        time: '刚刚',
        channel,
        template: task.template,
        dimensions: task.dimensions || (ratio === '3:4' ? '1500 × 2000 px' : '2000 × 2000 px'),
        size: '3.8 MB',
        usage: 0,
        favorite: false,
        taskId: task.id,
        batch: task.batch,
        model: task.model,
        fieldSnapshot: taskFieldSnapshot(task),
        outputImages: productOutput?.images || [image],
        outputViewLabels: productOutput?.viewLabels || [],
        sourceIds,
        generationStatus: '已生成',
        deliveryStatus: '待交付',
        archiveState: '待交付',
        format: task.format || 'JPG',
        machineScore: task.consistency || 95
      });
      created += 1;
    });
  });
  return created;
}

function resumeTaskSimulations() {
  taskItems.filter(task => task.id.startsWith('task-user-') && task.status === '生成中').forEach(task => {
    if (task.integration === 'kie') {
      if (task.externalTasks?.length) scheduleKiePoll(task, 1000);
      else startKieGeneration(task);
      return;
    }
    task.autoAdvanceAt ||= Date.now() + 900;
    scheduleTaskSimulation(task);
  });
}

function setReviewResult(result) {
  const item = reviewItems.find(review => review.id === state.selectedReview);
  if (!item) return;
  const task = taskItems.find(entry => entry.id === item.taskId);
  if (task && !canReviewTask(task)) return showToast('该任务要求超级管理员审核', 'shield-alert');
  item.candidates ||= buildReviewCandidates(item, task);
  const candidate = item.candidates[Math.min(state.reviewCandidateIndex, item.candidates.length - 1)];
  if (!candidate) return;
  candidate.status = result;
  candidate.reviewedBy = currentUser.name;
  candidate.reviewedAt = '刚刚';
  item.reviewedBy = currentUser.name;
  item.reviewedAt = '刚刚';
  if (task && result === '已通过') {
    item.reviewStatus = '已通过';
    item.generated = candidate.image;
    item.machineScore = candidate.score;
    item.approvedCandidateId = candidate.id;
    task.status = '待发布授权';
    task.progress = 100;
    task.outputs = `${item.count} / ${item.count}`;
    task.updated = '刚刚';
    task.error = '';
    task.note = '质量审核已通过，等待品牌视觉负责人完成发布授权。';
    task.events = [...(task.events || []).filter(event => event.title !== '等待人工审核'), { title: `${currentUser.name}通过候选图 ${candidate.id.split('-').pop()}`, time: '刚刚', state: 'is-done' }, { title: '等待品牌视觉负责人发布授权', time: '当前节点', state: 'is-current' }];
    persistProduction('审核', '质量审核通过并进入发布授权', task.batch, { taskId: task.id, reviewId: item.id, candidateId: candidate.id, sku: item.sku, riskLevel: task.riskLevel });
  }
  if (task && result === '已驳回') {
    const nextCandidateIndex = item.candidates.findIndex(entry => entry.status === '待审核');
    if (nextCandidateIndex >= 0) {
      item.reviewStatus = '待审核';
      state.reviewCandidateIndex = nextCandidateIndex;
      task.updated = '刚刚';
      task.note = `候选图 ${candidate.id.split('-').pop()} 已驳回，继续审核剩余候选图。`;
      task.events = [...(task.events || []), { title: `${currentUser.name}驳回候选图 ${candidate.id.split('-').pop()}`, time: '刚刚', state: 'is-done' }];
      persistProduction('审核', '驳回单张候选图', task.batch, { taskId: task.id, reviewId: item.id, candidateId: candidate.id, sku: item.sku });
      render();
      return showToast('该候选图已驳回，已切换到下一张待审核图片', 'images');
    }
    item.reviewStatus = '已驳回';
    task.status = '异常';
    task.updated = '刚刚';
    task.error = '人工审核未通过：商品结构或视觉表现需要重新生成。';
    task.note = '候选图被人工驳回，等待修正字段或重新生成。';
    task.events = [...(task.events || []).filter(event => event.title !== '等待人工审核'), { title: '人工审核驳回候选图', time: '刚刚', state: 'is-error' }, { title: '等待调整字段后重新生成', time: '当前节点', state: 'is-current' }];
    persistProduction('审核', '全部候选图驳回并退回任务', task.batch, { taskId: task.id, reviewId: item.id, candidateId: candidate.id, sku: item.sku });
  }
  if (!task) {
    item.reviewStatus = result;
    item.generated = candidate.image;
    persistProduction('审核', result === '已通过' ? '审核通过' : '审核驳回', item.id, { reviewId: item.id, candidateId: candidate.id, sku: item.sku });
  }
  const next = reviewItems.find(review => review.reviewStatus === state.reviewFilter);
  state.selectedReview = next?.id || item.id;
  state.reviewCandidateIndex = 0;
  updateNavCounts();
  render();
  showToast(result === '已通过' ? '质量审核已通过，任务已进入发布授权' : '全部候选图已驳回，任务已退回', result === '已通过' ? 'badge-check' : 'circle-x');
}

function authorizeRelease(taskId) {
  const task = taskItems.find(task => task.id === taskId);
  if (!canAuthorizeRelease(task)) return showToast('当前账号不能执行发布授权', 'shield-alert');
  const review = reviewItems.find(item => item.taskId === task.id && item.reviewStatus === '已通过');
  if (!review) return showToast('请先完成质量审核', 'info');
  const candidate = review.candidates?.find(item => item.id === review.approvedCandidateId) || review.candidates?.find(item => item.status === '已通过');
  const channels = taskChannels(task);
  const ratio = task.ratio || (review.type.includes('详情') ? '3:4' : '1:1');
  channels.forEach(channel => {
    if (assetItems.some(asset => asset.taskId === task.id && asset.channel === channel)) return;
    assetItems.unshift({
      id: `asset-user-${Date.now()}-${channels.indexOf(channel)}`,
      image: candidate?.image || review.generated,
      sourceImage: review.image,
      title: `${review.name} · ${channel}交付成品`,
      meta: `${review.sku} · ${ratio}`,
      sku: review.sku,
      ratio,
      type: review.type === '详情模块' ? '详情图' : review.type,
      time: '刚刚',
      channel,
      template: review.template,
      dimensions: task.dimensions || (ratio === '3:4' ? '1500 × 2000 px' : '2000 × 2000 px'),
      size: '3.8 MB',
      usage: 0,
      favorite: false,
      taskId: task.id,
      batch: task.batch,
      reviewId: review.id,
      candidateId: candidate?.id || review.approvedCandidateId,
      model: task.model,
      fieldSnapshot: review.snapshot || taskFieldSnapshot(task),
      sourceIds: task.sourceIds || [],
      approvedBy: review.reviewedBy,
      approvedAt: review.reviewedAt,
      releaseAuthorizedBy: currentUser.name,
      releaseAuthorizedAt: '刚刚',
      approvalStatus: '审核通过',
      deliveryStatus: '待交付',
      archiveState: '待交付',
      format: task.format || 'JPG',
      machineScore: candidate?.score || review.machineScore || task.consistency || 95
    });
  });
  task.status = '待交付';
  task.releaseAuthorizedBy = currentUser.name;
  task.releaseAuthorizedAt = '刚刚';
  task.updated = '刚刚';
  task.note = `发布授权已完成，已生成 ${channels.length} 个渠道交付包，等待交付确认。`;
  task.events = [...(task.events || []).filter(event => event.title !== '等待品牌视觉负责人发布授权'), { title: `${currentUser.name}完成发布授权`, time: '刚刚', state: 'is-done' }, { title: `生成 ${channels.length} 个渠道交付包，等待确认`, time: '当前节点', state: 'is-current' }];
  persistProduction('发布授权', '完成发布授权并生成渠道交付包', task.batch, { taskId: task.id, reviewId: review.id, channels, actor: currentUser.name, riskLevel: task.riskLevel });
  updateNavCounts();
  modalRoot.innerHTML = '';
  setView('assets');
  showToast(`已完成发布授权并生成 ${channels.length} 个渠道交付包`, 'badge-check');
}

function duplicateTask(taskId) {
  const source = taskItems.find(task => task.id === taskId);
  if (!source) return;
  const candidateCount = source.candidateCount || Number(source.outputs?.split('/')[1]?.trim()) || 6;
  const copy = {
    ...source,
    id: uniqueEntityId('task-user'),
    batch: `KID-AI-0718-${25 + taskItems.filter(task => task.id.startsWith('task-user-')).length}`,
    name: `${source.name} · 复用`,
    status: '生成中',
    progress: 5,
    outputs: `0 / ${candidateCount}`,
    candidateCount,
    owner: '系统',
    created: '刚刚',
    updated: '刚刚',
    error: '',
    paused: false,
    externalTasks: source.integration === 'kie' ? [] : source.externalTasks,
    baseExternalTasks: source.integration === 'kie' ? [] : source.baseExternalTasks,
    fourKPhase: usesCleanTwoPassFourK(source) ? 'base' : 'final',
    nativeFourKVerified: false,
    kiePollErrors: 0,
    autoAdvanceAt: Date.now() + 2200,
    events: [{ title: '基于历史字段创建同款任务', time: '刚刚', state: 'is-done' }, { title: '商品源图与字段快照已复用', time: '刚刚', state: 'is-done' }, { title: 'AI 正在生成候选图', time: '当前节点', state: 'is-current' }]
  };
  taskItems.unshift(copy);
  persistProduction('任务', '复用字段创建同款任务', copy.batch, { taskId: copy.id, sourceTaskId: source.id, sku: copy.sku });
  startTaskGeneration(copy);
  modalRoot.innerHTML = '';
  state.taskStatus = '全部';
  state.taskSearch = '';
  setView('tasks');
  showToast('已复用配置创建新任务', 'copy-plus');
}

function duplicateFromAsset(asset) {
  if (!asset) return;
  const snapshot = asset.fieldSnapshot || {};
  const product = productCatalog.find(item => item.sku === asset.sku) || productCatalog[0];
  const candidateCount = Number(snapshot.candidateCount || 6);
  const copy = {
    id: uniqueEntityId('task-user'),
    batch: `KID-AI-0718-${25 + taskItems.filter(task => task.id.startsWith('task-user-')).length}`,
    name: `${asset.title} · 同款复用`,
    productId: snapshot.productId || product?.id,
    productIds: snapshot.productIds || [snapshot.productId || product?.id].filter(Boolean),
    productNames: snapshot.productNames || [product?.name].filter(Boolean),
    sku: snapshot.sku || asset.sku,
    skus: snapshot.skus || [asset.sku],
    productCategories: snapshot.productCategories || [product?.category].filter(Boolean),
    productImages: snapshot.productImages || [product?.image].filter(Boolean),
    originalImages: snapshot.originalImageCount ? [asset.sourceImage].filter(Boolean) : [],
    originalImageNames: snapshot.originalImageNames || [],
    originalImageViews: snapshot.originalImageViews || [],
    originalImageCount: Number(snapshot.originalImageCount || 0),
    image: asset.sourceImage || product?.image || asset.image,
    outputImage: asset.image,
    sourceIds: asset.sourceIds || [`source-${product?.id || 'archive'}-front`],
    sourceCount: asset.sourceIds?.length || 1,
    sourceProductIds: snapshot.sourceProductIds || snapshot.productIds || [product?.id].filter(Boolean),
    type: snapshot.type || asset.type,
    channel: snapshot.channel || asset.channel,
    status: '生成中',
    progress: 5,
    outputs: `0 / ${candidateCount}`,
    candidateCount,
    ratio: snapshot.ratio || asset.ratio || '1:1',
    dimensions: snapshot.dimensions || asset.dimensions || '2000 × 2000 px',
    format: snapshot.format || asset.format || 'JPG',
    owner: '系统',
    created: '刚刚',
    updated: '刚刚',
    template: snapshot.template || asset.template,
    model: snapshot.model || asset.model || 'Doubao Seedream 5.0 Lite',
    workflow: snapshot.workflow || (asset.type === '白底图' ? '标准白底图生产' : '全渠道主图变体'),
    priority: '普通',
    reviewPolicy: snapshot.reviewPolicy || '生成完成后直接进入交付确认',
    archiveRule: snapshot.archiveRule || '交付确认后自动归档',
    scene: snapshot.scene || '纯白背景',
    composition: snapshot.composition || '正面居中',
    subjectScale: snapshot.subjectScale || (snapshot.type === '产品细节图' ? '按细节类型自动锁定' : '78%'),
    safetyZone: snapshot.safetyZone || '顶部 16%',
    consistency: Number(snapshot.consistency || asset.machineScore || 95),
    prompt: snapshot.prompt || '保持商品结构、颜色、面料纹理与辅料一致。',
    negativePrompt: snapshot.negativePrompt || '禁止改变商品颜色、版型、Logo、拉链、口袋和绗线。',
    note: '已从成品资产字段快照创建同款任务。',
    createdAt: new Date().toISOString(),
    autoAdvanceAt: Date.now() + 2200,
    events: [
      { title: '基于成品资产创建同款任务', time: '刚刚', state: 'is-done' },
      { title: '成品字段快照与商品源图已复用', time: '刚刚', state: 'is-done' },
      { title: 'AI 正在生成候选图', time: '当前节点', state: 'is-current' }
    ]
  };
  taskItems.unshift(copy);
  asset.usage = Number(asset.usage || 0) + 1;
  persistProduction('资产', '基于成品字段快照创建同款任务', asset.batch || asset.id, { assetId: asset.id, taskId: copy.id, sku: copy.sku });
  scheduleTaskSimulation(copy);
  modalRoot.innerHTML = '';
  Object.assign(state, { taskStatus: '全部', taskSearch: '', taskChannel: '全部渠道', taskType: '全部类型', taskOwner: '全部负责人' });
  setView('tasks');
  showToast('已从成品字段快照创建同款任务', 'copy-plus');
}

function deliverAsset(asset, action = '标记渠道交付') {
  if (!asset) return;
  asset.deliveryStatus = '已交付';
  asset.archiveState = '已归档';
  asset.deliveredAt = '刚刚';
  asset.usage = Number(asset.usage || 0) + 1;
  const task = taskItems.find(item => item.id === asset.taskId);
  const taskAssets = task ? assetItems.filter(item => item.taskId === task.id) : [];
  if (task?.status === '待交付' && taskAssets.length && taskAssets.every(item => item.deliveryStatus === '已交付')) {
    task.status = '已完成';
    task.updated = '刚刚';
    task.note = `${taskAssets.length} 个渠道交付均已确认，成品资产完成归档。`;
    task.events = [...(task.events || []), { title: `${taskAssets.length} 个渠道交付确认，成品资产完成归档`, time: '刚刚', state: 'is-done' }];
  }
  persistProduction('资产', action, asset.batch || asset.id, { assetId: asset.id, taskId: asset.taskId, channel: asset.channel });
}

async function downloadResultImage(url, fileName, trigger, requireNativeFourK = false) {
  if (!url) return showToast('当前图片没有可用的下载地址', 'image-off');
  const originalHtml = trigger?.innerHTML;
  if (trigger) {
    trigger.disabled = true;
    trigger.innerHTML = '<span>下载中</span>';
  }
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    if (requireNativeFourK) {
      const bitmap = await createImageBitmap(blob);
      const width = bitmap.width;
      const height = bitmap.height;
      bitmap.close();
      if (Math.max(width, height) < KIE_FOUR_K_MIN_LONG_EDGE) {
        const error = new Error(`当前文件实际为 ${width} × ${height} px，未达到 Kie 4K档高清交付门槛（最长边至少 ${KIE_FOUR_K_MIN_LONG_EDGE} px）`);
        error.name = 'NativeFourKValidationError';
        throw error;
      }
    }
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = fileName || 'generated-image.png';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    showToast(`已下载 ${fileName || '生成图片'}`, 'download');
  } catch (error) {
    if (error?.name === 'NativeFourKValidationError') {
      return showToast(`${error.message}，已阻止下载，请重新生成`, 'triangle-alert');
    }
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener';
    anchor.download = fileName || 'generated-image.png';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    showToast('图片源站限制直接下载，已打开原图，请在新页面保存', 'external-link');
  } finally {
    if (trigger) {
      trigger.disabled = false;
      trigger.innerHTML = originalHtml;
      refreshIcons();
    }
  }
}

document.querySelector('.sidebar').addEventListener('click', event => {
  const nav = event.target.closest('[data-view]');
  if (nav) {
    if (nav.dataset.view === 'create') {
      state.createMode = nav.dataset.createMode || '';
      state.activeCreateTaskId = '';
      state.createResultProductId = '';
      state.createResultCandidateIndex = 0;
    }
    setView(nav.dataset.view);
  }
});

document.addEventListener('click', event => {
  if (event.target.closest('.check-control')) return;
  const actionTarget = event.target.closest('[data-action]');
  if (!actionTarget) return;
  const action = actionTarget.dataset.action;
  if (action === 'close-modal' && event.target.closest('[data-modal-content]') && !event.target.closest('.modal-close') && !event.target.closest('.modal-foot')) return;
  if (!canPerformAction(action)) return showToast('当前角色没有执行该操作的权限', 'shield-alert');

  if (action === 'download-result-image') {
    return downloadResultImage(
      decodeURIComponent(actionTarget.dataset.url || ''),
      actionTarget.dataset.filename || 'generated-image.png',
      actionTarget,
      actionTarget.dataset.requireNativeFourK === 'true'
    );
  }
  if (action === 'revalidate-kie-results') {
    const task = taskItems.find(item => item.id === actionTarget.dataset.id);
    if (!task?.externalTasks?.length) return showToast('当前任务没有可重新校验的 Kie 结果', 'triangle-alert');
    Object.assign(task, {
      status: '生成中',
      progress: 96,
      error: '',
      updated: '刚刚',
      kiePollErrors: 0,
      nativeFourKVerified: false,
      events: [
        ...(task.events || []).filter(event => event.state !== 'is-current'),
        { title: '正在通过服务端重新读取现有结果尺寸', time: '当前节点', state: 'is-current' }
      ]
    });
    persistProduction('任务', '重新校验 Kie 现有结果', task.batch, { taskId: task.id });
    refreshTaskGenerationUI(task);
    scheduleKiePoll(task, 0);
    return showToast('正在重新校验现有结果，不会重复生成或扣除生图费用', 'scan-search');
  }
  const routes = { 'go-dashboard': 'dashboard', 'go-review': 'review', 'go-assets': 'assets', 'show-all-tasks': 'tasks' };
  if (routes[action]) return setView(routes[action]);
  if (action === 'user-menu') return openIdentityMenu();
  if (action === 'switch-user') {
    const user = demoUsers.find(item => item.id === actionTarget.dataset.id);
    if (!user) return;
    currentUser = { ...user };
    if (productionStore) {
      productionStore.set('currentUser', currentUser);
      productionStore.record('权限', '切换演示身份', `${currentUser.name} · ${currentUser.role}`, { actor: currentUser.name, role: currentUser.role });
    }
    modalRoot.innerHTML = '';
    if (!canAccessView(state.view)) setView('dashboard');
    else render();
    return showToast(`已切换为${currentUser.name} · ${currentUser.role}`, 'user-round-check');
  }
  if (action === 'open-create') {
    state.createMode = '';
    state.activeCreateTaskId = '';
    state.createResultProductId = '';
    state.createResultCandidateIndex = 0;
    state.tryonShotSetDraftTaskId = '';
    return setView('create');
  }
  if (action === 'preview-create-mode') return openCreateModePreview(actionTarget.dataset.mode);
  if (action === 'preview-result-image') {
    return openResultImagePreview(
      actionTarget.dataset.taskId,
      actionTarget.dataset.productId,
      Number(actionTarget.dataset.index || 0),
      actionTarget.dataset.kind || 'result'
    );
  }
  if (action === 'preview-result-previous' || action === 'preview-result-next') {
    const preview = modalRoot.querySelector('[data-result-preview]');
    if (!preview) return;
    const task = taskItems.find(item => item.id === preview.dataset.taskId);
    const group = createResultGroups(task).find(item => (item.productId || 'uploaded-source') === (preview.dataset.productId || 'uploaded-source')) || createResultGroups(task)[0];
    const total = preview.dataset.previewKind === 'source' ? 1 : Math.max(1, group?.images?.length || 1);
    const delta = action === 'preview-result-next' ? 1 : -1;
    const nextIndex = (Number(preview.dataset.previewIndex || 0) + delta + total) % total;
    return openResultImagePreview(preview.dataset.taskId, preview.dataset.productId, nextIndex, preview.dataset.previewKind || 'result');
  }
  if (action === 'choose-create-mode') {
    if (!createModes.some(mode => mode.id === actionTarget.dataset.mode)) return;
    state.createMode = actionTarget.dataset.mode;
    state.activeCreateTaskId = '';
    state.createResultProductId = '';
    state.createResultCandidateIndex = 0;
    state.tryonShotSetDraftTaskId = '';
    return setView('create');
  }
  if (action === 'reset-create-mode') {
    state.createMode = '';
    state.activeCreateTaskId = '';
    state.createResultProductId = '';
    state.createResultCandidateIndex = 0;
    state.tryonShotSetDraftTaskId = '';
    return setView('create');
  }
  if (action === 'reset-generation-prompt') {
    const mode = activeCreateMode();
    const promptField = document.getElementById('task-generation-prompt');
    if (!mode || !promptField) return;
    const prompt = mode.id === 'tryon'
      ? applyTryonSettingsToPrompt(defaultGenerationPrompt(mode), selectedTryonPresentation())
      : defaultGenerationPrompt(mode);
    state.generationPrompts[mode.id] = prompt;
    promptField.value = prompt;
    const count = document.getElementById('generation-prompt-count');
    if (count) count.textContent = String(prompt.length);
    ensureCompletePromptPreview();
    return showToast('已恢复当前功能的默认提示词', 'rotate-ccw');
  }
  if (action === 'load-product-detail-demo') {
    return loadProductDetailDemoData();
  }
  if (action === 'clear-products') {
    const prefix = actionTarget.dataset.prefix || 'task';
    document.querySelectorAll(`input[name="${prefix}-products"]`).forEach(input => { input.checked = false; });
    syncProductSelection(prefix);
    if (prefix === 'task') updateCreateSummary(true);
    else {
      const sourceField = document.getElementById('quick-source-field');
      if (sourceField) sourceField.innerHTML = `<label>商品源图 <small>可选</small></label>${renderSourcePicker(true)}`;
    }
    refreshIcons();
    return;
  }
  if (action === 'clear-detail-reference') {
    const role = String(actionTarget.dataset.role || '');
    if (!['garment', 'material', 'template'].includes(role)) return;
    const key = `detail${role[0].toUpperCase()}${role.slice(1)}Image`;
    state[key] = '';
    state[`${key}Name`] = '';
    const currentTask = activeCreateTask();
    if (currentTask?.type === '详情图') {
      currentTask[key] = '';
      currentTask[`${key}Name`] = '';
    }
    const section = document.getElementById('detail-workflow-inputs');
    if (section) section.outerHTML = renderDetailWorkflowInputs(currentTask);
    updateCreateSummary();
    refreshIcons();
    return showToast('已清除该参考图', 'trash-2');
  }
  if (action === 'clear-product-detail-asset') {
    const group = PRODUCT_DETAIL_UPLOAD_GROUPS.find(item => item.id === actionTarget.dataset.group);
    const index = Math.max(0, Number(actionTarget.dataset.index || 0));
    if (!group) return;
    const key = `productDetail${group.id[0].toUpperCase()}${group.id.slice(1)}Images`;
    const nameKey = `${key}Names`;
    const value = productDetailAssetValue(group.id);
    state[key] = [...value.images];
    state[nameKey] = [...value.names];
    state[key].splice(index, 1);
    state[nameKey].splice(index, 1);
    const currentTask = activeCreateTask();
    if (currentTask?.type === '产品详情页') {
      currentTask[key] = [...state[key]];
      currentTask[nameKey] = [...state[nameKey]];
    }
    const planner = document.getElementById('product-detail-page-planner');
    if (planner) planner.outerHTML = renderProductDetailPagePlanner(currentTask);
    updateCreateSummary();
    refreshIcons();
    return showToast(`已移除${group.label}中的一张图片`, 'trash-2');
  }
  if (action === 'clear-product-detail-image-asset') {
    const group = PRODUCT_DETAIL_IMAGE_UPLOAD_GROUPS.find(item => item.id === actionTarget.dataset.group);
    const index = Math.max(0, Number(actionTarget.dataset.index || 0));
    if (!group) return;
    const lockedTask = activeCreateTask();
    if (lockedTask?.type === '产品细节图' && lockedTask.status === '生成中') {
      return showToast('任务生成中，参考图已经锁定；请等待完成后复制或重试任务', 'lock-keyhole');
    }
    const key = `productDetailImage${group.id[0].toUpperCase()}${group.id.slice(1)}Images`;
    const nameKey = `${key}Names`;
    const value = productDetailImageAssetValue(group.id);
    state[key] = [...value.images];
    state[nameKey] = [...value.names];
    state.productDetailImageDetailImageModuleIds = [...(state.productDetailImageDetailImageModuleIds || [])];
    state.productDetailImageDetailImageLabels = [...(state.productDetailImageDetailImageLabels || [])];
    state[key].splice(index, 1);
    state[nameKey].splice(index, 1);
    state.productDetailImageDetailImageModuleIds.splice(index, 1);
    state.productDetailImageDetailImageLabels.splice(index, 1);
    const currentTask = activeCreateTask();
    if (currentTask?.type === '产品细节图') {
      currentTask[key] = [...state[key]];
      currentTask[nameKey] = [...state[nameKey]];
      currentTask.productDetailImageDetailImageModuleIds = [...state.productDetailImageDetailImageModuleIds];
      currentTask.productDetailImageDetailImageLabels = [...state.productDetailImageDetailImageLabels];
    }
    const planner = document.getElementById('product-detail-image-planner');
    if (planner) planner.outerHTML = renderProductDetailImagePlanner(currentTask);
    updateCompletePromptPreview();
    updateCreateSummary();
    refreshIcons();
    return showToast(`已移除${group.label}中的一张图片`, 'trash-2');
  }
  if (action === 'clear-original-images') {
    state.referenceAssets = emptyReferenceAssets();
    state.originalImages = [];
    state.originalImageNames = [];
    state.originalImageViews = [];
    const currentTask = activeCreateTask();
    if (currentTask && ['白底图', '模特图', '产品细节图', '产品详情页'].includes(currentTask.type)) {
      currentTask.referenceAssets = emptyReferenceAssets();
      currentTask.originalImages = [];
      currentTask.originalImageNames = [];
      currentTask.originalImageViews = [];
      currentTask.originalImageCount = 0;
    }
    const prefix = actionTarget.dataset.prefix || 'task';
    const groupedSection = document.querySelector('[data-reference-upload-section]');
    if (groupedSection) groupedSection.outerHTML = renderReferenceUploadGroups(prefix);
    const field = document.querySelector(`[data-original-upload-field="${prefix}"]`);
    if (field) field.outerHTML = renderOriginalUpload(prefix);
    const estimate = document.getElementById('estimate-original');
    if (estimate) estimate.textContent = '未上传';
    refreshIcons();
    return showToast('已清空上传原图', 'trash-2');
  }
  if (action === 'remove-reference-asset' || action === 'clear-reference-group') {
    const groupId = String(actionTarget.dataset.group || '');
    const group = REFERENCE_UPLOAD_GROUPS.find(item => item.id === groupId);
    if (!group) return;
    const assets = normalizeReferenceAssets(state.referenceAssets, state.originalImages, state.originalImageNames, state.originalImageViews);
    if (action === 'remove-reference-asset') {
      const index = Math.max(0, Number(actionTarget.dataset.index || 0));
      assets[groupId].splice(index, 1);
    } else {
      assets[groupId] = [];
    }
    const garmentLegacyImages = assets.garment.map(item => item.image);
    const garmentLegacyNames = assets.garment.map(item => item.name);
    const garmentLegacyViews = assets.garment.map(item => item.view);
    syncReferenceAssetsToTarget(state, assets, garmentLegacyImages, garmentLegacyNames, garmentLegacyViews);
    const currentTask = activeCreateTask();
    if (currentTask && ['白底图', '模特图'].includes(currentTask.type)) syncReferenceAssetsToTarget(currentTask, assets, garmentLegacyImages, garmentLegacyNames, garmentLegacyViews);
    const section = document.querySelector('[data-reference-upload-section]');
    if (section) section.outerHTML = renderReferenceUploadGroups('task', currentTask, selectedCreateProducts());
    updateCreateSummary();
    refreshIcons();
    return showToast(action === 'remove-reference-asset' ? `已移除${group.label}` : `已清空${group.label}`, 'trash-2');
  }
  if (action === 'asset-library') { state.assetLibrary = actionTarget.dataset.library || 'deliveries'; return render(); }
  if (action === 'brand-product-category') { state.brandProductCategory = actionTarget.dataset.category || '全部类型'; return render(); }
  if (action === 'use-brand-product') {
    const product = productCatalog.find(item => item.id === actionTarget.dataset.id);
    if (!product || product.status !== '已启用') return showToast('该单品暂未在生产端启用', 'shield-alert');
    state.createProductId = product.id;
    state.createProductIds = [product.id];
    state.uploadedSources = true;
    state.sourceProductId = product.id;
    state.sourceProductIds = [product.id];
    state.selectedSourceIds = productSourceIds(product);
    state.createMode = '';
    setView('create');
    return showToast(`已选择 ${product.sku}，商品源图已自动带入`, 'package-check');
  }
  if (action === 'save-task-draft') {
    const products = selectedCreateProducts();
    const workflow = document.getElementById('task-workflow')?.value || '全渠道主图变体';
    const governance = workflowGovernance(workflow);
    const modelId = document.getElementById('task-model')?.value || '';
    const resolution = document.getElementById('task-resolution')?.value || '';
    const draft = { productIds: products.map(product => product.id), skus: products.map(product => product.sku), name: document.getElementById('task-name')?.value.trim(), type: document.getElementById('task-type')?.value, template: document.getElementById('task-template')?.value, targetChannels: selectedTargetChannels('task'), ratio: document.getElementById('task-ratio')?.value, dimensions: modelId ? kieOutputSpec(modelId, resolution) : document.getElementById('task-dimensions')?.value, modelId, resolution, fourKStrategy: document.getElementById('task-four-k-strategy')?.value || 'direct', format: document.getElementById('task-format')?.value, workflow, reviewPolicy: governance.reviewPolicy, archiveRule: governance.archiveRule, savedAt: new Date().toISOString() };
    if (productionStore) { productionStore.set('taskDraft', draft); productionStore.record('任务', '保存生成字段草稿', products.length ? `${products.length} 件单品` : '未关联单品', draft); }
    return showToast('生成字段草稿已保存', 'save');
  }
  if (action === 'batch-upload') {
    const product = productCatalog.find(item => item.id === state.createProductId) || productCatalog[0];
    state.createProductIds = [product.id];
    state.uploadedSources = true;
    state.sourceProductId = product.id;
    state.sourceProductIds = [product.id];
    state.selectedSourceIds = productSourceIds(product);
    showToast(`已加载 ${product.sku} 的品牌资产源图`, 'upload');
    return window.setTimeout(() => setView('create'), 350);
  }
  if (action === 'upload-source') {
    const products = selectedCreateProducts();
    if (!products.length) return showToast('请先选择关联单品后再加载商品源图', 'info');
    state.uploadedSources = true;
    state.sourceProductId = products[0].id;
    state.sourceProductIds = products.map(product => product.id);
    state.selectedSourceIds = products.flatMap(productSourceIds);
    const field = actionTarget.closest('.form-field');
    if (field) field.innerHTML = `<label>商品源图</label>${renderSourcePicker(Boolean(document.getElementById('quick-task-form')))}`;
    refreshIcons();
    return showToast(`已加载 ${products.length} 个单品的品牌资产源图`, 'upload');
  }
  if (action === 'close-modal') {
    const shootingPicker = event.target.closest('[data-shooting-picker]');
    if (shootingPicker) {
      shootingPicker.remove();
      return;
    }
    modalRoot.innerHTML = '';
    return;
  }
  if (action === 'submit-task' || action === 'submit-page-task') {
    const task = createTaskFromForm(action === 'submit-task');
    if (!task) return;
    const taskMode = createModeForTask(task);
    if (taskMode) state.createMode = taskMode.id;
    state.activeCreateTaskId = task.id;
    if (task.type === '产品细节图') {
      state.originalImages = [...(task.originalImages || [])];
      state.originalImageNames = [...(task.originalImageNames || [])];
      state.originalImageViews = [...(task.originalImageViews || [])];
      state.referenceAssets = normalizeReferenceAssets(task.referenceAssets, task.originalImages, task.originalImageNames, task.originalImageViews);
      PRODUCT_DETAIL_IMAGE_UPLOAD_GROUPS.forEach(group => {
        const key = `productDetailImage${group.id[0].toUpperCase()}${group.id.slice(1)}Images`;
        const nameKey = `${key}Names`;
        state[key] = [...(task[key] || [])];
        state[nameKey] = [...(task[nameKey] || [])];
      });
      state.productDetailImageDetailImageModuleIds = [...(task.productDetailImageDetailImageModuleIds || task.productDetailImageModuleIds || [])].slice(0, state.productDetailImageDetailImages.length);
      state.productDetailImageDetailImageLabels = [...(task.productDetailImageDetailImageLabels || task.productDetailImageModuleLabels || [])].slice(0, state.productDetailImageDetailImages.length);
      state.productDetailImageModuleIds = [...(task.productDetailImageModuleIds || [])];
      state.productDetailImageStyle = task.productDetailImageStyle || 'clean';
      state.productDetailImageSellingPoints = task.productDetailImageSellingPoints || '';
    }
    state.createResultProductId = task.generatedOutputsByProduct?.[0]?.productId || task.productId || 'uploaded-source';
    state.createResultCandidateIndex = 0;
    modalRoot.innerHTML = '';
    showToast(`任务 ${task.batch} 已进入生成队列`, 'sparkles');
    return setView('create');
  }
  if (action === 'resume-create-task') {
    const task = taskItems.find(item => item.id === actionTarget.dataset.id);
    const mode = createModeForTask(task);
    if (!task || !mode) return showToast('没有找到可继续的生成任务', 'info');
    state.createMode = mode.id;
    state.activeCreateTaskId = task.id;
    state.createProductIds = [...(task.productIds || [])];
    state.createProductId = state.createProductIds[0] || '';
    state.referenceAssets = normalizeReferenceAssets(task.referenceAssets, task.originalImages, task.originalImageNames, task.originalImageViews);
    state.originalImages = [...(task.originalImages || [])];
    state.originalImageNames = [...(task.originalImageNames || [])];
    state.originalImageViews = (task.originalImageViews || []).length
      ? [...task.originalImageViews]
      : state.originalImageNames.map((name, index) => inferProductReferenceView(name, index));
    syncReferenceAssetsToTarget(state, state.referenceAssets, state.originalImages, state.originalImageNames, state.originalImageViews);
    state.tryonWhiteSourceId = task.tryonWhiteSourceId || '';
    state.tryonShotSet = task.tryonShotSet || 'closed';
    state.tryonShotSetDraftTaskId = '';
    state.tryonFreePoseCount = normalizedTryonFreePoseCount(task.tryonFreePoseCount || state.tryonFreePoseCount);
    state.tryonFreePoseIds = normalizedTryonFreePoseIds(task.tryonFreePoseIds || state.tryonFreePoseIds, state.tryonFreePoseCount);
    state.tryonFreeZipper = task.tryonShotSet === 'free' ? task.tryonZipper || 'preserve' : state.tryonFreeZipper;
    state.tryonFit = task.tryonFit || state.tryonFit;
    state.tryonLength = task.tryonLength || state.tryonLength;
    state.tryonZipper = task.tryonZipper || 'preserve';
    state.tryonExpression = task.tryonExpression || state.tryonExpression;
    state.tryonLighting = task.tryonLighting || state.tryonLighting;
    state.tryonStyling = task.tryonStyling || state.tryonStyling;
    state.garmentStructure = task.garmentStructure || task.hoodType || state.garmentStructure;
    state.garmentVolume = task.garmentVolume || state.garmentVolume;
    state.whiteViewSet = task.whiteViewSet || state.whiteViewSet;
    state.whiteSubjectScale = task.whiteSubjectScale || state.whiteSubjectScale;
    state.detailGarmentImage = task.detailGarmentImage || '';
    state.detailGarmentImageName = task.detailGarmentImageName || '';
    state.detailMaterialImage = task.detailMaterialImage || '';
    state.detailMaterialImageName = task.detailMaterialImageName || '';
    state.detailTemplateImage = task.detailTemplateImage || '';
    state.detailTemplateImageName = task.detailTemplateImageName || '';
    state.detailFocus = task.detailFocus || 'template';
    PRODUCT_DETAIL_IMAGE_UPLOAD_GROUPS.forEach(group => {
      const key = `productDetailImage${group.id[0].toUpperCase()}${group.id.slice(1)}Images`;
      const nameKey = `${key}Names`;
      state[key] = [...(task[key] || [])];
      state[nameKey] = [...(task[nameKey] || [])];
    });
    state.productDetailImageDetailImageModuleIds = [...(task.productDetailImageDetailImageModuleIds || task.productDetailImageModuleIds || [])].slice(0, state.productDetailImageDetailImages.length);
    state.productDetailImageDetailImageLabels = [...(task.productDetailImageDetailImageLabels || task.productDetailImageModuleLabels || [])].slice(0, state.productDetailImageDetailImages.length);
    state.productDetailImageModuleIds = [...(task.productDetailImageModuleIds || PRODUCT_DETAIL_IMAGE_MODULES.filter(item => item.default).map(item => item.id))];
    state.productDetailImageStyle = task.productDetailImageStyle || 'clean';
    state.productDetailImageSellingPoints = task.productDetailImageSellingPoints || '';
    PRODUCT_DETAIL_UPLOAD_GROUPS.forEach(group => {
      const key = `productDetail${group.id[0].toUpperCase()}${group.id.slice(1)}Images`;
      const nameKey = `${key}Names`;
      state[key] = [...(task[key] || [])];
      state[nameKey] = [...(task[nameKey] || [])];
    });
    state.productDetailModuleIds = [...(task.productDetailModuleIds || PRODUCT_DETAIL_MODULES.map(item => item.id))];
    state.productDetailSellingPoints = task.productDetailSellingPoints || '';
    state.productDetailFacts = task.productDetailFacts || '';
    state.productDetailSizeNotes = task.productDetailSizeNotes || '';
    if (task.kieModelId) state.kieModelByMode[mode.id] = task.kieModelId;
    state.createDigitalModelId = task.digitalModelId || state.createDigitalModelId;
    state.createPoseId = task.poseId || state.createPoseId;
    state.createSceneId = task.sceneAssetId || state.createSceneId;
    state.createResultProductId = task.generatedOutputsByProduct?.[0]?.productId || task.productId || 'uploaded-source';
    state.createResultCandidateIndex = Number(task.selectedCandidates?.[state.createResultProductId] ?? 0);
    modalRoot.innerHTML = '';
    return setView('create');
  }
  if (action === 'create-result-product') {
    state.createResultProductId = actionTarget.dataset.productId || '';
    state.createResultCandidateIndex = 0;
    return refreshCreateResultWorkspace();
  }
  if (action === 'create-result-candidate') {
    state.createResultProductId = actionTarget.dataset.productId || state.createResultProductId;
    state.createResultCandidateIndex = Math.max(0, Number(actionTarget.dataset.index || 0));
    return refreshCreateResultWorkspace();
  }
  if (action === 'open-white-repair') {
    const task = taskItems.find(item => item.id === actionTarget.dataset.taskId);
    if (!task) return showToast('没有找到当前白底图任务', 'info');
    task.whiteRepairDraftOpen = true;
    state.createResultProductId = actionTarget.dataset.productId || state.createResultProductId || 'uploaded-source';
    state.createResultCandidateIndex = Math.max(0, Number(actionTarget.dataset.index || 0));
    refreshCreateResultWorkspace(task);
    requestAnimationFrame(() => document.getElementById('white-repair-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    return;
  }
  if (action === 'close-white-repair') {
    const task = taskItems.find(item => item.id === actionTarget.dataset.taskId);
    if (!task) return;
    task.whiteRepairDraftOpen = false;
    return refreshCreateResultWorkspace(task);
  }
  if (action === 'toggle-white-repair-issue') {
    const task = taskItems.find(item => item.id === actionTarget.dataset.taskId);
    const issue = WHITE_REPAIR_ISSUES.find(item => item.id === actionTarget.dataset.issueId);
    if (!task || !issue) return;
    const selected = new Set(Array.isArray(task.whiteRepairIssueIds) ? task.whiteRepairIssueIds : []);
    if (selected.has(issue.id)) selected.delete(issue.id);
    else selected.add(issue.id);
    task.whiteRepairIssueIds = [...selected];
    return refreshCreateResultWorkspace(task);
  }
  if (action === 'submit-white-repair') {
    const task = taskItems.find(item => item.id === actionTarget.dataset.taskId);
    if (!task) return showToast('没有找到当前白底图任务', 'info');
    const instruction = whiteRepairInstruction(task);
    if (!instruction) return showToast('请至少选择一个问题，或填写具体修复要求', 'info');
    return regenerateKieResultImage(
      task,
      actionTarget.dataset.productId || 'uploaded-source',
      Math.max(0, Number(actionTarget.dataset.index || 0)),
      instruction
    );
  }
  if (action === 'regenerate-result-image') {
    const task = taskItems.find(item => item.id === actionTarget.dataset.taskId);
    return regenerateKieResultImage(
      task,
      actionTarget.dataset.productId || 'uploaded-source',
      Math.max(0, Number(actionTarget.dataset.index || 0))
    );
  }
  if (action === 'create-result-select') {
    const task = taskItems.find(item => item.id === actionTarget.dataset.taskId);
    if (!task) return showToast('没有找到当前生成任务', 'info');
    const productId = actionTarget.dataset.productId || 'uploaded-source';
    const candidateIndex = Math.max(0, Number(actionTarget.dataset.index || 0));
    const group = createResultGroups(task).find(item => (item.productId || 'uploaded-source') === productId);
    const image = group?.images?.[candidateIndex];
    if (!image) return showToast('该候选图暂不可用', 'image-off');
    task.selectedCandidates ||= {};
    task.selectedCandidates[productId] = candidateIndex;
    task.outputImage = image;
    task.updated = '刚刚';
    assetItems.filter(asset => asset.taskId === task.id && (asset.productId || 'uploaded-source') === productId).forEach(asset => {
      asset.image = image;
      asset.selectedCandidateIndex = candidateIndex;
      asset.outputImages = [...(group.images || [image])];
    });
    persistProduction('任务', '选择生成候选图', task.batch, { taskId: task.id, productId, candidateIndex });
    refreshCreateResultWorkspace(task);
    return showToast(`${group?.viewLabels?.[candidateIndex] || `候选 ${candidateIndex + 1}`}已设为成品封面`, 'circle-check');
  }
  if (action === 'create-result-delivery') {
    const taskId = actionTarget.dataset.taskId || '';
    Object.assign(state, { assetQuick: '全部成品', assetFilter: '全部类型', assetChannel: '全部渠道', assetDelivery: '全部交付状态', assetSearch: taskId });
    return setView('assets');
  }
  if (action === 'task-status') { state.taskStatus = actionTarget.dataset.filter; state.selectedTasks.clear(); return render(); }
  if (action === 'refresh-tasks') { state.taskLoading = true; render(); return window.setTimeout(() => { state.taskLoading = false; render(); showToast('任务队列已同步', 'refresh-cw'); }, 520); }
  if (action === 'reset-task-filters') { Object.assign(state, { taskStatus: '全部', taskSearch: '', taskChannel: '全部渠道', taskType: '全部类型', taskOwner: '全部负责人' }); return render(); }
  if (action === 'clear-selection') { state.selectedTasks.clear(); return render(); }
  if (action === 'bulk-pause') {
    let changed = 0;
    let remoteSkipped = 0;
    taskItems.forEach(task => {
      if (!state.selectedTasks.has(task.id) || task.status !== '生成中') return;
      if (task.integration === 'kie') {
        remoteSkipped += 1;
        return;
      }
      task.paused = true;
      changed += 1;
    });
    if (changed) persistProduction('任务', '批量暂停生成任务', `${changed} 个任务`);
    state.selectedTasks.clear();
    render();
    return showToast(
      changed ? `已暂停 ${changed} 个任务${remoteSkipped ? `；${remoteSkipped} 个 Kie.ai 远端任务继续生成` : ''}` : (remoteSkipped ? 'Kie.ai 远端任务提交后无法暂停' : '所选任务中没有生成中任务'),
      changed ? 'pause' : 'info'
    );
  }
  if (action === 'bulk-retry') {
    let changed = 0;
    taskItems.forEach(task => {
      if (!state.selectedTasks.has(task.id) || task.status !== '异常') return;
      Object.assign(task, {
        status: '生成中',
        progress: 12,
        outputs: `0 / ${task.integration === 'kie' ? Math.max(1, task.outputProducts?.length || 1) : (task.candidateCount || 6)}`,
        error: '',
        updated: '刚刚',
        paused: false,
        autoAdvanceAt: Date.now() + 2200,
        externalTasks: task.integration === 'kie' ? [] : task.externalTasks,
        baseExternalTasks: task.integration === 'kie' ? [] : task.baseExternalTasks,
        fourKPhase: usesCleanTwoPassFourK(task) ? 'base' : 'final',
        submittedKieModelId: task.integration === 'kie' ? task.kieModelId : '',
        kiePollErrors: 0,
        nativeFourKVerified: false,
        events: [...(task.events || []).filter(event => event.state !== 'is-current'), { title: '异常任务已重新进入生成队列', time: '刚刚', state: 'is-current' }]
      });
      startTaskGeneration(task);
      changed += 1;
    });
    if (changed) persistProduction('任务', '批量重试异常任务', `${changed} 个任务`);
    state.selectedTasks.clear(); render(); return showToast(changed ? `已重试 ${changed} 个异常任务` : '所选任务中没有异常任务', changed ? 'rotate-ccw' : 'info');
  }
  if (action === 'open-task') return openTaskDrawer(actionTarget.dataset.id);
  if (action === 'pause-task') {
    const task = taskItems.find(item => item.id === actionTarget.dataset.id);
    if (!task) return;
    if (task.integration === 'kie') return showToast('Kie.ai 任务提交后由远端继续执行，暂不支持暂停', 'info');
    task.paused = !task.paused;
    task.updated = '刚刚';
    task.events = [...(task.events || []), { title: task.paused ? '生成任务已人工暂停' : '生成任务已继续执行', time: '刚刚', state: task.paused ? 'is-current' : 'is-done' }];
    persistProduction('任务', task.paused ? '暂停生成任务' : '继续生成任务', task.batch, { taskId: task.id });
    if (!task.paused) { task.autoAdvanceAt = Date.now() + 1200; scheduleTaskSimulation(task); }
    render();
    openTaskDrawer(task.id);
    return showToast(task.paused ? '任务已暂停' : '任务已继续生成', task.paused ? 'pause' : 'play');
  }
  if (action === 'retry-task') {
    const task = taskItems.find(item => item.id === actionTarget.dataset.id);
    if (!task) return;
    const previousSubmittedModel = task.submittedKieModelId || task.kieModelId || '';
    const requestedTryonShotSet = task.type === '模特图' ? selectedTryonShotSet(task) : null;
    const tryonShotSetChanged = task.type === '模特图'
      && requestedTryonShotSet.id !== (task.tryonShotSet || 'closed');
    const retryTryonViewIds = task.type === '模特图'
      ? new Set(requestedTryonShotSet.shots.map(shot => shot.id))
      : null;
    const resumableExternalTasks = task.integration === 'kie'
      ? (task.type === '模特图' ? [] : (tryonShotSetChanged ? [] : (task.externalTasks || []).filter(remote =>
          remote?.taskId
          && !['fail', 'failed'].includes(String(remote.state || '').toLowerCase())
          && (task.type !== '模特图' || remote.tryonContinuityMode === 'first-shot-anchor')
          && (task.type !== '模特图' || !remote.tryonShotSetId || remote.tryonShotSetId === task.tryonShotSet)
          && (task.type !== '模特图' || retryTryonViewIds.has(remote.view))
        )))
      : task.externalTasks;
    const retryRequiresNativeFourK = task.integration === 'kie' && task.type === '白底图' && task.resolution === '4K';
    const rawEditedPrompt = document.getElementById('task-generation-prompt')?.value.trim();
    const editedPrompt = task.type === '白底图' ? sanitizeWhiteGenerationPrompt(rawEditedPrompt) : rawEditedPrompt;
    if (task.integration === 'kie' && editedPrompt && task.type !== '模特图') task.prompt = editedPrompt;
    if (task.integration === 'kie') {
      task.kieModelId = task.type === '模特图'
        ? identityPreservingKieModel
        : (document.getElementById('task-model')?.value || task.kieModelId || 'nano-banana-pro');
      task.resolution = retryRequiresNativeFourK
        ? '4K'
        : (document.getElementById('task-resolution')?.value || task.resolution || (kieModelOption(task.kieModelId).resolutions.includes('2K') ? '2K' : 'default'));
      task.fourKStrategy = task.type === '白底图' && task.kieModelId === 'nano-banana-pro' && task.resolution === '4K'
        ? (document.getElementById('task-four-k-strategy')?.value || task.fourKStrategy || state.fourKStrategy || 'clean-two-pass')
        : 'direct';
      task.ratio = document.getElementById('task-ratio')?.value || task.ratio || '1:1';
      task.format = task.kieModelId === 'gpt-image-2-image-to-image' ? 'PNG' : (document.getElementById('task-format')?.value || task.format || 'PNG');
      task.dimensions = kieOutputSpec(task.kieModelId, task.resolution);
      task.model = `Kie.ai · ${kieModelOption(task.kieModelId).label}`;
    }
    const kieModelChanged = task.integration === 'kie' && Boolean(previousSubmittedModel) && task.kieModelId !== previousSubmittedModel;
    if (kieModelChanged) resumableExternalTasks.splice(0, resumableExternalTasks.length);
    if (['白底图', '模特图'].includes(task.type)) {
      task.garmentStructure = document.getElementById('task-garment-structure')?.value || state.garmentStructure || task.garmentStructure || task.hoodType || 'reference';
      task.hoodType = task.garmentStructure;
      task.garmentVolume = document.getElementById('task-garment-volume')?.value || state.garmentVolume || task.garmentVolume || 'reference';
    }
    if (task.type === '白底图') {
      const viewSet = selectedWhiteViewSet(task);
      task.originalImageViews = (task.originalImages || []).map((_, index) => state.originalImageViews?.[index] || task.originalImageViews?.[index] || inferProductReferenceView(task.originalImageNames?.[index], index));
      task.whiteViewSet = viewSet.id;
      task.whiteViewSetLabel = viewSet.label;
      task.whiteSubjectScale = document.getElementById('task-white-subject-scale')?.value || state.whiteSubjectScale || task.whiteSubjectScale || '74';
      task.subjectScale = `${task.whiteSubjectScale}%`;
      task.composition = viewSet.label;
      task.prompt = editedPrompt || task.prompt || defaultGenerationPrompt(activeCreateMode());
      task.candidatesPerProduct = viewSet.views.length;
      task.candidateCount = viewSet.views.length * Math.max(1, taskGenerationProducts(task).length);
    }
    if (task.type === '模特图') {
      const presentation = selectedTryonPresentation(task);
      const shotSet = requestedTryonShotSet;
      const whiteReference = selectedTryonWhiteReference(task);
      task.tryonShotSet = shotSet.id;
      task.tryonShotSetLabel = shotSet.label;
      task.tryonFreePoseCount = shotSet.id === 'free' ? shotSet.shots.length : 0;
      task.tryonFreePoseIds = shotSet.id === 'free' ? selectedTryonFreePoseIds(task) : [];
      task.tryonFit = presentation.fit.id;
      task.tryonLength = presentation.length.id;
      task.tryonZipper = presentation.zipper.id;
      task.tryonExpression = presentation.expression.id;
      task.tryonLighting = presentation.lighting.id;
      task.tryonStyling = presentation.styling.id;
      task.garmentStructure = presentation.structure.id;
      task.hoodType = presentation.structure.id;
      task.garmentVolume = presentation.volume.id;
      task.prompt = applyTryonSettingsToPrompt(editedPrompt || task.prompt || defaultGenerationPrompt(activeCreateMode()), presentation);
      task.tryonWhiteSourceId = whiteReference?.id || '';
      task.tryonWhiteSourceName = whiteReference?.name || '';
      task.tryonReferenceImages = whiteReference?.views?.map(view => view.image) || [];
      task.tryonReferenceLabels = whiteReference?.views?.map(view => view.label) || [];
      task.candidatesPerProduct = shotSet.shots.length;
      task.candidateCount = shotSet.shots.length * Math.max(1, taskGenerationProducts(task).length);
      state.tryonShotSetDraftTaskId = '';
    }
    Object.assign(task, {
      status: '生成中',
      progress: 12,
      outputs: `${resumableExternalTasks?.filter(remote => remote.state === 'success' && remote.resultUrls?.length).length || 0} / ${task.candidateCount || 1}`,
      error: '',
      updated: '刚刚',
      paused: false,
      autoAdvanceAt: Date.now() + 2200,
      externalTasks: task.integration === 'kie' ? resumableExternalTasks : task.externalTasks,
      submittedKieModelId: task.integration === 'kie' ? task.kieModelId : '',
      baseExternalTasks: task.integration === 'kie' && task.type !== '模特图' ? [] : task.baseExternalTasks,
      fourKPhase: usesCleanTwoPassFourK(task) ? 'base' : 'final',
      kiePollErrors: 0,
      tryonShotSetChanged: false,
      nativeFourKVerified: false,
      events: [...(task.events || []).filter(event => event.state !== 'is-current'), { title: '已修正异常并重新进入生成队列', time: '刚刚', state: 'is-current' }]
    });
    persistProduction('任务', '重试异常任务', task.batch, { taskId: task.id });
    startTaskGeneration(task);
    if (state.view === 'create' && state.activeCreateTaskId === task.id) refreshCreateResultWorkspace(task);
    else {
      render();
      openTaskDrawer(task.id);
    }
    return showToast('异常已清除，任务重新进入生成队列', 'rotate-ccw');
  }
  if (action === 'complete-generation') {
    const task = taskItems.find(item => item.id === actionTarget.dataset.id);
    modalRoot.innerHTML = '';
    return completeTaskGeneration(task);
  }
  if (action === 'duplicate-task') return duplicateTask(actionTarget.dataset.id);
  if (action === 'enter-task-review') {
    const review = reviewItems.find(item => item.taskId === actionTarget.dataset.id);
    if (review) state.selectedReview = review.id;
    state.reviewFilter = '待审核';
    modalRoot.innerHTML = '';
    return setView('review');
  }
  if (action === 'view-task-assets') { const taskId = actionTarget.dataset.id; modalRoot.innerHTML = ''; Object.assign(state, { assetQuick: '全部成品', assetFilter: '全部类型', assetChannel: '全部渠道', assetDelivery: '全部交付状态', assetSearch: taskId || '' }); return setView('assets'); }
  if (action === 'go-review' || action === 'open-review-item') { state.selectedReview = actionTarget.dataset.id || state.selectedReview; return setView('review'); }
  if (action === 'select-review') { state.selectedReview = actionTarget.dataset.id; state.reviewCandidateIndex = 0; return render(); }
  if (action === 'review-filter') { state.reviewFilter = actionTarget.dataset.filter; showToast(`已切换至${state.reviewFilter}列表`, 'list-filter'); return render(); }
  if (action === 'asset-quick') { state.assetQuick = actionTarget.dataset.filter; return render(); }
  if (action === 'asset-filter') { state.assetFilter = actionTarget.dataset.filter; return render(); }
  if (action === 'shooting-tab') { state.shootingTab = actionTarget.dataset.tab; state.shootingSearch = ''; state.shootingAge = '全部年龄段'; return render(); }
  if (action === 'shooting-reset') { state.shootingSearch = ''; state.shootingAge = '全部年龄段'; return render(); }
  if (action === 'shooting-favorite') {
    const model = modelItems.find(item => item.id === actionTarget.dataset.id);
    if (!model) return;
    model.favorite = !model.favorite;
    persistProduction('拍摄资产', model.favorite ? '收藏数字模特' : '取消收藏数字模特', model.code, { modelId: model.id });
    render();
    return showToast(model.favorite ? `已收藏数字模特 ${model.name}` : `已取消收藏 ${model.name}`, 'star');
  }
  if (action === 'open-shooting-picker') return openShootingPicker(actionTarget.dataset.kind, actionTarget.dataset.field, actionTarget.dataset.template);
  if (action === 'choose-shooting-asset') {
    const meta = shootingPickerMeta[actionTarget.dataset.kind];
    const templateField = actionTarget.dataset.field?.startsWith('quick-') ? 'quick-template' : 'task-template';
    const templateName = document.getElementById(templateField)?.value || actionTarget.dataset.template;
    const items = templateAssetItems(actionTarget.dataset.kind, templateName);
    const item = items.find(entry => entry.id === actionTarget.dataset.id);
    if (!item) return;
    state[meta.stateKey] = item.id;
    document.querySelector('[data-shooting-picker]')?.remove();
    const shell = document.querySelector(`[data-shooting-field="${actionTarget.dataset.field}"]`);
    if (shell) shell.outerHTML = renderShootingAssetPicker(actionTarget.dataset.field, actionTarget.dataset.kind, item.id, items, templateName);
    if (!actionTarget.dataset.field?.startsWith('quick-')) updateCreateSummary();
    refreshIcons();
    return showToast(`已选择${meta.title.replace('选择', '')}：${item.name}`, 'circle-check');
  }
  if (action === 'shooting-use') {
    const collections = { '数字模特': modelItems, '姿势库': poseItems, '场景库': sceneItems };
    const item = collections[actionTarget.dataset.kind]?.find(entry => entry.id === actionTarget.dataset.id);
    if (!item) return;
    if (actionTarget.dataset.kind === '数字模特') state.createDigitalModelId = item.id;
    if (actionTarget.dataset.kind === '姿势库') state.createPoseId = item.id;
    if (actionTarget.dataset.kind === '场景库') state.createSceneId = item.id;
    openCreateModal();
    return showToast(`已选择${actionTarget.dataset.kind}：${item.name}，提交任务后计入复用`, 'copy-plus');
  }
  if (action === 'approve') return setReviewResult('已通过');
  if (action === 'reject') return setReviewResult('已驳回');
  if (action === 'authorize-release') return authorizeRelease(actionTarget.dataset.id);
  if (action === 'return-pending') {
    const item = reviewItems.find(review => review.id === state.selectedReview);
    if (!item) return;
    item.reviewStatus = '待审核';
    item.candidates = buildReviewCandidates({ ...item, reviewStatus: '待审核' }, taskItems.find(entry => entry.id === item.taskId));
    state.reviewCandidateIndex = 0;
    const task = taskItems.find(entry => entry.id === item.taskId);
    if (task) Object.assign(task, { status: '待审核', progress: 100, error: '', updated: '刚刚', events: [...(task.events || []), { title: '审核结果已撤回，重新等待人工审核', time: '刚刚', state: 'is-current' }] });
    persistProduction('审核', '撤回审核结果', task?.batch || item.id, { taskId: task?.id, reviewId: item.id });
    state.reviewFilter = '待审核'; updateNavCounts(); render(); return showToast('已放回待审核队列', 'rotate-ccw');
  }
  if (action === 'select-candidate') { state.reviewCandidateIndex = Number(actionTarget.dataset.index || 0); return render(); }
  if (action === 'previous-candidate' || action === 'next-candidate') {
    const item = reviewItems.find(review => review.id === state.selectedReview);
    const maxIndex = Math.max(0, (item?.candidates?.length || 1) - 1);
    state.reviewCandidateIndex = action === 'previous-candidate' ? Math.max(0, state.reviewCandidateIndex - 1) : Math.min(maxIndex, state.reviewCandidateIndex + 1);
    return render();
  }
  if (action === 'favorite') {
    const asset = assetItems.find(item => item.id === actionTarget.dataset.id);
    if (!asset) return;
    asset.favorite = !asset.favorite;
    persistProduction('资产', asset.favorite ? '收藏成品资产' : '取消收藏成品资产', asset.batch || asset.id, { assetId: asset.id });
    render();
    if (modalRoot.innerHTML) openAssetDrawer(asset.id);
    return showToast(asset.favorite ? '已加入收藏' : '已取消收藏', 'star');
  }
  if (action === 'locate-asset-task') {
    const asset = assetItems.find(item => item.id === actionTarget.dataset.id);
    if (!asset?.taskId || !taskItems.some(task => task.id === asset.taskId)) return showToast('该历史资产仅保留归档编号，没有在线原任务', 'info');
    modalRoot.innerHTML = '';
    Object.assign(state, { taskSearch: asset.taskId, taskStatus: '全部', taskChannel: '全部渠道', taskType: '全部类型', taskOwner: '全部负责人' });
    return setView('tasks');
  }
  if (action === 'deliver-asset') {
    const asset = assetItems.find(item => item.id === actionTarget.dataset.id);
    if (!asset) return;
    deliverAsset(asset);
    render();
    openAssetDrawer(asset.id);
    return showToast(`${asset.channel}交付状态已更新`, 'send');
  }
  if (action === 'reuse-asset') {
    const asset = assetItems.find(item => item.id === actionTarget.dataset.id);
    if (!asset) return;
    if (!asset.taskId || !taskItems.some(task => task.id === asset.taskId)) return duplicateFromAsset(asset);
    asset.usage = Number(asset.usage || 0) + 1;
    persistProduction('资产', '基于成品创建同款任务', asset.batch || asset.id, { assetId: asset.id, taskId: asset.taskId });
    return duplicateTask(asset.taskId);
  }
  if (action === 'download') {
    const asset = assetItems.find(item => item.id === actionTarget.dataset.id);
    if (asset) deliverAsset(asset, '下载成品并完成交付');
    render();
    if (asset && modalRoot.innerHTML) openAssetDrawer(asset.id);
    return showToast(asset ? '成品下载已模拟，交付状态已记录' : 'Demo 下载任务已创建', 'download');
  }
  if (action === 'export-assets') {
    const exported = getFilteredAssets();
    exported.forEach(asset => deliverAsset(asset, '批量导出并完成交付'));
    render();
    return showToast(`已模拟导出 ${exported.length} 个成品并记录交付`, 'package-check');
  }
  if (action === 'asset-detail') return openAssetDrawer(actionTarget.dataset.id);
  if (action === 'toggle-grid') { state.assetView = state.assetView === 'grid' ? 'list' : 'grid'; render(); return showToast(`已切换为${state.assetView === 'grid' ? '网格' : '列表'}视图`, 'layout-grid'); }
  if (action === 'reset-asset-filters') { Object.assign(state, { assetQuick: '全部成品', assetFilter: '全部类型', assetChannel: '全部渠道', assetDelivery: '全部交付状态', assetSearch: '', assetSort: '最近更新' }); return render(); }
  if (action === 'reset-brand-product-search') { state.brandProductSearch = ''; state.brandProductCategory = '全部类型'; return render(); }
  if (action === 'template-filter') { state.templateFilter = actionTarget.dataset.filter; return render(); }
  if (action === 'reset-template-filters') { Object.assign(state, { templateFilter: '全部模板', templateType: '全部图片类型' }); return render(); }
  if (action === 'new-template') return openTemplateModal();
  if (action === 'submit-template-draft') {
    const name = document.getElementById('template-draft-name')?.value.trim();
    if (!name) return showToast('请填写模板名称', 'info');
    const type = document.getElementById('template-draft-type')?.value || '主图';
    templateItems.unshift({ id: `tpl-user-${Date.now()}`, image: images.lime, title: name, description: document.getElementById('template-draft-prompt')?.value.trim() || '新建生产模板草稿', usage: 0, status: '草稿', type });
    persistProduction('资产', '创建生产模板草稿', name, { type });
    modalRoot.innerHTML = '';
    state.templateFilter = '草稿';
    state.templateType = '全部图片类型';
    render();
    return showToast('模板草稿已保存', 'layers-3');
  }
  if (action === 'use-template') {
    const template = templateItems.find(item => item.id === actionTarget.dataset.id);
    if (template) state.templatePreset = template.title;
    showToast('已载入模板，准备创建任务', 'layers-3');
    return window.setTimeout(openCreateModal, 250);
  }
  if (action === 'brand-history') return openBrandHistory();
  if (action === 'brand-edit') return openBrandEditor();
  if (action === 'save-brand') { modalRoot.innerHTML = ''; render(); return showToast('品牌规范草案已保存', 'save'); }
  if (action === 'review-rules') return openReviewRules();
  if (action === 'settings-tab') { state.settingsTab = actionTarget.dataset.tab; return render(); }
  if (action === 'save-settings') return showToast('设置已保存', 'save');
  const simpleMessages = {
    'template-import': '已载入模板导入入口，Demo 不读取本地文件',
    'upload-brand-assets': '已打开品牌资产上传入口（Demo）',
    'test-nas': 'NAS 手动上传通道连接正常',
    'invite-member': '成员邀请窗口已打开（Demo）',
    'edit-member': '成员权限编辑窗口已打开（Demo）',
    'edit-channel': '渠道规格已进入编辑模式（Demo）',
    'new-channel': '已创建空白渠道规格草稿',
    'test-model': '模型服务连接正常，响应 428ms',
    'export-logs': '操作日志已导出（Demo）',
    'export-report': '本周数据报告已生成',
    'workspace-menu': '当前仅配置雪中飞 KID 工作空间',
    'notifications': '3 条通知：2 个任务待审核，1 个任务异常',
    'help': '帮助中心已打开（Demo）'
  };
  if (simpleMessages[action]) showToast(simpleMessages[action]);
});

document.addEventListener('change', async event => {
  if (event.target.matches('[data-reference-upload]')) {
    const group = referenceUploadGroup(event.target.dataset.referenceUpload);
    const selectedFiles = [...(event.target.files || [])];
    if (!group || !selectedFiles.length) return;
    const invalid = selectedFiles.find(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024);
    if (invalid) {
      event.target.value = '';
      return showToast('仅支持 JPG、PNG、WEBP，且单张不超过 8 MB', 'image-off');
    }
    const existing = normalizeReferenceAssets(state.referenceAssets, state.originalImages, state.originalImageNames, state.originalImageViews);
    const capacity = group.max - existing[group.id].length;
    if (capacity <= 0) {
      event.target.value = '';
      return showToast(`${group.label}最多上传 ${group.max} 张`, 'image-off');
    }
    const files = selectedFiles.slice(0, capacity);
    try {
      const images = await Promise.all(files.map(file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      })));
      existing[group.id].push(...images.map((image, index) => ({
        image,
        name: files[index].name,
        view: group.id === 'garment' ? inferProductReferenceView(files[index].name, existing[group.id].length + index) : 'detail'
      })));
      syncReferenceAssetsToTarget(state, existing);
      const currentTask = activeCreateTask();
      if (currentTask && ['白底图', '模特图'].includes(currentTask.type)) {
        syncReferenceAssetsToTarget(currentTask, existing);
        persistProduction('任务', '按资料类型补充参考图', currentTask.batch, { taskId: currentTask.id, group: group.id, imageCount: existing[group.id].length });
      }
      const section = document.querySelector('[data-reference-upload-section]');
      if (section) section.outerHTML = renderReferenceUploadGroups('task', currentTask, selectedCreateProducts());
      updateCreateSummary();
      refreshIcons();
      return showToast(selectedFiles.length > files.length ? `已添加 ${files.length} 张${group.label}，已达到该类上限` : `${group.label}已添加 ${files.length} 张`, 'images');
    } catch {
      return showToast(`${group.label}读取失败，请重新选择文件`, 'triangle-alert');
    }
  }
  if (event.target.matches('[data-product-detail-upload]')) {
    const group = PRODUCT_DETAIL_UPLOAD_GROUPS.find(item => item.id === event.target.dataset.productDetailUpload);
    const selectedFiles = [...(event.target.files || [])];
    if (!group || !selectedFiles.length) return;
    const invalid = selectedFiles.find(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024);
    if (invalid) {
      event.target.value = '';
      return showToast('仅支持 JPG、PNG、WEBP，且单张不超过 8 MB', 'image-off');
    }
    const key = `productDetail${group.id[0].toUpperCase()}${group.id.slice(1)}Images`;
    const nameKey = `${key}Names`;
    const value = productDetailAssetValue(group.id);
    const capacity = group.max - value.images.length;
    if (capacity <= 0) {
      event.target.value = '';
      return showToast(`${group.label}最多上传 ${group.max} 张`, 'image-off');
    }
    const files = selectedFiles.slice(0, capacity);
    try {
      const newImages = await Promise.all(files.map(file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      })));
      state[key] = [...value.images, ...newImages];
      state[nameKey] = [...value.names, ...files.map(file => file.name)];
      const currentTask = activeCreateTask();
      if (currentTask?.type === '产品详情页') {
        currentTask[key] = [...state[key]];
        currentTask[nameKey] = [...state[nameKey]];
      }
      const planner = document.getElementById('product-detail-page-planner');
      if (planner) planner.outerHTML = renderProductDetailPagePlanner(currentTask);
      updateCreateSummary();
      refreshIcons();
      return showToast(selectedFiles.length > files.length ? `已添加 ${files.length} 张，${group.label}最多 ${group.max} 张` : `${group.label}已添加 ${files.length} 张`, 'images');
    } catch {
      return showToast(`${group.label}读取失败，请重新选择文件`, 'triangle-alert');
    }
  }
  if (event.target.matches('[data-product-detail-image-module-index]')) {
    const index = Math.max(0, Number(event.target.dataset.productDetailImageModuleIndex || 0));
    const moduleId = String(event.target.value || '');
    if (moduleId && !PRODUCT_DETAIL_IMAGE_MODULES.some(item => item.id === moduleId && !item.hidden)) return;
    const value = productDetailImageAssetValue('detail');
    if (!value.images[index]) return;
    const lockedTask = activeCreateTask();
    if (lockedTask?.type === '产品细节图' && lockedTask.status === '生成中') {
      const previousId = productDetailImageSelectedModuleIdsForSources(lockedTask, false)[index] || '';
      event.target.value = previousId;
      showToast('任务生成中，原图与细节映射已经锁定；请等待完成后复制或重试任务', 'lock-keyhole');
      return;
    }
    state.productDetailImageDetailImageModuleIds = productDetailImageSelectedModuleIdsForSources(activeCreateTask(), true);
    state.productDetailImageDetailImageLabels = productDetailImageLabelsForSources(activeCreateTask(), true);
    state.productDetailImageDetailImageModuleIds[index] = moduleId;
    state.productDetailImageDetailImageLabels[index] = moduleId && moduleId !== 'custom-detail' ? productDetailImageModule(moduleId).title : '';
    const currentTask = activeCreateTask();
    if (currentTask?.type === '产品细节图') {
      currentTask.productDetailImageDetailImageModuleIds = [...state.productDetailImageDetailImageModuleIds];
      currentTask.productDetailImageDetailImageLabels = [...state.productDetailImageDetailImageLabels];
    }
    const planner = document.getElementById('product-detail-image-planner');
    if (planner) planner.outerHTML = renderProductDetailImagePlanner(currentTask);
    updateCompletePromptPreview();
    updateCreateSummary();
    refreshIcons();
    return showToast(moduleId === 'custom-detail' ? `图 ${index + 1} 请选择并填写其他细节` : moduleId ? `图 ${index + 1} 已指定生成“${productDetailImageModule(moduleId).title}”` : `图 ${index + 1} 已设为待确认`, moduleId ? 'link' : 'circle-dashed');
  }
  if (event.target.matches('[data-product-detail-image-upload]')) {
    const group = PRODUCT_DETAIL_IMAGE_UPLOAD_GROUPS.find(item => item.id === event.target.dataset.productDetailImageUpload);
    const selectedFiles = [...(event.target.files || [])];
    if (!group || !selectedFiles.length) return;
    const lockedTask = activeCreateTask();
    if (lockedTask?.type === '产品细节图' && lockedTask.status === '生成中') {
      event.target.value = '';
      return showToast('任务生成中，参考图已经锁定；请等待完成后复制或重试任务再补图', 'lock-keyhole');
    }
    const invalid = selectedFiles.find(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024);
    if (invalid) {
      event.target.value = '';
      return showToast('仅支持 JPG、PNG、WEBP，且单张不超过 8 MB', 'image-off');
    }
    const key = `productDetailImage${group.id[0].toUpperCase()}${group.id.slice(1)}Images`;
    const nameKey = `${key}Names`;
    const value = productDetailImageAssetValue(group.id);
    const capacity = group.max - value.images.length;
    if (capacity <= 0) {
      event.target.value = '';
      return showToast(`${group.label}最多上传 ${group.max} 张`, 'image-off');
    }
    const files = selectedFiles.slice(0, capacity);
    try {
      const newImages = await Promise.all(files.map(file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      })));
      state[key] = [...value.images, ...newImages];
      state[nameKey] = [...value.names, ...files.map(file => file.name)];
      state.productDetailImageDetailImageModuleIds = [
        ...(state.productDetailImageDetailImageModuleIds || []).slice(0, value.images.length),
        ...files.map(() => '')
      ];
      state.productDetailImageDetailImageLabels = [
        ...(state.productDetailImageDetailImageLabels || []).slice(0, value.images.length),
        ...files.map(() => '')
      ];
      const currentTask = activeCreateTask();
      if (currentTask?.type === '产品细节图') {
        currentTask[key] = [...state[key]];
        currentTask[nameKey] = [...state[nameKey]];
        currentTask.productDetailImageDetailImageModuleIds = [...state.productDetailImageDetailImageModuleIds];
        currentTask.productDetailImageDetailImageLabels = [...state.productDetailImageDetailImageLabels];
      }
      const planner = document.getElementById('product-detail-image-planner');
      if (planner) planner.outerHTML = renderProductDetailImagePlanner(currentTask);
      ensureCompletePromptPreview();
      updateCreateSummary();
      refreshIcons();
      return showToast(selectedFiles.length > files.length ? `已添加 ${files.length} 张，${group.label}最多 ${group.max} 张` : `${group.label}已添加 ${files.length} 张`, 'images');
    } catch {
      return showToast(`${group.label}读取失败，请重新选择文件`, 'triangle-alert');
    }
  }
  if (event.target.matches('[data-detail-reference-upload]')) {
    const role = String(event.target.dataset.detailReferenceUpload || '');
    const file = event.target.files?.[0];
    if (!['garment', 'material', 'template'].includes(role) || !file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      event.target.value = '';
      return showToast('仅支持 JPG、PNG、WEBP，且单张不超过 8 MB', 'image-off');
    }
    try {
      const image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
      const key = `detail${role[0].toUpperCase()}${role.slice(1)}Image`;
      state[key] = image;
      state[`${key}Name`] = file.name;
      const currentTask = activeCreateTask();
      if (currentTask?.type === '详情图') {
        currentTask[key] = image;
        currentTask[`${key}Name`] = file.name;
      }
      const section = document.getElementById('detail-workflow-inputs');
      if (section) section.outerHTML = renderDetailWorkflowInputs(currentTask);
      updateCreateSummary();
      refreshIcons();
      return showToast(`${({ garment: '服装模特图', material: '布料材质图', template: '细节模板图' })[role]}已载入`, 'image-check');
    } catch {
      return showToast('参考图读取失败，请重新选择文件', 'triangle-alert');
    }
  }
  if (event.target.matches('[data-original-image-view-index]')) {
    const index = Math.max(0, Number(event.target.dataset.originalImageViewIndex || 0));
    state.originalImageViews ||= [];
    state.originalImageViews[index] = event.target.value;
    const currentTask = activeCreateTask();
    if (currentTask?.originalImages?.[index]) {
      currentTask.originalImageViews ||= [];
      currentTask.originalImageViews[index] = event.target.value;
      persistProduction('任务', '更新商品参考图视角', currentTask.batch, { taskId: currentTask.id, imageIndex: index, referenceView: event.target.value });
    }
    const field = event.target.closest('[data-original-upload-field]');
    const prefix = field?.dataset.originalUploadField || 'task';
    if (field) field.outerHTML = renderOriginalUpload(prefix);
    updateCreateSummary();
    refreshIcons();
    return;
  }
  if (event.target.matches('[data-reference-garment-view-index]')) {
    const index = Math.max(0, Number(event.target.dataset.referenceGarmentViewIndex || 0));
    const assets = normalizeReferenceAssets(state.referenceAssets, state.originalImages, state.originalImageNames, state.originalImageViews);
    if (!assets.garment[index]) return;
    assets.garment[index].view = event.target.value;
    syncReferenceAssetsToTarget(state, assets);
    const currentTask = activeCreateTask();
    if (currentTask && ['白底图', '模特图'].includes(currentTask.type)) {
      syncReferenceAssetsToTarget(currentTask, assets);
      persistProduction('任务', '更新衣服原图视角', currentTask.batch, { taskId: currentTask.id, imageIndex: index, referenceView: event.target.value });
    }
    const section = document.querySelector('[data-reference-upload-section]');
    if (section) section.outerHTML = renderReferenceUploadGroups('task', currentTask, selectedCreateProducts());
    updateCreateSummary();
    refreshIcons();
    return;
  }
  if (event.target.matches('[data-original-upload]')) {
    const prefix = event.target.dataset.originalUpload || 'task';
    const selectedFiles = [...(event.target.files || [])];
    const invalid = selectedFiles.find(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024);
    if (invalid) {
      event.target.value = '';
      return showToast('仅支持 JPG、PNG、WEBP，且单张不超过 8 MB', 'image-off');
    }
    if (!selectedFiles.length) return;
    const existingImages = Array.isArray(state.originalImages) ? state.originalImages : [];
    const existingNames = Array.isArray(state.originalImageNames) ? state.originalImageNames : [];
    const existingViews = Array.isArray(state.originalImageViews) ? state.originalImageViews : [];
    const capacity = MAX_ORIGINAL_IMAGES - existingImages.length;
    if (capacity <= 0) {
      event.target.value = '';
      return showToast(`最多可上传 ${MAX_ORIGINAL_IMAGES} 张原图`, 'image-off');
    }
    const files = selectedFiles.slice(0, capacity);
    try {
      const images = await Promise.all(files.map(file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      })));
      state.originalImages = [...existingImages, ...images];
      state.originalImageNames = [...existingNames, ...files.map(file => file.name)];
      state.originalImageViews = [...existingViews, ...files.map((file, index) => inferProductReferenceView(file.name, existingImages.length + index))];
      const currentTask = activeCreateTask();
      if (currentTask && ['白底图', '模特图', '产品细节图', '产品详情页'].includes(currentTask.type)) {
        currentTask.originalImages = [...state.originalImages];
        currentTask.originalImageNames = [...state.originalImageNames];
        currentTask.originalImageViews = [...state.originalImageViews];
        currentTask.originalImageCount = currentTask.originalImages.length;
        persistProduction('任务', '补充商品参考图', currentTask.batch, { taskId: currentTask.id, imageCount: currentTask.originalImageCount });
      }
      const field = document.querySelector(`[data-original-upload-field="${prefix}"]`);
      if (field) field.outerHTML = renderOriginalUpload(prefix);
      updateCreateSummary();
      refreshIcons();
      return showToast(selectedFiles.length > files.length ? `已添加 ${images.length} 张原图，最多 ${MAX_ORIGINAL_IMAGES} 张` : `已添加 ${images.length} 张原图，共 ${state.originalImages.length} 张`, 'images');
    } catch (error) {
      return showToast('原图读取失败，请重新选择文件', 'triangle-alert');
    }
  }
  if (event.target.matches('[data-action="task-select"]')) {
    event.target.checked ? state.selectedTasks.add(event.target.dataset.id) : state.selectedTasks.delete(event.target.dataset.id);
    return render();
  }
  if (event.target.matches('[data-action="select-visible"]')) {
    getFilteredTasks().forEach(task => event.target.checked ? state.selectedTasks.add(task.id) : state.selectedTasks.delete(task.id));
    return render();
  }
  const taskFilters = { 'task-channel': 'taskChannel', 'task-type': 'taskType', 'task-owner': 'taskOwner' };
  if (taskFilters[event.target.id]) {
    state[taskFilters[event.target.id]] = event.target.value;
    state.selectedTasks.clear();
    render();
  }
  if (event.target.matches('input[name="quick-products"]')) {
    syncProductSelection('quick');
    const sourceField = document.getElementById('quick-source-field');
    if (sourceField) sourceField.innerHTML = `<label>商品源图 <small>可选</small></label>${renderSourcePicker(true)}`;
    refreshIcons();
    return;
  }
  if (event.target.matches('input[name="task-products"]')) {
    syncProductSelection('task');
    updateCreateSummary(true);
    refreshIcons();
    return;
  }
  if (event.target.id === 'quick-type') {
    const templateSelect = document.getElementById('quick-template');
    const compatible = templatesForImageType(event.target.value);
    if (templateSelect) templateSelect.innerHTML = compatible.length ? compatible.map(item => `<option>${escapeHtml(item.title)}</option>`).join('') : '<option value="">当前类型暂无可用模板</option>';
    return;
  }
  if (event.target.name === 'task-tryon-shot-set') {
    const shotSet = tryonShotSet(event.target.value);
    const currentTask = activeCreateTask();
    if (currentTask?.status === '生成中') {
      render();
      return showToast('当前任务正在生成，不能切换拍摄套组', 'lock-keyhole');
    }
    state.tryonShotSet = shotSet.id;
    state.tryonShotSetDraftTaskId = currentTask?.id || 'new';
    state.tryonZipper = shotSet.id === 'free' ? state.tryonFreeZipper : shotSet.zipper;
    if (shotSet.id === 'free') {
      state.tryonFreePoseCount = normalizedTryonFreePoseCount(state.tryonFreePoseCount);
      state.tryonFreePoseIds = normalizedTryonFreePoseIds(state.tryonFreePoseIds, state.tryonFreePoseCount);
    }
    const promptField = document.getElementById('task-generation-prompt');
    const nextPrompt = applyTryonSettingsToPrompt(
      promptField?.value || activeCreateTask()?.prompt || defaultGenerationPrompt(activeCreateMode()),
      selectedTryonPresentation()
    );
    state.generationPrompts.tryon = nextPrompt;
    render();
    return showToast(`已选择${shotSet.label} · 尚未提交生成`, 'camera');
  }
  if (event.target.id === 'task-tryon-free-count') {
    const currentTask = activeCreateTask();
    if (currentTask?.status === '生成中') {
      render();
      return showToast('当前任务正在生成，不能修改自由动作组', 'lock-keyhole');
    }
    state.tryonFreePoseCount = normalizedTryonFreePoseCount(event.target.value);
    state.tryonFreePoseIds = normalizedTryonFreePoseIds(state.tryonFreePoseIds, state.tryonFreePoseCount);
    state.tryonShotSet = 'free';
    state.tryonShotSetDraftTaskId = currentTask?.id || 'new';
    render();
    return showToast(`已自动编排 ${state.tryonFreePoseCount} 个规范推荐动作 · 尚未提交生成`, 'list-checks');
  }
  if (event.target.id === 'task-tryon-free-zipper') {
    const currentTask = activeCreateTask();
    if (currentTask?.status === '生成中') {
      render();
      return showToast('当前任务正在生成，不能修改自由动作组', 'lock-keyhole');
    }
    state.tryonFreeZipper = TRYON_ZIPPER_OPTIONS.some(item => item.id === event.target.value) ? event.target.value : 'preserve';
    state.tryonZipper = state.tryonFreeZipper;
    state.tryonShotSet = 'free';
    state.tryonShotSetDraftTaskId = currentTask?.id || 'new';
    const promptField = document.getElementById('task-generation-prompt');
    state.generationPrompts.tryon = applyTryonSettingsToPrompt(
      promptField?.value || currentTask?.prompt || defaultGenerationPrompt(activeCreateMode()),
      selectedTryonPresentation()
    );
    render();
    return showToast(`自由动作组已设置为${tryonOption(TRYON_ZIPPER_OPTIONS, state.tryonFreeZipper, 'preserve').label} · 尚未提交生成`, 'lock-keyhole');
  }
  if (event.target.name === 'task-tryon-free-pose') {
    const currentTask = activeCreateTask();
    if (currentTask?.status === '生成中') {
      render();
      return showToast('当前任务正在生成，不能修改自由动作组', 'lock-keyhole');
    }
    const count = normalizedTryonFreePoseCount(state.tryonFreePoseCount);
    const previous = normalizedTryonFreePoseIds(state.tryonFreePoseIds, count);
    const clickedId = event.target.value;
    if (!event.target.checked) {
      render();
      return showToast('请直接点击未选动作，系统会自动替换当前最早动作', 'mouse-pointer-click');
    }
    state.tryonFreePoseIds = previous.includes(clickedId)
      ? previous
      : [...previous.slice(previous.length >= count ? 1 : 0), clickedId].slice(-count);
    state.tryonShotSet = 'free';
    state.tryonShotSetDraftTaskId = currentTask?.id || 'new';
    const selectedPose = TRYON_FREE_POSE_OPTIONS.find(item => item.id === clickedId);
    render();
    return showToast(`已换入${selectedPose?.label || '规范推荐动作'} · 尚未提交生成`, 'refresh-cw');
  }
  if (event.target.name === 'task-white-view-set') {
    state.whiteViewSet = whiteViewSet(event.target.value).id;
    updateCreateSummary();
    return;
  }
  if (event.target.name === 'task-product-detail-image-module') {
    state.productDetailImageModuleIds = [...document.querySelectorAll('input[name="task-product-detail-image-module"]:checked')].map(input => input.value);
    const moduleCount = document.querySelector('.product-detail-image-count strong');
    if (moduleCount) moduleCount.textContent = String(state.productDetailImageModuleIds.length);
    const apiStatus = document.querySelector('[data-kie-api-status]');
    if (apiStatus) apiStatus.outerHTML = renderKieApiStatus(activeCreateMode());
    ensureCompletePromptPreview();
    updateCreateSummary();
    refreshIcons();
    return;
  }
  if (event.target.name === 'task-product-detail-image-style') {
    state.productDetailImageStyle = selectedProductDetailImageStyle()?.id || 'clean';
    const planner = document.getElementById('product-detail-image-planner');
    if (planner) planner.outerHTML = renderProductDetailImagePlanner(activeCreateTask());
    updateCompletePromptPreview();
    updateCreateSummary();
    refreshIcons();
    return;
  }
  if (event.target.name === 'task-product-detail-module') {
    state.productDetailModuleIds = [...document.querySelectorAll('input[name="task-product-detail-module"]:checked')].map(input => input.value);
    const currentTask = activeCreateTask();
    if (currentTask?.type === '产品详情页') {
      currentTask.productDetailModuleIds = [...state.productDetailModuleIds];
      currentTask.productDetailModuleLabels = PRODUCT_DETAIL_MODULES.filter(item => state.productDetailModuleIds.includes(item.id)).map(item => item.title);
    }
    const moduleCount = document.querySelector('.product-detail-module-head > b');
    if (moduleCount) moduleCount.textContent = `${state.productDetailModuleIds.length} 个模块`;
    const apiStatus = document.querySelector('[data-kie-api-status]');
    if (apiStatus) apiStatus.outerHTML = renderKieApiStatus(activeCreateMode());
    updateCompletePromptPreview();
    updateCreateSummary();
    refreshIcons();
    return;
  }
  const createFields = ['task-type', 'task-template', 'task-channel', 'task-ratio', 'task-dimensions', 'task-resolution', 'task-four-k-strategy', 'task-format', 'task-model', 'task-workflow', 'task-digital-model', 'task-pose', 'task-scene-asset', 'task-garment-structure', 'task-garment-volume', 'task-white-subject-scale', 'task-detail-focus', 'task-tryon-fit', 'task-tryon-length', 'task-tryon-zipper', 'task-tryon-expression', 'task-tryon-lighting', 'task-tryon-styling'];
  const shootingFields = { 'task-digital-model': 'createDigitalModelId', 'task-pose': 'createPoseId', 'task-scene-asset': 'createSceneId' };
  const tryonFields = { 'task-tryon-fit': 'tryonFit', 'task-tryon-length': 'tryonLength', 'task-tryon-zipper': 'tryonZipper', 'task-tryon-expression': 'tryonExpression', 'task-tryon-lighting': 'tryonLighting', 'task-tryon-styling': 'tryonStyling' };
  if (shootingFields[event.target.id]) state[shootingFields[event.target.id]] = event.target.value;
  if (tryonFields[event.target.id]) {
    state[tryonFields[event.target.id]] = event.target.value;
    const promptField = document.getElementById('task-generation-prompt');
    if (promptField) {
      promptField.value = applyTryonSettingsToPrompt(promptField.value, selectedTryonPresentation());
      state.generationPrompts.tryon = promptField.value;
      const count = document.getElementById('generation-prompt-count');
      if (count) count.textContent = String(promptField.value.length);
    }
  }
  if (event.target.id === 'task-garment-structure') {
    state.garmentStructure = event.target.value;
    state.whiteHoodType = event.target.value;
    if (activeCreateMode()?.id === 'tryon') {
      const promptField = document.getElementById('task-generation-prompt');
      if (promptField) {
        promptField.value = applyTryonSettingsToPrompt(promptField.value, selectedTryonPresentation());
        state.generationPrompts.tryon = promptField.value;
      }
    }
  }
  if (event.target.id === 'task-garment-volume') {
    state.garmentVolume = event.target.value;
    if (activeCreateMode()?.id === 'tryon') {
      const promptField = document.getElementById('task-generation-prompt');
      if (promptField) {
        promptField.value = applyTryonSettingsToPrompt(promptField.value, selectedTryonPresentation());
        state.generationPrompts.tryon = promptField.value;
      }
    }
  }
  if (event.target.id === 'task-white-subject-scale') state.whiteSubjectScale = event.target.value;
  if (event.target.id === 'task-detail-focus') {
    state.detailFocus = detailFocusOption(event.target.value).id;
    const currentTask = activeCreateTask();
    if (currentTask?.type === '详情图') {
      currentTask.detailFocus = state.detailFocus;
      currentTask.detailFocusLabel = detailFocusOption(state.detailFocus).label;
    }
    updateCompletePromptPreview();
  }
  if (event.target.id === 'task-model') {
    const lockedTask = activeCreateTask();
    if (lockedTask?.integration === 'kie' && lockedTask.status === '生成中') {
      event.target.value = lockedTask.submittedKieModelId || lockedTask.kieModelId || state.kieModelId;
      showToast('任务生成中，模型已经锁定；需要更换模型请等待本次完成后复制或重试任务', 'lock-keyhole');
      return;
    }
    state.kieModelId = event.target.value;
    if (state.createMode) state.kieModelByMode[state.createMode] = event.target.value;
    const currentTask = activeCreateTask();
    if (currentTask?.type === '产品细节图' && currentTask.status !== '生成中') currentTask.kieModelId = event.target.value;
    const selectedModel = kieModelOption(state.kieModelId);
    const simpleModelCurrent = document.querySelector('.simple-model-current');
    if (simpleModelCurrent) simpleModelCurrent.textContent = `当前 · ${selectedModel.label}`;
    const modelLockSummary = document.querySelector('#task-model-lock-summary span');
    if (modelLockSummary) modelLockSummary.innerHTML = `${escapeHtml(selectedModel.label)}<small>已在上方选择，提交时会锁定</small>`;
    document.querySelectorAll('[data-model-option]').forEach(option => option.classList.toggle('is-selected', option.dataset.modelOption === state.kieModelId));
    const simpleModelNote = document.querySelector('.simple-model-control small');
    if (simpleModelNote) simpleModelNote.textContent = activeCreateMode()?.id === 'product-detail-image'
      ? ({
          'gpt-image-2-image-to-image': '建议优先测试：适合颜色、结构和材质一致性要求高的单图编辑。',
          'nano-banana-2': '适合俯视平铺转换；人物图转静物时需重点复核颜色、领型和面料质感。',
          'nano-banana-pro': '适合高分辨率和质感表现；仍需逐项复核商品结构与综合色彩。',
          'google/nano-banana-edit': '适合标准清晰度的轻量图像编辑，用于低成本对比测试。'
        }[selectedModel.id] || selectedModel.note)
      : selectedModel.note;
    state.kieResolution = selectedModel.resolutions.includes('2K')
      ? (selectedModel.resolutions.includes(state.kieResolution) ? state.kieResolution : '2K')
      : 'default';
    const resolutionSelect = document.getElementById('task-resolution');
    if (resolutionSelect) resolutionSelect.innerHTML = kieResolutionOptions(state.kieModelId, state.kieResolution);
    const strategySelect = document.getElementById('task-four-k-strategy');
    if (strategySelect) strategySelect.disabled = state.kieModelId !== 'nano-banana-pro' || state.kieResolution !== '4K';
    const formatSelect = document.getElementById('task-format');
    if (formatSelect) {
      const isGptImage = state.kieModelId === 'gpt-image-2-image-to-image';
      formatSelect.disabled = isGptImage;
      formatSelect.innerHTML = isGptImage ? '<option selected>PNG</option>' : '<option selected>PNG</option><option>JPG</option>';
    }
    const statusNode = document.querySelector('[data-kie-api-status]');
    if (statusNode && activeCreateMode()?.apiModel) statusNode.outerHTML = renderKieApiStatus(activeCreateMode(), state.kieModelId, state.kieResolution);
  }
  if (event.target.id === 'task-resolution') {
    state.kieResolution = event.target.value;
    const strategySelect = document.getElementById('task-four-k-strategy');
    if (strategySelect) strategySelect.disabled = state.kieModelId !== 'nano-banana-pro' || state.kieResolution !== '4K';
    const statusNode = document.querySelector('[data-kie-api-status]');
    if (statusNode && activeCreateMode()?.apiModel) statusNode.outerHTML = renderKieApiStatus(activeCreateMode(), state.kieModelId, state.kieResolution);
  }
  if (event.target.id === 'task-four-k-strategy') {
    state.fourKStrategy = event.target.value;
    const strategyHelp = document.getElementById('four-k-strategy-help');
    const strategy = FOUR_K_STRATEGIES.find(item => item.id === state.fourKStrategy) || FOUR_K_STRATEGIES[0];
    if (strategyHelp) strategyHelp.textContent = strategy.note;
  }
  if (event.target.name === 'task-target-channel') return updateCreateSummary();
  if (event.target.name === 'task-white-reference') {
    state.tryonWhiteSourceId = event.target.value;
    return updateCreateSummary();
  }
  if (createFields.includes(event.target.id)) return updateCreateSummary(false, ['task-type', 'task-template'].includes(event.target.id));
  const viewFilters = { 'review-type': 'reviewType', 'review-sort': 'reviewSort', 'asset-type': 'assetFilter', 'asset-channel': 'assetChannel', 'asset-delivery': 'assetDelivery', 'asset-sort': 'assetSort', 'template-type': 'templateType', 'analytics-range': 'analyticsRange', 'shooting-age': 'shootingAge' };
  if (viewFilters[event.target.id]) {
    state[viewFilters[event.target.id]] = event.target.value;
    render();
  }
});

document.addEventListener('input', event => {
  if (event.target.matches('[data-repair-compare-slider]')) {
    const comparison = event.target.closest('[data-repair-comparison]');
    const value = Math.max(0, Math.min(100, Number(event.target.value) || 0));
    const after = comparison?.querySelector('[data-repair-compare-after]');
    const divider = comparison?.querySelector('[data-repair-compare-divider]');
    if (after) after.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
    if (divider) divider.style.left = `${value}%`;
    return;
  }
  if (event.target.id === 'task-consistency') return updateCreateSummary();
  if (event.target.matches('[data-product-detail-image-custom-label-index]')) {
    const index = Math.max(0, Number(event.target.dataset.productDetailImageCustomLabelIndex || 0));
    const value = productDetailImageAssetValue('detail');
    if (!value.images[index]) return;
    const lockedTask = activeCreateTask();
    if (lockedTask?.type === '产品细节图' && lockedTask.status === '生成中') {
      event.target.value = productDetailImageLabelsForSources(lockedTask, false)[index] || '';
      showToast('任务生成中，自定义细节名称已经锁定；请等待完成后复制或重试任务', 'lock-keyhole');
      return;
    }
    const detailLabel = String(event.target.value || '').trimStart().slice(0, 40);
    state.productDetailImageDetailImageLabels = productDetailImageLabelsForSources(activeCreateTask(), true);
    state.productDetailImageDetailImageLabels[index] = detailLabel;
    const currentTask = activeCreateTask();
    if (currentTask?.type === '产品细节图') currentTask.productDetailImageDetailImageLabels = [...state.productDetailImageDetailImageLabels];
    const figure = event.target.closest('figure');
    figure?.classList.toggle('is-mapped', Boolean(detailLabel.trim()));
    figure?.classList.toggle('is-unmapped', !detailLabel.trim());
    updateProductDetailImagePlannerStatus(currentTask);
    updateCreateSummary();
    updateCompletePromptPreview();
    refreshIcons();
    return;
  }
  if (event.target.id === 'white-repair-instruction') {
    const task = taskItems.find(item => item.id === event.target.dataset.taskId);
    if (task) task.whiteRepairInstruction = event.target.value;
    return;
  }
  if (event.target.id === 'task-detail-selling-points') { state.detailSellingPoints = event.target.value; return; }
  const productDetailCopyFields = {
    'task-product-detail-selling-points': 'productDetailSellingPoints',
    'task-product-detail-facts': 'productDetailFacts',
    'task-product-detail-size-notes': 'productDetailSizeNotes'
  };
  if (productDetailCopyFields[event.target.id]) {
    const stateKey = productDetailCopyFields[event.target.id];
    state[stateKey] = event.target.value;
    const currentTask = activeCreateTask();
    if (currentTask?.type === '产品详情页') currentTask[stateKey] = event.target.value;
    updateCompletePromptPreview();
    return;
  }
  if (event.target.id === 'task-generation-prompt') {
    if (state.createMode) state.generationPrompts[state.createMode] = event.target.value;
    const count = document.getElementById('generation-prompt-count');
    if (count) count.textContent = String(event.target.value.length);
    updateCompletePromptPreview();
    return;
  }
  const searchStates = { 'task-search': 'taskSearch', 'asset-search': 'assetSearch', 'brand-product-search': 'brandProductSearch', 'shooting-search': 'shootingSearch' };
  if (!searchStates[event.target.id]) return;
  const id = event.target.id;
  state[searchStates[id]] = event.target.value;
  const selectionStart = event.target.selectionStart;
  render();
  const input = document.getElementById(id);
  input?.focus();
  input?.setSelectionRange(selectionStart, selectionStart);
});

document.getElementById('global-search').addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    const term = event.currentTarget.value.trim();
    if (!term) return showToast('请输入搜索内容', 'info');
    state.taskSearch = term;
    state.taskStatus = '全部';
    setView('tasks');
    showToast(`正在任务中心查看“${term}”`, 'search-check');
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && modalRoot.innerHTML) modalRoot.innerHTML = '';
  if (modalRoot.querySelector('[data-result-preview]') && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
    modalRoot.querySelector(`[data-action="${event.key === 'ArrowRight' ? 'preview-result-next' : 'preview-result-previous'}"]`)?.click();
  }
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.task-row')) {
    event.preventDefault();
    openTaskDrawer(event.target.dataset.id);
  }
});

window.addEventListener('storage', event => {
  if (event.key !== 'fly-kid-ai-studio-demo-v2' || !productionStore) return;
  const latest = productionStore.get('brandProducts', defaultBrandProducts);
  productCatalog.splice(0, productCatalog.length, ...latest);
  productCatalog.forEach(product => {
    product.status ||= '已启用';
    product.sourceIds ||= [`source-${product.id}-front`];
  });
  if (['assets', 'create'].includes(state.view)) render();
});

render();
resumeTaskSimulations();
checkKieApiHealth();
