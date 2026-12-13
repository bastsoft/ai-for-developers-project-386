import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

// The application is launched here as a separate process, the same way as in
// development (`tsx src/main.ts`), and is not imported: the test knows nothing
// about the internals, only the entry point, the `PORT` variable and the URL.
// The unit tests call `app.request()` in-process and never exercise the entry
// point, so they stay green even when the application cannot start.

const serverDir = fileURLToPath(new URL('../../', import.meta.url))
const startupTimeout = 10_000

// The application takes the port from `PORT`, where 0 is not accepted (it falls
// back to 3000). A free port is taken from the OS in advance, so the test does
// not depend on 3000 being free and does not disturb a running dev server.
async function takeFreePort(): Promise<number> {
  const probe = createServer()
  await new Promise<void>((resolve) => probe.listen(0, resolve))
  // For a TCP socket the address is an `AddressInfo` with the port chosen by the OS.
  const address = probe.address()
  await new Promise<void>((resolve) => probe.close(() => resolve()))
  if (address === null || typeof address === 'string') throw new Error('No port has been assigned')
  return address.port
}

describe('application start', () => {
  it(
    'starts and answers a request',
    async () => {
      const port = await takeFreePort()
      const url = `http://127.0.0.1:${port}/api/meeting-types`

      const app = spawn(process.execPath, ['--import', 'tsx', 'src/main.ts'], {
        cwd: serverDir,
        env: { ...process.env, PORT: String(port) },
        stdio: ['ignore', 'pipe', 'pipe'],
      })

      // The output is kept to be shown if the application fails to start.
      let output = ''
      app.stdout.setEncoding('utf8').on('data', (chunk: string) => (output += chunk))
      app.stderr.setEncoding('utf8').on('data', (chunk: string) => (output += chunk))
      const exited = new Promise<number | null>((resolve) =>
        app.once('exit', (code) => resolve(code)),
      )

      try {
        // Until the server listens, the connection is refused.
        let response: Response | undefined
        for (const deadline = Date.now() + startupTimeout; ; await delay(100)) {
          // A process ends either with an exit code or, when killed by a signal, with
          // no code and a signal name instead.
          if (app.exitCode !== null || app.signalCode !== null) {
            throw new Error(
              `The application has terminated (${app.exitCode ?? app.signalCode}):\n${output}`,
            )
          }
          response = await fetch(url).catch(() => undefined)
          if (response) break
          if (Date.now() > deadline)
            throw new Error(
              `The application has not answered within ${startupTimeout} ms:\n${output}`,
            )
        }

        expect(response.status).toBe(200)
        expect(response.headers.get('content-type')).toContain('application/json')
      } finally {
        app.kill()
        await exited
      }
    },
    startupTimeout + 5_000,
  )
})
