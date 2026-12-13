<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// Screen 0 of the README: the invitation on the left, the features on the
// right. On narrow screens there is no room for two columns, and the features
// are hidden rather than moved below the invitation.
const features = [
  'Выбор типа встречи и удобного времени.',
  'Быстрое бронирование с подтверждением и доп. заметками.',
]
</script>

<template>
  <main class="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center p-6">
    <div class="grid gap-8 md:grid-cols-2 md:items-center md:gap-12">
      <div class="flex flex-col items-start gap-4">
        <p
          class="text-muted-foreground rounded-full border px-3 py-1 text-xs font-medium tracking-wide uppercase"
        >
          Быстрая запись на встречу
        </p>
        <h1 class="text-4xl font-semibold tracking-tight md:text-5xl">Calendar</h1>
        <p class="text-muted-foreground max-w-xl text-lg">
          Забронируйте встречу за минуту: выберите тип встречи и удобное время.
        </p>
        <Button as-child size="lg" class="mt-2">
          <RouterLink to="/book">
            Записаться
            <ArrowRight class="size-4" aria-hidden="true" />
          </RouterLink>
        </Button>
      </div>

      <div class="hidden md:block">
        <Card>
          <CardHeader>
            <CardTitle>
              <h2>Возможности</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul class="text-muted-foreground list-disc space-y-2 pl-5">
              <li v-for="feature in features" :key="feature">{{ feature }}</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  </main>
</template>
