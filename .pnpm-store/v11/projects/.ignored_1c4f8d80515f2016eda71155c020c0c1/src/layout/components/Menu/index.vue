<template>
  <a-menu
    :mode="mode"
    :selected-keys="activeMenu"
    :auto-open-selected="autoOpenSelected"
    :accordion="appStore.menuAccordion"
    :breakpoint="appStore.layout === 'mix' ? 'xl' : undefined"
    :trigger-props="{ animationName: 'slide-dynamic-origin' }"
    :collapsed="mode === 'vertical' && isDesktop ? appStore.menuCollapse : false"
    :style="menuStyle"
    @menu-item-click="onMenuItemClick"
    @collapse="onCollapse"
  >
    <template v-if="mode === 'vertical'">
      <a-menu-item-group v-if="creationRoutes.length" title="创作空间">
        <MenuItem
          v-for="(item, index) in creationRoutes"
          :key="item.path + index"
          :item="item"
        />
      </a-menu-item-group>
      <a-menu-item-group v-if="managementRoutes.length" title="管理与设置">
        <MenuItem
          v-for="(item, index) in managementRoutes"
          :key="item.path + index"
          :item="item"
        />
      </a-menu-item-group>
    </template>
    <template v-else>
      <MenuItem
        v-for="(item, index) in sidebarRoutes"
        :key="item.path + index"
        :item="item"
      />
    </template>
  </a-menu>
</template>

<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import MenuItem from './MenuItem.vue'
import { useAppStore, useRouteStore } from '@/stores'
import { useDevice } from '@/hooks'
import { isExternal } from '@/utils/validate'

defineOptions({ name: 'AppMenu' })

const props = withDefaults(defineProps<Props>(), {})
const emit = defineEmits<{
  (e: 'menu-item-click-after'): void
}>()

interface Props {
  menus?: RouteRecordRaw[]
  menuStyle?: CSSProperties
}

const { isDesktop } = useDevice()
const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const routeStore = useRouteStore()
const sidebarRoutes = computed(() => props.menus ?? routeStore.routes)

/** 系统配置与运维功能视觉降级到独立分组，权限与路由结构保持不变。 */
const isManagementRoute = (item: RouteRecordRaw) => {
  return item.path.startsWith('/system') || item.path.startsWith('/operations')
}

const creationRoutes = computed(() => sidebarRoutes.value.filter((item) => !isManagementRoute(item)))
const managementRoutes = computed(() => sidebarRoutes.value.filter(isManagementRoute))

/** 菜单垂直模式或水平模式。 */
const mode = computed(() => {
  return ['left', 'mix', 'columns'].includes(appStore.layout) ? 'vertical' : 'horizontal'
})

/** 是否默认展开当前选中项。 */
const autoOpenSelected = computed(() => {
  return ['left', 'mix'].includes(appStore.layout)
})

/** 当前页面对应的激活菜单路径。 */
const activeMenu = computed(() => {
  const { meta, path } = route
  return [meta?.activeMenu || path]
})

const onMenuItemClick = (key: string) => {
  if (isExternal(key)) {
    window.open(key)
    return
  }
  router.push({ path: key })
  emit('menu-item-click-after')
}

const onCollapse = (collapsed: boolean) => {
  if (appStore.layout === 'mix') {
    appStore.menuCollapse = collapsed
  }
}
</script>

<style scoped lang="scss"></style>
