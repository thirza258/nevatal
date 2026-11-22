import { copyFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')

// The portfolio fetches https://nevatal.id/metrics.json at build time. Keep it
// byte-identical to the JSON that drives the UI so the numbers cannot drift.
await mkdir(join(root, 'public'), { recursive: true })
await copyFile(join(root, 'src', 'data', 'metrics.json'), join(root, 'public', 'metrics.json'))
console.log('Synced public/metrics.json from src/data/metrics.json')
