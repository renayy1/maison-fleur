import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const tau = Math.PI * 2,
  D = Math.PI / 180,
  phi = 2.39996323
export const { sin, cos, pow, sqrt } = Math
export const noise = (n: number) => {
  const t = sin(n * 43.586 + 913.127) * 13851.58
  return t - Math.floor(t)
}
export function mix(c: string, b: string, t: number) {
  return '#' + new T.Color(c).lerp(new T.Color(b), t).getHexString()
}
export const tint = (c: string, t: number) => mix(c, t > 0 ? '#fff5dd' : '#490e22', Math.abs(t))
export const place = (p = V(), rot = [0, 0, 0], size = [1, 1, 1]) =>
  new T.Matrix4().compose(
    p,
    new T.Quaternion().setFromEuler(new T.Euler(rot[0], rot[1], rot[2], 'ZXY')),
    V(...size),
  )
export const at = (x = 0, y = 0, z = 0) => new T.Matrix4().makeTranslation(x, y, z)
export const turn = (a: number) => new T.Matrix4().makeRotationZ(a)
export const scale = (s: number) => new T.Matrix4().makeScale(s, s, s)
export const axis = (x = 0) => new T.Matrix4().makeRotationX(x)
export const join = (...args: T.Matrix4[]) => args.reduce((a, b) => a.multiply(b), new T.Matrix4())
export function surface(w: number, h: number, fn: (u: number, v: number) => number[]) {
  const vertices: number[] = [],
    colors: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  for (let j = 0; j <= h; j++)
    for (let i = 0; i <= w; i++) {
      const u = i / w,
        v = j / h,
        [x, y, z, r = 1, g = r, b = r] = fn(u, v)
      vertices.push(x, y, z)
      colors.push(r, g, b)
      uv.push(u, v)
      const a = (w + 1) * j + i
      if (i < w && j < h) indices.push(a, a + 1, a + w + 1, a + 1, a + w + 2, a + w + 1)
    }
  const geo = new T.BufferGeometry()
  for (const [name, data, n] of [
    ['position', vertices, 3],
    ['color', colors, 3],
    ['uv', uv, 2],
  ] as const)
    geo.setAttribute(name, new T.Float32BufferAttribute(data, n))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
export function fabric(draw: (ctx: CanvasRenderingContext2D, n: number) => void, n = 256) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = n
  const ctx = canvas.getContext('2d')!
  draw(ctx, n)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
function veins(leaf = false) {
  return fabric((ctx, n) => {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, n, n)
    if (leaf) {
      ctx.strokeStyle = '#b6b8a0'
      ctx.lineWidth = 2
      for (const s of [-1, 1])
        for (let i = 0; i < 10; i++) {
          ctx.beginPath()
          ctx.moveTo(128, i * 25 + 60)
          ctx.quadraticCurveTo(128 + s * 73, i * 25 + 37, 128 + s * 128, i * 25)
          ctx.stroke()
        }
      ctx.fillStyle = '#e4daba'
      ctx.fillRect(125, 0, 6, 256)
    } else {
      for (let i = 0; i < 150; i++) {
        const x = n * noise(i)
        ctx.strokeStyle = `rgba(124,48,68,${noise(i + 1) * 0.13})`
        ctx.lineWidth = 0.18 + noise(i + 77) * 1.35
        ctx.beginPath()
        ctx.moveTo(128 + (x - 128) * 0.54, n)
        ctx.bezierCurveTo(x, 190, x * 0.9 + 12, 105, x, noise(i + 31) * 110)
        ctx.stroke()
      }
    }
    for (let i = 0; i < 4700; i++) {
      ctx.fillStyle = `rgba(68,29,24,${noise(i + 31) * 0.1})`
      ctx.fillRect(noise(i) * n, noise(i + 222) * n, 1, 2)
    }
  })
}
type MaterialOptions = T.MeshStandardMaterialParameters
// Several arrangements can be visible at once, including a preview and the
// editor. Only the last owner may dispose a shared GPU resource.
type Product = T.Texture | T.MeshStandardMaterial | T.BufferGeometry
const library = new Map<string, { value: Product; users: number }>()
const owners = new WeakMap<Product, string>()
function retain<P extends Product>(key: string, make: () => P): P {
  let record = library.get(key)
  if (!record) {
    const value = make()
    record = { value, users: 0 }
    library.set(key, record)
    owners.set(value, key)
  }
  record.users++
  return record.value as P
}
function relinquish(value: Product) {
  const key = owners.get(value)
  if (key) {
    const record = library.get(key)!
    if (--record.users > 0) return
    library.delete(key)
    owners.delete(value)
  }
  value.dispose()
}
export class Kit {
  geometry = new Map<string, T.BufferGeometry>()
  materials = new Map<string, T.MeshStandardMaterial>()
  maps = new Map<string, T.Texture>()
  low: boolean
  style: number
  opacity: number
  constructor(low = false, style = 0, opacity = 100) {
    this.low = low
    this.style = style
    this.opacity = opacity / 100
  }
  shape(key: string, make: () => T.BufferGeometry) {
    if (!this.geometry.has(key))
      this.geometry.set(
        key,
        key === 'ball' || key.startsWith('petal:') ? retain('geo:' + this.low + key, make) : make(),
      )
    return this.geometry.get(key)!
  }
  texture(key: string, make: () => T.Texture) {
    if (!this.maps.has(key))
      this.maps.set(key, key === 'leaf' || key === 'petal' ? retain('map:' + key, make) : make())
    return this.maps.get(key)!
  }
  mat(c: string, kind = 'matte', params: MaterialOptions = {}) {
    const key = c + kind
    if (!this.materials.has(key)) {
      const petal = kind === 'petal',
        leaf = kind === 'leaf',
        gloss = kind === 'pearl' || kind === 'metal'
      const common: MaterialOptions = {
        color: this.style === 1 && petal ? '#fff6e7' : c,
        side: T.DoubleSide,
        vertexColors: petal || leaf || kind === 'fold',
        roughness: gloss ? 0.27 : kind === 'satin' ? 0.46 : 0.77,
        metalness: kind === 'metal' ? 0.52 : kind === 'pearl' ? 0.18 : 0,
        transparent: this.opacity < 1,
        opacity: this.opacity,
        ...params,
      }
      if ((petal || leaf) && this.style !== 2) common.map = this.texture(kind, () => veins(leaf))
      const create = () =>
        !this.low && this.style === 0 && (petal || kind === 'satin' || kind === 'velvet')
          ? new T.MeshPhysicalMaterial({
              ...common,
              sheen: kind === 'velvet' ? 0.65 : 0.28,
              sheenColor: new T.Color(c).lerp(new T.Color('#fff3db'), 0.3),
              sheenRoughness: 0.7,
            })
          : new T.MeshStandardMaterial(common)
      const m =
        Object.keys(params).length === 0
          ? retain(['mat', this.low, this.opacity, this.style, key].join('/'), create)
          : create()
      if (this.style === 1 && petal) m.wireframe = true
      this.materials.set(key, m)
    }
    return this.materials.get(key)!
  }
  dispose() {
    this.geometry.forEach(relinquish)
    this.materials.forEach(relinquish)
    this.maps.forEach(relinquish)
    this.geometry.clear()
    this.maps.clear()
    this.materials.clear()
  }
}
type Piece = {
  mat: T.Material
  geo: T.BufferGeometry
  transforms: T.Matrix4[]
  colors: T.Color[]
  pivots: number[]
  sizes: (T.Matrix4 | undefined)[]
}
export class Batch {
  parts = new Map<string, Piece>()
  constructor(public kit: Kit) {}
  put(
    geo: T.BufferGeometry,
    mat: T.Material,
    m = new T.Matrix4(),
    c = '#ffffff',
    opening = 0,
    dimensions?: T.Matrix4,
  ) {
    const key = geo.uuid + mat.uuid
    if (!this.parts.has(key))
      this.parts.set(key, { mat, geo, transforms: [], colors: [], pivots: [], sizes: [] })
    const row = this.parts.get(key)!
    row.transforms.push(m)
    row.colors.push(new T.Color(c))
    row.pivots.push(opening)
    row.sizes.push(dimensions)
  }
  ball(m: T.Matrix4, c: string, r: number, ry = r, rz = r, kind = 'matte') {
    const geo = this.kit.shape(
      'ball',
      () => new T.SphereGeometry(1, this.kit.low ? 7 : 16, this.kit.low ? 5 : 12),
    )
    this.put(geo, this.kit.mat('#ffffff', kind), join(m, new T.Matrix4().makeScale(r, ry, rz)), c)
  }
  tube(points: T.Vector3[], r: number, c: string, m = new T.Matrix4(), kind = 'matte', end = 1) {
    const curve = new T.CatmullRomCurve3(points)
    const n = this.kit.low ? 6 : 14
    const geo = this.kit.shape('tube' + JSON.stringify([points, r, end]), () => {
      const g = new T.TubeGeometry(curve, n, r, this.kit.low ? 5 : 9, false)
      if (end !== 1) {
        const p = g.getAttribute('position'),
          uv = g.getAttribute('uv')
        for (let i = 0; i < p.count; i++) {
          const t = uv.getX(i),
            v = V()
              .fromBufferAttribute(p, i)
              .lerp(curve.getPointAt(t), t * (1 - end))
          p.setXYZ(i, v.x, v.y, v.z)
        }
      }
      return g
    })
    this.put(geo, this.kit.mat('#ffffff', kind), m, c)
  }
  finish() {
    const g = new T.Group()
    // Join unique branch tubes per stem. Repeated florets, grains, and petals
    // keep their instance buffers so opening a bud only changes its transforms.
    const groups = new Map<string, Piece[]>()
    for (const piece of this.parts.values()) {
      if (piece.geo instanceof T.TubeGeometry && piece.transforms.length === 1) {
        if (!groups.has(piece.mat.uuid)) groups.set(piece.mat.uuid, [])
        groups.get(piece.mat.uuid)!.push(piece)
      }
    }
    for (const tubes of groups.values()) {
      if (tubes.length < 3) continue
      const tmp = tubes.map((row) => {
        this.parts.delete(row.geo.uuid + row.mat.uuid)
        const geo = row.geo.clone().applyMatrix4(row.transforms[0])
        const colors = new Float32Array(geo.getAttribute('position').count * 3)
        for (let i = 0; i < colors.length; i += 3) row.colors[0].toArray(colors, i)
        geo.setAttribute('color', new T.BufferAttribute(colors, 3))
        return geo
      })
      const mat = tubes[0].mat as T.MeshStandardMaterial
      const geo = this.kit.shape('branches' + tmp[0].uuid, () => mergeGeometries(tmp, false))
      const merged = this.kit.mat('#ffffff', 'branches' + mat.uuid, {
        color: mat.color,
        vertexColors: true,
        roughness: mat.roughness,
        metalness: mat.metalness,
      })
      this.put(geo, merged)
      tmp.forEach((part) => part.dispose())
    }
    for (const { mat, geo, transforms, colors, pivots, sizes } of this.parts.values()) {
      const obj = new T.InstancedMesh(geo, mat, transforms.length)
      transforms.forEach((m, i) => {
        obj.setMatrixAt(i, sizes[i] ? join(m, sizes[i]!) : m)
        obj.setColorAt(i, colors[i])
      })
      if (pivots.some(Boolean)) obj.userData.flex = { transforms, pivots, sizes }
      obj.frustumCulled = false
      g.add(obj)
    }
    return g
  }
}
export function release(g: T.Object3D) {
  g.traverse((obj) => {
    if (obj instanceof T.InstancedMesh) obj.dispose()
  })
}
export function flex(g: T.Object3D, closed: number) {
  for (const obj of g.children) {
    const props = obj.userData.flex
    if (!props || !(obj instanceof T.InstancedMesh) || props.last === closed) continue
    props.last = closed
    props.transforms.forEach((m: T.Matrix4, i: number) => {
      const swing = closed * props.pivots[i]
      const oriented = swing ? join(m, axis(swing)) : m
      obj.setMatrixAt(i, props.sizes[i] ? join(oriented, props.sizes[i]) : oriented)
    })
    obj.instanceMatrix.needsUpdate = true
  }
}
export type Form =
  | 'rose'
  | 'ruffle'
  | 'point'
  | 'oval'
  | 'ray'
  | 'notch'
  | 'blade'
  | 'leaf'
  | 'iris'
  | 'flag'
  | 'lily'
  | 'star'
  | 'cup'
  | 'ruff'
  | 'fan'
  | 'bell'
  | 'ivy'
  | 'lotus'
  | 'crush'
  | 'lip'
  | 'orchid'
  | 'spade'
  | 'wing'
  | 'round'
  | 'sickle'
  | 'split'
export function blade(kit: Kit, shape: Form, curve = 0, variant = 0, tiny = false) {
  const key = 'petal:' + [shape, curve, variant, tiny].join(':')
  const cuts = shape === 'split' || shape === 'ruffle' || shape === 'crush' || shape === 'ruff'
  const leaf = ['leaf', 'ivy', 'split', 'spade', 'round', 'blade'].includes(shape)
  const fine = !kit.low && !tiny
  return kit.shape(key, () =>
    surface(
      cuts ? (fine ? 36 : 16) : fine ? 22 : tiny && kit.low ? 5 : 10,
      cuts ? (fine ? 20 : 9) : fine ? 18 : tiny && kit.low ? 4 : 8,
      (u, v) => {
        const s = u * 2 - 1,
          edge = Math.abs(s),
          a = Math.max(0.0001, sin(Math.PI * v)),
          lobe = Math.max(0.0001, sin(v * 1.934))
        const n = variant * 3.1 + shape.length,
          h = sin(7 * s + n) + 0.41 * sin(16 * s - n) + 0.26 * sin(s * 31 + 7 * n)
        let profile = pow(lobe, 0.95),
          tip = 0.24,
          cup = 0.17,
          pleat = 0.014,
          twist = 0.05,
          notch = 0,
          curl = curve
        switch (shape) {
          case 'rose':
            profile = pow(lobe, 0.73)
            tip = 0.36
            cup = 0.26
            curl -= 0.1
            twist = 0.16
            pleat = 0.023
            break
          case 'cup':
            profile = pow(lobe, 0.55)
            tip = 0.3
            cup = 0.38
            curl += 0.17
            break
          case 'point':
            profile = pow(a, 0.84)
            tip = 0
            cup = 0.27
            break
          case 'star':
            profile = pow(a, 0.88)
            tip = 0
            cup = 0.09
            break
          case 'sickle':
            profile = pow(a, 0.62)
            tip = 0.06
            twist = 0.56
            cup = 0.29
            break
          case 'lotus':
            profile = pow(a, 0.68)
            tip = 0.04
            cup = 0.36
            curl += 0.18
            break
          case 'ray':
            profile = pow(lobe, 0.68)
            tip = 0.12
            cup = 0.04
            pleat = 0.005
            break
          case 'lily':
            profile = pow(a, 0.71)
            tip = 0
            pleat = 0.038
            curl -= 0.44
            break
          case 'notch':
            notch = 0.16 * Math.exp(-s * s * 35)
            tip = 0.3
            cup = 0.09
            break
          case 'crush':
          case 'ruffle':
          case 'ruff':
            profile = pow(lobe, 1.2)
            pleat = shape === 'ruff' ? 0.14 : shape === 'crush' ? 0.06 : 0.085
            tip = shape === 'ruff' ? 0.08 : 0.2
            twist = 0.16
            break
          case 'fan':
            profile = pow(v, 0.71)
            tip = 0.15
            pleat = 0.036
            cup = 0.07
            break
          case 'bell':
            profile = 0.5 + 0.26 * sin(v * 3.6)
            tip = 0.1
            cup = 0.32
            curl -= 0.24
            break
          case 'flag':
            profile = pow(lobe, 0.54)
            tip = 0.38
            cup = 0.04
            twist = 0.23
            pleat = 0.046
            break
          case 'iris':
            profile = pow(v, 1.23)
            tip = 0.29
            pleat = 0.08
            curl -= 0.6
            break
          case 'lip':
            profile = 0.36 + v * 0.5
            tip = 0.17
            pleat = 0.056
            cup = 0.4
            curl -= 0.35
            break
          case 'orchid':
            profile = pow(lobe, 0.86)
            tip = 0.4
            twist = 0.13
            cup = 0.12
            break
          case 'leaf':
          case 'blade':
          case 'ivy':
          case 'split':
          case 'spade':
          case 'round':
            profile = pow(a, shape === 'blade' ? 1.05 : shape === 'round' ? 0.42 : 0.82)
            if (shape === 'ivy') profile *= 0.81 + 0.8 * pow(Math.max(0, cos(17 * v - 6)), 5)
            if (shape === 'split')
              profile *= 1 - 0.84 * pow(Math.max(0, cos(33 * v + edge * 3 + s * 0.9)), 6)
            if (shape === 'spade' || shape === 'split') profile *= 1 + 0.6 * cos(v * 3)
            tip = 0
            cup = 0.1
            pleat = 0.005
            twist = 0.1
            break
        }
        const irregular = leaf ? 0 : 0.023
        const x = s * (0.012 + 0.988 * profile) + twist * v * v * (0.7 + sin(n))
        const y =
          v * (1 - (tip * (1 - sqrt(Math.max(0, 1 - s * s))) + notch) * v * v) + h * pleat * 0.56 * v * v
        const z =
          cup * (leaf ? edge : s * s) * profile * (0.4 + 0.6 * v) +
          curl * v * v * (1.7 * v - 0.7) +
          pleat * h * v * v +
          twist * s * v +
          irregular * sin(v * 6 + n + s * 3)
        const depth = leaf
          ? 0.39 + 0.48 * sin(v * 2.4) + 0.08 * s
          : 0.3 + 0.62 * pow(v, 0.65) + 0.09 * edge + 0.04 * sin(17 * s + n + v * 2)
        const pale = leaf ? 0 : Math.max(0, v - 0.92)
        return [x, y, z, depth + pale, depth * (0.68 + 0.32 * v) + pale, depth * (0.78 + 0.22 * v) + pale]
      },
    ),
  )
}
export function foliage(
  b: Batch,
  m: T.Matrix4,
  c: string,
  len: number,
  w: number,
  form: Form = 'leaf',
  curl = -0.15,
) {
  const k = b.kit
  b.put(
    blade(k, form, curl, 1),
    k.mat('#ffffff', 'leaf'),
    join(m, new T.Matrix4().makeScale(w, len, len * 0.62)),
    c,
  )
  if (!k.low && len > 26)
    b.tube(
      [
        V(0, 0, 0.5),
        V(0, len * 0.4, len * curl * -0.003 + 0.45),
        V(0, len * 0.76, len * curl * 0.213 + 0.42),
        V(0, len * 0.98, len * curl * 0.58),
      ],
      0.55,
      mix(c, '#f1efbb', 0.17),
      m,
      'matte',
      0.16,
    )
}
