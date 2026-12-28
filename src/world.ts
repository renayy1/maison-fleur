import * as T from 'three'
import { Kit, Batch, at, scale, join, D, V, sin, cos, fabric, release, flex } from './silk'
import { makeFlower, plantStem } from './flowers3'
import { extra, bow } from './trims'
import { packing, type Focus } from './packing'
import { fresh, type Stem, type Design } from './model'
import { flora } from './copy'
import type { View } from './depth'
export type Mode = 'flowers' | 'bouquet' | 'envelope' | 'studio'
type Part = { kit: Kit; g: T.Group }
export type Frame = { d: Design; mode: Mode; focus?: Focus; bloom?: number; play?: boolean }
export function pos(s: Stem) {
  return V(s.x - 240, 300 - s.y, s.z)
}
function buildHead(s: Stem, low: boolean) {
  if (s.k === 53) {
    const k = new Kit(low, s.style, s.opacity),
      b = new Batch(k)
    bow(b, { ...fresh().w, c: s.petal, second: s.center, tail: 60 }, join(at(0, 9), scale(0.6)))
    return { kit: k, g: b.finish() }
  }
  return s.k > 43 ? extra(s, low) : makeFlower(s, low)
}
function holder(s: Stem, studio: boolean) {
  const g = new T.Group()
  g.name = flora[s.k].name
  g.position.copy(studio ? V() : pos(s))
  g.rotation.set(s.rx * D, s.ry * D, -s.rotation * D, 'YXZ')

  return g
}
function mount(p: Part, s: Stem, studio: boolean) {
  const group = holder(s, studio)
  group.add(p.g)
  return group
}
function setupStem(s: Stem, studio: boolean, low: boolean) {
  const part = plantStem(s, studio ? V() : pos(s), studio, low)
  part.g.name = 'Stem'
  return part
}
function closeAt(s: Stem) {
  return [1, 0.5, 0][s.bloom]
}
function pose(group: T.Group, p: Part, s: Stem, open: number, progress = 1) {
  const q = (s.size / 100) * progress
  const flower = s.k < 44
  const width =
    1 -
    (s.k >= 44 || [15, 16, 17, 18, 20, 21, 22, 23, 24, 38, 39, 40, 41, 42, 43].includes(s.k) ? 0 : 0.27) *
      open
  group.scale.set(
    (s.flip ? -1 : 1) * q * width * (s.variety === 1 && s.k !== 9 ? 1.1 : 1),
    q * width,
    q * (s.variety === 2 && s.k !== 9 ? 1.13 : 1),
  )
  if (flower) flex(p.g, open)
}
export function frameSize(f: Frame) {
  if (f.mode === 'envelope') return { size: 470, y: 0, base: -145 }
  if (f.mode !== 'studio') return { size: f.d.items.length > 24 ? 560 : 500, y: 8, base: -242 }
  const k = f.d.items[0].k,
    plant = k < 51
  const dims: Record<Focus, [number, number, number]> = {
    flower: plant ? [302, -43, -175] : [221, 0, -86],
    ribbon: [302, -13, -138],
    charm: [72, -2, -30],
    tag: [149, 0, -54],
    vessel: [528, 0, -145],
    envelope: [507, 0, -152],
    seal: [121, 0, -50],
  }
  const [size, y, base] = dims[f.focus || 'flower']
  return { size, y, base }
}
export function pointCamera(camera: T.OrthographicCamera, f: Frame, v: View, ratio: number) {
  const { size, y } = frameSize(f)
  const w =
    ((size * 100) / v.zoom) *
    (f.mode === 'studio' ? Math.max(1, ratio * 0.91) : Math.max(1, ratio * 1.25))
  camera.left = -w / 2
  camera.right = w / 2
  camera.top = w / ratio / 2
  camera.bottom = -camera.top
  const a = v.az * D,
    e = Math.min(89.99, v.el) * D
  camera.near = 1
  camera.far = 4200
  camera.position.set(1850 * sin(a) * cos(e), 1850 * sin(e) + y, 1850 * cos(a) * cos(e))
  camera.lookAt(0, y, 0)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}
function lighting(index: number) {
  const g = new T.Group()
  const [top, bottom, key, fill, rim, ambient, keyPower]: [
    string,
    string,
    string,
    string,
    string,
    number,
    number,
  ] = (
    [
      ['#fff7ec', '#f3c6bc', '#fff2df', '#ffd2dd', '#fff4e8', 1.39, 2.07],
      ['#ffe3bc', '#dd9a96', '#ffba6f', '#ffbbbb', '#ffe294', 1.11, 2.7],
      ['#efb291', '#b48291', '#ff995c', '#ffa5ab', '#ffc16b', 0.72, 2.15],
      ['#c5d2ff', '#ad8eae', '#aec5ff', '#ffcce3', '#b9f6ff', 1.12, 1.58],
    ] as const
  )[index] as any
  g.add(new T.HemisphereLight(top, bottom, ambient))
  const add = (c: string, p: number, x: number, y: number, z: number) => {
    const a = new T.DirectionalLight(c, p)
    a.position.set(x, y, z)
    g.add(a)
  }
  add(key, keyPower, -5, index === 2 ? 2 : 7, 6)
  add(fill, index === 2 ? 0.45 : 0.78, 6, 2, 4)
  add(rim, 2.16, 4, 5, -7)
  add(top, 0.58, -5, 0, -5)
  return g
}
export class World {
  root = new T.Group()
  model = new T.Group()
  parts = new Map<string, { key: string; part: Part; node: T.Group }>()
  seen = new Set<string>()
  values = new Map<string, { open: number; born: number }>()
  light = -1
  rig = new T.Group()
  shadow: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>
  constructor() {
    this.model.name = 'Maison Fleur'
    this.root.add(this.model)
    const map = fabric((c, n) => {
      const g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2)
      g.addColorStop(0, 'rgba(80,34,31,.36)')
      g.addColorStop(0.33, 'rgba(92,47,38,.17)')
      g.addColorStop(0.73, 'rgba(100,65,53,.035)')
      g.addColorStop(1, 'rgba(100,65,53,0)')
      c.fillStyle = g
      c.fillRect(0, 0, n, n)
    })
    this.shadow = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    )
    this.shadow.rotation.x = -Math.PI / 2
    this.root.add(this.shadow)
  }
  drop(id: string) {
    const a = this.parts.get(id)
    if (a) {
      this.model.remove(a.node)
      release(a.node)
      a.part.kit.dispose()
      this.parts.delete(id)
    }
  }
  get(id: string, key: string, build: () => Part, stem?: Stem, studio = false) {
    this.seen.add(id)
    if (this.parts.get(id)?.key !== key) {
      this.drop(id)
      const part = build(),
        node = stem ? mount(part, stem, studio) : part.g
      node.userData.stem = stem?.id
      this.parts.set(id, { key, part, node })
      this.model.add(node)
    }
    return this.parts.get(id)!
  }
  sync(f: Frame, now = 0) {
    const { mode, focus, d } = f,
      studio = mode === 'studio'
    if (this.light !== d.view.light) {
      this.root.remove(this.rig)
      this.rig = lighting(d.view.light)
      this.root.add(this.rig)
      this.light = d.view.light
    }
    const { size, base } = frameSize(f)
    this.shadow.position.y = base
    this.shadow.scale.set(size * 0.86, size * 0.62, 1)
    this.seen.clear()
    if (mode === 'flowers' || mode === 'bouquet' || (studio && focus === 'flower')) {
      const low = !studio && (d.items.length > 12 || (innerWidth < 700 && d.items.length > 7))
      d.items.forEach((s, i) => {
        const simple = low || (!studio && (s.size < 69 || s.z < -110))
        const key = JSON.stringify([
          s.k,
          s.seed,
          s.petal,
          s.center,
          s.green,
          s.density,
          s.style,
          s.opacity,
          s.head,
          s.variety,
          s.tone,
          s.mode,
          simple,
        ])
        const part = this.get(s.id, key, () => buildHead(s, simple), s, studio)
        const holderPose = holder(s, studio)
        part.node.position.copy(holderPose.position)
        part.node.quaternion.copy(holderPose.quaternion)
        if (s.k < 51) {
          const a = this.get(
            'stem' + s.id,
            JSON.stringify([
              s.k,
              s.green,
              s.x,
              s.y,
              s.z,
              s.length,
              s.curve,
              s.opacity,
              s.rx,
              s.ry,
              s.rotation,
              s.size,
              s.flip,
              s.seed,
              s.head,
              s.style,
              studio,
              low,
            ]),
            () => setupStem(s, studio, low),
          )
          a.node.userData.stem = s.id
        }
        const target = f.bloom === undefined ? closeAt(s) : 1 - f.bloom / 100
        if (!this.values.has(s.id))
          this.values.set(s.id, {
            open: now && f.play ? 1 : target,
            born: now ? now + (f.play ? Math.min(i * 85, 1450) : 0) : -10000,
          })
        pose(part.node, part.part, s, this.values.get(s.id)!.open)
      })
    }
    if (mode !== 'flowers' && !(studio && focus === 'flower')) {
      const model = mode === 'envelope' ? 'envelope' : focus
      this.get('package', JSON.stringify([model, d.w, d.e, d.p.to]), () => packing(d, model))
    }
    for (const id of this.parts.keys())
      if (!this.seen.has(id)) {
        this.drop(id)
        this.values.delete(id)
      }
  }
  motion(f: Frame, t: number, reduce = false) {
    let busy = false
    f.d.items.forEach((s, i) => {
      const a = this.parts.get(s.id),
        val = this.values.get(s.id)
      if (!val || !a) return
      const target = f.bloom === undefined ? closeAt(s) : 1 - f.bloom / 100
      const v = reduce ? 1 : Math.min(1, Math.max(0, t - val.born) / 440)
      const amount = f.play ? v : 0.82 + 0.18 * v
      const growing = Math.abs(target - val.open) > 0.003
      if (growing || v < 1 || !a.node.userData.finished) {
        val.open = growing && !reduce ? val.open + (target - val.open) * 0.17 : target
        pose(a.node, a.part, s, val.open, Math.max(0.001, 1 - (1 - amount) ** 2))
        a.node.userData.finished = !growing && v >= 1
        const stem = this.parts.get('stem' + s.id)
        if (stem) stem.node.visible = v > 0
        busy = true
      }
      if (s.k === 52 && !reduce) {
        for (const wing of a.part.g.children)
          if (wing.name === 'wing')
            wing.rotation.y = wing.userData.side * (0.44 + sin(t * 0.0019 + i) * 0.31)
        busy = true
      }
    })
    return busy
  }
  dispose() {
    for (const id of this.parts.keys()) this.drop(id)
    this.shadow.material.map?.dispose()
    this.shadow.material.dispose()
    this.shadow.geometry.dispose()
    this.root.clear()
  }
}
