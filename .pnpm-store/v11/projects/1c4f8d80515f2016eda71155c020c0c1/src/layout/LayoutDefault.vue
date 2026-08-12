<template>
  <a-layout class="layout layout-default" :class="{ mobile: isMobile }">
    <Asider />
    <a-layout class="layout-default-right">
      <Header />
      <Tabs />
      <Main />
      <GiFooter v-if="appStore.copyrightDisplay" />
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import Asider from './components/Asider/index.vue'
import Header from './components/Header/index.vue'
import Main from './components/Main.vue'
import Tabs from './components/Tabs/index.vue'
import GiFooter from '@/components/GiFooter/index.vue'
import { useAppStore } from '@/stores'
import { useDevice } from '@/hooks'

defineOptions({ name: 'LayoutDefault' })

const appStore = useAppStore()
const { isMobile } = useDevice()
</script>

<style scoped lang="scss">
.layout {
  height: 100%;
}

.layout-default {
  flex-direction: row;
  background: var(--beiji-bg);

  &-right {
    overflow: hidden;
    min-width: 0;
    background: var(--beiji-bg);
  }
}
</style>
