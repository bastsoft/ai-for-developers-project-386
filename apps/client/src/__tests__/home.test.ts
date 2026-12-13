import { describe, expect, it, vi } from 'vitest'

import { mount } from '@vue/test-utils'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { createMemoryHistory, createRouter } from 'vue-router'

import HomePage from '@/pages/HomePage.vue'
import { listMeetingTypesOptions, listMeetingTypesQueryKey } from '@/client'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', component: HomePage },
    { path: '/book', component: HomePage },
    { path: '/events', component: HomePage },
  ],
})

describe('HomePage', () => {
  it('renders screen 0 of the README', async () => {
    router.push('/')
    await router.isReady()

    const wrapper = mount(HomePage, {
      global: { plugins: [router, VueQueryPlugin] },
    })

    expect(wrapper.get('h1').text()).toBe('Calendar')

    // The invitation column: the badge above the title and the text under it.
    const [badge, invitation] = wrapper.findAll('main > div > div:first-child > p')
    expect(badge?.text()).toBe('Быстрая запись на встречу')
    expect(badge?.classes()).toContain('uppercase')
    expect(invitation?.text()).toBe(
      'Забронируйте встречу за минуту: выберите тип встречи и удобное время.',
    )

    // The features are the only list on the page; the navigation lives in the
    // shared header, so the invitation button is the only link here.
    expect(wrapper.get('h2').text()).toBe('Возможности')
    expect(wrapper.findAll('li').map((item) => item.text())).toEqual([
      'Выбор типа встречи и удобного времени.',
      'Быстрое бронирование с подтверждением и доп. заметками.',
    ])
    expect(wrapper.findAll('a').map((link) => link.attributes('href'))).toEqual(['/book'])
  })
})

describe('generated query options', () => {
  it('keys the query by the request parameters', () => {
    const [key] = listMeetingTypesQueryKey({ query: { limit: 1 } })

    expect(key).toMatchObject({ _id: 'listMeetingTypes', query: { limit: 1 } })
  })

  it('requests the path of the contract', async () => {
    const requests: string[] = []
    // The generated client hands `fetch` a `Request` object rather than a URL.
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      requests.push(input instanceof Request ? input.url : String(input))
      return new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    try {
      // The base URL is captured when the options are created, and the query key
      // built from them takes precedence over the arguments of `queryFn`. A
      // relative URL is resolved against the page's origin in a browser; Node's
      // fetch has no origin, so the test provides one, as the browser would.
      const options = listMeetingTypesOptions({ baseUrl: 'http://localhost' })
      // `queryOptions` types `queryFn` as a function or a token; it is a
      // function for this query, and the check narrows the type for TypeScript.
      if (typeof options.queryFn !== 'function') throw new Error('queryFn is not a function')

      await options.queryFn({
        queryKey: options.queryKey,
        signal: new AbortController().signal,
        meta: undefined,
        client: new QueryClient(),
      })

      expect(requests).toHaveLength(1)
      expect(new URL(requests[0] ?? '', 'http://x').pathname).toBe('/api/meeting-types')
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

describe('client configuration', () => {
  // The generated client starts with the server URL written in the contract
  // (`http://localhost:3000`). Importing `@/client` overrides it, otherwise the
  // browser would call the developer's own machine.
  it('does not keep the base URL of the contract', () => {
    const { baseUrl } = listMeetingTypesOptions().queryKey[0]

    expect(baseUrl).not.toContain('localhost:3000')
  })
})
