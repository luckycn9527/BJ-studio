<template>
  <a-dropdown trigger="click" position="br" :popup-max-height="360">
    <button class="system-logo" :class="{ collapsed: props.collapsed }" type="button" aria-label="切换品牌">
      <span class="logo-wrap">
        <img v-if="currentBrandLogo" class="logo" :src="currentBrandLogo" :alt="brandName" />
        <span v-else-if="brandStore.currentBrand" class="logo-placeholder" aria-hidden="true">
          {{ brandInitial }}
        </span>
        <img v-else class="logo" :src="systemLogo" :alt="brandName" />
      </span>
      <span v-if="!props.hideName" class="brand-copy">
        <strong class="system-name gi_line_1">{{ brandName }}</strong>
        <small>{{ brandStore.brands.length ? '切换品牌工作空间' : title }}</small>
      </span>
      <icon-down v-if="!props.hideName && !props.collapsed" class="brand-arrow" :size="13" />
    </button>
    <template #content>
      <div class="brand-menu-title">品牌工作空间</div>
      <a-doption
        v-for="brand in brandStore.brands"
        :key="brand.id"
        class="brand-menu-option"
        :class="{ 'is-selected': brand.id === brandStore.currentBrandId }"
        :aria-current="brand.id === brandStore.currentBrandId ? 'true' : undefined"
        @click="switchBrand(brand.id)"
      >
        <span class="brand-option-logo">
          <img v-if="brand.logo" :src="brand.logo" :alt="brand.name" />
          <span v-else>{{ brand.name.slice(0, 1) }}</span>
        </span>
        <span class="brand-option-copy">
          <strong>{{ brand.name }}</strong>
          <small>{{ brand.code }}</small>
        </span>
        <icon-check v-if="brand.id === brandStore.currentBrandId" class="brand-check" />
      </a-doption>
      <a-empty v-if="brandStore.loaded && !brandStore.brands.length" description="暂未分配可用品牌" />
      <template v-if="canManageBrand">
        <a-divider :margin="6" />
        <a-doption @click="router.push('/system/brand')">
          <template #icon><icon-settings /></template>
          品牌管理
        </a-doption>
      </template>
    </template>
  </a-dropdown>
</template>

<script setup lang="ts">
import { Message } from '@arco-design/web-vue'
import { useAppStore, useBrandStore } from '@/stores'
import has from '@/utils/has'

interface Props {
  /** 是否折叠。 */
  collapsed?: boolean
  /** 是否隐藏产品名称。 */
  hideName?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  collapsed: false,
  hideName: false,
})

const router = useRouter()
const appStore = useAppStore()
const brandStore = useBrandStore()
const title = computed(() => appStore.getTitle())
const brandName = computed(() => brandStore.currentBrand?.name || title.value)
const currentBrandLogo = computed(() => brandStore.currentBrand?.logo?.trim() || '')
const systemLogo = computed(() => appStore.getLogo() || '/logo.svg')
const brandInitial = computed(() => brandName.value.trim().slice(0, 1).toUpperCase())
const canManageBrand = computed(() => has.hasPerm('admin:system:brands:list'))

const switchBrand = async (brandId: string) => {
  if (brandId === brandStore.currentBrandId) return
  if (brandStore.switchBrand(brandId)) {
    Message.success(`已切换至「${brandStore.currentBrand?.name}」`)
    await router.push('/dashboard/workplace')
  }
}
</script>

<style scoped lang="scss">
.system-logo {
  display: flex;
  width: 100%;
  height: 64px;
  padding: 0 14px;
  flex-shrink: 0;
  align-items: center;
  box-sizing: border-box;
  color: var(--color-text-1);
  cursor: pointer;
  user-select: none;
  text-align: left;
  background: transparent;
  border: 0;

  &.collapsed {
    padding: 0;
    justify-content: center;

    .brand-copy {
      display: none;
    }
  }
}

.brand-arrow {
  margin-left: auto;
  flex: 0 0 auto;
  color: var(--color-text-3);
}

.logo-wrap {
  position: relative;
  display: inline-flex;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  align-items: center;
  justify-content: center;
  background: rgb(var(--primary-6) / 10%);
  border: 1px solid rgb(var(--primary-6) / 16%);
  border-radius: 10px;

  &::after {
    position: absolute;
    right: -2px;
    bottom: -2px;
    width: 8px;
    height: 8px;
    background: rgb(var(--primary-5));
    border: 2px solid var(--color-bg-1);
    border-radius: 50%;
    content: '';
  }
}

.brand-menu-title {
  padding: 7px 12px 5px;
  color: var(--color-text-3);
  font-size: 12px;
  font-weight: 600;
}

.brand-menu-option {
  min-width: 240px;
  min-height: 46px;
  padding: 7px 12px;
  box-sizing: border-box;
  line-height: normal;

  :deep(.arco-dropdown-option-content) {
    display: flex;
    width: 100%;
    min-width: 0;
    align-items: center;
    line-height: normal;
  }

  &.is-selected {
    background: rgb(var(--primary-6) / 10%);

    .brand-option-logo {
      border-color: rgb(var(--primary-6) / 34%);
      box-shadow: 0 0 0 2px rgb(var(--primary-6) / 8%);
    }
  }
}

.brand-option-logo {
  display: inline-flex;
  width: 30px;
  height: 30px;
  flex: 0 0 30px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  color: rgb(var(--primary-7));
  font-weight: 700;
  background: rgb(var(--primary-6) / 12%);
  border: 1px solid transparent;
  border-radius: 8px;
  box-sizing: border-box;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.brand-option-copy {
  display: inline-flex;
  min-width: 0;
  margin-left: 9px;
  flex: 1;
  flex-direction: column;

  strong {
    overflow: hidden;
    color: var(--color-text-1);
    font-size: 13px;
    line-height: 17px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  small {
    color: var(--color-text-3);
    font-size: 10px;
    line-height: 14px;
  }
}

.brand-check {
  margin-left: 12px;
  color: rgb(var(--primary-6));
}

.logo {
  width: 28px;
  height: 28px;
  overflow: hidden;
  border-radius: 7px;
  transition: transform 0.2s ease;
}

.logo-placeholder {
  display: flex;
  width: 28px;
  height: 28px;
  align-items: center;
  justify-content: center;
  color: rgb(var(--primary-7));
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  background: rgb(var(--primary-6) / 14%);
  border-radius: 7px;
  transition: transform 0.2s ease;
}

.brand-copy {
  display: flex;
  min-width: 0;
  margin-left: 12px;
  flex-direction: column;
  gap: 2px;

  .system-name {
    color: inherit;
    font-size: 16px;
    font-weight: 680;
    line-height: 20px;
    letter-spacing: -0.01em;
    transition: color 0.2s ease;
  }

  small {
    color: var(--color-text-3);
    font-size: 9px;
    font-weight: 600;
    line-height: 12px;
    letter-spacing: 0.1em;
  }
}

.system-logo:hover {

  .system-name {
    color: rgb(var(--primary-6));
  }
}
</style>
