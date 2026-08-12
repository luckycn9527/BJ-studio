<template>
  <article class="entity-card" :class="{ highlighted }" :data-focus-key="`plan:${planKey}`">
    <header class="entity-header">
      <button class="entity-toggle" type="button" :aria-expanded="expanded" @click="emit('toggle')">
        <span class="entity-copy">
          <span class="entity-title"><strong>{{ editablePlan.name || '未命名套组' }}</strong><a-tag v-if="editablePlan.isDefault" size="small" color="green">默认套组</a-tag><a-tag v-if="editablePlan.status === 'disable'" size="small" color="gray">已停用</a-tag></span>
          <small>{{ layoutLabel }} · {{ enabledUnitCount }}/{{ editablePlan.units.length }} 个视角启用 · {{ editablePlan.code }}</small>
        </span>
        <icon-down class="entity-chevron" :class="{ collapsed: !expanded }" />
      </button>
      <a-space class="entity-actions" @click.stop>
        <a-tooltip content="设为创作端默认输出套组"><a-radio :model-value="editablePlan.isDefault" :disabled="!canEdit" @change="emit('setDefault')">默认</a-radio></a-tooltip>
        <a-switch v-model="editablePlan.status" checked-value="enable" unchecked-value="disable" :disabled="!canEdit" />
        <a-button v-if="canEdit" type="text" @click="emit('duplicate')"><icon-copy />复制</a-button>
        <a-popconfirm v-if="canEdit && removable" content="删除后，该套组及其全部视角将从创作端移除。确定删除吗？" @ok="emit('remove')"><a-button type="text" status="danger"><icon-delete />删除</a-button></a-popconfirm>
      </a-space>
    </header>

    <div v-show="expanded" class="entity-body">
      <a-form :model="editablePlan" layout="vertical" :disabled="!canEdit">
        <a-row :gutter="14">
          <a-col :xs="24" :md="12" :xl="6"><a-form-item label="套组名称" required><a-input :id="`plan-${index}-name`" v-model="editablePlan.name" placeholder="例如：标准三视图" /></a-form-item></a-col>
          <a-col :xs="24" :md="12" :xl="6"><a-form-item label="套组编码" required><a-input :id="`plan-${index}-code`" v-model="editablePlan.code" :disabled="!canEdit || Boolean(editablePlan.id)" placeholder="例如：standard_three_views" /></a-form-item></a-col>
          <a-col :xs="24" :md="12" :xl="6"><a-form-item label="结果布局"><a-select v-model="editablePlan.resultLayout"><a-option value="grid">网格</a-option><a-option value="sequence">序列</a-option><a-option value="single">单图</a-option></a-select></a-form-item></a-col>
          <a-col :xs="24" :md="12" :xl="6"><a-form-item label="套组说明"><a-input v-model="editablePlan.description" placeholder="例如：适合商品详情页的基础多角度展示" /></a-form-item></a-col>
        </a-row>
      </a-form>

      <div class="subsection-heading">
        <strong>输出视角</strong>
        <a-button v-if="canEdit" type="outline" @click="emit('addUnit')"><icon-plus />添加输出视角</a-button>
      </div>
      <div v-if="editablePlan.units.length" class="unit-list">
        <article v-for="(unit, unitIndex) in editablePlan.units" :key="unit.id || unit.code" class="unit-item" :class="{ disabled: unit.status === 'disable' }" :data-focus-key="`unit:${planKey}:${unit.code}`">
          <header class="unit-header">
            <button class="unit-toggle" type="button" :aria-expanded="expandedUnitIndex === unitIndex" @click="toggleUnit(unitIndex)">
              <span><strong>{{ unit.name || '未命名视角' }}</strong><small>{{ unit.code || '未设置编码' }} · {{ unit.width }}×{{ unit.height }} · {{ unit.format.toUpperCase() }}</small></span>
              <span class="unit-tags"><a-tag v-if="unit.required" size="small" color="orange">必须输出</a-tag><a-tag size="small" :color="unit.status === 'enable' ? 'arcoblue' : 'gray'">{{ unit.status === 'enable' ? '启用' : '停用' }}</a-tag><icon-down class="entity-chevron" :class="{ collapsed: expandedUnitIndex !== unitIndex }" /></span>
            </button>
            <a-space @click.stop><a-switch v-model="unit.status" checked-value="enable" unchecked-value="disable" :disabled="!canEdit" /><a-popconfirm v-if="canEdit && editablePlan.units.length > 1" content="确定删除这个输出视角吗？" @ok="emit('removeUnit', unitIndex)"><a-button type="text" status="danger"><icon-delete /></a-button></a-popconfirm></a-space>
          </header>
          <div v-show="expandedUnitIndex === unitIndex" class="unit-body">
            <a-form :model="unit" layout="vertical" :disabled="!canEdit">
              <a-row :gutter="14">
                <a-col :xs="24" :md="12" :xl="6"><a-form-item label="视角名称" required><a-input :id="`plan-${index}-unit-${unitIndex}-name`" v-model="unit.name" placeholder="例如：45° 左前方" /></a-form-item></a-col>
                <a-col :xs="24" :md="12" :xl="6"><a-form-item label="视角编码" required><a-input :id="`plan-${index}-unit-${unitIndex}-code`" v-model="unit.code" :disabled="!canEdit || Boolean(unit.id)" placeholder="例如：front_left_45" /></a-form-item></a-col>
                <a-col :xs="12" :md="6" :xl="3"><a-form-item label="图片宽度" required><a-input-number :id="`plan-${index}-unit-${unitIndex}-width`" v-model="unit.width" :min="512" :max="4096" /></a-form-item></a-col>
                <a-col :xs="12" :md="6" :xl="3"><a-form-item label="图片高度" required><a-input-number :id="`plan-${index}-unit-${unitIndex}-height`" v-model="unit.height" :min="512" :max="4096" /></a-form-item></a-col>
                <a-col :xs="24" :md="12" :xl="6"><a-form-item label="宽高比"><a-input v-model="unit.aspectRatio" placeholder="例如：1:1" /></a-form-item></a-col>
              </a-row>
              <a-row :gutter="14">
                <a-col :xs="24" :md="12" :xl="6"><a-form-item label="图片格式"><a-select v-model="unit.format"><a-option value="png">PNG</a-option><a-option value="jpeg">JPEG</a-option><a-option value="webp">WebP</a-option></a-select></a-form-item></a-col>
                <a-col :xs="24" :md="12" :xl="6"><a-form-item label="背景颜色"><a-input v-model="unit.background" placeholder="#FFFFFF" /></a-form-item></a-col>
                <a-col :xs="24" :md="12" :xl="6"><a-form-item label="质量档位"><a-select v-model="unit.quality"><a-option value="standard">标准</a-option><a-option value="high">高质量</a-option></a-select></a-form-item></a-col>
                <a-col :xs="12" :md="6" :xl="3"><a-form-item label="允许阴影"><a-switch v-model="unit.allowShadow" /></a-form-item></a-col>
                <a-col :xs="12" :md="6" :xl="3"><a-form-item label="必须输出"><a-switch v-model="unit.required" /></a-form-item></a-col>
              </a-row>
              <a-form-item label="用户可见说明"><a-input v-model="unit.description" placeholder="例如：展示商品左前侧结构与细节" /></a-form-item>
              <a-form-item label="视角 Prompt" required><a-textarea :id="`plan-${index}-unit-${unitIndex}-prompt`" v-model="unit.promptFragment" class="prompt-editor" placeholder="描述该视角的取景方向、构图和商品呈现要求" :auto-size="{ minRows: 4, maxRows: 10 }" :max-length="5000" show-word-limit /></a-form-item>
              <a-form-item label="附加负面 Prompt"><a-textarea v-model="unit.negativePrompt" class="prompt-editor" placeholder="该视角需要额外排除的错误或瑕疵" :auto-size="{ minRows: 2, maxRows: 6 }" :max-length="5000" show-word-limit /></a-form-item>
            </a-form>
          </div>
        </article>
      </div>
      <a-empty v-else description="暂无输出视角，请至少添加一个可用视角" />
    </div>
  </article>
</template>

<script setup lang="ts">
/* eslint-disable style/max-statements-per-line */
import type { WhiteImageConfigPlan } from '@/apis/studio/white-image-config'

const props = defineProps<{ plan: WhiteImageConfigPlan, planKey: string, index: number, expanded: boolean, expandedUnitIndex?: number, canEdit: boolean, removable: boolean, highlighted?: boolean }>()
const emit = defineEmits<{ 'toggle': [], 'duplicate': [], 'remove': [], 'setDefault': [], 'addUnit': [], 'removeUnit': [index: number], 'update:expanded-unit-index': [value?: number] }>()
const editablePlan = toRef(props, 'plan')
const enabledUnitCount = computed(() => props.plan.units.filter((unit) => unit.status === 'enable').length)
const layoutLabel = computed(() => ({ grid: '网格布局', sequence: '序列布局', single: '单图布局' }[props.plan.resultLayout]))
function toggleUnit(index: number) { emit('update:expanded-unit-index', props.expandedUnitIndex === index ? undefined : index) }
</script>

<style scoped lang="scss">
.entity-card { overflow: hidden; border: 1px solid var(--color-border-2); border-radius: 12px; background: var(--color-bg-1); transition: border-color .2s, box-shadow .2s; }.entity-card.highlighted { border-color: rgb(var(--primary-6)); box-shadow: 0 0 0 3px rgba(var(--primary-6), .12); }
.entity-header, .unit-header { display: flex; align-items: center; }.entity-body { padding: 18px; border-top: 1px solid var(--color-border-2); }.entity-toggle, .unit-toggle { display: flex; min-width: 0; padding: 15px 16px; flex: 1; align-items: center; justify-content: space-between; gap: 14px; color: inherit; border: 0; background: transparent; cursor: pointer; text-align: left; }.entity-copy, .unit-toggle > span:first-child { display: flex; min-width: 0; flex-direction: column; gap: 5px; }.entity-title { display: flex; align-items: center; gap: 8px; }.entity-title strong { font-size: 15px; }.entity-copy small, .unit-toggle small { overflow: hidden; color: var(--color-text-3); font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }.entity-actions { padding-right: 10px; }.entity-chevron { flex: 0 0 auto; transition: transform .2s; }.entity-chevron.collapsed { transform: rotate(-90deg); }
.subsection-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-top: 16px; margin-top: 2px; border-top: 1px solid var(--color-border-2); }.unit-list { display: flex; margin-top: 13px; flex-direction: column; gap: 9px; }.unit-item { overflow: hidden; border: 1px solid var(--color-border-2); border-radius: 10px; background: var(--color-fill-1); }.unit-item.disabled { opacity: .68; }.unit-header { background: var(--color-bg-1); }.unit-tags { display: flex; align-items: center; gap: 7px; }.unit-body { padding: 15px 16px 2px; border-top: 1px solid var(--color-border-2); }
.prompt-editor :deep(textarea) { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; line-height: 1.7; }:deep(.arco-select), :deep(.arco-input-number) { width: 100%; }
@media (max-width: 700px) { .entity-header, .unit-header { align-items: flex-start; flex-direction: column; }.entity-actions, .unit-header > .arco-space { width: 100%; padding: 0 10px 10px; justify-content: flex-end; }.entity-body { padding: 13px; } }
</style>
