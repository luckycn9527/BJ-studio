<template>
  <div
    class="task-image-stack"
    :class="[`is-${variant}`, { 'is-empty': !visibleImages.length }]"
    :style="containerStyle"
  >
    <span v-if="!visibleImages.length" class="empty-visual"><icon-image /></span>
    <template v-else>
      <button
        v-for="(image, index) in visibleImages"
        :key="image.id"
        type="button"
        class="stack-image"
        :style="imageStyle(index)"
        :aria-label="`查看${image.name || image.viewCode || '任务图片'}大图`"
        :title="image.viewCode || image.name"
        @click.stop="emit('preview', index)"
      >
        <img
          :src="image.url"
          :alt="image.name || image.viewCode || '任务图片'"
          width="40"
          height="42"
          loading="lazy"
          decoding="async"
          fetchpriority="low"
        />
      </button>
    </template>
    <span v-if="remainingCount" class="image-count">+{{ remainingCount }}</span>
  </div>
</template>

<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { GenerationTaskAsset } from '@/apis/studio/white-image'

const props = withDefaults(defineProps<{
  images?: GenerationTaskAsset[]
  total?: number
  variant?: 'input' | 'output'
}>(), {
  images: () => [],
  total: undefined,
  variant: 'input',
})

const emit = defineEmits<{
  preview: [index: number]
}>()

const maxVisible = computed(() => props.variant === 'input' ? 3 : 4)
const visibleImages = computed(() => props.images.slice(0, maxVisible.value))
const remainingCount = computed(() => Math.max((props.total ?? props.images.length) - visibleImages.value.length, 0))
const containerStyle = computed<CSSProperties>(() => {
  if (props.variant === 'input') return { width: '60px' }
  const count = Math.max(visibleImages.value.length, 1)
  return { width: `${40 + (count - 1) * 45}px` }
})

function imageStyle(index: number): CSSProperties {
  const count = visibleImages.value.length
  if (props.variant === 'output') {
    return {
      left: `${index * 45}px`,
    }
  }
  const center = (count - 1) / 2
  const offset = (index - center) * 11
  const rotation = (index - center) * 7
  return {
    left: `calc(50% - 18px + ${offset}px)`,
    zIndex: index + 1,
    transform: `rotate(${rotation}deg)`,
  }
}
</script>

<style scoped lang="scss">
.task-image-stack {
  position: relative;
  display: block;
  height: 48px;
  flex: 0 0 auto;
}
.stack-image {
  position: absolute;
  top: 3px;
  width: 36px;
  height: 42px;
  padding: 0;
  overflow: hidden;
  border: 2px solid var(--beiji-surface);
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 3px 9px rgb(17 24 39 / 13%);
  cursor: zoom-in;
  transition: transform .18s ease, box-shadow .18s ease, translate .18s ease;
}
.stack-image img { width: 100%; height: 100%; object-fit: cover; }
.is-input .stack-image:hover { translate: 0 -3px; box-shadow: 0 6px 13px rgb(17 24 39 / 18%); }
.is-output .stack-image { width: 40px; transform: none !important; }
.is-output .stack-image img { object-fit: contain; background: #fff; }
.is-output .stack-image:hover { transform: translateY(-3px) !important; box-shadow: 0 6px 13px rgb(17 24 39 / 18%); }
.empty-visual {
  display: grid;
  width: 42px;
  height: 42px;
  margin-top: 3px;
  place-items: center;
  border: 1px solid var(--beiji-line);
  border-radius: 9px;
  color: var(--color-text-4);
  background: var(--beiji-surface-raised);
  font-size: 16px;
}
.image-count {
  position: absolute;
  z-index: 12;
  right: -7px;
  bottom: 0;
  display: grid;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  place-items: center;
  border: 2px solid var(--beiji-surface);
  border-radius: 10px;
  color: #fff;
  background: rgb(20 25 23 / 78%);
  font-size: 9px;
  font-weight: 650;
  line-height: 1;
  backdrop-filter: blur(8px);
}
</style>
