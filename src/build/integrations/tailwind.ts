import type { DucktoryIntegration } from '../../types/DucktoryIntegration'
import { existsSync } from 'node:fs'                                                                                                                                                                                                           
import { join } from 'node:path' 

export const tailwindIntegration = {
  info: {
    name: 'Tailwind CSS',
    routeName: 'ducktory-tailwind',
    icon: 'simple-icons:tailwindcss',
  },

  isEnabled() {
    return existsSync(join(process.cwd(), 'node_modules/tailwindcss'))
  },
} satisfies DucktoryIntegration
