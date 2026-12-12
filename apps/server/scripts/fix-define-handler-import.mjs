// takibi-hono 0.11.2 imports `defineHandler` from 'hono/factory', which was its
// home while Hono 5 was a release candidate. In Hono 5.0.0 it moved to
// 'hono/handler', so the generated code fails at startup with
// "does not provide an export named 'defineHandler'".
//
// This runs right after every `takibi-hono` (see the `generate` script), so the
// fix cannot be forgotten. TypeScript reports TS2305 if the import is wrong
// again, which means `typecheck` fails loudly once the generator is fixed and
// this rewrite has nothing left to do.
//
// Remove this script when takibi-hono imports from 'hono/handler' itself.

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const file = fileURLToPath(new URL('../src/routes.ts', import.meta.url))
const from = "from 'hono/factory'"
const to = "from 'hono/handler'"

const before = readFileSync(file, 'utf8')

if (!before.includes(from)) {
  if (before.includes(to)) {
    console.log(
      `fix-define-handler-import: ${file} already imports defineHandler from 'hono/handler'`,
    )
  } else {
    // No `defineHandler` import at all: the document has no operations.
    console.log(`fix-define-handler-import: nothing to rewrite in ${file}`)
  }
  process.exit(0)
}

const occurrences = before.split(from).length - 1
const after = before.replaceAll(from, to)

writeFileSync(file, after)
console.log(`fix-define-handler-import: rewrote ${occurrences} import(s) in ${file}`)
