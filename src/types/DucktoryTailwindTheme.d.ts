export interface TailwindThemeVar {
  name: string
  variable: string
  value: string
  origin: 'default' | 'overridden' | 'custom'
}

export interface TailwindStaticUtility {
  name: string
  css: string
}

export interface TailwindUtilityCategory {
  name: string
  statics: TailwindStaticUtility[]
  functionals: string[]
}

export interface TailwindFontSizeVar extends TailwindThemeVar {
  lineHeightValue: string
}

export interface TailwindColorShade {
  shade: string
  value: string
  origin: 'default' | 'overridden' | 'custom'
}

export interface TailwindColorGroup {
  name: string
  shades: TailwindColorShade[]
  isSingle: boolean
  singleValue: string
  origin: 'default' | 'overridden' | 'custom'
}

export interface DucktoryTailwindTheme {
  enabled: boolean
  utilityCategories: TailwindUtilityCategory[]
  colors: TailwindColorGroup[]
  fonts: TailwindThemeVar[]
  fontWeights: TailwindThemeVar[]
  fontSizes: TailwindFontSizeVar[]
  tracking: TailwindThemeVar[]
  leading: TailwindThemeVar[]
  radius: TailwindThemeVar[]
  shadows: TailwindThemeVar[]
  insetShadows: TailwindThemeVar[]
  dropShadows: TailwindThemeVar[]
  textShadows: TailwindThemeVar[]
  spacing: TailwindThemeVar | null
  breakpoints: TailwindThemeVar[]
  containers: TailwindThemeVar[]
  blur: TailwindThemeVar[]
  ease: TailwindThemeVar[]
  animations: TailwindThemeVar[]
  perspective: TailwindThemeVar[]
  aspect: TailwindThemeVar[]
}
