<script lang="ts" setup>
import { useHead } from '#app'

useHead({ title: 'Ducktory - Tailwind CSS Preview' })
</script>

<template>
  <div>
    <h1 class="ducktory:text-center ducktory:text-secondary ducktory:text-xl ducktory:font-semibold ducktory:mt-6">
      Tailwind CSS Preview
    </h1>
    <p class="ducktory:text-center ducktory:text-secondary ducktory:text-sm ducktory:mt-1 ducktory:opacity-70">
      Rendered using the project's own Tailwind CSS configuration
    </p>

    <DucktoryIntegrationTailwindColorPalette class="ducktory:mt-6" />
    <DucktoryIntegrationTailwindTypography class="ducktory:mt-6" />
  </div>
</template>
