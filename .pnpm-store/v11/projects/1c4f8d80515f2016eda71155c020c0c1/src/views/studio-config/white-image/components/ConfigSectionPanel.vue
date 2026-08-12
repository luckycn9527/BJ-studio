<template>
  <section :id="id" class="config-section" :class="{ collapsed: !modelValue }">
    <div class="section-shell">
      <header class="section-header">
        <button class="section-toggle" type="button" :aria-expanded="modelValue" @click="emit('update:modelValue', !modelValue)">
          <span class="section-number">{{ number }}</span>
          <span class="section-copy">
            <span class="section-title-row">
              <strong>{{ title }}</strong>
              <a-tag v-if="summary" size="small" color="arcoblue">{{ summary }}</a-tag>
            </span>
            <small v-if="description">{{ description }}</small>
          </span>
          <icon-down class="section-chevron" />
        </button>
        <div v-if="$slots.actions" class="section-actions" @click.stop><slot name="actions" /></div>
      </header>
      <div v-show="modelValue" class="section-body"><slot /></div>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ id: string, modelValue: boolean, number: string, title: string, description?: string, summary?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>

<style scoped lang="scss">
.config-section { padding-top: 22px; scroll-margin-top: 88px; }
.section-shell { overflow: hidden; border: 1px solid var(--color-border-2); border-radius: 14px; background: var(--color-bg-2); transition: border-color .2s, box-shadow .2s; }
.section-shell:hover { border-color: var(--color-border-3); }
.section-header { display: flex; min-height: 72px; align-items: stretch; border-bottom: 1px solid var(--color-border-2); }
.collapsed .section-header { border-bottom-color: transparent; }
.section-toggle { display: flex; min-width: 0; padding: 15px 18px; flex: 1; align-items: center; gap: 12px; color: inherit; border: 0; background: transparent; cursor: pointer; text-align: left; }
.section-number { display: inline-flex; width: 34px; height: 34px; flex: 0 0 auto; align-items: center; justify-content: center; color: rgb(var(--primary-6)); font-size: 12px; font-weight: 700; border-radius: 10px; background: rgba(var(--primary-6), .1); }
.section-copy { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 5px; }
.section-title-row { display: flex; align-items: center; flex-wrap: wrap; gap: 9px; }
.section-title-row strong { font-size: 17px; }
.section-copy small { overflow: hidden; color: var(--color-text-3); font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }
.section-chevron { flex: 0 0 auto; color: var(--color-text-3); transition: transform .2s; }
.collapsed .section-chevron { transform: rotate(-90deg); }
.section-actions { display: flex; padding: 15px 18px 15px 8px; align-items: center; }
.section-body { padding: 18px; }
@media (max-width: 700px) { .section-header { flex-wrap: wrap; }.section-actions { width: 100%; padding: 0 16px 14px 64px; }.section-body { padding: 13px; } }
</style>
