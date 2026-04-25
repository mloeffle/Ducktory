import { existsSync, readFileSync } from 'node:fs'
import { join, dirname, isAbsolute, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { addTemplate } from '@nuxt/kit'
import type { Nuxt } from '@nuxt/schema'
import type * as consola from 'consola'
import type {
  DucktoryTailwindTheme,
  TailwindColorGroup,
  TailwindColorShade,
  TailwindThemeVar,
  TailwindFontSizeVar,
  TailwindStaticUtility,
  TailwindUtilityCategory,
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
  const re = /--([a-z][\w-]*):([^;{}]*);/gi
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
      = sourceOrigin === 'custom' && prev !== undefined
        ? 'overridden'
        : sourceOrigin === 'custom'
          ? 'custom'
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

// ---------------------------------------------------------------------------
// Utility loading via __unstable__loadDesignSystem
// ---------------------------------------------------------------------------

/** Ordered category definitions — first matching rule wins. */
const CATEGORY_RULES: Array<{ name: string, testStatic: RegExp, functionals?: string[] }> = [
  {
    name: 'Display',
    testStatic: /^(block$|inline-block|inline$|hidden$|flex$|grid$|inline-flex|inline-grid|table$|table-caption|table-cell|table-column$|table-column-group|table-footer-group|table-header-group|table-row-group|table-row$|flow-root|contents|list-item|field-sizing-)/,
    functionals: ['flex', 'block', 'inline', 'line-clamp'],
  },
  {
    name: 'Position',
    testStatic: /^-?(static$|fixed$|absolute$|relative$|sticky$|isolate$|isolation-|float-|clear-|inset-|top-|right-|bottom-|left-|start-|end-)/,
    functionals: ['inset', 'inset-x', 'inset-y', 'inset-s', 'inset-e', 'inset-bs', 'inset-be', 'top', 'right', 'bottom', 'left', 'start', 'end', 'z'],
  },
  {
    name: 'Overflow & Visibility',
    testStatic: /^(overflow-|overscroll-|visible$|invisible$|collapse$|sr-only|not-sr-only)/,
    functionals: [],
  },
  {
    name: 'Sizing',
    testStatic: /^-?(size-|w-|h-|min-w-|max-w-|min-h-|max-h-|inline-|block-|min-inline|max-inline|min-block|max-block|container$)/,
    functionals: ['size', 'w', 'min-w', 'max-w', 'max-w-screen', 'h', 'min-h', 'max-h', 'min-inline', 'max-inline', 'min-block', 'max-block', 'object', 'aspect', 'columns'],
  },
  {
    name: 'Flexbox',
    testStatic: /^(flex-(row|col)(-reverse)?|flex-(wrap-reverse|wrap|nowrap|auto|initial|none)|basis-|shrink|grow)/,
    functionals: ['shrink', 'grow', 'basis', 'flex-shrink', 'flex-grow', 'order'],
  },
  {
    name: 'Grid',
    testStatic: /^(grid-flow-|grid-cols-|grid-rows-|auto-cols-|auto-rows-)/,
    functionals: ['grid-cols', 'grid-rows', 'auto-cols', 'auto-rows', 'col', 'col-span', 'col-start', 'col-end', 'row', 'row-span', 'row-start', 'row-end'],
  },
  {
    name: 'Alignment',
    testStatic: /^(items-|justify-|content-normal|content-center|content-start|content-end|content-between|content-around|content-evenly|content-baseline|content-stretch|place-|self-)/,
    functionals: [],
  },
  {
    name: 'Spacing',
    testStatic: /^-?(m[xystrlbe]?-|mbs-|mbe-|p[xystrlbe]?-|pbs-|pbe-|gap[xy]?-|space-[xy]-|indent-|scroll-[mp])/,
    functionals: ['p', 'px', 'py', 'pt', 'pr', 'pb', 'pl', 'ps', 'pe', 'pbs', 'pbe', 'm', 'mx', 'my', 'mt', 'mr', 'mb', 'ml', 'ms', 'me', 'mbs', 'mbe', 'gap', 'gap-x', 'gap-y', 'space-x', 'space-y', 'indent', 'scroll-m', 'scroll-mx', 'scroll-my', 'scroll-mt', 'scroll-mr', 'scroll-mb', 'scroll-ml', 'scroll-ms', 'scroll-me', 'scroll-p', 'scroll-px', 'scroll-py', 'scroll-pt', 'scroll-pr', 'scroll-pb', 'scroll-pl'],
  },
  {
    name: 'Tables',
    testStatic: /^(table-auto|table-fixed|caption-|border-collapse|border-separate|border-spacing-)/,
    functionals: ['border-spacing', 'border-spacing-x', 'border-spacing-y'],
  },
  {
    name: 'Typography',
    testStatic: /^(uppercase|lowercase|capitalize|normal-case|italic|not-italic|underline$|overline|line-through|no-underline|font-stretch-|decoration-|antialiased|subpixel-antialiased|normal-nums|ordinal|slashed-zero|lining-nums|oldstyle-nums|proportional-nums|tabular-nums|diagonal-fractions|stacked-fractions|leading-px|text-left|text-center|text-right|text-justify|text-start|text-end|text-wrap|text-nowrap|text-balance|text-pretty|truncate|text-ellipsis|text-clip|whitespace-|break-|hyphens-|wrap-|align-)/,
    functionals: ['font', 'font-features', 'font-stretch', 'text', 'leading', 'tracking', 'decoration', 'underline-offset', 'caret', 'placeholder', 'align'],
  },
  {
    name: 'Backgrounds',
    testStatic: /^(bg-|via-none)/,
    functionals: ['bg', 'bg-size', 'bg-position', 'bg-linear', 'bg-conic', 'bg-radial', 'from', 'via', 'to'],
  },
  {
    name: 'Borders & Outlines',
    testStatic: /^(border-solid|border-dashed|border-dotted|border-double|border-hidden|border-none|divide-|outline-|ring-inset|box-decoration-|bg-clip-|bg-origin-)/,
    functionals: ['border', 'border-x', 'border-y', 'border-t', 'border-r', 'border-b', 'border-l', 'border-s', 'border-e', 'border-bs', 'border-be', 'divide', 'divide-x', 'divide-y', 'rounded', 'rounded-t', 'rounded-r', 'rounded-b', 'rounded-l', 'rounded-s', 'rounded-e', 'rounded-tl', 'rounded-tr', 'rounded-br', 'rounded-bl', 'rounded-ss', 'rounded-se', 'rounded-ee', 'rounded-es', 'outline', 'outline-offset', 'ring', 'inset-ring', 'ring-offset'],
  },
  {
    name: 'Shadows & Effects',
    testStatic: /^(shadow-initial|inset-shadow-initial|text-shadow-initial|drop-shadow-none|mix-blend-|bg-blend-|fill-none|stroke-none|object-)/,
    functionals: ['shadow', 'inset-shadow', 'drop-shadow', 'text-shadow', 'opacity'],
  },
  {
    name: 'Filters',
    testStatic: /^$/,
    functionals: ['blur', 'brightness', 'contrast', 'grayscale', 'hue-rotate', 'invert', 'saturate', 'sepia', 'filter', 'backdrop-filter', 'backdrop-blur', 'backdrop-brightness', 'backdrop-contrast', 'backdrop-grayscale', 'backdrop-hue-rotate', 'backdrop-invert', 'backdrop-saturate', 'backdrop-sepia', 'backdrop-opacity'],
  },
  {
    name: 'Transforms',
    testStatic: /^-?(transform-|translate-|scale-|rotate-|skew-|backface-)/,
    functionals: ['translate', 'translate-x', 'translate-y', 'translate-z', 'scale', 'scale-x', 'scale-y', 'scale-z', 'rotate', 'rotate-x', 'rotate-y', 'rotate-z', 'skew', 'skew-x', 'skew-y', 'transform', 'perspective', 'perspective-origin', 'origin'],
  },
  {
    name: 'Transitions & Animation',
    testStatic: /^(transition-|duration-initial|will-change-)/,
    functionals: ['transition', 'duration', 'delay', 'ease', 'animate', 'will-change'],
  },
  {
    name: 'Interactivity',
    testStatic: /^(cursor-|touch-|pointer-events-|select-|resize$|resize-|snap-|scroll-auto|scroll-smooth|appearance-|scheme-|accent-auto)/,
    functionals: ['cursor', 'accent'],
  },
  {
    name: 'Masks',
    testStatic: /^(mask-)/,
    functionals: ['mask', 'mask-size', 'mask-position', 'mask-linear', 'mask-radial', 'mask-conic'],
  },
  {
    name: 'SVG',
    testStatic: /^(fill-none|stroke-none)/,
    functionals: ['fill', 'stroke'],
  },
  {
    name: 'Layout',
    testStatic: /^(box-border|box-content|list-inside|list-outside|break-before-|break-inside-|break-after-|print:|forced-color-)/,
    functionals: ['list', 'list-image'],
  },
  {
    name: 'Miscellaneous',
    testStatic: /.*/,
    functionals: ['content', 'contain', '@container'],
  },
]

function categorizeStaticUtility(name: string): string {
  const n = name.startsWith('-') ? name.slice(1) : name
  for (const rule of CATEGORY_RULES) {
    if (rule.testStatic.test(n) || rule.testStatic.test(name)) return rule.name
  }
  return 'Miscellaneous'
}

async function loadUtilityCategories(
  projectRoot: string,
  logger: consola.ConsolaInstance,
): Promise<TailwindUtilityCategory[]> {
  const twLibPath = join(projectRoot, 'node_modules/tailwindcss/dist/lib.js')
  if (!existsSync(twLibPath)) {
    logger.debug('Tailwind utilities: tailwindcss not found in project, skipping utility extraction')
    return []
  }

  try {
    const req = createRequire(import.meta.url)
    const { __unstable__loadDesignSystem } = req(twLibPath) as {
      __unstable__loadDesignSystem: (css: string, opts: unknown) => Promise<{
        utilities: {
          keys: (kind: 'static' | 'functional') => string[]
        }
        candidatesToCss: (classes: string[]) => (string | null)[]
      }>
    }

    const twBase = join(projectRoot, 'node_modules/tailwindcss')
    const ds = await __unstable__loadDesignSystem('@import "tailwindcss";', {
      base: twBase,
      loadStylesheet: async (id: string, base: string) => {
        // Bare 'tailwindcss' import → index.css
        if (id === 'tailwindcss') {
          const c = tryRead(join(twBase, 'index.css'))
          if (c !== null) return { content: c, base: twBase }
        }
        for (const p of [join(base, id), join(base, id + '.css'), join(twBase, id), join(twBase, id + '.css')]) {
          const c = tryRead(p)
          if (c !== null) return { content: c, base: dirname(p) }
        }
        return { content: '', base }
      },
    })

    const staticKeys = ds.utilities.keys('static')
    const cssResults = ds.candidatesToCss(staticKeys)

    // Build a lookup: category name → { statics, functionals }
    const catMap = new Map<string, { statics: TailwindStaticUtility[], functionals: Set<string> }>()
    const getOrCreate = (name: string) => {
      if (!catMap.has(name)) catMap.set(name, { statics: [], functionals: new Set() })
      return catMap.get(name)!
    }

    // Pre-populate categories in order so they appear in the right sequence
    for (const rule of CATEGORY_RULES) getOrCreate(rule.name)

    // Process static utilities
    for (let i = 0; i < staticKeys.length; i++) {
      const name = staticKeys[i]!
      const rawCss = cssResults[i]
      if (!rawCss) continue
      const match = /\{([^}]+)\}/.exec(rawCss)
      const css = match?.[1]?.trim().replace(/\s+/g, ' ') ?? ''
      getOrCreate(categorizeStaticUtility(name)).statics.push({ name, css })
    }

    // Process functional utilities — skip negatives (already covered by positive prefix)
    const funcKeys = ds.utilities.keys('functional')
    const assignedFunctionals = new Set<string>()
    for (const rule of CATEGORY_RULES) {
      const bucket = rule.functionals ?? []
      for (const prefix of bucket) {
        if (funcKeys.includes(prefix) && !assignedFunctionals.has(prefix)) {
          getOrCreate(rule.name).functionals.add(prefix)
          assignedFunctionals.add(prefix)
        }
      }
    }
    // Remaining unassigned functional prefixes → Miscellaneous
    for (const prefix of funcKeys) {
      if (prefix.startsWith('-') || assignedFunctionals.has(prefix)) continue
      getOrCreate('Miscellaneous').functionals.add(prefix)
    }

    const result: TailwindUtilityCategory[] = []
    for (const rule of CATEGORY_RULES) {
      const entry = catMap.get(rule.name)
      if (!entry) continue
      if (entry.statics.length === 0 && entry.functionals.size === 0) continue
      result.push({ name: rule.name, statics: entry.statics, functionals: [...entry.functionals] })
    }

    logger.debug(`Tailwind utilities: extracted ${staticKeys.length} static + ${funcKeys.filter(k => !k.startsWith('-')).length} functional prefixes across ${result.length} categories`)
    return result
  }
  catch (err) {
    logger.debug('Tailwind utilities: failed to load DesignSystem:', err instanceof Error ? err.message : String(err))
    return []
  }
}

// ---------------------------------------------------------------------------
// Theme builder
// ---------------------------------------------------------------------------

function buildTheme(
  defaultVars: Map<string, string>,
  customVars: Map<string, string>,
  utilityCategories: TailwindUtilityCategory[],
): DucktoryTailwindTheme {
  return {
    enabled: true,
    utilityCategories,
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

  // --- Read tailwindcss default theme (synchronous; fast CSS parsing) ---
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

  const projectRoot = process.cwd()

  addTemplate({
    filename: TEMPLATE_FILE,
    getContents: async () => {
      const utilityCategories = await loadUtilityCategories(projectRoot, logger)
      const theme = buildTheme(defaultVars, customVars, utilityCategories)
      return `export const tailwindEnabled = true;\nexport const tailwindTheme = ${JSON.stringify(theme)};\n`
    },
  })
}
