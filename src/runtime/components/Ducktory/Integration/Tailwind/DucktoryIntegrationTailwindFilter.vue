<script lang="ts" setup>
import { tailwindEnabled, tailwindTheme } from '#build/ducktory-tailwind-config.mjs'

const theme = tailwindTheme

// Build a visual spacing scale: show multiples of the base unit
const spacingScale = [1, 2, 4, 7, 8, 12, 16, 20, 24, 32, 40, 48, 64]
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
      Filter
    </h2>

    <div class="ducktory:grid ducktory:grid-cols-1 ducktory:lg:grid-cols-2 ducktory:gap-8">
      <!-- Blur -->
      <div v-if="theme.blur.length > 0">
        <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-3">
          Blur
        </h3>
        <div class="ducktory:flex ducktory:flex-col ducktory:gap-16 ducktory:flex-wrap">
          <div
            v-for="b in theme.blur"
            :key="b.variable"
            class="ducktory:flex ducktory:items-center ducktory:gap-4"
          >
            <div
              class="ducktory:w-20 ducktory:h-12 ducktory:rounded ducktory:bg-gradient-to-r ducktory:from-primary ducktory:to-secondary ducktory:shrink-0"
              :style="{ filter: `blur(${b.value})` }"
            />
            <div>
              <p class="ducktory:text-xs ducktory:text-secondary ducktory:font-mono">
                {{ b.name }}
              </p>
              <p class="ducktory:text-[10px] ducktory:text-secondary ducktory:opacity-50">
                {{ b.value }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
