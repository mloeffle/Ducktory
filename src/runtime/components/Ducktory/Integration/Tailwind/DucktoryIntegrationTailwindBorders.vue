<script lang="ts" setup>
import { tailwindEnabled, tailwindTheme } from '#build/ducktory-tailwind-config.mjs'

const theme = tailwindTheme
</script>

<template>
  <section
    v-if="!tailwindEnabled || !theme"
    class="ducktory:bg-white ducktory:rounded-2xl ducktory:p-6 ducktory:text-center ducktory:text-secondary ducktory:opacity-60"
  >
    Tailwind CSS is not installed in this project.
  </section>

  <section
    v-else
    class="ducktory:bg-white ducktory:rounded-2xl ducktory:p-6"
  >
    <h2 class="ducktory:text-xl ducktory:text-secondary ducktory:text-center ducktory:mb-6">
      Borders &amp; Radius
    </h2>

    <!-- Border Radius -->
    <div class="ducktory:mb-8">
      <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-4">
        Border Radius
      </h3>
      <div class="ducktory:grid ducktory:grid-cols-2 ducktory:md:grid-cols-4 ducktory:gap-4">
        <div
          v-for="r in theme.radius"
          :key="r.variable"
          class="ducktory:flex ducktory:flex-col ducktory:items-center ducktory:gap-2"
        >
          <div
            class="ducktory:w-20 ducktory:h-12 ducktory:bg-secondary ducktory:opacity-20"
            :style="{ borderRadius: r.value }"
          />
          <div class="ducktory:text-center">
            <p class="ducktory:text-xs ducktory:text-secondary ducktory:font-mono">
              {{ r.name }}
            </p>
            <p class="ducktory:text-[10px] ducktory:text-secondary ducktory:opacity-50">
              {{ r.value }}
            </p>
          </div>
        </div>
        <!-- Full circle as reference -->
        <div class="ducktory:flex ducktory:flex-col ducktory:items-center ducktory:gap-2">
          <div
            class="ducktory:w-20 ducktory:h-12 ducktory:bg-secondary ducktory:opacity-20 ducktory:rounded-full"
          />
          <div class="ducktory:text-center">
            <p class="ducktory:text-xs ducktory:text-secondary ducktory:font-mono">
              full
            </p>
            <p class="ducktory:text-[10px] ducktory:text-secondary ducktory:opacity-50">
              9999px
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
