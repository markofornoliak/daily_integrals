import { readFile, stat } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import path from 'node:path'

type ManifestItem = {
  file: string
  name?: string
  isEntry?: boolean
  imports?: string[]
  dynamicImports?: string[]
  css?: string[]
}

const manifest = JSON.parse(await readFile(path.resolve('dist/.vite/manifest.json'), 'utf8')) as Record<string, ManifestItem>
const entries = Object.entries(manifest).filter(([, item]) => item.isEntry)
if (entries.length === 0) throw new Error('No Vite entry was found in the build manifest.')

const seen = new Set<string>()
const files: string[] = []
const visit = (key: string) => {
  if (seen.has(key)) return
  seen.add(key)
  const item = manifest[key]
  if (!item) return
  files.push(item.file, ...(item.css ?? []))
  for (const dependency of item.imports ?? []) visit(dependency)
}

for (const [key] of entries) visit(key)

// The small HTML entry intentionally defers hydration until after first paint. Count
// the actual initial app mount and its static dependencies too, but not route chunks.
const hydrationChunks = entries.flatMap(([, item]) => (item.dynamicImports ?? []).filter((key) => manifest[key]?.name === 'mount'))
if (hydrationChunks.length === 0) throw new Error('Could not find the deferred initial hydration chunk named "mount".')
for (const key of hydrationChunks) visit(key)

const uniqueFiles = [...new Set(files)]
let jsGzip = 0
let cssGzip = 0
for (const asset of uniqueFiles) {
  if (!asset.endsWith('.js') && !asset.endsWith('.css')) continue
  const filePath = path.resolve('dist', asset)
  const content = await readFile(filePath)
  const compressed = gzipSync(content).byteLength
  if (asset.endsWith('.js')) jsGzip += compressed
  else cssGzip += compressed
  const details = await stat(filePath)
  console.log(`${asset} · ${details.size.toLocaleString()} bytes · ${compressed.toLocaleString()} gzip`)
}

const budget = 120_000
console.log(`Home cold-start JavaScript: ${jsGzip.toLocaleString()} bytes gzip (budget: ${budget.toLocaleString()})`)
console.log(`Home cold-start CSS: ${cssGzip.toLocaleString()} bytes gzip`)
if (jsGzip > budget) process.exit(1)
