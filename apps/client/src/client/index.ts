import { client } from './generated/client.gen'

// The generated client defaults to the server URL written in the contract
// (`http://localhost:3000`), which is only correct on a developer's machine.
// The browser must talk to the app's own origin instead: in production the
// server ships the SPA and serves the API itself, and in development Vite
// proxies `/api` to the server. An empty base URL makes every request relative,
// which is exactly that.
client.setConfig({
  baseUrl: import.meta.env.VITE_API_URL ?? '/',
})

export { client } from './generated/client.gen'
export * from './generated/index'
export {
  listMeetingTypesOptions,
  listMeetingTypesQueryKey,
} from './generated/@tanstack/vue-query.gen'
