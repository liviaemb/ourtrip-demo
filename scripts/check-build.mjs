import { readFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'

const files = readdirSync('dist', { recursive: true, withFileTypes: true })
const blocked = /supabase|sb_(?:publishable|secret)_|private-trip|canary\.example\.test|eyJ[\w-]{12,}\.[\w-]+\.|-----BEGIN [A-Z ]*PRIVATE KEY/i
for (const entry of files) {
  if (entry.isDirectory()) continue
  const path = entry.parentPath + '/' + entry.name
  assert.match(path, /^dist\/(index\.html|favicon\.svg|lucide-license\.txt|assets\/(index-[\w-]+\.(js|css)|(bay|coast)-[\w-]+\.webp))$/)
  const body = readFileSync(path, 'latin1')
  if (path.endsWith('.css')) {
    for (const [, url] of body.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      assert.match(url, /^\/assets\/coast-[\w-]+\.webp$/)
      readFileSync('dist' + url)
    }
  }
  assert.doesNotMatch(body, blocked, 'Unexpected backend or credential marker in ' + path)
  if (path.endsWith('.webp')) {
    assert.doesNotMatch(body, /EXIF|XMP /, 'Check image metadata in ' + path)
  }
}
const html = readFileSync('dist/index.html', 'utf8').replaceAll('&#39;', "'")
assert.match(html, /http-equiv="Content-Security-Policy"[^>]+connect-src 'none'/)
console.log('Production file inventory, isolation policy and marker checks passed.')
assert.deepEqual(readFileSync('dist/lucide-license.txt'), readFileSync('node_modules/lucide-react/LICENSE'))
