<script lang="ts" setup>
import { useDucktory } from '#imports'

defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const { stories, getName, getPath, integrations } = useDucktory()

function handleNavigate() {
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="ducktory-menu">
      <div
        v-if="open"
        class="ducktory:fixed ducktory:inset-0 ducktory:z-50 ducktory:flex"
      >
        <!-- Backdrop -->
        <div
          class="ducktory:absolute ducktory:inset-0 ducktory:bg-black/50"
          @click="$emit('close')"
        />

        <!-- Menu Panel -->
        <aside class="ducktory:relative ducktory:w-72 ducktory:max-w-[80vw] ducktory:bg-secondary ducktory:flex ducktory:flex-col ducktory:h-full">
          <!-- Header with close button -->
          <header class="ducktory:py-4 ducktory:px-4 ducktory:border-b ducktory:border-b-primary ducktory:flex ducktory:items-center ducktory:justify-between">
            <div class="ducktory:-space-y-2">
              <NuxtLink
                :to="getPath('ducktory')"
                class="ducktory:text-xl ducktory:font-bold ducktory:text-primary"
                @click="handleNavigate"
              >
                Ducktory
              </NuxtLink>
              <span class="ducktory:text-xs ducktory:font-light ducktory:text-gray ducktory:block">Menu</span>
            </div>
            <button
              type="button"
              class="ducktory:text-primary ducktory:p-2"
              aria-label="Close menu"
              @click="$emit('close')"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="ducktory:w-6 ducktory:h-6"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M6 18 18 6M6 6l12 12"
                />
              </svg>
            </button>
          </header>

          <!-- Story Navigation -->
          <section class="ducktory:mt-2 ducktory:flex-1 ducktory:overflow-y-auto">
            <NuxtLink
              v-for="story in stories"
              :key="'mobile_story_nav_' + story.componentName"
              :to="getPath('ducktory-story', { story: story.originalComponentName })"
              active-class="ducktory:text-primary"
              class="ducktory:px-4 ducktory:py-3 ducktory:flex ducktory:items-center ducktory:gap-2 ducktory:text-gray ducktory:hover:text-primary"
              @click="handleNavigate"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="ducktory:w-6 ducktory:h-6 ducktory:shrink-0"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                />
              </svg>
              {{ getName(story) }}
            </NuxtLink>
          </section>

          <!-- Integration Nav Items -->
          <template
            v-for="integration in integrations"
            :key="'mobile_int_' + integration.name"
          >
            <NuxtLink
              v-if="integration.enabled && integration.routeName"
              :to="getPath(integration.routeName)"
              active-class="ducktory:text-primary"
              class="ducktory:px-4 ducktory:py-3 ducktory:flex ducktory:items-center ducktory:gap-2 ducktory:text-gray ducktory:hover:text-primary ducktory:border-t ducktory:border-t-primary"
              @click="handleNavigate"
            >
              <UIcon
                v-if="integration.icon"
                :name="integration.icon"
                class="ducktory:w-6 ducktory:h-6 ducktory:shrink-0"
              />
              <svg
                v-else
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="ducktory:w-6 ducktory:h-6 ducktory:shrink-0"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M14.25 6.087c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.036-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959v0a.64.64 0 0 1-.657.643 48.39 48.39 0 0 1-4.163-.3c.186 1.613.293 3.25.315 4.907a.656.656 0 0 1-.658.663v0c-.355 0-.676-.186-.959-.401a1.647 1.647 0 0 0-1.003-.349c-1.036 0-1.875 1.007-1.875 2.25s.84 2.25 1.875 2.25c.369 0 .713-.128 1.003-.349.283-.215.604-.401.959-.401v0c.31 0 .555.26.532.57a48.039 48.039 0 0 1-.642 5.056c1.518.19 3.058.309 4.616.354a.64.64 0 0 0 .657-.643v0c0-.355-.186-.676-.401-.959a1.647 1.647 0 0 1-.349-1.003c0-1.035 1.008-1.875 2.25-1.875 1.243 0 2.25.84 2.25 1.875 0 .369-.128.713-.349 1.003-.215.283-.4.604-.4.959v0c0 .333.277.599.61.58a48.1 48.1 0 0 0 5.427-.63 48.05 48.05 0 0 0 .582-4.717.532.532 0 0 0-.533-.57v0c-.355 0-.676.186-.959.401-.29.221-.634.349-1.003.349-1.035 0-1.875-1.007-1.875-2.25s.84-2.25 1.875-2.25c.37 0 .713.128 1.003.349.283.215.604.401.959.401v0a.656.656 0 0 0 .658-.663 48.422 48.422 0 0 0-.37-5.36c-1.886.342-3.81.574-5.766.689a.578.578 0 0 1-.61-.58v0Z"
                />
              </svg>
              {{ integration.name }}
            </NuxtLink>
          </template>

          <!-- Footer -->
          <footer class="ducktory:text-gray ducktory:text-xs ducktory:p-2 ducktory:text-center">
            Made with ❤️ by <a
              class="ducktory:text-gray ducktory:underline"
              href="https://github.com/jkniest"
              target="_blank"
            >jkniest</a>
          </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
.ducktory-menu-enter-active,
.ducktory-menu-leave-active {
  transition: opacity 0.2s ease;
}

.ducktory-menu-enter-active aside,
.ducktory-menu-leave-active aside {
  transition: transform 0.2s ease;
}

.ducktory-menu-enter-from,
.ducktory-menu-leave-to {
  opacity: 0;
}

.ducktory-menu-enter-from aside,
.ducktory-menu-leave-to aside {
  transform: translateX(-100%);
}
</style>
