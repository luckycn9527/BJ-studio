import { defineStore } from 'pinia'
import { computed, reactive, toRefs, watch } from 'vue'
import { generate, getRgbStr } from '@arco-design/color'
import type { BasicConfig } from '@/apis/system'
import { getSettings } from '@/config/setting'
import { createThemeColorTokens } from '@/utils/theme-color'

const storeSetup = () => {
  /** 应用界面配置。 */
  const settingConfig = reactive({ ...getSettings() }) as App.AppSettings
  let themeSwitchVersion = 0

  /** Beiji Studio 统一使用左侧单栏导航，忽略旧缓存中的其他布局。 */
  watch(
    () => settingConfig.layout,
    (layout) => {
      if (layout !== 'left') settingConfig.layout = 'left'
    },
    { immediate: true },
  )

  /** 页面切换动画类名。 */
  const transitionName = computed(() => (settingConfig.animate ? settingConfig.animateMode : ''))

  /** 深色菜单使用独立的深色色阶。 */
  const themeCSSVar = computed<Record<string, string>>(() => {
    const cssVariables: Record<string, string> = {}
    const palette = generate(settingConfig.themeColor, { list: true, dark: true }) as string[]
    palette.forEach((color, index) => {
      cssVariables[`--primary-${index + 1}`] = getRgbStr(color)
    })
    return cssVariables
  })

  /** 同步 Arco 基础色阶和业务语义色令牌。 */
  const setThemeColor = (color: string) => {
    if (!color) return
    settingConfig.themeColor = color
    const dark = settingConfig.theme === 'dark'
    const palette = generate(color, { list: true, dark }) as string[]
    palette.forEach((paletteColor, index) => {
      document.body.style.setProperty(`--primary-${index + 1}`, getRgbStr(paletteColor))
    })

    const tokens = createThemeColorTokens(palette, dark)
    document.body.style.setProperty('--beiji-primary-bg', tokens.primaryBg)
    document.body.style.setProperty('--beiji-primary-fg', tokens.primaryFg)
    document.body.style.setProperty('--beiji-primary-hover-bg', tokens.primaryHoverBg)
    document.body.style.setProperty('--beiji-primary-active-bg', tokens.primaryActiveBg)
    document.body.style.setProperty('--beiji-primary-disabled-bg', tokens.primaryDisabledBg)
    document.body.style.setProperty('--beiji-primary-disabled-fg', tokens.primaryDisabledFg)
    document.body.style.setProperty('--beiji-primary-text', tokens.primaryText)
    document.body.style.setProperty('--beiji-focus-ring', tokens.focusRing)
  }

  /** 切换明暗主题，并同步刷新当前品牌的完整色阶。 */
  const toggleTheme = (dark: boolean) => {
    const body = document.body
    const currentVersion = ++themeSwitchVersion
    body.classList.add('theme-switching')
    settingConfig.theme = dark ? 'dark' : 'light'
    if (dark) {
      body.setAttribute('arco-theme', 'dark')
    } else {
      body.removeAttribute('arco-theme')
    }
    setThemeColor(settingConfig.themeColor)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (currentVersion === themeSwitchVersion) body.classList.remove('theme-switching')
      })
    })
  }

  /** 初始化主题。 */
  const initTheme = () => {
    if (!settingConfig.themeColor) return
    toggleTheme(settingConfig.theme === 'dark')
  }

  /** 设置左侧菜单折叠状态。 */
  const setMenuCollapse = (collapsed: boolean) => {
    settingConfig.menuCollapse = collapsed
  }

  /** 系统站点配置。 */
  const siteConfig = reactive<BasicConfig>({
    SITE_FAVICON: '/favicon.ico',
    SITE_LOGO: '/logo.svg',
    SITE_TITLE: 'Beiji Studio',
    SITE_COPYRIGHT: 'Beiji Studio',
    SITE_BEIAN: '',
  })

  /** 初始化站点标题和图标。 */
  const initSiteConfig = () => {
    document.title = siteConfig.SITE_TITLE
    document
      .querySelector('link[rel="shortcut icon"]')
      ?.setAttribute('href', siteConfig.SITE_FAVICON || '/favicon.ico')
  }

  /** 更新系统站点配置。 */
  const setSiteConfig = (config: BasicConfig) => {
    Object.assign(siteConfig, config)
    document.title = config.SITE_TITLE || ''
    document.querySelector('link[rel="shortcut icon"]')?.setAttribute('href', config.SITE_FAVICON || '/favicon.ico')
  }

  /** 监听色弱和哀悼模式。 */
  watch([
    () => settingConfig.enableMourningMode,
    () => settingConfig.enableColorWeaknessMode,
  ], ([mourningMode, colorWeaknessMode]) => {
    const filters = [] as string[]
    if (mourningMode) filters.push('grayscale(100%)')
    if (colorWeaknessMode) filters.push('invert(80%)')
    if (filters.length === 0) {
      document.documentElement.style.removeProperty('filter')
    } else {
      document.documentElement.style.setProperty('filter', filters.join(' '))
    }
  }, {
    immediate: true,
  })

  const getFavicon = () => siteConfig.SITE_FAVICON
  const getLogo = () => siteConfig.SITE_LOGO
  const getTitle = () => siteConfig.SITE_TITLE
  const getCopyright = () => siteConfig.SITE_COPYRIGHT
  const getForRecord = () => siteConfig.SITE_BEIAN

  return {
    ...toRefs(settingConfig),
    ...toRefs(siteConfig),
    transitionName,
    themeCSSVar,
    toggleTheme,
    setThemeColor,
    initTheme,
    setMenuCollapse,
    initSiteConfig,
    setSiteConfig,
    getFavicon,
    getLogo,
    getTitle,
    getCopyright,
    getForRecord,
  }
}

export const useAppStore = defineStore('app', storeSetup, { persist: true })
