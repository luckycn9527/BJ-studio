<!--
  @file Layout 组件
  @description 布局根组件，统一使用左侧单侧边栏
-->
<template>
  <LayoutDefault />
</template>

<script setup lang="ts">
import LayoutDefault from './LayoutDefault.vue'

/** 组件名称 */
defineOptions({ name: 'Layout' })
</script>

<style lang="scss" scoped></style>
