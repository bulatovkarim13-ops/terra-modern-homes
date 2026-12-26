import assert from 'node:assert/strict'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { homes, model } from '../src/config/catalog.ts'
import { packages } from '../src/config/packages.ts'
import { cost, quote, prep, readOptions, calcLink } from '../src/pricing.ts'
import { plan } from '../src/plans.ts'
import { rates } from '../src/config/prices.ts'
assert.equal(new Set(homes.map((h) => h.id)).size, homes.length)
assert.ok(homes.length >= 12)
for (const h of homes) {
  const floors = Array.from({ length: h.floors }, (_, i) => plan(h, i + 1))
  const rooms = floors.flatMap((p) => p.rooms)
  assert.equal(rooms.filter((r) => r.name.startsWith('Спальня')).length, h.beds)
  assert.equal(
    rooms.reduce((n, r) => n + r.area, 0),
    h.area,
  )
  assert.ok(rooms.every((r) => r.area > 0))
  for (const [i] of packages.entries()) {
    const o = prep(h, i),
      calc = quote(o)
    assert.equal(cost(h, i), calc.total)
    assert.ok(i === 0 || cost(h, i) > cost(h, i - 1))
    assert.equal(
      calc.total,
      h.area * (rates.walls[h.tech] + rates.use[0] + rates.packages[i] + (h.floors - 1) * rates.second) +
        Math.ceil(h.area / h.floors) * rates.foundation[0],
    )
    assert.deepEqual(readOptions(calcLink(h, o, true).split('?')[1]).o, o)
  }
  for (const photo of h.photos)
    for (const suffix of ['', '-s']) assert.ok(existsSync('public/img/' + photo + suffix + '.webp'))
}
for (let i = 0; i < 3; i++)
  for (let w = 0; w < 3; w++)
    for (let t = 0; t < 2; t++)
      for (let roof = 0; roof < 2; roof++) {
        const o = { ...prep(model, i), wall: w, roof, extras: t ? [0] : [] }
        const calc = quote(o)
        assert.equal(
          calc.total,
          cost(model, i) + model.area * (rates.cladding[w] + rates.roof[roof]) + t * rates.extras[0],
        )
        assert.deepEqual(readOptions(calcLink(model, o, true).split('?')[1]).o, o)
      }
console.log(homes.length, 'projects: plans, assets, prices and 36 configurations passed.')
if (existsSync('dist/sitemap.xml')) {
  const all = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'))
  const title = new Set()
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
  for (const file of all) {
    const html = readFileSync('dist/' + file, 'utf8')
    const path = '/' + file.replace(/index.html$/, '')
    assert.equal((html.match(/<h1/g) || []).length, 1, file)
    const name = html.match(/<title>(.+?)<\/title>/)[1]
    assert(!title.has(name), name)
    title.add(name)
    for (const tag of [
      'og:title',
      'og:url',
      'og:image',
      'og:description',
      'name="description"',
      'canonical',
      '<main',
    ])
      assert.ok(html.includes(tag), file + ' ' + tag)
    if (!html.includes('noindex')) assert(sitemap.includes(path + '</loc>'), path)
    for (const m of html.matchAll(/(?:href|src)="(\/[^"?#]*)/g)) {
      const target = m[1]
      assert.ok(
        existsSync('dist' + target + (target.endsWith('/') ? 'index.html' : '')),
        file + ' → ' + target,
      )
    }
  }
  console.log(
    all.length,
    'HTML documents: unique titles, H1, meta, sitemap, static assets and internal links passed.',
  )
}
