<template>
  <div
    v-if="isDesktop"
    class="asider"
    :class="{ 'app-menu-dark': appStore.menuDark, 'collapsed': appStore.menuCollapse }"
    :style="appStore.menuDark ? appStore.themeCSSVar : undefined"
  >
    <a-layout-sider
      class="menu"
      collapsible
      breakpoint="xl"
      hide-trigger
      :width="252"
      :collapsed="appStore.menuCollapse"
      @collapse="handleCollapse"
    >
      <Logo :collapsed="appStore.menuCollapse" />

      <div class="menu-scroll-region">
        <a-scrollbar outer-class="menu-scroll-view" class="menu-scroll-container">
          <Menu />
        </a-scrollbar>
      </div>

      <div class="creator-panel">
        <a-dropdown trigger="click" position="rt">
          <button class="creator-card" type="button" aria-label="打开账户菜单">
            <Avatar :src="userStore.avatar" :name="userStore.nickname" :size="34" />
            <span v-if="!appStore.menuCollapse" class="creator-info">
              <strong class="creator-name">{{ userStore.nickname || userStore.username }}</strong>
              <small>AI 创作空间</small>
            </span>
            <icon-more v-if="!appStore.menuCollapse" class="creator-more" :size="16" />
          </button>
          <template #content>
            <div class="account-summary">
              <strong>{{ userStore.nickname || userStore.username }}</strong>
              <span>@{{ userStore.username }}</span>
            </div>
            <a-divider :margin="6" />
            <a-doption @click="logout">
              <template #icon><icon-export /></template>
              退出登录
            </a-doption>
          </template>
        </a-dropdown>
      </div>
    </a-layout-sider>
  </div>
</template>

<script setup lang="ts">
import { Modal } from '@arco-design/web-vue'
import Menu from '../Menu/index.vue'
import Logo from '../Logo.vue'
import { useAppStore, useUserStore } from '@/stores'
import { useDevice } from '@/hooks'

defineOptions({ name: 'Asider' })

const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()
const { isDesktop } = useDevice()

const handleCollapse = (isCollapsed: boolean) => {
  appStore.menuCollapse = isCollapsed
}

const logout = () => {
  Modal.warning({
    title: '提示',
    content: '确认退出登录？',
    hideCancel: false,
    closable: true,
    onBeforeOk: async () => {
      const success = await userStore.logout()
      if (success) await router.replace('/login')
      return success
    },
  })
}
</script>

<style scoped lang="scss">
:deep(.arco-layout-sider-children) {
  display: flex;
  height: 100%;
  min-height: 0;
  flex-direction: column;
  overflow: hidden;
}

.asider {
  --sidebar-line: var(--color-border-2);
  --sidebar-muted: var(--color-text-3);
  --sidebar-hover: var(--color-fill-2);
  --sidebar-card: var(--color-fill-1);
  --menu-icon-gap: 9px;
  --submenu-icon-gap: 9px;

  z-index: 1000;
  display: flex;
  height: 100%;
  min-height: 0;
  flex-direction: column;
  box-sizing: border-box;
  color: var(--color-text-1);
  background-color: var(--color-bg-1);
  border-right: 1px solid var(--sidebar-line);

  &.app-menu-dark {
    --sidebar-line: rgb(255 255 255 / 8%);
    --sidebar-muted: rgb(255 255 255 / 48%);
    --sidebar-hover: rgb(255 255 255 / 7%);
    --sidebar-card: rgb(255 255 255 / 6%);
  }

  .menu {
    flex: 1;
    height: 100%;
    min-height: 0;
    overflow: hidden;
    background-color: inherit;
  }
}

.menu-scroll-region {
  height: 0;
  min-height: 0;
  flex: 1 1 0;
  overflow: hidden;
}

:deep(.menu-scroll-view) {
  height: 100%;
  overflow: hidden;
}

:deep(.menu-scroll-container) {
  height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.creator-panel {
  flex-shrink: 0;
  padding: 10px 12px 12px;
  border-top: 1px solid var(--sidebar-line);
}

.creator-card {
  display: flex;
  width: 100%;
  min-width: 0;
  height: 50px;
  padding: 0 9px;
  align-items: center;
  color: var(--color-text-1);
  text-align: left;
  background: var(--sidebar-card);
  border: 1px solid transparent;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease;

  &:hover {
    background: var(--sidebar-hover);
    border-color: var(--sidebar-line);
  }

  &:focus-visible {
    outline: 2px solid rgb(var(--primary-6));
    outline-offset: 2px;
  }
}

.creator-info {
  display: flex;
  min-width: 0;
  margin-left: 9px;
  flex: 1;
  flex-direction: column;
  gap: 2px;

  strong,
  small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    font-size: 13px;
    font-weight: 600;
    line-height: 18px;
  }

  small {
    color: var(--sidebar-muted);
    font-size: 11px;
    line-height: 15px;
  }
}

.creator-more {
  flex-shrink: 0;
  color: var(--sidebar-muted);
}

.account-summary {
  display: flex;
  min-width: 180px;
  padding: 7px 12px 5px;
  flex-direction: column;
  gap: 2px;

  strong {
    color: var(--color-text-1);
    font-size: 13px;
  }

  span {
    color: var(--color-text-3);
    font-size: 12px;
  }
}

:deep(.arco-menu) {
  padding: 0;
  background: transparent;
}

:deep(.arco-menu-inner) {
  padding: 2px 6px 10px;
}

:deep(.arco-menu-group-title) {
  height: auto;
  padding: 13px 8px 6px;
  color: var(--sidebar-muted);
  font-size: 11px;
  font-weight: 600;
  line-height: 16px;
  letter-spacing: 0.08em;
}

/* 菜单分组会让子节点额外增加一级 Arco 缩进，这里将视觉一级菜单恢复到真正的一级位置。 */
:deep(.arco-menu-inner > .arco-menu-group > .arco-menu-item),
:deep(.arco-menu-inner > .arco-menu-group > .arco-menu-inline > .arco-menu-inline-header) {
  padding-left: 7px;
}

:deep(.arco-menu-inner > .arco-menu-group > .arco-menu-item > .arco-menu-indent-list),
:deep(.arco-menu-inner > .arco-menu-group > .arco-menu-inline > .arco-menu-inline-header > .arco-menu-indent-list) {
  display: none;
}

:deep(.arco-menu-item),
:deep(.arco-menu-inline-header) {
  height: 42px;
  margin: 3px 0;
  border-radius: 10px;
  font-size: 14px;
  transition: color 0.18s ease, background 0.18s ease;
}

:deep(.arco-menu-item:hover),
:deep(.arco-menu-inline-header:hover) {
  background: var(--sidebar-hover);
}

:deep(.arco-menu-item.arco-menu-selected),
:deep(.arco-menu-inline-header.arco-menu-selected) {
  color: rgb(var(--primary-7));
  font-weight: 600;
  background: rgb(var(--primary-6) / 14%);
}

.app-menu-dark {
  :deep(.arco-menu-item.arco-menu-selected),
  :deep(.arco-menu-inline-header.arco-menu-selected) {
    color: rgb(var(--primary-3));
    background: rgb(var(--primary-6) / 18%);
  }
}

/*
 * 二级菜单遵循 BJ-studio 原型的层级关系：
 * 父级仅弱高亮，子级通过纵向引导线、紧凑尺寸和左侧强调条表达当前位置。
 */
:deep(.arco-menu-inline-content) {
  position: relative;
  display: grid;
  gap: 2px;
  margin: 1px 0 4px 13px;
  padding-left: 10px;

  &::before {
    position: absolute;
    top: 5px;
    bottom: 5px;
    left: 0;
    width: 1px;
    background: var(--sidebar-line);
    content: '';
  }
}

/* 子菜单容器已经提供统一缩进，移除 Arco 默认的重复层级占位。 */
:deep(.arco-menu-inline-content > .arco-menu-item > .arco-menu-indent-list),
:deep(.arco-menu-inline-content > .arco-menu-inline > .arco-menu-inline-header > .arco-menu-indent-list) {
  display: none;
}

/* 下级菜单比一级入口更轻、更紧凑。 */
:deep(.arco-menu-inline-content > .arco-menu-item),
:deep(.arco-menu-inline-content > .arco-menu-inline > .arco-menu-inline-header) {
  min-height: 38px;
  height: 38px;
  margin: 1px 0;
  padding-right: 9px;
  padding-left: 9px;
  border: 1px solid transparent;
  border-radius: 7px;
  font-size: 14px;

  .arco-menu-icon {
    width: 28px;
    height: 28px;
  }
}

/* 进入下级页面后，父级只保留原型中的弱高亮，不与当前子项争夺视觉焦点。 */
:deep(.arco-menu-inner > .arco-menu-group > .arco-menu-inline > .arco-menu-inline-header.arco-menu-selected) {
  color: var(--color-text-1);
  font-weight: 500;
  background: var(--sidebar-card);
  border: 1px solid var(--sidebar-line);
  box-shadow: none;

  .arco-menu-icon {
    color: rgb(var(--primary-6));
  }
}

/* 原型浅色选中态：浅色底、细描边、左侧 2px 主题强调条。 */
:deep(.arco-menu-inline-content > .arco-menu-item.arco-menu-selected) {
  color: rgb(var(--primary-7));
  font-weight: 500;
  background: rgb(var(--primary-6) / 11%);
  border-color: rgb(var(--primary-6) / 24%);
  box-shadow: inset 2px 0 0 rgb(var(--primary-6));

  .arco-menu-icon {
    color: rgb(var(--primary-6));
    background: transparent;
  }
}

.app-menu-dark {
  :deep(.arco-menu-inner > .arco-menu-group > .arco-menu-inline > .arco-menu-inline-header.arco-menu-selected) {
    background: rgb(255 255 255 / 5%);
  }

  :deep(.arco-menu-inline-content > .arco-menu-item.arco-menu-selected) {
    color: rgb(var(--primary-3));
    background: rgb(var(--primary-6) / 12%);
    border-color: rgb(var(--primary-6) / 30%);
  }
}

:deep(.arco-menu-icon) {
  display: inline-flex;
  width: 28px;
  height: 28px;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: background 0.18s ease;
}

/*
 * Arco 默认规则为菜单图标设置了 16px 间距，其选择器优先级高于单独的
 * .arco-menu-icon。这里使用同级结构选择器明确覆盖，保证变量调整真实生效。
 */
:deep(.arco-menu .arco-menu-item .arco-menu-icon),
:deep(.arco-menu .arco-menu-inline-header .arco-menu-icon) {
  margin-right: var(--menu-icon-gap);
}

:deep(.arco-menu .arco-menu-inline-content > .arco-menu-item .arco-menu-icon),
:deep(
  .arco-menu
    .arco-menu-inline-content
    > .arco-menu-inline
    > .arco-menu-inline-header
    .arco-menu-icon
) {
  margin-right: var(--submenu-icon-gap);
}

:deep(.arco-menu-item:hover .arco-menu-icon),
:deep(.arco-menu-inline-header:hover .arco-menu-icon) {
  background: rgb(var(--primary-6) / 8%);
}

:deep(.arco-menu.arco-menu-vertical.arco-menu-collapsed) {
  padding: 0 7px;

  .arco-menu-inner {
    padding: 2px 0 10px;
  }

  .arco-menu-group-title {
    display: none;
  }

  .arco-menu-icon {
    margin-right: 0;
    padding: 0;
  }

  .arco-menu-has-icon {
    padding: 0;
    justify-content: center;
  }

  .arco-menu-title {
    display: none;
  }
}

.collapsed {
  .creator-panel {
    padding-right: 7px;
    padding-left: 7px;
  }

  .creator-card {
    height: 44px;
    padding: 0;
    justify-content: center;
  }
}
</style>
