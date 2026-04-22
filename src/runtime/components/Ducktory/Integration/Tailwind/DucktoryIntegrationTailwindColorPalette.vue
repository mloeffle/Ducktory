<script lang="ts" setup>
const colorNames = [
  'lavender',
  'slate', 'gray', 'zinc', 'neutral', 'stone',
  'red', 'orange', 'amber', 'yellow', 'lime',
  'green', 'emerald', 'teal', 'cyan', 'sky',
  'blue', 'indigo', 'violet', 'purple', 'fuchsia',
  'pink', 'rose',
]

const shades = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
</script>

<template>
  <section class="ducktory:bg-white ducktory:rounded-2xl ducktory:p-6">
    <h2 class="ducktory:text-xl ducktory:text-secondary ducktory:text-center ducktory:mb-6">
      Color Palette
    </h2>

    <div class="ducktory:flex ducktory:flex-col ducktory:gap-2">
      <div
        v-for="color in colorNames"
        :key="color"
        class="ducktory:flex ducktory:items-center ducktory:gap-2"
      >
        <span class="ducktory:text-xs ducktory:text-secondary ducktory:w-16 ducktory:shrink-0 ducktory:capitalize">
          {{ color }}
        </span>
        <div class="ducktory:flex ducktory:flex-1 ducktory:gap-1">
          <div
            v-for="shade in shades"
            :key="shade"
            :class="`ducktory:bg-${color}-${shade}`"
            class="ducktory:flex-1 ducktory:h-8 ducktory:rounded ducktory:min-w-0"
            :title="`${color}-${shade}`"
          />
        </div>
      </div>
    </div>
  </section>
</template>
