import { addTemplate } from '@nuxt/kit'
import type { Nuxt } from '@nuxt/schema'
import type { DucktoryIntegrationInfo } from '../types/DucktoryIntegration'
import type * as consola from 'consola'
import { i18nIntegration } from './integrations/i18n'
import { tailwindIntegration } from './integrations/tailwind'
import { loadTailwindConfig } from './tailwind/config-loader'

const integrations = new Map<string, DucktoryIntegrationInfo>()
const TEMPLATE_FILE = 'ducktory-integrations.mjs'

const allIntegrations = [
  tailwindIntegration,
  i18nIntegration,
]

export function loadIntegrations(logger: consola.ConsolaInstance, nuxt: Nuxt) {
  logger.debug('Checking integrations')
  for (const integration of allIntegrations) {
    const enabled = integration.isEnabled(nuxt.options.rootDir)

    logger.debug(`Integration "${integration.info.name}": ${enabled ? '✅' : '❌'}`)
    integrations.set(integration.info.name, {
      ...integration.info,
      enabled,
    })
  }

  addTemplate({
    filename: TEMPLATE_FILE,
    getContents: () => buildIntegrationJson(),
  })

  // Load tailwind theme config (always called; emits a safe no-op template when disabled)
  const tailwindEnabled = integrations.get(tailwindIntegration.info.name)?.enabled ?? false
  loadTailwindConfig(nuxt, logger, tailwindEnabled)
}

async function buildIntegrationJson(): Promise<string> {
  const json = JSON.stringify(Object.fromEntries(integrations), null, 2)
  return `export const integrations = ${json};`
}
