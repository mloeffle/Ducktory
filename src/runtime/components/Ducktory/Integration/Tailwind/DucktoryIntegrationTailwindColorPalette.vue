<script lang="ts" setup>
import { tailwindEnabled, tailwindTheme } from '#build/ducktory-tailwind-config.mjs'

const customColors = tailwindTheme?.colors.filter(c => c.origin !== 'default') ?? []
const defaultColors = tailwindTheme?.colors.filter(c => c.origin === 'default') ?? []
</script>

<template>
  <section
    v-if="!tailwindEnabled || !tailwindTheme"
    class="ducktory:bg-white ducktory:rounded-2xl ducktory:p-6 ducktory:text-center ducktory:text-secondary ducktory:opacity-60"
  >
    Tailwind CSS is not installed in this project.
  </section>

  <section
    v-else
    class="ducktory:bg-white ducktory:rounded-2xl ducktory:p-6"
  >
    <h2 class="ducktory:text-xl ducktory:text-secondary ducktory:text-center ducktory:mb-6 ducktory:brightness-50">
      Color Palette
    </h2>

    <!-- Custom / overridden colors -->
    <template v-if="customColors.length > 0">
      <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-3">
        Project Colors
      </h3>
      <div class="ducktory:flex ducktory:flex-col ducktory:gap-2 ducktory:mb-6">
        <div
          v-for="color in customColors"
          :key="'custom_' + color.name"
          class="ducktory:flex ducktory:items-center ducktory:gap-2"
        >
          <div class="ducktory:flex ducktory:items-center ducktory:gap-1 ducktory:w-24 ducktory:shrink-0">
            <span class="ducktory:text-xs ducktory:text-secondary ducktory:capitalize">{{ color.name }}</span>
            <span
              v-if="color.origin === 'overridden'"
              class="ducktory:text-[10px] ducktory:bg-amber-100 ducktory:text-amber-800 ducktory:px-1 ducktory:rounded"
            >mod</span>
            <span
              v-else
              class="ducktory:text-[10px] ducktory:bg-emerald-100 ducktory:text-emerald-800 ducktory:px-1 ducktory:rounded"
            >new</span>
          </div>

          <!-- Single-value color (black, white, etc.) -->
          <div
            v-if="color.isSingle"
            class="ducktory:flex-1 ducktory:h-8 ducktory:rounded ducktory:border ducktory:border-gray/30"
            :style="{ backgroundColor: color.singleValue }"
            :title="color.singleValue"
          />

          <!-- Shaded color scale -->
          <div
            v-else
            class="ducktory:flex ducktory:flex-1 ducktory:gap-1"
          >
            <div
              v-for="s in color.shades"
              :key="s.shade"
              class="ducktory:flex-1 ducktory:h-8 ducktory:rounded ducktory:min-w-0"
              :style="{ backgroundColor: s.value }"
              :title="`${color.name}-${s.shade}: ${s.value}`"
            />
          </div>
        </div>
      </div>
      <div class="ducktory:border-t ducktory:border-gray/30 ducktory:mb-6" />
    </template>

    <!-- Default Tailwind colors -->
    <template v-if="defaultColors.length > 0">
      <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-3">
        Tailwind Defaults
      </h3>
      <div class="ducktory:flex ducktory:flex-col ducktory:gap-2">
        <div
          v-for="color in defaultColors"
          :key="'default_' + color.name"
          class="ducktory:flex ducktory:items-center ducktory:gap-2"
        >
          <span class="ducktory:text-xs ducktory:text-secondary ducktory:w-24 ducktory:shrink-0 ducktory:capitalize">
            {{ color.name }}
          </span>

          <!-- Single-value color (black, white) -->
          <div
            v-if="color.isSingle"
            class="ducktory:flex-1 ducktory:h-8 ducktory:rounded ducktory:border ducktory:border-gray/30"
            :style="{ backgroundColor: color.singleValue }"
            :title="color.singleValue"
          />

          <!-- Shaded color scale -->
          <div
            v-else
            class="ducktory:flex ducktory:flex-1 ducktory:gap-1"
          >
            <div
              v-for="s in color.shades"
              :key="s.shade"
              class="ducktory:flex-1 ducktory:h-8 ducktory:rounded ducktory:min-w-0"
              :style="{ backgroundColor: s.value }"
              :title="`${color.name}-${s.shade}: ${s.value}`"
            />
          </div>
        </div>
      </div>
    </template>
  </section>
</template>
