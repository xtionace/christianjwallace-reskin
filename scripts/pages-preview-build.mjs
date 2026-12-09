/**
 * Build-time static export for GitHub Pages.
 * Temporarily moves Route Handlers and Proxy out of the tree so `output: 'export'`
 * can succeed, without changing those files' production behavior.
 */
import { spawn } from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const stashRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'pages-preview-stash-'))

const toStash = [
  { from: path.join(root, 'src/app/api'), name: 'api' },
  { from: path.join(root, 'src/proxy.ts'), name: 'proxy.ts' },
]

async function pathExists(target) {
  try {
    await fs.access(target)
    return true
  } catch {
    return false
  }
}

async function stashIncompatible() {
  for (const item of toStash) {
    if (!(await pathExists(item.from))) continue
    await fs.rename(item.from, path.join(stashRoot, item.name))
  }
}

async function restore() {
  for (const item of toStash) {
    const stashed = path.join(stashRoot, item.name)
    if (!(await pathExists(stashed))) continue
    await fs.rename(stashed, item.from)
  }
  await fs.rm(stashRoot, { recursive: true, force: true })
}

await stashIncompatible()

let exitCode = 1
try {
  exitCode = await new Promise((resolve) => {
    const child = spawn(
      'pnpm',
      [
        'exec',
        'cross-env',
        'PAGES_PREVIEW=1',
        'NODE_OPTIONS=--no-deprecation --max-old-space-size=8000',
        'next',
        'build',
      ],
      {
        cwd: root,
        stdio: 'inherit',
        env: { ...process.env, PAGES_PREVIEW: '1' },
      },
    )
    child.on('close', (code) => resolve(code ?? 1))
  })
} finally {
  await restore()
}

process.exit(exitCode)
