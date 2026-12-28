import { homeView, seat, bouquetize, migrate } from './depth'
import { en } from './copy'
import { create } from 'zustand'
import { zlibSync, unzlibSync, strToU8, strFromU8 } from 'fflate'
import { flora, recipes, ideas } from './copy'
export const uid = () => crypto.getRandomValues(new Uint32Array(2)).join('-')
export function stem(k: number, i = 0) {
  const a = i * 2.4,
    r = Math.sqrt(i % 15) * 47
  const [x, y] = [
    [240, 198],
    [142, 246],
    [334, 248],
    [315, 145],
    [177, 139],
    [234, 302],
    [92, 186],
    [378, 181],
    [158, 316],
    [320, 307],
    [235, 102],
    [91, 273],
    [388, 270],
  ][i] ?? [240 + Math.cos(a) * r, 222 + Math.sin(a) * r * 0.66]
  return {
    id: uid(),
    k,
    x: Math.round(x),
    y: Math.round(y),
    rotation: Math.round(((x - 240) * 0.18 + Math.random() * 16 + 352) % 360),
    size: 100,
    length: 100,
    curve: 0,
    opacity: 100,
    flip: false,
    lock: false,
    petal: flora[k].c,
    center: [6, 31].includes(k) ? '#372334' : k === 8 ? '#714221' : '#e8ac41',
    green: '#68865b',
    bloom: 2,
    style: 0,
    variety: 0,
    mode: 0,
    tone: '#e8d4fa',
    density: 64,
    head: 100,
    z: 0,
    rx: -22,
    ry: 0,
    seed: Math.floor(Math.random() * 9999),
  }
}
export type Stem = ReturnType<typeof stem>
export type Deco = { x: number; y: number; kind: number; side: number; size: number }
export type Ink = { side: number; c: string; pts: number[] }
export function fresh() {
  return {
    v: 2,
    view: homeView(),
    id: uid(),
    name: en.myBouquet,
    bg: '#fff9f3',
    items: [] as Stem[],
    w: {
      shape: 0,
      mat: 1,
      pat: 0,
      outer: '#f7d3cd',
      inner: '#fff5de',
      pattern: '#bc7982',
      scale: 100,
      edge: 3,
      layers: 2,
      size: 100,
      ribbon: 0,
      bow: 0,
      c: '#bd4961',
      second: '#f4b8b5',
      width: 100,
      tail: 100,
      curve: 0,
      bs: 100,
      pos: 0,
      tilt: 0,
      charm: 0,
      metal: 0,
      initial: 'M',
      tag: 0,
      tc: '#fff6e1',
      string: '#a87552',
      text: en.forYou,
    },
    p: {
      size: 0,
      layout: 0,
      paper: '#fff7e6',
      texture: 1,
      border: 4,
      to: '',
      from: '',
      msg: '',
      date: '',
      font: 1,
      fs: 24,
      ink: '#7a1f2e',
      align: 1,
      spacing: 1.3,
      city: en.paris,
      postdate: '',
      decals: [] as Deco[],
      draw: [] as Ink[],
      photos: [] as string[],
      frame: 0,
    },
    e: {
      color: '#edc2c0',
      liner: 1,
      flap: 0,
      wax: '#9d2840',
      symbol: 0,
      initial: 'M',
      tie: false,
      name: '',
    },
  }
}
export type Design = ReturnType<typeof fresh>
export function template(i: number) {
  const d = fresh(),
    [name, occ, , ks, cs, outer, c] = recipes[i]
  d.name = name
  Object.assign(d.w, {
    outer,
    c,
    tag: i % 3 === 0 ? 1 : 0,
    shape: [0, 1, 0, 0, 2, 0, 1, 7, 0, 1, 5, 0][i],
    pat: i === 10 ? 1 : 0,
  })
  d.p.msg = ideas[occ][0]
  d.e.color = outer
  d.e.wax = c
  const add = (k: number, x: number, y: number, rotation: number, size: number, petal = flora[k].c) =>
    d.items.push({ ...stem(k), x, y, rotation: (rotation + 360) % 360, size, petal })
  add(44, 104, 162, -36, 128)
  add(47, 353, 129, 32, 139)
  add(48, 184, 115, -19, 132)
  add(16, 280, 109, 16, 114)
  const coords = [
    [148, 210, -22, 120],
    [227, 158, -8, 134],
    [324, 195, 22, 122],
    [371, 260, 42, 86],
    [257, 265, 8, 130],
    [158, 293, -32, 103],
    [293, 325, 22, 82],
    [89, 267, -44, 65],
    [322, 135, 22, 67],
  ]
  coords.forEach(([x, y, a, s], j) => add(ks[j % ks.length], x, y, a, s, cs[j % cs.length]))
  add(16, 338, 312, 53, 78)
  add(16, 110, 310, -43, 68)
  d.items = bouquetize(d.items, true)
  return d
}
export function arranged(items: Stem[]) {
  const n = items.length
  return bouquetize(
    items.map((b, i) => {
      if (b.lock) return b
      const a = i * 2.39996,
        r = n === 1 ? 0 : Math.sqrt((i + 0.18) / n) * 175
      const x = Math.round(240 + Math.sin(a) * r),
        y = Math.round(226 + Math.cos(a) * r * 0.68)
      return { ...b, x, y, rotation: Math.round((360 + (x - 240) * 0.23 + Math.sin(i) * 6) % 360) }
    }),
  )
}
const diff = (o: object, base: object) =>
  Object.entries(o).filter(
    ([k, v]) => v !== (base as Record<string, unknown>)[k] && (!Array.isArray(v) || v.length),
  )
export function encode(d: Design) {
  const ref = fresh()
  const slim = {
    v: 2,
    view: d.view,
    name: d.name,
    bg: d.bg,
    items: d.items.map(({ id, k, ...b }) => {
      const t = stem(k)
      t.rotation = 0
      t.seed = 0
      return [k, ...diff(b, t).map(([key, v]) => [Object.keys(t).indexOf(key), v])]
    }),
    w: Object.fromEntries(diff(d.w, ref.w)),
    p: Object.fromEntries(
      diff({ ...d.p, photos: [], decals: d.p.decals.filter((a) => a.kind < 8) }, ref.p),
    ),
    e: Object.fromEntries(diff(d.e, ref.e)),
  }
  return btoa(String.fromCharCode(...zlibSync(strToU8(JSON.stringify(slim)), { level: 9 })))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
}
export const href = (d: Design) => location.href.split('#')[0] + '#/gift/' + encode(d)
export const colorOK = (s: string) => /^#[0-9a-f]{6}$/i.test(s)
function check(b: unknown): asserts b {
  if (!b) throw Error('Invalid design')
}
function fill<T extends object>(base: T, part: Record<string, unknown>) {
  check(part && typeof part === 'object')
  for (const key of Object.keys(base)) {
    const old = base[key as keyof T],
      val = part[key]
    if (val === undefined || Array.isArray(old)) continue
    check(typeof val === typeof old)
    if (typeof val === 'string')
      check(
        val.length <=
          (({ msg: 500, to: 40, from: 40, name: 60, text: 30, initial: 1 } as Record<string, number>)[
            key
          ] ?? 20),
      )
    if (typeof old === 'string' && old.startsWith('#')) check(colorOK(String(val)))
    if (typeof val === 'number')
      check(
        Number.isFinite(val) &&
          Math.abs(val) <= (key === 'seed' ? 10000 : 1500) &&
          (key === 'spacing' || Number.isInteger(val)),
      )
    Object.assign(base, { [key]: val })
  }
  return base
}
export function decode(hash: string): Design | null {
  try {
    check(hash.length < 90000)
    const raw = unzlibSync(
      Uint8Array.from(atob(hash.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0)),
      { out: new Uint8Array(180000) },
    )
    check(raw.length < 180000)
    const o = JSON.parse(strFromU8(raw)),
      d = fresh()
    check((o.v === 1 || o.v === 2) && Array.isArray(o.items) && o.items.length <= 40)
    if (o.v === 2) {
      fill(d.view, o.view)
      const { az, el, zoom, light } = d.view
      check(
        Math.abs(az) <= 360 &&
          el >= 0 &&
          el <= 90 &&
          zoom >= 50 &&
          zoom <= 220 &&
          light >= 0 &&
          light < 4,
      )
    }
    const root = fill({ bg: d.bg, name: d.name }, o)
    Object.assign(d, root)
    d.items = o.items.map(([k, ...vals]: [number, ...[number, unknown][]]) => {
      check(Number.isInteger(k) && flora[k] && vals.length <= 24)
      const t = stem(k)
      t.rotation = 0
      t.seed = 0
      const b = fill(
        t,
        Object.fromEntries(
          vals.map(([i, v]) => {
            check(i >= 2 && i < Object.keys(t).length && Number.isInteger(i))
            return [Object.keys(t)[i], v]
          }),
        ),
      )
      check(
        Math.abs(b.z) <= 600 &&
          Math.abs(b.rx) <= 360 &&
          Math.abs(b.ry) <= 360 &&
          b.density >= 40 &&
          b.density <= 120 &&
          b.size >= 30 &&
          b.size <= 200 &&
          b.head >= 50 &&
          b.head <= 160 &&
          b.bloom >= 0 &&
          b.bloom <= 2 &&
          b.x >= 0 &&
          b.x <= 480 &&
          b.y >= 0 &&
          b.y <= 600 &&
          b.variety >= 0 &&
          b.variety <= 3 &&
          b.mode >= 0 &&
          b.mode <= 2 &&
          b.style >= 0 &&
          b.style <= 2,
      )
      return b
    })
    fill(d.w, o.w)
    fill(d.e, o.e)
    fill(d.p, o.p)
    check(
      d.w.scale >= 30 &&
        d.w.layers >= 1 &&
        d.w.layers <= 3 &&
        d.p.fs >= 12 &&
        d.p.fs <= 60 &&
        d.p.font >= 0 &&
        d.p.font <= 5 &&
        d.p.size >= 0 &&
        d.p.size <= 3 &&
        d.p.spacing >= 1 &&
        d.p.align >= 0 &&
        d.p.align < 3,
    )
    const within = (values: object, max: Record<string, number>) =>
      Object.entries(values).every(([k, v]) => !(k in max) || (v >= 0 && v <= max[k]))
    check(
      within(d.w, {
        shape: 8,
        mat: 5,
        pat: 5,
        edge: 3,
        ribbon: 7,
        bow: 5,
        charm: 6,
        metal: 2,
        tag: 4,
        scale: 200,
        tail: 140,
        bs: 150,
        width: 160,
        size: 117,
      }),
    )
    check(
      within(d.e, { flap: 2, liner: 4, symbol: 3 }) &&
        within(d.p, { layout: 4, border: 5, texture: 3, frame: 2, spacing: 2 }),
    )
    if (o.p.decals) {
      check(Array.isArray(o.p.decals) && o.p.decals.length <= 60)
      d.p.decals = o.p.decals.map((a: Deco) => {
        check(within(a, { kind: 7, side: 1, size: 230 }))
        return fill({ x: 0, y: 0, side: 0, kind: 0, size: 1 }, a)
      })
    }
    if (o.p.draw) {
      check(Array.isArray(o.p.draw) && o.p.draw.length <= 200)
      d.p.draw = o.p.draw.map((a: Ink) => {
        check(
          colorOK(a.c) &&
            Array.isArray(a.pts) &&
            a.pts.every((v) => Number.isFinite(v) && Math.abs(v) <= 1000),
        )
        return { side: a.side === 1 ? 1 : 0, c: a.c, pts: a.pts }
      })
    }
    return o.v === 1 ? migrate({ ...d, v: 1 }) : d
  } catch {
    return null
  }
}
export function read<T>(k: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('mf-' + k) || 'null') ?? fallback
  } catch {
    return fallback
  }
}
let timer = 0
export const notify = (toast: string) => {
  clearTimeout(timer)
  use.setState({ toast })
  timer = window.setTimeout(() => use.setState({ toast: '' }), 3300)
}
export const saveLocal = (key: string, v: unknown) => {
  try {
    localStorage.setItem('mf-' + key, JSON.stringify(v))
    return true
  } catch {
    notify(en.storageUnavailableDownloadAnImageOr)
    return false
  }
}
type Saved = { date: number; d: Design }
type Store = {
  d: Design
  sel: string
  step: number
  tip: number
  toast: string
  past: Design[]
  future: Design[]
  saved: Saved[]
  favorites: number[]
  recent: string[]
  set: (s: Partial<Store>) => void
  edit: (s: Partial<Design>, live?: boolean) => void
  change: (s: Partial<Stem>, live?: boolean) => void
  add: (k: number, point?: { x: number; y: number }) => void
  undo: (redo?: boolean) => void
  store: () => void
  start: (d: Design) => void
}
export const use = create<Store>((set, get) => ({
  d: migrate(read('draft', fresh())),
  saved: read<Saved[]>('saved', []).map((s) => ({ ...s, d: migrate(s.d) })),
  favorites: read('favorites', []),
  recent: read('recent', []),
  sel: '',
  step: 0,
  past: [],
  future: [],
  toast: '',
  tip: -1,
  set,
  edit: (s, live = false) => {
    const { d, past } = get()
    set({ d: { ...d, ...s }, ...(live ? {} : { past: [...past.slice(-49), d], future: [] }) })
  },
  change: (s, live) => {
    const { d, edit, sel } = get()
    edit({ items: d.items.map((b) => (b.id === sel ? { ...b, ...s } : b)) }, live)
  },
  add: (k, pt) => {
    const { d, edit } = get()
    if (d.items.length >= 40) return notify(en.text40StemsAlreadyRemoveAStem)
    const b = seat({ ...stem(k, d.items.length), ...pt }, d.items, !!pt)
    edit({ items: [...d.items, b] })
    set({ sel: b.id, step: 0 })
  },
  undo: (redo = false) => {
    const { d, past, future } = get()
    const [a, b] = redo ? [future, past] : [past, future]
    if (a.length)
      set({
        d: a.at(-1)!,
        [redo ? 'future' : 'past']: a.slice(0, -1),
        [redo ? 'past' : 'future']: [...b, d],
      })
  },
  store: () => {
    const { d, saved } = get()
    const next = [{ d, date: Date.now() }, ...saved.filter((s) => s.d.id !== d.id)]
    if (saveLocal('saved', next)) {
      set({ saved: next })
      notify(en.saved)
    }
  },
  start: (d) => set({ d, past: [], future: [], sel: '', step: 0 }),
}))
use.subscribe((s, prev) => {
  for (const k of ['d', 'favorites', 'recent'] as const)
    if (s[k] !== prev[k]) saveLocal(k === 'd' ? 'draft' : k, s[k])
})
