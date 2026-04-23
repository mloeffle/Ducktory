<script lang="ts" setup>
import { tailwindEnabled, tailwindTheme } from '#build/ducktory-tailwind-config.mjs'

const theme = tailwindTheme

// Build a visual spacing scale: show multiples of the base unit
const spacingScale = [1, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64]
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
      Spacing &amp; Layout
    </h2>

    <div class="ducktory:grid ducktory:grid-cols-1 ducktory:lg:grid-cols-2 ducktory:gap-8">
      <!-- Spacing scale -->
      <div v-if="theme.spacing">
        <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-3">
          Spacing Scale
        </h3>
        <p class="ducktory:text-xs ducktory:text-secondary ducktory:opacity-60 ducktory:mb-4">
          Base unit: <code class="ducktory:font-mono ducktory:bg-gray/20 ducktory:px-1 ducktory:rounded">--spacing = {{ theme.spacing.value }}</code>
          <span
            v-if="theme.spacing.origin !== 'default'"
            class="ducktory:ml-1 ducktory:text-[10px] ducktory:bg-amber-100 ducktory:text-amber-800 ducktory:px-1 ducktory:rounded"
          >custom</span>
        </p>
        <div class="ducktory:flex ducktory:flex-col ducktory:gap-2">
          <div
            v-for="n in spacingScale"
            :key="n"
            class="ducktory:flex ducktory:items-center ducktory:gap-3"
          >
            <span class="ducktory:text-xs ducktory:text-secondary ducktory:w-8 ducktory:shrink-0 ducktory:opacity-60 ducktory:font-mono ducktory:text-right">
              {{ n }}
            </span>
            <div
              class="ducktory:bg-primary ducktory:h-3 ducktory:rounded-sm ducktory:shrink-0"
              :style="{ width: `calc(${theme.spacing!.value} * ${n})` }"
            />
            <span class="ducktory:text-[10px] ducktory:text-secondary ducktory:opacity-40 ducktory:font-mono ducktory:ml-auto ducktory:shrink-0">
              {{ n }}&times;{{ theme.spacing.value }}
            </span>
          </div>
        </div>
      </div>

      <!-- Breakpoints -->
      <div v-if="theme.breakpoints.length > 0">
        <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-3">
          Breakpoints
        </h3>
        <div class="ducktory:flex ducktory:flex-col ducktory:gap-2">
          <div
            v-for="bp in theme.breakpoints"
            :key="bp.variable"
            class="ducktory:flex ducktory:items-center ducktory:gap-3"
          >
            <span class="ducktory:text-xs ducktory:text-secondary ducktory:w-12 ducktory:shrink-0 ducktory:font-mono">
              {{ bp.name }}
            </span>
            <div class="ducktory:flex-1 ducktory:h-5 ducktory:bg-gray/20 ducktory:rounded ducktory:relative ducktory:overflow-hidden">
              <div
                class="ducktory:absolute ducktory:inset-y-0 ducktory:left-0 ducktory:bg-secondary/20 ducktory:rounded"
                :style="{ width: `min(${bp.value}, 100%)` }"
              />
            </div>
            <div class="ducktory:flex ducktory:items-center ducktory:gap-1 ducktory:shrink-0">
              <span
                v-if="bp.origin !== 'default'"
                class="ducktory:text-[10px] ducktory:bg-emerald-100 ducktory:text-emerald-800 ducktory:px-1 ducktory:rounded"
              >custom</span>
              <code class="ducktory:text-xs ducktory:text-secondary ducktory:font-mono ducktory:opacity-70">{{ bp.value }}</code>
            </div>
          </div>
        </div>
      </div>

      <!-- Containers -->
      <div v-if="theme.containers.length > 0">
        <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-3">
          Container Sizes
        </h3>
        <div class="ducktory:flex ducktory:flex-col ducktory:gap-2">
          <div
            v-for="c in theme.containers"
            :key="c.variable"
            class="ducktory:flex ducktory:items-center ducktory:gap-3"
          >
            <span class="ducktory:text-xs ducktory:text-secondary ducktory:w-12 ducktory:shrink-0 ducktory:font-mono">
              {{ c.name }}
            </span>
            <div class="ducktory:flex-1 ducktory:h-4 ducktory:bg-gray/20 ducktory:rounded ducktory:relative ducktory:overflow-hidden">
              <div
                class="ducktory:absolute ducktory:inset-y-0 ducktory:left-0 ducktory:bg-primary/40 ducktory:rounded"
                :style="{ width: `min(${c.value}, 100%)` }"
              />
            </div>
            <code class="ducktory:text-xs ducktory:text-secondary ducktory:font-mono ducktory:opacity-70 ducktory:shrink-0">
              {{ c.value }}
            </code>
          </div>
        </div>
      </div>

      <!-- Blur -->
      <div v-if="theme.blur.length > 0">
        <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-3">
          Blur
        </h3>
        <div class="ducktory:flex ducktory:flex-col ducktory:gap-3">
          <div
            v-for="b in theme.blur"
            :key="b.variable"
            class="ducktory:flex ducktory:items-center ducktory:gap-4"
          >
            <div
              class="ducktory:w-12 ducktory:h-8 ducktory:rounded ducktory:bg-gradient-to-r ducktory:from-primary ducktory:to-secondary ducktory:shrink-0"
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
