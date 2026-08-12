<template>
  <GiPageLayout :margin="true" :default-collapsed="false" :header-style="{ padding: 0, borderBottom: 'none' }" :body-style="{ padding: 0, overflow: 'hidden' }">
    <template v-if="isDesktop" #left>
      <aside class="config-nav">
        <button class="back-link" type="button" @click="requestBack"><icon-arrow-left />返回能力列表</button>
        <nav>
          <button v-for="section in sections" :key="section.key" type="button" :class="{ active: activeSection === section.key }" @click="scrollToSection(section.key)">
            <GiSvgIcon :name="section.icon" :size="17" />
            <span>{{ section.name }}</span><small>{{ sectionCount(section.key) }}</small>
          </button>
        </nav>
      </aside>
    </template>

    <div ref="scrollContainerRef" class="detail-scroll" @scroll="handleContentScroll">
      <header class="detail-header">
        <div class="header-copy"><span class="eyebrow">WHITE IMAGE CONFIGURATION</span><h1>商品白底图配置</h1></div>
        <div class="header-actions">
          <a-tag v-if="isDirty" color="orange"><icon-edit /> 存在未保存修改</a-tag>
          <a-button @click="requestBack"><icon-arrow-left />能力列表</a-button>
          <a-button :loading="loading" @click="requestReload"><icon-refresh />刷新</a-button>
          <a-button v-if="canEdit" type="primary" :loading="saving" :disabled="!config || !isDirty" @click="saveConfig"><icon-save />保存并生效</a-button>
        </div>
      </header>

      <a-spin :loading="loading" class="config-loading">
        <a-result v-if="errorMessage" status="error" title="配置加载失败" :subtitle="errorMessage"><template #extra><a-button type="primary" @click="loadConfig">重新加载</a-button></template></a-result>
        <main v-else-if="config" class="config-content" :class="{ readonly: !canEdit }">
          <a-alert v-if="validationIssues.length" class="validation-summary" type="error" :show-icon="true">
            <template #title>有 {{ validationIssues.length }} 项配置需要完善，暂时无法保存</template>
            <div class="validation-links"><button v-for="(issue, index) in validationIssues.slice(0, 8)" :key="`${issue.controlId}-${index}`" type="button" @click="focusIssue(issue)">{{ index + 1 }}. {{ issue.message }}</button><span v-if="validationIssues.length > 8">另有 {{ validationIssues.length - 8 }} 项，请先处理以上问题后再次保存。</span></div>
          </a-alert>

          <ConfigSectionPanel id="section-base" v-model="sectionExpanded.base" number="01" title="基础配置" :summary="baseSummary">
            <div class="form-grid">
              <article class="config-card">
                <div class="card-title"><h3>模板信息</h3></div>
                <a-form :model="config" layout="vertical" :disabled="!canEdit">
                  <a-form-item label="模板名称" required><a-input id="template-name" v-model="config.templateName" placeholder="例如：商品白底图生成" :max-length="100" /></a-form-item>
                  <a-form-item label="模板说明"><a-textarea v-model="config.templateDescription" placeholder="说明该能力的适用场景和配置目的" :auto-size="{ minRows: 3, maxRows: 6 }" :max-length="1000" /></a-form-item>
                </a-form>
              </article>
              <article class="config-card">
                <div class="card-title"><h3>参考图约束</h3></div>
                <a-form :model="config.inputSettings" layout="vertical" :disabled="!canEdit">
                  <a-row :gutter="12">
                    <a-col :xs="24" :md="8"><a-form-item label="最少张数" required><a-input-number id="input-min-count" v-model="config.inputSettings.minCount" :min="1" :max="20" /></a-form-item></a-col>
                    <a-col :xs="24" :md="8"><a-form-item label="最多张数" required><a-input-number id="input-max-count" v-model="config.inputSettings.maxCount" :min="1" :max="20" /></a-form-item></a-col>
                  <a-col :xs="24" :md="8"><a-form-item label="单张上限（MB）" required><a-input-number v-model="config.inputSettings.maxFileSizeMb" :min="1" :max="30" /></a-form-item></a-col>
                  </a-row>
                  <a-form-item label="要求标注参考视角"><a-switch v-model="config.inputSettings.requireViewLabel" /></a-form-item>
                </a-form>
              </article>
            </div>

            <article id="reference-views-card" class="config-card block-card collapsible-card">
              <header class="subcard-header">
                <button type="button" :aria-expanded="baseBlockExpanded.views" @click="baseBlockExpanded.views = !baseBlockExpanded.views"><span><strong>参考图视角</strong><small>{{ config.inputSettings.viewOptions.length }} 个视角</small></span><icon-down class="entity-chevron" :class="{ collapsed: !baseBlockExpanded.views }" /></button>
                <a-button v-if="canEdit && baseBlockExpanded.views" type="outline" @click="addReferenceView"><icon-plus />添加参考视角</a-button>
              </header>
              <div v-show="baseBlockExpanded.views" class="subcard-body">
              <div v-if="config.inputSettings.viewOptions.length" class="reference-list">
                <article v-for="(view, index) in config.inputSettings.viewOptions" :key="`${view.value}-${index}`" class="reference-item" :data-focus-key="`reference:${index}`">
                  <a-form :model="view" layout="vertical" :disabled="!canEdit">
                    <a-row :gutter="14" align="end">
                      <a-col :xs="24" :md="10"><a-form-item label="视角名称" required><a-input :id="`reference-${index}-label`" v-model="view.label" placeholder="例如：45° 左前方" /></a-form-item></a-col>
                      <a-col :xs="24" :md="10"><a-form-item label="视角编码" required><a-input :id="`reference-${index}-value`" v-model="view.value" placeholder="例如：front_left_45" /></a-form-item></a-col>
                      <a-col :xs="24" :md="4"><a-popconfirm v-if="canEdit" content="确定删除这个参考视角吗？" @ok="removeReferenceView(index)"><a-button class="row-delete" long status="danger"><icon-delete />删除</a-button></a-popconfirm></a-col>
                    </a-row>
                  </a-form>
                </article>
              </div>
              <a-empty v-else description="暂无参考视角；如果要求标注参考视角，请至少添加一项" />
              </div>
            </article>

            <article class="config-card block-card collapsible-card">
              <header class="subcard-header">
                <button type="button" :aria-expanded="baseBlockExpanded.prompts" @click="baseBlockExpanded.prompts = !baseBlockExpanded.prompts"><strong>全局提示词</strong><icon-down class="entity-chevron" :class="{ collapsed: !baseBlockExpanded.prompts }" /></button>
              </header>
              <div v-show="baseBlockExpanded.prompts" class="subcard-body">
              <a-form :model="config" layout="vertical" :disabled="!canEdit">
                <a-form-item label="基础 Prompt" required><a-textarea id="base-prompt" v-model="config.basePrompt" class="prompt-editor" placeholder="描述商品白底图的全局生成目标、真实性、背景与构图要求" :auto-size="{ minRows: 7, maxRows: 16 }" :max-length="20000" show-word-limit /></a-form-item>
                <a-form-item label="全局负面 Prompt"><a-textarea v-model="config.negativePrompt" class="prompt-editor" placeholder="描述所有输出都应避免的问题，例如畸变、文字、水印和多余物体" :auto-size="{ minRows: 5, maxRows: 14 }" :max-length="10000" show-word-limit /></a-form-item>
              </a-form>
              </div>
            </article>
          </ConfigSectionPanel>

          <ConfigSectionPanel id="section-models" v-model="sectionExpanded.models" number="02" title="模型配置" :summary="modelSummary">
          <ModelConfigurationEditor :models="config.models" :available-models="config.availableModels" :compatible-model-ids="compatibleModelIds" :can-edit="canEdit" @add="addModel" @remove="removeModel" @set-default="setDefaultModel" />
          </ConfigSectionPanel>

          <ConfigSectionPanel id="section-options" v-model="sectionExpanded.options" number="03" title="参数字段" :summary="fieldSummary">
            <template #actions><a-space><a-button v-if="config.fields.length" type="text" @click="toggleAllFields">{{ allFieldsExpanded ? '收起字段' : '展开字段' }}</a-button><a-button v-if="canEdit" type="primary" @click="addField"><icon-plus />添加参数字段</a-button></a-space></template>
            <div v-if="config.fields.length" class="stack-list">
              <ParameterFieldEditor v-for="(field, fieldIndex) in config.fields" :key="fieldKey(field, fieldIndex)" :field="field" :field-key="fieldKey(field, fieldIndex)" :index="fieldIndex" :expanded="expandedFields.includes(fieldKey(field, fieldIndex))" :expanded-option-index="expandedOptions[fieldKey(field, fieldIndex)]" :can-edit="canEdit" :highlighted="highlightedKey === `field:${fieldKey(field, fieldIndex)}`" @toggle="toggleField(fieldKey(field, fieldIndex))" @duplicate="duplicateField(field)" @remove="removeField(fieldIndex)" @add-option="addOption(field, fieldIndex)" @remove-option="removeOption(field, fieldIndex, $event)" @default-option="setDefaultOption(field, $event)" @update:expanded-option-index="expandedOptions[fieldKey(field, fieldIndex)] = $event" />
            </div>
            <a-empty v-else description="暂无业务参数字段；可以添加字段，也可以仅使用全局 Prompt 生成"><a-button v-if="canEdit" type="primary" @click="addField"><icon-plus />添加第一个参数字段</a-button></a-empty>
          </ConfigSectionPanel>

          <ConfigSectionPanel id="section-outputs" v-model="sectionExpanded.outputs" number="04" title="输出套组" :summary="outputSummary">
            <template #actions><a-space><a-button v-if="config.outputPlans.length" type="text" @click="toggleAllPlans">{{ allPlansExpanded ? '收起套组' : '展开套组' }}</a-button><a-button v-if="canEdit" type="primary" @click="addPlan"><icon-plus />添加输出套组</a-button></a-space></template>
            <div v-if="config.outputPlans.length" class="stack-list">
              <OutputPlanEditor v-for="(plan, planIndex) in config.outputPlans" :key="planKey(plan, planIndex)" :plan="plan" :plan-key="planKey(plan, planIndex)" :index="planIndex" :expanded="expandedPlans.includes(planKey(plan, planIndex))" :expanded-unit-index="expandedUnits[planKey(plan, planIndex)]" :can-edit="canEdit" :removable="config.outputPlans.length > 1" :highlighted="highlightedKey === `plan:${planKey(plan, planIndex)}`" @toggle="togglePlan(planKey(plan, planIndex))" @duplicate="duplicatePlan(plan)" @remove="removePlan(planIndex)" @set-default="setDefaultPlan(plan)" @add-unit="addUnit(plan, planIndex)" @remove-unit="removeUnit(plan, planIndex, $event)" @update:expanded-unit-index="expandedUnits[planKey(plan, planIndex)] = $event" />
            </div>
            <a-empty v-else description="暂无输出套组，至少需要一个启用的输出套组"><a-button v-if="canEdit" type="primary" @click="addPlan"><icon-plus />添加第一个输出套组</a-button></a-empty>
          </ConfigSectionPanel>

          <ConfigSectionPanel id="section-quality" v-model="sectionExpanded.quality" number="05" title="质量标准" :summary="qualitySummary">
            <template #actions><a-button v-if="canEdit" type="primary" @click="addQualityStandard"><icon-plus />添加质量标准</a-button></template>
            <div v-if="config.qualityStandards.length" class="stack-list">
              <article v-for="(standard, index) in config.qualityStandards" :key="`${standard.code}-${index}`" class="quality-card" :class="{ highlighted: highlightedKey === `quality:${standard.code}` }" :data-focus-key="`quality:${standard.code}`">
                <header class="quality-header">
                  <button class="quality-toggle" type="button" :aria-expanded="expandedQuality.includes(standard.code)" @click="toggleQuality(standard.code)"><span><strong>{{ standard.name || '未命名质量标准' }}</strong><small>{{ standard.code || '未设置编码' }} · {{ severityLabel(standard.severity) }}</small></span><span><a-tag size="small" :color="standard.enabled ? 'arcoblue' : 'gray'">{{ standard.enabled ? '启用' : '停用' }}</a-tag><icon-down class="entity-chevron" :class="{ collapsed: !expandedQuality.includes(standard.code) }" /></span></button>
                  <a-space @click.stop><a-switch v-model="standard.enabled" :disabled="!canEdit" /><a-popconfirm v-if="canEdit" content="确定删除这条质量标准吗？" @ok="removeQualityStandard(index)"><a-button type="text" status="danger"><icon-delete /></a-button></a-popconfirm></a-space>
                </header>
                <div v-show="expandedQuality.includes(standard.code)" class="quality-body">
                  <a-form :model="standard" layout="vertical" :disabled="!canEdit"><a-row :gutter="14"><a-col :xs="24" :md="8"><a-form-item label="标准名称" required><a-input :id="`quality-${index}-name`" v-model="standard.name" placeholder="例如：背景必须为纯白" /></a-form-item></a-col><a-col :xs="24" :md="8"><a-form-item label="标准编码" required><a-input :id="`quality-${index}-code`" v-model="standard.code" placeholder="例如：pure_white_background" /></a-form-item></a-col><a-col :xs="24" :md="8"><a-form-item label="严重程度"><a-select v-model="standard.severity"><a-option value="info">提示</a-option><a-option value="warning">警告</a-option><a-option value="error">不合格</a-option></a-select></a-form-item></a-col></a-row><a-form-item label="标准说明"><a-textarea v-model="standard.description" placeholder="说明如何判断结果是否符合该标准" :auto-size="{ minRows: 2, maxRows: 5 }" /></a-form-item></a-form>
                </div>
              </article>
            </div>
            <a-empty v-else description="暂无用户可见质量标准，可按业务需要添加" />
          </ConfigSectionPanel>

          <footer class="save-footer"><strong>{{ isDirty ? '配置已修改，尚未生效' : '当前配置已是最新状态' }}</strong><a-button v-if="canEdit" type="primary" size="large" :loading="saving" :disabled="!isDirty" @click="saveConfig"><icon-save />保存并生效</a-button></footer>
        </main>
      </a-spin>
    </div>
  </GiPageLayout>
</template>

<script setup lang="ts">
/* eslint-disable style/max-statements-per-line */
import { Message, Modal } from '@arco-design/web-vue'
import ConfigSectionPanel from './components/ConfigSectionPanel.vue'
import ModelConfigurationEditor from './components/ModelConfigurationEditor.vue'
import OutputPlanEditor from './components/OutputPlanEditor.vue'
import ParameterFieldEditor from './components/ParameterFieldEditor.vue'
import type { WhiteImageAdminConfig, WhiteImageAdminConfigSaveReq, WhiteImageConfigField, WhiteImageConfigPlan, WhiteImageModelConfig, WhiteImageQualityStandard } from '@/apis/studio/white-image-config'
import { getWhiteImageAdminConfig, saveWhiteImageAdminConfig } from '@/apis/studio/white-image-config'
import { useDevice } from '@/hooks'
import has from '@/utils/has'

defineOptions({ name: 'WhiteImageConfigurationEditor' })
const emit = defineEmits<{ back: [] }>()
type SectionKey = 'base' | 'models' | 'options' | 'outputs' | 'quality'
interface ValidationIssue { message: string, section: SectionKey, controlId: string, fieldKey?: string, optionCode?: string, planKey?: string, unitCode?: string, qualityCode?: string }

const { isDesktop } = useDevice()
const canEdit = computed(() => has.hasPermOr(['studio:config:white-image:edit']))
const loading = ref(false)
const saving = ref(false)
const errorMessage = ref('')
const config = ref<WhiteImageAdminConfig>()
const savedSnapshot = ref('')
const scrollContainerRef = ref<HTMLElement>()
const activeSection = ref<SectionKey>('base')
const validationIssues = ref<ValidationIssue[]>([])
const highlightedKey = ref('')
const sectionExpanded = reactive<Record<SectionKey, boolean>>({ base: true, models: false, options: false, outputs: false, quality: false })
const baseBlockExpanded = reactive({ views: false, prompts: false })
const expandedFields = ref<string[]>([])
const expandedPlans = ref<string[]>([])
const expandedQuality = ref<string[]>([])
const expandedOptions = reactive<Record<string, number | undefined>>({})
const expandedUnits = reactive<Record<string, number | undefined>>({})
const transientFieldKeys = new WeakMap<WhiteImageConfigField, string>()
const transientPlanKeys = new WeakMap<WhiteImageConfigPlan, string>()
let configRequestSequence = 0
let highlightTimer: ReturnType<typeof setTimeout> | undefined
const sections: Array<{ key: SectionKey, name: string, icon: string }> = [{ key: 'base', name: '基础配置', icon: 'settings' }, { key: 'models', name: '模型配置', icon: 'robot' }, { key: 'options', name: '参数字段', icon: 'list' }, { key: 'outputs', name: '输出套组', icon: 'image' }, { key: 'quality', name: '质量标准', icon: 'check-circle' }]

const isDirty = computed(() => Boolean(config.value) && serializeConfig(config.value) !== savedSnapshot.value)
const baseSummary = computed(() => config.value ? `${config.value.inputSettings.minCount}–${config.value.inputSettings.maxCount} 张参考图 · ${config.value.inputSettings.viewOptions.length} 个视角标签` : '')
const modelSummary = computed(() => config.value ? `${config.value.models.length} 个模型 · ${config.value.models.filter(model => model.status === 'enable').length} 个启用` : '')
const compatibleModelIds = computed(() => config.value?.availableModels
  .filter(model => !modelCompatibilityIssue(model, config.value!))
  .map(model => model.modelProfileId) || [])
const fieldSummary = computed(() => config.value ? `${config.value.fields.length} 个字段 · ${config.value.fields.reduce((total, field) => total + field.options.filter((option) => option.status === 'enable').length, 0)} 个启用选项` : '')
const outputSummary = computed(() => config.value ? `${config.value.outputPlans.length} 个套组 · ${config.value.outputPlans.reduce((total, plan) => total + plan.units.filter((unit) => unit.status === 'enable').length, 0)} 个启用视角` : '')
const qualitySummary = computed(() => config.value ? `${config.value.qualityStandards.length} 项 · ${config.value.qualityStandards.filter((item) => item.enabled).length} 项启用` : '')
const allFieldsExpanded = computed(() => Boolean(config.value?.fields.length) && expandedFields.value.length === config.value?.fields.length)
const allPlansExpanded = computed(() => Boolean(config.value?.outputPlans.length) && expandedPlans.value.length === config.value?.outputPlans.length)

function serializeConfig(value?: WhiteImageAdminConfig) { return value ? JSON.stringify(value) : '' }
function uniqueSuffix() { return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }
function codeSuffix() { return uniqueSuffix().slice(-8) }
function fieldKey(field: WhiteImageConfigField, index: number) { if (field.groupId) return field.groupId; let key = transientFieldKeys.get(field); if (!key) { key = `field-${index}-${uniqueSuffix()}`; transientFieldKeys.set(field, key) } return key }
function planKey(plan: WhiteImageConfigPlan, index: number) { if (plan.id) return plan.id; let key = transientPlanKeys.get(plan); if (!key) { key = `plan-${index}-${uniqueSuffix()}`; transientPlanKeys.set(plan, key) } return key }
function toggleExpandedKey(collection: Ref<string[]>, key: string) { collection.value = collection.value.includes(key) ? collection.value.filter((item) => item !== key) : [...collection.value, key] }
function toggleField(key: string) { toggleExpandedKey(expandedFields, key) }
function togglePlan(key: string) { toggleExpandedKey(expandedPlans, key) }
function toggleQuality(key: string) { toggleExpandedKey(expandedQuality, key) }
function ensureExpanded(collection: Ref<string[]>, key: string) { if (!collection.value.includes(key)) collection.value = [...collection.value, key] }
function sectionCount(key: SectionKey) { if (!config.value) return ''; if (key === 'models') return String(config.value.models.length); if (key === 'options') return String(config.value.fields.length); if (key === 'outputs') return String(config.value.outputPlans.length); if (key === 'quality') return String(config.value.qualityStandards.length); return '' }

async function loadConfig() {
  const sequence = ++configRequestSequence
  loading.value = true
  errorMessage.value = ''
  validationIssues.value = []
  try {
    const { data } = await getWhiteImageAdminConfig()
    if (sequence !== configRequestSequence) return
    config.value = data
    savedSnapshot.value = serializeConfig(data)
    expandedFields.value = []
    expandedPlans.value = []
    expandedQuality.value = []
  } catch (error) {
    if (sequence === configRequestSequence) errorMessage.value = error instanceof Error ? error.message : '请检查当前品牌是否已初始化白底图配置'
  } finally { if (sequence === configRequestSequence) loading.value = false }
}

function requestReload() {
  if (!isDirty.value) return void loadConfig()
  Modal.confirm({ title: '放弃未保存修改？', content: '刷新会恢复服务端当前配置，本次修改将丢失。', okText: '放弃并刷新', hideCancel: false, onOk: loadConfig })
}
function requestBack() {
  if (!isDirty.value) return emit('back')
  Modal.confirm({ title: '离开配置页面？', content: '当前存在未保存修改，离开后这些修改将丢失。', okText: '放弃并离开', hideCancel: false, onOk: () => emit('back') })
}

async function saveConfig() {
  if (!config.value || !canEdit.value) return
  validationIssues.value = validateConfig(config.value)
  if (validationIssues.value.length) { await focusIssue(validationIssues.value[0]); Message.error(`有 ${validationIssues.value.length} 项配置需要完善`); return }
  saving.value = true
  try {
    normalizeSorts()
    const data: WhiteImageAdminConfigSaveReq = { configHash: config.value.configHash, templateName: config.value.templateName.trim(), templateDescription: config.value.templateDescription, basePrompt: config.value.basePrompt.trim(), negativePrompt: config.value.negativePrompt, inputSettings: config.value.inputSettings, models: config.value.models, fields: config.value.fields, outputPlans: config.value.outputPlans, qualityStandards: config.value.qualityStandards }
    const response = await saveWhiteImageAdminConfig(data)
    config.value = response.data
    savedSnapshot.value = serializeConfig(response.data)
    validationIssues.value = []
    Message.success('白底图配置已保存并立即生效')
  } finally { saving.value = false }
}

function addReferenceView() {
  if (!config.value) return
  const index = config.value.inputSettings.viewOptions.length
  config.value.inputSettings.viewOptions.push({ value: `custom_${codeSuffix()}`, label: '新参考视角' })
  sectionExpanded.base = true
  baseBlockExpanded.views = true
  void focusEntity(`reference:${index}`, `reference-${index}-label`)
}
function removeReferenceView(index: number) { config.value?.inputSettings.viewOptions.splice(index, 1) }
function addModel(modelProfileId: string) {
  if (!config.value || config.value.models.some(model => model.modelProfileId === modelProfileId)) return
  const candidate = config.value.availableModels.find(model => model.modelProfileId === modelProfileId)
  if (!candidate) return
  const model: WhiteImageModelConfig = {
    modelProfileId: candidate.modelProfileId,
    profileCode: candidate.profileCode,
    profileName: candidate.name,
    providerCode: candidate.providerCode,
    apiMode: candidate.apiMode,
    displayName: candidate.name,
    description: candidate.description || '',
    isDefault: config.value.models.length === 0,
    allowFallback: false,
    sort: config.value.models.length * 10 + 10,
    status: 'enable',
  }
  config.value.models.push(model)
  sectionExpanded.models = true
}
function removeModel(index: number) {
  if (!config.value || config.value.models.length <= 1) return
  const wasDefault = config.value.models[index].isDefault
  config.value.models.splice(index, 1)
  if (wasDefault) setDefaultModel(Math.max(0, config.value.models.findIndex(model => model.status === 'enable')))
}
function setDefaultModel(index: number) {
  if (!config.value || !config.value.models[index]) return
  config.value.models.forEach((model, modelIndex) => model.isDefault = modelIndex === index)
  config.value.models[index].status = 'enable'
}
function addField() {
  if (!config.value) return
  const suffix = codeSuffix()
  const field: WhiteImageConfigField = { code: `customField${suffix}`, label: '新参数字段', component: 'select', required: true, defaultValue: 'default', help: '', groupCode: `white_custom_${suffix}`, groupName: '新参数组', selectionMode: 'single', promptSection: 'constraint', options: [{ code: 'default', name: '默认选项', value: 'default', description: '', promptFragment: '按默认业务约束生成。', isDefault: true, sort: 10, status: 'enable' }] }
  config.value.fields.push(field)
  const key = fieldKey(field, config.value.fields.length - 1)
  sectionExpanded.options = true
  ensureExpanded(expandedFields, key)
  expandedOptions[key] = 0
  void focusEntity(`field:${key}`, `field-${config.value.fields.length - 1}-label`)
}
function duplicateField(source: WhiteImageConfigField) {
  if (!config.value) return
  const suffix = codeSuffix()
  const copy: WhiteImageConfigField = { ...structuredClone(source), groupId: undefined, code: `customField${suffix}`, label: `${source.label}副本`, groupCode: `white_custom_${suffix}`, groupName: `${source.groupName}副本`, options: source.options.map((option, index) => ({ ...option, id: undefined, code: `${option.code}_${suffix}_${index + 1}`, value: `${option.value}_${suffix}_${index + 1}` })) }
  const defaultOption = copy.options.find((option) => option.isDefault)
  if (defaultOption) copy.defaultValue = defaultOption.value
  config.value.fields.push(copy)
  const index = config.value.fields.length - 1
  const key = fieldKey(copy, index)
  sectionExpanded.options = true
  ensureExpanded(expandedFields, key)
  void focusEntity(`field:${key}`, `field-${index}-label`)
}
function removeField(index: number) { if (!config.value) return; const key = fieldKey(config.value.fields[index], index); config.value.fields.splice(index, 1); expandedFields.value = expandedFields.value.filter((item) => item !== key); delete expandedOptions[key] }
function addOption(field: WhiteImageConfigField, fieldIndex: number) {
  const suffix = codeSuffix(); const option = { code: `option_${suffix}`, name: '新选项', value: `option_${suffix}`, description: '', promptFragment: '按该选项的业务语义生成。', isDefault: false, sort: field.options.length * 10 + 10, status: 'enable' as const }
  field.options.push(option)
  const key = fieldKey(field, fieldIndex)
  sectionExpanded.options = true; ensureExpanded(expandedFields, key); expandedOptions[key] = field.options.length - 1
  void focusEntity(`option:${key}:${option.code}`, `field-${fieldIndex}-option-${field.options.length - 1}-name`)
}
function removeOption(field: WhiteImageConfigField, fieldIndex: number, index: number) { const wasDefault = field.options[index].isDefault; field.options.splice(index, 1); if (wasDefault && field.options.length) setDefaultOption(field, 0); expandedOptions[fieldKey(field, fieldIndex)] = undefined }
function setDefaultOption(field: WhiteImageConfigField, index: number) { field.options.forEach((option, optionIndex) => option.isDefault = optionIndex === index); field.defaultValue = field.options[index].value; field.options[index].status = 'enable' }

function newUnit(name = '自定义视角') { const suffix = codeSuffix(); return { code: `custom_view_${suffix}`, name, description: '', promptFragment: `生成${name}商品白底图，保持商品真实结构和细节。`, negativePrompt: '', width: 2048, height: 2048, aspectRatio: '1:1', format: 'png' as const, background: '#FFFFFF', quality: 'high' as const, allowShadow: false, required: true, sort: 10, status: 'enable' as const } }
function addPlan() {
  if (!config.value) return
  const suffix = codeSuffix(); const plan: WhiteImageConfigPlan = { code: `custom_plan_${suffix}`, name: '新输出套组', description: '', resultLayout: 'grid', isDefault: config.value.outputPlans.length === 0, sort: config.value.outputPlans.length * 10 + 10, status: 'enable', units: [newUnit()] }
  config.value.outputPlans.push(plan)
  const index = config.value.outputPlans.length - 1; const key = planKey(plan, index)
  sectionExpanded.outputs = true; ensureExpanded(expandedPlans, key); expandedUnits[key] = 0
  void focusEntity(`plan:${key}`, `plan-${index}-name`)
}
function duplicatePlan(source: WhiteImageConfigPlan) {
  if (!config.value) return
  const suffix = codeSuffix(); const copy: WhiteImageConfigPlan = { ...structuredClone(source), id: undefined, code: `custom_plan_${suffix}`, name: `${source.name}副本`, isDefault: false, units: source.units.map((unit, index) => ({ ...unit, id: undefined, code: `custom_view_${suffix}_${index + 1}` })) }
  config.value.outputPlans.push(copy)
  const index = config.value.outputPlans.length - 1; const key = planKey(copy, index)
  sectionExpanded.outputs = true; ensureExpanded(expandedPlans, key)
  void focusEntity(`plan:${key}`, `plan-${index}-name`)
}
function removePlan(index: number) { if (!config.value) return; const key = planKey(config.value.outputPlans[index], index); const wasDefault = config.value.outputPlans[index].isDefault; config.value.outputPlans.splice(index, 1); expandedPlans.value = expandedPlans.value.filter((item) => item !== key); delete expandedUnits[key]; if (wasDefault && config.value.outputPlans.length) setDefaultPlan(config.value.outputPlans[0]) }
function setDefaultPlan(target: WhiteImageConfigPlan) { config.value?.outputPlans.forEach((plan) => { plan.isDefault = plan === target; if (plan.isDefault) plan.status = 'enable' }) }
function addUnit(plan: WhiteImageConfigPlan, planIndex: number) { const unit = { ...newUnit(), sort: plan.units.length * 10 + 10 }; plan.units.push(unit); const key = planKey(plan, planIndex); sectionExpanded.outputs = true; ensureExpanded(expandedPlans, key); expandedUnits[key] = plan.units.length - 1; void focusEntity(`unit:${key}:${unit.code}`, `plan-${planIndex}-unit-${plan.units.length - 1}-name`) }
function removeUnit(plan: WhiteImageConfigPlan, planIndex: number, index: number) { plan.units.splice(index, 1); expandedUnits[planKey(plan, planIndex)] = undefined }
function addQualityStandard() { if (!config.value) return; const suffix = codeSuffix(); const item: WhiteImageQualityStandard = { code: `quality_${suffix}`, name: '新质量标准', description: '', severity: 'warning', enabled: true, sort: config.value.qualityStandards.length * 10 + 10 }; config.value.qualityStandards.push(item); const index = config.value.qualityStandards.length - 1; sectionExpanded.quality = true; ensureExpanded(expandedQuality, item.code); void focusEntity(`quality:${item.code}`, `quality-${index}-name`) }
function removeQualityStandard(index: number) { if (!config.value) return; const code = config.value.qualityStandards[index].code; config.value.qualityStandards.splice(index, 1); expandedQuality.value = expandedQuality.value.filter((item) => item !== code) }

function toggleAllFields() { if (!config.value) return; expandedFields.value = allFieldsExpanded.value ? [] : config.value.fields.map(fieldKey) }
function toggleAllPlans() { if (!config.value) return; expandedPlans.value = allPlansExpanded.value ? [] : config.value.outputPlans.map(planKey) }
function severityLabel(value: WhiteImageQualityStandard['severity']) { return { info: '提示', warning: '警告', error: '不合格' }[value] }
function normalizeSorts() { if (!config.value) return; config.value.models.forEach((model, index) => { model.sort = (index + 1) * 10; model.displayName = model.profileName; model.description = ''; model.allowFallback = false }); config.value.fields.forEach((field, fieldIndex) => { field.options.forEach((option, index) => option.sort = (index + 1) * 10); field.defaultValue = field.options.find((option) => option.isDefault)?.value || ''; void fieldIndex }); config.value.outputPlans.forEach((plan, planIndex) => { plan.sort = (planIndex + 1) * 10; plan.units.forEach((unit, unitIndex) => unit.sort = (unitIndex + 1) * 10) }); config.value.qualityStandards.forEach((standard, index) => standard.sort = (index + 1) * 10) }

function modelCompatibilityIssue(model: WhiteImageAdminConfig['availableModels'][number], value: WhiteImageAdminConfig) {
  if (model.maxReferenceImages < value.inputSettings.maxCount) return `最多支持 ${model.maxReferenceImages} 张参考图`
  const units = value.outputPlans.filter(plan => plan.status === 'enable').flatMap(plan => plan.units.filter(unit => unit.status === 'enable'))
  for (const unit of units) {
    const resolution = Math.max(unit.width, unit.height) <= 1024 ? '1K' : Math.max(unit.width, unit.height) <= 2048 ? '2K' : '4K'
    const format = unit.format === 'jpeg' ? 'jpg' : unit.format
    if (model.aspectRatios.length && !model.aspectRatios.includes(unit.aspectRatio)) return `不支持 ${unit.aspectRatio} 宽高比`
    if (model.resolutions.length && !model.resolutions.includes(resolution)) return `不支持 ${resolution} 分辨率`
    if (model.outputFormats.length && !model.outputFormats.includes(format)) return `不支持 ${format} 格式`
  }
  return ''
}

function validateConfig(value: WhiteImageAdminConfig) {
  const issues: ValidationIssue[] = []
  const add = (issue: ValidationIssue) => issues.push(issue)
  if (!value.templateName.trim()) add({ message: '基础配置：请填写模板名称', section: 'base', controlId: 'template-name' })
  if (!value.basePrompt.trim()) add({ message: '基础配置：请填写基础 Prompt', section: 'base', controlId: 'base-prompt' })
  if (value.inputSettings.minCount > value.inputSettings.maxCount) add({ message: '参考图约束：最多张数不能小于最少张数', section: 'base', controlId: 'input-max-count' })
  if (value.inputSettings.requireViewLabel && !value.inputSettings.viewOptions.length) add({ message: '参考图视角：要求标注视角时至少添加一个视角', section: 'base', controlId: 'reference-views-card' })
  const referenceCodes = new Set<string>()
  value.inputSettings.viewOptions.forEach((view, index) => { if (!view.label.trim()) add({ message: `参考图视角 ${index + 1}：请填写视角名称`, section: 'base', controlId: `reference-${index}-label` }); if (!view.value.trim()) add({ message: `参考图视角 ${index + 1}：请填写视角编码`, section: 'base', controlId: `reference-${index}-value` }); else if (referenceCodes.has(view.value.trim())) add({ message: `参考图视角：编码“${view.value}”重复`, section: 'base', controlId: `reference-${index}-value` }); referenceCodes.add(view.value.trim()) })
  if (!value.models.length) add({ message: '模型配置：至少需要一个生成模型', section: 'models', controlId: 'section-models' })
  const modelProfileIds = new Set<string>(); let defaultModels = 0
  value.models.forEach((model) => { if (model.status === 'enable' && model.isDefault) defaultModels++; if (modelProfileIds.has(model.modelProfileId)) add({ message: `模型配置：模型“${model.profileName}”重复`, section: 'models', controlId: 'section-models' }); modelProfileIds.add(model.modelProfileId); const catalog = value.availableModels.find(candidate => candidate.modelProfileId === model.modelProfileId); const compatibilityIssue = catalog && model.status === 'enable' ? modelCompatibilityIssue(catalog, value) : ''; if (compatibilityIssue) add({ message: `模型“${model.profileName}”：${compatibilityIssue}`, section: 'models', controlId: 'section-models' }) })
  if (value.models.length && defaultModels !== 1) add({ message: '模型配置：必须且只能设置一个启用的默认模型', section: 'models', controlId: 'section-models' })
  const fieldCodes = new Set<string>(); const groupCodes = new Set<string>()
  value.fields.forEach((field, fieldIndex) => {
    const key = fieldKey(field, fieldIndex)
    if (!field.label.trim()) add({ message: `参数字段 ${fieldIndex + 1}：请填写字段名称`, section: 'options', fieldKey: key, controlId: `field-${fieldIndex}-label` })
    if (!field.code.trim() || fieldCodes.has(field.code.trim())) add({ message: `参数字段“${field.label || fieldIndex + 1}”：字段编码为空或重复`, section: 'options', fieldKey: key, controlId: `field-${fieldIndex}-code` }); fieldCodes.add(field.code.trim())
    if (!field.groupCode.trim() || groupCodes.has(field.groupCode.trim())) add({ message: `参数字段“${field.label || fieldIndex + 1}”：参数组编码为空或重复`, section: 'options', fieldKey: key, controlId: `field-${fieldIndex}-group-code` }); groupCodes.add(field.groupCode.trim())
    if (!field.options.length) add({ message: `参数字段“${field.label || fieldIndex + 1}”：至少需要一个选项`, section: 'options', fieldKey: key, controlId: `field-${fieldIndex}-label` })
    const optionCodes = new Set<string>(); const optionValues = new Set<string>(); let defaultCount = 0
    field.options.forEach((option, optionIndex) => { if (option.isDefault) defaultCount++; if (!option.name.trim()) add({ message: `字段“${field.label}”选项 ${optionIndex + 1}：请填写名称`, section: 'options', fieldKey: key, optionCode: option.code, controlId: `field-${fieldIndex}-option-${optionIndex}-name` }); if (!option.code.trim() || optionCodes.has(option.code.trim())) add({ message: `字段“${field.label}”：选项编码为空或重复`, section: 'options', fieldKey: key, optionCode: option.code, controlId: `field-${fieldIndex}-option-${optionIndex}-code` }); optionCodes.add(option.code.trim()); if (!option.value.trim() || optionValues.has(option.value.trim())) add({ message: `字段“${field.label}”：提交值为空或重复`, section: 'options', fieldKey: key, optionCode: option.code, controlId: `field-${fieldIndex}-option-${optionIndex}-value` }); optionValues.add(option.value.trim()); if (!option.promptFragment.trim()) add({ message: `字段“${field.label}”选项“${option.name}”：请填写 Prompt 片段`, section: 'options', fieldKey: key, optionCode: option.code, controlId: `field-${fieldIndex}-option-${optionIndex}-prompt` }) })
    if (field.options.length && defaultCount !== 1) add({ message: `参数字段“${field.label}”：必须且只能设置一个默认选项`, section: 'options', fieldKey: key, controlId: `field-${fieldIndex}-label` })
  })
  const planCodes = new Set<string>(); let defaultPlans = 0
  if (!value.outputPlans.length) add({ message: '输出套组：至少需要一个输出套组', section: 'outputs', controlId: 'section-outputs' })
  value.outputPlans.forEach((plan, planIndex) => { const key = planKey(plan, planIndex); if (plan.isDefault) defaultPlans++; if (!plan.name.trim()) add({ message: `输出套组 ${planIndex + 1}：请填写套组名称`, section: 'outputs', planKey: key, controlId: `plan-${planIndex}-name` }); if (!plan.code.trim() || planCodes.has(plan.code.trim())) add({ message: `输出套组“${plan.name || planIndex + 1}”：套组编码为空或重复`, section: 'outputs', planKey: key, controlId: `plan-${planIndex}-code` }); planCodes.add(plan.code.trim()); if (!plan.units.length) add({ message: `输出套组“${plan.name}”：至少需要一个输出视角`, section: 'outputs', planKey: key, controlId: `plan-${planIndex}-name` }); const unitCodes = new Set<string>(); plan.units.forEach((unit, unitIndex) => { if (!unit.name.trim()) add({ message: `套组“${plan.name}”视角 ${unitIndex + 1}：请填写名称`, section: 'outputs', planKey: key, unitCode: unit.code, controlId: `plan-${planIndex}-unit-${unitIndex}-name` }); if (!unit.code.trim() || unitCodes.has(unit.code.trim())) add({ message: `套组“${plan.name}”：视角编码为空或重复`, section: 'outputs', planKey: key, unitCode: unit.code, controlId: `plan-${planIndex}-unit-${unitIndex}-code` }); unitCodes.add(unit.code.trim()); if (!unit.promptFragment.trim()) add({ message: `套组“${plan.name}”视角“${unit.name}”：请填写视角 Prompt`, section: 'outputs', planKey: key, unitCode: unit.code, controlId: `plan-${planIndex}-unit-${unitIndex}-prompt` }); if (unit.width < 512 || unit.width > 4096) add({ message: `视角“${unit.name}”：宽度应为 512–4096`, section: 'outputs', planKey: key, unitCode: unit.code, controlId: `plan-${planIndex}-unit-${unitIndex}-width` }); if (unit.height < 512 || unit.height > 4096) add({ message: `视角“${unit.name}”：高度应为 512–4096`, section: 'outputs', planKey: key, unitCode: unit.code, controlId: `plan-${planIndex}-unit-${unitIndex}-height` }) }) })
  if (value.outputPlans.length && defaultPlans !== 1) add({ message: '输出套组：必须且只能设置一个默认套组', section: 'outputs', controlId: 'section-outputs' })
  const qualityCodes = new Set<string>()
  value.qualityStandards.forEach((standard, index) => { if (!standard.name.trim()) add({ message: `质量标准 ${index + 1}：请填写名称`, section: 'quality', qualityCode: standard.code, controlId: `quality-${index}-name` }); if (!standard.code.trim() || qualityCodes.has(standard.code.trim())) add({ message: `质量标准“${standard.name || index + 1}”：编码为空或重复`, section: 'quality', qualityCode: standard.code, controlId: `quality-${index}-code` }); qualityCodes.add(standard.code.trim()) })
  return issues
}

async function focusIssue(issue: ValidationIssue) { sectionExpanded[issue.section] = true; if (issue.section === 'base' && (issue.controlId.startsWith('reference-') || issue.controlId === 'reference-views-card')) baseBlockExpanded.views = true; if (issue.section === 'base' && issue.controlId === 'base-prompt') baseBlockExpanded.prompts = true; if (issue.fieldKey) { ensureExpanded(expandedFields, issue.fieldKey); const field = config.value?.fields.find((item, index) => fieldKey(item, index) === issue.fieldKey); const optionIndex = field?.options.findIndex((option) => option.code === issue.optionCode); if (optionIndex !== undefined && optionIndex >= 0) expandedOptions[issue.fieldKey] = optionIndex } if (issue.planKey) { ensureExpanded(expandedPlans, issue.planKey); const plan = config.value?.outputPlans.find((item, index) => planKey(item, index) === issue.planKey); const unitIndex = plan?.units.findIndex((unit) => unit.code === issue.unitCode); if (unitIndex !== undefined && unitIndex >= 0) expandedUnits[issue.planKey] = unitIndex } if (issue.qualityCode) ensureExpanded(expandedQuality, issue.qualityCode); await nextTick(); const element = document.getElementById(issue.controlId); element?.scrollIntoView({ behavior: 'smooth', block: 'center' }); window.setTimeout(() => element?.focus(), 250) }
async function focusEntity(focusKey: string, controlId: string) { await nextTick(); const elements = scrollContainerRef.value?.querySelectorAll<HTMLElement>('[data-focus-key]'); const entity = elements ? Array.from(elements).find((item) => item.dataset.focusKey === focusKey) : undefined; entity?.scrollIntoView({ behavior: 'smooth', block: 'center' }); highlightedKey.value = focusKey; window.setTimeout(() => document.getElementById(controlId)?.focus(), 260); if (highlightTimer) clearTimeout(highlightTimer); highlightTimer = setTimeout(() => highlightedKey.value = '', 1800) }
function scrollToSection(key: SectionKey) { sectionExpanded[key] = true; const section = scrollContainerRef.value?.querySelector<HTMLElement>(`#section-${key}`); activeSection.value = key; void nextTick(() => section?.scrollIntoView({ behavior: 'smooth', block: 'start' })) }
function handleContentScroll() { const container = scrollContainerRef.value; if (!container) return; let current: SectionKey = sections[0].key; for (const section of sections) { const element = container.querySelector<HTMLElement>(`#section-${section.key}`); if (element && element.offsetTop - container.scrollTop <= 180) current = section.key } activeSection.value = current }
function handleBrandChanged() { if (isDirty.value) { Message.warning('品牌已切换，正在加载新品牌配置') } void loadConfig() }
function handleBeforeUnload(event: BeforeUnloadEvent) { if (!isDirty.value) return; event.preventDefault(); event.returnValue = '' }
onMounted(() => { void loadConfig(); window.addEventListener('beiji:brand-changed', handleBrandChanged); window.addEventListener('beforeunload', handleBeforeUnload) })
onBeforeUnmount(() => { window.removeEventListener('beiji:brand-changed', handleBrandChanged); window.removeEventListener('beforeunload', handleBeforeUnload); if (highlightTimer) clearTimeout(highlightTimer) })
</script>

<style scoped lang="scss">
.detail-scroll { height: 100%; overflow-x: hidden; overflow-y: auto; background: var(--beiji-bg); }.config-nav { display: flex; height: 100%; padding: 10px; box-sizing: border-box; flex-direction: column; background: var(--color-bg-2); }.back-link, .config-nav nav button { display: flex; width: 100%; align-items: center; gap: 8px; color: var(--color-text-2); border: 0; border-radius: 8px; background: transparent; cursor: pointer; text-align: left; }.back-link { padding: 10px; color: var(--color-text-3); }.config-nav nav { display: flex; padding-top: 9px; flex-direction: column; gap: 3px; border-top: 1px solid var(--color-border-2); }.config-nav nav button { padding: 10px; }.config-nav nav button span { flex: 1; }.config-nav nav button small { min-width: 21px; padding: 1px 6px; color: var(--color-text-3); text-align: center; border-radius: 10px; background: var(--color-fill-2); }.config-nav nav button.active { color: rgb(var(--primary-6)); font-weight: 600; background: rgba(var(--primary-6), .09); }.nav-help { display: flex; padding: 10px; margin-top: auto; gap: 8px; color: var(--color-text-3); font-size: 11px; line-height: 1.5; border-radius: 8px; background: var(--color-fill-1); }
.detail-header { position: sticky; top: 0; z-index: 20; display: flex; min-height: 76px; padding: 12px 24px; align-items: center; justify-content: space-between; gap: 20px; border-bottom: 1px solid var(--color-border-2); background: color-mix(in srgb, var(--color-bg-1) 94%, transparent); backdrop-filter: blur(12px); }.header-copy { min-width: 0; }.eyebrow { color: rgb(var(--primary-6)); font-size: 9px; font-weight: 700; letter-spacing: .14em; }.header-copy h1 { margin: 3px 0 0; font-size: 20px; }.header-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }.config-loading { display: block; min-height: 420px; }.config-content { max-width: 1500px; padding: 0 24px 32px; margin: 0 auto; }.validation-summary { position: sticky; top: 88px; z-index: 12; margin-top: 16px; box-shadow: 0 8px 24px rgb(0 0 0 / 8%); }.validation-links { display: flex; margin-top: 7px; flex-direction: column; align-items: flex-start; gap: 4px; }.validation-links button { padding: 0; color: rgb(var(--danger-6)); border: 0; background: transparent; cursor: pointer; text-align: left; }.validation-links button:hover { text-decoration: underline; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }.config-card { padding: 17px; border: 1px solid var(--color-border-2); border-radius: 11px; background: var(--color-bg-1); }.block-card { margin-top: 14px; }.card-title { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 15px; }.card-title h3 { margin: 0; font-size: 15px; }.prompt-editor :deep(textarea) { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; line-height: 1.7; }.stack-list, .reference-list { display: flex; flex-direction: column; gap: 11px; }.reference-item { padding: 13px 14px 0; border: 1px solid var(--color-border-2); border-radius: 9px; background: var(--color-fill-1); }.row-delete { margin-bottom: 20px; }
.collapsible-card { padding: 0; }.subcard-header { display: flex; min-height: 58px; padding: 0 15px; align-items: center; gap: 12px; }.subcard-header > button:first-child { display: flex; min-width: 0; padding: 0; flex: 1; align-items: center; justify-content: space-between; gap: 12px; color: inherit; border: 0; background: transparent; cursor: pointer; text-align: left; }.subcard-header > button:first-child > span { display: flex; flex-direction: column; gap: 3px; }.subcard-header strong { font-size: 15px; }.subcard-header small { color: var(--color-text-3); font-size: 11px; }.subcard-body { padding: 16px; border-top: 1px solid var(--color-border-2); }
.quality-card { overflow: hidden; border: 1px solid var(--color-border-2); border-radius: 11px; background: var(--color-bg-1); transition: border-color .2s, box-shadow .2s; }.quality-card.highlighted { border-color: rgb(var(--primary-6)); box-shadow: 0 0 0 3px rgba(var(--primary-6), .12); }.quality-header { display: flex; align-items: center; }.quality-toggle { display: flex; min-width: 0; padding: 14px 16px; flex: 1; align-items: center; justify-content: space-between; gap: 14px; color: inherit; border: 0; background: transparent; cursor: pointer; text-align: left; }.quality-toggle > span { display: flex; align-items: center; gap: 8px; }.quality-toggle > span:first-child { min-width: 0; flex-direction: column; align-items: flex-start; gap: 4px; }.quality-toggle small { overflow: hidden; color: var(--color-text-3); font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }.quality-header > .arco-space { padding-right: 10px; }.quality-body { padding: 15px 16px 1px; border-top: 1px solid var(--color-border-2); }.entity-chevron { transition: transform .2s; }.entity-chevron.collapsed { transform: rotate(-90deg); }
.save-footer { display: flex; padding: 18px 20px; margin-top: 22px; align-items: center; justify-content: space-between; gap: 20px; border: 1px solid rgba(var(--primary-6), .28); border-radius: 13px; background: rgba(var(--primary-6), .06); }:deep(.arco-input-number), :deep(.arco-select) { width: 100%; }
@media (max-width: 900px) { .detail-header { position: static; padding: 15px; align-items: flex-start; flex-direction: column; }.config-content { padding: 0 12px 24px; }.form-grid { grid-template-columns: 1fr; }.validation-summary { top: 8px; }.header-actions { width: 100%; }.quality-header { align-items: flex-start; flex-direction: column; }.quality-header > .arco-space { width: 100%; padding: 0 10px 10px; justify-content: flex-end; }.save-footer { align-items: stretch; flex-direction: column; } }
</style>
