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
      Typography
    </h2>

    <div class="ducktory:grid ducktory:grid-cols-1 ducktory:lg:grid-cols-2 ducktory:gap-8">
      <!-- Font Families -->
      <div>
        <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-3">
          Font Families
        </h3>
        <div class="ducktory:flex ducktory:flex-col ducktory:gap-4">
          <div
            v-for="font in theme.fonts"
            :key="font.variable"
            class="ducktory:border-b ducktory:border-gray/20 ducktory:pb-3 last:ducktory:border-0 last:ducktory:pb-0"
          >
            <div class="ducktory:flex ducktory:items-center ducktory:gap-2 ducktory:mb-1">
              <span class="ducktory:text-xs ducktory:text-secondary ducktory:font-mono ducktory:opacity-70">{{ font.variable }}</span>
              <span
                v-if="font.origin !== 'default'"
                class="ducktory:text-[10px] ducktory:bg-emerald-100 ducktory:text-emerald-800 ducktory:px-1 ducktory:rounded"
              >custom</span>
            </div>
            <p
              class="ducktory:text-base ducktory:text-secondary ducktory:truncate"
              :style="{ fontFamily: font.value }"
            >
              The quick brown fox
            </p>
            <p class="ducktory:text-[10px] ducktory:text-secondary ducktory:opacity-40 ducktory:truncate ducktory:mt-0.5">
              {{ font.value }}
            </p>
          </div>
        </div>
      </div>

      <!-- Font Sizes -->
      <div>
        <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-3">
          Font Sizes
        </h3>
        <div class="ducktory:flex ducktory:flex-col ducktory:gap-2">
          <div
            v-for="size in theme.fontSizes"
            :key="size.variable"
            class="ducktory:flex ducktory:items-baseline ducktory:gap-3"
          >
            <span class="ducktory:text-xs ducktory:text-secondary ducktory:w-12 ducktory:shrink-0 ducktory:opacity-60 ducktory:font-mono">
              {{ size.name }}
            </span>
            <span
              class="ducktory:text-secondary ducktory:leading-tight ducktory:truncate"
              :style="{ fontSize: size.value }"
            >The quick brown fox</span>
            <span class="ducktory:text-[10px] ducktory:text-secondary ducktory:opacity-40 ducktory:ml-auto ducktory:shrink-0">
              {{ size.value }}
            </span>
          </div>
        </div>
      </div>

      <!-- Font Weights -->
      <div>
        <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-3">
          Font Weights
        </h3>
        <div class="ducktory:flex ducktory:flex-col ducktory:gap-2">
          <div
            v-for="weight in theme.fontWeights"
            :key="weight.variable"
            class="ducktory:flex ducktory:items-center ducktory:gap-3"
          >
            <span class="ducktory:text-xs ducktory:text-secondary ducktory:w-24 ducktory:shrink-0 ducktory:opacity-60 ducktory:font-mono">
              {{ weight.name }}
            </span>
            <span
              class="ducktory:text-base ducktory:text-secondary"
              :style="{ fontWeight: weight.value }"
            >The quick brown fox</span>
            <span class="ducktory:text-[10px] ducktory:text-secondary ducktory:opacity-40 ducktory:ml-auto ducktory:shrink-0">
              {{ weight.value }}
            </span>
          </div>
        </div>
      </div>

      <!-- Tracking & Leading -->
      <div class="ducktory:flex ducktory:flex-col ducktory:gap-6">
        <!-- Letter Spacing -->
        <div>
          <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-3">
            Letter Spacing
          </h3>
          <div class="ducktory:flex ducktory:flex-col ducktory:gap-2">
            <div
              v-for="t in theme.tracking"
              :key="t.variable"
              class="ducktory:flex ducktory:items-center ducktory:gap-3"
            >
              <span class="ducktory:text-xs ducktory:text-secondary ducktory:w-20 ducktory:shrink-0 ducktory:opacity-60 ducktory:font-mono">
                {{ t.name }}
              </span>
              <span
                class="ducktory:text-sm ducktory:text-secondary ducktory:truncate"
                :style="{ letterSpacing: t.value }"
              >The quick brown fox</span>
              <span class="ducktory:text-[10px] ducktory:text-secondary ducktory:opacity-40 ducktory:ml-auto ducktory:shrink-0">
                {{ t.value }}
              </span>
            </div>
          </div>
        </div>

        <!-- Line Height -->
        <div>
          <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-3">
            Line Height
          </h3>
          <div class="ducktory:flex ducktory:flex-col ducktory:gap-2">
            <div
              v-for="l in theme.leading"
              :key="l.variable"
              class="ducktory:flex ducktory:items-start ducktory:gap-3"
            >
              <span class="ducktory:text-xs ducktory:text-secondary ducktory:w-20 ducktory:shrink-0 ducktory:opacity-60 ducktory:font-mono ducktory:pt-0.5">
                {{ l.name }}
              </span>
              <span
                class="ducktory:text-sm ducktory:text-secondary ducktory:flex-1 ducktory:min-w-0"
                :style="{ lineHeight: l.value }"
              >The quick brown fox jumps over the lazy dog and keeps going.</span>
              <span class="ducktory:text-[10px] ducktory:text-secondary ducktory:opacity-40 ducktory:shrink-0">
                {{ l.value }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
