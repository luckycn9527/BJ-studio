import type { AxiosProgressEvent } from 'axios'
import http from '@/utils/http'

/** 白底图参考图视角选项。 */
export interface WhiteImageViewOption {
  value: string
  label: string
}

/** 白底图参考图输入槽位。 */
export interface WhiteImageInputSlot {
  code: string
  name: string
  description: string
  required: boolean
  minCount: number
  maxCount: number
  acceptedMimeTypes: string[]
  maxFileSizeMb: number
  sourceTypes: string[]
  requireViewLabel: boolean
  viewOptions: WhiteImageViewOption[]
}

/** 白底图业务参数选项。 */
export interface WhiteImageOption {
  code: string
  name: string
  value: string
  description?: string
  isDefault: boolean
}

/** 白底图页面字段。 */
export interface WhiteImageField {
  code: string
  label: string
  component: 'card_radio' | 'select'
  selectionMode: 'single' | 'multiple'
  required: boolean
  defaultValue: string
  help?: string
  options: WhiteImageOption[]
}

/** 创作端允许选择的生成模型。 */
export interface WhiteImageModelOption {
  code: string
  name: string
  provider: string
  description?: string
  isDefault: boolean
}

/** 白底图输出单元。 */
export interface WhiteImageOutputUnit {
  id: string
  code: string
  name: string
  description: string
  required: boolean
  specification: WhiteImageOutputSpecification
}

/** 白底图输出方案。 */
export interface WhiteImageOutputPlan {
  id: string
  code: string
  name: string
  description: string
  resultLayout: string
  isDefault: boolean
  units: WhiteImageOutputUnit[]
}

/** 白底图默认输出规格。 */
export interface WhiteImageOutputSpecification {
  aspectRatio: string
  width: number
  height: number
  format: string
  background: string
  quality: string
  allowShadow: boolean
}

/** 白底图页面运行配置。 */
export interface WhiteImageRuntimeConfig {
  templateId: string
  code: string
  name: string
  description: string
  configHash: string
  updatedAt: string
  inputSlots: WhiteImageInputSlot[]
  models: WhiteImageModelOption[]
  defaultModelCode: string
  fields: WhiteImageField[]
  outputPlans: WhiteImageOutputPlan[]
  defaultOutputPlanCode: string
  qualityStandards: Array<{
    code: string
    name: string
    description?: string
    severity: 'info' | 'warning' | 'error'
  }>
}

/** 查询当前品牌实时生效的白底图运行配置。 */
export function getWhiteImageRuntimeConfig() {
  return http.get<WhiteImageRuntimeConfig>('/studio/white-image/config')
}

/** 已上传且可用于 AI 生成的图片资产。 */
export interface StudioImageAsset {
  id: string
  name: string
  mimeType: string
  fileSize: number
  previewUrl: string
}

/** 白底图任务创建参数。 */
export interface WhiteImageTaskCreateReq {
  templateId: string
  configHash: string
  modelCode: string
  outputPlanCode: string
  name?: string
  idempotencyKey: string
  references: Array<{
    assetId: string
    slotCode: string
    viewCode?: string
  }>
  parameters: Record<string, string[]>
}

/** 单个生成输出项。 */
export interface GenerationTaskItem {
  id: string
  code: string
  name: string
  sequenceNo: number
  status: GenerationItemStatus
  progress: number
  attemptCount: number
  maxAttempts: number
  errorMessage?: string
  resultAssetId?: string
  resultUrl?: string
  startedAt?: string
  completedAt?: string
}

export type GenerationTaskStatus = 'queued' | 'generating' | 'partial_success' | 'completed' | 'failed' | 'canceled'
export type GenerationItemStatus = 'pending' | 'retry_wait' | 'running' | 'succeeded' | 'failed' | 'canceled'

/** 任务列表使用的输入或输出图片摘要。 */
export interface GenerationTaskAsset {
  id: string
  name: string
  url: string
  viewCode?: string
}

/** 任务中心任务。 */
export interface GenerationTask {
  id: string
  taskNo: string
  name: string
  generationType: string
  outputPlanCode?: string
  modelCode?: string
  modelName?: string
  status: GenerationTaskStatus
  progress: number
  totalItemCount: number
  successItemCount: number
  failedItemCount: number
  errorMessage?: string
  createdAt: string
  startedAt?: string
  completedAt?: string
  inputAssetCount: number
  resultAssetCount: number
  inputAssets: GenerationTaskAsset[]
  resultAssets: GenerationTaskAsset[]
  /** 仅任务详情返回；列表摘要不携带输出项。 */
  items?: GenerationTaskItem[]
}

/** 任务中心轮询使用的轻量进度快照，不携带图片 URL。 */
export interface GenerationTaskProgress {
  taskNo: string
  status: GenerationTaskStatus
  progress: number
  totalItemCount: number
  successItemCount: number
  failedItemCount: number
  /** 结果修订号发生变化时重新获取有限图片摘要。 */
  resultRevision: number
  errorMessage?: string
  startedAt?: string
  completedAt?: string
  updatedAt?: string
}

/** SSE 或进度校准触发后按需读取的任务图片摘要。 */
export interface GenerationTaskAssetSummary {
  taskNo: string
  inputAssetCount: number
  resultAssetCount: number
  inputAssets: GenerationTaskAsset[]
  resultAssets: GenerationTaskAsset[]
  updatedAt?: string
}

/** 大图查看器按需申请的原图临时地址。 */
export interface StudioAssetOriginalUrl {
  assetId: string
  url: string
  expiresInSeconds: number
}

/** 当前品牌已启用的智能创作类别。 */
export interface GenerationType {
  code: string
  name: string
}

/** 通用分页结果。 */
export interface PageResult<T> {
  page: number
  limit: number
  totalItems: number
  totalPages: number
  isLast: boolean
  items: T[]
}

/** 上传一张参考图。 */
export function uploadStudioImage(file: File, onProgress?: (loaded: number, total: number) => void) {
  const data = new FormData()
  data.append('file', file)
  return http.post<StudioImageAsset>('/studio/assets/images', data, {
    onUploadProgress: (event: AxiosProgressEvent) => onProgress?.(event.loaded, event.total || file.size),
  })
}

/** 创建异步白底图任务。 */
export function createWhiteImageTask(data: WhiteImageTaskCreateReq) {
  return http.post<GenerationTask>('/studio/white-image/tasks', data)
}

/** 查询任务中心。 */
export function getGenerationTasks(params: { page: number, limit: number, keyword?: string, status?: string, generationType?: string }) {
  return http.get<PageResult<GenerationTask>>('/studio/tasks', params)
}

/** 批量查询活动任务进度；轮询响应不包含图片，避免 OSS 签名 URL 反复变化。 */
export function getGenerationTaskProgress(taskNos: string[]) {
  return http.get<GenerationTaskProgress[]>('/studio/tasks/progress', { taskNos: taskNos.join(',') })
}

/** 查询任务列表所需的有限缩略图摘要。 */
export function getGenerationTaskAssetSummary(taskNo: string) {
  return http.get<GenerationTaskAssetSummary>(`/studio/tasks/${taskNo}/asset-summary`)
}

/** 当前品牌登录用户按需申请一张高清原图地址。 */
export function getStudioAssetOriginalUrl(assetId: string) {
  return http.get<StudioAssetOriginalUrl>(`/studio/assets/${assetId}/original-url`)
}

/** 为大图查看器批量申请高清原图地址，避免逐图发送 HTTP 请求。 */
export function getStudioAssetOriginalUrls(assetIds: string[]) {
  return http.post<StudioAssetOriginalUrl[]>('/studio/assets/original-urls', { assetIds })
}

/** 查询任务中心可用的生成类别筛选项。 */
export function getGenerationTypes() {
  return http.get<GenerationType[]>('/studio/generation-types')
}

/** 查询任务及全部输出结果。 */
export function getGenerationTask(taskNo: string) {
  return http.get<GenerationTask>(`/studio/tasks/${taskNo}`)
}

/** 重试失败的输出结果。 */
export function retryGenerationTask(taskNo: string) {
  return http.post<GenerationTask>(`/studio/tasks/${taskNo}/retry`)
}

/** 取消尚未执行的输出结果。 */
export function cancelGenerationTask(taskNo: string) {
  return http.post<GenerationTask>(`/studio/tasks/${taskNo}/cancel`)
}
