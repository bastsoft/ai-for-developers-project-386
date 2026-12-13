<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Calendar } from '@lucide/vue'

const route = useRoute()

// The section the guest is in is underlined: "Записаться" covers the meeting
// type list and the slot picker, "Предстоящие встречи" is the list of booked
// meetings. It is computed from the route names on purpose: `RouterLink` only
// considers a link active for its own route record (or a nested child), and
// the slot picker is a sibling of `/book`, not its child.
const currentSection = computed(() => {
  switch (route.name) {
    case 'book':
    case 'slot':
      return 'book'
    case 'events':
      return 'events'
    default:
      return undefined
  }
})
</script>

<template>
  <header class="border-b">
    <div
      class="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-6 py-3"
    >
      <RouterLink to="/" class="inline-flex items-center gap-2 font-semibold tracking-tight">
        <Calendar class="size-5" aria-hidden="true" />
        Calendar
      </RouterLink>

      <nav aria-label="Основные разделы" class="flex items-center gap-6">
        <RouterLink
          to="/book"
          class="py-1 text-sm font-medium tracking-tight hover:text-muted-foreground"
          :class="{ 'underline underline-offset-4': currentSection === 'book' }"
        >
          Записаться
        </RouterLink>
        <RouterLink
          to="/events"
          class="py-1 text-sm font-medium tracking-tight hover:text-muted-foreground"
          :class="{ 'underline underline-offset-4': currentSection === 'events' }"
        >
          Предстоящие встречи
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
