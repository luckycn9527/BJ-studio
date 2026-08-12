<template>
  <section class="canvas-panel" :class="{ 'has-task': task, 'is-generating': showProgress }">
    <header v-if="task" class="canvas-header">
      <div class="canvas-actions">
        <span class="canvas-result-count">{{ completedItemCount }}/{{ task.totalItemCount }} 个结果</span>
        <a-tag v-if="showTerminalStatus" :color="taskStatusMeta.color" size="small">
          {{ taskStatusMeta.label }}
        </a-tag>
        <a-tooltip v-if="task" content="同步任务进度">
          <a-button type="text" size="small" :loading="refreshing" @click="emit('refresh')">
            <template #icon><icon-refresh /></template>
          </a-button>
        </a-tooltip>
        <a-button v-if="task" type="text" size="small" @click="emit('open-task-center')">
          任务中心<icon-right />
        </a-button>
      </div>
    </header>

    <div class="canvas-stage">
      <div
        v-if="showProgress"
        class="canvas-progress"
        role="progressbar"
        :aria-valuenow="displayProgress"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div class="progress-track"><i :style="{ width: `${displayProgress}%` }"></i></div>
        <b>{{ displayProgress }}%</b>
      </div>

      <div v-if="showIdleCanvas" class="demo-showcase" aria-label="商品白底图生成前后对比示例">
        <div class="demo-comparison">
          <figure>
            <button
              type="button"
              class="demo-image-trigger"
              aria-label="查看商品示例原图大图"
              @click="openImagePreview(0)"
            >
              <img :src="whiteImageDemoSource" alt="青柠绿羽绒服示例原图" />
              <span class="demo-preview-icon"><icon-expand /></span>
            </button>
            <figcaption>
              <strong>示例原图</strong>
              <span>保留商品颜色、版型与结构</span>
            </figcaption>
          </figure>

          <span class="demo-arrow" aria-hidden="true"><icon-right /></span>

          <figure>
            <button
              type="button"
              class="demo-image-trigger"
              aria-label="查看商品白底图示例效果大图"
              @click="openImagePreview(1)"
            >
              <img :src="whiteImageDemoResult" alt="青柠绿羽绒服白底图示例效果" />
              <span class="demo-preview-icon"><icon-expand /></span>
            </button>
            <figcaption>
              <strong>示例效果</strong>
              <span>纯白背景、主体完整、构图居中</span>
            </figcaption>
          </figure>
        </div>
      </div>

      <div v-else-if="showGeneratingCanvas" class="generating-field" aria-label="正在生成">
        <div class="generating-orbit"><i></i><i></i><i></i><span></span></div>
      </div>

      <div v-else-if="showTaskEmptyState" class="canvas-empty-state is-error">
        <span class="empty-aperture"><icon-exclamation-circle /></span>
        <strong>{{ taskStatusMeta.label }}</strong>
      </div>

      <div
        v-else-if="selectedPlan?.units.length"
        class="result-canvas"
        :class="[
          `count-${Math.min(selectedPlan.units.length, 6)}`,
          { 'has-many': selectedPlan.units.length > 6 },
        ]"
      >
        <article
          v-for="entry in canvasEntries"
          :key="entry.unit.code"
          class="canvas-cell"
          :class="[
            `state-${entry.item?.status || 'pending'}`,
            { ready: entry.item?.resultUrl },
          ]"
        >
          <div class="cell-media">
            <button
              v-if="entry.item?.resultUrl"
              type="button"
              class="result-image-trigger"
              :aria-label="`查看${entry.unit.name}大图`"
              @click="openResultPreview(entry.item.resultUrl)"
            >
              <img :src="entry.item.resultUrl" :alt="entry.unit.name" />
            </button>
            <div v-else class="cell-skeleton" :class="{ failed: entry.item?.status === 'failed' }">
              <icon-exclamation-circle v-if="entry.item?.status === 'failed'" />
              <template v-else><i></i><i></i><i></i></template>
            </div>
            <div v-if="entry.item?.status === 'running'" class="generating-scan"></div>
            <a-tag v-if="entry.item?.status === 'failed'" class="cell-status" color="red" size="small">
              生成失败
            </a-tag>
            <a-tooltip v-if="entry.item?.resultUrl" content="查看大图">
              <button type="button" class="open-result" @click="openResultPreview(entry.item.resultUrl)">
                <icon-expand />
              </button>
            </a-tooltip>
            <div class="cell-meta">
              <strong>{{ entry.unit.name }}</strong>
              <span>
                {{ entry.unit.specification.width }}×{{ entry.unit.specification.height }}
                · {{ entry.unit.specification.format.toUpperCase() }}
              </span>
            </div>
          </div>
          <p v-if="entry.item?.errorMessage" class="cell-error" :title="entry.item.errorMessage">
            {{ entry.item.errorMessage }}
          </p>
        </article>
      </div>

      <a-empty v-else description="当前没有可用输出视角" />
    </div>

    <footer v-if="showTaskActions" class="canvas-footer">
      <a-button v-if="canRetry" :loading="actionLoading" @click="emit('retry')">
        <template #icon><icon-refresh /></template>重试失败项
      </a-button>
      <a-button v-if="isTaskActive" status="danger" :loading="actionLoading" @click="emit('cancel')">
        取消未执行项
      </a-button>
    </footer>

    <AiImageViewer ref="imageViewerRef" :images="viewerImages" />
  </section>
</template>

<script setup lang="ts">
import type { WhiteImageSubmissionStage } from './types'
import whiteImageDemoSource from '@/assets/images/studio/white-image-demo-source.webp'
import whiteImageDemoResult from '@/assets/images/studio/white-image-demo-result.webp'
import type {
  GenerationTask,
  GenerationTaskStatus,
  WhiteImageOutputPlan,
  WhiteImageRuntimeConfig,
  getStudioAssetOriginalUrls,
} from '@/apis/studio/white-image'

const props = defineProps<{
  config: WhiteImageRuntimeConfig
  selectedPlan?: WhiteImageOutputPlan
  task?: GenerationTask
  submissionStage: WhiteImageSubmissionStage
  submissionProgress: number
  refreshing: boolean
  actionLoading: boolean
}>()

const emit = defineEmits<{
  'refresh': []
  'retry': []
  'cancel': []
  'open-task-center': []
}>()

const taskStatusMap: Record<GenerationTaskStatus, { label: string, color: string }> = {
  queued: { label: '排队中', color: 'arcoblue' },
  generating: { label: '生成中', color: 'blue' },
  completed: { label: '已完成', color: 'green' },
  partial_success: { label: '部分完成', color: 'orange' },
  failed: { label: '生成失败', color: 'red' },
  canceled: { label: '已取消', color: 'gray' },
}
const submitting = computed(() => props.submissionStage !== 'idle')
const isTaskActive = computed(() => props.task?.status === 'queued' || props.task?.status === 'generating')
const completedItemCount = computed(() => props.task?.items?.filter((item) => item.resultUrl).length || 0)
const hasVisibleResults = computed(() => completedItemCount.value > 0)
const showProgress = computed(() => submitting.value || isTaskActive.value)
const showIdleCanvas = computed(() => !props.task && !submitting.value)
const showGeneratingCanvas = computed(() => showProgress.value && !hasVisibleResults.value)
const showTaskEmptyState = computed(() => Boolean(props.task && !isTaskActive.value && !hasVisibleResults.value))
const showTerminalStatus = computed(() => Boolean(
  props.task && ['partial_success', 'failed', 'canceled'].includes(props.task.status),
))
const canRetry = computed(() => Boolean(
  props.task?.failedItemCount
  && (props.task.status === 'failed' || props.task.status === 'partial_success'),
))
const showTaskActions = computed(() => Boolean(isTaskActive.value || canRetry.value))
const taskStatusMeta = computed(() => props.task
  ? taskStatusMap[props.task.status] || { label: props.task.status, color: 'gray' }
  : { label: '', color: 'gray' })
const canvasEntries = computed(() => (props.selectedPlan?.units || []).map((unit) => ({
  unit,
  item: props.task?.items?.find((item) => item.code === unit.code),
})))
const imageViewerRef = ref<{ open: (index?: number) => void }>()
const viewerImages = ref<Array<{ src: string, alt: string, thumbnail?: string }>>([])
const displayProgress = computed(() => {
  if (props.submissionStage !== 'idle') return Math.max(0, Math.min(100, props.submissionProgress))
  return Math.max(0, Math.min(100, Math.round(Number(props.task?.progress || 0))))
})

function openImagePreview(index = 0) {
  viewerImages.value = [
    { src: whiteImageDemoSource, alt: '青柠绿羽绒服示例原图' },
    { src: whiteImageDemoResult, alt: '青柠绿羽绒服白底图示例效果' },
  ]
  nextTick(() => imageViewerRef.value?.open(index))
}

/** 用户明确打开大图时批量申请本任务原图，画布平时始终只加载缩略图。 */
async function openResultPreview(resultUrl: string) {
  const entries = canvasEntries.value.filter((entry) => entry.item?.resultUrl)
  const assetIds = entries.map((entry) => entry.item?.resultAssetId).filter((id): id is string => Boolean(id))
  let originalUrlMap = new Map<string, string>()
  if (assetIds.length) {
    try {
      // 1、一次请求换取当前结果集的原图地址，避免逐图片数据库和网络请求。
      const response = await getStudioAssetOriginalUrls(assetIds)
      originalUrlMap = new Map(response.data.map((item) => [item.assetId, item.url]))
    } catch {
      // 2、临时授权失败时仍可使用已有缩略图打开查看器，不中断画布操作。
    }
  }
  viewerImages.value = entries.map((entry) => ({
    src: originalUrlMap.get(entry.item?.resultAssetId || '') || entry.item!.resultUrl!,
    thumbnail: entry.item!.resultUrl!,
    alt: entry.unit.name,
  }))
  const index = entries.findIndex((entry) => entry.item?.resultUrl === resultUrl)
  nextTick(() => imageViewerRef.value?.open(index < 0 ? 0 : index))
}
</script>

<style scoped lang="scss">
.canvas-header { display: flex; align-items: center; justify-content: flex-end; gap: 16px; }
.canvas-actions { display: flex; align-items: center; gap: 3px; }
.canvas-result-count { margin-right: 5px; color: var(--color-text-3); font-size: 10px; }

/* 创作工作台采用视口约束布局，结果图片不得反向撑高页面。 */
.canvas-panel {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  flex-direction: column;
}

.canvas-header {
  min-height: 46px;
  flex: 0 0 46px;
  padding: 0 2px 10px;
  box-sizing: border-box;
}

.canvas-stage {
  position: relative;
  display: flex;
  min-width: 0;
  min-height: 0;
  flex: 1;
  padding: 12px;
  overflow: hidden;
  border-radius: 13px;
  box-sizing: border-box;
  background-color: var(--beiji-bg-deep);
  background-image: radial-gradient(color-mix(in srgb, var(--beiji-line-strong) 28%, transparent) .65px, transparent .65px);
  background-size: 20px 20px;
}

.canvas-progress { position: absolute; z-index: 8; top: 0; right: 0; left: 0; height: 3px; }
.progress-track { width: 100%; height: 3px; overflow: hidden; background: color-mix(in srgb, var(--beiji-line) 56%, transparent); }
.progress-track i { position: relative; display: block; height: 100%; border-radius: 0 999px 999px 0; background: linear-gradient(90deg, rgb(var(--primary-6)), #c7ff65); transition: width .35s ease; }
.progress-track i::after { position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgb(255 255 255 / 58%), transparent); content: ''; transform: translateX(-100%); animation: progress-shimmer 1.8s infinite; }
.canvas-progress b { position: absolute; top: 12px; right: 12px; padding: 4px 7px; border: 1px solid color-mix(in srgb, var(--beiji-line) 74%, transparent); border-radius: 6px; color: rgb(var(--primary-6)); background: color-mix(in srgb, var(--beiji-surface) 88%, transparent); font-size: 10px; font-variant-numeric: tabular-nums; line-height: 1; backdrop-filter: blur(10px); }

.canvas-empty-state, .generating-field {
  display: flex;
  width: 100%;
  height: 100%;
  min-height: 0;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}
.demo-showcase {
  display: flex;
  width: min(900px, 92%);
  max-width: 100%;
  height: min(540px, 86%);
  max-height: 100%;
  margin: auto;
  align-items: center;
  justify-content: center;
  animation: result-enter .45s ease both;
}
.demo-comparison { display: grid; width: 100%; min-width: 0; grid-template-columns: minmax(0, 1fr) 48px minmax(0, 1fr); align-items: center; gap: 14px; }
.demo-comparison figure { min-width: 0; margin: 0; }
.demo-image-trigger { position: relative; display: block; width: 100%; padding: 0; overflow: hidden; aspect-ratio: 1; border: 1px solid color-mix(in srgb, var(--beiji-line) 76%, transparent); border-radius: 16px; background: #fff; box-shadow: 0 18px 54px rgb(0 0 0 / 8%); cursor: zoom-in; transition: border-color .2s ease, box-shadow .2s ease, transform .2s ease; }
.demo-image-trigger:hover, .demo-image-trigger:focus-visible { border-color: color-mix(in srgb, var(--beiji-accent) 68%, var(--beiji-line)); box-shadow: 0 22px 64px rgb(0 0 0 / 11%); outline: 0; transform: translateY(-2px); }
.demo-image-trigger:focus-visible { box-shadow: 0 0 0 3px color-mix(in srgb, var(--beiji-accent) 16%, transparent), 0 22px 64px rgb(0 0 0 / 11%); }
.demo-image-trigger img { display: block; width: 100%; height: 100%; object-fit: contain; }
.demo-comparison figcaption { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 10px 3px 0; }
.demo-comparison figcaption strong { flex: 0 0 auto; color: var(--color-text-1); font-size: 12px; font-weight: 650; }
.demo-comparison figcaption span { overflow: hidden; color: var(--color-text-3); font-size: 9px; text-align: right; text-overflow: ellipsis; white-space: nowrap; }
.demo-arrow { display: grid; width: 34px; height: 34px; place-self: center; place-items: center; border: 1px solid color-mix(in srgb, var(--beiji-accent) 28%, var(--beiji-line)); border-radius: 50%; color: rgb(var(--primary-6)); background: color-mix(in srgb, var(--beiji-accent) 8%, var(--beiji-surface)); box-shadow: 0 8px 24px rgb(0 0 0 / 6%); font-size: 14px; }
.demo-preview-icon { position: absolute; right: 14px; bottom: 14px; display: grid; width: 32px; height: 32px; place-items: center; border: 1px solid rgb(255 255 255 / 16%); border-radius: 9px; color: #fff; background: rgb(9 14 11 / 52%); opacity: 0; backdrop-filter: blur(10px); transition: opacity .18s ease, transform .18s ease; }
.demo-image-trigger:hover .demo-preview-icon, .demo-image-trigger:focus-visible .demo-preview-icon { opacity: 1; transform: translateY(-1px); }
.canvas-empty-state.is-error .empty-aperture { color: rgb(var(--danger-6)); }

.generating-field { overflow: hidden; }
.generating-field::before { position: absolute; width: 320px; height: 320px; border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, var(--beiji-accent) 8%, transparent), transparent 66%); content: ''; animation: field-breathe 2.8s ease-in-out infinite; }
.generating-orbit { position: relative; width: 96px; height: 96px; }
.generating-orbit i { position: absolute; inset: 0; border: 1px solid color-mix(in srgb, var(--beiji-accent) 28%, transparent); border-radius: 28px; animation: orbit 8s linear infinite; }
.generating-orbit i:nth-child(2) { inset: 13px; border-radius: 21px; animation-duration: 6s; animation-direction: reverse; }
.generating-orbit i:nth-child(3) { inset: 27px; border-radius: 14px; animation-duration: 4s; }
.generating-orbit span { position: absolute; inset: 43px; border-radius: 50%; background: var(--beiji-accent); box-shadow: 0 0 22px color-mix(in srgb, var(--beiji-accent) 62%, transparent); }

.result-canvas {
  display: grid;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: repeat(2, minmax(0, 1fr));
  grid-auto-rows: minmax(0, 1fr);
  gap: 10px;
}
.result-canvas.count-1 { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); }
.result-canvas.count-2 { grid-template-rows: minmax(0, 1fr); }
.result-canvas.count-3 .canvas-cell:first-child { grid-row: span 2; }
.result-canvas.count-5, .result-canvas.count-6 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.result-canvas.count-5 .canvas-cell:first-child { grid-column: auto; }
.result-canvas.has-many { overflow-y: auto; grid-template-columns: repeat(3, minmax(220px, 1fr)); grid-auto-rows: minmax(240px, 1fr); }

.canvas-cell { position: relative; min-width: 0; min-height: 0; overflow: hidden; border: 1px solid color-mix(in srgb, var(--beiji-line) 76%, transparent); border-radius: 10px; background: var(--beiji-surface-raised); animation: result-enter .38s ease both; transition: border-color .2s ease, transform .2s ease; }
.canvas-cell.ready:hover { border-color: color-mix(in srgb, var(--beiji-accent) 62%, transparent); transform: translateY(-1px); }
.cell-media { position: relative; width: 100%; height: 100%; min-height: 0; overflow: hidden; background: color-mix(in srgb, var(--beiji-surface-soft) 72%, var(--beiji-surface-raised)); }
.canvas-cell.ready .cell-media { background: #fff; }
.result-image-trigger { display: block; width: 100%; height: 100%; padding: 0; border: 0; background: #fff; cursor: zoom-in; }
.result-image-trigger img { display: block; width: 100%; height: 100%; object-fit: contain; transition: transform .25s ease; }
.result-image-trigger:hover img { transform: scale(1.015); }
.cell-skeleton { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 8px; overflow: hidden; }
.cell-skeleton::after { position: absolute; inset: 0; background: linear-gradient(110deg, transparent 30%, color-mix(in srgb, var(--beiji-line-strong) 18%, transparent) 48%, transparent 66%); content: ''; transform: translateX(-100%); animation: scan 2.2s infinite; }
.cell-skeleton i { width: 7px; height: 7px; border-radius: 50%; background: color-mix(in srgb, var(--color-text-4) 54%, transparent); animation: skeleton-dot 1.4s ease-in-out infinite; }
.cell-skeleton i:nth-child(2) { animation-delay: .16s; }
.cell-skeleton i:nth-child(3) { animation-delay: .32s; }
.cell-skeleton.failed { color: rgb(var(--danger-6)); font-size: 24px; }
.cell-skeleton.failed::after { display: none; }
.generating-scan { position: absolute; inset: 0; background: linear-gradient(110deg, transparent 28%, color-mix(in srgb, var(--beiji-accent) 9%, transparent) 48%, transparent 68%); transform: translateX(-100%); animation: scan 2.2s infinite; }
.cell-status { position: absolute; z-index: 3; top: 10px; left: 10px; }
.open-result { position: absolute; z-index: 4; top: 10px; right: 10px; display: grid; width: 30px; height: 30px; padding: 0; place-items: center; border: 1px solid rgb(255 255 255 / 16%); border-radius: 8px; color: #fff; background: rgb(12 18 15 / 58%); cursor: zoom-in; opacity: 0; backdrop-filter: blur(10px); transition: .2s; }
.canvas-cell:hover .open-result { opacity: 1; }
.cell-meta { position: absolute; z-index: 3; right: 0; bottom: 0; left: 0; display: flex; min-height: 52px; align-items: flex-end; justify-content: space-between; gap: 12px; padding: 22px 13px 10px; color: #fff; background: linear-gradient(transparent, rgb(6 9 7 / 72%)); box-sizing: border-box; opacity: .92; }
.cell-meta strong { overflow: hidden; font-size: 12px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.cell-meta span { flex: 0 0 auto; color: rgb(255 255 255 / 62%); font-size: 9px; }
.cell-error { position: absolute; z-index: 4; right: 10px; bottom: 54px; left: 10px; overflow: hidden; margin: 0; padding: 7px 8px; border-radius: 7px; color: rgb(var(--danger-6)); background: rgb(var(--danger-1)); font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }

.canvas-footer { display: flex; min-height: 50px; flex: 0 0 50px; align-items: flex-end; justify-content: flex-end; gap: 8px; padding: 10px 2px 0; box-sizing: border-box; }

@keyframes progress-shimmer { to { transform: translateX(100%); } }
@keyframes scan { to { transform: translateX(100%); } }
@keyframes orbit { to { transform: rotate(360deg); } }
@keyframes field-breathe { 50% { opacity: .54; transform: scale(1.08); } }
@keyframes skeleton-dot { 50% { opacity: .35; transform: translateY(-3px); } }
@keyframes result-enter { from { opacity: 0; transform: scale(.985); } }

@media (max-width: 900px) {
  .canvas-actions .arco-btn:nth-last-child(1) { display: none; }
  .result-canvas.count-5, .result-canvas.count-6, .result-canvas.has-many { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .canvas-footer { align-items: flex-end; flex-direction: row; }
}

@media (max-width: 640px) {
  .canvas-panel { min-height: 496px; }
  .canvas-header { min-height: 44px; flex-basis: 44px; }
  .canvas-stage { padding: 8px; }
  .demo-showcase { width: 100%; height: auto; max-height: none; }
  .demo-comparison { grid-template-columns: minmax(0, 1fr) 28px minmax(0, 1fr); gap: 6px; }
  .demo-image-trigger { border-radius: 11px; }
  .demo-arrow { width: 26px; height: 26px; font-size: 11px; }
  .demo-comparison figcaption { display: grid; gap: 2px; padding-top: 7px; }
  .demo-comparison figcaption span { text-align: left; }
  .demo-preview-icon { right: 8px; bottom: 8px; width: 27px; height: 27px; }
  .result-canvas, .result-canvas.count-1, .result-canvas.count-5, .result-canvas.count-6, .result-canvas.has-many { height: auto; overflow: visible; grid-template-columns: 1fr; grid-template-rows: none; grid-auto-rows: 300px; }
  .result-canvas.count-3 .canvas-cell:first-child { grid-row: auto; }
  .cell-meta span { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  .progress-track i::after, .generating-field::before, .generating-orbit i, .cell-skeleton::after, .cell-skeleton i, .generating-scan { animation: none; }
}
</style>
