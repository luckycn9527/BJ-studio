<template>
  <article class="entity-card" :class="{ highlighted }" :data-focus-key="`field:${fieldKey}`">
    <header class="entity-header">
      <button class="entity-toggle" type="button" :aria-expanded="expanded" @click="emit('toggle')">
        <span class="entity-copy">
          <span class="entity-title"><strong>{{ editableField.label || '未命名字段' }}</strong><a-tag v-if="editableField.required" size="small" color="orange">必填</a-tag></span>
          <small>{{ selectionModeLabel }} · {{ enabledOptionCount }}/{{ editableField.options.length }} 个选项启用 · 默认：{{ defaultOptionName }}</small>
        </span>
        <icon-down class="entity-chevron" :class="{ collapsed: !expanded }" />
      </button>
      <a-space class="entity-actions" @click.stop>
        <a-button v-if="canEdit" type="text" @click="emit('duplicate')"><icon-copy />复制</a-button>
        <a-popconfirm v-if="canEdit" content="删除后，该字段及其全部选项将从创作端移除。确定删除吗？" @ok="emit('remove')">
          <a-button type="text" status="danger"><icon-delete />删除</a-button>
        </a-popconfirm>
      </a-space>
    </header>

    <div v-show="expanded" class="entity-body">
      <a-form :model="editableField" layout="vertical" :disabled="!canEdit">
        <a-row :gutter="14">
          <a-col :xs="24" :md="12" :xl="6"><a-form-item label="字段名称" required><a-input :id="`field-${index}-label`" v-model="editableField.label" placeholder="例如：商品结构" /></a-form-item></a-col>
          <a-col :xs="24" :md="12" :xl="6"><a-form-item label="字段编码" required><a-input :id="`field-${index}-code`" v-model="editableField.code" :disabled="!canEdit || Boolean(editableField.groupId)" placeholder="例如：productStructure" /></a-form-item></a-col>
          <a-col :xs="24" :md="12" :xl="6"><a-form-item label="参数组编码" required><a-input :id="`field-${index}-group-code`" v-model="editableField.groupCode" :disabled="!canEdit || Boolean(editableField.groupId)" placeholder="例如：white_structure" /></a-form-item></a-col>
          <a-col :xs="24" :md="12" :xl="6"><a-form-item label="参数组名称" required><a-input v-model="editableField.groupName" placeholder="例如：商品结构配置" /></a-form-item></a-col>
        </a-row>
        <a-row :gutter="14">
          <a-col :xs="24" :md="12" :xl="6"><a-form-item label="选择方式"><a-select v-model="editableField.selectionMode"><a-option value="single">单选</a-option><a-option value="multiple">多选</a-option></a-select></a-form-item></a-col>
          <a-col :xs="24" :md="12" :xl="6"><a-form-item label="工作台控件"><a-select v-model="editableField.component"><a-option value="card_radio">卡片选项</a-option><a-option value="select">下拉选择</a-option></a-select></a-form-item></a-col>
          <a-col :xs="24" :md="12" :xl="6"><a-form-item label="Prompt 分段"><a-select v-model="editableField.promptSection"><a-option value="subject">主体</a-option><a-option value="material">材质</a-option><a-option value="composition">构图</a-option><a-option value="environment">环境</a-option><a-option value="constraint">约束</a-option></a-select></a-form-item></a-col>
          <a-col :xs="24" :md="12" :xl="6"><a-form-item label="是否必填"><a-switch v-model="editableField.required" /></a-form-item></a-col>
        </a-row>
        <a-form-item label="帮助说明"><a-input v-model="editableField.help" placeholder="例如：请选择最接近参考商品的结构形态" /></a-form-item>
      </a-form>

      <div class="subsection-heading">
        <strong>字段选项</strong>
        <a-button v-if="canEdit" type="outline" @click="emit('addOption')"><icon-plus />添加选项</a-button>
      </div>
      <div v-if="editableField.options.length" class="option-list">
        <article v-for="(option, optionIndex) in editableField.options" :key="option.id || option.code" class="option-item" :class="{ disabled: option.status === 'disable' }" :data-focus-key="`option:${fieldKey}:${option.code}`">
          <header class="option-header">
            <button class="option-toggle" type="button" :aria-expanded="expandedOptionIndex === optionIndex" @click="toggleOption(optionIndex)">
              <span><strong>{{ option.name || '未命名选项' }}</strong><small>{{ option.code || '未设置编码' }} · 提交值 {{ option.value || '未填写' }}</small></span>
              <span class="option-tags"><a-tag v-if="option.isDefault" size="small" color="green">默认</a-tag><a-tag size="small" :color="option.status === 'enable' ? 'arcoblue' : 'gray'">{{ option.status === 'enable' ? '启用' : '停用' }}</a-tag><icon-down class="entity-chevron" :class="{ collapsed: expandedOptionIndex !== optionIndex }" /></span>
            </button>
            <a-space @click.stop>
              <a-tooltip content="设为该字段的默认选项"><a-radio :model-value="option.isDefault" :disabled="!canEdit" @change="emit('defaultOption', optionIndex)" /></a-tooltip>
              <a-switch v-model="option.status" checked-value="enable" unchecked-value="disable" :disabled="!canEdit" />
              <a-popconfirm v-if="canEdit && editableField.options.length > 1" content="确定删除这个选项吗？" @ok="emit('removeOption', optionIndex)"><a-button type="text" status="danger"><icon-delete /></a-button></a-popconfirm>
            </a-space>
          </header>
          <div v-show="expandedOptionIndex === optionIndex" class="option-body">
            <a-form :model="option" layout="vertical" :disabled="!canEdit">
              <a-row :gutter="14">
                <a-col :xs="24" :md="8"><a-form-item label="选项名称" required><a-input :id="`field-${index}-option-${optionIndex}-name`" v-model="option.name" placeholder="例如：按参考图保持" /></a-form-item></a-col>
                <a-col :xs="24" :md="8"><a-form-item label="选项编码" required><a-input :id="`field-${index}-option-${optionIndex}-code`" v-model="option.code" :disabled="!canEdit || Boolean(option.id)" placeholder="例如：reference" /></a-form-item></a-col>
                <a-col :xs="24" :md="8"><a-form-item label="提交值" required><a-input :id="`field-${index}-option-${optionIndex}-value`" v-model="option.value" placeholder="例如：reference" /></a-form-item></a-col>
              </a-row>
              <a-form-item label="用户可见说明"><a-input v-model="option.description" placeholder="例如：尽量保持参考图中的商品结构" /></a-form-item>
              <a-form-item label="Prompt 片段" required><a-textarea :id="`field-${index}-option-${optionIndex}-prompt`" v-model="option.promptFragment" class="prompt-editor" placeholder="选中该项后追加到服务端提示词中的内容" :auto-size="{ minRows: 3, maxRows: 8 }" :max-length="5000" show-word-limit /></a-form-item>
            </a-form>
          </div>
        </article>
      </div>
      <a-empty v-else description="暂无选项，请至少添加一个可用选项" />
    </div>
  </article>
</template>

<script setup lang="ts">
/* eslint-disable style/max-statements-per-line */
import type { WhiteImageConfigField } from '@/apis/studio/white-image-config'

const props = defineProps<{ field: WhiteImageConfigField, fieldKey: string, index: number, expanded: boolean, expandedOptionIndex?: number, canEdit: boolean, highlighted?: boolean }>()
const emit = defineEmits<{ 'toggle': [], 'duplicate': [], 'remove': [], 'addOption': [], 'removeOption': [index: number], 'defaultOption': [index: number], 'update:expanded-option-index': [value?: number] }>()
const editableField = toRef(props, 'field')
const enabledOptionCount = computed(() => props.field.options.filter((option) => option.status === 'enable').length)
const defaultOptionName = computed(() => props.field.options.find((option) => option.isDefault)?.name || '未设置')
const selectionModeLabel = computed(() => props.field.selectionMode === 'multiple' ? '多选' : '单选')
function toggleOption(index: number) { emit('update:expanded-option-index', props.expandedOptionIndex === index ? undefined : index) }
</script>

<style scoped lang="scss">
.entity-card { overflow: hidden; border: 1px solid var(--color-border-2); border-radius: 12px; background: var(--color-bg-1); transition: border-color .2s, box-shadow .2s; }
.entity-card.highlighted { border-color: rgb(var(--primary-6)); box-shadow: 0 0 0 3px rgba(var(--primary-6), .12); }
.entity-header, .option-header { display: flex; align-items: center; }
.entity-body { padding: 18px; border-top: 1px solid var(--color-border-2); }
.entity-toggle, .option-toggle { display: flex; min-width: 0; padding: 15px 16px; flex: 1; align-items: center; justify-content: space-between; gap: 14px; color: inherit; border: 0; background: transparent; cursor: pointer; text-align: left; }
.entity-copy, .option-toggle > span:first-child { display: flex; min-width: 0; flex-direction: column; gap: 5px; }
.entity-title { display: flex; align-items: center; gap: 8px; }.entity-title strong { font-size: 15px; }
.entity-copy small, .option-toggle small { overflow: hidden; color: var(--color-text-3); font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }
.entity-actions { padding-right: 10px; }.entity-chevron { flex: 0 0 auto; transition: transform .2s; }.entity-chevron.collapsed { transform: rotate(-90deg); }
.subsection-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-top: 16px; margin-top: 2px; border-top: 1px solid var(--color-border-2); }
.option-list { display: flex; margin-top: 13px; flex-direction: column; gap: 9px; }.option-item { overflow: hidden; border: 1px solid var(--color-border-2); border-radius: 10px; background: var(--color-fill-1); }.option-item.disabled { opacity: .68; }.option-header { background: var(--color-bg-1); }.option-tags { display: flex; align-items: center; gap: 7px; }.option-body { padding: 15px 16px 2px; border-top: 1px solid var(--color-border-2); }
.prompt-editor :deep(textarea) { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; line-height: 1.7; }:deep(.arco-select), :deep(.arco-input-number) { width: 100%; }
@media (max-width: 700px) { .entity-header, .option-header { align-items: flex-start; flex-direction: column; }.entity-actions, .option-header > .arco-space { width: 100%; padding: 0 10px 10px; justify-content: flex-end; }.entity-body { padding: 13px; } }
</style>
