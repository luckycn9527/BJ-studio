const root = document.getElementById('view-root');
const modalRoot = document.getElementById('modal-root');
const toastRegion = document.getElementById('toast-region');
const breadcrumb = document.getElementById('breadcrumb-current');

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
    description: '统一背景、主体占比与渠道尺寸，适合商品主图快速铺货。',
    template: '标准白底图 02',
    workflow: '标准白底图生产',
    ratio: '1:1',
    composition: ['正面居中', '细节特写'],
    result: images.demoWhite,
    outcome: '纯白背景 / 主体完整 / 渠道合规'
  },
  {
    id: 'tryon',
    title: '模特上身图',
    type: '模特上身图',
    icon: 'person-standing',
    description: '选择欧美数字童模与姿势，生成稳定一致的上身展示。',
    template: '欧美童模上身 01',
    workflow: '欧美童模上身',
    ratio: '3:4',
    composition: ['正面站姿', '三分构图'],
    result: images.demoTryon,
    outcome: '欧美童模 / 版型保护 / 全身展示'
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
    title: '详情与营销图',
    type: '详情图模块',
    icon: 'layout-template',
    description: '围绕面料、拉链和帽型生成可直接编排的卖点视觉模块。',
    template: '商品细节特写 03',
    workflow: '详情图模块生产',
    ratio: '3:4',
    composition: ['细节特写', '场景陈列'],
    result: images.demoDetail,
    outcome: '细节放大 / 卖点成组 / 模块复用'
  }
];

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
  { id: 'tpl-01', image: images.blue, title: '标准白底图 02', description: '抠图、纯白背景、居中构图与柔和底部阴影', usage: 286, status: '已启用', type: '白底图' },
  { id: 'tpl-02', image: images.demoScene, title: '雪地场景主图 01', description: '欧美童模冬季雪景、商品主体保护与渠道安全留白', usage: 124, status: '已启用', type: '场景图', prompt: '使用欧美童模（欧美面孔、自然儿童比例）展示商品，置于真实冬季雪地场景；保持商品颜色、版型、拉链、口袋与绗线一致，并为渠道文案预留安全区。', negativePrompt: '不得生成成人模特或非欧美童模；禁止改变商品颜色、版型、Logo、拉链、口袋和绗线；禁止遮挡商品主体。' },
  { id: 'tpl-03', image: images.night, title: '商品细节特写 03', description: '面料、拉链、绗线与帽型局部放大', usage: 98, status: '已启用', type: '详情图' },
  { id: 'tpl-04', image: images.coral, title: '保暖卖点详情 03', description: '模块化卖点区、参数位与商品细节组合', usage: 76, status: '已启用', type: '详情图' },
  { id: 'tpl-05', image: images.lime, title: '全渠道比例适配', description: '1:1、3:4、4:3 与 16:9 智能扩图', usage: 215, status: '草稿', type: '尺寸适配' },
  { id: 'tpl-06', image: images.coral, title: '上新活动主图 02', description: '活动信息位、卖点留白与受控背景替换', usage: 61, status: '草稿', type: '活动图' },
  { id: 'tpl-07', image: images.demoTryon, title: '欧美童模上身 01', description: '欧美数字童模、正面站姿、版型与商品颜色保护', usage: 42, status: '已启用', type: '模特图', prompt: '使用欧美童模（欧美面孔、自然儿童比例）正面自然站立并完整穿着商品；保持商品颜色、版型、帽型、拉链、口袋与绗线完全一致，棚拍光线自然。', negativePrompt: '不得生成成人模特或非欧美童模；禁止改变商品颜色、版型、Logo、拉链、口袋和绗线；禁止夸张姿势和不自然肢体。' }
];

const modelItems = [
  { id: 'ai-kid-001', code: 'KID-M01', name: 'Noah', image: images.modelBoySmall, resultImage: images.tryonLime, ageGroup: '3-6 岁', age: 5, gender: '男', style: '欧美自然', hair: '浅棕短发', poseCount: 6, usage: 42, status: '已启用', favorite: true, version: 'ID v1.3', quality: 97, created: '7 月 20 日', note: '欧美童模，纯白棚拍底图，适合上装正面展示。' },
  { id: 'ai-kid-002', code: 'KID-M02', name: 'Mia', image: images.modelGirlSmall, ageGroup: '3-6 岁', age: 6, gender: '女', style: '欧美自然', hair: '金棕齐肩发', poseCount: 5, usage: 36, status: '已启用', favorite: false, version: 'ID v1.2', quality: 96, created: '7 月 20 日', note: '欧美童模，纯白棚拍底图，适合针织上装与配件展示。' },
  { id: 'ai-kid-003', code: 'KID-M03', name: 'Leo', image: images.modelBoyMiddle, resultImage: images.tryonLime, ageGroup: '7-10 岁', age: 9, gender: '男', style: '欧美运动', hair: '浅棕短发', poseCount: 8, usage: 67, status: '已启用', favorite: true, version: 'ID v1.5', quality: 98, created: '7 月 20 日', note: '欧美童模，纯白棚拍底图，适合下装与机能单品展示。' },
  { id: 'ai-kid-004', code: 'KID-M04', name: 'Sophie', image: images.modelGirlMiddle, ageGroup: '7-10 岁', age: 10, gender: '女', style: '欧美清新', hair: '浅金马尾', poseCount: 7, usage: 53, status: '已启用', favorite: false, version: 'ID v1.4', quality: 97, created: '7 月 20 日', note: '欧美童模，纯白棚拍底图，适合马甲与侧身版型展示。' },
  { id: 'ai-kid-005', code: 'KID-M05', name: 'Finn', image: images.modelBoyOlder, ageGroup: '11-14 岁', age: 13, gender: '男', style: '欧美运动', hair: '深金短发', poseCount: 6, usage: 31, status: '已启用', favorite: false, version: 'ID v1.1', quality: 95, created: '7 月 20 日', note: '欧美大童模特，纯白棚拍底图，适合裤装与层搭展示。' },
  { id: 'ai-kid-006', code: 'KID-M06', name: 'Clara', image: images.modelGirlOlder, ageGroup: '11-14 岁', age: 14, gender: '女', style: '欧美简约', hair: '赤棕中长发', poseCount: 6, usage: 28, status: '草稿', favorite: false, version: 'ID v1.0', quality: 94, created: '7 月 20 日', note: '欧美大童模特，纯白棚拍底图，适合针织与城市简约单品。' }
];

const poseItems = [
  { id: 'pose-front', name: '正面自然站立', image: images.modelBoySmall, ageGroup: '全年龄段', type: '标准展示', usage: 128, status: '已启用' },
  { id: 'pose-pocket', name: '双手轻放裤袋', image: images.modelBoyMiddle, ageGroup: '7-14 岁', type: '机能展示', usage: 86, status: '已启用' },
  { id: 'pose-side', name: '45 度侧身', image: images.modelGirlMiddle, ageGroup: '7-14 岁', type: '版型展示', usage: 74, status: '已启用' },
  { id: 'pose-straight', name: '大童正面站姿', image: images.modelGirlOlder, ageGroup: '11-14 岁', type: '长款展示', usage: 43, status: '已启用' }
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
  运营操作员: { views: ['dashboard', 'tasks', 'create', 'assets', 'shooting', 'templates'], actions: ['open-create', 'choose-create-mode', 'reset-create-mode', 'resume-create-task', 'create-result-product', 'create-result-candidate', 'create-result-select', 'create-result-delivery', 'batch-upload', 'upload-source', 'submit-task', 'submit-page-task', 'save-task-draft', 'bulk-pause', 'bulk-retry', 'pause-task', 'retry-task', 'complete-generation', 'duplicate-task', 'reuse-asset', 'use-brand-product', 'favorite', 'deliver-asset', 'download', 'export-assets', 'use-template', 'shooting-use', 'shooting-favorite', 'select-task-candidate', 'archive-task'] },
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
  'view-task-assets',
  'template-filter',
  'reset-template-filters',
  'shooting-tab',
  'shooting-reset',
  'clear-products',
  'clear-original-images',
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

function renderProductPicker(prefix, compact = false) {
  const products = availableBrandProducts();
  const selectedIds = new Set(state.createProductIds || []);
  const categories = [...productPartOrder.filter(category => products.some(product => product.category === category)), ...new Set(products.map(product => product.category || '未分类').filter(category => !productPartOrder.includes(category)))];
  if (!products.length) return `<div class="template-asset-note"><i data-lucide="package-x"></i><span>品牌资产库暂无可用单品，可继续创建不关联单品的任务。</span></div>`;
  return `<details class="product-picker-dropdown ${compact ? 'is-compact' : ''}" data-product-picker="${prefix}">
    <summary class="product-picker-trigger"><span><strong data-product-selected-label>${selectedIds.size ? `已选 ${selectedIds.size} 件单品` : '从单品库选择'}</strong><small>按部位筛选，可多选</small></span><i data-lucide="chevron-down"></i></summary>
    <div class="product-picker-menu"><div class="product-picker-summary"><span>已选 <strong data-product-selected-count>${selectedIds.size}</strong> 件</span><button type="button" data-action="clear-products" data-prefix="${prefix}" ${selectedIds.size ? '' : 'disabled'}>清空</button></div>
    <div class="product-picker-groups">${categories.map(category => {
      const items = products.filter(product => (product.category || '未分类') === category);
      return `<section class="product-picker-group"><header><span>${escapeHtml(category.replace('儿童', ''))}</span><small>${items.length} 件</small></header><div class="product-picker-options">${items.map(product => `<label class="product-choice"><input type="checkbox" name="${prefix}-products" value="${escapeHtml(product.id)}" ${selectedIds.has(product.id) ? 'checked' : ''} /><span class="product-choice-card"><span class="product-choice-image"><img src="${escapeHtml(product.image || images.productTop)}" alt="${escapeHtml(product.name)} 白底商品图" /></span><span class="product-choice-copy"><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(product.sku)}</small><em>${escapeHtml(product.color || '未设置颜色')}</em></span><span class="product-choice-check"><i data-lucide="check"></i></span></span></label>`).join('')}</div></section>`;
    }).join('')}</div>
    <small class="field-help">不选择时将创建无单品任务。</small></div>
  </details>`;
}

function replaceWithStored(namespace, target) {
  if (!productionStore) return;
  const stored = productionStore.get(namespace, target);
  target.splice(0, target.length, ...stored);
}

replaceWithStored('tasks', taskItems);
replaceWithStored('reviews', reviewItems);
replaceWithStored('assets', assetItems);
replaceWithStored('productionTemplates', templateItems);
replaceWithStored('digitalModels', modelItems);
replaceWithStored('poseAssets', poseItems);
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
  task.originalImageCount ||= task.originalImages.length;
  task.ratio ||= task.type === '详情图' ? '3:4' : '1:1';
  task.dimensions ||= task.ratio === '3:4' ? '1500 × 2000 px' : '2000 × 2000 px';
  task.candidateCount ||= Number(task.outputs?.split('/')[1]?.trim()) || 6;
  task.candidatesPerProduct = Math.max(3, Number(task.candidatesPerProduct || Math.ceil(task.candidateCount / Math.max(1, task.productIds.length))));
  task.candidateCount = Math.max(task.candidateCount, task.candidatesPerProduct * Math.max(1, task.productIds.length));
  task.generatedOutputsByProduct ||= (task.productIds || []).map(productId => {
    const product = productCatalog.find(item => item.id === productId);
    const image = product?.image || task.outputImage || task.image || images.lime;
    return { productId, sku: product?.sku || task.sku, candidateCount: Math.max(3, task.candidatesPerProduct), images: Array.from({ length: Math.max(3, task.candidatesPerProduct) }, () => image) };
  });
  task.workflow ||= task.type === '白底图' ? '标准白底图生产' : task.type === '详情图' ? '详情图模块生产' : '全渠道主图变体';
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
  productionStore.set('tasks', taskItems);
  productionStore.set('reviews', reviewItems);
  productionStore.set('assets', assetItems);
  productionStore.set('productionTemplates', templateItems);
  productionStore.set('digitalModels', modelItems);
  productionStore.set('poseAssets', poseItems);
  productionStore.set('sceneAssets', sceneItems);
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
  const fallback = ['标准白底图生产', '欧美童模上身', '全渠道主图变体', '详情图模块生产', '冬季场景主图'];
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
  return ({ '标准白底图': '白底图', '模特上身图': '模特图', '主图变体': '主图', '详情图模块': '详情图', '活动场景图': '场景图' })[rawType] || rawType || '白底图';
}

function templatesForImageType(rawType) {
  const type = normalizedImageType(rawType);
  return configuredTemplateItems().filter(template => template.type === type);
}

function templateAssetPolicy(name) {
  const fallback = {
    '标准白底图 02': { modelIds: [], poseIds: [], sceneIds: [] },
    '欧美童模上身 01': { modelIds: ['ai-kid-001', 'ai-kid-002', 'ai-kid-003', 'ai-kid-004', 'ai-kid-005', 'ai-kid-006'], poseIds: ['pose-front', 'pose-pocket', 'pose-side', 'pose-straight'], sceneIds: [] },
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
    policy[key] = requiredBindings.includes(key) && !governedIds.length ? defaultPolicy[key] : governedIds;
    return policy;
  }, {});
}

function templateAssetItems(kind, templateName) {
  const key = { model: 'modelIds', pose: 'poseIds', scene: 'sceneIds' }[kind];
  const meta = shootingPickerMeta[kind];
  const allowedIds = templateAssetPolicy(templateName)[key] || [];
  return meta.items.filter(item => item.status === '已启用' && allowedIds.includes(item.id));
}

function selectableShootingAssets(items, selectedId, detail) {
  return items.filter(item => item.status === '已启用').map(item => `<option value="${item.id}" ${item.id === selectedId ? 'selected' : ''}>${item.name}${item.code ? ` · ${item.code}` : ''}${detail ? ` · ${detail(item)}` : ''}</option>`).join('');
}

function selectedShootingAsset(items, id) {
  return items.find(item => item.id === id) || items.find(item => item.status === '已启用') || items[0];
}

const shootingPickerMeta = {
  model: { title: '选择欧美童模', action: '更换模特', empty: '当前模板没有绑定可用的欧美童模，请在“治理后台 → 模板治理”中补充。', items: modelItems, stateKey: 'createDigitalModelId', detail: item => `${item.ageGroup} · ${item.gender} · ${item.style}` },
  pose: { title: '选择姿势资产', action: '更换姿势', empty: '当前模板没有绑定可用的姿势，请在“治理后台 → 模板治理”中补充。', items: poseItems, stateKey: 'createPoseId', detail: item => `${item.ageGroup} · ${item.type}` },
  scene: { title: '选择场景资产', action: '更换场景', empty: '当前模板没有绑定可用的场景，请在“治理后台 → 模板治理”中补充。', items: sceneItems, stateKey: 'createSceneId', detail: item => `${item.type} · ${item.ratio}` }
};

function renderShootingAssetPicker(fieldId, kind, selectedId, items = shootingPickerMeta[kind].items.filter(item => item.status === '已启用'), templateName = '') {
  const meta = shootingPickerMeta[kind];
  const item = selectedShootingAsset(items, selectedId);
  return `<span class="shooting-selector-shell" data-shooting-field="${fieldId}"><input id="${fieldId}" type="hidden" value="${item?.id || ''}" /><button type="button" class="shooting-selector" data-action="open-shooting-picker" data-kind="${kind}" data-field="${fieldId}" data-template="${escapeHtml(templateName)}" aria-haspopup="dialog" title="${meta.action}"><span class="shooting-selector-image"><img src="${item?.image || images.lime}" alt="${item?.name || meta.title}" /></span><span class="shooting-selector-copy"><strong>${item?.name || '未选择'}</strong><small>${item ? meta.detail(item) : '请选择资产'}</small></span><span class="shooting-selector-action">${meta.action}<i data-lucide="chevron-right"></i></span></button></span>`;
}

function renderTemplateAssetFields(templateName) {
  const fields = [
    ['model', 'task-digital-model', '欧美童模', 'createDigitalModelId'],
    ['pose', 'task-pose', '姿势资产', 'createPoseId'],
    ['scene', 'task-scene-asset', '场景资产', 'createSceneId']
  ].map(([kind, fieldId, label, stateKey]) => {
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
    ? `<div class="shooting-picker-grid">${items.map(item => `<button type="button" class="shooting-picker-option ${item.id === selectedId ? 'is-selected' : ''}" data-action="choose-shooting-asset" data-kind="${kind}" data-field="${fieldId}" data-template="${escapeHtml(templateName)}" data-id="${item.id}"><img src="${item.image}" alt="${item.name}" /><span><strong>${item.name}${item.code ? ` · ${item.code}` : ''}</strong><small>${meta.detail(item)}</small></span>${item.id === selectedId ? '<i data-lucide="circle-check"></i>' : ''}</button>`).join('')}</div>`
    : `<div class="shooting-picker-empty"><i data-lucide="circle-alert"></i><strong>暂无可选资产</strong><p>${meta.empty}</p></div>`;
  modalRoot.insertAdjacentHTML('beforeend', `<div class="modal-backdrop shooting-picker-backdrop" data-action="close-modal" data-shooting-picker><section class="modal shooting-picker-modal" role="dialog" aria-modal="true" aria-labelledby="shooting-picker-title" data-modal-content><div class="modal-head"><div><h2 id="shooting-picker-title">${meta.title}</h2><p>${items.length ? `当前模板已开放 ${items.length} 个选项，点击后立即回填` : '当前模板尚未配置此类资产'}</p></div><button type="button" class="modal-close" title="关闭" data-action="close-modal"><i data-lucide="x"></i></button></div><div class="modal-body">${content}</div></section></div>`);
  refreshIcons();
  requestAnimationFrame(() => document.querySelector('.shooting-picker-option.is-selected, .shooting-picker-option, .shooting-picker-modal .modal-close')?.focus());
}

const requestedParams = new URLSearchParams(window.location.search);
const requestedView = requestedParams.get('view');
const requestedCreateMode = requestedParams.get('mode');
const requestedCreateTask = requestedParams.get('task');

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
  createDigitalModelId: modelItems.find(item => item.status === '已启用')?.id || modelItems[0]?.id || '',
  createPoseId: poseItems[0]?.id || '',
  createSceneId: sceneItems[0]?.id || '',
  createProductId: '',
  createProductIds: [],
  createMode: requestedView === 'create' && createModes.some(mode => mode.id === requestedCreateMode) ? requestedCreateMode : '',
  activeCreateTaskId: requestedView === 'create' && taskItems.some(task => task.id === requestedCreateTask) ? requestedCreateTask : '',
  createResultProductId: '',
  createResultCandidateIndex: 0
};

if (state.activeCreateTaskId && !state.createMode) {
  state.createMode = createModeForTask(activeCreateTask())?.id || '';
}

if (requestedView === 'admin' && !isSuperAdmin()) {
  const safeUrl = new URL(window.location.href);
  safeUrl.searchParams.delete('view');
  window.history.replaceState({}, '', safeUrl);
}

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons({ attrs: { 'stroke-width': 1.8 } });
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
  const originalVisuals = (task.originalImages || []).slice(0, 2).map((image, index) => `<figure><img src="${image}" alt="上传原图 ${index + 1}" /><figcaption>${escapeHtml(task.originalImageNames?.[index] || `上传原图 ${index + 1}`)}</figcaption></figure>`).join('');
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
        <section class="drawer-section"><div class="drawer-section-title"><h3>任务字段快照</h3><span>已锁定</span></div><dl class="task-detail-grid"><div><dt>上传原图</dt><dd>${task.originalImageCount ? `${task.originalImageCount} 张 · ${(task.originalImageNames || []).join('、')}` : '未上传'}</dd></div><div><dt>关联单品</dt><dd>${taskProducts.length ? `${taskProducts.length} 件 · ${[...new Set(taskProducts.map(product => product.category.replace('儿童', '')))].join('、')}` : '未关联'}</dd></div><div><dt>SKU</dt><dd>${(task.skus || [task.sku]).join('、')}</dd></div><div><dt>图片类型</dt><dd>${task.type}</dd></div><div><dt>生产模板</dt><dd>${task.template}</dd></div><div><dt>投放渠道</dt><dd>${taskChannels(task).join('、')}</dd></div><div><dt>画布规格</dt><dd>${task.ratio} · ${task.dimensions}</dd></div><div><dt>生成模型</dt><dd>${task.model}</dd></div><div><dt>自动工作流</dt><dd>${task.workflow}</dd></div><div><dt>交付策略</dt><dd>生成后创建渠道交付包</dd></div><div><dt>归档策略</dt><dd>${task.archiveRule}</dd></div></dl></section>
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

function createModeAssetStatus(mode, templateName) {
  const requirements = {
    tryon: [
      { kind: 'model', stateKey: 'createDigitalModelId' },
      { kind: 'pose', stateKey: 'createPoseId' }
    ],
    scene: [
      { kind: 'model', stateKey: 'createDigitalModelId' },
      { kind: 'pose', stateKey: 'createPoseId' },
      { kind: 'scene', stateKey: 'createSceneId' }
    ]
  }[mode?.id] || [];
  const selections = requirements.map(requirement => {
    const options = templateAssetItems(requirement.kind, templateName);
    const selected = selectedShootingAsset(options, state[requirement.stateKey]);
    const isWesternModel = requirement.kind !== 'model' || selected?.style?.includes('欧美');
    return { ...requirement, options, selected, ready: Boolean(options.length && selected && isWesternModel) };
  });
  return {
    required: requirements.length > 0,
    ready: selections.every(item => item.ready),
    label: mode?.id === 'tryon' ? '欧美童模与姿势' : mode?.id === 'scene' ? '欧美童模、姿势与场景' : '品牌规则',
    summary: selections.map(item => item.selected?.name).filter(Boolean).join(' / ') || '缺少绑定资产'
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
  const modeByType = { '白底图': 'white', '模特图': 'tryon', '场景图': 'scene', '主图': 'scene', '详情图': 'detail' };
  return createModes.find(mode => mode.id === modeByType[task?.type]) || createModes.find(mode => mode.id === state.createMode) || null;
}

function activeCreateTask() {
  return taskItems.find(task => task.id === state.activeCreateTaskId) || null;
}

function createResultGroups(task) {
  if (!task) return [];
  const groups = Array.isArray(task.generatedOutputsByProduct) ? task.generatedOutputsByProduct : [];
  if (groups.length) return groups;
  return [{ productId: task.productId || 'uploaded-source', sku: task.sku, candidateCount: Math.max(3, task.candidatesPerProduct || 3), images: Array.from({ length: Math.max(3, task.candidatesPerProduct || 3) }, () => task.outputImage || task.image) }];
}

function createResultSourceImage(task, productId) {
  const product = productCatalog.find(item => item.id === productId);
  return task?.originalImages?.[0] || product?.image || task?.image || images.demoSource;
}

function renderCreateResultWorkspace(task, mode) {
  if (!task) {
    return `<section id="create-result-workspace" class="create-result-workspace is-empty" aria-live="polite">
      <header class="create-result-head"><div><span class="create-result-kicker">生成结果</span><h2>配置一次，结果就在这里出现</h2><p>完成商品、模板和必选拍摄资产后开始生成，不会跳转到任务列表。</p></div>${status('等待配置')}</header>
      <div class="create-result-empty-visual">
        <figure><img src="${mode.result}" alt="${escapeHtml(mode.title)}效果示例" /><figcaption>生成完成后，可在这里直接比较原图和3张候选图</figcaption></figure>
      </div>
      <ol class="create-result-guide" aria-label="生成流程">
        <li><span>1</span><div><strong>完成配置</strong><small>选择商品和必要资产</small></div></li>
        <li><span>2</span><div><strong>原位生成</strong><small>查看实时进度和状态</small></div></li>
        <li><span>3</span><div><strong>选择成品</strong><small>直接进入渠道交付</small></div></li>
      </ol>
    </section>`;
  }

  if (task.status === '生成中') {
    const completed = Math.max(0, Number(String(task.outputs || '0').split('/')[0].trim()) || 0);
    const total = Math.max(3, Number(task.candidateCount || 3));
    return `<section id="create-result-workspace" class="create-result-workspace is-generating" aria-live="polite">
      <header class="create-result-head"><div><span class="create-result-kicker">${escapeHtml(task.batch)}</span><h2>${task.paused ? '任务已暂停' : '正在生成候选图'}</h2><p>${task.paused ? '继续任务后，将从当前阶段恢复生成。' : `正在处理 ${Math.max(1, task.productIds?.length || 1)} 件单品，结果会自动出现在当前页面。`}</p></div>${taskBadge(task)}</header>
      <div class="create-live-progress"><div><span style="width:${Math.max(8, Math.min(100, task.progress))}%"></span></div><p><strong>${task.progress}%</strong><span>已返回 ${completed} / ${total} 张候选</span></p></div>
      <div class="create-result-skeletons">${Array.from({ length: 3 }, (_, index) => `<div class="create-result-skeleton ${index < completed ? 'is-ready' : ''}"><span></span><small>${index < completed ? `候选 ${index + 1} 已返回` : `候选 ${index + 1} 生成中`}</small></div>`).join('')}</div>
      <div class="create-generation-note"><i data-lucide="sparkles"></i><span><strong>${task.events?.find(event => event.state === 'is-current')?.title || 'AI 正在生成候选图'}</strong><small>可以留在当前页面，任务完成后会自动刷新结果。</small></span></div>
    </section>`;
  }

  if (task.status === '异常') {
    return `<section id="create-result-workspace" class="create-result-workspace is-error" aria-live="polite">
      <header class="create-result-head"><div><span class="create-result-kicker">${escapeHtml(task.batch)}</span><h2>本次生成未完成</h2><p>${escapeHtml(task.error || '生成服务返回异常，请检查配置后重试。')}</p></div>${taskBadge(task)}</header>
      <div class="create-result-error"><i data-lucide="triangle-alert"></i><div><strong>候选图暂未生成</strong><p>源图和任务配置已保留，可在任务详情中查看原因并重新生成。</p></div></div>
      <div class="create-result-actions"><button class="btn" data-action="open-task" data-id="${task.id}"><i data-lucide="list-tree"></i>查看任务详情</button><button class="btn btn-primary" data-action="retry-task" data-id="${task.id}"><i data-lucide="rotate-ccw"></i>重新生成</button></div>
    </section>`;
  }

  const groups = createResultGroups(task);
  const activeGroup = groups.find(group => group.productId === state.createResultProductId) || groups[0];
  const candidates = activeGroup?.images?.length ? activeGroup.images : [task.outputImage || task.image];
  const candidateIndex = Math.min(state.createResultCandidateIndex, candidates.length - 1);
  const candidateImage = candidates[candidateIndex] || task.outputImage || task.image;
  const product = productCatalog.find(item => item.id === activeGroup?.productId);
  const selectedIndex = task.selectedCandidates?.[activeGroup?.productId || 'uploaded-source'];
  const hasSelected = Number.isInteger(selectedIndex);
  return `<section id="create-result-workspace" class="create-result-workspace is-complete" aria-live="polite">
    <header class="create-result-head"><div><span class="create-result-kicker">${escapeHtml(task.batch)}</span><h2>候选图已生成</h2><p>比较原图和候选效果，选择满意图片后进入渠道交付。</p></div>${taskBadge(task)}</header>
    ${groups.length > 1 ? `<div class="create-result-products" role="tablist" aria-label="按单品查看候选结果">${groups.map((group, index) => {
      const item = productCatalog.find(productItem => productItem.id === group.productId);
      return `<button class="${group === activeGroup ? 'is-active' : ''}" data-action="create-result-product" data-product-id="${group.productId}"><img src="${item?.image || group.images?.[0] || task.image}" alt="${escapeHtml(item?.name || group.sku || `单品 ${index + 1}`)}" /><span><strong>${escapeHtml(item?.name || `单品 ${index + 1}`)}</strong><small>${escapeHtml(group.sku || '')}</small></span></button>`;
    }).join('')}</div>` : ''}
    <div class="create-result-compare">
      <figure class="is-source"><div><img src="${createResultSourceImage(task, activeGroup?.productId)}" alt="商品原图" /></div><figcaption><span>商品原图</span><small>${escapeHtml(product?.sku || activeGroup?.sku || task.sku)}</small></figcaption></figure>
      <figure class="is-result"><div><img src="${candidateImage}" alt="AI 生成候选 ${candidateIndex + 1}" /></div><figcaption><span>候选 ${candidateIndex + 1}</span><small>一致性 ${Math.max(82, Number(task.consistency || 95) - candidateIndex)}%</small></figcaption></figure>
    </div>
    <div class="create-candidate-strip" role="list" aria-label="候选图片">${candidates.map((candidate, index) => `<button class="${index === candidateIndex ? 'is-active' : ''} ${selectedIndex === index ? 'is-selected' : ''}" data-action="create-result-candidate" data-product-id="${activeGroup?.productId || 'uploaded-source'}" data-index="${index}" role="listitem"><img src="${candidate}" alt="候选 ${index + 1}" /><span><strong>候选 ${index + 1}</strong><small>${selectedIndex === index ? '已选为成品' : `一致性 ${Math.max(82, Number(task.consistency || 95) - index)}%`}</small></span>${selectedIndex === index ? '<i data-lucide="circle-check"></i>' : ''}</button>`).join('')}</div>
    <footer class="create-result-footer"><div><strong>${hasSelected ? `已选择候选 ${selectedIndex + 1}` : '请选择一张候选图'}</strong><span>${hasSelected ? '渠道交付包已同步为当前候选' : '选中后仍可切换，不会覆盖原始候选'}</span></div><div class="create-result-actions"><button class="btn" data-action="open-task" data-id="${task.id}"><i data-lucide="list-tree"></i>任务详情</button><button class="btn ${hasSelected && selectedIndex === candidateIndex ? '' : 'btn-primary'}" data-action="create-result-select" data-task-id="${task.id}" data-product-id="${activeGroup?.productId || 'uploaded-source'}" data-index="${candidateIndex}"><i data-lucide="${hasSelected && selectedIndex === candidateIndex ? 'circle-check' : 'check'}"></i>${hasSelected && selectedIndex === candidateIndex ? '当前已选' : '选为成品'}</button>${hasSelected ? `<button class="btn btn-primary" data-action="create-result-delivery" data-task-id="${task.id}"><i data-lucide="send"></i>查看交付包</button>` : ''}</div></footer>
  </section>`;
}

function refreshCreateResultWorkspace(task = activeCreateTask()) {
  if (state.view !== 'create') return;
  const workspace = document.getElementById('create-result-workspace');
  const mode = activeCreateMode();
  if (!workspace || !mode) return;
  workspace.outerHTML = renderCreateResultWorkspace(task, mode);
  refreshIcons();
  applyRolePermissions();
}

function renderCreate() {
  const mode = activeCreateMode();
  if (!mode) return renderCreateModeHub();

  const selectableProducts = availableBrandProducts();
  const selectedProducts = selectableProducts.filter(product => state.createProductIds.includes(product.id));
  const selectedProduct = selectedProducts[0] || null;
  state.createProductId = selectedProduct?.id || '';
  const channels = configuredChannels();
  const workflows = configuredWorkflows();
  const compatibleTemplates = templatesForImageType(mode.type);
  const selectedTemplate = compatibleTemplates.find(template => template.title === mode.template) || compatibleTemplates[0];
  const assetTemplateName = selectedTemplate?.title || mode.template;
  const modeAssets = createModeAssetStatus(mode, assetTemplateName);
  const currentTask = activeCreateTask();
  const ratioDefaults = { '1:1': '2000 × 2000 px', '3:4': '1500 × 2000 px', '4:3': '2000 × 1500 px', '16:9': '1920 × 1080 px' };
  const taskName = selectedProducts.length > 1
    ? `${selectedProducts.length} 件单品 · ${mode.title}`
    : selectedProduct ? `${selectedProduct.name} · ${selectedProduct.color}${mode.title}` : `${mode.title}任务`;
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
            ${modeAssets.required ? `<section class="primary-asset-section full" aria-labelledby="primary-asset-title">
              <div class="primary-asset-head"><span class="primary-asset-icon"><i data-lucide="${mode.id === 'scene' ? 'images' : 'person-standing'}"></i></span><div><h3 id="primary-asset-title">${modeAssets.label}</h3><p>${mode.id === 'scene' ? '点击下方卡片，选择本次生成使用的欧美童模、展示姿势和拍摄场景。' : '点击下方卡片，选择本次上身效果使用的欧美童模和展示姿势。'}</p></div></div>
              <div id="template-bound-assets" class="template-bound-assets">${renderTemplateAssetFields(assetTemplateName)}</div>
            </section>` : ''}
            <div class="form-field full"><label>单品库 <small>可多选</small></label>${renderProductPicker('task')}</div>
            <div class="form-field full"><label for="task-original-images">原图 <small>可选</small></label>${renderOriginalUpload('task')}</div>
            <div class="form-field full"><label for="task-name">任务名称</label><input id="task-name" value="${escapeHtml(taskName)}" /></div>

            <div class="form-field"><label>生成类型</label><div class="create-type-readonly"><i data-lucide="${mode.icon}"></i><span><strong>${mode.title}</strong><small>独立功能 · 参数已收敛</small></span></div></div>
            <div class="form-field"><label for="task-template">生产模板</label><select id="task-template">${compatibleTemplates.length ? compatibleTemplates.map(template => `<option ${template.title === selectedTemplate?.title ? 'selected' : ''}>${template.title}</option>`).join('') : '<option value="">后台未配置此图片类型的已启用模板</option>'}</select><small class="field-help">仅显示与${mode.title}匹配的已启用模板。</small></div>

            <details class="advanced-settings full">
              <summary><span><strong>高级设置</strong><small>渠道、尺寸与一致性要求</small></span><i data-lucide="chevron-down"></i></summary>
              <div class="advanced-settings-grid form-grid">
                <div class="form-field full"><label>投放渠道</label>${renderChannelSelector(channels)}<small class="field-help">生成完成后按渠道规格派生交付包。</small></div>
                <div class="form-field"><label for="task-ratio">画布比例</label><select id="task-ratio">${['1:1', '3:4', '4:3', '16:9'].map(ratio => `<option ${ratio === mode.ratio ? 'selected' : ''}>${ratio}</option>`).join('')}</select></div>
                <div class="form-field"><label for="task-dimensions">像素尺寸</label><select id="task-dimensions">${Object.entries(ratioDefaults).map(([ratio, dimensions]) => `<option ${ratio === mode.ratio ? 'selected' : ''}>${dimensions}</option>`).join('')}</select></div>
                <div class="form-field"><label for="task-format">文件格式</label><select id="task-format"><option>JPG</option><option>PNG</option><option>WEBP</option></select></div>
                <div class="form-field"><label for="task-priority">优先级</label><select id="task-priority"><option>普通</option><option>高优先级</option><option>活动加急</option></select></div>
                <div class="form-field"><label for="task-composition">构图</label><select id="task-composition">${mode.composition.map(item => `<option>${item}</option>`).join('')}</select></div>
                ${modeAssets.required ? '' : `<div id="template-bound-assets" class="template-bound-assets full">${renderTemplateAssetFields(selectedTemplate?.title)}</div>`}
                <div class="form-field"><label for="task-subject-scale">主体占比</label><select id="task-subject-scale"><option>78%</option><option>72%</option><option>84%</option></select></div>
                <div class="form-field"><label for="task-safety-zone">文案安全区</label><select id="task-safety-zone"><option>顶部 16%</option><option>左侧 24%</option><option>右侧 24%</option><option>不预留</option></select></div>
                <div class="form-field"><label for="task-model">生成模型</label><select id="task-model"><option>Doubao Seedream 5.0 Lite</option></select></div>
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
  if (productsChanged) {
    const sourceField = document.getElementById('task-source-field');
    if (sourceField) sourceField.innerHTML = `<label>商品源图 <small>可选</small></label>${renderSourcePicker()}`;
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
  const candidatesPerProduct = 3;
  const productMultiplier = Math.max(1, products.length);
  const candidates = candidatesPerProduct * productMultiplier;
  const ratio = document.getElementById('task-ratio')?.value || '1:1';
  const ratioDefaults = { '1:1': '2000 × 2000 px', '3:4': '1500 × 2000 px', '4:3': '2000 × 1500 px', '16:9': '1920 × 1080 px' };
  if (document.activeElement?.id === 'task-ratio') setValue('task-dimensions', ratioDefaults[ratio] || '2000 × 2000 px');
  const dimensions = document.getElementById('task-dimensions')?.value || ratioDefaults[ratio] || '2000 × 2000 px';
  const configuredTemplate = document.getElementById('task-template')?.value || '';
  const template = configuredTemplate || mode?.template || '标准模板';
  if (templateChanged) refreshTemplateBoundFields();
  const modeAssets = createModeAssetStatus(mode, template);
  const targetChannels = selectedTargetChannels('task', configuredChannels());
  const workflow = document.getElementById('task-workflow')?.value || mode?.workflow || '全渠道主图变体';
  const consistency = document.getElementById('task-consistency')?.value || 95;
  const hasProductSource = products.length > 0 || Boolean(state.originalImages?.length);
  const hasTemplate = compatibleTemplates.length > 0 && Boolean(configuredTemplate);
  const hasChannels = targetChannels.length > 0;
  const readyChecks = [hasProductSource, hasTemplate, hasChannels, modeAssets.ready];
  const isReady = readyChecks.every(Boolean);
  const updateCheck = (id, ready, readyLabel, pendingLabel) => {
    const row = document.getElementById(id);
    if (!row) return;
    row.classList.toggle('is-ready', ready);
    row.classList.toggle('is-attention', !ready);
    const icon = row.querySelector('i');
    const value = row.querySelector('strong');
    if (icon) icon.setAttribute('data-lucide', ready ? 'circle-check' : 'circle-alert');
    if (value) value.textContent = ready ? readyLabel : pendingLabel;
  };
  setText('estimate-original', state.originalImages?.length ? `${state.originalImages.length} 张` : '未上传');
  setText('estimate-product', products.length ? `${products.length} 件 · ${[...new Set(products.map(item => item.category.replace('儿童', '')))].join(' / ')}` : '未指定');
  setText('estimate-spec', `${ratio} · ${dimensions.replace(' px', '')}`);
  setText('estimate-time', `约 ${Math.max(3, Math.ceil(candidates * .8))} 分钟`);
  setText('estimate-output', `${candidates} 张候选 · ${Math.max(1, targetChannels.length)} 个交付包`);
  setText('estimate-assets', modeAssets.summary);
  setText('estimate-cost', `${candidates * 4} 点`);
  setText('snapshot-product', products.length ? products.map(item => `${item.name} · ${item.sku}`).join('、') : '未关联单品');
  setText('snapshot-route', `${template} · ${targetChannels.length} 个渠道`);
  setText('snapshot-policy', `${workflow} · 生成渠道交付包 · 交付确认后归档`);
  setText('consistency-value', `${consistency}%`);
  updateCheck('preflight-source', hasProductSource, products.length ? '已关联' : '已上传', '待补充');
  updateCheck('preflight-template', hasTemplate, '已匹配', '无可用模板');
  updateCheck('preflight-channel', hasChannels, '可交付', '请选择渠道');
  updateCheck('preflight-brand', modeAssets.ready, modeAssets.required ? `已绑定 · ${consistency}%` : `一致性 ${consistency}%`, modeAssets.required ? '缺少资产' : '待加载');
  setText('preflight-status', isReady ? '可创建' : '需补充');
  setText('preflight-note', isReady ? '提交后将自动生成候选图，并进入机审和人工选图环节。' : '补齐标记项后再提交，可降低生成返工与渠道退回风险。');
  const submitLabel = document.getElementById('create-submit-label');
  if (submitLabel) submitLabel.textContent = isReady ? `开始生成 ${candidates} 张候选` : '请先完成必填项';
  const submitButton = document.querySelector('[data-action="submit-page-task"]');
  if (submitButton) submitButton.disabled = !isReady;
  if (window.lucide) window.lucide.createIcons();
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
  const inputId = `${prefix}-original-images`;
  return `<div class="original-upload" data-original-upload-field="${prefix}">
    <input id="${inputId}" class="original-upload-input" type="file" accept="image/jpeg,image/png,image/webp" multiple data-original-upload="${prefix}" />
    <label class="original-upload-label ${images.length ? 'has-images' : ''}" for="${inputId}">
      ${images.length ? `<span class="original-preview-grid">${images.slice(0, 4).map((image, index) => `<img src="${image}" alt="上传原图 ${index + 1}" />`).join('')}${images.length > 4 ? `<em>+${images.length - 4}</em>` : ''}</span><span class="original-upload-copy"><strong>已上传 ${images.length} 张原图</strong><small>${escapeHtml(names.join('、'))}</small></span><i data-lucide="circle-check"></i>` : `<span class="original-upload-icon"><i data-lucide="image-up"></i></span><span class="original-upload-copy"><strong>上传原图</strong><small>JPG、PNG、WEBP，单张不超过 8 MB</small></span><i data-lucide="chevron-right"></i>`}
    </label>
    ${images.length ? `<button type="button" class="original-upload-clear" data-action="clear-original-images" data-prefix="${prefix}">清空</button>` : ''}
  </div>`;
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
  const fields = [['图片类型', snapshot.type || asset.type], ['模板', snapshot.template || asset.template], ['本次渠道包', asset.channel], ['任务渠道', (snapshot.targetChannels || [snapshot.channel || asset.channel]).join('、')], ['商品源图', (snapshot.sourceIds || asset.sourceIds || []).join(', ') || '未记录'], ['数字模特', snapshot.digitalModelName || '未使用'], ['姿势资产', snapshot.poseName || '未使用'], ['场景资产', snapshot.sceneAssetName || snapshot.scene || '未使用'], ['画布规格', `${snapshot.ratio || asset.ratio} · ${snapshot.dimensions || asset.dimensions}`], ['构图', snapshot.composition || '正面居中'], ['工作流', snapshot.workflow || '全渠道主图变体'], ['交付策略', snapshot.reviewPolicy || '生成完成后直接进入交付确认'], ['风险等级', snapshot.riskLevel || '低风险']];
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
  const name = document.getElementById(`${prefix}-name`)?.value.trim();
  if (!name) {
    showToast('请先填写任务名称', 'info');
    return null;
  }
  const productIds = selectedProductIdsFromForm(prefix);
  const products = productIds.map(id => productCatalog.find(item => item.id === id)).filter(Boolean);
  const product = products[0] || null;
  const missingProductImages = products.filter(item => !item.image);
  if (missingProductImages.length) {
    showToast(`${missingProductImages.length} 个单品缺少真实源图，请先在单品库补图`, 'image-off');
    return null;
  }
  const originalImages = Array.isArray(state.originalImages) ? [...state.originalImages] : [];
  const originalImageNames = Array.isArray(state.originalImageNames) ? [...state.originalImageNames] : [];
  if (!products.length && !originalImages.length) {
    showToast('请关联至少一个单品，或上传一张原图后再开始生成', 'image-off');
    return null;
  }
  const uploadedSourceIds = originalImages.map((_, index) => `upload-${Date.now()}-${index + 1}`);
  const sourceIds = [...products.flatMap(productSourceIds), ...uploadedSourceIds];
  const rawType = document.getElementById(`${prefix}-type`)?.value || '标准白底图';
  const templateName = document.getElementById(`${prefix}-template`)?.value || '';
  if (!templateName) {
    showToast('当前图片类型没有后台启用的生产模板', 'shield-alert');
    return null;
  }
  const type = normalizedImageType(rawType);
  if (!templatesForImageType(rawType).some(template => template.title === templateName)) {
    showToast(`模板“${templateName}”未绑定到${type}，请重新选择后台已配置的模板`, 'shield-alert');
    return null;
  }
  const modelOptions = templateAssetItems('model', templateName);
  const poseOptions = templateAssetItems('pose', templateName);
  const sceneOptions = templateAssetItems('scene', templateName);
  const digitalModel = modelOptions.length ? selectedShootingAsset(modelOptions, document.getElementById(`${prefix}-digital-model`)?.value || state.createDigitalModelId) : null;
  const pose = poseOptions.length ? selectedShootingAsset(poseOptions, document.getElementById(`${prefix}-pose`)?.value || state.createPoseId) : null;
  const sceneAsset = sceneOptions.length ? selectedShootingAsset(sceneOptions, document.getElementById(`${prefix}-scene-asset`)?.value || state.createSceneId) : null;
  const requiredAssets = {
    '欧美童模上身 01': [['欧美童模', digitalModel], ['姿势资产', pose]],
    '雪地场景主图 01': [['欧美童模', digitalModel], ['姿势资产', pose], ['场景资产', sceneAsset]]
  }[templateName] || [];
  const missingAssets = requiredAssets.filter(([, asset]) => !asset).map(([label]) => label);
  if (missingAssets.length) {
    showToast(`当前模板缺少已启用的${missingAssets.join('、')}，请先完成资产绑定`, 'shield-alert');
    return null;
  }
  if (requiredAssets.length && !digitalModel?.style?.includes('欧美')) {
    showToast('当前模板只允许使用欧美童模，请重新选择数字模特', 'shield-alert');
    return null;
  }
  const candidatesPerProduct = 3;
  const candidateCount = candidatesPerProduct * Math.max(1, products.length);
  const ratio = document.getElementById(`${prefix}-ratio`)?.value || '1:1';
  const dimensions = document.getElementById(`${prefix}-dimensions`)?.value || '2000 × 2000 px';
  const referenceImage = originalImages[0] || product?.image || images.lime;
  const outputImage = createMode?.result || digitalModel?.resultImage || (type === '场景图' ? sceneAsset?.image : referenceImage) || images.lime;
  const generatedOutputsByProduct = products.map(item => ({ productId: item.id, sku: item.sku, candidateCount: candidatesPerProduct, images: Array.from({ length: candidatesPerProduct }, () => outputImage) }));
  const workflowName = document.getElementById(`${prefix}-workflow`)?.value || createMode?.workflow || (type === '白底图' ? '标准白底图生产' : '全渠道主图变体');
  const governance = workflowGovernance(workflowName);
  const { prompt, negativePrompt } = templateGenerationRules(templateName);
  const targetChannels = selectedTargetChannels(prefix, document.getElementById(`${prefix}-channel`)?.value ? [document.getElementById(`${prefix}-channel`).value] : configuredChannels());
  if (!targetChannels.length) {
    showToast('请至少选择一个已启用的投放渠道', 'send');
    return null;
  }
  const serial = 25 + taskItems.filter(task => task.id.startsWith('task-user-')).length;
  const createdAt = new Date().toISOString();
  const task = {
    id: `task-user-${Date.now()}`,
    batch: `KID-AI-0718-${serial}`,
    name,
    productId: product?.id || '',
    productIds: [...productIds],
    productNames: products.map(item => item.name),
    sku: products.length ? products.map(item => item.sku).join(' / ') : '未关联 SKU',
    skus: products.map(item => item.sku),
    productCategories: [...new Set(products.map(item => item.category))],
    image: originalImages[0] || product?.image || outputImage,
    productImages: products.map(item => item.image),
    originalImages,
    originalImageNames,
    originalImageCount: originalImages.length,
    outputImage,
    generatedOutputsByProduct,
    sourceIds: [...sourceIds],
    sourceCount: sourceIds.length,
    sourceProductId: product?.id || '',
    sourceProductIds: [...productIds],
    digitalModelId: digitalModel?.id || '',
    digitalModelName: digitalModel?.name || '',
    poseId: pose?.id || '',
    poseName: pose?.name || '',
    sceneAssetId: sceneAsset?.id || '',
    sceneAssetName: sceneAsset?.name || '',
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
    format: document.getElementById(`${prefix}-format`)?.value || 'JPG',
    owner: '系统',
    created: '刚刚',
    updated: '刚刚',
    template: templateName,
    model: document.getElementById(`${prefix}-model`)?.value || 'Doubao Seedream 5.0 Lite',
    workflow: workflowName,
    priority: document.getElementById(`${prefix}-priority`)?.value || '普通',
    reviewPolicy: governance.reviewPolicy,
    archiveRule: governance.archiveRule,
    scene: sceneAsset?.name || document.getElementById('task-scene')?.value || '纯白背景',
    composition: document.getElementById('task-composition')?.value || createMode?.composition?.[0] || '正面居中',
    subjectScale: document.getElementById('task-subject-scale')?.value || '78%',
    safetyZone: document.getElementById('task-safety-zone')?.value || '顶部 16%',
    consistency: Number(document.getElementById('task-consistency')?.value || 95),
    prompt,
    negativePrompt,
    note: '字段快照已锁定，任务正在执行 AI 生成。',
    createdAt,
    autoAdvanceAt: Date.now() + 2200,
    events: [
      { title: '任务已创建，字段快照已锁定', time: '刚刚', state: 'is-done' },
      { title: originalImages.length ? `${originalImages.length} 张上传原图读取完成` : products.length ? `${products.length} 个单品源图质检通过` : '未上传原图且未关联单品', time: '刚刚', state: 'is-done' },
      { title: '模板、资产与渠道配置已锁定', time: '刚刚', state: 'is-done' },
      { title: 'AI 正在生成候选图', time: '当前节点', state: 'is-current' }
    ]
  };
  [digitalModel, pose, sceneAsset].filter(Boolean).forEach(asset => { asset.usage = Number(asset.usage || 0) + 1; });
  taskItems.unshift(task);
  state.originalImages = [];
  state.originalImageNames = [];
  state.taskStatus = '全部';
  state.taskSearch = '';
  state.selectedTasks.clear();
  persistProduction('任务', '创建生成任务', task.batch, { taskId: task.id, skus: task.skus, sourceIds: task.sourceIds, shootingAssets: { digitalModelId: task.digitalModelId, poseId: task.poseId, sceneAssetId: task.sceneAssetId }, snapshot: taskFieldSnapshot(task) });
  scheduleTaskSimulation(task);
  updateNavCounts();
  return task;
}

function taskFieldSnapshot(task) {
  return {
    productId: task.productId,
    productIds: task.productIds || (task.productId ? [task.productId] : []),
    productNames: task.productNames || [],
    sku: task.sku,
    skus: task.skus || (task.sku ? [task.sku] : []),
    productCategories: task.productCategories || [],
    productImages: task.productImages || [],
    originalImageNames: task.originalImageNames || [],
    originalImageCount: Number(task.originalImageCount || task.originalImages?.length || 0),
    sourceIds: task.sourceIds,
    sourceProductId: task.sourceProductId,
    sourceProductIds: task.sourceProductIds || [],
    generatedOutputsByProduct: task.generatedOutputsByProduct || [],
    digitalModelId: task.digitalModelId,
    digitalModelName: task.digitalModelName,
    poseId: task.poseId,
    poseName: task.poseName,
    sceneAssetId: task.sceneAssetId,
    sceneAssetName: task.sceneAssetName,
    type: task.type,
    template: task.template,
    channel: task.channel,
    targetChannels: taskChannels(task),
    ratio: task.ratio,
    dimensions: task.dimensions,
    candidateCount: task.candidateCount,
    candidatesPerProduct: task.candidatesPerProduct || task.candidateCount,
    format: task.format,
    scene: task.scene,
    composition: task.composition,
    subjectScale: task.subjectScale,
    safetyZone: task.safetyZone,
    model: task.model,
    workflow: task.workflow,
    reviewPolicy: task.reviewPolicy || '生成完成后直接进入交付确认',
    archiveRule: task.archiveRule,
    consistency: task.consistency,
    prompt: task.prompt,
    negativePrompt: task.negativePrompt
  };
}

const scheduledTaskIds = new Set();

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
  task.status = '待交付';
  task.progress = 100;
  task.outputs = `${task.candidateCount} / ${task.candidateCount}`;
  task.owner = '系统';
  task.updated = '刚刚';
  task.autoAdvanceAt = null;
  const assetsCreated = createDeliveryAssets(task);
  task.note = `AI 生成完成，已创建 ${assetsCreated} 个单品×渠道交付包，等待交付确认。`;
  task.events = [
    ...task.events.filter(event => event.title !== 'AI 正在生成候选图'),
    { title: 'AI 图片生成完成', time: '刚刚', state: 'is-done' },
    { title: `已生成 ${assetsCreated} 个单品×渠道交付包`, time: '刚刚', state: 'is-done' },
    { title: '等待交付确认并归档', time: '当前节点', state: 'is-current' }
  ];
  persistProduction('任务', '生成完成并创建渠道交付包', task.batch, { taskId: task.id, sku: task.sku, channels: taskChannels(task) });
  updateNavCounts();
  if (['tasks', 'dashboard', 'assets'].includes(state.view)) render();
  if (state.view === 'create' && state.activeCreateTaskId === task.id) refreshCreateResultWorkspace(task);
  showToast(`${task.batch} 已完成生成，渠道交付包已创建`, 'package-check');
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
      const productOutput = generatedByProduct.get(product.id);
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
  const copy = { ...source, id: `task-user-${Date.now()}`, batch: `KID-AI-0718-${25 + taskItems.filter(task => task.id.startsWith('task-user-')).length}`, name: `${source.name} · 复用`, status: '生成中', progress: 5, outputs: `0 / ${candidateCount}`, candidateCount, owner: '系统', created: '刚刚', updated: '刚刚', error: '', paused: false, autoAdvanceAt: Date.now() + 2200, events: [{ title: '基于历史字段创建同款任务', time: '刚刚', state: 'is-done' }, { title: '商品源图与字段快照已复用', time: '刚刚', state: 'is-done' }, { title: 'AI 正在生成候选图', time: '当前节点', state: 'is-current' }] };
  taskItems.unshift(copy);
  persistProduction('任务', '复用字段创建同款任务', copy.batch, { taskId: copy.id, sourceTaskId: source.id, sku: copy.sku });
  scheduleTaskSimulation(copy);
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
    id: `task-user-${Date.now()}`,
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
    subjectScale: snapshot.subjectScale || '78%',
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
    return setView('create');
  }
  if (action === 'preview-create-mode') return openCreateModePreview(actionTarget.dataset.mode);
  if (action === 'choose-create-mode') {
    if (!createModes.some(mode => mode.id === actionTarget.dataset.mode)) return;
    state.createMode = actionTarget.dataset.mode;
    state.activeCreateTaskId = '';
    state.createResultProductId = '';
    state.createResultCandidateIndex = 0;
    return setView('create');
  }
  if (action === 'reset-create-mode') {
    state.createMode = '';
    state.activeCreateTaskId = '';
    state.createResultProductId = '';
    state.createResultCandidateIndex = 0;
    return setView('create');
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
  if (action === 'clear-original-images') {
    state.originalImages = [];
    state.originalImageNames = [];
    const prefix = actionTarget.dataset.prefix || 'task';
    const field = document.querySelector(`[data-original-upload-field="${prefix}"]`);
    if (field) field.outerHTML = renderOriginalUpload(prefix);
    const estimate = document.getElementById('estimate-original');
    if (estimate) estimate.textContent = '未上传';
    refreshIcons();
    return showToast('已清空上传原图', 'trash-2');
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
    const draft = { productIds: products.map(product => product.id), skus: products.map(product => product.sku), name: document.getElementById('task-name')?.value.trim(), type: document.getElementById('task-type')?.value, template: document.getElementById('task-template')?.value, targetChannels: selectedTargetChannels('task'), ratio: document.getElementById('task-ratio')?.value, dimensions: document.getElementById('task-dimensions')?.value, workflow, reviewPolicy: governance.reviewPolicy, archiveRule: governance.archiveRule, savedAt: new Date().toISOString() };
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
    state.originalImages = [...(task.originalImages || [])];
    state.originalImageNames = [...(task.originalImageNames || [])];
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
    return showToast(`候选 ${candidateIndex + 1} 已选为成品`, 'circle-check');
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
    taskItems.forEach(task => { if (state.selectedTasks.has(task.id) && task.status === '生成中') { task.paused = true; changed += 1; } });
    if (changed) persistProduction('任务', '批量暂停生成任务', `${changed} 个任务`);
    state.selectedTasks.clear(); render(); return showToast(changed ? `已暂停 ${changed} 个生成任务` : '所选任务中没有生成中任务', changed ? 'pause' : 'info');
  }
  if (action === 'bulk-retry') {
    let changed = 0;
    taskItems.forEach(task => { if (state.selectedTasks.has(task.id) && task.status === '异常') { Object.assign(task, { status: '生成中', progress: 12, outputs: `0 / ${task.candidateCount || 6}`, error: '', updated: '刚刚', paused: false, autoAdvanceAt: Date.now() + 2200, events: [...(task.events || []), { title: '异常任务已重新进入生成队列', time: '刚刚', state: 'is-current' }] }); scheduleTaskSimulation(task); changed += 1; } });
    if (changed) persistProduction('任务', '批量重试异常任务', `${changed} 个任务`);
    state.selectedTasks.clear(); render(); return showToast(changed ? `已重试 ${changed} 个异常任务` : '所选任务中没有异常任务', changed ? 'rotate-ccw' : 'info');
  }
  if (action === 'open-task') return openTaskDrawer(actionTarget.dataset.id);
  if (action === 'pause-task') {
    const task = taskItems.find(item => item.id === actionTarget.dataset.id);
    if (!task) return;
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
    Object.assign(task, { status: '生成中', progress: 12, outputs: `0 / ${task.candidateCount || 6}`, error: '', updated: '刚刚', paused: false, autoAdvanceAt: Date.now() + 2200, events: [...(task.events || []), { title: '已修正异常并重新进入生成队列', time: '刚刚', state: 'is-current' }] });
    persistProduction('任务', '重试异常任务', task.batch, { taskId: task.id });
    scheduleTaskSimulation(task);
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
  if (event.target.matches('[data-original-upload]')) {
    const prefix = event.target.dataset.originalUpload || 'task';
    const files = [...(event.target.files || [])].slice(0, 6);
    const invalid = files.find(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024);
    if (invalid) {
      event.target.value = '';
      return showToast('仅支持 JPG、PNG、WEBP，且单张不超过 8 MB', 'image-off');
    }
    if (!files.length) return;
    try {
      const images = await Promise.all(files.map(file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      })));
      state.originalImages = images;
      state.originalImageNames = files.map(file => file.name);
      const field = document.querySelector(`[data-original-upload-field="${prefix}"]`);
      if (field) field.outerHTML = renderOriginalUpload(prefix);
      updateCreateSummary();
      refreshIcons();
      return showToast(`已上传 ${images.length} 张原图`, 'images');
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
  const createFields = ['task-type', 'task-template', 'task-channel', 'task-ratio', 'task-dimensions', 'task-format', 'task-workflow', 'task-digital-model', 'task-pose', 'task-scene-asset'];
  const shootingFields = { 'task-digital-model': 'createDigitalModelId', 'task-pose': 'createPoseId', 'task-scene-asset': 'createSceneId' };
  if (shootingFields[event.target.id]) state[shootingFields[event.target.id]] = event.target.value;
  if (event.target.name === 'task-target-channel') return updateCreateSummary();
  if (createFields.includes(event.target.id)) return updateCreateSummary(false, ['task-type', 'task-template'].includes(event.target.id));
  const viewFilters = { 'review-type': 'reviewType', 'review-sort': 'reviewSort', 'asset-type': 'assetFilter', 'asset-channel': 'assetChannel', 'asset-delivery': 'assetDelivery', 'asset-sort': 'assetSort', 'template-type': 'templateType', 'analytics-range': 'analyticsRange', 'shooting-age': 'shootingAge' };
  if (viewFilters[event.target.id]) {
    state[viewFilters[event.target.id]] = event.target.value;
    render();
  }
});

document.addEventListener('input', event => {
  if (event.target.id === 'task-consistency') return updateCreateSummary();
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
