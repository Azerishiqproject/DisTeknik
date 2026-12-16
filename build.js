import { build } from 'esbuild'
import { mkdir, writeFile } from 'node:fs/promises'

await mkdir('dist', { recursive: true })
await build({
  entryPoints: { app: 'src/app.jsx', styles: 'src/style.css' },
  outdir: 'dist',
  bundle: true,
  minify: true,
  target: 'es2020',
  loader: { '.woff2': 'dataurl', '.webp': 'dataurl' },
  define: { 'process.env.NODE_ENV': '"production"' },
})
await writeFile(
  'dist/index.html',
  `<!DOCTYPE html>
<html lang="tr"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#007f73">
<meta name="referrer" content="no-referrer">
<title>DentFlow · Diş iş takibi</title>
<link rel="stylesheet" href="/styles.css">
<script defer src="/app.js"></script>
</head><body><div id="root"></div></body></html>`,
)
