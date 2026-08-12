import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { BrandOption } from '@/apis/auth/type'
import { getUserBrands } from '@/apis/auth'
import { getSettings } from '@/config/setting'
import { useAppStore } from './app'

const storeSetup = () => {
  const brands = ref<BrandOption[]>([])
  const currentBrandId = ref('')
  const loaded = ref(false)
  const appStore = useAppStore()

  const currentBrand = computed(() => brands.value.find(item => item.id === currentBrandId.value))

  const applyTheme = (brand?: BrandOption) => {
    appStore.setThemeColor(brand?.themeColor || getSettings().themeColor)
  }

  const switchBrand = (brandId: string) => {
    const brand = brands.value.find(item => item.id === brandId)
    if (!brand) return false
    const changed = currentBrandId.value !== brand.id
    currentBrandId.value = brand.id
    applyTheme(brand)
    if (changed) {
      window.dispatchEvent(new CustomEvent('beiji:brand-changed', { detail: { brandId: brand.id } }))
    }
    return true
  }

  const loadBrands = async () => {
    const { data } = await getUserBrands()
    brands.value = data ?? []
    const available = brands.value.some(item => item.id === currentBrandId.value)
    const target = available
      ? currentBrandId.value
      : brands.value.find(item => item.isDefault)?.id || brands.value[0]?.id || ''
    currentBrandId.value = target
    applyTheme(currentBrand.value)
    loaded.value = true
  }

  const reset = () => {
    brands.value = []
    currentBrandId.value = ''
    loaded.value = false
    applyTheme()
  }

  return {
    brands,
    currentBrandId,
    currentBrand,
    loaded,
    loadBrands,
    switchBrand,
    reset,
  }
}

export const useBrandStore = defineStore('brand', storeSetup, {
  persist: { paths: ['currentBrandId'], storage: localStorage },
})
