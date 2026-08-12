import http from '@/utils/http'

const BASE_URL = '/studio/config/white-image'

export interface WhiteImageConfigOption {
  id?: string
  code: string
  name: string
  value: string
  description?: string
  promptFragment: string
  isDefault: boolean
  sort: number
  status: 'enable' | 'disable'
}

export interface WhiteImageConfigField {
  groupId?: string
  code: string
  label: string
  component: 'card_radio' | 'select'
  required: boolean
  defaultValue: string
  help?: string
  groupCode: string
  groupName: string
  selectionMode: 'single' | 'multiple'
  promptSection: 'subject' | 'material' | 'composition' | 'environment' | 'constraint'
  options: WhiteImageConfigOption[]
}

export interface WhiteImageConfigUnit {
  id?: string
  code: string
  name: string
  description?: string
  promptFragment: string
  negativePrompt?: string
  width: number
  height: number
  aspectRatio: string
  format: 'png' | 'jpeg' | 'webp'
  background: string
  quality: 'standard' | 'high'
  allowShadow: boolean
  required: boolean
  sort: number
  status: 'enable' | 'disable'
}

export interface WhiteImageConfigPlan {
  id?: string
  code: string
  name: string
  description?: string
  resultLayout: 'single' | 'grid' | 'sequence'
  isDefault: boolean
  sort: number
  status: 'enable' | 'disable'
  units: WhiteImageConfigUnit[]
}

export interface WhiteImageQualityStandard {
  code: string
  name: string
  description?: string
  severity: 'info' | 'warning' | 'error'
  enabled: boolean
  sort: number
}

export interface WhiteImageAvailableModel {
  modelProfileId: string
  profileCode: string
  name: string
  providerCode: string
  apiMode: 'generate' | 'edit' | 'custom' | string
  maxReferenceImages: number
  aspectRatios: string[]
  resolutions: string[]
  outputFormats: string[]
  description?: string
}

export interface WhiteImageModelConfig {
  id?: string
  modelProfileId: string
  profileCode: string
  profileName: string
  providerCode: string
  apiMode: string
  displayName: string
  description?: string
  isDefault: boolean
  allowFallback: boolean
  sort: number
  status: 'enable' | 'disable'
}

export interface WhiteImageAdminConfig {
  templateId: string
  templateCode: string
  generationType: string
  templateName: string
  templateDescription?: string
  configHash: string
  updatedAt: string
  basePrompt: string
  negativePrompt: string
  inputSettings: {
    minCount: number
    maxCount: number
    maxFileSizeMb: number
    acceptedMimeTypes: string[]
    requireViewLabel: boolean
    viewOptions: Array<{ value: string, label: string }>
  }
  models: WhiteImageModelConfig[]
  availableModels: WhiteImageAvailableModel[]
  fields: WhiteImageConfigField[]
  outputPlans: WhiteImageConfigPlan[]
  qualityStandards: WhiteImageQualityStandard[]
}

export type WhiteImageAdminConfigSaveReq = Omit<
  WhiteImageAdminConfig,
  'templateId' | 'templateCode' | 'generationType' | 'updatedAt' | 'availableModels'
>

/** 查询当前品牌实时生效的白底图编辑配置。 */
export function getWhiteImageAdminConfig() {
  return http.get<WhiteImageAdminConfig>(BASE_URL)
}

/** 保存白底图配置，事务提交后工作台立即读取最新内容。 */
export function saveWhiteImageAdminConfig(data: WhiteImageAdminConfigSaveReq) {
  return http.put<WhiteImageAdminConfig>(BASE_URL, data)
}
