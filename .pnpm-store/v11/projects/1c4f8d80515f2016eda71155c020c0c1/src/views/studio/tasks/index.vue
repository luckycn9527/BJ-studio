<template>
  <div class="task-center">
    <header class="page-heading">
      <div>
        <h1>任务</h1>
        <p>统一查看智能创作任务、生成进度和多项输出结果。</p>
      </div>
      <a-space>
        <a-button :loading="loading" @click="loadTasks()"><template #icon><icon-refresh /></template>刷新</a-button>
        <a-button type="primary" @click="router.push('/studio/white-image')"><template #icon><icon-plus /></template>新建任务</a-button>
      </a-space>
    </header>

    <nav class="status-segments" aria-label="按任务状态筛选">
      <button
        v-for="option in statusFilters"
        :key="option.value || 'all'"
        type="button"
        :class="{ active: queryForm.status === option.value }"
        @click="changeStatus(option.value)"
      >
        <i v-if="option.value" :class="`status-dot status-${option.value}`"></i>
        {{ option.label }}
      </button>
    </nav>

    <GiTable
      class="task-table"
      table-id="studio-generation-tasks"
      row-key="taskNo"
      :data="tasks"
      :columns="columns"
      :loading="loading"
      :pagination="pagination"
      :scroll="{ x: '100%', y: '100%', minWidth: 1365 }"
      :disabled-tools="['refresh', 'size', 'setting', 'fullscreen']"
    >
      <template #toolbar-left>
        <a-input-search v-model="queryForm.keyword" allow-clear placeholder="搜索任务名称或任务编号" class="task-search" @search="searchTasks" @clear="searchTasks" />
        <a-select v-model="queryForm.generationType" allow-clear placeholder="全部生成类别" class="type-filter" @change="searchTasks">
          <a-option v-for="option in generationTypes" :key="option.code" :value="option.code">{{ option.name }}</a-option>
        </a-select>
        <a-button v-if="hasFilters" type="text" @click="resetFilters">清除筛选</a-button>
      </template>
      <template #toolbar-right><span class="result-summary">共 {{ pagination.total }} 个任务</span></template>
      <template #task="{ record }">
        <div class="task-primary">
          <span class="task-input-visual">
            <TaskImageStack
              :images="record.inputAssets"
              :total="record.inputAssetCount"
              variant="input"
              @preview="openTaskAssetPreview(record, 'input', $event)"
            />
            <i v-if="isActive(record.status)" class="task-active-dot"></i>
          </span>
          <span class="task-copy"><strong>{{ record.name }}</strong><small>{{ record.taskNo }}</small></span>
        </div>
      </template>
      <template #generationType="{ record }"><a-tag color="purple" size="small">{{ generationTypeName(record.generationType) }}</a-tag></template>
      <template #model="{ record }"><span class="model-cell">{{ record.modelName || '默认模型' }}</span></template>
      <template #progress="{ record }">
        <div class="progress-cell">
          <div><strong>{{ Number(record.progress || 0).toFixed(0) }}%</strong><span>{{ record.successItemCount }}/{{ record.totalItemCount }}</span></div>
          <a-progress :percent="Number(record.progress || 0) / 100" :show-text="false" :status="record.status === 'failed' ? 'danger' : record.status === 'completed' ? 'success' : 'normal'" size="small" :animation="isActive(record.status)" />
        </div>
      </template>
      <template #status="{ record }"><a-tag :color="statusMeta(record.status).color" size="small">{{ statusMeta(record.status).label }}</a-tag></template>
      <template #results="{ record }">
        <TaskImageStack
          :images="record.resultAssets"
          :total="record.resultAssetCount"
          variant="output"
          @preview="openTaskAssetPreview(record, 'output', $event)"
        />
      </template>
      <template #createdAt="{ record }"><div class="time-cell"><strong>{{ formatDate(record.createdAt) }}</strong><small>{{ formatClock(record.createdAt) }}</small></div></template>
      <template #action="{ record }"><a-button type="text" size="small" @click="openDetail(record.taskNo)">查看详情<icon-right /></a-button></template>
      <template #empty>
        <a-empty :description="hasFilters ? '没有匹配的任务' : '还没有生成任务'">
          <a-button v-if="hasFilters" @click="resetFilters">重置筛选</a-button>
          <a-button v-else type="primary" @click="router.push('/studio/white-image')">开始创建</a-button>
        </a-empty>
      </template>
    </GiTable>

    <a-drawer v-model:visible="drawerVisible" :width="720" :footer="false" unmount-on-close @cancel="closeDetail">
      <template #title>任务详情</template>
      <a-spin :loading="detailLoading" class="detail-loading">
        <template v-if="detail">
          <section class="detail-summary">
            <div><div class="title-row"><h2>{{ detail.name }}</h2><a-tag color="purple">{{ generationTypeName(detail.generationType) }}</a-tag><a-tag v-if="detail.modelName" color="arcoblue">{{ detail.modelName }}</a-tag><a-tag :color="statusMeta(detail.status).color">{{ statusMeta(detail.status).label }}</a-tag></div><p>{{ detail.taskNo }} · {{ formatTime(detail.createdAt) }}</p></div>
            <strong>{{ Number(detail.progress || 0).toFixed(0) }}%</strong>
          </section>
          <div class="detail-progress"><a-progress :percent="Number(detail.progress || 0) / 100" :show-text="false" :animation="isActive(detail.status)" /><span>成功 {{ detail.successItemCount }} / {{ detail.totalItemCount }}</span></div>
          <a-alert v-if="detail.errorMessage" type="error" show-icon class="task-error">{{ detail.errorMessage }}</a-alert>
          <div class="result-grid">
            <article v-for="item in detail.items || []" :key="item.id" class="result-card">
              <div class="result-preview">
                <button
                  v-if="item.resultUrl"
                  type="button"
                  class="result-image-trigger"
                  :aria-label="`查看${item.name}大图`"
                  @click="openTaskResult(item.resultUrl)"
                >
                  <img :src="item.resultUrl" :alt="item.name" />
                  <span class="result-preview-icon"><icon-expand /></span>
                </button>
                <div v-else class="placeholder" :class="{ failed: item.status === 'failed' }">
                  <a-spin v-if="['pending', 'retry_wait', 'running'].includes(item.status)" />
                  <icon-exclamation-circle v-else />
                  <span>{{ itemStatusMeta(item.status).label }}</span>
                </div>
                <a-tag class="result-status" :color="itemStatusMeta(item.status).color" size="small">{{ itemStatusMeta(item.status).label }}</a-tag>
              </div>
              <div class="result-info"><strong>{{ item.name }}</strong><span>第 {{ item.attemptCount }} / {{ item.maxAttempts }} 次调用</span><p v-if="item.errorMessage">{{ item.errorMessage }}</p></div>
            </article>
          </div>
          <div v-if="canOperate(detail.status)" class="actions">
            <a-button v-if="detail.failedItemCount" :loading="actionLoading" @click="retryTask">重试失败结果</a-button>
            <a-button v-if="isActive(detail.status)" status="danger" :loading="actionLoading" @click="cancelTask">取消未执行结果</a-button>
          </div>
        </template>
      </a-spin>
    </a-drawer>

    <AiImageViewer ref="imageViewerRef" :images="viewerImages" />
  </div>
</template>

<script setup lang="ts">
import type { TableInstance } from '@arco-design/web-vue'
import { Message, Modal } from '@arco-design/web-vue'
import dayjs from 'dayjs'
import { useGenerationTaskEvents } from '../useGenerationTaskEvents'
import TaskImageStack from './components/TaskImageStack.vue'
import {
  type GenerationItemStatus,
  type GenerationTask,
  type GenerationTaskAsset,
  type GenerationTaskProgress,
  type GenerationTaskStatus,
  type GenerationType,
  cancelGenerationTask,
  getGenerationTask,
  getGenerationTaskAssetSummary,
  getGenerationTaskProgress,
  getGenerationTasks,
  getGenerationTypes,
  getStudioAssetOriginalUrls,
  retryGenerationTask,
} from '@/apis/studio/white-image'
import { usePagination } from '@/hooks'

const router = useRouter()
const route = useRoute()
const loading = ref(false)
const detailLoading = ref(false)
const actionLoading = ref(false)
const sseConnected = ref(false)
const drawerVisible = ref(false)
const tasks = ref<GenerationTask[]>([])
const detail = ref<GenerationTask>()
const generationTypes = ref<GenerationType[]>([])
const queryForm = reactive({ keyword: '', status: '', generationType: '' })
const imageViewerRef = ref<{ open: (index?: number) => void }>()
const viewerImages = ref<Array<{ src: string, alt: string, thumbnail?: string }>>([])
const { pagination, setTotal } = usePagination(() => loadTasks(), {
  defaultPageSize: 10,
  defaultSizeOptions: [10, 20, 30, 50],
})
let pollTimer: number | undefined
let pollPending = false

/** SSE 断开后用于数据一致性兜底的低频轮询间隔。 */
const FALLBACK_POLL_INTERVAL_MS = 15_000

const statusFilters: Array<{ value: '' | GenerationTaskStatus, label: string }> = [
  { value: '', label: '全部任务' },
  { value: 'queued', label: '排队中' },
  { value: 'generating', label: '生成中' },
  { value: 'completed', label: '已完成' },
  { value: 'partial_success', label: '部分完成' },
  { value: 'failed', label: '失败' },
  { value: 'canceled', label: '已取消' },
]
const taskStatusMap: Record<GenerationTaskStatus, { label: string, color: string }> = {
  queued: { label: '排队中', color: 'arcoblue' },
  generating: { label: '生成中', color: 'blue' },
  completed: { label: '已完成', color: 'green' },
  partial_success: { label: '部分成功', color: 'orange' },
  failed: { label: '失败', color: 'red' },
  canceled: { label: '已取消', color: 'gray' },
}
const itemStatusMap: Record<GenerationItemStatus, { label: string, color: string }> = {
  pending: { label: '等待执行', color: 'arcoblue' },
  retry_wait: { label: '等待重试', color: 'orange' },
  running: { label: 'AI 生成中', color: 'blue' },
  succeeded: { label: '已完成', color: 'green' },
  failed: { label: '生成失败', color: 'red' },
  canceled: { label: '已取消', color: 'gray' },
}
const statusMeta = (status: GenerationTaskStatus) => taskStatusMap[status] || { label: status, color: 'gray' }
const itemStatusMeta = (status: GenerationItemStatus) => itemStatusMap[status] || { label: status, color: 'gray' }
const isActive = (status: GenerationTaskStatus) => status === 'queued' || status === 'generating'
const canOperate = (status: GenerationTaskStatus) => isActive(status) || status === 'failed' || status === 'partial_success'
const formatTime = (value?: string) => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-'
const formatDate = (value?: string) => value ? dayjs(value).format('YYYY-MM-DD') : '-'
const formatClock = (value?: string) => value ? dayjs(value).format('HH:mm:ss') : ''
const generationTypeName = (code: string) => generationTypes.value.find((item) => item.code === code)?.name || code
const hasFilters = computed(() => Boolean(queryForm.keyword || queryForm.status || queryForm.generationType))
const columns: TableInstance['columns'] = [
  { title: '任务', dataIndex: 'name', slotName: 'task', width: 300, fixed: 'left' },
  { title: '生成类别', dataIndex: 'generationType', slotName: 'generationType', width: 130 },
  { title: '生成模型', dataIndex: 'modelName', slotName: 'model', width: 170 },
  { title: '进度', dataIndex: 'progress', slotName: 'progress', width: 190 },
  { title: '状态', dataIndex: 'status', slotName: 'status', width: 110, align: 'center' },
  { title: '输出结果', dataIndex: 'successItemCount', slotName: 'results', width: 200 },
  { title: '创建时间', dataIndex: 'createdAt', slotName: 'createdAt', width: 170 },
  { title: '操作', dataIndex: 'action', slotName: 'action', width: 110, align: 'center', fixed: 'right' },
]

async function loadGenerationTypes() {
  generationTypes.value = (await getGenerationTypes()).data
}

async function loadTasks(silent = false) {
  if (!silent) loading.value = true
  try {
    const response = await getGenerationTasks({
      page: pagination.current,
      limit: pagination.pageSize,
      keyword: queryForm.keyword.trim() || undefined,
      status: queryForm.status || undefined,
      generationType: queryForm.generationType || undefined,
    })
    tasks.value = response.data.items.map((task) => mergeTask(tasks.value.find((item) => item.taskNo === task.taskNo), task))
    setTotal(response.data.totalItems)
  } finally {
    if (!silent) loading.value = false
  }
}

async function openDetail(taskNo: string, silent = false) {
  drawerVisible.value = true
  if (!silent) {
    detailLoading.value = true
    if (route.query.taskNo !== taskNo) await router.replace({ path: '/studio/tasks', query: { taskNo } })
  }
  try {
    const nextDetail = (await getGenerationTask(taskNo)).data
    detail.value = mergeTask(detail.value?.taskNo === taskNo ? detail.value : undefined, nextDetail)
  } finally {
    if (!silent) detailLoading.value = false
  }
}

function closeDetail() {
  detail.value = undefined
  if (route.query.taskNo) router.replace({ path: '/studio/tasks' })
}
function searchTasks() {
  pagination.current = 1
  loadTasks()
}

function changeStatus(status: '' | GenerationTaskStatus) {
  if (queryForm.status === status) return
  queryForm.status = status
  searchTasks()
}

function resetFilters() {
  queryForm.keyword = ''
  queryForm.status = ''
  queryForm.generationType = ''
  searchTasks()
}

async function openTaskResult(resultUrl: string) {
  const assets = detail.value?.resultAssets || []
  const index = assets.findIndex((item) => item.url === resultUrl)
  if (assets.length) {
    await openAssetPreview(assets, index < 0 ? 0 : index)
    return
  }
  viewerImages.value = [{ src: resultUrl, alt: '生成结果' }]
  nextTick(() => imageViewerRef.value?.open(0))
}

/** 从列表进入预览时按需加载任务完整图片集合，列表接口始终只保留有限缩略图。 */
async function openTaskAssetPreview(task: GenerationTask, type: 'input' | 'output', index: number) {
  const taskDetail = (await getGenerationTask(task.taskNo)).data
  const assets = type === 'input' ? taskDetail.inputAssets : taskDetail.resultAssets
  await openAssetPreview(assets, index)
}

/** 批量换取稳定存储对象对应的临时原图地址，再交给统一查看器加载高清内容。 */
async function openAssetPreview(assets: GenerationTaskAsset[], index: number) {
  const visibleAssets = assets.filter((item) => Boolean(item.url))
  if (!visibleAssets.length) return

  // 1、批量申请原图地址，避免图片越多 HTTP 请求越多。
  let originalUrlMap = new Map<string, string>()
  try {
    const response = await getStudioAssetOriginalUrls(visibleAssets.map((item) => item.id))
    originalUrlMap = new Map(response.data.map((item) => [item.assetId, item.url]))
  } catch {
    // 2、原图地址临时获取失败时仍允许使用缩略图查看，不阻断任务中心操作。
  }
  viewerImages.value = visibleAssets.map((item) => ({
    src: originalUrlMap.get(item.id) || item.url,
    thumbnail: item.url,
    alt: item.name || item.viewCode || '任务图片',
  }))
  nextTick(() => imageViewerRef.value?.open(Math.max(0, Math.min(index, visibleAssets.length - 1))))
}

async function retryTask() {
  if (!detail.value) return
  actionLoading.value = true
  try {
    detail.value = (await retryGenerationTask(detail.value.taskNo)).data
    Message.success('失败结果已重新进入队列')
    await loadTasks(true)
  } finally {
    actionLoading.value = false
  }
}

function cancelTask() {
  if (!detail.value) return
  Modal.confirm({
    title: '取消生成任务？',
    content: '只取消尚未提交给 AI 的输出；已经在生成的调用仍会完成并保留结果。',
    okButtonProps: { status: 'danger' },
    async onOk() {
      actionLoading.value = true
      try {
        detail.value = (await cancelGenerationTask(detail.value!.taskNo)).data
        Message.success('已取消未执行结果')
        await loadTasks(true)
      } finally {
        actionLoading.value = false
      }
    },
  })
}

/** 合并任务数据时保留尚未变化的缩略图地址，避免表格发生无意义重绘。 */
function mergeTask(current: GenerationTask | undefined, next: GenerationTask): GenerationTask {
  if (!current) return next
  return {
    ...current,
    ...next,
    inputAssets: mergeAssets(current.inputAssets, next.inputAssets),
    resultAssets: mergeAssets(current.resultAssets, next.resultAssets),
    items: next.items ?? current.items,
  }
}

/** 按资产主键合并图片摘要，后端未返回新地址时继续复用当前地址。 */
function mergeAssets(current: GenerationTaskAsset[] = [], next: GenerationTaskAsset[] = []) {
  const currentMap = new Map(current.map((asset) => [asset.id, asset]))
  return next.map((asset) => ({ ...currentMap.get(asset.id), ...asset }))
}

/** 将不含图片的轻量进度快照应用到列表和当前详情。 */
function applyProgressSnapshot(snapshot: GenerationTaskProgress) {
  const task = tasks.value.find((item) => item.taskNo === snapshot.taskNo)
  const currentRevision = task?.resultAssetCount
    ?? (detail.value?.taskNo === snapshot.taskNo ? detail.value.successItemCount : snapshot.resultRevision)
  const resultChanged = currentRevision !== snapshot.resultRevision
  if (task) Object.assign(task, snapshot, { resultAssetCount: snapshot.resultRevision })
  if (detail.value?.taskNo === snapshot.taskNo) Object.assign(detail.value, snapshot)
  return resultChanged
}

/** 仅在生成结果数量变化时重新读取图片摘要和详情，进度变化不会重签图片 URL。 */
async function applyProgressSnapshots(snapshots: GenerationTaskProgress[]) {
  const changedTaskNos = snapshots.filter(applyProgressSnapshot).map((item) => item.taskNo)
  await Promise.all(changedTaskNos.map(refreshTaskAssets))
}

/** 刷新单个任务的有限列表图片；已打开详情时同步刷新完整输出项。 */
async function refreshTaskAssets(taskNo: string) {
  const response = await getGenerationTaskAssetSummary(taskNo)
  const task = tasks.value.find((item) => item.taskNo === taskNo)
  if (task) Object.assign(task, response.data)
  if (drawerVisible.value && detail.value?.taskNo === taskNo) await openDetail(taskNo, true)
}

/** SSE 不可用时批量查询活动任务的轻量进度，防止重复并发轮询。 */
async function poll(force = false) {
  if ((sseConnected.value && !force) || pollPending || document.hidden) return
  const activeTaskNos = new Set(tasks.value.filter((task) => isActive(task.status)).map((task) => task.taskNo))
  if (detail.value && isActive(detail.value.status)) activeTaskNos.add(detail.value.taskNo)
  if (!activeTaskNos.size) return

  pollPending = true
  try {
    const response = await getGenerationTaskProgress([...activeTaskNos])
    await applyProgressSnapshots(response.data)
  } finally {
    pollPending = false
  }
}

const taskEvents = useGenerationTaskEvents({
  async onConnected() {
    sseConnected.value = true
    await poll(true)
  },
  async onProgress(event) {
    await applyProgressSnapshots([event])
  },
  onDisconnected() {
    sseConnected.value = false
  },
})

/** 浏览器标签页重新可见时立即校准一次，后台标签页不持续发起轮询。 */
function visibilityChanged() {
  if (!document.hidden) void poll(true)
}

/** 品牌切换时重建带品牌身份的 SSE 连接并清空旧品牌页面状态。 */
async function brandChanged() {
  taskEvents.stop()
  sseConnected.value = false
  drawerVisible.value = false
  detail.value = undefined
  queryForm.keyword = ''
  queryForm.status = ''
  queryForm.generationType = ''
  pagination.current = 1
  await Promise.all([loadGenerationTypes(), loadTasks()])
  taskEvents.start()
}
onMounted(async () => {
  window.addEventListener('beiji:brand-changed', brandChanged)
  document.addEventListener('visibilitychange', visibilityChanged)
  await Promise.all([loadGenerationTypes(), loadTasks()])
  const taskNo = typeof route.query.taskNo === 'string' ? route.query.taskNo : undefined
  if (taskNo) await openDetail(taskNo)
  taskEvents.start()
  pollTimer = window.setInterval(poll, FALLBACK_POLL_INTERVAL_MS)
})
onBeforeUnmount(() => {
  taskEvents.stop()
  window.removeEventListener('beiji:brand-changed', brandChanged)
  document.removeEventListener('visibilitychange', visibilityChanged)
  if (pollTimer) window.clearInterval(pollTimer)
})
</script>

<style scoped lang="scss">
.task-center { display: flex; width: 100%; height: 100%; min-height: 0; padding: 20px; flex-direction: column; box-sizing: border-box; background: var(--color-bg-1); }
.page-heading { display: flex; flex: 0 0 auto; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 14px; }
.page-heading h1 { margin: 0 0 6px; color: var(--color-text-1); font-size: 24px; font-weight: 650; letter-spacing: -.02em; }
.page-heading p { margin: 0; color: var(--color-text-3); font-size: 12px; }
.status-segments { display: flex; width: fit-content; max-width: 100%; flex: 0 0 auto; gap: 3px; margin-bottom: 10px; padding: 3px; overflow-x: auto; border: 1px solid var(--beiji-line); border-radius: 10px; background: var(--beiji-surface-raised); scrollbar-width: none; }
.status-segments::-webkit-scrollbar { display: none; }
.status-segments button { display: inline-flex; min-height: 30px; flex: 0 0 auto; align-items: center; gap: 6px; padding: 0 11px; border: 0; border-radius: 7px; color: var(--color-text-3); background: transparent; font-size: 11px; cursor: pointer; transition: .18s ease; }
.status-segments button:hover { color: var(--color-text-1); background: var(--beiji-surface-soft); }
.status-segments button.active { color: var(--color-text-1); background: var(--beiji-surface); box-shadow: 0 1px 5px rgb(0 0 0 / 8%); font-weight: 600; }
.status-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--color-text-4); }
.status-queued { background: rgb(var(--arcoblue-6)); }
.status-generating { background: rgb(var(--blue-6)); box-shadow: 0 0 0 3px rgb(var(--blue-1)); }
.status-completed { background: rgb(var(--green-6)); }
.status-partial_success { background: rgb(var(--orange-6)); }
.status-failed { background: rgb(var(--red-6)); }
.task-table { min-height: 0; }
.task-search { width: 250px; }
.type-filter { width: 160px; }
.result-summary { color: var(--color-text-3); font-size: 11px; }
.task-primary { display: flex; min-width: 0; align-items: center; gap: 11px; }
.task-input-visual { position: relative; display: block; width: 60px; height: 48px; flex: 0 0 60px; }
.task-active-dot { position: absolute; z-index: 20; right: 0; bottom: 0; width: 8px; height: 8px; border: 2px solid var(--beiji-surface); border-radius: 50%; background: rgb(var(--primary-6)); box-shadow: 0 0 0 3px rgb(var(--primary-1)); }
.task-copy { display: flex; min-width: 0; flex-direction: column; gap: 5px; }
.task-copy strong { overflow: hidden; color: var(--color-text-1); font-size: 13px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.task-copy small { overflow: hidden; color: var(--color-text-4); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
.progress-cell { min-width: 145px; }
.progress-cell > div { display: flex; align-items: center; justify-content: space-between; margin-bottom: 5px; }
.progress-cell strong { color: var(--color-text-2); font-size: 11px; font-variant-numeric: tabular-nums; }
.progress-cell span { color: var(--color-text-4); font-size: 9px; }
.time-cell { display: flex; flex-direction: column; gap: 4px; }
.time-cell strong { color: var(--color-text-2); font-size: 11px; font-weight: 500; }
.time-cell small { color: var(--color-text-4); font-size: 9px; }
.detail-loading { display: block; min-height: 280px; }
.detail-summary { display: flex; justify-content: space-between; gap: 16px; padding-bottom: 16px; p { margin: 7px 0 0; color: var(--color-text-3); font-size: 12px; } > strong { color: rgb(var(--primary-6)); font-size: 25px; } }
.detail-progress { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 12px; margin-bottom: 18px; color: var(--color-text-3); font-size: 12px; }
.task-error { margin-bottom: 16px; }
.result-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.result-card { overflow: hidden; border: 1px solid var(--color-border-2); border-radius: 12px; }
.result-preview { position: relative; aspect-ratio: 1; background: var(--color-fill-1); }
.result-image-trigger { position: relative; display: block; width: 100%; height: 100%; padding: 0; overflow: hidden; border: 0; background: #fff; cursor: zoom-in; }
.result-image-trigger img { width: 100%; height: 100%; object-fit: contain; transition: transform .22s ease; }
.result-image-trigger:hover img { transform: scale(1.02); }
.result-preview-icon { position: absolute; right: 10px; bottom: 10px; display: grid; width: 30px; height: 30px; place-items: center; border: 1px solid rgb(255 255 255 / 16%); border-radius: 8px; color: #fff; background: rgb(12 18 15 / 58%); opacity: 0; backdrop-filter: blur(10px); transition: opacity .18s ease, transform .18s ease; }
.result-image-trigger:hover .result-preview-icon, .result-image-trigger:focus-visible .result-preview-icon { opacity: 1; transform: translateY(-1px); }
.placeholder { display: flex; height: 100%; align-items: center; justify-content: center; flex-direction: column; gap: 10px; color: var(--color-text-3); &.failed { color: rgb(var(--danger-6)); } span { font-size: 12px; } }
.result-status { position: absolute; z-index: 2; top: 10px; right: 10px; }
.result-info { padding: 12px; strong, span { display: block; } span { margin-top: 4px; color: var(--color-text-3); font-size: 11px; } p { margin: 8px 0 0; color: rgb(var(--danger-6)); font-size: 12px; } }
.actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--color-border-2); }
.title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.title-row h2 { overflow: hidden; margin: 0; font-size: 17px; text-overflow: ellipsis; white-space: nowrap; }
.task-table :deep(.gi-table__toolbar) { min-height: 42px; }
.task-table :deep(.arco-table-container) { overflow: hidden; border: 1px solid var(--beiji-line); border-radius: 11px; }
.task-table :deep(.arco-table-th) { height: 40px; color: var(--color-text-3); background: var(--beiji-surface-raised); font-size: 10px; font-weight: 550; }
.task-table :deep(.arco-table-td) { height: 68px; border-bottom-color: var(--beiji-line); background: var(--beiji-surface); }
.task-table :deep(.arco-table-tr:hover .arco-table-td) { background: var(--beiji-surface-raised); }
.task-table :deep(.arco-pagination) { min-height: 38px; margin-top: 9px; }
@media (max-width: 720px) {
  .task-center { padding: 14px; }
  .page-heading { align-items: stretch; flex-direction: column; }
  .page-heading :deep(.arco-space) { justify-content: flex-end; }
  .status-segments { width: 100%; }
  .task-search { width: min(100%, 260px); }
  .result-grid { grid-template-columns: 1fr; }
}
</style>
