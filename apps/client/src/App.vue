<script setup lang="ts">
import { RouterView } from 'vue-router'

import AppHeader from '@/components/AppHeader.vue'
</script>

<template>
  <!--
    The app shell: a column as tall as the screen, the header shared by every
    screen on top and the screen below it. A screen that must fit the screen
    without scrolling stretches with `flex-1` (see `HomePage.vue`).
  -->
  <div class="flex min-h-screen flex-col">
    <AppHeader />
    <RouterView />
  </div>
</template>
