<script lang="ts" setup>
const sizes: [string, string][] = [
  ['text-xs', 'xs'],
  ['text-sm', 'sm'],
  ['text-base', 'base'],
  ['text-lg', 'lg'],
  ['text-xl', 'xl'],
  ['text-2xl', '2xl'],
  ['text-3xl', '3xl'],
  ['text-4xl', '4xl'],
]

const weights: [string, string][] = [
  ['font-thin', 'thin (100)'],
  ['font-extralight', 'extralight (200)'],
  ['font-light', 'light (300)'],
  ['font-normal', 'normal (400)'],
  ['font-medium', 'medium (500)'],
  ['font-semibold', 'semibold (600)'],
  ['font-bold', 'bold (700)'],
  ['font-extrabold', 'extrabold (800)'],
  ['font-black', 'black (900)'],
]
</script>

<template>
  <section class="ducktory:bg-white ducktory:rounded-2xl ducktory:p-6">
    <h2 class="ducktory:text-xl ducktory:text-secondary ducktory:text-center ducktory:mb-6">
      Typography
    </h2>

    <div class="ducktory:flex ducktory:flex-col ducktory:lg:flex-row ducktory:gap-8">
      <!-- Font Size -->
      <div class="ducktory:flex-1">
        <h3 class="ducktory:text-sm ducktory:text-secondary ducktory:font-semibold ducktory:mb-3 ducktory:uppercase ducktory:tracking-wide ducktory:opacity-60">
          Size Scale
        </h3>
        <div class="ducktory:flex ducktory:flex-col ducktory:gap-3">
          <div
            v-for="[cls, label] in sizes"
            :key="cls"
            class="ducktory:flex ducktory:items-baseline ducktory:gap-4"
          >
            <span class="ducktory:text-xs ducktory:text-secondary ducktory:w-12 ducktory:shrink-0 ducktory:opacity-60">
              {{ label }}
            </span>
            <span :class="cls">The quick brown fox</span>
          </div>
        </div>
      </div>

      <!-- Divider -->
      <div class="ducktory:hidden ducktory:lg:block ducktory:w-px ducktory:bg-gray ducktory:self-stretch" />

      <!-- Font Weight -->
      <div class="ducktory:flex-1">
        <h3 class="ducktory:text-sm ducktory:text-secondary ducktory:font-semibold ducktory:mb-3 ducktory:uppercase ducktory:tracking-wide ducktory:opacity-60">
          Weight
        </h3>
        <div class="ducktory:flex ducktory:flex-col ducktory:gap-3">
          <div
            v-for="[cls, label] in weights"
            :key="cls"
            class="ducktory:flex ducktory:items-center ducktory:gap-4"
          >
            <span class="ducktory:text-xs ducktory:text-secondary ducktory:w-32 ducktory:shrink-0 ducktory:opacity-60">
              {{ label }}
            </span>
            <span
              class="text-base"
              :class="cls"
            >The quick brown fox</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
