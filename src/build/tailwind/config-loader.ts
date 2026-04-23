import { existsSync, readFileSync } from 'node:fs'
import { join, dirname, isAbsolute, resolve } from 'node:path'
import { addTemplate } from '@nuxt/kit'
import type { Nuxt } from '@nuxt/schema'
import type * as consola from 'consola'
import type {
  DucktoryTailwindTheme,
  TailwindColorGroup,
  TailwindColorShade,
  TailwindThemeVar,
  TailwindFontSizeVar,
} from '../../types/DucktoryTailwindTheme'

// ---------------------------------------------------------------------------
// CSS parsing helpers
// ---------------------------------------------------------------------------

/**
 * Remove all blocks starting with a given keyword from a CSS string.
 * Handles nested braces (e.g. @keyframes with 0%/100% sub-blocks).
 */
function removeBlocks(css: string, keyword: string): string {
  let result = ''
  let i = 0
  while (i < css.length) {
    const idx = css.indexOf(keyword, i)
    if (idx === -1) {
      result += css.slice(i)
      break
    }
    result += css.slice(i, idx)
    const braceStart = css.indexOf('{', idx)
    if (braceStart === -1) break
    let depth = 1
    let j = braceStart + 1
    while (j < css.length && depth > 0) {
      if (css[j] === '{') depth++
      else if (css[j] === '}') depth--
      j++
    }
    i = j
  }
  return result
}

/**
 * Parse all CSS custom property declarations from a CSS text snippet.
 * Values are whitespace-normalised. Returns Map of --variable-name → value.
 */
function parseCssVars(css: string): Map<string, string> {
  const result = new Map<string, string>()

  // Strip block comments
  let cleaned = css.replace(/\/\*[\s\S]*?\*\//g, '')
  // Strip @keyframes blocks so their contents don't look like custom props
  cleaned = removeBlocks(cleaned, '@keyframes')

  // Match --name: value; – value may span multiple lines but must not contain { or }
  const re = /--([a-zA-Z][\w-]*)\s*:\s*((?:[^;{}])*);/g
  let m
  while ((m = re.exec(cleaned)) !== null) {
    const varName = m[1]
    const rawValue = m[2]
    if (!varName || !rawValue) continue
    const value = rawValue.trim().replace(/\s+/g, ' ')
    // Skip empty values and internal Tailwind theme() forward references
    if (!value || value.startsWith('--theme(')) continue
    result.set('--' + varName, value)
  }
  return result
}

/**
 * Extract CSS custom properties defined ONLY inside bare `@theme { }` blocks
 * (i.e. without any modifiers like `default`, `inline`, `reference`).
 * This is the format used in user/project CSS files to customise the theme.
 */
function extractCustomThemeVars(css: string): Map<string, string> {
  const cleaned = css.replace(/\/\*[\s\S]*?\*\//g, '')
  let themeContent = ''
  let i = 0

  while (i < cleaned.length) {
    const atIdx = cleaned.indexOf('@theme', i)
    if (atIdx === -1) break

    const braceIdx = cleaned.indexOf('{', atIdx)
    if (braceIdx === -1) break

    // Text between "@theme" and "{" — must be empty for a bare @theme block
    const between = cleaned.slice(atIdx + 6, braceIdx).trim()

    if (between === '') {
      // Extract the block content with nested-brace tracking
      let depth = 1
      let j = braceIdx + 1
      while (j < cleaned.length && depth > 0) {
        if (cleaned[j] === '{') depth++
        else if (cleaned[j] === '}') depth--
        j++
      }
      themeContent += cleaned.slice(braceIdx + 1, j - 1) + '\n'
      i = j
    }
    else {
      i = atIdx + 1
    }
  }

  return parseCssVars(themeContent)
}

/**
 * Read a file safely, returning null on any error or if it does not exist.
 */
function tryRead(filePath: string): string | null {
  try {
    if (!existsSync(filePath)) return null
    return readFileSync(filePath, 'utf-8')
  }
  catch {
    return null
  }
}

/**
 * Chase one level of local (relative) @import statements.
 * Ignores npm/bare-specifier imports like `@import "tailwindcss"`.
 */
function expandLocalImports(css: string, filePath: string): string {
  const dir = dirname(filePath)
  const importRe = /@import\s+['"]([^'"]+)['"]/g
  let extra = ''
  let m
  while ((m = importRe.exec(css)) !== null) {
    const spec = m[1]
    if (!spec) continue
    if (spec.startsWith('./') || spec.startsWith('../')) {
      const resolved = join(dir, spec)
      const content = tryRead(resolved)
      if (content) extra += '\n' + content
    }
  }
  return css + extra
}

// ---------------------------------------------------------------------------
// Data builders
// ---------------------------------------------------------------------------

function buildColorGroups(
  defaultVars: Map<string, string>,
  customVars: Map<string, string>,
): TailwindColorGroup[] {
  // Map: colorName → Map<shade, { value, origin }>  (shade '' = single-value color)
  const colorMap = new Map<string, Map<string, { value: string, origin: 'default' | 'overridden' | 'custom' }>>()

  const addColor = (varName: string, value: string, sourceOrigin: 'default' | 'custom') => {
    const withShade = /^--color-([a-z][a-z0-9]*(?:-[a-z]+)*)-(\d+)$/.exec(varName)
    const single = !withShade && /^--color-([a-z][a-z0-9]*(?:-[a-z]+)*)$/.exec(varName)

    const key = withShade ? (withShade[1] ?? null) : single ? (single[1] ?? null) : null
    const shade = withShade ? (withShade[2] ?? null) : single ? '' : null
    if (key === null || shade === null) return

    if (!colorMap.has(key)) colorMap.set(key, new Map())
    const shadeMap = colorMap.get(key)!
    const prev = shadeMap.get(shade)

    // Custom values always win; if a default already exists, mark it overridden
    const origin: 'default' | 'overridden' | 'custom'
      = sourceOrigin === 'custom' && prev !== undefined ? 'overridden'
        : sourceOrigin === 'custom' ? 'custom'
          : 'default'

    // Only overwrite an existing entry when the incoming source is custom
    if (sourceOrigin === 'custom' || prev === undefined) {
      shadeMap.set(shade, { value, origin })
    }
  }

  // Insert defaults first (preserving theme.css declaration order) then customs
  for (const [v, val] of defaultVars) addColor(v, val, 'default')
  for (const [v, val] of customVars) addColor(v, val, 'custom')

  const groups: TailwindColorGroup[] = []
  for (const [name, shadeMap] of colorMap) {
    const isSingle = shadeMap.has('') && shadeMap.size === 1
    const singleEntry = shadeMap.get('')
    const singleValue = singleEntry?.value ?? ''

    const shadedEntries = [...shadeMap.entries()]
      .filter(([s]) => s !== '')
      .sort(([a], [b]) => Number(a) - Number(b))

    const shades: TailwindColorShade[] = shadedEntries.map(([shade, entry]) => ({
      shade,
      value: entry.value,
      origin: entry.origin,
    }))

    const allOrigins = [...shadeMap.values()].map(e => e.origin)
    const hasCustom = allOrigins.some(o => o === 'custom' || o === 'overridden')
    const hasDefault = allOrigins.some(o => o === 'default' || o === 'overridden')
    const groupOrigin: 'default' | 'overridden' | 'custom'
      = hasCustom && hasDefault ? 'overridden' : hasCustom ? 'custom' : 'default'

    groups.push({ name, shades, isSingle, singleValue, origin: groupOrigin })
  }
  return groups
}

function buildVarList(
  prefix: string,
  defaultVars: Map<string, string>,
  customVars: Map<string, string>,
  exclude?: RegExp,
): TailwindThemeVar[] {
  const seen = new Set<string>()
  const result: TailwindThemeVar[] = []

  const add = (varName: string) => {
    if (seen.has(varName)) return
    if (!varName.startsWith(prefix)) return
    if (exclude && exclude.test(varName)) return
    seen.add(varName)

    const inDefault = defaultVars.has(varName)
    const inCustom = customVars.has(varName)
    const origin: TailwindThemeVar['origin']
      = inDefault && inCustom ? 'overridden' : inCustom ? 'custom' : 'default'
    const value = customVars.get(varName) ?? defaultVars.get(varName) ?? ''
    const name = varName.slice(prefix.length)

    result.push({ name, variable: varName, value, origin })
  }

  // Defaults first (preserve order), then any custom-only entries
  for (const v of defaultVars.keys()) add(v)
  for (const v of customVars.keys()) add(v)

  return result
}

function buildFontSizes(
  defaultVars: Map<string, string>,
  customVars: Map<string, string>,
): TailwindFontSizeVar[] {
  // --text-* includes font size vars AND --text-shadow-* and companion --text-xs--line-height vars
  const raw = buildVarList('--text-', defaultVars, customVars,
    /^--text-shadow-/, // exclude text-shadow vars (have their own section)
  )
  // Keep only primary size vars (no double-dash in the name after the prefix)
  const sizes = raw.filter(v => !v.variable.includes('--line-height'))

  return sizes.map((v) => {
    const lhVar = v.variable + '--line-height'
    const lhValue = customVars.get(lhVar) ?? defaultVars.get(lhVar) ?? ''
    return { ...v, lineHeightValue: lhValue } as TailwindFontSizeVar
  })
}

function buildSpacing(
  defaultVars: Map<string, string>,
  customVars: Map<string, string>,
): TailwindThemeVar | null {
  const varName = '--spacing'
  if (!defaultVars.has(varName) && !customVars.has(varName)) return null
  const inDefault = defaultVars.has(varName)
  const inCustom = customVars.has(varName)
  return {
    name: 'spacing',
    variable: varName,
    value: customVars.get(varName) ?? defaultVars.get(varName) ?? '',
    origin: inDefault && inCustom ? 'overridden' : inCustom ? 'custom' : 'default',
  }
}

function buildTheme(
  defaultVars: Map<string, string>,
  customVars: Map<string, string>,
): DucktoryTailwindTheme {
  return {
    enabled: true,
    colors: buildColorGroups(defaultVars, customVars),
    // Font families: --font-* but NOT --font-weight-*
    fonts: buildVarList('--font-', defaultVars, customVars, /^--font-weight-/),
    fontWeights: buildVarList('--font-weight-', defaultVars, customVars),
    fontSizes: buildFontSizes(defaultVars, customVars),
    tracking: buildVarList('--tracking-', defaultVars, customVars),
    leading: buildVarList('--leading-', defaultVars, customVars),
    radius: buildVarList('--radius-', defaultVars, customVars),
    shadows: buildVarList('--shadow-', defaultVars, customVars),
    insetShadows: buildVarList('--inset-shadow-', defaultVars, customVars),
    dropShadows: buildVarList('--drop-shadow-', defaultVars, customVars),
    textShadows: buildVarList('--text-shadow-', defaultVars, customVars),
    spacing: buildSpacing(defaultVars, customVars),
    breakpoints: buildVarList('--breakpoint-', defaultVars, customVars),
    containers: buildVarList('--container-', defaultVars, customVars),
    blur: buildVarList('--blur-', defaultVars, customVars),
    ease: buildVarList('--ease-', defaultVars, customVars),
    animations: buildVarList('--animate-', defaultVars, customVars),
    perspective: buildVarList('--perspective-', defaultVars, customVars),
    aspect: buildVarList('--aspect-', defaultVars, customVars),
  }
}

// ---------------------------------------------------------------------------
// Host CSS file resolution
// ---------------------------------------------------------------------------

function resolveHostCssFiles(nuxt: Nuxt): string[] {
  const rootDir = nuxt.options.rootDir
  const paths: string[] = []

  for (const entry of nuxt.options.css) {
    const raw = typeof entry === 'string' ? entry : (entry as { src?: string }).src ?? ''
    if (!raw) continue

    let resolved: string
    if (isAbsolute(raw)) {
      resolved = raw
    }
    else if (raw.startsWith('~/') || raw.startsWith('@/')) {
      resolved = join(rootDir, raw.slice(2))
    }
    else {
      resolved = resolve(rootDir, raw)
    }

    if (existsSync(resolved)) paths.push(resolved)
  }

  return paths
}

// ---------------------------------------------------------------------------
// Public entry point
// ---------------------------------------------------------------------------

const TEMPLATE_FILE = 'ducktory-tailwind-config.mjs'

export function loadTailwindConfig(
  nuxt: Nuxt,
  logger: consola.ConsolaInstance,
  enabled: boolean,
) {
  if (!enabled) {
    addTemplate({
      filename: TEMPLATE_FILE,
      getContents: () => 'export const tailwindEnabled = false;\nexport const tailwindTheme = null;\n',
    })
    return
  }

  // --- Read tailwindcss default theme ---
  const twThemePath = join(process.cwd(), 'node_modules/tailwindcss/theme.css')
  const twCss = tryRead(twThemePath)
  const defaultVars = twCss ? parseCssVars(twCss) : new Map<string, string>()
  logger.debug(`Tailwind config: parsed ${defaultVars.size} default theme vars`)

  // --- Read host project CSS files ---
  const customVars = new Map<string, string>()
  const hostFiles = resolveHostCssFiles(nuxt)
  logger.debug(`Tailwind config: scanning ${hostFiles.length} host CSS file(s)`)

  for (const filePath of hostFiles) {
    const raw = tryRead(filePath)
    if (!raw) continue
    const expanded = expandLocalImports(raw, filePath)
    const vars = extractCustomThemeVars(expanded)
    logger.debug(`  ${filePath}: found ${vars.size} custom @theme vars`)
    for (const [k, v] of vars) customVars.set(k, v)
  }

  // --- Build and emit template ---
  const theme = buildTheme(defaultVars, customVars)

  addTemplate({
    filename: TEMPLATE_FILE,
    getContents: () =>
      `export const tailwindEnabled = true;\nexport const tailwindTheme = ${JSON.stringify(theme)};\n`,
  })
}
