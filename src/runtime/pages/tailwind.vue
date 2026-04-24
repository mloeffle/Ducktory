<script lang="ts" setup>
import { useHead } from '#app'

useHead({ title: 'Ducktory - Tailwind CSS Preview' })
</script>

<template>
  <div class="ducktory:flex ducktory:flex-col ducktory:gap-6">
    <div class="ducktory:text-center">
      <h1 class="ducktory:text-secondary ducktory:text-xl ducktory:font-semibold ducktory:mt-6">
        Tailwind CSS Preview
      </h1>
      <p class="ducktory:text-secondary ducktory:text-sm ducktory:mt-1 ducktory:opacity-70">
        Rendered using the project's own Tailwind CSS configuration
      </p>
    </div>

    <DucktoryIntegrationTailwindColorPalette />
    <DucktoryIntegrationTailwindTypography />
    <DucktoryIntegrationTailwindBorders />
    <DucktoryIntegrationTailwindShadows />
    <DucktoryIntegrationTailwindSpacing />
    <DucktoryIntegrationTailwindFilter />
  </div>
</template>
