<template>
  <aside class="input-panel" :class="{ locked }">
    <div class="panel-content">
      <section class="control-section model-section">
        <div class="section-title">
          <strong>生成模型</strong>
        </div>
        <a-select
          :model-value="selectedModelCode"
          class="model-select"
          placeholder="选择生成模型"
          :disabled="locked"
          @change="emit('update-model', String($event || ''))"
        >
          <a-option v-for="model in config.models" :key="model.code" :value="model.code">
            {{ model.name }} · {{ model.provider }}
          </a-option>
        </a-select>
      </section>

      <section class="control-section upload-section">
        <div class="section-title">
          <strong>商品参考图</strong>
          <span>已添加 {{ referenceFiles.length }}/{{ inputSlot?.maxCount || 0 }}</span>
        </div>

        <div
          class="upload-surface"
          :class="{ dragging: isDragging, populated: referenceFiles.length }"
          @dragenter.prevent="isDragging = true"
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="handleDrop"
        >
          <label v-if="!referenceFiles.length && canAddReference" class="drop-zone" :class="{ disabled: locked || !inputSlot }">
            <input
              type="file"
              multiple
              :accept="acceptedFileTypes"
              :disabled="locked || !inputSlot"
              @change="handleFileInput"
            />
            <span class="drop-icon"><icon-upload /></span>
            <span class="drop-copy">
              <strong>上传 <em>/</em> 或拖拽至此</strong>
              <small>{{ acceptedTypeLabel }} · 单张不超过 {{ inputSlot?.maxFileSizeMb || 30 }}MB</small>
            </span>
          </label>

          <div v-else-if="referenceFiles.length" class="reference-grid">
            <article
              v-for="item in referenceFiles"
              :key="item.id"
              class="reference-card"
              :class="{ 'has-view': inputSlot?.requireViewLabel }"
            >
              <button
                type="button"
                class="reference-image-trigger"
                :aria-label="`查看${item.file.name}大图`"
                @click="openReferencePreview(item.id)"
              >
                <img :src="item.previewUrl" :alt="item.file.name" />
                <span class="reference-preview-icon"><icon-expand /></span>
              </button>
              <button
                class="remove-file"
                type="button"
                aria-label="移除图片"
                :disabled="locked"
                @click="emit('remove-file', item.id)"
              >
                <icon-close />
              </button>
              <a-select
                v-if="inputSlot?.requireViewLabel"
                :model-value="item.view"
                size="mini"
                placeholder="选择视角"
                :disabled="locked"
                @change="emit('update-view', item.id, String($event || ''))"
              >
                <a-option v-for="view in inputSlot.viewOptions" :key="view.value" :value="view.value">
                  {{ view.label }}
                </a-option>
              </a-select>
            </article>

            <label v-if="canAddReference" class="add-reference-card" :class="{ disabled: locked || !inputSlot }">
              <input
                type="file"
                multiple
                :accept="acceptedFileTypes"
                :disabled="locked || !inputSlot"
                @change="handleFileInput"
              />
              <span><icon-plus /></span>
              <small>继续添加</small>
            </label>
          </div>
        </div>
      </section>

      <section class="control-section">
        <div class="section-title">
          <strong>输出套组</strong>
          <span>{{ selectedPlan?.units.length || 0 }} 个视角</span>
        </div>
        <div class="plan-list">
          <button
            v-for="plan in config.outputPlans"
            :key="plan.code"
            type="button"
            class="plan-option"
            :class="{ active: selectedPlanCode === plan.code }"
            :disabled="locked"
            @click="emit('update-plan', plan.code)"
          >
            <span class="plan-copy">
              <strong>{{ plan.name }}</strong>
              <small>{{ plan.units.map(unit => unit.name).join(' · ') }}</small>
            </span>
            <span class="plan-count">{{ plan.units.length }} 张</span>
            <span v-if="selectedPlanCode === plan.code" class="selected-mark"><icon-check /></span>
          </button>
        </div>
      </section>

      <section v-if="config.fields.length" class="control-section parameter-section">
        <div class="section-title">
          <strong>生成参数</strong>
        </div>

        <div class="field-list">
          <div v-for="field in config.fields" :key="field.code" class="field-item">
            <label>{{ field.label }}</label>

            <div v-if="field.component === 'card_radio'" class="choice-list">
              <button
                v-for="option in field.options"
                :key="option.code"
                type="button"
                :title="option.description"
                :class="{ active: isOptionSelected(field.code, option.value) }"
                :disabled="locked"
                @click="emit('toggle-option', field.code, option.value, field.selectionMode)"
              >
                {{ option.name }}
              </button>
            </div>

            <a-select
              v-else
              :model-value="formValues[field.code]"
              class="field-select"
              :multiple="field.selectionMode === 'multiple'"
              :placeholder="`选择${field.label}`"
              :disabled="locked"
              @change="emit('update-field', field.code, $event as string | string[])"
            >
              <a-option v-for="option in field.options" :key="option.code" :value="option.value">
                {{ option.name }}
              </a-option>
            </a-select>
          </div>
        </div>
      </section>
    </div>

    <footer class="generate-footer">
      <a-button
        type="primary"
        size="large"
        long
        :loading="submitting"
        :disabled="submitting || locked"
        @click="emit('submit')"
      >
        <template #icon><icon-robot /></template>
        {{ generateButtonText }}
      </a-button>
      <span v-if="locked"><i class="live-dot"></i>当前任务执行中，参数已锁定</span>
    </footer>

    <AiImageViewer ref="imageViewerRef" :images="referencePreviewImages" />
  </aside>
</template>

<script setup lang="ts">
import type { WhiteImageReferenceFile } from './types'
import type { WhiteImageInputSlot, WhiteImageOutputPlan, WhiteImageRuntimeConfig } from '@/apis/studio/white-image'

const props = defineProps<{
  config: WhiteImageRuntimeConfig
  inputSlot?: WhiteImageInputSlot
  referenceFiles: WhiteImageReferenceFile[]
  selectedModelCode: string
  selectedPlanCode: string
  selectedPlan?: WhiteImageOutputPlan
  formValues: Record<string, string | string[]>
  submitting: boolean
  locked: boolean
}>()

const emit = defineEmits<{
  'add-files': [files: File[]]
  'remove-file': [id: string]
  'update-view': [id: string, view: string]
  'update-model': [code: string]
  'update-plan': [code: string]
  'update-field': [code: string, value: string | string[]]
  'toggle-option': [fieldCode: string, value: string, selectionMode: 'single' | 'multiple']
  'submit': []
}>()

const isDragging = ref(false)
const canAddReference = computed(() => Boolean(
  props.inputSlot && props.referenceFiles.length < props.inputSlot.maxCount,
))
const acceptedFileTypes = computed(() => props.inputSlot?.acceptedMimeTypes.join(',') || 'image/*')
const acceptedTypeLabel = computed(() => (props.inputSlot?.acceptedMimeTypes || [])
  .map((item) => item.replace('image/', '').toUpperCase()).join(' / '))
const imageViewerRef = ref<{ open: (index?: number) => void }>()
const referencePreviewImages = computed(() => props.referenceFiles.map((item) => ({
  src: item.previewUrl,
  alt: item.file.name,
})))
const generateButtonText = computed(() => props.submitting
  ? '正在创建任务'
  : `生成 ${props.selectedPlan?.units.length || 0} 张商品图`)

function isOptionSelected(fieldCode: string, value: string) {
  const selected = props.formValues[fieldCode]
  return Array.isArray(selected) ? selected.includes(value) : selected === value
}

function handleFileInput(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.files?.length) emit('add-files', Array.from(input.files))
  input.value = ''
}

function handleDrop(event: DragEvent) {
  isDragging.value = false
  if (props.locked || !props.inputSlot || !event.dataTransfer?.files.length) return
  emit('add-files', Array.from(event.dataTransfer.files))
}

function openReferencePreview(id: string) {
  const index = props.referenceFiles.findIndex((item) => item.id === id)
  imageViewerRef.value?.open(index < 0 ? 0 : index)
}
</script>

<style scoped lang="scss">
.input-panel {
  display: flex;
  height: 100%;
  min-height: 0;
  flex-direction: column;
  overflow: hidden;
  background: var(--beiji-surface);
}

.panel-content { display: flex; min-height: 0; flex: 1; flex-direction: column; gap: 28px; padding: 20px 18px 30px; overflow-x: hidden; overflow-y: auto; scrollbar-color: color-mix(in srgb, var(--color-text-4) 48%, transparent) transparent; scrollbar-width: thin; }
.panel-content::-webkit-scrollbar { width: 5px; }
.panel-content::-webkit-scrollbar-track { background: transparent; }
.panel-content::-webkit-scrollbar-thumb { border-radius: 999px; background: color-mix(in srgb, var(--color-text-4) 48%, transparent); }
.control-section { padding: 0; border: 0; }
.section-title { display: flex; min-height: 22px; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.section-title strong { color: var(--color-text-1); font-size: 13px; font-weight: 650; line-height: 20px; }
.section-title > span { color: var(--color-text-3); font-size: 10px; line-height: 16px; }

.model-select { width: 100%; }
.model-select :deep(.arco-select-view-single) { height: 42px; padding: 0 12px; border-color: transparent; border-radius: 10px; background: var(--beiji-surface-raised); box-shadow: none; }
.model-select :deep(.arco-select-view-single:hover),
.model-select :deep(.arco-select-view-focus) { border-color: color-mix(in srgb, var(--beiji-accent) 62%, transparent); background: color-mix(in srgb, var(--beiji-accent) 5%, var(--beiji-surface-raised)); }

.upload-surface {
  padding: 12px;
  border: 1px solid color-mix(in srgb, var(--beiji-line) 76%, transparent);
  border-radius: 12px;
  background: color-mix(in srgb, var(--beiji-surface-raised) 82%, var(--beiji-surface));
  transition: border-color .2s ease, background .2s ease, box-shadow .2s ease;
}
.upload-surface.dragging {
  border-color: rgb(var(--primary-5));
  background: color-mix(in srgb, var(--beiji-accent) 7%, var(--beiji-surface-raised));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--beiji-accent) 10%, transparent);
}
.upload-surface.populated { padding: 9px; }

.drop-zone {
  display: flex;
  min-height: 126px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 10px;
  padding: 18px 16px;
  border: 1px solid color-mix(in srgb, var(--beiji-line) 86%, transparent);
  border-radius: 10px;
  background: var(--beiji-surface);
  cursor: pointer;
  box-sizing: border-box;
  transition: border-color .2s ease, background .2s ease, transform .2s ease;

  input { display: none; }
  &:hover {
    border-color: color-mix(in srgb, var(--beiji-accent) 62%, var(--beiji-line));
    background: color-mix(in srgb, var(--beiji-accent) 4%, var(--beiji-surface));
  }
  &.disabled { cursor: not-allowed; opacity: .55; }
}

.drop-icon {
  display: grid;
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  place-items: center;
  border: 0;
  border-radius: 12px;
  color: rgb(var(--primary-6));
  background: color-mix(in srgb, var(--beiji-accent) 10%, var(--beiji-surface));
  font-size: 18px;
}
.drop-copy { display: flex; min-width: 0; align-items: center; flex-direction: column; gap: 5px; text-align: center; }
.drop-copy strong { color: var(--color-text-1); font-size: 12px; font-weight: 600; }
.drop-copy strong em { padding: 0 3px; color: var(--color-text-4); font-style: normal; font-weight: 400; }
.drop-copy small { color: var(--color-text-3); font-size: 9px; line-height: 15px; }

.reference-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.reference-card { position: relative; overflow: hidden; aspect-ratio: .92; border: 1px solid var(--beiji-line); border-radius: 9px; background: #fff; }
.reference-image-trigger { position: relative; display: block; width: 100%; height: 100%; padding: 0; overflow: hidden; border: 0; background: #fff; cursor: zoom-in; }
.reference-card.has-view .reference-image-trigger { height: calc(100% - 30px); }
.reference-image-trigger img { width: 100%; height: 100%; object-fit: contain; transition: transform .2s ease; }
.reference-image-trigger:hover img { transform: scale(1.025); }
.reference-preview-icon { position: absolute; right: 5px; bottom: 5px; display: grid; width: 23px; height: 23px; place-items: center; border: 1px solid rgb(255 255 255 / 18%); border-radius: 7px; color: #fff; background: rgb(17 24 39 / 62%); font-size: 11px; opacity: 0; transition: opacity .18s ease; }
.reference-image-trigger:hover .reference-preview-icon, .reference-image-trigger:focus-visible .reference-preview-icon { opacity: 1; }
.reference-card :deep(.arco-select) { position: absolute; right: 4px; bottom: 4px; left: 4px; width: auto; }
.remove-file { position: absolute; top: 5px; right: 5px; display: grid; width: 22px; height: 22px; padding: 0; place-items: center; border: 0; border-radius: 7px; color: #fff; background: rgb(17 24 39 / 62%); cursor: pointer; opacity: 0; transition: .18s ease; }
.reference-card:hover .remove-file { opacity: 1; }
.remove-file:disabled { cursor: not-allowed; opacity: .45; }

.add-reference-card { display: flex; aspect-ratio: .92; align-items: center; justify-content: center; flex-direction: column; gap: 7px; border: 1px dashed var(--beiji-line-strong); border-radius: 9px; color: var(--color-text-3); background: var(--beiji-surface); cursor: pointer; transition: .18s ease; }
.add-reference-card:hover { border-color: rgb(var(--primary-5)); color: rgb(var(--primary-6)); background: color-mix(in srgb, var(--beiji-accent) 5%, var(--beiji-surface)); }
.add-reference-card input { display: none; }
.add-reference-card > span { display: grid; width: 28px; height: 28px; place-items: center; border-radius: 9px; color: rgb(var(--primary-6)); background: color-mix(in srgb, var(--beiji-accent) 9%, var(--beiji-surface)); font-size: 13px; }
.add-reference-card small { font-size: 9px; }
.add-reference-card.disabled { cursor: not-allowed; opacity: .55; }

.plan-list { display: flex; flex-direction: column; gap: 6px; }
.plan-option { position: relative; display: flex; min-height: 54px; align-items: center; gap: 9px; width: 100%; padding: 9px 10px 9px 11px; border: 1px solid transparent; border-radius: 9px; color: var(--color-text-3); background: var(--beiji-surface-raised); text-align: left; cursor: pointer; transition: .18s ease; }
.plan-option:hover:not(:disabled) { border-color: color-mix(in srgb, var(--beiji-accent) 56%, transparent); }
.plan-option.active { border-color: rgb(var(--primary-5)); background: color-mix(in srgb, var(--beiji-accent) 9%, var(--beiji-surface-raised)); }
.plan-copy { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 3px; }
.plan-copy strong { color: var(--color-text-1); font-size: 12px; font-weight: 600; }
.plan-copy small { overflow: hidden; color: var(--color-text-3); font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
.plan-count { flex: 0 0 auto; color: var(--color-text-3); font-size: 9px; }
.selected-mark { display: grid; width: 17px; height: 17px; flex: 0 0 17px; place-items: center; border-radius: 50%; color: #fff; background: rgb(var(--primary-6)); font-size: 10px; }

.field-list { display: flex; flex-direction: column; gap: 15px; }
.field-item label { display: flex; align-items: center; gap: 7px; margin-bottom: 8px; color: var(--color-text-2); font-size: 11px; font-weight: 600; }
.choice-list { display: flex; flex-wrap: wrap; gap: 6px; }
.choice-list button { min-height: 30px; padding: 0 10px; border: 1px solid transparent; border-radius: 7px; color: var(--color-text-2); background: var(--beiji-surface-raised); font-size: 10px; cursor: pointer; transition: .18s ease; }
.choice-list button:hover:not(:disabled) { border-color: rgb(var(--primary-4)); }
.choice-list button.active { border-color: rgb(var(--primary-5)); color: rgb(var(--primary-6)); background: color-mix(in srgb, var(--beiji-accent) 9%, var(--beiji-surface-raised)); font-weight: 600; }
.field-select { width: 100%; }

.generate-footer { position: relative; z-index: 2; padding: 13px 18px 15px; background: var(--beiji-surface); box-shadow: 0 -8px 20px rgb(20 28 24 / 4%); }
.generate-footer :deep(.arco-btn) { height: 40px; border-radius: 9px; box-shadow: 0 5px 14px rgb(var(--primary-6) / 18%); font-weight: 600; }
.generate-footer > span { display: flex; align-items: center; justify-content: center; gap: 5px; margin-top: 7px; color: var(--color-text-3); font-size: 10px; }
.live-dot { width: 6px; height: 6px; border-radius: 50%; background: rgb(var(--primary-6)); box-shadow: 0 0 0 3px rgb(var(--primary-1)); }
.locked .control-section { opacity: .72; }

@media (max-width: 860px) {
  .input-panel { position: static; height: auto; min-height: 0; }
  .panel-content { overflow: visible; }
}
</style>
