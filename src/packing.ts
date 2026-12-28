import * as T from 'three'
import type { Design } from './model'
import { Kit, Batch, surface, at, turn, join, place, scale, tau, V, sin, cos, tint, mix } from './silk'
import { cloth, tag, ornament, bow, extra, writing, extrusion, circle, heartPoints } from './trims'
type W = Design['w']
export type Focus = 'flower' | 'ribbon' | 'charm' | 'tag' | 'vessel' | 'envelope' | 'seal'
export function vessel(b: Batch, w: W) {
  const { shape: q, mat, edge, outer: o, inner, pat } = w
  const c = mat === 0 ? mix(o, '#c08c4b', 0.54) : q === 6 ? mix(o, '#cdede9', 0.72) : o
  const k = b.kit
  const paper = k.texture('paper', () => cloth(pat, w.pattern, mat))
  paper.repeat.set((3 * 100) / w.scale, 100 / w.scale)
  const glass = q === 6,
    ceramic = q === 7
  const outer = k.mat(c, 'fold', {
    vertexColors: q < 3,
    map: paper,
    roughness: glass ? 0.17 : ceramic ? 0.27 : mat === 5 ? 0.42 : 0.84,
    transparent: glass || mat === 3,
    opacity: glass ? 0.34 : mat === 3 ? 0.64 : 1,
    alphaTest: mat === 2 ? 0.25 : 0,
    depthWrite: !glass,
  })
  const lining = k.mat(inner, 'inner', { map: paper, vertexColors: q < 3, roughness: 0.7 })
  const m = join(at(0, -116), scale(w.size / 100))
  if (q < 3) {
    for (let i = 0; i < w.layers; i++) {
      const top = (a: number) =>
        q === 2 ? 139 - 36 * cos(a) : 145 - 62 * cos(a) + 15 * sin(a * 3 + i) + 13 * cos(a * 6 + i * 2)
      const point = (u: number, v: number) => {
        const a = u * tau + i * 1.6
        const p = v < 0.34 ? (v - 0.34) / 0.34 : (v - 0.34) / 0.66
        const pleat = sin(a * (q === 1 ? 27 : 11) + v * 2) + 0.6 * cos(a * 7 + v * 1.3)
        const scallop = edge === 0 ? 0 : edge === 2 ? 5 * sin(a * 54) : 6 * cos(32 * a)
        const y = p < 0 ? p * 117 : p * (top(a) + scallop * p ** 8 + i * 8)
        const r =
          54 -
          i * 4 +
          (p < 0 ? -30 * p : p * (q === 1 ? 149 : q === 2 ? 118 : 132)) +
          pleat * (q === 1 ? 9 : 5) * (0.4 + Math.abs(p)) +
          6 * sin(3 * a + v) * p
        const shade = 0.89 + 0.08 * pleat
        return [r * sin(a), y, r * cos(a) * (q === 1 ? 0.73 : 0.88), shade, shade, shade]
      }
      const g = k.shape('paper' + i, () => surface(192, 23, point))
      b.put(g, i ? lining : outer, m)
      const line = Array.from({ length: 257 }, (_, i) => V(...point(i / 256, 1).slice(0, 3)))
      if (edge !== 0) {
        const piping = k.shape(
          'trim' + i,
          () => new T.TubeGeometry(new T.CatmullRomCurve3(line), 360, edge === 3 ? 2.6 : 1.45, 6),
        )
        b.put(piping, k.mat(tint(inner, 0.36), 'satin'), m)
        if (edge === 3)
          for (let j = 0; j < 120; j++) {
            const [x, y, z] = point(j / 120, 1)
            b.ball(join(m, at(x, y, z)), inner, 2.7, 3.7, 2.7, 'pearl')
          }
      }
    }
  } else if (q === 3) {
    for (let i = 0; i < 4; i++) {
      const g = k.shape('box', () => new T.BoxGeometry(237, 198, 5))
      b.put(g, outer, join(m, new T.Matrix4().makeRotationY((i * Math.PI) / 2), at(0, -10, 116)))
      b.put(
        k.shape('boxrim', () => new T.BoxGeometry(243, 9, 8)),
        lining,
        join(m, new T.Matrix4().makeRotationY((i * Math.PI) / 2), at(0, 85, 116)),
      )
    }
    b.put(
      k.shape('base', () => new T.BoxGeometry(237, 5, 237)),
      outer,
      join(m, at(0, -110)),
    )
  } else if (q < 8) {
    const profile =
      q === 4
        ? [
            [0, -116],
            [121, -116],
            [124, -113],
            [124, 68],
            [126, 71],
            [126, 77],
            [118, 77],
            [118, 48],
            [118, -107],
            [0, -107],
          ]
        : q === 5
          ? [
              [0, -116],
              [93, -116],
              [108, -80],
              [138, 52],
              [129, 55],
              [86, -106],
              [0, -106],
            ]
          : q === 6
            ? [
                [0, -120],
                [70, -120],
                [76, -113],
                [76, -97],
                [60, 10],
                [72, 74],
                [72, 83],
                [68, 83],
                [55, 10],
                [70, -109],
                [0, -109],
              ]
            : [
                [0, -120],
                [67, -120],
                [70, -110],
                [97, -77],
                [101, -52],
                [102, -26],
                [95, 0],
                [73, 30],
                [62, 47],
                [61, 68],
                [69, 76],
                [70, 82],
                [61, 84],
                [54, 66],
                [56, 39],
                [88, 0],
                [92, -50],
                [67, -104],
                [0, -104],
              ]
    const points = profile.map(([x, y]) => new T.Vector2(x, y))
    const geo = k.shape(
      'vase',
      () => new T.LatheGeometry(ceramic ? new T.SplineCurve(points).getPoints(110) : points, 88),
    )
    const mat2 = k.mat(c, 'wall', {
      map: paper,
      roughness: outer.roughness,
      opacity: outer.opacity,
      transparent: outer.transparent,
      depthWrite: !glass,
    })
    b.put(geo, mat2, m)
    const rim = join(
      m,
      at(0, q === 5 ? 54 : q === 4 ? 76 : 82, 0),
      new T.Matrix4().makeRotationX(Math.PI / 2),
    )
    circle(
      b,
      rim,
      [0, 0, 0, 0, 124, 135, 70, 66][q],
      q === 5 ? 6 : 2.6,
      glass ? '#d7ecec' : q === 5 ? c : '#d1a75e',
    )
    if (q === 5) {
      for (let i = 0; i < 21; i++) {
        const r = 97 + i * 1.92
        const points = Array.from({ length: 181 }, (_, j) => {
          const a = (tau * j) / 180,
            rad = r + 3 * sin(a * 24 + Math.PI * i)
          return V(rad * sin(a), i * 8 - 109, rad * cos(a))
        })
        b.put(
          k.shape('weave' + i, () => new T.TubeGeometry(new T.CatmullRomCurve3(points), 190, 3.9, 6)),
          k.mat(tint(c, i % 2 ? 0.11 : -0.1)),
          m,
        )
      }
      for (let i = 0; i < 48; i++)
        b.tube(
          [V(0, -112, 96), V(0, -11, 121), V(0, 52, 136)],
          3.5,
          c,
          join(m, new T.Matrix4().makeRotationY((i * tau) / 48)),
        )
      b.put(
        k.shape(
          'handle',
          () =>
            new T.TubeGeometry(
              new T.CatmullRomCurve3(
                Array.from({ length: 31 }, (_, i) =>
                  V(133 * cos((i * Math.PI) / 30), 50 + 244 * sin((i * Math.PI) / 30), -28),
                ),
              ),
              72,
              7,
              9,
            ),
        ),
        k.mat(tint(c, -0.11)),
        m,
      )
    }
  }
}
function seal(b: Batch, e: Design['e'], m: T.Matrix4) {
  const c = e.wax,
    high = tint(c, 0.28)
  const pts = Array.from({ length: 96 }, (_, i) => {
    let a = (i * tau) / 96,
      r = 36 + 2 * cos(a * 7) + 1.6 * sin(3 * a)
    return [sin(a) * r, cos(a) * r]
  })
  extrusion(b, pts, 7, c, m)
  circle(b, join(m, at(0, 0, 8)), 29, 3, tint(c, 0.13))
  if (e.symbol === 3) writing(b, join(m, at(0, 0, 10)), e.initial, 49, 56, high, false)
  if (e.symbol === 2) extrusion(b, heartPoints(17), 3, high, join(m, at(0, 0, 8)))
  if (e.symbol === 1)
    for (let i = 0; i < 11; i++) {
      const t = join(m, turn(2.4 * i), at(0, i * 1.43, 12 - i * 0.12))
      b.ball(t, high, 4 + i * 0.75, 4, 2.5, 'satin')
    }
  if (e.symbol === 0)
    for (const j of [-1, 1]) {
      b.tube(
        [V(), V(17 * j, 12), V(j * 19, 1), V(), V(j * 10, -16)],
        2.4,
        high,
        join(m, at(0, 0, 11)),
        'satin',
      )
      b.ball(join(m, at(0, 0, 12)), high, 5)
    }
}
export function packing(d: Design, focus?: Focus) {
  const { w, e } = d,
    k = new Kit(),
    b = new Batch(k),
    c = e.color
  if (focus === 'envelope') {
    const m = at()
    const geo = k.shape('envelope', () => new T.BoxGeometry(386, 249, 12, 2, 2, 2))
    b.put(geo, k.mat(c), m)
    for (const j of [-1, 1])
      extrusion(
        b,
        [
          [192 * j, 124],
          [0, 0],
          [192 * j, -124],
        ],
        1,
        tint(c, 0.09),
        at(0, 0, 6),
      )
    extrusion(
      b,
      [
        [-192, -123],
        [0, 5],
        [192, -123],
      ],
      1,
      tint(c, 0.23),
      at(0, 0, 8),
    )
    const flap = Array.from({ length: 91 }, (_, i) => {
      const x = i / 45 - 1
      return [
        x * 192,
        124 -
          (e.flap === 1 ? 155 * (1 - x * x) : 154 * (1 - Math.abs(x))) +
          (e.flap === 2 ? 3 * sin(x * 81) : 0),
      ]
    })
    const face = k.shape(
      'flap',
      () =>
        new T.ExtrudeGeometry(new T.Shape(flap.map(([x, y]) => new T.Vector2(x, y))), {
          depth: 2,
          bevelSize: 1,
          bevelThickness: 1,
        }),
    )
    const map = k.texture('liner', () => cloth([0, 4, 1, 2, 5][e.liner], tint(c, -0.3)))
    map.repeat.set(0.007, 0.007)
    b.put(face, k.mat(c, 'liner', { map }), at(0, 0, 11))
    if (e.tie) {
      b.put(
        k.shape('tie', () => new T.BoxGeometry(16, 254, 30)),
        k.mat(w.c, 'satin'),
      )
      b.put(
        k.shape('across', () => new T.BoxGeometry(389, 16, 30)),
        k.mat(w.c, 'satin'),
        at(0, -25),
      )
    }
    seal(b, e, at(0, -21, 17))
    writing(b, at(0, -86, 17), e.name || d.p.to, 231, 148)
  } else if (focus === 'seal') seal(b, e, at())
  else if (focus === 'ribbon') bow(b, w, at(0, 40, 0))
  else if (focus === 'tag') tag(b, w, at())
  else if (focus === 'charm') ornament(b, w, at())
  else {
    vessel(b, w)
    if (!focus) {
      const size = w.size / 100,
        band = [52, 48, 52, 121, 126, 126, 66, 102, 24][w.shape] * size
      const t = join(at(0, -116 - w.pos, band + 3), turn((-w.tilt * Math.PI) / 180))
      if (w.shape === 3) {
        for (const j of [-1, 1]) {
          b.put(
            k.shape('frontstrip', () => new T.BoxGeometry(244 * size, (24 * w.width) / 100, 4)),
            k.mat(w.c, 'satin'),
            at(0, -116 - w.pos, j * band),
          )
          b.put(
            k.shape('sidestrip', () => new T.BoxGeometry(4, (24 * w.width) / 100, 244 * size)),
            k.mat(w.c, 'satin'),
            at(j * band, -116 - w.pos, 0),
          )
        }
      }
      bow(b, w, t, w.shape === 3 ? 0 : band)
      if (w.tag) {
        b.tube([V(0, 0, 16), V(36, -33, 26), V(71, -34, 34)], 1.1, w.string, t)
        tag(b, w, join(t, at(81, -62, 36), turn(0.3), scale(0.86)))
      }
      if (w.charm) {
        b.tube(
          [V(0, 0, 25), V(-20, -30, 27), V(-8, -48, 33)],
          1.4,
          ['#dba250', '#d6d7d9', '#dc9585'][w.metal],
          t,
          'metal',
        )
        ornament(b, w, join(t, at(-8, -60, 33), turn(-0.23), scale(0.82)))
      }
    }
  }
  const g = b.finish()
  if (focus === 'vessel') g.position.y = w.shape === 5 ? 32 : 94
  return { kit: k, g }
}
