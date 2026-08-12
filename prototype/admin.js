const adminStore = window.FlyKidStore;
const adminCurrentUser = adminStore ? adminStore.get('currentUser', { id: 'user-admin', name: '陈澈', initials: '陈', role: '超级管理员' }) : { id: 'user-admin', name: '陈澈', initials: '陈', role: '超级管理员' };
const adminAuthorized = adminCurrentUser.role === '超级管理员';
const adminEmbedded = new URLSearchParams(window.location.search).get('embed') === '1';
document.documentElement.classList.toggle('is-embedded-admin-root', adminEmbedded);
document.body.classList.toggle('is-embedded-admin', adminEmbedded);

if (!adminAuthorized) {
  document.body.innerHTML = `<main class="admin-access-denied"><span><i data-lucide="shield-x"></i></span><h1>无管理后台权限</h1><p>当前账号为${adminCurrentUser.role}，仅超级管理员可以访问管理功能。</p><a class="btn btn-primary" href="./index.html"><i data-lucide="arrow-left"></i>返回工作台</a></main>`;
  if (window.lucide) window.lucide.createIcons({ attrs: { 'stroke-width': 1.8 } });
} else {
const adminRoot = document.getElementById('admin-root');
const adminModalRoot = document.getElementById('admin-modal-root');
const adminToastRegion = document.getElementById('admin-toast-region');
const adminBreadcrumb = document.getElementById('admin-breadcrumb-current');

const adminImages = {
  lime: './assets/products/jacket-lime.jpg',
  blue: './assets/products/jacket-cobalt.jpg',
  coral: './assets/products/jacket-coral.jpg',
  night: './assets/products/jacket-night.jpg',
  knitTop: './assets/products/product-knit-top.jpg',
  cargoBottom: './assets/products/product-cargo-bottom.jpg',
  quiltedVest: './assets/products/product-quilted-vest.jpg',
  knitScarf: './assets/products/product-knit-scarf.jpg',
  tryon: './assets/models/demo-result-western-tryon.webp',
  scene: './assets/scenes/snow-scene.jpg'
};

const adminViewNames = {
  overview: '后台概览',
  members: '成员与权限',
  channels: '渠道配置',
  workflows: '工作流管理',
  models: '模型与密钥',
  brand: '品牌治理',
  'brand-products': '品牌资产库',
  templates: '模板治理',
  storage: '存储与 NAS',
  logs: '操作日志',
  monitor: '系统监控'
};

const adminMembers = [
  { id: 'member-01', name: '陈澈', initials: '陈', role: '超级管理员', scope: '全部权限', active: '当前在线', status: '正常' },
  { id: 'member-02', name: '林知夏', initials: '林', role: '视觉审核员', scope: '审核中心、成品资产', active: '8 分钟前', status: '正常' },
  { id: 'member-03', name: '许言', initials: '许', role: '运营', scope: '创建任务、查看成品', active: '22 分钟前', status: '正常' },
  { id: 'member-04', name: '周屿', initials: '周', role: '模板管理员', scope: '模板、品牌规范', active: '2 小时前', status: '正常' },
  { id: 'member-05', name: '沈宁', initials: '沈', role: '只读访客', scope: '数据看板', active: '3 天前', status: '已停用' }
];

const adminChannels = [
  { id: 'channel-tmall', mark: '天', name: '天猫旗舰店', spec: '1:1 · 最低 800 × 800 px', rules: '商品占比、安全区、自动命名', status: '已启用', updated: '今天 13:26' },
  { id: 'channel-jd', mark: '京', name: '京东自营', spec: '1:1 · 最低 800 × 800 px', rules: '纯白背景、主体完整性、禁用文字', status: '已启用', updated: '今天 11:08' },
  { id: 'channel-pdd', mark: '拼', name: '拼多多旗舰店', spec: '1:1 · 最低 800 × 800 px', rules: '纯白背景、文件大小检查、统一命名', status: '已启用', updated: '今天 14:32' },
  { id: 'channel-vip', mark: '唯', name: '唯品会', spec: '1:1 · 最低 800 × 800 px', rules: '商品主体完整性、文件大小、统一命名', status: '已启用', updated: '今天 14:32' },
  { id: 'channel-taobao', mark: '淘', name: '淘宝店铺', spec: '1:1 · 最低 800 × 800 px', rules: '商品真实性、安全区、自动命名', status: '已启用', updated: '今天 14:32' },
  { id: 'channel-dy', mark: '抖', name: '抖音商城', spec: '1:1 · 最低 600 × 600 px', rules: '内容风险、标题留白、自动压缩', status: '已停用', updated: '今天 14:32' },
  { id: 'channel-xhs', mark: '红', name: '小红书店铺', spec: '3:4 · 1242 × 1660 px', rules: '竖版扩图、标题安全区', status: '已停用', updated: '今天 14:32' }
];

const adminWorkflows = [
  { id: 'flow-white', name: '标准白底图生产', type: '白底图', status: '已启用', tasks: 286, owner: '周屿', archiveRule: '交付确认后自动归档', nodes: ['源图质检', '自动抠图', '白底与阴影', '生成渠道包', '自动归档'] },
  { id: 'flow-tryon', name: '欧美童模上身', type: '模特图', status: '已启用', tasks: 142, owner: '周屿', archiveRule: '交付确认后自动归档', nodes: ['源图质检', '选择欧美童模', '上身效果生成', '生成渠道包', '自动归档'] },
  { id: 'flow-main', name: '全渠道主图变体', type: '主图', status: '已启用', tasks: 174, owner: '陈澈', archiveRule: '交付确认后自动归档', nodes: ['源图质检', '图片生成', '比例适配', '生成渠道包', '自动归档'] },
  { id: 'flow-detail', name: '详情图模块生产', type: '详情图', status: '已启用', tasks: 98, owner: '周屿', archiveRule: '交付确认后自动归档', nodes: ['卖点结构化', '细节生成', '模块排版', '生成渠道包', '自动归档'] },
  { id: 'flow-scene', name: '冬季场景主图', type: '场景图', status: '已启用', tasks: 61, owner: '林知夏', archiveRule: '交付确认后自动归档', nodes: ['源图质检', '场景生成', '比例适配', '生成渠道包', '自动归档'] },
  { id: 'flow-campaign', name: '上新活动图', type: '活动图', status: '草稿', tasks: 12, owner: '许言', nodes: ['活动信息导入', '背景生成', '版式组合', '生成渠道包', '自动归档'] }
];

const adminTemplates = [
  { id: 'template-01', image: adminImages.blue, name: '标准白底图 02', type: '白底图', status: '已启用', usage: 286, owner: '周屿', modelIds: [], poseIds: [], sceneIds: [], updated: '今天 13:26' },
  { id: 'template-tryon-01', image: adminImages.tryon, name: '欧美童模上身 01', type: '模特图', status: '已启用', usage: 142, owner: '周屿', modelIds: ['ai-kid-001', 'ai-kid-002', 'ai-kid-003', 'ai-kid-004', 'ai-kid-005', 'ai-kid-006'], poseIds: ['pose-front', 'pose-pocket', 'pose-side', 'pose-straight'], sceneIds: [], updated: '今天 14:08' },
  { id: 'template-02', image: adminImages.scene, name: '雪地场景主图 01', type: '场景图', status: '已启用', usage: 124, owner: '林知夏', modelIds: ['ai-kid-001', 'ai-kid-002', 'ai-kid-003', 'ai-kid-004'], poseIds: ['pose-front', 'pose-pocket'], sceneIds: ['scene-snow-forest'], updated: '今天 10:42' },
  { id: 'template-03', image: adminImages.night, name: '商品细节特写 03', type: '详情图', status: '已启用', usage: 98, owner: '周屿', modelIds: [], poseIds: [], sceneIds: [], updated: '昨天 17:18' },
  { id: 'template-04', image: adminImages.coral, name: '保暖卖点详情 03', type: '详情图', status: '已启用', usage: 76, owner: '周屿', modelIds: [], poseIds: [], sceneIds: [], updated: '昨天 15:06' },
  { id: 'template-05', image: adminImages.lime, name: '全渠道比例适配', type: '尺寸适配', status: '草稿', usage: 215, owner: '陈澈', updated: '7 月 16 日' },
  { id: 'template-06', image: adminImages.coral, name: '上新活动主图 02', type: '活动图', status: '草稿', usage: 61, owner: '许言', updated: '7 月 15 日' }
];

const adminBrandProducts = [
  { id: 'product-knit-top', sku: 'XZF-KID-26001-IV', name: '撞色圆领针织上衣', color: '奶油白', category: '儿童上装', season: '2026 秋冬', image: adminImages.knitTop, sourceIds: ['source-product-knit-top-front'], status: '已启用', updated: '今天 14:32' },
  { id: 'product-cargo-bottom', sku: 'XZF-KID-26002-OG', name: '轻量机能工装长裤', color: '橄榄绿', category: '儿童下装', season: '2026 秋冬', image: adminImages.cargoBottom, sourceIds: ['source-product-cargo-bottom-front'], status: '已启用', updated: '今天 14:32' },
  { id: 'product-quilted-vest', sku: 'XZF-KID-26003-NV', name: '菱格轻薄羽绒马甲', color: '海军蓝', category: '儿童马甲', season: '2026 秋冬', image: adminImages.quiltedVest, sourceIds: ['source-product-quilted-vest-front'], status: '已启用', updated: '今天 14:32' },
  { id: 'product-knit-scarf', sku: 'XZF-KID-26004-RD', name: '羊毛混纺流苏围巾', color: '酒红', category: '儿童配件', season: '2026 秋冬', image: adminImages.knitScarf, sourceIds: ['source-product-knit-scarf-front'], status: '已启用', updated: '今天 14:32' }
];

function replaceAdminStored(namespace, target) {
  if (!adminStore) return;
  const stored = adminStore.get(namespace, target);
  if (stored.length) target.splice(0, target.length, ...stored);
}

replaceAdminStored('adminChannels', adminChannels);
replaceAdminStored('adminWorkflows', adminWorkflows);
replaceAdminStored('adminTemplates', adminTemplates);
replaceAdminStored('brandProducts', adminBrandProducts);

function ensureTryonGovernance() {
  if (!adminWorkflows.some(flow => flow.name === '欧美童模上身')) {
    adminWorkflows.splice(1, 0, { id: 'flow-tryon', name: '欧美童模上身', type: '模特图', status: '已启用', tasks: 142, owner: '周屿', archiveRule: '交付确认后自动归档', nodes: ['源图质检', '选择欧美童模', '上身效果生成', '生成渠道包', '自动归档'] });
  }
  if (!adminTemplates.some(template => template.name === '欧美童模上身 01')) {
    adminTemplates.splice(1, 0, { id: 'template-tryon-01', image: adminImages.tryon, name: '欧美童模上身 01', type: '模特图', status: '已启用', usage: 142, owner: '周屿', modelIds: ['ai-kid-001', 'ai-kid-002', 'ai-kid-003', 'ai-kid-004', 'ai-kid-005', 'ai-kid-006'], poseIds: ['pose-front', 'pose-pocket', 'pose-side', 'pose-straight'], sceneIds: [], updated: '刚刚' });
  }
}

ensureTryonGovernance();

const legacyAdminProductIds = new Set(['product-lime', 'product-blue', 'product-coral', 'product-night']);
if (adminBrandProducts.length && adminBrandProducts.every(product => legacyAdminProductIds.has(product.id))) {
  adminBrandProducts.splice(0, adminBrandProducts.length, ...[
    { id: 'product-knit-top', sku: 'XZF-KID-26001-IV', name: '撞色圆领针织上衣', color: '奶油白', category: '儿童上装', season: '2026 秋冬', image: adminImages.knitTop, sourceIds: ['source-product-knit-top-front'], status: '已启用', updated: '今天 14:32' },
    { id: 'product-cargo-bottom', sku: 'XZF-KID-26002-OG', name: '轻量机能工装长裤', color: '橄榄绿', category: '儿童下装', season: '2026 秋冬', image: adminImages.cargoBottom, sourceIds: ['source-product-cargo-bottom-front'], status: '已启用', updated: '今天 14:32' },
    { id: 'product-quilted-vest', sku: 'XZF-KID-26003-NV', name: '菱格轻薄羽绒马甲', color: '海军蓝', category: '儿童马甲', season: '2026 秋冬', image: adminImages.quiltedVest, sourceIds: ['source-product-quilted-vest-front'], status: '已启用', updated: '今天 14:32' },
    { id: 'product-knit-scarf', sku: 'XZF-KID-26004-RD', name: '羊毛混纺流苏围巾', color: '酒红', category: '儿童配件', season: '2026 秋冬', image: adminImages.knitScarf, sourceIds: ['source-product-knit-scarf-front'], status: '已启用', updated: '今天 14:32' }
  ]);
  adminStore?.set('brandProducts', adminBrandProducts);
}

adminBrandProducts.forEach(product => {
  product.status ||= '已启用';
  product.sourceIds ||= [`source-${product.id}-front`];
  product.updated ||= '刚刚';
});

function enforceSimpleWorkflows() {
  adminWorkflows.forEach(flow => {
    const nodes = (flow.nodes || []).filter(node => !/(审核|发布|人工)/.test(node) && node !== '等待发布');
    if (!nodes.some(node => node.includes('渠道包') || node.includes('渠道导出'))) nodes.push('生成渠道包');
    if (!nodes.some(node => node.includes('归档'))) nodes.push('自动归档');
    flow.nodes = nodes;
    flow.archiveRule = '交付确认后自动归档';
    delete flow.reviewPolicy;
  });
}

enforceSimpleWorkflows();

const adminTemplateAssetOptions = {
  model: [['ai-kid-001', 'Noah · 3-6 岁'], ['ai-kid-002', 'Mia · 3-6 岁'], ['ai-kid-003', 'Leo · 7-10 岁'], ['ai-kid-004', 'Sophie · 7-10 岁'], ['ai-kid-005', 'Finn · 11-14 岁'], ['ai-kid-006', 'Clara · 11-14 岁']],
  pose: [['pose-front', '正面自然站立'], ['pose-pocket', '双手轻放口袋'], ['pose-side', '45 度侧身'], ['pose-straight', '大童正面站姿']],
  scene: [['scene-studio-gray', '中性灰棚拍'], ['scene-city-winter', '城市冬日步道'], ['scene-snow-forest', '雪地松林']]
};

function enforceTemplateAssetBindings() {
  const fallback = {
    '标准白底图 02': [[], [], []],
    '欧美童模上身 01': [['ai-kid-001', 'ai-kid-002', 'ai-kid-003', 'ai-kid-004', 'ai-kid-005', 'ai-kid-006'], ['pose-front', 'pose-pocket', 'pose-side', 'pose-straight'], []],
    '雪地场景主图 01': [['ai-kid-001', 'ai-kid-002', 'ai-kid-003', 'ai-kid-004'], ['pose-front', 'pose-pocket'], ['scene-snow-forest']],
    '商品细节特写 03': [[], [], []],
    '保暖卖点详情 03': [[], [], []]
  };
  adminTemplates.forEach(template => {
    const defaults = fallback[template.name] || [[], [], []];
    ['modelIds', 'poseIds', 'sceneIds'].forEach((key, index) => {
      if (!Array.isArray(template[key])) template[key] = [...defaults[index]];
      if (template.status === '已启用' && defaults[index].length && !template[key].length) template[key] = [...defaults[index]];
    });
  });
}

enforceTemplateAssetBindings();

function enforceFirstReleaseChannels() {
  const expected = [
    ['channel-tmall', '天', '天猫旗舰店', '1:1 · 最低 800 × 800 px', '商品占比、安全区、自动命名'],
    ['channel-jd', '京', '京东自营', '1:1 · 最低 800 × 800 px', '纯白背景、主体完整性、禁用文字'],
    ['channel-pdd', '拼', '拼多多旗舰店', '1:1 · 最低 800 × 800 px', '纯白背景、文件大小检查、统一命名'],
    ['channel-vip', '唯', '唯品会', '1:1 · 最低 800 × 800 px', '商品主体完整性、文件大小、统一命名'],
    ['channel-taobao', '淘', '淘宝店铺', '1:1 · 最低 800 × 800 px', '商品真实性、安全区、自动命名']
  ];
  expected.forEach(([id, mark, name, spec, rules]) => {
    const channel = adminChannels.find(item => item.id === id || item.name === name);
    const next = channel || { id, mark, name, spec, rules, status: '已启用', updated: '今天 14:32' };
    Object.assign(next, { id, mark, name, spec, rules, status: '已启用' });
    if (!channel) adminChannels.push(next);
  });
  adminChannels.forEach(channel => {
    if (!expected.some(([, , name]) => name === channel.name)) channel.status = '已停用';
  });
}

enforceFirstReleaseChannels();

function persistAdmin(module = '', action = '', target = '', details = {}) {
  if (!adminStore) return;
  const namespaces = {
    adminChannels,
    adminWorkflows,
    adminTemplates,
    brandProducts: adminBrandProducts
  };
  if (adminStore.setMany) {
    adminStore.setMany(namespaces, action ? { module: module || '后台', action, target, details } : null);
    return;
  }
  Object.entries(namespaces).forEach(([namespace, value]) => adminStore.set(namespace, value));
  if (action) adminStore.record(module || '后台', action, target, details);
}

persistAdmin();

const adminLogs = [
  ['今天 14:41', '系统', '任务治理', '生成场景主图渠道交付包', 'XZF-KID-25031-GN'],
  ['今天 14:09', '系统', '任务治理', '自动重试异常任务', 'KID-AI-0717-16'],
  ['今天 13:26', '周屿', '模板治理', '更新模板参数', '标准白底图 02'],
  ['今天 11:08', '陈澈', '渠道配置', '修改京东主图安全区', 'channel-jd'],
  ['昨天 18:42', '陈澈', '模型配置', '完成模型服务连接测试', '428ms'],
  ['昨天 16:45', '陈澈', '成员权限', '邀请运营成员', '许言'],
  ['7 月 16 日', '周屿', '品牌治理', '新增儿童人物复核规则', '草案 0.1']
];

const adminState = {
  view: 'overview',
  memberRole: '全部角色',
  channelFilter: '全部状态',
  selectedWorkflow: 'flow-white',
  templateFilter: '全部状态',
  brandProductCategory: '全部类型',
  brandProductFilter: '全部状态',
  logFilter: '全部模块'
};
let pendingAdminForm = null;

function adminRefreshIcons() {
  if (window.lucide) window.lucide.createIcons({ attrs: { 'stroke-width': 1.8 } });
}

function adminStatus(label) {
  const className = label === '已启用' || label === '正常' || label === '连接正常' || label === '健康' ? 'is-approved' : label === '草稿' || label === '待配置' || label === '待处理' ? 'is-pending' : label === '已停用' || label === '异常' ? 'is-rejected' : 'is-processing';
  return `<span class="status ${className}">${label}</span>`;
}

function adminPageHeader(title, description, actions = '') {
  return `<div class="admin-page-header"><div><h1>${title}</h1><p>${description}</p></div><div class="admin-page-actions">${actions}</div></div>`;
}

function adminMetric(label, value, icon, note, tone = '') {
  return `<article class="admin-metric ${tone}"><div><span>${label}</span><i data-lucide="${icon}"></i></div><strong>${value}</strong><small>${note}</small></article>`;
}

function adminPanel(title, description, content, action = '', className = '') {
  return `<section class="admin-panel ${className}"><header><div><h2>${title}</h2>${description ? `<p>${description}</p>` : ''}</div>${action}</header><div class="admin-panel-body">${content}</div></section>`;
}

function renderAdminOverview() {
  adminRoot.innerHTML = `
    ${adminPageHeader('治理概览', '集中查看权限、配置、AI 服务与资产治理状态', `<button class="btn" data-admin-action="export-snapshot"><i data-lucide="file-down"></i>导出快照</button><button class="btn btn-primary" data-admin-action="go-monitor"><i data-lucide="activity"></i>系统监控</button>`)}
    <section class="admin-metric-grid">
      ${adminMetric('活跃成员', `${adminMembers.filter(member => member.status === '正常').length} / ${adminMembers.length}`, 'users', '5 个角色组')}
      ${adminMetric('已启用渠道', `${adminChannels.filter(channel => channel.status === '已启用').length} / ${adminChannels.length}`, 'store', `${adminChannels.filter(channel => channel.status === '草稿').length} 个渠道草稿`)}
      ${adminMetric('本月 AI 用量', '68%', 'cpu', '剩余 12,480 次')}
      ${adminMetric('治理待办', '03', 'shield-alert', '品牌、NAS、渠道', 'is-warning')}
    </section>
    <div class="admin-overview-grid">
      <div class="admin-stack">
        ${adminPanel('治理待办', '影响生产完整度的配置项', `<div class="admin-todo-list">
          ${adminTodo('palette', '品牌规范尚未正式发布', 'Logo、标准字与官方色值仍待上传', '高优先级', 'brand')}
          ${adminTodo('hard-drive', 'NAS 自动同步未配置', '当前由运营或管理员手动上传精选原图', '按计划', 'storage')}
          ${adminTodo('store', '小红书渠道规格待确认', '3:4 画布与标题安全区处于草稿状态', '待确认', 'channels')}
        </div>`, `<button class="admin-link-btn" data-admin-action="go-view" data-view="brand">处理待办<i data-lucide="arrow-right"></i></button>`)}
        ${adminPanel('最近治理变更', '跨成员、模板与系统配置', `<div class="admin-change-list">
          ${adminChange('layers-3', '周屿更新模板参数', '标准白底图 02 · 今天 13:26')}
          ${adminChange('sliders-horizontal', '陈澈修改京东主图安全区', '渠道配置 · 今天 11:08')}
          ${adminChange('user-plus', '陈澈邀请运营成员许言', '成员权限 · 昨天 16:45')}
          ${adminChange('layers-3', '更新场景模板资产绑定', '模板治理 · 7 月 16 日')}
        </div>`, `<button class="admin-link-btn" data-admin-action="go-view" data-view="logs">查看全部<i data-lucide="arrow-right"></i></button>`)}
      </div>
      <div class="admin-stack">
        ${adminPanel('系统健康', '核心服务实时状态', `<div class="admin-health-list">
          ${adminHealthRow('图像生成服务', 'Doubao Seedream 5.0 Lite', '428ms', '健康')}
          ${adminHealthRow('任务队列', '2 个生成中 · 4 个待交付', '32ms', '健康')}
          ${adminHealthRow('素材存储', '本地演示存储', '61%', '健康')}
          ${adminHealthRow('NAS 同步', '尚未配置连接', '未连接', '待配置')}
        </div>`, `<button class="admin-link-btn" data-admin-action="go-monitor">详细监控<i data-lucide="arrow-right"></i></button>`)}
        ${adminPanel('AI 用量', '2026 年 7 月', `<div class="admin-usage"><div><strong>13,620</strong><span>/ 20,000 次</span></div><div class="admin-usage-track"><span style="width:68%"></span></div><div class="admin-usage-meta"><span>生成成功率 97.9%</span><span>预计月底使用 84%</span></div></div>`)}
        ${adminPanel('快捷管理', '', `<div class="admin-quick-grid">
          <button data-admin-action="invite-member"><i data-lucide="user-plus"></i><span>邀请成员</span></button>
          <button data-admin-action="new-channel"><i data-lucide="store"></i><span>新增渠道</span></button>
          <button data-admin-action="new-workflow"><i data-lucide="workflow"></i><span>创建工作流</span></button>
          <button data-admin-action="test-model"><i data-lucide="plug-zap"></i><span>测试模型</span></button>
        </div>`)}
      </div>
    </div>`;
}

function adminTodo(icon, title, note, priority, view) {
  return `<button class="admin-todo" data-admin-action="go-view" data-view="${view}"><span><i data-lucide="${icon}"></i></span><div><strong>${title}</strong><small>${note}</small></div><b>${priority}</b><i data-lucide="chevron-right"></i></button>`;
}

function adminChange(icon, title, note) {
  return `<div class="admin-change"><span><i data-lucide="${icon}"></i></span><div><strong>${title}</strong><small>${note}</small></div></div>`;
}

function adminHealthRow(name, note, value, health) {
  return `<div class="admin-health-row"><div><strong>${name}</strong><small>${note}</small></div><span>${value}</span>${adminStatus(health)}</div>`;
}

function renderAdminMembers() {
  const roles = ['全部角色', '超级管理员', '运营', '模板管理员', '只读访客'];
  const shown = adminState.memberRole === '全部角色' ? adminMembers : adminMembers.filter(member => member.role === adminState.memberRole);
  adminRoot.innerHTML = `
    ${adminPageHeader('成员与权限', '按角色控制生产、交付、治理和数据访问范围', `<button class="btn" data-admin-action="export-members"><i data-lucide="download"></i>导出成员</button><button class="btn btn-primary" data-admin-action="invite-member"><i data-lucide="user-plus"></i>邀请成员</button>`)}
    <section class="admin-role-summary">
      ${[['超级管理员', 2, 'shield-cog'], ['运营', 10, 'briefcase-business'], ['模板管理员', 4, 'layers-3']].map(item => `<button data-admin-action="member-role" data-role="${item[0]}"><i data-lucide="${item[2]}"></i><span><strong>${item[1]}</strong><small>${item[0]}</small></span></button>`).join('')}
    </section>
    <div class="admin-toolbar"><label class="admin-table-search"><i data-lucide="search"></i><input id="member-search" placeholder="搜索姓名或权限" /></label><select id="member-role-filter" class="filter-select">${roles.map(role => `<option ${adminState.memberRole === role ? 'selected' : ''}>${role}</option>`).join('')}</select><button class="btn btn-sm" data-admin-action="role-settings"><i data-lucide="key-round"></i>角色设置</button></div>
    ${adminPanel('成员列表', `共 ${shown.length} 位演示成员`, `<div class="admin-data-table member-table"><div class="admin-data-head"><span>成员</span><span>角色</span><span>权限范围</span><span>最近活跃</span><span>状态</span><span></span></div>${shown.map(member => `<div class="admin-data-row"><span class="admin-member-cell"><i>${member.initials}</i><strong>${member.name}</strong></span><span>${member.role}</span><span>${member.scope}</span><span>${member.active}</span><span>${adminStatus(member.status)}</span><button class="admin-row-btn" data-admin-action="edit-member" data-id="${member.id}" title="编辑成员"><i data-lucide="more-horizontal"></i></button></div>`).join('')}</div>`)}`;
}

function renderAdminChannels() {
  const filters = ['全部状态', '已启用', '草稿', '已停用'];
  const shown = adminState.channelFilter === '全部状态' ? adminChannels : adminChannels.filter(channel => channel.status === adminState.channelFilter);
  adminRoot.innerHTML = `
    ${adminPageHeader('渠道配置', '统一维护各平台尺寸、命名、安全区与内容限制', `<button class="btn" data-admin-action="import-channel"><i data-lucide="upload"></i>导入规格</button><button class="btn btn-primary" data-admin-action="new-channel"><i data-lucide="plus"></i>新增渠道</button>`)}
    <div class="admin-toolbar"><div class="segmented">${filters.map(filter => `<button class="segment ${adminState.channelFilter === filter ? 'is-active' : ''}" data-admin-action="channel-filter" data-filter="${filter}">${filter}</button>`).join('')}</div><span class="admin-toolbar-note">最近同步：今天 14:32</span></div>
    <div class="admin-channel-grid">${shown.map(channel => `<article class="admin-channel-card"><header><span>${channel.mark}</span><div><strong>${channel.name}</strong><small>${channel.spec}</small></div>${adminStatus(channel.status)}</header><div class="admin-channel-rules"><span>校验规则</span><p>${channel.rules}</p></div><footer><small>${channel.updated}更新</small><div><button data-admin-action="test-channel" data-id="${channel.id}" title="测试规格"><i data-lucide="scan-search"></i></button><button data-admin-action="edit-channel" data-id="${channel.id}" title="编辑规格"><i data-lucide="sliders-horizontal"></i></button><button data-admin-action="toggle-channel" data-id="${channel.id}" title="切换状态"><i data-lucide="power"></i></button></div></footer></article>`).join('')}</div>`;
}

function renderAdminWorkflows() {
  const selected = adminWorkflows.find(flow => flow.id === adminState.selectedWorkflow) || adminWorkflows[0];
  adminRoot.innerHTML = `
    ${adminPageHeader('工作流管理', '配置从源图质检到成品归档的全自动生产节点', `<button class="btn" data-admin-action="workflow-versions"><i data-lucide="history"></i>版本记录</button><button class="btn btn-primary" data-admin-action="new-workflow"><i data-lucide="plus"></i>创建工作流</button>`)}
    <div class="admin-workflow-layout">
      <section class="admin-workflow-list">${adminWorkflows.map(flow => `<button class="admin-workflow-item ${flow.id === selected.id ? 'is-active' : ''}" data-admin-action="select-workflow" data-id="${flow.id}"><span class="admin-workflow-icon"><i data-lucide="workflow"></i></span><span><strong>${flow.name}</strong><small>${flow.type} · 累计 ${flow.tasks} 个任务</small></span>${adminStatus(flow.status)}</button>`).join('')}</section>
      ${adminPanel(selected.name, `${selected.type} · 负责人 ${selected.owner}`, `<div class="admin-flow-canvas">${selected.nodes.map((node, index) => `<div class="admin-flow-node"><span>${String(index + 1).padStart(2, '0')}</span><i data-lucide="${node.includes('归档') ? 'folder-archive' : node.includes('渠道包') ? 'package-check' : 'sparkles'}"></i><strong>${node}</strong><small>系统自动执行</small></div>`).join('<i data-lucide="arrow-right" class="admin-flow-arrow"></i>')}</div><div class="admin-flow-settings"><div><span>异常策略</span><strong>${selected.exceptionPolicy || '自动重试 1 次，失败后终止任务'}</strong></div><div><span>归档策略</span><strong>${selected.archiveRule || '交付确认后自动归档'}</strong></div><div><span>默认模型</span><strong>Doubao Seedream 5.0 Lite</strong></div></div>`, `<div class="admin-inline-actions"><button class="btn btn-sm" data-admin-action="toggle-workflow" data-id="${selected.id}"><i data-lucide="power"></i>${selected.status === '已启用' ? '停用' : '启用'}</button><button class="btn btn-sm" data-admin-action="edit-workflow" data-id="${selected.id}"><i data-lucide="pencil"></i>编辑节点</button></div>`, 'workflow-detail')}
    </div>`;
}

function renderAdminModels() {
  adminRoot.innerHTML = `
    ${adminPageHeader('模型与密钥', '管理图像生成服务、模型路由、配额和密钥状态', `<button class="btn" data-admin-action="model-logs"><i data-lucide="scroll-text"></i>调用日志</button><button class="btn btn-primary" data-admin-action="test-model"><i data-lucide="plug-zap"></i>测试连接</button>`)}
    <div class="admin-model-hero"><span><i data-lucide="sparkles"></i></span><div><small>当前默认模型</small><h2>Doubao Seedream 5.0 Lite</h2><p>用于白底图、主图变体、详情图和场景图生成。</p></div>${adminStatus('连接正常')}<dl><div><dt>区域</dt><dd>北京</dd></div><div><dt>平均响应</dt><dd>428ms</dd></div><div><dt>近 24h 成功率</dt><dd>97.9%</dd></div></dl></div>
    <div class="admin-two-col">
      ${adminPanel('服务连接', '密钥仅保存在服务端环境变量中', `<div class="admin-config-form"><label><span>API Endpoint</span><code>ark.cn-beijing.volces.com / images / generations</code></label><label><span>API Key</span><div><code>ARK_IMAGE_API_KEY · ••••••••••••••</code>${adminStatus('已配置')}</div></label><label><span>超时时间</span><strong>120 秒</strong></label><label><span>失败重试</span><strong>1 次</strong></label></div>`, `<button class="admin-link-btn" data-admin-action="edit-model"><i data-lucide="pencil"></i>编辑</button>`)}
      ${adminPanel('本月用量', '预算与预警', `<div class="admin-budget"><div><strong>13,620</strong><span>/ 20,000 次</span></div><div class="admin-usage-track"><span style="width:68%"></span></div><dl><div><dt>成功生成</dt><dd>13,334</dd></div><div><dt>失败调用</dt><dd>286</dd></div><div><dt>预警阈值</dt><dd>80%</dd></div></dl></div>`, `<button class="admin-link-btn" data-admin-action="edit-budget">调整预算</button>`)}
    </div>
    ${adminPanel('模型路由', '按任务类型选择默认模型与质量策略', `<div class="admin-data-table route-table"><div class="admin-data-head"><span>任务类型</span><span>默认模型</span><span>候选数量</span><span>质量策略</span><span>状态</span></div>${[['标准白底图', 'Seedream 5.0 Lite', '6 张', '真实性优先'], ['主图变体', 'Seedream 5.0 Lite', '6 张', '构图与留白'], ['详情图模块', 'Seedream 5.0 Lite', '4 张', '细节保护'], ['活动场景图', 'Seedream 5.0 Lite', '6 张', '风险检查']].map(row => `<div class="admin-data-row"><span>${row[0]}</span><span>${row[1]}</span><span>${row[2]}</span><span>${row[3]}</span><span>${adminStatus('已启用')}</span></div>`).join('')}</div>`)}`;
}

function renderAdminBrand() {
  adminRoot.innerHTML = `
    ${adminPageHeader('品牌治理', '发布品牌资产、真实性规则与内容风险边界', `<button class="btn" data-admin-action="brand-versions"><i data-lucide="history"></i>版本记录</button><button class="btn btn-primary" data-admin-action="publish-brand"><i data-lucide="send"></i>发布规范</button>`)}
    <div class="admin-alert is-warning"><i data-lucide="triangle-alert"></i><div><strong>首版规范仍为草稿</strong><p>商品真实性规则已启用，Logo、标准字和官方色值尚未完成上传。</p></div>${adminStatus('待处理')}<button class="btn btn-sm" data-admin-action="upload-brand"><i data-lucide="upload"></i>上传品牌资产</button></div>
    <div class="admin-two-col">
      ${adminPanel('品牌资产', '用于生成、模板和审核比对', `<div class="admin-brand-assets"><button data-admin-action="upload-brand"><i data-lucide="image-plus"></i><strong>品牌 Logo</strong><small>尚未上传官方版本</small></button><button data-admin-action="upload-brand"><i data-lucide="type"></i><strong>标准字体</strong><small>尚未配置</small></button><div><span style="background:#0b0f0d"></span><span style="background:#f0f5f1"></span><span style="background:#b9f84c"></span><span style="background:#617167"></span><strong>当前草案色板</strong></div></div>`)}
      ${adminPanel('规范状态', '影响新任务与机器质检', `<div class="admin-config-form"><label><span>当前版本</span><strong>首版草案 0.1</strong></label><label><span>发布范围</span><strong>雪中飞 KID 工作空间</strong></label><label><span>真实性规则</span>${adminStatus('已启用')}</label><label><span>人物风险规则</span>${adminStatus('已启用')}</label></div>`, `<button class="admin-link-btn" data-admin-action="edit-brand">编辑规则</button>`)}
    </div>
    ${adminPanel('规则清单', '所有生成任务默认继承', `<div class="admin-rule-grid">${[['palette', '颜色与面料纹理', '不得改变实物色相、光泽和绗线走向。'], ['badge-check', 'Logo 与图案', '只允许使用已确认的品牌资产版本。'], ['scan-eye', '结构与辅料', '帽型、拉链、口袋、袖口必须与源图一致。'], ['users', '儿童人物', '出现儿童人物时强制进入高风险人工复核。'], ['type', '文字与卖点', '价格、参数和功能卖点不得由模型自由生成。'], ['maximize', '渠道安全区', '按平台规则检查主体占比、裁切与留白。']].map(rule => `<article><i data-lucide="${rule[0]}"></i><div><strong>${rule[1]}</strong><p>${rule[2]}</p></div><button data-admin-action="edit-brand" title="编辑规则"><i data-lucide="pencil"></i></button></article>`).join('')}</div>`)}`;
}

function renderAdminBrandProducts() {
  const filters = ['全部状态', '已启用', '草稿', '已停用'];
  const preferredCategories = ['儿童上装', '儿童下装', '儿童马甲', '儿童配件'];
  const availableCategories = [...new Set(adminBrandProducts.map(product => product.category || '未分类'))];
  const categories = [
    ...preferredCategories.filter(category => availableCategories.includes(category)),
    ...availableCategories.filter(category => !preferredCategories.includes(category)).sort((a, b) => a.localeCompare(b, 'zh-CN'))
  ];
  if (adminState.brandProductCategory !== '全部类型' && !categories.includes(adminState.brandProductCategory)) {
    adminState.brandProductCategory = '全部类型';
  }
  const productsInStatus = adminBrandProducts.filter(product => adminState.brandProductFilter === '全部状态' || product.status === adminState.brandProductFilter);
  const shown = productsInStatus.filter(product => adminState.brandProductCategory === '全部类型' || (product.category || '未分类') === adminState.brandProductCategory);
  const categoryLabel = category => category === '全部类型' || category === '未分类' ? category : category.replace(/^儿童/, '');
  const activeCategoryLabel = categoryLabel(adminState.brandProductCategory);
  const activeStatusLabel = adminState.brandProductFilter;
  const enabled = adminBrandProducts.filter(product => product.status === '已启用');
  adminRoot.innerHTML = `
    ${adminPageHeader('品牌资产库', '维护可用于 AI 生成的商品单品、SKU 与已确认源图；已启用单品会同步到生产端', `<button class="btn" data-admin-action="brand-product-import"><i data-lucide="upload"></i>导入单品</button><button class="btn btn-primary" data-admin-action="new-brand-product"><i data-lucide="package-plus"></i>新增单品</button>`)}
    <section class="admin-metric-grid brand-product-metrics">
      ${adminMetric('已启用单品', `${enabled.length}`, 'circle-check', '生产端可选择')}
      ${adminMetric('SKU 总数', `${adminBrandProducts.length}`, 'barcode', '每个 SKU 绑定商品源图')}
      ${adminMetric('商品类型', `${categories.length}`, 'tags', '后台统一维护')}
      ${adminMetric('待完善源图', `${adminBrandProducts.filter(product => !product.image).length}`, 'image-off', '需要补充正面源图', adminBrandProducts.some(product => !product.image) ? 'is-warning' : '')}
    </section>
    <section class="admin-product-filters" aria-label="品牌单品筛选">
      <div class="admin-product-filter-heading"><div><strong>按单品类型查看</strong><span>先选择类型，再按生产端状态细分</span></div><span>共 ${adminBrandProducts.length} 个单品</span></div>
      <div class="admin-product-category-tabs" role="tablist" aria-label="按单品类型筛选">
        ${['全部类型', ...categories].map(category => {
          const count = category === '全部类型' ? productsInStatus.length : productsInStatus.filter(product => (product.category || '未分类') === category).length;
          const isActive = adminState.brandProductCategory === category;
          return `<button class="admin-product-category ${isActive ? 'is-active' : ''}" type="button" role="tab" aria-selected="${isActive}" data-admin-action="brand-product-category" data-category="${category}"><span>${categoryLabel(category)}</span><strong>${count}</strong></button>`;
        }).join('')}
      </div>
      <div class="admin-toolbar"><div class="segmented" aria-label="按状态筛选">${filters.map(filter => `<button class="segment ${adminState.brandProductFilter === filter ? 'is-active' : ''}" data-admin-action="brand-product-filter" data-filter="${filter}">${filter}</button>`).join('')}</div><span class="admin-toolbar-note">单品保存后即时同步到生产端商品选择器</span></div>
    </section>
    ${adminPanel('单品列表', `${activeCategoryLabel}，${activeStatusLabel}，显示 ${shown.length} / ${adminBrandProducts.length} 个品牌单品`, shown.length ? `<div class="admin-brand-product-grid">${shown.map(product => `<article class="admin-brand-product-card"><div class="admin-brand-product-image"><img src="${product.image || adminImages.knitTop}" alt="${product.name} 商品源图" />${adminStatus(product.status)}</div><div class="admin-brand-product-body"><strong>${product.name}</strong><span>${product.sku}</span><small>${product.color || '未设置颜色'} · ${product.category || '未设置类型'} · ${product.season || '未设置季节'}</small><footer><span><i data-lucide="image"></i>${product.sourceIds?.length || 0} 张源图 · ${product.updated}</span><div><button class="admin-row-btn" data-admin-action="toggle-brand-product" data-id="${product.id}" title="${product.status === '已启用' ? '停用单品' : '启用单品'}"><i data-lucide="power"></i></button><button class="admin-row-btn" data-admin-action="edit-brand-product" data-id="${product.id}" title="编辑单品"><i data-lucide="pencil"></i></button></div></footer></div></article>`).join('')}</div>` : `<div class="admin-empty-state"><i data-lucide="package-x"></i><strong>当前类型和状态下没有单品</strong><span>可以切换筛选条件，或恢复查看全部单品。</span><button class="btn btn-sm" data-admin-action="brand-product-reset-filters"><i data-lucide="rotate-ccw"></i>重置筛选</button></div>`)}`;
}

function renderAdminTemplates() {
  const shown = adminState.templateFilter === '全部状态' ? adminTemplates : adminTemplates.filter(template => template.status === adminState.templateFilter);
  const enabledCount = adminTemplates.filter(template => template.status === '已启用').length;
  adminRoot.innerHTML = `
    ${adminPageHeader('模板治理', '管理模板状态、使用范围、资产绑定与负责人', `<button class="btn" data-admin-action="template-audit"><i data-lucide="scan-search"></i>模板检查</button><button class="btn btn-primary" data-admin-action="new-template"><i data-lucide="plus"></i>创建模板</button>`)}
    <div class="admin-toolbar"><div class="segmented">${['全部状态', '已启用', '草稿'].map(filter => `<button class="segment ${adminState.templateFilter === filter ? 'is-active' : ''}" data-admin-action="template-filter" data-filter="${filter}">${filter}</button>`).join('')}</div><span class="admin-toolbar-note">生产端可见：${enabledCount} 个已启用模板</span></div>
    ${adminPanel('模板列表', `显示 ${shown.length} / ${adminTemplates.length} 个模板`, `<div class="admin-data-table template-admin-table"><div class="admin-data-head"><span>模板</span><span>类型</span><span>状态</span><span>累计使用</span><span>负责人</span><span>更新时间</span><span></span></div>${shown.map(template => `<div class="admin-data-row"><span class="admin-template-cell"><img src="${template.image}" alt="${template.name} 示例" /><strong>${template.name}</strong></span><span>${template.type}</span><span>${adminStatus(template.status)}</span><span>${template.usage} 次</span><span>${template.owner}</span><span>${template.updated}</span><span class="admin-row-actions"><button class="admin-row-btn" data-admin-action="toggle-template" data-id="${template.id}" title="${template.status === '已启用' ? '停用模板' : '启用模板'}"><i data-lucide="power"></i></button><button class="admin-row-btn" data-admin-action="edit-template" data-id="${template.id}" title="编辑模板"><i data-lucide="more-horizontal"></i></button></span></div>`).join('')}</div>`)}`;
}

function renderAdminStorage() {
  adminRoot.innerHTML = `
    ${adminPageHeader('存储与 NAS', '管理原图来源、成品归档、目录规则和备份策略', `<button class="btn" data-admin-action="storage-logs"><i data-lucide="scroll-text"></i>同步日志</button><button class="btn btn-primary" data-admin-action="test-storage"><i data-lucide="plug-zap"></i>测试连接</button>`)}
    <div class="admin-alert"><i data-lucide="info"></i><div><strong>当前采用运营手动上传</strong><p>NAS 自动同步尚未配置，生产端使用管理员或运营精选上传的商品原图。</p></div>${adminStatus('待配置')}<button class="btn btn-sm" data-admin-action="configure-nas">配置 NAS</button></div>
    <section class="admin-metric-grid storage-metrics">
      ${adminMetric('原图资产', '12,486', 'image', '本月新增 684 张')}
      ${adminMetric('成品资产', '31,284', 'archive', '全部由渠道交付确认后归档')}
      ${adminMetric('存储用量', '1.84 TB', 'hard-drive', '总容量 3 TB')}
      ${adminMetric('最近备份', '02:30', 'database-backup', '今天 · 已完成')}
    </section>
    <div class="admin-two-col">
      ${adminPanel('NAS 连接', '源图读取与成品回写', `<div class="admin-config-form"><label><span>连接方式</span><strong>SMB / CIFS</strong></label><label><span>服务器地址</span><code>尚未配置</code></label><label><span>源图目录</span><code>/products/source</code></label><label><span>成品目录</span><code>/products/ai-output</code></label></div>`, `<button class="admin-link-btn" data-admin-action="configure-nas">配置</button>`)}
      ${adminPanel('归档策略', '审核通过后的自动处理', `<div class="admin-config-form"><label><span>目录结构</span><strong>年份 / 季节 / SKU / 图片类型</strong></label><label><span>文件命名</span><code>SKU_TYPE_CHANNEL_INDEX</code></label><label><span>版本保留</span><strong>保留全部审核版本</strong></label><label><span>删除策略</span><strong>进入回收站，30 天后清理</strong></label></div>`, `<button class="admin-link-btn" data-admin-action="edit-archive">编辑</button>`)}
    </div>
    ${adminPanel('存储分布', '按资产类型统计', `<div class="admin-storage-bars">${[['商品原图', 34, '628 GB'], ['AI 候选图', 39, '718 GB'], ['审核成品', 21, '386 GB'], ['模板与品牌资产', 6, '108 GB']].map(item => `<div><span>${item[0]}</span><div><i style="width:${item[1]}%"></i></div><strong>${item[2]}</strong></div>`).join('')}</div>`)}`;
}

function renderAdminLogs() {
  const modules = ['全部模块', '成员权限', '渠道配置', '模型配置', '模板治理', '品牌治理', '任务治理', '审核策略'];
  const shown = adminState.logFilter === '全部模块' ? adminLogs : adminLogs.filter(log => log[2] === adminState.logFilter);
  adminRoot.innerHTML = `
    ${adminPageHeader('操作日志', '追踪管理配置与关键治理操作', `<button class="btn" data-admin-action="log-policy"><i data-lucide="shield-check"></i>保留策略</button><button class="btn btn-primary" data-admin-action="export-logs"><i data-lucide="download"></i>导出日志</button>`)}
    <div class="admin-toolbar"><label class="admin-table-search"><i data-lucide="search"></i><input id="log-search" placeholder="搜索操作人或对象" /></label><select id="log-filter" class="filter-select">${modules.map(module => `<option ${adminState.logFilter === module ? 'selected' : ''}>${module}</option>`).join('')}</select><select class="filter-select"><option>最近 7 天</option><option>最近 30 天</option></select></div>
    ${adminPanel('审计记录', `显示 ${shown.length} 条演示记录`, `<div class="admin-data-table log-admin-table"><div class="admin-data-head"><span>时间</span><span>操作人</span><span>模块</span><span>操作内容</span><span>对象 / 结果</span></div>${shown.map(log => `<div class="admin-data-row"><span>${log[0]}</span><span>${log[1]}</span><span>${adminStatus(log[2])}</span><span>${log[3]}</span><span>${log[4]}</span></div>`).join('')}</div>`)}`;
}

function renderAdminMonitor() {
  adminRoot.innerHTML = `
    ${adminPageHeader('系统监控', '查看服务健康、任务队列、调用质量与异常事件', `<button class="btn" data-admin-action="refresh-monitor"><i data-lucide="refresh-cw"></i>刷新</button><button class="btn btn-primary" data-admin-action="alert-settings"><i data-lucide="bell-ring"></i>告警设置</button>`)}
    <div class="admin-monitor-status"><span><i data-lucide="circle-check"></i></span><div><strong>所有核心服务运行正常</strong><p>最后检查：刚刚 · 演示环境</p></div><small>Uptime 99.94%</small></div>
    <section class="admin-metric-grid">
      ${adminMetric('任务队列延迟', '32ms', 'timer', '正常范围')}
      ${adminMetric('模型平均响应', '428ms', 'cpu', '较昨日 -8%')}
      ${adminMetric('生成成功率', '97.9%', 'badge-check', '近 24 小时')}
      ${adminMetric('未处理告警', '01', 'triangle-alert', 'NAS 尚未配置', 'is-warning')}
    </section>
    <div class="admin-two-col monitor-grid">
      ${adminPanel('服务状态', '最近 5 分钟', `<div class="admin-health-list">${adminHealthRow('前端演示门户', '静态页面服务', '18ms', '健康')}${adminHealthRow('任务编排服务', '生成与审核状态机', '32ms', '健康')}${adminHealthRow('图像生成服务', 'Seedream 5.0 Lite', '428ms', '健康')}${adminHealthRow('资产存储服务', '素材索引与归档', '54ms', '健康')}${adminHealthRow('NAS 同步服务', '外部存储连接', '未连接', '待配置')}</div>`)}
      ${adminPanel('近 24 小时调用趋势', '按小时统计的模型调用量', `<div class="admin-mini-chart">${[28,35,31,42,48,55,62,58,70,83,75,68].map((height, index) => `<span style="height:${height}%" title="${index * 2}:00"></span>`).join('')}</div><div class="admin-chart-legend"><span>00:00</span><span>12:00</span><span>现在</span></div>`)}
    </div>
    ${adminPanel('最近事件', '仅显示需要关注的系统事件', `<div class="admin-event-list"><div><i data-lucide="triangle-alert"></i><span><strong>NAS 同步服务未配置</strong><small>不影响当前手动上传模式</small></span><time>持续</time></div><div><i data-lucide="rotate-ccw"></i><span><strong>异常任务自动重试成功</strong><small>KID-AI-0717-16 · 渠道规格适配</small></span><time>今天 14:09</time></div><div><i data-lucide="circle-check"></i><span><strong>模型连接测试通过</strong><small>响应时间 428ms</small></span><time>昨天 18:42</time></div></div>`)}`;
}

function renderAdmin() {
  adminBreadcrumb.textContent = adminViewNames[adminState.view];
  document.querySelectorAll('[data-admin-view]').forEach(button => button.classList.toggle('is-active', button.dataset.adminView === adminState.view));
  const renderers = {
    overview: renderAdminOverview,
    members: renderAdminMembers,
    channels: renderAdminChannels,
    workflows: renderAdminWorkflows,
    models: renderAdminModels,
    brand: renderAdminBrand,
    'brand-products': renderAdminBrandProducts,
    templates: renderAdminTemplates,
    storage: renderAdminStorage,
    logs: renderAdminLogs,
    monitor: renderAdminMonitor
  };
  renderers[adminState.view]();
  adminRefreshIcons();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setAdminView(view) {
  if (!adminViewNames[view]) return;
  adminState.view = view;
  renderAdmin();
}

function adminToast(message, icon = 'circle-check') {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i data-lucide="${icon}"></i><span>${message}</span>`;
  adminToastRegion.appendChild(toast);
  adminRefreshIcons();
  window.setTimeout(() => toast.remove(), 2800);
}

function openAdminModal(title, description, content, primary = '保存设置', formContext = null) {
  pendingAdminForm = formContext;
  adminModalRoot.innerHTML = `<div class="modal-backdrop" data-admin-action="close-modal"><section class="modal admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-modal-title" data-admin-modal><div class="modal-head"><div><h2 id="admin-modal-title">${title}</h2><p>${description}</p></div><button class="modal-close" data-admin-action="close-modal" title="关闭"><i data-lucide="x"></i></button></div><div class="modal-body">${content}<div class="modal-foot"><button class="btn" data-admin-action="close-modal">取消</button><button class="btn btn-primary" data-admin-action="save-modal"><i data-lucide="save"></i>${primary}</button></div></div></section></div>`;
  adminRefreshIcons();
}

function saveAdminForm() {
  if (!pendingAdminForm) {
    persistAdmin('后台', '保存治理配置', adminViewNames[adminState.view]);
    return true;
  }
  const value = id => document.getElementById(id)?.value.trim() || '';
  const now = '刚刚';
  if (pendingAdminForm.kind === 'channel') {
    const name = value('admin-channel-name');
    if (!name) return adminToast('请填写渠道名称', 'info');
    const current = adminChannels.find(item => item.id === pendingAdminForm.id);
    const next = current || { id: `channel-user-${Date.now()}`, mark: name.slice(0, 1), status: '草稿' };
    Object.assign(next, { name, spec: `${value('admin-channel-ratio')} · 最低 ${value('admin-channel-width')} × ${value('admin-channel-height')}`, rules: value('admin-channel-rules'), updated: now });
    if (!current) adminChannels.push(next);
    persistAdmin('后台', current ? '更新渠道规格' : '新增渠道规格', next.name, { channelId: next.id, status: next.status });
  }
  if (pendingAdminForm.kind === 'workflow') {
    const name = value('admin-workflow-name');
    if (!name) return adminToast('请填写工作流名称', 'info');
    const current = adminWorkflows.find(item => item.id === pendingAdminForm.id);
    const next = current || { id: `workflow-user-${Date.now()}`, status: '草稿', tasks: 0, owner: adminCurrentUser.name, nodes: ['源图质检', 'AI 生成', '生成渠道包', '自动归档'] };
    Object.assign(next, { name, type: value('admin-workflow-type') || '主图', exceptionPolicy: value('admin-workflow-policy'), archiveRule: '交付确认后自动归档' });
    if (!current) adminWorkflows.push(next);
    persistAdmin('后台', current ? '更新工作流' : '新增工作流', next.name, { workflowId: next.id, status: next.status });
  }
  if (pendingAdminForm.kind === 'template') {
    const name = value('admin-template-name');
    if (!name) return adminToast('请填写模板名称', 'info');
    const current = adminTemplates.find(item => item.id === pendingAdminForm.id);
    const next = current || { id: `template-user-${Date.now()}`, image: adminImages.lime, status: '草稿', usage: 0, owner: adminCurrentUser.name };
    const selectedIds = kind => [...document.querySelectorAll(`input[name="admin-template-${kind}"]:checked`)].map(input => input.value);
    Object.assign(next, { name, type: value('admin-template-type') || '主图', prompt: value('admin-template-prompt'), negativePrompt: value('admin-template-negative-prompt'), modelIds: selectedIds('model'), poseIds: selectedIds('pose'), sceneIds: selectedIds('scene'), updated: now });
    if (!current) adminTemplates.push(next);
    persistAdmin('后台', current ? '更新模板草稿' : '新增模板草稿', next.name, { templateId: next.id, status: next.status });
  }
  if (pendingAdminForm.kind === 'brand-product') {
    const name = value('admin-brand-product-name');
    const sku = value('admin-brand-product-sku');
    if (!name || !sku) return adminToast('请填写商品名称和 SKU', 'info');
    const duplicated = adminBrandProducts.find(item => item.sku === sku && item.id !== pendingAdminForm.id);
    if (duplicated) return adminToast('SKU 已存在，请使用唯一 SKU', 'info');
    const current = adminBrandProducts.find(item => item.id === pendingAdminForm.id);
    const next = current || { id: `product-user-${Date.now()}`, sourceIds: [], status: '草稿' };
    const image = pendingAdminForm.uploadedImage || value('admin-brand-product-image') || current?.image || adminImages.knitTop;
    Object.assign(next, {
      name,
      sku,
      color: value('admin-brand-product-color'),
      category: value('admin-brand-product-category'),
      season: value('admin-brand-product-season'),
      image,
      status: value('admin-brand-product-status') || '草稿',
      sourceIds: [`source-${next.id}-front`],
      updated: now
    });
    if (!current) adminBrandProducts.unshift(next);
    persistAdmin('品牌资产库', current ? '更新品牌单品' : '新增品牌单品', next.sku, { productId: next.id, status: next.status });
  }
  return true;
}

function openMemberModal(memberId) {
  const member = adminMembers.find(item => item.id === memberId);
  openAdminModal(member ? `编辑成员 · ${member.name}` : '邀请成员', member ? '调整角色、权限范围与账号状态' : '创建新的工作空间成员', `<form class="form-grid"><div class="form-field"><label>姓名</label><input value="${member?.name || ''}" placeholder="成员姓名" /></div><div class="form-field"><label>角色</label><select><option ${member?.role === '运营' ? 'selected' : ''}>运营</option><option ${member?.role === '模板管理员' ? 'selected' : ''}>模板管理员</option><option ${member?.role === '超级管理员' ? 'selected' : ''}>超级管理员</option></select></div><div class="form-field full"><label>权限范围</label><div class="admin-check-grid">${['创建任务', '渠道交付', '成品资产', '模板中心', '品牌规范', '数据看板', '系统治理'].map((label, index) => `<label><input type="checkbox" ${index < 4 ? 'checked' : ''} /><span>${label}</span></label>`).join('')}</div></div></form>`, member ? '保存成员' : '发送邀请');
}

function adminTemplateAssetChecks(kind, selectedIds = []) {
  const selected = new Set(selectedIds);
  return `<div class="admin-asset-checks">${adminTemplateAssetOptions[kind].map(([id, label]) => `<label><input type="checkbox" name="admin-template-${kind}" value="${id}" ${selected.has(id) ? 'checked' : ''} /><span>${label}</span></label>`).join('')}</div>`;
}

function openChannelModal(channelId) {
  const channel = adminChannels.find(item => item.id === channelId);
  const spec = channel?.spec || '1:1 · 最低 800 × 800 px';
  const ratio = (spec.match(/(1:1|3:4|4:3|16:9)/) || ['1:1'])[0];
  const dimensions = spec.match(/(\d+)\s*[×x]\s*(\d+)/) || ['800 × 800', '800', '800'];
  openAdminModal(channel ? `编辑渠道 · ${channel.name}` : '新增渠道', '配置画布尺寸、安全区与导出命名', `<form class="form-grid"><div class="form-field"><label for="admin-channel-name">渠道名称</label><input id="admin-channel-name" value="${channel?.name || ''}" placeholder="例如：唯品会" /></div><div class="form-field"><label for="admin-channel-ratio">默认比例</label><select id="admin-channel-ratio">${['1:1', '3:4', '4:3', '16:9'].map(item => `<option ${item === ratio ? 'selected' : ''}>${item}</option>`).join('')}</select></div><div class="form-field"><label for="admin-channel-width">最小宽度</label><input id="admin-channel-width" value="${dimensions[1]} px" /></div><div class="form-field"><label for="admin-channel-height">最小高度</label><input id="admin-channel-height" value="${dimensions[2]} px" /></div><div class="form-field full"><label for="admin-channel-rules">校验规则</label><textarea id="admin-channel-rules">${channel?.rules || '主体完整性、安全区、文件大小和命名检查'}</textarea></div></form>`, channel ? '保存渠道' : '创建渠道', { kind: 'channel', id: channel?.id });
}

function openWorkflowModal(workflowId) {
  const flow = adminWorkflows.find(item => item.id === workflowId);
  const policies = ['自动重试 1 次，失败后转人工', '立即转人工', '终止任务并通知管理员'];
  openAdminModal(flow ? `编辑工作流 · ${flow.name}` : '创建工作流', '配置自动生成、渠道交付与归档的系统节点', `<form class="form-grid"><div class="form-field"><label for="admin-workflow-name">工作流名称</label><input id="admin-workflow-name" value="${flow?.name || '新生产工作流'}" /></div><div class="form-field"><label for="admin-workflow-type">图片类型</label><select id="admin-workflow-type">${['白底图', '主图', '详情图', '场景图'].map(item => `<option ${item === flow?.type ? 'selected' : ''}>${item}</option>`).join('')}</select></div><div class="form-field full"><label>节点预览</label><div class="admin-modal-flow">${(flow?.nodes || ['源图质检', 'AI 生成', '生成渠道包', '自动归档']).map(node => `<span>${node}</span>`).join('<i data-lucide="arrow-right"></i>')}</div></div><div class="form-field full"><label for="admin-workflow-policy">异常策略</label><select id="admin-workflow-policy">${policies.map(item => `<option ${item === flow?.exceptionPolicy ? 'selected' : ''}>${item}</option>`).join('')}</select></div></form>`, flow ? '保存工作流' : '创建工作流', { kind: 'workflow', id: flow?.id });
}

function openBrandProductModal(productId) {
  const product = adminBrandProducts.find(item => item.id === productId);
  const imageOptions = [
    ['knitTop', '奶油白针织上衣'],
    ['cargoBottom', '橄榄绿工装长裤'],
    ['quiltedVest', '海军蓝轻薄马甲'],
    ['knitScarf', '酒红羊毛围巾']
  ];
  const customImage = product?.image && !imageOptions.some(([key]) => adminImages[key] === product.image);
  openAdminModal(product ? `编辑单品 · ${product.name}` : '新增品牌单品', '上传或选择商品正面源图；已启用单品将显示在生产端的商品 / SKU 选择器中', `<form class="form-grid"><div class="form-field"><label for="admin-brand-product-name">商品名称</label><input id="admin-brand-product-name" value="${product?.name || ''}" placeholder="例如：儿童轻暖羽绒马甲" /></div><div class="form-field"><label for="admin-brand-product-sku">SKU</label><input id="admin-brand-product-sku" value="${product?.sku || ''}" placeholder="例如：XZF-KID-26001-GN" /></div><div class="form-field"><label for="admin-brand-product-color">颜色</label><input id="admin-brand-product-color" value="${product?.color || ''}" placeholder="例如：松石绿" /></div><div class="form-field"><label for="admin-brand-product-category">商品品类</label><input id="admin-brand-product-category" value="${product?.category || '儿童羽绒服'}" /></div><div class="form-field"><label for="admin-brand-product-season">季节</label><input id="admin-brand-product-season" value="${product?.season || '2026 秋冬'}" /></div><div class="form-field"><label for="admin-brand-product-status">生产端状态</label><select id="admin-brand-product-status">${['已启用', '草稿', '已停用'].map(item => `<option ${item === (product?.status || '草稿') ? 'selected' : ''}>${item}</option>`).join('')}</select></div><div class="form-field full"><label for="admin-brand-product-image">商品正面源图</label><div class="admin-product-source"><img id="admin-brand-product-preview" src="${product?.image || adminImages.lime}" alt="商品源图预览" /><div><select id="admin-brand-product-image">${customImage ? `<option value="${product.image}" selected>当前已上传源图</option>` : ''}${imageOptions.map(([key, label]) => `<option value="${adminImages[key]}" ${adminImages[key] === product?.image || (!product && key === 'lime') ? 'selected' : ''}>${label}</option>`).join('')}</select><label class="admin-file-input"><i data-lucide="upload-cloud"></i><span>上传本地图片</span><input id="admin-brand-product-upload" type="file" accept="image/png,image/jpeg,image/webp" /></label><small>支持 JPG、PNG、WEBP。上传图片会作为本单品的默认真实性源图保存。</small></div></div></div></form>`, product ? '保存单品' : '新增单品', { kind: 'brand-product', id: product?.id });
}

document.querySelector('.admin-sidebar').addEventListener('click', event => {
  const nav = event.target.closest('[data-admin-view]');
  if (nav) setAdminView(nav.dataset.adminView);
});

document.addEventListener('click', event => {
  const target = event.target.closest('[data-admin-action]');
  if (!target) return;
  const action = target.dataset.adminAction;
  if (action === 'close-modal' && event.target.closest('[data-admin-modal]') && !event.target.closest('.modal-close') && !event.target.closest('.modal-foot')) return;
  if (action === 'close-modal') { pendingAdminForm = null; adminModalRoot.innerHTML = ''; return; }
  if (action === 'save-modal') {
    const saved = saveAdminForm();
    if (saved === false) return adminToast('配置已保存', 'save');
    pendingAdminForm = null;
    adminModalRoot.innerHTML = '';
    renderAdmin();
    return adminToast('配置已保存并同步到生产端', 'save');
  }
  if (action === 'go-view') return setAdminView(target.dataset.view);
  if (action === 'go-monitor') return setAdminView('monitor');
  if (action === 'member-role') { adminState.memberRole = target.dataset.role; return setAdminView('members'); }
  if (action === 'channel-filter') { adminState.channelFilter = target.dataset.filter; return renderAdmin(); }
  if (action === 'template-filter') { adminState.templateFilter = target.dataset.filter; return renderAdmin(); }
  if (action === 'brand-product-category') { adminState.brandProductCategory = target.dataset.category || '全部类型'; return renderAdmin(); }
  if (action === 'brand-product-filter') { adminState.brandProductFilter = target.dataset.filter; return renderAdmin(); }
  if (action === 'brand-product-reset-filters') { adminState.brandProductCategory = '全部类型'; adminState.brandProductFilter = '全部状态'; return renderAdmin(); }
  if (action === 'select-workflow') { adminState.selectedWorkflow = target.dataset.id; return renderAdmin(); }
  if (action === 'invite-member') return openMemberModal();
  if (action === 'edit-member') return openMemberModal(target.dataset.id);
  if (action === 'new-channel') return openChannelModal();
  if (action === 'edit-channel') return openChannelModal(target.dataset.id);
  if (action === 'new-workflow') return openWorkflowModal();
  if (action === 'edit-workflow') return openWorkflowModal(target.dataset.id);
  if (action === 'new-brand-product') return openBrandProductModal();
  if (action === 'edit-brand-product') return openBrandProductModal(target.dataset.id);
  if (action === 'toggle-brand-product') {
    const product = adminBrandProducts.find(item => item.id === target.dataset.id);
    if (!product) return;
    product.status = product.status === '已启用' ? '已停用' : '已启用';
    product.updated = '刚刚';
    persistAdmin('品牌资产库', `${product.status === '已启用' ? '启用' : '停用'}品牌单品`, product.sku, { productId: product.id, status: product.status });
    renderAdmin();
    return adminToast(`${product.sku} 已${product.status === '已启用' ? '同步到生产端' : '从生产端下线'}`, 'package-check');
  }
  if (action === 'toggle-channel') {
    const channel = adminChannels.find(item => item.id === target.dataset.id);
    if (!channel) return;
    channel.status = channel.status === '已启用' ? '已停用' : '已启用';
    channel.updated = '刚刚';
    persistAdmin('后台', `${channel.status === '已启用' ? '启用' : '停用'}渠道`, channel.name, { channelId: channel.id, status: channel.status });
    renderAdmin();
    return adminToast(`${channel.name}已${channel.status === '已启用' ? '启用' : '停用'}`, 'power');
  }
  if (action === 'toggle-workflow') {
    const workflow = adminWorkflows.find(item => item.id === target.dataset.id);
    if (!workflow) return;
    workflow.status = workflow.status === '已启用' ? '已停用' : '已启用';
    persistAdmin('后台', `${workflow.status === '已启用' ? '启用' : '停用'}工作流`, workflow.name, { workflowId: workflow.id, status: workflow.status });
    renderAdmin();
    return adminToast(`${workflow.name}已${workflow.status === '已启用' ? '启用' : '停用'}，生产端字段将同步更新`, 'workflow');
  }
  if (action === 'toggle-template') {
    const template = adminTemplates.find(item => item.id === target.dataset.id);
    if (!template) return;
    template.status = template.status === '已启用' ? '草稿' : '已启用';
    template.updated = '刚刚';
    persistAdmin('后台', `${template.status === '已启用' ? '启用' : '转为草稿'}模板`, template.name, { templateId: template.id, status: template.status });
    renderAdmin();
    return adminToast(`${template.name}已${template.status === '已启用' ? '同步到生产端' : '从生产端下线'}`, 'layers-3');
  }
  if (action === 'test-model' || action === 'test-channel' || action === 'test-storage') return adminToast(action === 'test-model' ? '模型服务连接正常，响应 428ms' : action === 'test-storage' ? '本地存储连接正常，NAS 尚未配置' : '渠道规格校验通过', 'plug-zap');
  if (action === 'edit-model') return openAdminModal('编辑模型连接', '密钥不会显示在浏览器页面中', `<form class="form-grid"><div class="form-field full"><label>API Endpoint</label><input value="https://ark.cn-beijing.volces.com/api/plan/v3/images/generations" /></div><div class="form-field full"><label>API Key 环境变量</label><input value="ARK_IMAGE_API_KEY" readonly /></div><div class="form-field"><label>默认模型</label><input value="doubao-seedream-5.0-lite" /></div><div class="form-field"><label>超时时间</label><input value="120 秒" /></div></form>`);
  if (action === 'edit-brand') return openAdminModal('编辑品牌规则', '调整后影响所有新创建的任务', `<form class="form-grid"><div class="form-field full"><label>商品真实性规则</label><textarea>保护商品颜色、面料纹理、帽型、拉链、口袋、袖口和下摆。</textarea></div><div class="form-field full"><label>高风险规则</label><textarea>出现儿童人物、价格、促销文字或功能宣称时必须进入人工审核。</textarea></div></form>`);
  if (action === 'configure-nas') return openAdminModal('配置 NAS', '连接企业内部商品原图与成品目录', `<form class="form-grid"><div class="form-field"><label>连接协议</label><select><option>SMB / CIFS</option><option>NFS</option></select></div><div class="form-field"><label>服务器地址</label><input placeholder="192.168.1.100" /></div><div class="form-field full"><label>源图目录</label><input value="/products/source" /></div><div class="form-field full"><label>成品目录</label><input value="/products/ai-output" /></div></form>`, '保存连接');
  if (action === 'new-template' || action === 'edit-template') {
    const template = adminTemplates.find(item => item.id === target.dataset.id);
    return openAdminModal(action === 'new-template' ? '创建模板' : `编辑模板 · ${template?.name || ''}`, '模板将绑定图片类型与可用拍摄资产；生产端仅显示这些已配置选项', `<form class="form-grid"><div class="form-field"><label for="admin-template-name">模板名称</label><input id="admin-template-name" value="${template?.name || '儿童羽绒服标准主图'}" /></div><div class="form-field"><label for="admin-template-type">图片类型</label><select id="admin-template-type">${['主图', '白底图', '模特图', '详情图', '场景图'].map(item => `<option ${item === template?.type ? 'selected' : ''}>${item}</option>`).join('')}</select></div><div class="form-field full"><label for="admin-template-prompt">正向提示词</label><textarea id="admin-template-prompt">${template?.prompt || '保持商品结构、颜色与纹理；主体居中；预留渠道安全区。'}</textarea></div><div class="form-field full"><label for="admin-template-negative-prompt">禁止项</label><textarea id="admin-template-negative-prompt">${template?.negativePrompt || '禁止改变商品颜色、版型、Logo、拉链、口袋和绗线；禁止生成价格、促销文字和未经确认的功能宣称。'}</textarea></div><div class="form-field full"><label>可用欧美童模</label>${adminTemplateAssetChecks('model', template?.modelIds)}</div><div class="form-field full"><label>可用姿势资产</label>${adminTemplateAssetChecks('pose', template?.poseIds)}</div><div class="form-field full"><label>可用场景资产</label>${adminTemplateAssetChecks('scene', template?.sceneIds)}</div></form>`, '保存草稿', { kind: 'template', id: template?.id });
  }
  if (action === 'publish-brand') return adminToast('品牌规范发布流程已创建，等待管理员确认', 'send');
  if (action === 'refresh-monitor') { renderAdmin(); return adminToast('监控数据已刷新', 'refresh-cw'); }
  const messages = {
    notifications: '3 条系统通知：1 个治理待办，2 条配置变更',
    'export-snapshot': '治理快照已生成（Demo）',
    'export-members': '成员清单已导出（Demo）',
    'role-settings': '角色权限矩阵已打开（Demo）',
    'import-channel': '渠道规格导入入口已打开（Demo）',
    'brand-product-import': '请通过“新增单品”上传或选择商品源图（Demo）',
    'workflow-versions': '工作流版本记录已打开（Demo）',
    'model-logs': '模型调用日志已打开（Demo）',
    'edit-budget': '用量预算设置已打开（Demo）',
    'brand-versions': '品牌规范版本记录已打开（Demo）',
    'upload-brand': '品牌资产上传入口已打开（Demo）',
    'template-audit': '模板治理审计完成，发现 2 个草稿',
    'storage-logs': '存储同步日志已打开（Demo）',
    'edit-archive': '归档策略已进入编辑模式（Demo）',
    'log-policy': '日志默认保留 180 天',
    'export-logs': '操作日志已导出（Demo）',
    'alert-settings': '系统告警设置已打开（Demo）'
  };
  if (messages[action]) adminToast(messages[action]);
});

document.addEventListener('change', event => {
  if (event.target.id === 'member-role-filter') { adminState.memberRole = event.target.value; renderAdmin(); }
  if (event.target.id === 'log-filter') { adminState.logFilter = event.target.value; renderAdmin(); }
  if (event.target.id === 'admin-brand-product-image') {
    const preview = document.getElementById('admin-brand-product-preview');
    if (preview) preview.src = event.target.value;
  }
  if (event.target.id === 'admin-brand-product-upload') {
    const file = event.target.files?.[0];
    if (!file || !pendingAdminForm || pendingAdminForm.kind !== 'brand-product') return;
    const reader = new FileReader();
    reader.onload = () => {
      pendingAdminForm.uploadedImage = String(reader.result || '');
      const preview = document.getElementById('admin-brand-product-preview');
      if (preview) preview.src = pendingAdminForm.uploadedImage;
      adminToast('商品源图已载入，保存单品后将同步到生产端', 'image');
    };
    reader.readAsDataURL(file);
  }
});

document.getElementById('admin-global-search').addEventListener('keydown', event => {
  if (event.key !== 'Enter') return;
  const term = event.currentTarget.value.trim();
  if (!term) return adminToast('请输入搜索内容', 'info');
  setAdminView('logs');
  adminToast(`正在操作日志中查找“${term}”`, 'search');
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && adminModalRoot.innerHTML) adminModalRoot.innerHTML = '';
});

renderAdmin();
}
