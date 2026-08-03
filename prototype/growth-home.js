const toastRegion = document.querySelector('.toast-region');
const pageName = document.querySelector('#page-name');

function refreshIcons() {
  window.lucide?.createIcons({ attrs: { 'stroke-width': 1.8 } });
}

function toast(message, icon = 'circle-check') {
  const node = document.createElement('div');
  node.className = 'toast';
  node.innerHTML = `<i data-lucide="${icon}"></i><span>${message}</span>`;
  toastRegion.append(node);
  refreshIcons();
  window.setTimeout(() => node.remove(), 2800);
}

const actionMessages = {
  'new-task': ['已打开新建增长任务', 'plus'],
  brief: ['周度简报已准备好，当前为演示内容', 'file-text'],
  'all-priorities': ['已筛选出今日 3 项优先事项', 'list-filter'],
  'trend-detail': ['已定位到趋势雷达模块', 'radar'],
  'sales-detail': ['已打开同款经营分析视图', 'chart-no-axes-combined'],
  'content-detail': ['已打开内容生产队列', 'clapperboard'],
  'loop-detail': ['已显示当前增长闭环卡点', 'refresh-cw'],
  'data-detail': ['已打开数据连接管理', 'database-zap'],
  notifications: ['你有 3 条需要确认的通知', 'bell'],
  search: ['搜索入口已激活', 'search'],
  profile: ['个人菜单将在正式版接入', 'user-round'],
  workspace: ['工作空间切换将在正式版接入', 'building-2']
};

document.addEventListener('click', event => {
  const nav = event.target.closest('[data-nav]');
  if (nav) {
    document.querySelectorAll('[data-nav]').forEach(item => item.classList.toggle('is-active', item === nav));
    pageName.textContent = nav.dataset.nav;
    toast(`已切换至${nav.dataset.nav}，本原型保留首页演示`, 'layout-dashboard');
    return;
  }

  const tab = event.target.closest('[data-tab]');
  if (tab) {
    document.querySelectorAll('[data-tab]').forEach(item => item.classList.toggle('is-active', item === tab));
    toast(`已切换至「${tab.dataset.tab}」趋势信号`, 'sliders-horizontal');
    return;
  }

  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  const [message, icon] = actionMessages[action] || ['操作已记录', 'circle-check'];
  toast(message, icon);
});

refreshIcons();
