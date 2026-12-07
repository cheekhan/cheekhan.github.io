#!/usr/bin/env node
// Produce a deployable copy of the VitePress build for static hosting that
// serves files only (no directory indexes).
//
// - Copies .vitepress/dist to .vitepress/dist-site
// - Aliases every <dir>/index.html as <dir>.html
// - Rewrites internal trailing-slash links (/dir/ -> /dir.html) in HTML
//   and in the local search index chunk
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const src = path.join(root, '.vitepress', 'dist')
const out = path.join(root, '.vitepress', 'dist-site')

if (!fs.existsSync(path.join(src, 'index.html'))) {
  console.error('Missing .vitepress/dist/index.html — run `vitepress build` first.')
  process.exit(1)
}

fs.rmSync(out, { recursive: true, force: true })
fs.cpSync(src, out, { recursive: true })

function walk(dir, cb) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(p, cb)
    else if (entry.isFile()) cb(p)
  }
}

// 1. <dir>/index.html -> <dir>.html
let aliases = 0
walk(out, (file) => {
  if (path.basename(file) !== 'index.html') return
  const rel = path.relative(out, file)
  const dirRel = path.dirname(rel)
  if (dirRel === '.') return
  fs.copyFileSync(file, path.join(out, `${dirRel}.html`))
  aliases++
})

// Rewrite an internal URL that ends with "/" (before an optional #hash).
function fixUrl(url) {
  const hashIdx = url.indexOf('#')
  const pathPart = hashIdx >= 0 ? url.slice(0, hashIdx) : url
  const rest = hashIdx >= 0 ? url.slice(hashIdx) : ''
  if (pathPart.length > 1 && pathPart.endsWith('/')) {
    return `${pathPart.slice(0, -1)}.html${rest}`
  }
  return url
}

// 2. HTML hrefs
let rewritten = 0
walk(out, (file) => {
  if (!file.endsWith('.html')) return
  const html = fs.readFileSync(file, 'utf8')
  const next = html.replace(/(\shref=")(\/[^"]*)(")/g, (m, pre, url, post) => {
    const fixed = fixUrl(url)
    if (fixed !== url) rewritten++
    return pre + fixed + post
  })
  if (next !== html) fs.writeFileSync(file, next)
})

// 3. Local search index chunk (document ids contain URLs like /dir/#anchor)
let searchFixed = 0
walk(path.join(out, 'assets'), (file) => {
  if (!file.includes('@localSearchIndex')) return
  const code = fs.readFileSync(file, 'utf8')
  // URLs inside the JSON string end with "/#" before their anchor.
  const next = code.replace(/([^"'\\])\/#/g, (m, pre) => {
    searchFixed++
    return `${pre}.html#`
  })
  if (next !== code) fs.writeFileSync(file, next)
})

console.log(`dist-site ready: ${aliases} directory aliases, ${rewritten} links rewritten, ${searchFixed} search entries fixed`)
