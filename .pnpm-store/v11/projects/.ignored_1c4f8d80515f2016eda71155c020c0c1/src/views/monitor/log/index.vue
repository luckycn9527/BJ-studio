<template>
  <GiPageLayout>
    <a-tabs v-model:active-key="activeKey" type="card-gutter" size="large" @change="changeTab">
      <a-tab-pane key="1">
        <template #title><icon-lock /> 登录日志</template>
      </a-tab-pane>
      <a-tab-pane key="2">
        <template #title><icon-find-replace /> 操作日志</template>
      </a-tab-pane>
    </a-tabs>
    <keep-alive>
      <component :is="PaneMap[activeKey]" />
    </keep-alive>
  </GiPageLayout>
</template>

<script setup lang="ts">
import LoginLog from './login/index.vue'
import OperationLog from './operation/index.vue'

defineOptions({ name: 'SystemLog' })

const route = useRoute()
const router = useRouter()

const PaneMap: Record<string, Component> = {
  1: LoginLog,
  2: OperationLog,
}

type LogTabKey = '1' | '2'

const activeKey = ref<LogTabKey>('1')
const normalizeTabKey = (value: unknown): LogTabKey => value === '2' ? '2' : '1'

watch(
  () => route.query.tabKey,
  value => activeKey.value = normalizeTabKey(value),
  { immediate: true },
)

const changeTab = (key: string | number) => {
  const tabKey = normalizeTabKey(String(key))
  activeKey.value = tabKey
  router.replace({
    path: route.path,
    query: { ...route.query, tabKey },
  })
}
</script>

<style scoped lang="scss">
:deep(.arco-tabs .arco-tabs-nav-type-card-gutter .arco-tabs-tab-active) {
  box-shadow: inset 0 2px 0 rgb(var(--primary-6)), inset -1px 0 0 var(--color-border-2),
    inset 1px 0 0 var(--color-border-2);
  position: relative;
}

:deep(.arco-tabs-nav-type-card-gutter .arco-tabs-tab) {
  border-radius: var(--border-radius-medium) var(--border-radius-medium) 0 0;
}

:deep(.arco-tabs-type-card-gutter > .arco-tabs-content) {
  border: none;
}

:deep(.arco-tabs-nav::before) {
  left: -20px;
  right: -20px;
}

:deep(.arco-tabs) {
  overflow: visible;
}

:deep(.arco-tabs-nav) {
  overflow: visible;
}
</style>
