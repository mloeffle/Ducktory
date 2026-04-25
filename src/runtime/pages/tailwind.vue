<script lang="ts" setup>
import { useHead } from '#app'
import { tailwindEnabled } from '#build/ducktory-tailwind-config.mjs'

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

    <section v-if="!tailwindEnabled">
      <section
        class="ducktory:bg-white ducktory:rounded-2xl ducktory:p-6 ducktory:text-center ducktory:text-secondary ducktory:opacity-60"
      >
        Tailwind CSS is not installed in this project.
      </section>
    </section>
    <template v-else>
      <section
        class="ducktory:bg-white ducktory:rounded-2xl ducktory:p-6 ducktory:text-center ducktory:text-secondary ducktory:opacity-60"
      >
        Note that the tailwind integration is still a WIP and not all custom added styles are loaded properly.
        <br>
        Currently known issues:
        <ul>
          <li>custom classes like `blur-2xs` are not sorted properly</li>
          <li>custom spacing values are not shown as `new`</li>
          <li>custom font is not shown as `new`</li>
          <li>overridden/extended utility classes are not shown at all</li>
          <li>utilities are currently just listed and not previewed</li>
        </ul>
      </section>

      <DucktoryIntegrationTailwindColorPalette />
      <DucktoryIntegrationTailwindTypography />
      <DucktoryIntegrationTailwindBorders />
      <DucktoryIntegrationTailwindShadows />
      <DucktoryIntegrationTailwindSpacing />
      <DucktoryIntegrationTailwindFilter />
      <DucktoryIntegrationTailwindUtilities />
    </template>
  </div>
</template>
