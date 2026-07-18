const root = document.getElementById('view-root');
const modalRoot = document.getElementById('modal-root');
const toastRegion = document.getElementById('toast-region');
const breadcrumb = document.getElementById('breadcrumb-current');

const images = {
  lime: './assets/products/jacket-lime.jpg',
  blue: './assets/products/jacket-cobalt.jpg',
  coral: './assets/products/jacket-coral.jpg',
  night: './assets/products/jacket-night.jpg',
  scene: './assets/scenes/snow-scene.jpg'
};

const viewNames = {
  dashboard: '工作台',
  tasks: '任务中心',
  create: '新建任务',
  review: '审核中心',
  assets: '成品资产',
  templates: '模板中心',
  brand: '品牌规范',
  analytics: '数据看板',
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
  { id: 'tpl-02', image: images.scene, title: '雪地场景主图 01', description: '冷调雪景、商品主体保护与渠道安全留白', usage: 124, status: '已启用', type: '主图' },
  { id: 'tpl-03', image: images.night, title: '商品细节特写 03', description: '面料、拉链、绗线与帽型局部放大', usage: 98, status: '已启用', type: '详情图' },
  { id: 'tpl-04', image: images.coral, title: '保暖卖点详情 03', description: '模块化卖点区、参数位与商品细节组合', usage: 76, status: '已启用', type: '详情图' },
  { id: 'tpl-05', image: images.lime, title: '全渠道比例适配', description: '1:1、3:4、4:3 与 16:9 智能扩图', usage: 215, status: '草稿', type: '尺寸适配' },
  { id: 'tpl-06', image: images.coral, title: '上新活动主图 02', description: '活动信息位、卖点留白与受控背景替换', usage: 61, status: '草稿', type: '活动图' }
];

const taskItems = [
  { id: 'task-0717-024', batch: 'KID-AI-0717-24', name: '青柠绿轻量羽绒服雪地场景', sku: 'XZF-KID-25031-GN', image: images.lime, outputImage: images.lime, type: '场景主图', channel: '天猫旗舰店', status: '生成中', progress: 68, outputs: '4 / 6', owner: '许言', created: '今天 14:32', updated: '2 分钟前', template: '雪地场景主图 01', model: 'Doubao Seedream 5.0 Lite', note: '保留商品版型、青柠色与面料纹理，生成冬季雪地陈列场景。' },
  { id: 'task-0717-023', batch: 'KID-AI-0717-23', name: '湖蓝三防款全渠道白底图', sku: 'XZF-KID-25028-BL', image: images.blue, outputImage: images.blue, type: '白底图', channel: '全渠道适配', status: '生成中', progress: 36, outputs: '3 / 8', owner: '系统', created: '今天 14:18', updated: '5 分钟前', template: '标准白底图 02', model: 'Doubao Seedream 5.0 Lite', note: '保持商品色彩，统一纯白背景、阴影和主体占比。' },
  { id: 'task-0717-021', batch: 'KID-AI-0717-21', name: '青柠绿轻量款场景主图审核', sku: 'XZF-KID-25031-GN', image: images.lime, outputImage: images.scene, type: '场景主图', channel: '天猫旗舰店', status: '待审核', progress: 100, outputs: '6 / 6', owner: '林知夏', created: '今天 13:46', updated: '12 分钟前', template: '雪地场景主图 01', model: 'Doubao Seedream 5.0 Lite', note: '机器质检已通过，等待视觉真实性复核。' },
  { id: 'task-0717-020', batch: 'KID-AI-0717-20', name: '湖蓝三防款标准白底图审核', sku: 'XZF-KID-25028-BL', image: images.blue, outputImage: images.blue, type: '白底图', channel: '京东自营', status: '待审核', progress: 100, outputs: '8 / 8', owner: '林知夏', created: '今天 13:31', updated: '28 分钟前', template: '标准白底图 02', model: 'Doubao Seedream 5.0 Lite', note: '自动抠图与主体完整性检查已完成。' },
  { id: 'task-0717-019', batch: 'KID-AI-0717-19', name: '珊瑚红短款保暖详情模块', sku: 'XZF-KID-25019-RD', image: images.coral, outputImage: images.coral, type: '详情图', channel: '抖音商城', status: '待审核', progress: 100, outputs: '5 / 5', owner: '林知夏', created: '今天 13:08', updated: '43 分钟前', template: '保暖卖点详情 03', model: 'Doubao Seedream 5.0 Lite', note: '模块化展示蓬松度、面料和锁温结构。' },
  { id: 'task-0717-018', batch: 'KID-AI-0717-18', name: '曜石黑机能款主图变体', sku: 'XZF-KID-25044-BK', image: images.night, outputImage: images.scene, type: '主图变体', channel: '全渠道适配', status: '待审核', progress: 100, outputs: '4 / 4', owner: '林知夏', created: '今天 12:42', updated: '1 小时前', template: '暗色陈列 01', model: 'Doubao Seedream 5.0 Lite', note: '深色商品轮廓增强，禁止改变辅料和帽型。' },
  { id: 'task-0717-017', batch: 'KID-AI-0717-17', name: '湖蓝款正面标准照归档', sku: 'XZF-KID-25028-BL', image: images.blue, outputImage: images.blue, type: '白底图', channel: '天猫旗舰店', status: '已完成', progress: 100, outputs: '8 / 8', owner: '周屿', created: '今天 11:26', updated: '今天 12:04', template: '标准白底图 02', model: 'Doubao Seedream 5.0 Lite', note: '已审核通过并归档至成品资产库。' },
  { id: 'task-0717-016', batch: 'KID-AI-0717-16', name: '珊瑚红活动主图渠道适配', sku: 'XZF-KID-25019-RD', image: images.coral, outputImage: images.coral, type: '活动图', channel: '京东自营', status: '异常', progress: 47, outputs: '2 / 6', owner: '系统', created: '今天 10:54', updated: '今天 11:07', template: '上新活动主图 02', model: 'Doubao Seedream 5.0 Lite', note: '任务在渠道规格适配阶段中断。', error: '渠道安全区校验失败：商品下摆超出京东主图安全区域。' }
];

const productionStore = window.FlyKidStore;
const productCatalog = productionStore ? productionStore.get('products', [
  { id: 'product-lime', sku: 'XZF-KID-25031-GN', name: '轻量连帽羽绒服', color: '青柠绿', category: '儿童羽绒服', season: '2026 秋冬', image: images.lime },
  { id: 'product-blue', sku: 'XZF-KID-25028-BL', name: '儿童三防羽绒服', color: '湖蓝', category: '儿童羽绒服', season: '2026 秋冬', image: images.blue },
  { id: 'product-coral', sku: 'XZF-KID-25019-RD', name: '蓬松保暖短款', color: '珊瑚红', category: '儿童羽绒服', season: '2026 秋冬', image: images.coral },
  { id: 'product-night', sku: 'XZF-KID-25044-BK', name: '户外机能羽绒服', color: '曜石黑', category: '儿童羽绒服', season: '2026 秋冬', image: images.night }
]) : [];

function replaceWithStored(namespace, target) {
  if (!productionStore) return;
  const stored = productionStore.get(namespace, target);
  target.splice(0, target.length, ...stored);
}

replaceWithStored('tasks', taskItems);
replaceWithStored('reviews', reviewItems);
replaceWithStored('assets', assetItems);
replaceWithStored('productionTemplates', templateItems);

taskItems.forEach(task => {
  const product = productCatalog.find(item => item.sku === task.sku) || productCatalog[0];
  task.productId ||= product?.id || 'product-lime';
  task.sourceIds ||= [`source-${task.productId}`];
  task.ratio ||= task.type === '详情图' ? '3:4' : '1:1';
  task.dimensions ||= task.ratio === '3:4' ? '1500 × 2000 px' : '2000 × 2000 px';
  task.candidateCount ||= Number(task.outputs?.split('/')[1]?.trim()) || 6;
  task.workflow ||= task.type === '白底图' ? '标准白底图生产' : task.type === '详情图' ? '详情图模块生产' : '全渠道主图变体';
  task.priority ||= '普通';
  task.reviewPolicy ||= '机器质检后人工审核';
  task.archiveRule ||= '审核通过后自动归档';
  task.prompt ||= task.note;
  task.negativePrompt ||= '禁止改变商品颜色、版型、Logo、拉链、口袋和绗线。';
  task.events ||= [{ title: '任务已创建，源图校验通过', time: task.created, state: 'is-done' }];
});

reviewItems.forEach(review => {
  const linkedTask = taskItems.find(task => task.id === review.taskId);
  review.batch ||= linkedTask?.batch || '';
  review.snapshot ||= linkedTask ? taskFieldSnapshot(linkedTask) : {};
  review.machineScore ||= linkedTask?.consistency || 94;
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
  asset.machineScore ||= 92 + (index % 5);
  asset.approvedBy ||= '林知夏';
  asset.approvedAt ||= asset.time;
  asset.approvalStatus ||= '审核通过';
  asset.deliveryStatus ||= ['待交付', '已交付', '待交付', '已归档', '已交付', '待交付', '已归档', '待交付'][index] || '待交付';
  asset.format ||= 'JPG';
});

function persistProduction(module, action, target, details = {}) {
  if (!productionStore) return;
  productionStore.set('tasks', taskItems);
  productionStore.set('reviews', reviewItems);
  productionStore.set('assets', assetItems);
  productionStore.set('productionTemplates', templateItems);
  if (action) productionStore.record(module, action, target, details);
}

function configuredChannels() {
  const fallback = ['天猫旗舰店', '京东自营', '抖音商城', '全渠道适配'];
  if (!productionStore) return fallback;
  const configured = productionStore.get('adminChannels', []);
  const enabled = configured.filter(channel => channel.status === '已启用').map(channel => channel.name);
  return enabled.length ? enabled : fallback;
}

function configuredWorkflows() {
  const fallback = ['标准白底图生产', '全渠道主图变体', '详情图模块生产', '冬季场景主图'];
  if (!productionStore) return fallback;
  const configured = productionStore.get('adminWorkflows', []);
  const enabled = configured.filter(flow => flow.status === '已启用').map(flow => flow.name);
  return enabled.length ? enabled : fallback;
}

function configuredTemplateItems() {
  if (!productionStore) return templateItems.filter(item => item.status === '已启用');
  const governed = productionStore.get('adminTemplates', []);
  if (!governed.length) return templateItems.filter(item => item.status === '已启用');
  const enabledNames = new Set(governed.filter(item => item.status === '已启用').map(item => item.name || item.title));
  return templateItems.filter(item => enabledNames.has(item.title));
}

const requestedView = new URLSearchParams(window.location.search).get('view');

let state = {
  view: viewNames[requestedView] ? requestedView : 'dashboard',
  selectedReview: 'rev-01',
  reviewFilter: '待审核',
  reviewType: '全部图片类型',
  reviewSort: '按优先级排序',
  assetFilter: '全部类型',
  assetSearch: '',
  assetSort: '最近更新',
  assetView: 'grid',
  assetQuick: '全部成品',
  assetChannel: '全部渠道',
  assetDelivery: '全部交付状态',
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
  createProductId: productCatalog[0]?.id || 'product-lime'
};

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
  return `<span class="status ${className}">${label}</span>`;
}

function escapeHtml(value = '') {
  const chars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return String(value).replace(/[&<>"']/g, char => chars[char]);
}

function taskStatusClass(label) {
  return ({ '生成中': 'is-processing', '待审核': 'is-pending', '已完成': 'is-approved', '异常': 'is-rejected' })[label] || 'is-processing';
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
  }, { 全部: 0, 生成中: 0, 待审核: 0, 已完成: 0, 异常: 0 });
}

function getFilteredTasks() {
  const term = state.taskSearch.trim().toLowerCase();
  return taskItems.filter(task => {
    const matchesStatus = state.taskStatus === '全部' || task.status === state.taskStatus;
    const matchesChannel = state.taskChannel === '全部渠道' || task.channel === state.taskChannel;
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
  const statusTabs = ['全部', '生成中', '待审核', '已完成', '异常'];
  const channels = ['全部渠道', ...new Set(taskItems.map(task => task.channel))];
  const types = ['全部类型', ...new Set(taskItems.map(task => task.type))];
  const owners = ['全部负责人', ...new Set(taskItems.map(task => task.owner))];

  root.innerHTML = `
    ${pageHeader('任务中心', '统一查看从源图、AI 生成、人工审核到成品归档的全部生产任务', `
      <button class="btn" data-action="refresh-tasks" title="刷新任务列表"><i data-lucide="refresh-cw"></i>刷新</button>
      <button class="btn btn-primary" data-action="open-create"><i data-lucide="plus"></i>新建任务</button>`)}

    <section class="task-summary" aria-label="任务状态概览">
      ${[['生成中', 'sparkles'], ['待审核', 'scan-eye'], ['已完成', 'badge-check'], ['异常', 'triangle-alert']].map(([label, icon]) => `
        <button class="task-summary-item ${state.taskStatus === label ? 'is-active' : ''}" data-action="task-status" data-filter="${label}">
          <span class="task-summary-icon"><i data-lucide="${icon}"></i></span>
          <span><strong>${String(counts[label]).padStart(2, '0')}</strong><small>${label}</small></span>
        </button>`).join('')}
    </section>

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
  return `<select id="${id}" class="filter-select" aria-label="任务筛选">${options.map(option => `<option ${option === selected ? 'selected' : ''}>${option}</option>`).join('')}</select>`;
}

function renderTaskRow(task) {
  const checked = state.selectedTasks.has(task.id);
  const progressLabel = task.status === '异常' ? '已中断' : task.paused ? '已暂停' : task.status === '待审核' ? '生成完成' : task.status === '已完成' ? '已归档' : `${task.progress}%`;
  return `<article class="task-row" data-action="open-task" data-id="${task.id}" tabindex="0" role="button" aria-label="查看任务 ${task.name}">
    <label class="check-control" title="选择任务"><input type="checkbox" data-action="task-select" data-id="${task.id}" ${checked ? 'checked' : ''} /><span></span></label>
    <div class="task-primary"><span class="task-thumb"><img src="${task.image}" alt="${task.name} 商品图" /></span><span><strong>${task.name}</strong><small>${task.sku} · ${task.batch}</small></span></div>
    <div class="task-meta"><strong>${task.type}</strong><small>${task.channel}</small></div>
    <div class="task-progress"><div><span style="width:${task.progress}%"></span></div><small>${progressLabel} · ${task.outputs} 张</small></div>
    <div class="task-status-cell">${taskBadge(task)}</div>
    <div class="task-person"><span class="person-dot">${task.owner.slice(0, 1)}</span><span>${task.owner}</span></div>
    <div class="task-time"><strong>${task.created}</strong><small>${task.updated}</small></div>
    <button class="row-action" data-action="open-task" data-id="${task.id}" title="查看任务详情" aria-label="查看任务详情"><i data-lucide="chevron-right"></i></button>
  </article>`;
}

function renderTaskSkeleton() {
  return `<section class="task-table-panel task-skeleton" aria-label="任务加载中"><div class="task-table-head"><span></span><span>正在同步任务队列...</span></div>${Array.from({ length: 5 }, () => `<div class="skeleton-row"><span></span><span></span><span></span><span></span></div>`).join('')}</section>`;
}

function renderTaskEmpty() {
  const hasFilters = state.taskSearch || state.taskStatus !== '全部' || state.taskChannel !== '全部渠道' || state.taskType !== '全部类型' || state.taskOwner !== '全部负责人';
  return `<div class="empty-panel"><div><span class="empty-icon"><i data-lucide="${hasFilters ? 'list-filter' : 'list-plus'}"></i></span><h2>${hasFilters ? '没有匹配的任务' : '还没有生产任务'}</h2><p>${hasFilters ? '可以清除搜索词或筛选条件后重新查看。' : '创建首个任务后，生成、审核与归档状态会显示在这里。'}</p><button class="btn btn-primary" data-action="${hasFilters ? 'reset-task-filters' : 'open-create'}"><i data-lucide="${hasFilters ? 'rotate-ccw' : 'plus'}"></i>${hasFilters ? '重置筛选' : '新建任务'}</button></div></div>`;
}

function openTaskDrawer(taskId) {
  const task = taskItems.find(item => item.id === taskId);
  if (!task) return;
  const timeline = taskTimeline(task);
  modalRoot.innerHTML = `<div class="drawer-backdrop" data-action="close-modal">
    <aside class="task-drawer" role="dialog" aria-modal="true" aria-labelledby="task-drawer-title" data-modal-content>
      <header class="drawer-head"><div><span class="drawer-kicker">${task.batch}</span><h2 id="task-drawer-title">${task.name}</h2><p>${task.sku} · ${task.channel}</p></div><button class="modal-close" data-action="close-modal" title="关闭详情" aria-label="关闭详情"><i data-lucide="x"></i></button></header>
      <div class="drawer-body">
        <div class="drawer-status-row"><div>${taskBadge(task)}<span>${task.updated}更新</span></div><strong>${task.outputs} 张输出</strong></div>
        <div class="drawer-visuals"><figure><img src="${task.image}" alt="任务商品源图" /><figcaption>商品源图</figcaption></figure><figure><img src="${task.outputImage}" alt="AI 生成结果" /><figcaption>最新 AI 结果</figcaption></figure></div>
        <section class="drawer-section"><div class="drawer-section-title"><h3>生产进度</h3><span>${task.progress}%</span></div><div class="drawer-progress"><span style="width:${task.progress}%"></span></div><p>${task.note}</p></section>
        ${task.error ? `<div class="task-error"><i data-lucide="triangle-alert"></i><div><strong>任务异常</strong><p>${task.error}</p></div></div>` : ''}
        <section class="drawer-section"><div class="drawer-section-title"><h3>任务字段快照</h3><span>已锁定</span></div><dl class="task-detail-grid"><div><dt>图片类型</dt><dd>${task.type}</dd></div><div><dt>生产模板</dt><dd>${task.template}</dd></div><div><dt>输出渠道</dt><dd>${task.channel}</dd></div><div><dt>画布规格</dt><dd>${task.ratio} · ${task.dimensions}</dd></div><div><dt>生成模型</dt><dd>${task.model}</dd></div><div><dt>自动工作流</dt><dd>${task.workflow}</dd></div><div><dt>审核策略</dt><dd>${task.reviewPolicy}</dd></div><div><dt>归档策略</dt><dd>${task.archiveRule}</dd></div></dl></section>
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
  if (task.status === '生成中') return [...base, { title: task.paused ? 'AI 生成已暂停' : 'AI 正在生成候选图', time: task.updated, state: 'is-current' }, { title: '等待人工审核', time: '未开始', state: '' }];
  if (task.status === '待审核') return [...base, { title: 'AI 生成与机器质检完成', time: task.updated, state: 'is-done' }, { title: '等待人工审核', time: '当前节点', state: 'is-current' }];
  if (task.status === '异常') return [...base, { title: '渠道适配发生异常', time: task.updated, state: 'is-error' }, { title: '等待重试', time: '未开始', state: '' }];
  return [...base, { title: '人工审核通过', time: task.updated, state: 'is-done' }, { title: '成品素材已归档', time: task.updated, state: 'is-done' }];
}

function taskDrawerActions(task) {
  if (task.status === '生成中') return `<button class="btn" data-action="pause-task" data-id="${task.id}"><i data-lucide="${task.paused ? 'play' : 'pause'}"></i>${task.paused ? '继续生成' : '暂停任务'}</button><button class="btn" data-action="duplicate-task" data-id="${task.id}"><i data-lucide="copy-plus"></i>复制任务</button><button class="btn btn-primary" data-action="complete-generation" data-id="${task.id}"><i data-lucide="scan-eye"></i>完成生成并送审</button>`;
  if (task.status === '待审核') return `<button class="btn" data-action="duplicate-task" data-id="${task.id}"><i data-lucide="copy-plus"></i>复制任务</button><button class="btn btn-primary" data-action="enter-task-review" data-id="${task.id}"><i data-lucide="scan-eye"></i>进入审核</button>`;
  if (task.status === '异常') return `<button class="btn" data-action="duplicate-task" data-id="${task.id}"><i data-lucide="copy-plus"></i>复制任务</button><button class="btn btn-primary" data-action="retry-task" data-id="${task.id}"><i data-lucide="rotate-ccw"></i>重新生成</button>`;
  return `<button class="btn" data-action="duplicate-task" data-id="${task.id}"><i data-lucide="copy-plus"></i>复用配置</button><button class="btn btn-primary" data-action="view-task-assets" data-id="${task.id}"><i data-lucide="archive"></i>查看成品</button>`;
}

function renderDashboard() {
  const counts = taskCounts();
  const pendingReviews = reviewItems.filter(item => item.reviewStatus === '待审核');
  const decidedReviews = reviewItems.filter(item => item.reviewStatus !== '待审核');
  const approvedReviews = reviewItems.filter(item => item.reviewStatus === '已通过');
  const passRate = decidedReviews.length ? `${Math.round((approvedReviews.length / decidedReviews.length) * 100)}%` : '92.4%';
  root.innerHTML = `
    ${pageHeader('视觉生产工作台', `2026 年 7 月 18 日，星期六 · 当前已有 ${assetItems.length} 张审核成品可用`, `
      <button class="btn" data-action="batch-upload"><i data-lucide="upload"></i>批量上传</button>
      <button class="btn btn-primary" data-action="open-create"><i data-lucide="plus"></i>新建任务</button>`)}

    <section class="metric-grid" aria-label="今日生产概览">
      ${metric('今日任务', String(counts.全部).padStart(2, '0'), 'circle-plus', '<strong>+18%</strong> 较昨日')}
      ${metric('生成中', String(counts['生成中']).padStart(2, '0'), 'sparkles', '生产队列实时同步')}
      ${metric('待审核', String(counts['待审核']).padStart(2, '0'), 'scan-eye', `<strong>${pendingReviews.length} 个</strong> 需要人工确认`)}
      ${metric('一次通过率', passRate, 'badge-check', `<strong>${approvedReviews.length} 个</strong> 已通过审核`)}
    </section>

    <div class="dashboard-grid">
      <div class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><h2>生产流水线</h2><span>实时状态</span></div><button class="link-button" data-action="show-all-tasks">查看全部<i data-lucide="arrow-up-right"></i></button></div>
          <div class="panel-body">
            <div class="pipeline">
              <div class="pipeline-item is-current"><div class="pipeline-top"><span>AI 生成中</span><i data-lucide="sparkles"></i></div><div class="pipeline-value">${String(counts['生成中']).padStart(2, '0')}</div><div class="pipeline-note">预计 18 分钟内完成</div></div>
              <div class="pipeline-item"><div class="pipeline-top"><span>等待审核</span><i data-lucide="scan-eye"></i></div><div class="pipeline-value">${String(counts['待审核']).padStart(2, '0')}</div><div class="pipeline-note">进入人工关键节点</div></div>
              <div class="pipeline-item"><div class="pipeline-top"><span>审核成品</span><i data-lucide="archive"></i></div><div class="pipeline-value">${String(assetItems.length).padStart(2, '0')}</div><div class="pipeline-note">可按任务、SKU、批次追溯</div></div>
            </div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><div class="panel-title"><h2>待办审核</h2><span>按优先级排序</span></div><button class="link-button" data-action="go-review">进入审核中心<i data-lucide="arrow-right"></i></button></div>
          <div class="review-list">${pendingReviews.length ? pendingReviews.slice(0, 4).map((item, index) => reviewRow(item, ['天猫旗舰店', '京东自营', '抖音商城', '全渠道'][index], index ? '常规' : '高优先级', ['14:30', '15:10', '16:00', '17:30'][index])).join('') : `<div class="compact-empty"><i data-lucide="badge-check"></i><span>当前审核队列已清空</span></div>`}</div>
        </section>
      </div>

      <div class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><h3>快捷入口</h3></div></div>
          <div class="side-list">
            ${quickItem('01', '创建白底图任务', '标准抠图与纯白背景', 'open-create')}
            ${quickItem('02', '生成主图变体', '构图、留白与渠道适配', 'open-create')}
            ${quickItem('03', '制作详情图模块', '卖点、细节与版式组合', 'open-create')}
            ${quickItem('04', '上传精选原图', '建立商品与源图关联', 'batch-upload')}
            ${quickItem('05', '查找审核成品', '按 SKU、任务和交付状态追溯', 'go-assets')}
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><div class="panel-title"><h3>最近动态</h3><span>团队</span></div></div>
          <div class="activity-list">${renderRecentActivities()}</div>
        </section>
      </div>
    </div>`;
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
    activity('badge-check', '审核通过 8 张白底图', '林知夏 · 儿童三防羽绒服', '5 分钟'),
    activity('layers-3', '模板更新为 v1.4', '周屿 · 标准白底图 02', '22 分钟'),
    activity('archive', '素材包已归档', '系统 · 天猫上新批次', '41 分钟'),
    activity('wand-sparkles', '新任务进入生成队列', '许言 · 雪地场景主图', '1 小时')
  ].join('');
  const iconMap = { 任务: 'wand-sparkles', 审核: 'badge-check', 资产: 'archive', 后台: 'settings-2' };
  return events.map(event => activity(iconMap[event.module] || 'activity', event.action, `${event.actor} · ${event.target}`, formatEventTime(event.at))).join('');
}

function formatEventTime(value) {
  const delta = Date.now() - new Date(value).getTime();
  if (!Number.isFinite(delta) || delta < 60000) return '刚刚';
  if (delta < 3600000) return `${Math.floor(delta / 60000)} 分钟`;
  if (delta < 86400000) return `${Math.floor(delta / 3600000)} 小时`;
  return `${Math.floor(delta / 86400000)} 天`;
}

function renderCreate() {
  const selectedProduct = productCatalog.find(product => product.id === state.createProductId) || productCatalog[0];
  const templates = configuredTemplateItems();
  const channels = configuredChannels();
  const workflows = configuredWorkflows();
  root.innerHTML = `
    ${pageHeader('新建生产任务', '配置商品、输出规格、视觉要求和审核策略，字段将随任务全程留档', `<button class="btn" data-action="save-task-draft"><i data-lucide="save"></i>保存草稿</button><button class="btn" data-action="go-dashboard"><i data-lucide="arrow-left"></i>返回工作台</button>`)}
    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel-head"><div class="panel-title"><h2>生成字段配置</h2><span>字段快照将写入任务与成品</span></div>${status('草稿', 'is-processing')}</div>
        <div class="panel-body">
          <form id="create-page-form" class="form-grid generation-form">
            <div class="config-section full"><div><span>01</span><div><strong>商品与源图</strong><small>确定任务所属 SKU 和真实性参考</small></div></div></div>
            <div class="form-field full"><label for="task-product">商品 / SKU</label><select id="task-product">${productCatalog.map(product => `<option value="${product.id}" ${product.id === selectedProduct.id ? 'selected' : ''}>${product.sku} · ${product.name} · ${product.color}</option>`).join('')}</select></div>
            <div class="form-field"><label for="task-name">任务名称</label><input id="task-name" value="${selectedProduct.name} · ${selectedProduct.color}上新素材" /></div>
            <div class="form-field"><label for="task-sku">SKU</label><input id="task-sku" value="${selectedProduct.sku}" readonly /></div>
            <div class="form-field"><label for="task-category">商品品类</label><input id="task-category" value="${selectedProduct.category}" readonly /></div>
            <div class="form-field"><label for="task-season">季节</label><input id="task-season" value="${selectedProduct.season}" readonly /></div>
            <div class="form-field full"><label>商品源图</label>${renderSourcePicker()}</div>

            <div class="config-section full"><div><span>02</span><div><strong>输出规格</strong><small>确定图片类型、渠道、画布和候选数量</small></div></div></div>
            <div class="form-field"><label for="task-type">图片类型</label><select id="task-type"><option>标准白底图</option><option>主图变体</option><option>详情图模块</option><option>活动场景图</option></select></div>
            <div class="form-field"><label for="task-template">生产模板</label><select id="task-template">${templates.map(template => `<option>${template.title}</option>`).join('')}</select></div>
            <div class="form-field"><label for="task-channel">输出渠道</label><select id="task-channel">${channels.map(channel => `<option>${channel}</option>`).join('')}</select></div>
            <div class="form-field"><label for="task-ratio">画布比例</label><select id="task-ratio"><option>1:1</option><option>3:4</option><option>4:3</option><option>16:9</option></select></div>
            <div class="form-field"><label for="task-dimensions">像素尺寸</label><select id="task-dimensions"><option>2000 × 2000 px</option><option>1500 × 2000 px</option><option>2000 × 1500 px</option><option>1920 × 1080 px</option></select></div>
            <div class="form-field"><label for="task-candidates">候选数量</label><select id="task-candidates"><option value="4">4 张</option><option value="6" selected>6 张</option><option value="8">8 张</option></select></div>
            <div class="form-field"><label for="task-format">文件格式</label><select id="task-format"><option>JPG</option><option>PNG</option><option>WEBP</option></select></div>
            <div class="form-field"><label for="task-priority">优先级</label><select id="task-priority"><option>普通</option><option>高优先级</option><option>活动加急</option></select></div>

            <div class="config-section full"><div><span>03</span><div><strong>视觉要求</strong><small>模板回填后仍可逐项调整</small></div></div></div>
            <div class="form-field"><label for="task-scene">背景 / 场景</label><select id="task-scene"><option>纯白背景</option><option>冬季雪地</option><option>城市冬日</option><option>纯色棚拍</option></select></div>
            <div class="form-field"><label for="task-composition">构图</label><select id="task-composition"><option>正面居中</option><option>三分构图</option><option>细节特写</option><option>场景陈列</option></select></div>
            <div class="form-field"><label for="task-subject-scale">主体占比</label><select id="task-subject-scale"><option>78%</option><option>72%</option><option>84%</option></select></div>
            <div class="form-field"><label for="task-safety-zone">文案安全区</label><select id="task-safety-zone"><option>顶部 16%</option><option>左侧 24%</option><option>右侧 24%</option><option>不预留</option></select></div>
            <div class="form-field full"><label for="task-note">正向提示词</label><textarea id="task-note">保持商品颜色、绗线、拉链与帽型完全一致，背景简洁，主体居中，儿童羽绒服质感真实。</textarea></div>
            <div class="form-field full"><label for="task-negative">禁止项</label><textarea id="task-negative">禁止改变商品颜色、版型、Logo、拉链、口袋和绗线；禁止生成价格、促销文字和未经确认的功能宣称。</textarea></div>

            <div class="config-section full"><div><span>04</span><div><strong>模型、质检与归档</strong><small>后台启用的配置会同步到这里</small></div></div></div>
            <div class="form-field"><label for="task-model">生成模型</label><select id="task-model"><option>Doubao Seedream 5.0 Lite</option></select></div>
            <div class="form-field"><label for="task-workflow">自动工作流</label><select id="task-workflow">${workflows.map(workflow => `<option>${workflow}</option>`).join('')}</select></div>
            <div class="form-field"><label for="task-review-policy">审核策略</label><select id="task-review-policy"><option>机器质检后人工审核</option><option>高风险强制人工审核</option><option>仅管理员审核</option></select></div>
            <div class="form-field"><label for="task-archive-rule">归档策略</label><select id="task-archive-rule"><option>审核通过后自动归档</option><option>审核通过后等待交付确认</option></select></div>
            <div class="form-field full consistency-field"><label for="task-consistency">商品一致性阈值 <strong id="consistency-value">95%</strong></label><input id="task-consistency" type="range" min="80" max="100" value="95" /></div>
          </form>
        </div>
      </section>
      <div class="stack">
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><h3>本次预计输出</h3></div></div>
          <div class="data-list">
            <div class="data-row"><span>商品</span><strong id="estimate-product">${selectedProduct.sku}</strong></div>
            <div class="data-row"><span>候选数量</span><strong id="estimate-candidates">6 张</strong></div>
            <div class="data-row"><span>输出规格</span><strong id="estimate-spec">1:1 · 2000 × 2000</strong></div>
            <div class="data-row"><span>预计生成时间</span><strong id="estimate-time">约 6 分钟</strong></div>
            <div class="data-row"><span>预计消耗</span><strong id="estimate-cost" class="green">24 点</strong></div>
          </div>
        </section>
        <section class="panel">
          <div class="panel-head"><div class="panel-title"><h3>字段快照</h3><span>提交后随任务留档</span></div></div>
          <div class="snapshot-list">
            <div><span>商品 / SKU</span><strong id="snapshot-product">${selectedProduct.name} · ${selectedProduct.sku}</strong></div>
            <div><span>模板 / 渠道</span><strong id="snapshot-route">${templates[0]?.title || '标准模板'} · ${channels[0]}</strong></div>
            <div><span>审核 / 归档</span><strong id="snapshot-policy">机器质检后人工审核 · 自动归档</strong></div>
          </div>
        </section>
        <section class="panel workflow-panel">
          <div class="panel-head"><div class="panel-title"><h3>全自动工作流</h3><span>1 个人工节点</span></div>${status('已启用', 'is-approved')}</div>
          <div class="workflow-list">
            ${workflowStep('scan-line', '01', '源图质检', '分辨率、完整性与商品结构检查', 'AI 自动')}
            ${workflowStep('wand-sparkles', '02', '批量生成', '按模板生成候选图与渠道尺寸', 'AI 自动')}
            ${workflowStep('shield-check', '03', '机器质检', '真实性、安全区与内容风险检查', 'AI 自动')}
            ${workflowStep('scan-eye', '04', '关键审核', '美工确认商品真实性与视觉质量', '人工审核', true)}
            ${workflowStep('folder-archive', '05', '归档分发', '自动命名、入库并生成导出包', 'AI 自动')}
          </div>
        </section>
        <button class="btn btn-primary" data-action="submit-page-task"><i data-lucide="sparkles"></i>创建并开始生成</button>
      </div>
    </div>`;
}

function updateCreateSummary(productChanged = false) {
  const productSelect = document.getElementById('task-product');
  if (!productSelect) return;
  const product = productCatalog.find(item => item.id === productSelect.value) || productCatalog[0];
  state.createProductId = product?.id || state.createProductId;
  const setValue = (id, value) => { const element = document.getElementById(id); if (element) element.value = value; };
  const setText = (id, value) => { const element = document.getElementById(id); if (element) element.textContent = value; };
  setValue('task-sku', product?.sku || '');
  setValue('task-category', product?.category || '');
  setValue('task-season', product?.season || '');
  if (productChanged) setValue('task-name', `${product?.name || '商品'} · ${product?.color || ''}上新素材`);
  const preview = document.getElementById('source-product-preview');
  if (preview) { preview.src = product?.image || images.lime; preview.alt = `${product?.name || '商品'}源图`; }
  const sourceNote = document.querySelector('.source-selection-copy small');
  if (sourceNote) sourceNote.textContent = `${product?.sku || ''} · 可继续补充背面、侧面和细节图`;
  const candidates = Number(document.getElementById('task-candidates')?.value || 6);
  const ratio = document.getElementById('task-ratio')?.value || '1:1';
  const dimensions = document.getElementById('task-dimensions')?.value || '2000 × 2000 px';
  const template = document.getElementById('task-template')?.value || '标准模板';
  const channel = document.getElementById('task-channel')?.value || '全渠道适配';
  const reviewPolicy = document.getElementById('task-review-policy')?.value || '机器质检后人工审核';
  const archiveRule = document.getElementById('task-archive-rule')?.value || '审核通过后自动归档';
  const consistency = document.getElementById('task-consistency')?.value || 95;
  setText('estimate-product', product?.sku || '');
  setText('estimate-candidates', `${candidates} 张`);
  setText('estimate-spec', `${ratio} · ${dimensions.replace(' px', '')}`);
  setText('estimate-time', `约 ${Math.max(3, Math.ceil(candidates * .8))} 分钟`);
  setText('estimate-cost', `${candidates * 4} 点`);
  setText('snapshot-product', `${product?.name || ''} · ${product?.sku || ''}`);
  setText('snapshot-route', `${template} · ${channel}`);
  setText('snapshot-policy', `${reviewPolicy} · ${archiveRule.replace('审核通过后', '')}`);
  setText('consistency-value', `${consistency}%`);
}

function workflowStep(icon, index, title, note, owner, review = false) {
  return `<div class="workflow-step ${review ? 'is-review' : ''}"><span class="workflow-index">${index}</span><span class="workflow-icon"><i data-lucide="${icon}"></i></span><span class="workflow-copy"><strong>${title}</strong><small>${note}</small></span><span class="workflow-owner">${owner}</span></div>`;
}

function renderSourcePicker(compact = false) {
  const product = productCatalog.find(item => item.id === state.createProductId) || productCatalog[0];
  if (!state.uploadedSources) return `<button type="button" class="drop-zone" data-action="upload-source"><span><i data-lucide="cloud-upload"></i><strong>上传精选商品原图</strong><span>${compact ? '原型将使用内置样例图' : '支持 JPG、PNG，单张不超过 30MB'}</span></span></button>`;
  return `<button type="button" class="source-selection" data-action="upload-source"><span class="source-thumbs"><img id="source-product-preview" src="${product?.image || images.lime}" alt="${product?.name || '商品'}源图" /></span><span class="source-selection-copy"><strong>已选择 1 张商品正面源图</strong><small>${product?.sku || ''} · 可继续补充背面、侧面和细节图</small></span><i data-lucide="circle-check"></i></button>`;
}

function renderReview() {
  const typeMatches = item => state.reviewType === '全部图片类型' || (state.reviewType === '详情图' ? item.type.includes('详情') : item.type.includes(state.reviewType.replace('图', '')));
  const visibleItems = reviewItems.filter(item => item.reviewStatus === state.reviewFilter && typeMatches(item));
  if (state.reviewSort === '按创建时间') visibleItems.reverse();
  const selected = visibleItems.find(item => item.id === state.selectedReview) || visibleItems[0];
  if (selected && state.selectedReview !== selected.id) state.selectedReview = selected.id;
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
        <div class="preview-top"><div><h2>${selected.name}</h2><p>${selected.sku} · ${selected.type}</p></div><div class="preview-meta">批次 ${selected.batch || '历史批次'}<br />候选 03 / ${selected.count}</div></div>
        <div class="compare-grid">
          <div class="compare-card"><img src="${selected.image}" alt="商品源图" /><div class="compare-label"><strong>商品源图</strong><span>已确认</span></div></div>
          <div class="compare-card"><img src="${selected.generated}" alt="AI 生成候选图" /><div class="compare-label"><strong>AI 候选图</strong>${status('机器质检通过', 'is-approved')}</div></div>
        </div>
        <div class="preview-fields">
          <div class="field-chip"><span>使用模板</span><strong>${selected.template}</strong></div>
          <div class="field-chip"><span>生成模型</span><strong>${selected.model}</strong></div>
          <div class="field-chip"><span>质量评分</span><strong>${selected.machineScore || 94} / 100</strong></div>
        </div>
        <div class="review-actions">
          <button class="btn btn-quiet" data-action="previous-candidate"><i data-lucide="chevron-left"></i>上一张</button>
          <button class="btn btn-quiet" data-action="next-candidate">下一张<i data-lucide="chevron-right"></i></button>
          <span class="spacer"></span>
          ${state.reviewFilter === '待审核' ? `<button class="btn btn-danger" data-action="reject"><i data-lucide="x"></i>驳回</button><button class="btn btn-primary" data-action="approve"><i data-lucide="check"></i>通过审核</button>` : `<button class="btn btn-primary" data-action="return-pending"><i data-lucide="rotate-ccw"></i>重新审核</button>`}
        </div>
      </section>
    </div>` : `<div class="empty-panel"><div><span class="empty-icon"><i data-lucide="scan-eye"></i></span><h2>${state.reviewFilter}列表为空</h2><p>当前没有需要处理的内容，可以切换其他审核状态。</p><button class="btn" data-action="review-filter" data-filter="待审核">查看待审核</button></div></div>`}`;
}

function assetDeliveryTone(label) {
  return label === '已交付' ? 'is-approved' : label === '已归档' ? 'is-processing' : 'is-pending';
}

function getFilteredAssets() {
  const term = state.assetSearch.trim().toLowerCase();
  let shown = assetItems.filter(item => item.approvalStatus === '审核通过');
  if (state.assetQuick === '今日通过') shown = shown.filter(item => `${item.approvedAt} ${item.time}`.includes('今天') || `${item.approvedAt} ${item.time}`.includes('刚刚'));
  if (state.assetQuick === '待交付' || state.assetQuick === '已交付') shown = shown.filter(item => item.deliveryStatus === state.assetQuick);
  if (state.assetQuick === '收藏') shown = shown.filter(item => item.favorite);
  if (state.assetFilter !== '全部类型') shown = shown.filter(item => item.type === state.assetFilter);
  if (state.assetChannel !== '全部渠道') shown = shown.filter(item => item.channel === state.assetChannel);
  if (state.assetDelivery !== '全部交付状态') shown = shown.filter(item => item.deliveryStatus === state.assetDelivery);
  if (term) shown = shown.filter(item => `${item.title} ${item.sku} ${item.taskId} ${item.batch} ${item.reviewId} ${item.channel} ${item.template}`.toLowerCase().includes(term));
  if (state.assetSort === '使用次数') shown = [...shown].sort((a, b) => b.usage - a.usage);
  if (state.assetSort === '审核通过时间') shown = [...shown].reverse();
  return shown;
}

function renderAssets() {
  const shown = getFilteredAssets();
  const approved = assetItems.filter(item => item.approvalStatus === '审核通过');
  const quickViews = ['全部成品', '今日通过', '待交付', '已交付', '收藏'];
  const typeTabs = ['全部类型', '白底图', '主图', '详情图', '场景图', '活动图'];
  const channels = ['全部渠道', ...new Set(approved.map(item => item.channel).filter(Boolean))];
  const quickCount = label => label === '全部成品' ? approved.length : label === '今日通过' ? approved.filter(item => `${item.approvedAt} ${item.time}`.includes('今天') || `${item.approvedAt} ${item.time}`.includes('刚刚')).length : label === '收藏' ? approved.filter(item => item.favorite).length : approved.filter(item => item.deliveryStatus === label).length;
  root.innerHTML = `
    ${pageHeader('成品资产库', '集中查找审核通过的图片，追溯生成字段并完成渠道交付', `<button class="btn" data-action="export-assets"><i data-lucide="package-check"></i>导出当前结果</button><button class="btn btn-primary" data-action="open-create"><i data-lucide="plus"></i>新建任务</button>`)}
    <section class="asset-closure-summary" aria-label="成品资产闭环概览">
      <div><span>审核成品</span><strong>${approved.length}</strong><small>全部可追溯</small></div>
      <div><span>待渠道交付</span><strong>${approved.filter(item => item.deliveryStatus === '待交付').length}</strong><small>需要运营处理</small></div>
      <div><span>已完成交付</span><strong>${approved.filter(item => item.deliveryStatus === '已交付').length}</strong><small>已写入操作记录</small></div>
      <div><span>累计复用</span><strong>${approved.reduce((sum, item) => sum + Number(item.usage || 0), 0)}</strong><small>下载与任务复用</small></div>
    </section>
    <div class="asset-filter-stack">
      <div class="asset-quick-views">${quickViews.map(label => `<button class="asset-quick ${state.assetQuick === label ? 'is-active' : ''}" data-action="asset-quick" data-filter="${label}"><span>${label}</span><strong>${quickCount(label)}</strong></button>`).join('')}</div>
      <div class="view-toolbar asset-toolbar">
        <div class="segmented">${typeTabs.map(tab => `<button class="segment ${state.assetFilter === tab ? 'is-active' : ''}" data-action="asset-filter" data-filter="${tab}">${tab}</button>`).join('')}</div>
        <div class="filter-row">
          <label class="compact-search"><i data-lucide="search"></i><input id="asset-search" type="search" value="${escapeHtml(state.assetSearch)}" placeholder="商品、SKU、任务号、批次、审核号" /></label>
          <select id="asset-channel" class="filter-select" aria-label="渠道筛选">${channels.map(channel => `<option ${state.assetChannel === channel ? 'selected' : ''}>${channel}</option>`).join('')}</select>
          <select id="asset-delivery" class="filter-select" aria-label="交付状态筛选">${['全部交付状态', '待交付', '已交付', '已归档'].map(label => `<option ${state.assetDelivery === label ? 'selected' : ''}>${label}</option>`).join('')}</select>
          <select id="asset-sort" class="filter-select" aria-label="排序方式"><option ${state.assetSort === '最近更新' ? 'selected' : ''}>最近更新</option><option ${state.assetSort === '审核通过时间' ? 'selected' : ''}>审核通过时间</option><option ${state.assetSort === '使用次数' ? 'selected' : ''}>使用次数</option></select>
          <button class="btn btn-sm btn-icon" title="${state.assetView === 'grid' ? '切换为列表视图' : '切换为网格视图'}" data-action="toggle-grid"><i data-lucide="${state.assetView === 'grid' ? 'list' : 'grid-2x2'}"></i></button>
        </div>
      </div>
      <div class="asset-result-line"><span>当前显示 <strong>${shown.length}</strong> 个成品</span><button data-action="reset-asset-filters">清除筛选</button></div>
    </div>
    ${shown.length ? `<div class="asset-grid ${state.assetView === 'list' ? 'is-list' : ''}">${shown.map(assetCard).join('')}</div>` : `<div class="empty-panel"><div><span class="empty-icon"><i data-lucide="archive-x"></i></span><h2>没有匹配的成品资产</h2><p>可以清除筛选，或从审核中心通过一组候选图。</p><button class="btn" data-action="reset-asset-filters"><i data-lucide="rotate-ccw"></i>重置筛选</button></div></div>`}`;
}

function assetCard(item) {
  return `<article class="asset-card"><button class="asset-image" data-action="asset-detail" data-id="${item.id}" aria-label="查看 ${item.title} 详情"><img src="${item.image}" alt="${item.title}" /><span class="asset-badge">${status(item.deliveryStatus, assetDeliveryTone(item.deliveryStatus))}</span></button><div class="asset-content"><div class="asset-title-line"><strong>${item.title}</strong>${item.favorite ? '<i data-lucide="star" aria-label="已收藏"></i>' : ''}</div><p>${item.sku} · ${item.ratio} · ${item.format}</p><div class="asset-list-meta"><span>${item.channel}</span><span>${item.template}</span><span>${item.batch || '历史批次'}</span></div><div class="asset-foot"><span>${item.approvedAt}审核</span><div class="asset-actions"><button class="${item.favorite ? 'is-favorite' : ''}" title="${item.favorite ? '取消收藏' : '收藏'}" data-action="favorite" data-id="${item.id}"><i data-lucide="star"></i></button><button title="查看血缘详情" data-action="asset-detail" data-id="${item.id}"><i data-lucide="waypoints"></i></button><button title="下载并标记交付" data-action="download" data-id="${item.id}"><i data-lucide="download"></i></button></div></div></div></article>`;
}

function assetSnapshotHtml(asset) {
  const snapshot = asset.fieldSnapshot || {};
  const fields = [['图片类型', snapshot.type || asset.type], ['模板', snapshot.template || asset.template], ['渠道', snapshot.channel || asset.channel], ['画布规格', `${snapshot.ratio || asset.ratio} · ${snapshot.dimensions || asset.dimensions}`], ['构图', snapshot.composition || '正面居中'], ['主体占比', snapshot.subjectScale || '78%'], ['工作流', snapshot.workflow || '全渠道主图变体'], ['审核策略', snapshot.reviewPolicy || '机器质检后人工审核']];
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
      <div class="asset-lineage-visuals"><figure><img src="${sourceImage}" alt="${asset.title} 商品源图" /><figcaption><strong>商品源图</strong><span>${asset.sourceIds?.length || 1} 个源文件</span></figcaption></figure><figure><img src="${asset.image}" alt="${asset.title} 审核成品" /><figcaption><strong>审核成品</strong>${status(asset.deliveryStatus, assetDeliveryTone(asset.deliveryStatus))}</figcaption></figure></div>
      <section class="drawer-section"><div class="drawer-section-title"><h3>资产血缘</h3>${linkedTask ? `<button class="link-button" data-action="locate-asset-task" data-id="${asset.id}">定位原任务<i data-lucide="arrow-up-right"></i></button>` : '<span>历史归档记录</span>'}</div><dl class="task-detail-grid lineage-grid"><div><dt>任务号</dt><dd>${asset.taskId || '历史任务'}</dd></div><div><dt>批次号</dt><dd>${asset.batch || '历史批次'}</dd></div><div><dt>审核号</dt><dd>${asset.reviewId}</dd></div><div><dt>审核人</dt><dd>${asset.approvedBy}</dd></div><div><dt>审核时间</dt><dd>${asset.approvedAt}</dd></div><div><dt>生成模型</dt><dd>${asset.model}</dd></div></dl></section>
      <section class="drawer-section"><div class="drawer-section-title"><h3>生成字段快照</h3><span>提交后锁定</span></div><dl class="task-detail-grid snapshot-grid">${assetSnapshotHtml(asset)}</dl></section>
      <section class="drawer-section"><div class="drawer-section-title"><h3>质检与归档</h3><span>机器评分 ${asset.machineScore} / 100</span></div><ol class="task-timeline"><li class="is-done"><span></span><div><strong>AI 生成完成</strong><small>${asset.model}</small></div></li><li class="is-done"><span></span><div><strong>机器质检通过</strong><small>商品一致性 ${asset.machineScore}% · 渠道安全区通过</small></div></li><li class="is-done"><span></span><div><strong>${asset.approvedBy}审核通过</strong><small>${asset.approvedAt}</small></div></li><li class="is-done"><span></span><div><strong>成品资产已归档</strong><small>${asset.batch || asset.channel}</small></div></li>${asset.deliveryStatus === '已交付' ? `<li class="is-done"><span></span><div><strong>渠道交付完成</strong><small>${asset.deliveredAt || '已记录'}</small></div></li>` : ''}</ol></section>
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
  const decidedReviews = reviewItems.filter(item => item.reviewStatus !== '待审核');
  const approvedReviews = decidedReviews.filter(item => item.reviewStatus === '已通过');
  const passRate = decidedReviews.length ? Math.round((approvedReviews.length / decidedReviews.length) * 100) : 0;
  const reuseCount = assetItems.reduce((sum, asset) => sum + Number(asset.usage || 0), 0);
  const anomalyRate = taskItems.length ? ((taskItems.filter(task => task.status === '异常').length / taskItems.length) * 100).toFixed(1) : '0.0';
  const templateReuseRate = taskItems.length ? Math.round((taskItems.filter(task => task.template).length / taskItems.length) * 100) : 0;
  root.innerHTML = `
    ${pageHeader('数据看板', '跟踪产能、质量、复用与 AI 消耗趋势', `<button class="btn" data-action="export-report"><i data-lucide="file-down"></i>导出报告</button>`)}
    <section class="metric-grid">
      ${metric('累计生成候选', String(generatedCount), 'images', `<strong>${assetItems.length} 张</strong> 审核成品`)}
      ${metric('闭环任务', String(taskItems.filter(task => task.status === '已完成').length), 'circle-check-big', `<strong>${taskItems.length} 个</strong> 总任务`)}
      ${metric('模板装配率', `${templateReuseRate}%`, 'layers-3', `<strong>${templateItems.length} 个</strong> 生产模板`)}
      ${metric('AI 模拟消耗', String(generatedCount * 4), 'cpu', '按候选图 4 点计算')}
    </section>
    <div class="analytics-grid">
      <section class="panel"><div class="panel-head"><div class="panel-title"><h2>${isMonthly ? '近 30 日' : '近 7 日'}素材产出</h2><span>审核通过数量</span></div><select id="analytics-range" class="filter-select"><option ${!isMonthly ? 'selected' : ''}>最近 7 天</option><option ${isMonthly ? 'selected' : ''}>最近 30 天</option></select></div><div class="chart"><div class="chart-grid"><span></span><span></span><span></span><span></span></div><div class="chart-y"><span>${isMonthly ? '960' : '240'}</span><span>${isMonthly ? '720' : '180'}</span><span>${isMonthly ? '480' : '120'}</span><span>${isMonthly ? '240' : '60'}</span></div><div class="bars" style="grid-template-columns:repeat(${chartData.length},1fr)">${chartData.map(([d,h]) => `<div class="bar-col"><div class="bar-track"><span class="bar" style="height:${h}%"></span></div><span class="bar-label">${d}</span></div>`).join('')}</div><span class="chart-caption">单位：张</span></div></section>
      <section class="panel"><div class="panel-head"><div class="panel-title"><h3>质量与效率</h3></div></div><div class="data-list"><div class="data-row"><span>一次审核通过率</span><strong class="green">${passRate}%</strong></div><div class="data-row"><span>审核通过资产</span><strong>${assetItems.filter(item => item.approvalStatus === '审核通过').length} 张</strong></div><div class="data-row"><span>人工驳回</span><strong>${reviewItems.filter(item => item.reviewStatus === '已驳回').length} 次</strong></div><div class="data-row"><span>素材复用次数</span><strong>${reuseCount} 次</strong></div><div class="data-row"><span>待交付资产</span><strong>${assetItems.filter(item => item.deliveryStatus === '待交付').length} 张</strong></div><div class="data-row"><span>任务异常率</span><strong>${anomalyRate}%</strong></div></div></section>
    </div>`;
}

function renderSettings() {
  const tabs = [['基础设置', 'settings-2'], ['成员权限', 'users'], ['渠道规格', 'store'], ['AI 模型', 'cpu'], ['操作日志', 'scroll-text']];
  root.innerHTML = `
    ${pageHeader('系统设置', '管理成员、渠道规格、模型与审批策略', `<button class="btn btn-primary" data-action="save-settings"><i data-lucide="save"></i>保存设置</button>`)}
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
  return `${settingsSection('工作空间', '配置任务默认值和素材来源。', `<div class="settings-form-grid"><div class="form-field"><label>工作空间名称</label><input value="雪中飞 KID" /></div><div class="form-field"><label>默认审核负责人</label><select><option>林知夏</option><option>周屿</option></select></div><div class="form-field full"><label>NAS 素材来源</label><div class="connection-row"><span class="connection-icon"><i data-lucide="hard-drive"></i></span><div><strong>运营手动上传</strong><small>当前未启用 NAS 自动同步</small></div>${status('按需上传', 'is-processing')}<button class="btn btn-sm" data-action="test-nas">测试连接</button></div></div></div>`)}
  ${settingsSection('自动化策略', '控制审核与归档的默认行为。', `<div class="setting-toggle-list">${settingToggle('机器质检通过后进入人工审核', '保留美工人员对商品真实性的关键确认节点。', true)}${settingToggle('审核通过后自动归档', '成品自动写入资产库并生成渠道命名。', true)}${settingToggle('异常任务自动重试一次', '网络或模型服务异常时自动执行一次重试。', true)}${settingToggle('低风险白底图自动通过', '当前关闭，仍需人工审核。', false)}</div>`)}`;
}

function settingsMembers() {
  const members = [['林知夏', '视觉审核员', '审核中心、成品资产', '在线'], ['许言', '运营', '创建任务、查看成品', '在线'], ['周屿', '模板管理员', '模板、品牌规范', '2 小时前'], ['陈澈', '系统管理员', '全部权限', '昨天']];
  return settingsSection('成员与权限', '按角色控制生产、审核和管理权限。', `<div class="admin-table"><div class="admin-table-head"><span>成员</span><span>角色</span><span>权限范围</span><span>最近活跃</span><span></span></div>${members.map(member => `<div class="admin-table-row"><span class="member-cell"><i>${member[0].slice(0, 1)}</i><strong>${member[0]}</strong></span><span>${member[1]}</span><span>${member[2]}</span><span>${member[3]}</span><button class="row-action" data-action="edit-member" title="编辑成员"><i data-lucide="more-horizontal"></i></button></div>`).join('')}</div>`, `<button class="btn btn-sm btn-primary" data-action="invite-member"><i data-lucide="user-plus"></i>邀请成员</button>`);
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
  breadcrumb.textContent = viewNames[state.view];
  document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('is-active', item.dataset.view === state.view));
  updateNavCounts();
  const renderers = { dashboard: renderDashboard, tasks: renderTasks, create: renderCreate, review: renderReview, assets: renderAssets, templates: renderTemplates, brand: renderBrand, analytics: renderAnalytics, settings: renderSettings };
  renderers[state.view]();
  refreshIcons();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateNavCounts() {
  const taskCount = document.getElementById('task-nav-count');
  const reviewCount = document.getElementById('review-nav-count');
  if (taskCount) taskCount.textContent = taskItems.filter(task => task.status !== '已完成').length;
  if (reviewCount) reviewCount.textContent = reviewItems.filter(item => item.reviewStatus === '待审核').length;
}

function setView(view) {
  if (!viewNames[view]) return;
  state.view = view;
  const url = new URL(window.location.href);
  if (view === 'dashboard') url.searchParams.delete('view');
  else url.searchParams.set('view', view);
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

function openCreateModal() {
  const preset = templateItems.find(item => item.title === state.templatePreset) || templateItems[0];
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" data-modal-content><div class="modal-head"><div><h2 id="modal-title">快速创建任务</h2><p>使用 ${preset.title} 创建模拟生产批次</p></div><button class="modal-close" title="关闭" data-action="close-modal"><i data-lucide="x"></i></button></div><div class="modal-body"><form id="quick-task-form" class="form-grid"><div class="form-field"><label for="quick-name">任务名称</label><input id="quick-name" required value="${preset.title}生成任务" /></div><div class="form-field"><label for="quick-type">图片类型</label><select id="quick-type"><option ${preset.type === '白底图' ? 'selected' : ''}>标准白底图</option><option ${preset.type === '主图' ? 'selected' : ''}>主图变体</option><option ${preset.type === '详情图' ? 'selected' : ''}>详情图模块</option></select></div><div class="form-field"><label for="quick-template">模板</label><select id="quick-template">${templateItems.map(item => `<option ${item.title === preset.title ? 'selected' : ''}>${item.title}</option>`).join('')}</select></div><div class="form-field"><label for="quick-channel">输出渠道</label><select id="quick-channel"><option>全渠道适配</option><option>天猫旗舰店</option><option>京东自营</option><option>抖音商城</option></select></div><div class="form-field full"><label>商品源图</label>${renderSourcePicker(true)}</div></form><div class="modal-foot"><button class="btn" data-action="close-modal">取消</button><button class="btn btn-primary" data-action="submit-task"><i data-lucide="sparkles"></i>创建并生成</button></div></div></section></div>`;
  refreshIcons();
}

function createTaskFromForm(isQuick) {
  const prefix = isQuick ? 'quick' : 'task';
  const name = document.getElementById(`${prefix}-name`)?.value.trim();
  if (!name) {
    showToast('请先填写任务名称', 'info');
    return null;
  }
  if (!isQuick && !state.uploadedSources) {
    showToast('请先选择至少一张商品源图', 'info');
    return null;
  }
  const productId = document.getElementById(`${prefix}-product`)?.value || state.createProductId;
  const product = productCatalog.find(item => item.id === productId) || productCatalog[0];
  const rawType = document.getElementById(`${prefix}-type`)?.value || '标准白底图';
  const typeMap = { '标准白底图': '白底图', '详情图模块': '详情图', '活动场景图': '场景图' };
  const type = typeMap[rawType] || rawType;
  const candidateCount = Number(document.getElementById(`${prefix}-candidates`)?.value || 6);
  const ratio = document.getElementById(`${prefix}-ratio`)?.value || '1:1';
  const dimensions = document.getElementById(`${prefix}-dimensions`)?.value || '2000 × 2000 px';
  const outputImage = type === '场景图' && product?.id === 'product-night' ? images.scene : product?.image || images.lime;
  const serial = 25 + taskItems.filter(task => task.id.startsWith('task-user-')).length;
  const createdAt = new Date().toISOString();
  const task = {
    id: `task-user-${Date.now()}`,
    batch: `KID-AI-0718-${serial}`,
    name,
    productId: product?.id,
    sku: product?.sku || 'XZF-KID-DEMO-01',
    image: product?.image || images.lime,
    outputImage,
    sourceIds: [`source-${product?.id || 'demo'}-front`],
    sourceCount: 1,
    type,
    channel: document.getElementById(`${prefix}-channel`)?.value || '全渠道适配',
    status: '生成中',
    progress: 8,
    outputs: `0 / ${candidateCount}`,
    candidateCount,
    ratio,
    dimensions,
    format: document.getElementById(`${prefix}-format`)?.value || 'JPG',
    owner: '系统',
    created: '刚刚',
    updated: '刚刚',
    template: document.getElementById(`${prefix}-template`)?.value || '标准白底图 02',
    model: document.getElementById(`${prefix}-model`)?.value || 'Doubao Seedream 5.0 Lite',
    workflow: document.getElementById(`${prefix}-workflow`)?.value || (type === '白底图' ? '标准白底图生产' : '全渠道主图变体'),
    priority: document.getElementById(`${prefix}-priority`)?.value || '普通',
    reviewPolicy: document.getElementById(`${prefix}-review-policy`)?.value || '机器质检后人工审核',
    archiveRule: document.getElementById(`${prefix}-archive-rule`)?.value || '审核通过后自动归档',
    scene: document.getElementById('task-scene')?.value || '纯白背景',
    composition: document.getElementById('task-composition')?.value || '正面居中',
    subjectScale: document.getElementById('task-subject-scale')?.value || '78%',
    safetyZone: document.getElementById('task-safety-zone')?.value || '顶部 16%',
    consistency: Number(document.getElementById('task-consistency')?.value || 95),
    prompt: document.getElementById('task-note')?.value.trim() || '保持商品结构与颜色，主体居中。',
    negativePrompt: document.getElementById('task-negative')?.value.trim() || '禁止改变商品颜色、版型和辅料。',
    note: '字段快照已锁定，任务正在执行 AI 生成。',
    createdAt,
    autoAdvanceAt: Date.now() + 2200,
    events: [
      { title: '任务已创建，字段快照已锁定', time: '刚刚', state: 'is-done' },
      { title: '商品源图质检通过', time: '刚刚', state: 'is-done' },
      { title: 'AI 正在生成候选图', time: '当前节点', state: 'is-current' }
    ]
  };
  taskItems.unshift(task);
  state.taskStatus = '全部';
  state.taskSearch = '';
  state.selectedTasks.clear();
  persistProduction('任务', '创建生成任务', task.batch, { taskId: task.id, sku: task.sku, snapshot: taskFieldSnapshot(task) });
  scheduleTaskSimulation(task);
  updateNavCounts();
  return task;
}

function taskFieldSnapshot(task) {
  return {
    productId: task.productId,
    sku: task.sku,
    sourceIds: task.sourceIds,
    type: task.type,
    template: task.template,
    channel: task.channel,
    ratio: task.ratio,
    dimensions: task.dimensions,
    candidateCount: task.candidateCount,
    format: task.format,
    scene: task.scene,
    composition: task.composition,
    subjectScale: task.subjectScale,
    safetyZone: task.safetyZone,
    model: task.model,
    workflow: task.workflow,
    reviewPolicy: task.reviewPolicy,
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
  }, Math.max(250, completeDelay / 2));
  window.setTimeout(() => {
    scheduledTaskIds.delete(task.id);
    if (task.status !== '生成中' || task.paused) return;
    completeTaskGeneration(task);
  }, completeDelay);
}

function completeTaskGeneration(task) {
  if (!task || task.status !== '生成中') return;
  task.status = '待审核';
  task.progress = 100;
  task.outputs = `${task.candidateCount} / ${task.candidateCount}`;
  task.owner = '林知夏';
  task.updated = '刚刚';
  task.autoAdvanceAt = null;
  task.note = 'AI 生成与机器质检已完成，等待人工审核。';
  task.events = [
    ...task.events.filter(event => event.title !== 'AI 正在生成候选图'),
    { title: 'AI 候选图生成完成', time: '刚刚', state: 'is-done' },
    { title: `机器质检通过，一致性 ${task.consistency || 95}%`, time: '刚刚', state: 'is-done' },
    { title: '等待人工审核', time: '当前节点', state: 'is-current' }
  ];
  if (!reviewItems.some(review => review.taskId === task.id)) {
    reviewItems.unshift({
      id: `review-user-${Date.now()}`,
      taskId: task.id,
      reviewStatus: '待审核',
      image: task.image,
      generated: task.outputImage,
      name: `${productCatalog.find(product => product.id === task.productId)?.name || task.name} · ${productCatalog.find(product => product.id === task.productId)?.color || ''}`,
      sku: task.sku,
      type: task.type,
      count: task.candidateCount,
      time: '刚刚',
      model: task.model,
      template: task.template,
      batch: task.batch,
      snapshot: taskFieldSnapshot(task),
      machineScore: task.consistency || 95
    });
  }
  persistProduction('任务', '生成完成并进入审核', task.batch, { taskId: task.id, sku: task.sku });
  updateNavCounts();
  if (['tasks', 'dashboard', 'review'].includes(state.view)) render();
  showToast(`${task.batch} 已完成生成，等待人工审核`, 'scan-eye');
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
  item.reviewStatus = result;
  item.reviewedBy = '林知夏';
  item.reviewedAt = '刚刚';
  const task = taskItems.find(entry => entry.id === item.taskId);
  if (task && result === '已通过') {
    task.status = '已完成';
    task.progress = 100;
    task.outputs = `${item.count} / ${item.count}`;
    task.updated = '刚刚';
    task.error = '';
    task.note = '人工审核已通过，成品资产已自动归档。';
    task.events = [...(task.events || []).filter(event => event.title !== '等待人工审核'), { title: '林知夏完成关键人工审核', time: '刚刚', state: 'is-done' }, { title: '成品资产自动归档，等待渠道交付', time: '当前节点', state: 'is-current' }];
    if (!assetItems.some(asset => asset.reviewId === item.id)) {
      const ratio = task.ratio || (item.type.includes('详情') ? '3:4' : '1:1');
      assetItems.unshift({
        id: `asset-user-${Date.now()}`,
        image: item.generated,
        sourceImage: item.image,
        title: `${item.name} · 审核成品`,
        meta: `${item.sku} · ${ratio}`,
        sku: item.sku,
        ratio,
        type: item.type === '详情模块' ? '详情图' : item.type,
        time: '刚刚',
        channel: task.channel,
        template: item.template,
        dimensions: task.dimensions || (ratio === '3:4' ? '1500 × 2000 px' : '2000 × 2000 px'),
        size: '3.8 MB',
        usage: 0,
        favorite: false,
        taskId: task.id,
        batch: task.batch,
        reviewId: item.id,
        model: task.model,
        fieldSnapshot: item.snapshot || taskFieldSnapshot(task),
        sourceIds: task.sourceIds || [],
        approvedBy: item.reviewedBy,
        approvedAt: item.reviewedAt,
        approvalStatus: '审核通过',
        deliveryStatus: '待交付',
        format: task.format || 'JPG',
        machineScore: item.machineScore || task.consistency || 95
      });
    }
    persistProduction('审核', '审核通过并归档成品', task.batch, { taskId: task.id, reviewId: item.id, sku: item.sku });
  }
  if (task && result === '已驳回') {
    task.status = '异常';
    task.updated = '刚刚';
    task.error = '人工审核未通过：商品结构或视觉表现需要重新生成。';
    task.note = '候选图被人工驳回，等待修正字段或重新生成。';
    task.events = [...(task.events || []).filter(event => event.title !== '等待人工审核'), { title: '人工审核驳回候选图', time: '刚刚', state: 'is-error' }, { title: '等待调整字段后重新生成', time: '当前节点', state: 'is-current' }];
    persistProduction('审核', '驳回候选图并退回任务', task.batch, { taskId: task.id, reviewId: item.id, sku: item.sku });
  }
  if (!task) persistProduction('审核', result === '已通过' ? '审核通过' : '审核驳回', item.id, { reviewId: item.id, sku: item.sku });
  const next = reviewItems.find(review => review.reviewStatus === state.reviewFilter);
  state.selectedReview = next?.id || item.id;
  updateNavCounts();
  render();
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
    sku: asset.sku,
    image: asset.sourceImage || product?.image || asset.image,
    outputImage: asset.image,
    sourceIds: asset.sourceIds || [`source-${product?.id || 'archive'}-front`],
    sourceCount: asset.sourceIds?.length || 1,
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
    reviewPolicy: snapshot.reviewPolicy || '机器质检后人工审核',
    archiveRule: snapshot.archiveRule || '审核通过后自动归档',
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
  asset.deliveredAt = '刚刚';
  asset.usage = Number(asset.usage || 0) + 1;
  persistProduction('资产', action, asset.batch || asset.id, { assetId: asset.id, taskId: asset.taskId, channel: asset.channel });
}

document.querySelector('.sidebar').addEventListener('click', event => {
  const nav = event.target.closest('[data-view]');
  if (nav) setView(nav.dataset.view);
});

document.addEventListener('click', event => {
  if (event.target.closest('.check-control')) return;
  const actionTarget = event.target.closest('[data-action]');
  if (!actionTarget) return;
  const action = actionTarget.dataset.action;
  if (action === 'close-modal' && event.target.closest('[data-modal-content]') && !event.target.closest('.modal-close') && !event.target.closest('.modal-foot')) return;

  const routes = { 'go-dashboard': 'dashboard', 'go-review': 'review', 'go-assets': 'assets', 'show-all-tasks': 'tasks' };
  if (routes[action]) return setView(routes[action]);
  if (action === 'open-create') return openCreateModal();
  if (action === 'save-task-draft') {
    const product = productCatalog.find(item => item.id === document.getElementById('task-product')?.value) || productCatalog[0];
    const draft = { productId: product?.id, sku: product?.sku, name: document.getElementById('task-name')?.value.trim(), type: document.getElementById('task-type')?.value, template: document.getElementById('task-template')?.value, channel: document.getElementById('task-channel')?.value, ratio: document.getElementById('task-ratio')?.value, dimensions: document.getElementById('task-dimensions')?.value, candidates: document.getElementById('task-candidates')?.value, workflow: document.getElementById('task-workflow')?.value, reviewPolicy: document.getElementById('task-review-policy')?.value, archiveRule: document.getElementById('task-archive-rule')?.value, savedAt: new Date().toISOString() };
    if (productionStore) { productionStore.set('taskDraft', draft); productionStore.record('任务', '保存生成字段草稿', product?.sku || '未选择商品', draft); }
    return showToast('生成字段草稿已保存', 'save');
  }
  if (action === 'batch-upload') { state.uploadedSources = true; showToast('已载入 4 张 Demo 商品原图', 'upload'); return window.setTimeout(() => setView('create'), 350); }
  if (action === 'upload-source') {
    state.uploadedSources = true;
    const field = actionTarget.closest('.form-field');
    if (field) field.innerHTML = `<label>商品源图</label>${renderSourcePicker(Boolean(document.getElementById('quick-task-form')))}`;
    refreshIcons();
    return showToast('已载入 4 张 Demo 商品原图', 'upload');
  }
  if (action === 'close-modal') { modalRoot.innerHTML = ''; return; }
  if (action === 'submit-task' || action === 'submit-page-task') {
    const task = createTaskFromForm(action === 'submit-task');
    if (!task) return;
    modalRoot.innerHTML = '';
    showToast(`任务 ${task.batch} 已进入生成队列`, 'sparkles');
    return window.setTimeout(() => setView('tasks'), 450);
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
    render();
    openTaskDrawer(task.id);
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
  if (action === 'select-review') { state.selectedReview = actionTarget.dataset.id; return render(); }
  if (action === 'review-filter') { state.reviewFilter = actionTarget.dataset.filter; showToast(`已切换至${state.reviewFilter}列表`, 'list-filter'); return render(); }
  if (action === 'asset-quick') { state.assetQuick = actionTarget.dataset.filter; return render(); }
  if (action === 'asset-filter') { state.assetFilter = actionTarget.dataset.filter; return render(); }
  if (action === 'approve') { showToast('候选图已通过，成品资产已归档', 'badge-check'); return setReviewResult('已通过'); }
  if (action === 'reject') { showToast('已驳回候选图，并同步任务异常', 'circle-x'); return setReviewResult('已驳回'); }
  if (action === 'return-pending') {
    const item = reviewItems.find(review => review.id === state.selectedReview);
    if (!item) return;
    item.reviewStatus = '待审核';
    const task = taskItems.find(entry => entry.id === item.taskId);
    if (task) Object.assign(task, { status: '待审核', progress: 100, error: '', updated: '刚刚', events: [...(task.events || []), { title: '审核结果已撤回，重新等待人工审核', time: '刚刚', state: 'is-current' }] });
    persistProduction('审核', '撤回审核结果', task?.batch || item.id, { taskId: task?.id, reviewId: item.id });
    state.reviewFilter = '待审核'; updateNavCounts(); render(); return showToast('已放回待审核队列', 'rotate-ccw');
  }
  if (action === 'previous-candidate' || action === 'next-candidate') return showToast('已切换候选图', 'images');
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
    'user-menu': '个人菜单已展开（Demo）',
    'notifications': '3 条通知：2 个任务待审核，1 个任务异常',
    'help': '帮助中心已打开（Demo）'
  };
  if (simpleMessages[action]) showToast(simpleMessages[action]);
});

document.addEventListener('change', event => {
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
  const createFields = ['task-product', 'task-type', 'task-template', 'task-channel', 'task-ratio', 'task-dimensions', 'task-candidates', 'task-format', 'task-workflow', 'task-review-policy', 'task-archive-rule'];
  if (createFields.includes(event.target.id)) return updateCreateSummary(event.target.id === 'task-product');
  const viewFilters = { 'review-type': 'reviewType', 'review-sort': 'reviewSort', 'asset-channel': 'assetChannel', 'asset-delivery': 'assetDelivery', 'asset-sort': 'assetSort', 'template-type': 'templateType', 'analytics-range': 'analyticsRange' };
  if (viewFilters[event.target.id]) {
    state[viewFilters[event.target.id]] = event.target.value;
    render();
  }
});

document.addEventListener('input', event => {
  if (event.target.id === 'task-consistency') return updateCreateSummary();
  const searchStates = { 'task-search': 'taskSearch', 'asset-search': 'assetSearch' };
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

render();
resumeTaskSimulations();
