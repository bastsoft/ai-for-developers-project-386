<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { Clock } from '@lucide/vue'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { listEventTypesOptions } from '@/client'

// Options, query key and types come from the SDK generated from the OpenAPI
// document; the server validates its own response with the same contract.
const { data, isPending, isError, error } = useQuery(listEventTypesOptions())
</script>

<template>
  <main class="mx-auto flex min-h-screen max-w-xl flex-col gap-6 p-6">
    <h1 class="text-2xl font-semibold tracking-tight">Выберите тип события</h1>

    <p v-if="isPending" class="text-muted-foreground">Загрузка…</p>

    <div v-else-if="isError" class="flex flex-col gap-3">
      <p class="text-destructive">Не удалось загрузить типы событий.</p>
      <pre class="bg-muted rounded-md p-3 text-xs whitespace-pre-wrap">{{ error?.message }}</pre>
      <Button variant="outline" as-child>
        <RouterLink to="/">На главную</RouterLink>
      </Button>
    </div>

    <ul v-else class="flex flex-col gap-4">
      <li v-for="eventType in data" :key="eventType.id">
        <Card>
          <CardHeader>
            <CardTitle>{{ eventType.title }}</CardTitle>
            <CardDescription>{{ eventType.description }}</CardDescription>
          </CardHeader>
          <CardContent class="flex items-center justify-between gap-4">
            <span class="text-muted-foreground inline-flex items-center gap-2 text-sm">
              <Clock class="size-4" aria-hidden="true" />
              {{ eventType.durationMinutes }} мин
            </span>
            <Button as-child>
              <RouterLink :to="{ name: 'slot', params: { eventTypeId: eventType.id } }">
                Выбрать
              </RouterLink>
            </Button>
          </CardContent>
        </Card>
      </li>
    </ul>
  </main>
</template>
