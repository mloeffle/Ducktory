<script lang="ts" setup>
import { ref, computed } from 'vue'
import { tailwindEnabled, tailwindTheme } from '#build/ducktory-tailwind-config.mjs'

const theme = tailwindTheme
const search = ref('')
const activeCategory = ref<string | null>(null)

const categories = computed(() => theme?.utilityCategories ?? [])

const filteredCategories = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) {
    return activeCategory.value
      ? categories.value.filter(c => c.name === activeCategory.value)
      : categories.value
  }
  return categories.value
    .map(cat => ({
      ...cat,
      statics: cat.statics.filter(u => u.name.includes(q) || u.css.toLowerCase().includes(q)),
      functionals: cat.functionals.filter(f => f.includes(q)),
    }))
    .filter(cat => cat.statics.length > 0 || cat.functionals.length > 0)
})

const totalStatics = computed(() => categories.value.reduce((s, c) => s + c.statics.length, 0))
const totalFunctionals = computed(() => categories.value.reduce((s, c) => s + c.functionals.length, 0))

function toggleCategory(name: string) {
  activeCategory.value = activeCategory.value === name ? null : name
}

const copied = ref<string | null>(null)
function copy(text: string) {
  navigator.clipboard?.writeText(text)
  copied.value = text
  setTimeout(() => {
    copied.value = null
  }, 1200)
}
</script>

<template>
  <section
    v-if="!tailwindEnabled || !theme"
    class="ducktory:bg-white ducktory:rounded-2xl ducktory:p-6 ducktory:text-center ducktory:text-secondary ducktory:opacity-60"
  >
    Tailwind CSS is not installed in this project.
  </section>

  <section
    v-else-if="categories.length === 0"
    class="ducktory:bg-white ducktory:rounded-2xl ducktory:p-6 ducktory:text-center ducktory:text-secondary ducktory:opacity-60"
  >
    No utility classes found.
  </section>

  <section
    v-else
    class="ducktory:bg-white ducktory:rounded-2xl ducktory:p-6"
  >
    <h2 class="ducktory:text-xl ducktory:text-secondary ducktory:text-center ducktory:mb-2">
      Utility Classes
    </h2>
    <p class="ducktory:text-xs ducktory:text-secondary ducktory:opacity-50 ducktory:text-center ducktory:mb-6">
      {{ totalStatics }} static &middot; {{ totalFunctionals }} functional prefixes
    </p>

    <!-- Search + category filter -->
    <div class="ducktory:flex ducktory:flex-col ducktory:gap-3 ducktory:mb-6">
      <input
        v-model="search"
        type="search"
        placeholder="Search utilities…"
        class="ducktory:w-full ducktory:rounded-lg ducktory:border ducktory:border-gray/30 ducktory:px-3 ducktory:py-2 ducktory:text-sm ducktory:text-secondary ducktory:bg-gray/5 ducktory:outline-none ducktory:focus:border-primary"
      >
      <div class="ducktory:flex ducktory:flex-wrap ducktory:gap-1.5">
        <button
          :class="[
            'ducktory:text-xs ducktory:px-2.5 ducktory:py-1 ducktory:rounded-full ducktory:transition-colors',
            activeCategory === null
              ? 'ducktory:bg-primary ducktory:text-white'
              : 'ducktory:bg-gray/10 ducktory:text-secondary ducktory:hover:bg-gray/20',
          ]"
          @click="activeCategory = null"
        >
          All
        </button>
        <button
          v-for="cat in categories"
          :key="cat.name"
          :class="[
            'ducktory:text-xs ducktory:px-2.5 ducktory:py-1 ducktory:rounded-full ducktory:transition-colors',
            activeCategory === cat.name
              ? 'ducktory:bg-primary ducktory:text-white'
              : 'ducktory:bg-gray/10 ducktory:text-secondary ducktory:hover:bg-gray/20',
          ]"
          @click="toggleCategory(cat.name)"
        >
          {{ cat.name }}
          <span class="ducktory:opacity-60">{{ cat.statics.length + cat.functionals.length }}</span>
        </button>
      </div>
    </div>

    <!-- Category blocks -->
    <div class="ducktory:flex ducktory:flex-col ducktory:gap-6">
      <div
        v-for="cat in filteredCategories"
        :key="cat.name"
      >
        <h3 class="ducktory:text-xs ducktory:font-semibold ducktory:uppercase ducktory:tracking-wide ducktory:text-secondary ducktory:opacity-60 ducktory:mb-3">
          {{ cat.name }}
        </h3>

        <!-- Functional prefixes -->
        <div
          v-if="cat.functionals.length > 0"
          class="ducktory:flex ducktory:flex-wrap ducktory:gap-1.5 ducktory:mb-3"
        >
          <span
            v-for="prefix in cat.functionals"
            :key="prefix"
            class="ducktory:inline-flex ducktory:items-center ducktory:gap-1 ducktory:text-xs ducktory:font-mono ducktory:bg-primary/10 ducktory:text-primary ducktory:px-2 ducktory:py-0.5 ducktory:rounded ducktory:cursor-pointer ducktory:hover:bg-primary/20 ducktory:transition-colors"
            :title="`Functional: ${prefix}-{value}`"
            @click="copy(prefix + '-')"
          >
            {{ prefix }}-<span class="ducktory:opacity-60">{value}</span>
            <span
              v-if="copied === prefix + '-'"
              class="ducktory:text-[9px] ducktory:opacity-70"
            >✓</span>
          </span>
        </div>

        <!-- Static utilities grid -->
        <div
          v-if="cat.statics.length > 0"
          class="ducktory:grid ducktory:grid-cols-1 ducktory:md:grid-cols-2 ducktory:gap-1"
        >
          <button
            v-for="u in cat.statics"
            :key="u.name"
            class="ducktory:group ducktory:flex ducktory:items-baseline ducktory:gap-2 ducktory:px-2 ducktory:py-1 ducktory:rounded ducktory:text-left ducktory:hover:bg-gray/10 ducktory:transition-colors ducktory:w-full"
            :title="u.css"
            @click="copy(u.name)"
          >
            <code class="ducktory:text-xs ducktory:font-mono ducktory:text-primary ducktory:shrink-0">{{ u.name }}</code>
            <span class="ducktory:text-[11px] ducktory:text-secondary ducktory:opacity-40 ducktory:truncate ducktory:font-mono">{{ u.css }}</span>
            <span
              v-if="copied === u.name"
              class="ducktory:text-[9px] ducktory:text-secondary ducktory:opacity-60 ducktory:ml-auto ducktory:shrink-0"
            >copied</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
