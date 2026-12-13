import { createRouter, createWebHistory } from 'vue-router'

import BookPage from '@/pages/BookPage.vue'
import EventsPage from '@/pages/EventsPage.vue'
import HomePage from '@/pages/HomePage.vue'
import SlotPage from '@/pages/SlotPage.vue'

// Screens of the README: only the meeting type list talks to the API so far,
// the rest are placeholders.
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomePage },
    { path: '/book', name: 'book', component: BookPage },
    { path: '/book/:meetingTypeId', name: 'slot', component: SlotPage },
    { path: '/events', name: 'events', component: EventsPage },
    { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
  ],
})

export default router
