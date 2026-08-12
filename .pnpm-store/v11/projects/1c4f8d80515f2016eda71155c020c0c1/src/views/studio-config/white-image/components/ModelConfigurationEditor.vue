<template>
  <div class="model-editor">
    <div v-if="canEdit" class="model-toolbar">
      <span>已配置 {{ models.length }} 个模型</span>
      <a-button type="primary" @click="openModelPicker"><icon-plus />添加模型</a-button>
    </div>

    <div v-if="models.length" class="model-list">
      <article v-for="(model, index) in models" :key="model.id || model.modelProfileId" class="model-card" :class="{ disabled: model.status === 'disable' }">
        <header>
          <div class="model-identity">
            <span class="provider-mark">{{ model.providerCode.toUpperCase() }}</span>
            <strong>{{ model.profileName }}</strong>
          </div>
          <div class="model-actions">
            <a-tag v-if="model.isDefault" color="arcoblue" size="small"><icon-check />默认模型</a-tag>
            <a-button v-else-if="canEdit && model.status === 'enable'" type="text" size="small" @click="emit('set-default', index)">设为默认</a-button>
            <span class="status-label">{{ model.status === 'enable' ? '已启用' : '已停用' }}</span>
            <a-switch v-model="model.status" checked-value="enable" unchecked-value="disable" :disabled="!canEdit || model.isDefault" size="small" />
            <a-popconfirm v-if="canEdit && models.length > 1" content="确定从白底图创作端移除这个模型吗？" @ok="emit('remove', index)">
              <a-button type="text" status="danger" size="small"><icon-delete />删除</a-button>
            </a-popconfirm>
          </div>
        </header>
      </article>
    </div>
    <a-empty v-else description="尚未配置可用模型；至少添加一个模型后才能生成" />

    <a-modal
      v-model:visible="pickerVisible"
      title="添加生成模型"
      width="min(760px, calc(100vw - 24px))"
      :footer="false"
      unmount-on-close
      modal-class="model-picker-modal"
      @close="resetPicker"
    >
      <div class="picker-content">
        <p class="picker-description">从平台模型库中选择适合商品白底图的模型，不兼容当前输入或输出规格的模型不可添加。</p>
        <div class="picker-toolbar">
          <a-input v-model="keyword" allow-clear placeholder="搜索模型名称或厂商">
            <template #prefix><icon-search /></template>
          </a-input>
          <a-select v-model="providerFilter" class="provider-filter">
            <a-option value="all">全部厂商</a-option>
            <a-option v-for="provider in providerOptions" :key="provider" :value="provider">{{ provider.toUpperCase() }}</a-option>
          </a-select>
        </div>

        <div v-if="filteredModels.length" class="picker-grid">
          <article
            v-for="model in filteredModels"
            :key="model.modelProfileId"
            class="picker-card"
            :class="{ added: isAdded(model.modelProfileId), incompatible: !isCompatible(model.modelProfileId) }"
          >
            <div class="picker-card-main">
              <span class="provider-mark">{{ model.providerCode.toUpperCase() }}</span>
              <div>
                <strong>{{ model.name }}</strong>
                <span>{{ modeLabel(model.apiMode) }}</span>
              </div>
            </div>
            <div class="picker-card-footer">
              <span v-if="isAdded(model.modelProfileId)" class="added-state"><icon-check-circle-fill />已添加</span>
              <span v-else-if="!isCompatible(model.modelProfileId)" class="incompatible-state"><icon-exclamation-circle />与当前规格不兼容</span>
              <span v-else class="available-state">可用于当前配置</span>
              <a-button
                v-if="!isAdded(model.modelProfileId) && isCompatible(model.modelProfileId)"
                type="outline"
                size="small"
                @click="addModel(model.modelProfileId)"
              >
                <icon-plus />添加
              </a-button>
            </div>
          </article>
        </div>
        <a-empty v-else description="没有找到符合条件的模型" />

        <div class="picker-bottom">
          <span>当前已配置 {{ models.length }} 个模型</span>
          <a-button type="primary" @click="pickerVisible = false">完成</a-button>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import type { WhiteImageAvailableModel, WhiteImageModelConfig } from '@/apis/studio/white-image-config'

const props = defineProps<{
  models: WhiteImageModelConfig[]
  availableModels: WhiteImageAvailableModel[]
  compatibleModelIds: string[]
  canEdit: boolean
}>()
const emit = defineEmits<{
  add: [modelProfileId: string]
  remove: [index: number]
  'set-default': [index: number]
}>()

const pickerVisible = ref(false)
const keyword = ref('')
const providerFilter = ref('all')
const providerOptions = computed(() => [...new Set(props.availableModels.map(model => model.providerCode))].sort())
const filteredModels = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  return props.availableModels.filter(model => {
    const matchesProvider = providerFilter.value === 'all' || model.providerCode === providerFilter.value
    const matchesKeyword = !query || `${model.name} ${model.profileCode} ${model.providerCode}`.toLowerCase().includes(query)
    return matchesProvider && matchesKeyword
  })
})

function openModelPicker() {
  pickerVisible.value = true
}

function resetPicker() {
  keyword.value = ''
  providerFilter.value = 'all'
}

function isAdded(modelProfileId: string) {
  return props.models.some(model => model.modelProfileId === modelProfileId)
}

function isCompatible(modelProfileId: string) {
  return props.compatibleModelIds.includes(modelProfileId)
}

function addModel(modelProfileId: string) {
  if (isAdded(modelProfileId) || !isCompatible(modelProfileId)) return
  emit('add', modelProfileId)
}

function modeLabel(mode: string) {
  return ({ generate: '文生图', edit: '图生图', custom: '多模态图像生成' } as Record<string, string>)[mode] || mode
}

</script>

<style scoped lang="scss">
.model-editor { display: flex; flex-direction: column; gap: 12px; }
.model-toolbar { display: flex; min-height: 32px; align-items: center; justify-content: space-between; gap: 12px; }
.model-toolbar > span { color: var(--color-text-3); font-size: 12px; }
.model-list { display: flex; flex-direction: column; gap: 11px; }
.model-card { overflow: hidden; border: 1px solid var(--color-border-2); border-radius: 12px; background: var(--color-bg-1); transition: .2s ease; }
.model-card.disabled { opacity: .68; }
.model-card header { display: flex; min-height: 70px; padding: 0 16px; align-items: center; justify-content: space-between; gap: 16px; }
.model-identity { display: flex; min-width: 0; align-items: center; gap: 11px; }
.model-identity strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.provider-mark { display: grid; min-width: 42px; height: 28px; padding: 0 8px; place-items: center; border-radius: 8px; color: rgb(var(--primary-6)); background: rgb(var(--primary-1)); font-size: 10px; font-weight: 700; letter-spacing: .04em; }
.model-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
.status-label { color: var(--color-text-3); font-size: 11px; }
.picker-content { display: flex; min-height: 430px; flex-direction: column; }
.picker-description { margin: 0 0 16px; color: var(--color-text-3); font-size: 12px; line-height: 1.6; }
.picker-toolbar { display: grid; grid-template-columns: minmax(0, 1fr) 150px; gap: 10px; margin-bottom: 16px; }
.provider-filter { width: 100%; }
.picker-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: start; gap: 10px; }
.picker-card { display: flex; min-height: 118px; padding: 15px; box-sizing: border-box; flex-direction: column; justify-content: space-between; gap: 16px; border: 1px solid var(--color-border-2); border-radius: 12px; background: var(--color-bg-1); transition: border-color .18s, box-shadow .18s, background .18s; }
.picker-card:hover:not(.incompatible) { border-color: rgba(var(--primary-6), .45); box-shadow: 0 6px 18px rgb(0 0 0 / 6%); }
.picker-card.added { border-color: rgba(var(--primary-6), .28); background: rgba(var(--primary-6), .035); }
.picker-card.incompatible { background: var(--color-fill-1); }
.picker-card-main { display: flex; min-width: 0; align-items: flex-start; gap: 11px; }
.picker-card-main > div { display: flex; min-width: 0; flex-direction: column; gap: 5px; }
.picker-card-main strong { overflow: hidden; color: var(--color-text-1); font-size: 13px; text-overflow: ellipsis; white-space: nowrap; }
.picker-card-main div > span { color: var(--color-text-3); font-size: 11px; }
.picker-card-footer { display: flex; min-height: 24px; align-items: center; justify-content: space-between; gap: 10px; }
.picker-card-footer > span { font-size: 11px; }
.added-state { color: rgb(var(--primary-6)); }
.incompatible-state { color: var(--color-text-4); }
.available-state { color: var(--color-text-3); }
.picker-bottom { display: flex; padding-top: 16px; margin-top: auto; align-items: center; justify-content: space-between; gap: 12px; border-top: 1px solid var(--color-border-2); }
.picker-bottom span { color: var(--color-text-3); font-size: 12px; }
@media (max-width: 700px) { .model-card header { padding: 12px; align-items: flex-start; flex-direction: column; }.model-actions { width: 100%; justify-content: flex-end; flex-wrap: wrap; }.picker-toolbar, .picker-grid { grid-template-columns: 1fr; }.picker-content { min-height: 70vh; } }
</style>
