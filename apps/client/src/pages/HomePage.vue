<script setup lang="ts">
import { Button } from '@/components/ui/button'
</script>

<template>
  <main class="mx-auto flex min-h-screen max-w-xl flex-col gap-6 p-6">
    <section class="flex flex-col items-start gap-4">
      <h1 class="text-3xl font-semibold tracking-tight">Календарь звонков</h1>
      <p class="text-muted-foreground">
        Забронируйте встречу за минуту: выберите тип события и удобное время.
      </p>
      <Button as-child>
        <RouterLink to="/book">Записаться</RouterLink>
      </Button>
      <Button variant="ghost" as-child>
        <RouterLink to="/events">Предстоящие события</RouterLink>
      </Button>
    </section>
  </main>
</template>
