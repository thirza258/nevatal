import { readdir, readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const localesRoot = join(here, '..', 'src', 'locales')
const locales = ['en', 'zh-CN', 'ja', 'hi', 'id', 'es', 'ru']

const placeholderPattern = /\{\{[^}]+\}\}|\{[^}]+\}/g
const placeholders = (value) => [...(value.match(placeholderPattern) ?? [])].sort()
const flatten = (value, prefix = '', output = {}) => {
  for (const [key, nested] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
      flatten(nested, path, output)
    } else {
      output[path] = nested
    }
  }
  return output
}

let failed = false
const coverage = {}

for (const namespaceFile of await readdir(join(localesRoot, 'en'))) {
  const namespace = namespaceFile.replace(/\.json$/, '')
  const sourcePath = join(localesRoot, 'en', namespaceFile)
  const source = flatten(JSON.parse(await readFile(sourcePath, 'utf8')))

  for (const locale of locales) {
    const targetPath = join(localesRoot, locale, namespaceFile)
    let target
    try {
      target = flatten(JSON.parse(await readFile(targetPath, 'utf8')))
    } catch (error) {
      console.error(`${locale}/${namespaceFile}: missing or invalid (${error.message})`)
      failed = true
      coverage[locale] ??= { translated: 0, total: 0 }
      coverage[locale].total += Object.keys(source).length
      for (const key of Object.keys(target)) {
        if (!(key in source)) {
          console.error(`${locale}/${namespaceFile}: unexpected key "${key}"`)
          failed = true
        }
      }
      continue
    }

    coverage[locale] ??= { translated: 0, total: 0 }
    coverage[locale].total += Object.keys(source).length
    for (const [key, sourceValue] of Object.entries(source)) {
      const targetValue = target[key]
      if (typeof targetValue !== 'string' || !targetValue.trim()) {
        console.error(`${locale}/${namespaceFile}: missing or empty key "${key}"`)
        failed = true
        continue
      }
      coverage[locale].translated += 1
      if (JSON.stringify(placeholders(String(sourceValue))) !== JSON.stringify(placeholders(targetValue))) {
        console.error(`${locale}/${namespaceFile}: placeholder mismatch at "${key}"`)
        failed = true
      }
    }
  }
}

console.log('Translation coverage:')
for (const locale of locales) {
  const item = coverage[locale] ?? { translated: 0, total: 0 }
  const percent = item.total === 0 ? 100 : ((item.translated / item.total) * 100).toFixed(1)
  console.log(`${locale}: ${percent}% (${item.translated}/${item.total})`)
}

if (failed) process.exit(1)
