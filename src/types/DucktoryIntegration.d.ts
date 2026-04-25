export type DucktoryIntegrationInfo = {
  name: string
  enabled: boolean
  routeName?: string
  icon?: string
}

export type DucktoryIntegration = {
  info: Omit<DucktoryIntegrationInfo, 'enabled'>

  isEnabled: (rootDir: string) => boolean
}
