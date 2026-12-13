<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { Clock } from '@lucide/vue'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { listMeetingTypesOptions } from '@/client'

// Options, query key and types come from the SDK generated from the OpenAPI
// document; the server validates its own response with the same contract.
const { data, isPending, isError, error } = useQuery(listMeetingTypesOptions())
</script>

<template>
  <main class="mx-auto flex min-h-screen max-w-xl flex-col gap-6 p-6">
    <h1 class="text-2xl font-semibold tracking-tight">Выберите тип встречи</h1>

    <p v-if="isPending" class="text-muted-foreground">Загрузка…</p>

    <div v-else-if="isError" class="flex flex-col gap-3">
      <p class="text-destructive">Не удалось загрузить типы встреч.</p>
      <pre class="bg-muted rounded-md p-3 text-xs whitespace-pre-wrap">{{ error?.message }}</pre>
      <Button variant="outline" as-child>
        <RouterLink to="/">На главную</RouterLink>
      </Button>
    </div>

    <ul v-else class="flex flex-col gap-4">
      <li v-for="meetingType in data" :key="meetingType.id">
        <Card>
          <CardHeader>
            <CardTitle>{{ meetingType.title }}</CardTitle>
            <CardDescription>{{ meetingType.description }}</CardDescription>
          </CardHeader>
          <CardContent class="flex items-center justify-between gap-4">
            <span class="text-muted-foreground inline-flex items-center gap-2 text-sm">
              <Clock class="size-4" aria-hidden="true" />
              {{ meetingType.durationMinutes }} мин
            </span>
            <Button as-child>
              <RouterLink :to="{ name: 'slot', params: { meetingTypeId: meetingType.id } }">
                Выбрать
              </RouterLink>
            </Button>
          </CardContent>
        </Card>
      </li>
    </ul>
  </main>
</template>
