export const defaultSettings: App.AppSettings = {
  theme: 'light',
  themeColor: '#b9f84c',
  tab: true,
  tabMode: 'card-gutter',
  animate: true,
  animateMode: 'fade-slide',
  menuCollapse: false,
  menuAccordion: true,
  menuDark: false,
  copyrightDisplay: true,
  layout: 'left',
  enableColorWeaknessMode: false,
  enableMourningMode: false,
}
// 根据环境返回配置
export const getSettings = (): App.AppSettings => {
  return defaultSettings
}
