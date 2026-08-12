<template>
  <span class="ai-image-viewer-host" aria-hidden="true"></span>
</template>

<script setup lang="ts">
import { api as viewerApi } from 'v-viewer'
import 'viewerjs/dist/viewer.css'

export interface AiImageViewerItem {
  /** 大图地址 */
  src: string
  /** 图片名称，用于大图标题和无障碍说明 */
  alt?: string
  /** 可选缩略图地址；未提供时直接使用大图地址 */
  thumbnail?: string
}

const props = defineProps<{
  /** 同一批次中可以连续浏览的图片 */
  images: AiImageViewerItem[]
}>()

const toolbarLabels: Record<string, string> = {
  'viewer-zoom-in': '放大',
  'viewer-zoom-out': '缩小',
  'viewer-one-to-one': '查看原始尺寸',
  'viewer-reset': '适应画布',
  'viewer-prev': '上一张',
  'viewer-next': '下一张',
  'viewer-rotate-left': '向左旋转',
  'viewer-rotate-right': '向右旋转',
}

/**
 * 打开统一图片查看器。
 * Viewer.js 负责滚轮缩放、触控缩放、拖拽平移和键盘切换，业务页面只传图片数据。
 */
function open(index = 0) {
  const images = props.images.filter((item) => item.src)
  if (!images.length) return

  const safeIndex = Math.max(0, Math.min(index, images.length - 1))
  viewerApi({
    images: images.map((item) => ({
      'src': item.thumbnail || item.src,
      'data-source': item.src,
      'alt': item.alt || '生成图片',
    })),
    options: {
      className: 'beiji-ai-image-viewer',
      url: 'data-source',
      initialViewIndex: safeIndex,
      backdrop: true,
      button: true,
      focus: true,
      keyboard: true,
      loading: true,
      loop: false,
      movable: true,
      navbar: images.length > 1 ? 3 : false,
      rotatable: true,
      scalable: false,
      slideOnTouch: true,
      title: [2, (image) => image.alt || '生成图片'],
      toggleOnDblclick: true,
      tooltip: true,
      transition: true,
      zoomable: true,
      zoomOnTouch: true,
      zoomOnWheel: true,
      zoomRatio: 0.12,
      minZoomRatio: 0.05,
      maxZoomRatio: 8,
      zIndex: 5000,
      toolbar: {
        zoomIn: true,
        zoomOut: true,
        oneToOne: true,
        reset: true,
        prev: images.length > 1,
        next: images.length > 1,
        rotateLeft: true,
        rotateRight: true,
      },
      shown() {
        const root = document.querySelector('.beiji-ai-image-viewer')
        if (!root) return
        root.querySelector('.viewer-close')?.setAttribute('aria-label', '关闭大图')
        root.querySelector('.viewer-close')?.setAttribute('title', '关闭大图（Esc）')
        Object.entries(toolbarLabels).forEach(([className, label]) => {
          const button = root.querySelector(`.${className}`)
          button?.setAttribute('aria-label', label)
          button?.setAttribute('title', label)
        })
      },
    },
  })
}

defineExpose({ open })
</script>

<style scoped>
.ai-image-viewer-host { display: none; }
</style>

<style lang="scss">
.beiji-ai-image-viewer.viewer-container {
  background: rgb(4 7 6 / 94%);
  backdrop-filter: blur(18px);

  .viewer-canvas { background-image: radial-gradient(rgb(255 255 255 / 7%) .65px, transparent .65px); background-size: 20px 20px; }
  .viewer-title { margin-bottom: 12px; color: rgb(255 255 255 / 82%); font-size: 12px; font-weight: 550; letter-spacing: .02em; }
  .viewer-toolbar > ul { display: inline-flex; padding: 6px; border: 1px solid rgb(255 255 255 / 10%); border-radius: 13px; background: rgb(17 23 20 / 78%); box-shadow: 0 14px 38px rgb(0 0 0 / 26%); backdrop-filter: blur(16px); }
  .viewer-toolbar > ul > li { display: grid; float: none; width: 34px; height: 34px; margin: 0 2px; place-items: center; border-radius: 9px; background-color: transparent; transition: background-color .18s ease, transform .18s ease; }
  .viewer-toolbar > ul > li::before { margin: 0; }
  .viewer-toolbar > ul > li:hover { background-color: rgb(255 255 255 / 12%); transform: translateY(-1px); }
  .viewer-navbar { background: transparent; }
  .viewer-list { height: 64px; padding: 5px 0; }
  .viewer-list > li { width: 52px; height: 52px; overflow: hidden; border: 2px solid transparent; border-radius: 9px; opacity: .52; transition: .18s ease; }
  .viewer-list > li:hover { opacity: .82; }
  .viewer-list > .viewer-active { border-color: rgb(var(--primary-5)); opacity: 1; }
  .viewer-button { top: 18px; right: 18px; width: 42px; height: 42px; border-radius: 12px; background-color: rgb(17 23 20 / 78%); }
  .viewer-button::before { bottom: 10px; left: 10px; }
  .viewer-tooltip { border-radius: 8px; background: rgb(17 23 20 / 88%); font-size: 11px; }
}

@media (max-width: 640px) {
  .beiji-ai-image-viewer.viewer-container {
    .viewer-button { top: 10px; right: 10px; }
    .viewer-toolbar > ul { padding: 4px; }
    .viewer-toolbar > ul > li { width: 30px; height: 30px; }
    .viewer-rotate-left, .viewer-rotate-right, .viewer-one-to-one { display: none; }
  }
}
</style>
