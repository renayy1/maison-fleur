import type { Design, Stem } from './model'
export const homeView = () => ({ az: 0, el: 9, zoom: 100, light: 0 })
export type View = ReturnType<typeof homeView>
export const limit = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
export const radius = (b: Stem) =>
  b.size *
  0.49 *
  (b.k === 9
    ? (1.12 * b.head) / 100
    : b.k >= 51
      ? 0.48
      : b.k >= 38 || [15, 16, 17, 18, 22, 24].includes(b.k)
        ? 0.62
        : 1) *
  [0.63, 0.82, 1][b.bloom]
export function seat(b: Stem, others: Stem[], exact = false): Stem {
  const r = radius(b),
    x0 = b.x,
    y0 = b.y
  let best = b,
    score = Infinity
  for (let i = 0; i < (exact ? 1 : 28); i++) {
    const a = i * 2.39996,
      q = i ? Math.sqrt(i) * 10 : 0
    const x = i ? limit(Math.round(x0 + Math.sin(a) * q), 58, 422) : x0
    const y = i ? limit(Math.round(y0 + Math.cos(a) * q), 82, 329) : y0
    const goal = limit((y - 206) * 1.04 + 22, -126, 145)
    const blocked = others
      .map((o) => {
        const gap = (radius(o) + r) ** 2 - (o.x - x) ** 2 - (o.y - y) ** 2
        return gap > 0 ? [o.z - Math.sqrt(gap) - 0.55, o.z + Math.sqrt(gap) + 0.55] : null
      })
      .filter((t): t is number[] => !!t)
      .sort((u, v) => u[0] - v[0])
    let hi = goal,
      lo = goal
    for (const [l, h] of blocked) if (l < hi && hi < h) hi = h
    for (let j = blocked.length - 1; j >= 0; j--)
      if (blocked[j][0] < lo && lo < blocked[j][1]) lo = blocked[j][0]
    for (const depth of [hi, lo]) {
      const z = Math.round(depth),
        cost = q * 1.25 + Math.abs(z - goal) + Math.max(0, Math.abs(z) - 155) * 3
      if (cost < score) {
        score = cost
        best = {
          ...b,
          x,
          y,
          z: limit(z, -580, 580),
          rx: Math.round(-22 + limit((y - 212) * 0.18, -17, 20)),
          ry: Math.round((x - 240) * 0.23),
        }
      }
    }
    if (score < 1) break
  }
  return best
}
export function bouquetize(items: Stem[], preserveXY = false) {
  const list = items.filter((b) => b.lock)
  return items.map((b, i) => {
    if (b.lock) return b
    const next = seat({ ...b, seed: b.seed ?? (17 + i * 307) % 9900 }, list, preserveXY)
    list.push(next)
    return next
  })
}
export function migrate(d: Design): Design {
  if (d.v === 2) return d
  const list = d.items.map((b, i) => ({
    ...b,
    z: 0,
    rx: 0,
    ry: 0,
    seed: (i * 439 + b.k * 33 + 7) % 9999,
    lock: false,
  }))
  return {
    ...d,
    v: 2,
    view: homeView(),
    items: bouquetize(list, true).map((b, i) => ({ ...b, lock: d.items[i].lock })),
  }
}
export const webgl = (() => {
  try {
    if (typeof document === 'undefined') return false
    const c = document.createElement('canvas'),
      gl = c.getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
})()
