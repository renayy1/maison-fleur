import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
})
try {
  const { encode, decode, fresh, stem, template, arranged } = await server.ssrLoadModule('/src/model.ts')
  const { radius, migrate } = await server.ssrLoadModule('/src/depth.ts')
  const { flora, recipes } = await server.ssrLoadModule('/src/copy.ts')
  const classic = readFileSync(new URL('./v1-bouquet.txt', import.meta.url), 'utf8').trim()
  const draft = decode(classic)
  assert.equal(draft.v, 2)
  assert.equal(draft.name, 'Blush Romance')
  assert.equal(draft.items.length, 15)
  assert.equal(draft.items[0].x, 104)
  assert.ok(draft.items.some((f) => f.z !== 0))
  assert.equal(migrate(draft), draft)
  assert.equal(decode('not-a-design'), null)
  assert.equal(decode(encode({ ...fresh(), view: { az: 5, el: -1, zoom: 100, light: 0 } })), null)

  const comparable = (d) => d.items.map(({ id, ...rest }) => rest)
  function roundTrip(d) {
    const result = decode(encode(d))
    assert.ok(result)
    assert.deepEqual(comparable(result), comparable(d))
    for (const key of ['view', 'p', 'w', 'e', 'name', 'bg']) assert.deepEqual(result[key], d[key])
  }
  roundTrip(draft)
  for (const i of recipes.keys()) roundTrip(template(i))
  for (const i of flora.keys()) {
    const d = fresh()
    d.view = { az: 317, el: 64, zoom: 138, light: i % 4 }
    d.items = Array.from({ length: 40 }, (_, j) => ({
      ...stem((i + j) % flora.length, j),
      seed: 11 * j,
      rx: 27 - j,
      ry: j - 15,
      z: 9 * j - 140,
      bloom: j % 3,
      lock: j === 0,
      flip: j % 2 === 1,
    }))
    roundTrip(d)
  }
  const group = arranged(Array.from({ length: 40 }, (_, i) => ({ ...stem(i), seed: i * 137 })))
  for (const [i, a] of group.entries())
    for (const b of group.slice(0, i)) {
      const separation = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
      assert.ok(separation >= radius(a) + radius(b), 'Auto-arranged head volumes intersect')
    }
  console.log(
    'Passed legacy migration, saved camera, template and catalog round trips, and stem spacing.',
  )
} finally {
  await server.close()
}
