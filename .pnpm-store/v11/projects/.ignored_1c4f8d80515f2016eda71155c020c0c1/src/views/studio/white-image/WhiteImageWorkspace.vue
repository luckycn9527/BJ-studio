<template>
  <div class="white-image-page">
    <a-spin :loading="loading" class="page-loading">
      <a-result v-if="errorMessage" status="error" title="创作配置加载失败" :subtitle="errorMessage">
        <template #extra><a-button type="primary" @click="loadConfig(true)">重新加载</a-button></template>
      </a-result>

      <div v-else-if="config" class="workspace-grid">
        <WhiteImageInputPanel
          :config="config"
          :input-slot="primaryInputSlot"
          :reference-files="referenceFiles"
          :selected-model-code="selectedModelCode"
          :selected-plan-code="selectedPlanCode"
          :selected-plan="selectedPlan"
          :form-values="formValues"
          :submitting="submitting"
          :locked="submitting || isTaskActive"
          @add-files="addReferenceFiles"
          @remove-file="removeFile"
          @update-view="updateReferenceView"
          @update-model="selectedModelCode = $event"
          @update-plan="selectedPlanCode = $event"
          @update-field="updateField"
          @toggle-option="toggleOption"
          @submit="submitGeneration"
        />

        <main class="canvas-workspace">
          <WhiteImageCanvas
            :config="config"
            :selected-plan="selectedPlan"
            :task="activeTask"
            :submission-stage="submissionStage"
            :submission-progress="submissionProgress"
            :refreshing="taskRefreshing"
            :action-loading="actionLoading"
            @refresh="refreshActiveTask(false)"
            @retry="retryTask"
            @cancel="cancelTask"
            @open-task-center="openTaskCenter"
          />
        </main>
      </div>
    </a-spin>
  </div>
</template>

<script setup lang="ts">
import { Message, Modal } from '@arco-design/web-vue'
import { useGenerationTaskEvents } from '../useGenerationTaskEvents'
import WhiteImageCanvas from './WhiteImageCanvas.vue'
import WhiteImageInputPanel from './WhiteImageInputPanel.vue'
import type { WhiteImageReferenceFile, WhiteImageSubmissionStage } from './types'
import {
  type GenerationTask,
  type GenerationTaskProgress,
  type WhiteImageModelOption,
  type WhiteImageOutputPlan,
  type WhiteImageRuntimeConfig,
  cancelGenerationTask,
  createWhiteImageTask,
  getGenerationTask,
  getGenerationTaskProgress,
  getWhiteImageRuntimeConfig,
  retryGenerationTask,
  uploadStudioImage,
} from '@/apis/studio/white-image'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const errorMessage = ref('')
const config = ref<WhiteImageRuntimeConfig>()
const selectedModelCode = ref('')
const selectedPlanCode = ref('')
const referenceFiles = ref<WhiteImageReferenceFile[]>([])
const formValues = reactive<Record<string, string | string[]>>({})
const activeTask = ref<GenerationTask>()
const submissionStage = ref<WhiteImageSubmissionStage>('idle')
const submissionProgress = ref(0)
const taskRefreshing = ref(false)
const actionLoading = ref(false)
let configRequestSequence = 0
let submissionIdempotencyKey = ''
let pollTimer: number | undefined
let polling = false
const sseConnected = ref(false)

/** SSE 断开时用于工作台一致性校准的轮询间隔。 */
const FALLBACK_POLL_INTERVAL_MS = 15_000

/**
 * 创建兼容 HTTP 内网穿透和旧版浏览器的 UUID。
 * randomUUID 仅在安全上下文中稳定可用，因此不能直接作为上传与任务创建的前置依赖。
 */
function createClientUuid() {
  // 1、HTTPS、localhost 等安全上下文优先使用浏览器原生 UUID。
  const webCrypto = globalThis.crypto
  if (typeof webCrypto?.randomUUID === 'function') return webCrypto.randomUUID()

  // 2、HTTP 环境降级为 UUID v4；优先使用 getRandomValues，极旧浏览器再使用 Math.random。
  const bytes = new Uint8Array(16)
  if (typeof webCrypto?.getRandomValues === 'function') {
    webCrypto.getRandomValues(bytes)
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256)
    }
  }
  bytes[6] = (bytes[6] & 0x0F) | 0x40
  bytes[8] = (bytes[8] & 0x3F) | 0x80
  const value = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${value.slice(0, 8)}-${value.slice(8, 12)}-${value.slice(12, 16)}-${value.slice(16, 20)}-${value.slice(20)}`
}

const primaryInputSlot = computed(() => config.value?.inputSlots[0])
const selectedPlan = computed<WhiteImageOutputPlan | undefined>(() =>
  config.value?.outputPlans.find((plan) => plan.code === selectedPlanCode.value),
)
const selectedModel = computed<WhiteImageModelOption | undefined>(() =>
  config.value?.models.find((model) => model.code === selectedModelCode.value),
)
const submitting = computed(() => submissionStage.value !== 'idle')
const isTaskActive = computed(() => activeTask.value?.status === 'queued' || activeTask.value?.status === 'generating')

function resetRuntimeSelection(runtimeConfig: WhiteImageRuntimeConfig) {
  selectedModelCode.value = runtimeConfig.defaultModelCode
  selectedPlanCode.value = runtimeConfig.defaultOutputPlanCode
  Object.keys(formValues).forEach((key) => delete formValues[key])
  runtimeConfig.fields.forEach((field) => {
    const defaultOption = field.options.find((option) => option.isDefault)
    const defaultValue = field.defaultValue || defaultOption?.value || ''
    formValues[field.code] = field.selectionMode === 'multiple' && defaultValue ? [defaultValue] : defaultValue
  })
}

async function loadConfig(forceReset: boolean) {
  const requestSequence = ++configRequestSequence
  const previousHash = config.value?.configHash
  loading.value = true
  errorMessage.value = ''
  try {
    const response = await getWhiteImageRuntimeConfig()
    if (requestSequence !== configRequestSequence) return
    config.value = response.data
    if (forceReset || !previousHash || previousHash !== response.data.configHash) {
      resetRuntimeSelection(response.data)
      if (previousHash && previousHash !== response.data.configHash) Message.info('生成配置已更新，已应用最新选项')
    } else if (!response.data.outputPlans.some((plan) => plan.code === selectedPlanCode.value)) {
      selectedPlanCode.value = response.data.defaultOutputPlanCode
    }
    if (!response.data.models.some((model) => model.code === selectedModelCode.value)) {
      selectedModelCode.value = response.data.defaultModelCode
    }
    restoreTaskPlan(activeTask.value)
  } catch (error) {
    if (requestSequence !== configRequestSequence) return
    config.value = undefined
    errorMessage.value = error instanceof Error ? error.message : '请检查当前品牌的白底图能力配置。'
  } finally {
    if (requestSequence === configRequestSequence) loading.value = false
  }
}

function addReferenceFiles(files: File[]) {
  const slot = primaryInputSlot.value
  if (!slot || !files.length || isTaskActive.value) return
  const availableCount = Math.max(slot.maxCount - referenceFiles.value.length, 0)
  const candidates = files.slice(0, availableCount)
  let rejected = 0

  candidates.forEach((file) => {
    const validType = slot.acceptedMimeTypes.includes(file.type)
    const validSize = file.size <= slot.maxFileSizeMb * 1024 * 1024
    if (!validType || !validSize) {
      rejected += 1
      return
    }
    referenceFiles.value.push({
      id: `${file.name}-${file.lastModified}-${createClientUuid()}`,
      file,
      previewUrl: URL.createObjectURL(file),
      view: '',
    })
  })

  if (files.length > availableCount) Message.warning(`最多上传 ${slot.maxCount} 张参考图`)
  if (rejected) Message.warning(`${rejected} 张图片格式或大小不符合要求`)
}

function removeFile(id: string) {
  const target = referenceFiles.value.find((item) => item.id === id)
  if (target) URL.revokeObjectURL(target.previewUrl)
  referenceFiles.value = referenceFiles.value.filter((item) => item.id !== id)
}

function updateReferenceView(id: string, view: string) {
  const target = referenceFiles.value.find((item) => item.id === id)
  if (target) target.view = view
}

function updateField(code: string, value: string | string[]) {
  formValues[code] = value
}

function toggleOption(fieldCode: string, value: string, selectionMode: 'single' | 'multiple') {
  if (selectionMode === 'single') {
    formValues[fieldCode] = value
    return
  }
  const selected = Array.isArray(formValues[fieldCode]) ? [...formValues[fieldCode] as string[]] : []
  const index = selected.indexOf(value)
  if (index >= 0) selected.splice(index, 1)
  else selected.push(value)
  formValues[fieldCode] = selected
}

function validateGeneration() {
  const slot = primaryInputSlot.value
  if (!slot || referenceFiles.value.length < slot.minCount) {
    Message.warning(`请至少上传 ${slot?.minCount || 1} 张商品参考图`)
    return false
  }
  if (slot.requireViewLabel && referenceFiles.value.some((item) => !item.view)) {
    Message.warning('请为每张参考图选择视角')
    return false
  }
  const emptyField = config.value?.fields.find((field) => {
    const value = formValues[field.code]
    return field.required && (!value || (Array.isArray(value) && value.length === 0))
  })
  if (emptyField) {
    Message.warning(`请选择${emptyField.label}`)
    return false
  }
  if (!selectedPlan.value) {
    Message.warning('请选择输出套组')
    return false
  }
  if (!selectedModel.value) {
    Message.warning('请选择生成模型')
    return false
  }
  return true
}

async function submitGeneration() {
  if (!validateGeneration() || !config.value || !selectedPlan.value || !selectedModel.value || !primaryInputSlot.value) return
  submissionStage.value = 'uploading'
  submissionProgress.value = 0
  submissionIdempotencyKey ||= createClientUuid()
  try {
    // 1、按真实上传字节聚合素材进度；已成功上传的文件直接计为完成并复用资产 ID。
    const uploaded: WhiteImageReferenceFile[] = []
    const totalBytes = referenceFiles.value.reduce((sum, item) => sum + item.file.size, 0)
    let completedBytes = referenceFiles.value
      .filter((item) => item.assetId)
      .reduce((sum, item) => sum + item.file.size, 0)
    const updateUploadProgress = (currentFileBytes = 0) => {
      submissionProgress.value = totalBytes
        ? Math.min(20, Math.round(((completedBytes + currentFileBytes) / totalBytes) * 20))
        : 20
    }
    updateUploadProgress()
    for (const item of referenceFiles.value) {
      if (!item.assetId) {
        item.assetId = (await uploadStudioImage(item.file, (loaded) => updateUploadProgress(loaded))).data.id
        completedBytes += item.file.size
        updateUploadProgress()
      }
      uploaded.push(item)
    }

    // 2、创建父任务后保留在当前工作台，右侧按输出项持续同步进度和结果。
    submissionStage.value = 'creating'
    submissionProgress.value = 22
    const response = await createWhiteImageTask({
      templateId: config.value.templateId,
      configHash: config.value.configHash,
      modelCode: selectedModel.value.code,
      outputPlanCode: selectedPlan.value.code,
      idempotencyKey: submissionIdempotencyKey,
      references: uploaded.map((item) => ({
        assetId: item.assetId!,
        slotCode: primaryInputSlot.value!.code,
        viewCode: item.view || undefined,
      })),
      parameters: Object.fromEntries(Object.entries(formValues).map(([key, value]) => [
        key,
        Array.isArray(value) ? value : value ? [value] : [],
      ])),
    })
    activeTask.value = response.data
    restoreTaskPlan(response.data)
    submissionIdempotencyKey = ''
    await replaceTaskQuery(response.data.taskNo)
  } catch {
    // HTTP 层已经展示后端的明确错误；在此收敛异常，避免 Vue 报未处理的事件异常。
  } finally {
    submissionStage.value = 'idle'
    submissionProgress.value = 0
  }
}

async function refreshActiveTask(silent: boolean) {
  const taskNo = activeTask.value?.taskNo || routeTaskNo()
  if (!taskNo || polling) return
  polling = true
  if (!silent) taskRefreshing.value = true
  try {
    const response = await getGenerationTask(taskNo)
    activeTask.value = response.data
    restoreTaskPlan(response.data)
  } catch (error) {
    if (!silent) throw error
  } finally {
    polling = false
    if (!silent) taskRefreshing.value = false
  }
}

/** 将服务端轻量事件应用到画布；结果或失败项变化时再读取完整详情。 */
async function applyTaskProgress(snapshot: GenerationTaskProgress) {
  if (!activeTask.value || activeTask.value.taskNo !== snapshot.taskNo) return
  const requiresDetail = activeTask.value.successItemCount !== snapshot.successItemCount
    || activeTask.value.failedItemCount !== snapshot.failedItemCount
  Object.assign(activeTask.value, snapshot)
  if (requiresDetail) await refreshActiveTask(true)
}

/** SSE 连接正常时只响应推送，断线后通过轻量接口轮询当前任务。 */
async function pollActiveTask(force = false) {
  if ((sseConnected.value && !force) || polling || document.hidden || !activeTask.value || !isTaskActive.value) return
  const response = await getGenerationTaskProgress([activeTask.value.taskNo])
  if (response.data[0]) await applyTaskProgress(response.data[0])
}

const taskEvents = useGenerationTaskEvents({
  async onConnected() {
    sseConnected.value = true
    await pollActiveTask(true)
  },
  async onProgress(event) {
    await applyTaskProgress(event)
  },
  onDisconnected() {
    sseConnected.value = false
  },
})

async function retryTask() {
  if (!activeTask.value) return
  actionLoading.value = true
  try {
    activeTask.value = (await retryGenerationTask(activeTask.value.taskNo)).data
    restoreTaskPlan(activeTask.value)
    Message.success('失败输出已重新进入队列')
  } finally {
    actionLoading.value = false
  }
}

function cancelTask() {
  if (!activeTask.value) return
  Modal.confirm({
    title: '取消当前生成任务？',
    content: '尚未提交给 AI 的输出会停止，已经执行的结果仍会保留。',
    okButtonProps: { status: 'danger' },
    async onOk() {
      actionLoading.value = true
      try {
        activeTask.value = (await cancelGenerationTask(activeTask.value!.taskNo)).data
        Message.success('已取消未执行的输出')
      } finally {
        actionLoading.value = false
      }
    },
  })
}

function openTaskCenter() {
  if (!activeTask.value) return
  router.push({ path: '/studio/tasks', query: { taskNo: activeTask.value.taskNo } })
}

function restoreTaskPlan(task?: GenerationTask) {
  if (!task?.outputPlanCode || !config.value) return
  if (config.value.outputPlans.some((plan) => plan.code === task.outputPlanCode)) {
    selectedPlanCode.value = task.outputPlanCode
  }
  if (task.modelCode && config.value.models.some((model) => model.code === task.modelCode)) {
    selectedModelCode.value = task.modelCode
  }
}

function routeTaskNo() {
  return typeof route.query.taskNo === 'string' ? route.query.taskNo : undefined
}

async function replaceTaskQuery(taskNo?: string) {
  const query = { ...route.query }
  if (taskNo) query.taskNo = taskNo
  else delete query.taskNo
  await router.replace({ path: route.path, query })
}

function revokeReferencePreviews() {
  referenceFiles.value.forEach((item) => URL.revokeObjectURL(item.previewUrl))
}

async function handleBrandChanged() {
  taskEvents.stop()
  sseConnected.value = false
  revokeReferencePreviews()
  referenceFiles.value = []
  activeTask.value = undefined
  submissionIdempotencyKey = ''
  await replaceTaskQuery(undefined)
  await loadConfig(true)
  taskEvents.start()
}

/** 页面重新可见时主动校准一次，后台页面不产生持续请求。 */
function handleVisibilityChanged() {
  if (!document.hidden) void pollActiveTask(true)
}

onMounted(async () => {
  window.addEventListener('beiji:brand-changed', handleBrandChanged)
  document.addEventListener('visibilitychange', handleVisibilityChanged)
  await loadConfig(true)
  if (routeTaskNo()) await refreshActiveTask(false)
  taskEvents.start()
  pollTimer = window.setInterval(pollActiveTask, FALLBACK_POLL_INTERVAL_MS)
})

onBeforeUnmount(() => {
  taskEvents.stop()
  window.removeEventListener('beiji:brand-changed', handleBrandChanged)
  document.removeEventListener('visibilitychange', handleVisibilityChanged)
  if (pollTimer) window.clearInterval(pollTimer)
  revokeReferencePreviews()
})
</script>

<style scoped lang="scss">
.white-image-page {
  width: 100%;
  height: 100%;
  min-height: 0;
  padding: 0;
  overflow: hidden;
  box-sizing: border-box;
  background: var(--beiji-bg);
}

.page-loading { display: block; width: 100%; height: 100%; min-height: 420px; }

.workspace-grid {
  display: grid;
  width: 100%;
  height: 100%;
  min-height: 0;
  grid-template-columns: 360px minmax(0, 1fr);
  align-items: stretch;
  gap: 0;
  margin: 0;
}

.canvas-workspace {
  min-width: 0;
  min-height: 0;
  padding: 18px 28px 20px;
  overflow: hidden;
  box-sizing: border-box;
}

@media (max-width: 860px) {
  .white-image-page { height: auto; min-height: 100%; overflow: visible; }
  .workspace-grid { height: auto; grid-template-columns: 1fr; }
  .canvas-workspace { min-height: 620px; padding: 16px 14px 24px; overflow: visible; }
}

@media (max-width: 640px) {
  .canvas-workspace { min-height: 520px; padding: 12px; }
}
</style>
