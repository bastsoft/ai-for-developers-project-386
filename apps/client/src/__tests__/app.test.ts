import { describe, expect, it } from 'vitest'

import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'

import App from '@/App.vue'
import HomePage from '@/pages/HomePage.vue'

// The screens behind the header links are not what these tests are about, but
// the routes keep the names of the real router: the header reads them to learn
// which section is open.
const ScreenStub = { template: '<p>screen</p>' }

async function mountApp(path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: HomePage },
      { path: '/book', name: 'book', component: ScreenStub },
      { path: '/book/:meetingTypeId', name: 'slot', component: ScreenStub },
      { path: '/events', name: 'events', component: ScreenStub },
    ],
  })
  router.push(path)
  await router.isReady()

  const wrapper = mount(App, { global: { plugins: [router] } })
  await router.isReady()

  return { wrapper, router }
}

function headerLinks(wrapper: Awaited<ReturnType<typeof mountApp>>['wrapper']) {
  return wrapper.findAll('header a').map((link) => ({
    href: link.attributes('href'),
    text: link.text(),
    underlined: link.classes().includes('underline'),
  }))
}

describe('app shell', () => {
  it.each(['/', '/book', '/book/meeting-30', '/events'])('shows the header on %s', async (path) => {
    const { wrapper } = await mountApp(path)

    expect(wrapper.findAll('header')).toHaveLength(1)
    expect(headerLinks(wrapper).map(({ href, text }) => [href, text])).toEqual([
      ['/', 'Calendar'],
      ['/book', 'Записаться'],
      ['/events', 'Предстоящие встречи'],
    ])
  })

  it.each([
    { path: '/', underlined: [] },
    { path: '/book', underlined: ['/book'] },
    // The slot picker belongs to the booking section as well.
    { path: '/book/meeting-30', underlined: ['/book'] },
    { path: '/events', underlined: ['/events'] },
  ])('underlines the section of the guest on $path', async ({ path, underlined }) => {
    const { wrapper } = await mountApp(path)

    expect(
      headerLinks(wrapper)
        .filter((link) => link.underlined)
        .map((link) => link.href),
    ).toEqual(underlined)
  })

  it('leads the brand and the header links where the README says', async () => {
    const { wrapper, router } = await mountApp('/book/meeting-30')

    await wrapper.get('header a[href="/events"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/events')

    await wrapper.get('header a[href="/"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/')

    await wrapper.get('header a[href="/book"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/book')
  })
})
