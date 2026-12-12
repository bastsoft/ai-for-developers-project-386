<script setup lang="ts">
import { useRoute } from 'vue-router'

import { Button } from '@/components/ui/button'

const route = useRoute()
</script>

<template>
  <main class="mx-auto flex min-h-screen max-w-xl flex-col gap-6 p-6">
    <h1 class="text-2xl font-semibold tracking-tight">Выберите время</h1>
    <p class="text-muted-foreground">
      Тип события: <code>{{ route.params.eventTypeId }}</code>
    </p>
    <p class="text-muted-foreground">
      Календарь на ближайшие 14 дней появится здесь.
    </p>
    <Button variant="ghost" as-child>
      <RouterLink to="/book">Назад</RouterLink>
    </Button>
  </main>
</template>
