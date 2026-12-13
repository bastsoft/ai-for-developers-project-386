// Puts the release layout together in `dist/`: the server bundle with the built
// SPA of `apps/client` next to it, which is what `src/main.ts` serves.
//
//   dist/
//   ├── main.js
//   └── client/        ← apps/client/dist
//
// The Docker image copies this folder as is, so it needs neither node_modules
// nor the sources.

import { cp, rm, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist', import.meta.url))
const clientBuild = fileURLToPath(new URL('../../client/dist', import.meta.url))

async function isFile(path) {
  try {
    return (await stat(path)).isFile()
  } catch {
    return false
  }
}

const missing = []
if (!(await isFile(`${dist}/main.js`))) missing.push(`${dist}/main.js (run the server build first)`)
if (!(await isFile(`${clientBuild}/index.html`)))
  missing.push(`${clientBuild}/index.html (run the client build first)`)

if (missing.length > 0) {
  for (const path of missing) console.error(`assemble-release: missing ${path}`)
  process.exit(1)
}

await rm(`${dist}/client`, { recursive: true, force: true })
await cp(clientBuild, `${dist}/client`, { recursive: true })

console.log(`assemble-release: client copied to ${dist}/client`)
