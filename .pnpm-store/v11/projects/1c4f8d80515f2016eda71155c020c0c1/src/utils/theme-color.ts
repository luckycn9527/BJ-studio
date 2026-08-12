/** 普通文本的 WCAG AA 最低对比度。 */
const MIN_TEXT_CONTRAST = 4.5

/** 按钮背景最多允许加深 18%，避免为了白字明显改变品牌识别。 */
const MAX_PRIMARY_DARKEN = 0.18

/** 主题色语义变量，组件只消费语义，不直接推测色阶。 */
export interface ThemeColorTokens {
  primaryBg: string
  primaryFg: string
  primaryHoverBg: string
  primaryActiveBg: string
  primaryDisabledBg: string
  primaryDisabledFg: string
  primaryText: string
  focusRing: string
}

interface RgbColor {
  r: number
  g: number
  b: number
}

const WHITE = '#FFFFFF'
const BLACK = '#000000'
const LIGHT_SURFACE = '#FFFFFF'
const DARK_SURFACE = '#121815'

/** 将十六进制颜色统一为 RGB，兼容 #RGB 和 #RRGGBB。 */
function parseHex(color: string): RgbColor {
  const value = color.trim().replace(/^#/, '')
  const normalized = value.length === 3
    ? value.split('').map((item) => `${item}${item}`).join('')
    : value

  if (!/^[\da-f]{6}$/i.test(normalized)) {
    throw new Error(`无效的主题颜色：${color}`)
  }

  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  }
}

function toHex({ r, g, b }: RgbColor): string {
  const channelToHex = (channel: number) => Math.round(channel).toString(16).padStart(2, '0')
  return `#${channelToHex(r)}${channelToHex(g)}${channelToHex(b)}`.toUpperCase()
}

function getRelativeLuminance(color: string): number {
  const { r, g, b } = parseHex(color)
  const normalize = (channel: number) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * normalize(r) + 0.7152 * normalize(g) + 0.0722 * normalize(b)
}

/** 计算两个颜色的 WCAG 对比度。 */
export function getContrastRatio(colorA: string, colorB: string): number {
  const luminanceA = getRelativeLuminance(colorA)
  const luminanceB = getRelativeLuminance(colorB)
  const lighter = Math.max(luminanceA, luminanceB)
  const darker = Math.min(luminanceA, luminanceB)
  return (lighter + 0.05) / (darker + 0.05)
}

/** 在两个颜色间混合，weight 表示目标颜色所占比例。 */
function mixColor(source: string, target: string, weight: number): string {
  const from = parseHex(source)
  const to = parseHex(target)
  const ratio = Math.min(Math.max(weight, 0), 1)
  return toHex({
    r: from.r + (to.r - from.r) * ratio,
    g: from.g + (to.g - from.g) * ratio,
    b: from.b + (to.b - from.b) * ratio,
  })
}

/**
 * 为实色背景选择黑色或白色前景。
 * 两个候选色取较高对比度，可覆盖任意品牌色并稳定达到普通文本 AA 标准。
 */
function chooseForeground(background: string): string {
  return getContrastRatio(background, WHITE) >= getContrastRatio(background, BLACK) ? WHITE : BLACK
}

/**
 * 实色主按钮优先使用白字，符合主流企业设计系统的视觉习惯。
 * 当白字对比度不足时，只在有限范围内加深按钮背景；调整过大则保留原色并使用黑字。
 */
function createPrimaryPair(background: string): { background: string, foreground: string } {
  if (getContrastRatio(background, WHITE) >= MIN_TEXT_CONTRAST) {
    return { background, foreground: WHITE }
  }

  for (let weight = 0.02; weight <= MAX_PRIMARY_DARKEN; weight += 0.02) {
    const candidate = mixColor(background, BLACK, weight)
    if (getContrastRatio(candidate, WHITE) >= MIN_TEXT_CONTRAST) {
      return { background: candidate, foreground: WHITE }
    }
  }

  return { background, foreground: chooseForeground(background) }
}

/**
 * 生成交互态颜色。白字向黑色方向加深，黑字向白色方向提亮，
 * 同时逐步校验，避免默认态合格但 hover/active 对比度下降。
 */
function createStateColor(background: string, foreground: string, initialWeight: number): string {
  const target = foreground === WHITE ? BLACK : WHITE
  for (let weight = initialWeight; weight <= 0.5; weight += 0.02) {
    const candidate = mixColor(background, target, weight)
    if (getContrastRatio(candidate, foreground) >= MIN_TEXT_CONTRAST) return candidate
  }
  return background
}

/** 从品牌色阶中选出可安全用于页面文字/图标的颜色。 */
function chooseAccentText(palette: string[], surface: string): string {
  const baseIndex = Math.min(5, palette.length - 1)
  return [...palette]
    .map((color, index) => ({ color, distance: Math.abs(index - baseIndex) }))
    .filter(({ color }) => getContrastRatio(color, surface) >= MIN_TEXT_CONTRAST)
    .sort((a, b) => a.distance - b.distance)[0]?.color ?? chooseForeground(surface)
}

/**
 * 根据品牌主色、Arco 色阶和明暗模式生成可访问的语义颜色。
 * 后端仅需保存原始品牌色，所有派生色由前端统一计算。
 */
export function createThemeColorTokens(palette: string[], dark: boolean): ThemeColorTokens {
  if (!palette.length) throw new Error('主题色阶不能为空')

  const primary = createPrimaryPair(palette[Math.min(5, palette.length - 1)])
  const primaryBg = primary.background
  const primaryFg = primary.foreground
  const primaryDisabledBg = palette[Math.min(2, palette.length - 1)]
  const surface = dark ? DARK_SURFACE : LIGHT_SURFACE
  const primaryText = chooseAccentText(palette, surface)

  return {
    primaryBg,
    primaryFg,
    primaryHoverBg: createStateColor(primaryBg, primaryFg, 0.08),
    primaryActiveBg: createStateColor(primaryBg, primaryFg, 0.16),
    primaryDisabledBg,
    primaryDisabledFg: chooseForeground(primaryDisabledBg),
    primaryText,
    focusRing: primaryText,
  }
}
