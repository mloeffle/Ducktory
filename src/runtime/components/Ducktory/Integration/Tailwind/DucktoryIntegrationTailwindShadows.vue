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
      Shadows
    </h2>

    <div class="ducktory:grid ducktory:grid-cols-3">
      <!-- Shadows -->
      <div
        v-if="theme.shadows.length > 0"
        class="ducktory:mb-8 ducktory:col-span-1"
      >
        <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-4">
          Box Shadows
        </h3>
        <div class="ducktory:flex ducktory:flex-col ducktory:gap-3">
          <div
            v-for="s in theme.shadows"
            :key="s.variable"
            class="ducktory:flex ducktory:items-center ducktory:gap-4"
          >
            <div
              class="ducktory:w-20 ducktory:h-12 ducktory:bg-white ducktory:rounded ducktory:shrink-0"
              :style="{ boxShadow: s.value }"
            />
            <div class="ducktory:flex-1 ducktory:min-w-0">
              <p class="ducktory:text-xs ducktory:text-secondary ducktory:font-mono">
                {{ s.variable }}
              </p>
              <p class="ducktory:text-[10px] ducktory:text-secondary ducktory:opacity-50 ducktory:truncate">
                {{ s.value }}
              </p>
            </div>
          </div>
        </div>
      </div>
  
      <!-- Inset Shadows -->
      <div
        v-if="theme.insetShadows.length > 0"
        class="ducktory:mb-8 ducktory:col-span-1"
      >
        <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-4">
          Inset Shadows
        </h3>
        <div class="ducktory:flex ducktory:flex-col ducktory:gap-3">
          <div
            v-for="s in theme.insetShadows"
            :key="s.variable"
            class="ducktory:flex ducktory:items-center ducktory:gap-4"
          >
            <div
              class="ducktory:w-20 ducktory:h-12 ducktory:bg-white ducktory:rounded ducktory:shrink-0"
              :style="{ boxShadow: s.value }"
            />
            <div class="ducktory:flex-1 ducktory:min-w-0">
              <p class="ducktory:text-xs ducktory:text-secondary ducktory:font-mono">
                {{ s.variable }}
              </p>
              <p class="ducktory:text-[10px] ducktory:text-secondary ducktory:opacity-50 ducktory:truncate">
                {{ s.value }}
              </p>
            </div>
          </div>
        </div>
      </div>
  
      <!-- Drop Shadows -->
      <div 
        v-if="theme.dropShadows.length > 0" 
        class="ducktory:col-span-1"
      >
        <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-4">
          Drop Shadows
        </h3>
        <div class="ducktory:flex ducktory:flex-col ducktory:gap-3">
          <div
            v-for="s in theme.dropShadows"
            :key="s.variable"
            class="ducktory:flex ducktory:items-center ducktory:gap-4"
          >
            <div
              class="ducktory:w-20 ducktory:h-12 ducktory:bg-white ducktory:rounded ducktory:shrink-0"
              :style="{ filter: `drop-shadow(${s.value})` }"
            />
            <div class="ducktory:flex-1 ducktory:min-w-0">
              <p class="ducktory:text-xs ducktory:text-secondary ducktory:font-mono">
                {{ s.variable }}
              </p>
              <p class="ducktory:text-[10px] ducktory:text-secondary ducktory:opacity-50 ducktory:truncate">
                {{ s.value }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
