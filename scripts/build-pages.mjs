import { rm, writeFile } from 'node:fs/promises'
import { build } from 'vite'

// Pages serves /docs directly. Clear only generated trees, not the artwork guide.
for (const dir of ['docs/assets', 'docs/images']) {
  await rm(dir, { recursive: true, force: true })
}
await build({
  mode: 'pages',
  base: './',
  build: { outDir: 'docs', emptyOutDir: false },
})
await writeFile('docs/.nojekyll', '')
