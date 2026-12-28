import * as T from 'three'
import {
  Kit,
  Batch,
  blade,
  surface,
  foliage,
  fabric,
  at,
  axis,
  turn,
  join,
  place,
  scale,
  phi,
  tau,
  V,
  sin,
  cos,
  tint,
  mix,
  noise,
} from './silk'
import type { Design, Stem } from './model'
type W = Design['w']
type M = T.Matrix4
export function cloth(pattern: number, c: string, material = 1, zoom = 100) {
  return fabric((ctx, n) => {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, n, n)
    ctx.fillStyle = c
    ctx.strokeStyle = c
    ctx.globalAlpha = 0.38
    const step = 64
    for (let i = 0; i <= 8; i++) {
      if (pattern === 1) {
        ctx.fillRect(i * step, 0, step / 2, n)
        ctx.fillRect(0, i * step, n, step / 2)
      }
      if (pattern === 2) ctx.fillRect(i * step, 0, step / 3, n)
      for (let j = 0; j <= 8; j++) {
        ctx.save()
        ctx.translate(i * step + (j % 2) * step * 0.5, j * step)
        if (pattern === 3) {
          ctx.beginPath()
          ctx.arc(0, 0, 5, 0, tau)
          ctx.fill()
        }
        if (pattern === 4) {
          ctx.lineWidth = 2
          for (let l = 0; l < 6; l++) {
            ctx.beginPath()
            ctx.ellipse(0, -9, 5, 8, 0, 0, tau)
            ctx.stroke()
            ctx.rotate(tau / 6)
          }
        }
        if (pattern === 5) {
          ctx.beginPath()
          ctx.moveTo(0, 14)
          ctx.bezierCurveTo(-35, -10, -8, -16, 0, -5)
          ctx.bezierCurveTo(9, -16, 35, -10, 0, 14)
          ctx.fill()
        }
        if (material === 2) {
          ctx.lineWidth = 4
          ctx.globalAlpha = 0.66
          for (let l = 0; l < 6; l++) {
            ctx.beginPath()
            ctx.ellipse(0, -17, 8, 14, 0, 0, tau)
            ctx.stroke()
            ctx.rotate(tau / 6)
          }
        }
        ctx.restore()
      }
    }
    if (material === 4) {
      ctx.fillStyle = '#664e3f'
      ctx.font = 'bold 32px Georgia'
      ctx.fillText('La Gazette des Fleurs', 22, 45)
      ctx.fillRect(20, 55, 465, 2)
      ctx.font = '14px Georgia'
      for (let i = 0; i < 22; i++)
        for (let j = 0; j < 3; j++)
          ctx.fillText(
            [
              'Jardin de minuit, rose',
              'un bouquet de soie, la',
              'lettre du printemps.',
              'Paris au petit matin.',
            ][(i + j) % 4],
            21 + j * 160,
            82 + i * 19,
          )
    }
    if (material === 6) {
      ctx.fillStyle = '#38302b'
      for (let i = 0; i < 100; i++) ctx.fillRect(0, i * 6, n, 2)
    }
    for (let i = 0; i < 25000; i++) {
      ctx.fillStyle = `rgba(70,45,31,${noise(i) * 0.37})`
      ctx.fillRect(noise(i + 42) * n, noise(i + 87) * n, 1.5, 1.4)
    }
    if (material === 2) {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.globalAlpha = 0.92
      for (let i = 0; i < 32; i++)
        for (let j = 0; j < 32; j++) {
          ctx.beginPath()
          ctx.fillStyle = '#000'
          ctx.arc(i * 16, j * 16, 5, 0, tau)
          ctx.fill()
        }
    }
  }, 512)
}
export function extrusion(b: Batch, points: number[][], thick: number, c: string, m: M, metal = false) {
  const s = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
  s.closePath()
  const geo = b.kit.shape(
    'shape' + JSON.stringify([points, thick]),
    () =>
      new T.ExtrudeGeometry(s, {
        depth: thick,
        bevelEnabled: true,
        bevelSize: Math.min(0.7, thick * 0.35),
        bevelThickness: thick * 0.31,
        bevelSegments: 3,
      }),
  )
  b.put(geo, b.kit.mat(c, metal ? 'metal' : 'matte'), m)
}
export function heartPoints(r: number) {
  return Array.from({ length: 60 }, (_, i) => {
    const t = (i * tau) / 60
    return [r * sin(t) ** 3, (r * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t))) / 16]
  })
}
export function circle(b: Batch, m: M, r: number, width: number, c: string) {
  b.put(
    b.kit.shape('tor' + r + ',' + width, () => new T.TorusGeometry(r, width, 8, 48)),
    b.kit.mat(c, 'metal'),
    m,
  )
}
export function writing(
  b: Batch,
  m: M,
  text: string,
  w: number,
  h: number,
  color = '#732434',
  script = true,
) {
  const key = 'letter' + text + color
  const map = b.kit.texture(key, () =>
    fabric((ctx, n) => {
      ctx.fillStyle = color
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `${script ? 152 : 317}px "${script ? 'Pinyon Script' : 'Cormorant Garamond'}",Georgia`
      const lines = text.length > 15 ? [text.slice(0, 15), text.slice(15)] : [text]
      lines.forEach((l, i) =>
        ctx.fillText(l, n / 2, n / 2 + (lines.length === 2 ? i * 165 - 72 : 0), n * 0.93),
      )
    }, 512),
  )
  b.put(
    b.kit.shape('print' + w + ',' + h, () => new T.PlaneGeometry(w, h)),
    b.kit.mat('#ffffff', key, { map, alphaTest: 0.18, transparent: true, depthWrite: false }),
    m,
  )
}
function cherries(b: Batch, m: M, c: string) {
  for (const j of [-1, 1]) {
    b.tube([V(5, 41, 0), V(5 + j * 13, 14, 0), V(j * 19, -11, 0)], 1.6, '#697337', m)
    b.ball(join(m, at(j * 20, -14, j * 5)), c, 20, 19, 19, 'pearl')
  }
  foliage(b, join(m, at(5, 39, 0), turn(-1.9)), '#5b784f', 35, 10)
}
export function ornament(b: Batch, w: W, m: M) {
  const c = ['#dba250', '#d6d7d9', '#dc9585'][w.metal],
    k = w.charm
  if (!k) return
  circle(b, join(m, at(0, 16, 0)), 4, 1.5, c)
  if (k === 1) extrusion(b, heartPoints(16), 4, c, m, true)
  if (k === 2) {
    b.ball(m, c, 14, 19, 5, 'metal')
    circle(b, join(m, at(0, 0, 2.7), new T.Matrix4().makeScale(0.75, 1, 1)), 16, 1.2, tint(c, 0.36))
    extrusion(b, heartPoints(7), 1, tint(c, -0.24), join(m, at(0, 0, 5)), true)
  }
  if (k === 3) {
    circle(b, join(m, at(0, 5, 0)), 8.8, 2.55, c)
    b.tube([V(0, -4), V(0, -15), V(0, -29)], 2.3, c, m, 'metal')
    for (const y of [-20, -26]) b.tube([V(0, y), V(4, y), V(8, y)], 1.7, c, m, 'metal')
  }
  if (k === 4) {
    b.ball(m, '#ffeeda', 11, 15, 11, 'pearl')
    b.ball(join(m, at(0, 12)), c, 7, 4, 7, 'metal')
  }
  if (k === 5) cherries(b, join(m, scale(0.36)), w.c)
  if (k === 6) {
    b.ball(m, c, 16, 16, 2.4, 'metal')
    circle(b, m, 16, 1.45, c)
    writing(b, join(m, at(0, 0, 2.6)), w.initial, 32, 34, '#572c1b', false)
  }
}
export function tag(b: Batch, w: W, m: M) {
  const pts =
    w.tag === 1
      ? [
          [-38, -43],
          [38, -43],
          [38, 34],
          [22, 46],
          [-22, 46],
          [-38, 34],
        ]
      : w.tag === 3
        ? heartPoints(48)
        : [
            [-40, -45],
            [40, -45],
            [40, 45],
            [-40, 45],
          ]
  if (w.tag === 2) b.ball(m, w.tc, 48, 43, 2)
  else extrusion(b, pts, 1.8, w.tc, m)
  circle(b, join(m, at(0, w.tag === 3 ? 17 : 33, 2.7)), 3.2, 0.98, '#ba9258')
  writing(b, join(m, at(0, 0, 3.1)), w.text, 72, 75)
  extrusion(b, heartPoints(4.7), 0.5, w.c, join(m, at(0, -23, 3)))
}
export function bow(b: Batch, w: W, m: M, band = 0) {
  const { ribbon: k, c, second, bow: style } = w
  const color = k === 5 ? mix(c, '#fff9e8', 0.66) : c
  const width = (w.width / 100) * (k === 4 ? 0.18 : k === 5 ? 0.42 : 1)
  const mat = k === 2 ? 2 : k === 3 ? 6 : 1
  const tex = b.kit.texture('ribbon', () => cloth(k === 6 ? 1 : 0, k === 6 ? c : second, mat))
  if (k === 6 || k === 3) tex.repeat.set(1, 5)
  const silk = b.kit.mat(k === 6 ? mix(c, '#fff8ed', 0.64) : c, k === 1 ? 'velvet' : 'satin', {
    map: tex,
    alphaTest: k === 2 ? 0.35 : 0,
    roughness: k === 1 ? 0.97 : k === 4 ? 0.9 : 0.46,
  })
  function strip(p: (u: number, v: number) => T.Vector3, matrix: M, length: number, label: string) {
    if (k === 5) {
      for (let j = 0; j < length; j++) {
        const a = p(0.5, j / length)
        b.ball(join(matrix, at(a.x, a.y, a.z)), color, 4.4, 4.4, 4.4, 'pearl')
      }
      return
    }
    const geo = b.kit.shape(label, () =>
      surface(12, Math.max(40, length * 2), (u, v) => p(u, v).toArray()),
    )
    b.put(geo, silk, matrix)
    if (k === 7 || k === 0 || k === 3 || k === 4) {
      for (const j of [0, 1]) {
        const points = Array.from({ length: 32 }, (_, i) => p(j ? 0.966 : 0.034, i / 31))
        b.tube(points, k === 7 ? 3 : 0.47, k === 7 ? second : tint(c, 0.23), matrix, 'satin')
      }
    }
  }
  if (band)
    strip(
      (u, v) => V(band * sin(v * tau), (u - 0.5) * 25 * width, band * (cos(v * tau) - 1)),
      m,
      Math.ceil((tau * band) / 8),
      'band',
    )
  if (style === 5) return
  const origin = join(m, at(0, 0, 8), scale(w.bs / 100))
  for (const j of [-1, 1]) {
    const tail = join(origin, turn(j * 0.06))
    strip(
      (u, t) => {
        const s = (u - 0.5) * width
        const a = 1.07 * sin(t * 5 + j * 0.7)
        return V(
          j * (14 + 57 * t + 17 * sin(6 * t) + w.curve * sin(3 * t) * 0.72) + s * 34 * cos(a),
          ((-t * (j > 0 ? 120 : 145) * w.tail) / 100) * (style === 2 ? 1.35 : 0.92) +
            s * 10 * sin(6 * t) +
            14 * t ** 8 * (1 - 2 * Math.abs(u - 0.5)),
          12 * sin(8 * t) + s * 34 * sin(a) + 2 * cos(6 * s) + 6,
        )
      },
      tail,
      24,
      'tail' + j,
    )
    if (style !== 4)
      for (let i = 0; i < (style === 1 ? 2 : style === 3 ? 5 : 1); i++) {
        const local = join(
          origin,
          at(0, 0, 4 * i),
          turn(j * (style === 3 ? i * 0.63 : i * -0.62)),
          scale(style === 3 ? 0.53 : i ? 0.67 : 1),
        )
        strip(
          (u, t) => {
            const s = (u - 0.5) * width,
              bulge = sin(Math.PI * t),
              y = sin(t * tau)
            return V(
              j * (4 + 87 * bulge + 7 * s * y),
              27 * bulge + y * 18 + s * (15 + 32 * bulge) + 4 * j * bulge,
              5 + 23 * y + 8 * bulge + s * 12 * cos(t * tau) + 3 * sin(u * 8) * bulge,
            )
          },
          local,
          28,
          'loop' + j,
        )
      }
  }
  b.ball(join(origin, at(0, 0, 13)), color, 16, 16 * width + 6, 14, 'satin')
  if (k !== 4 && k !== 5) {
    const knot = b.kit.shape('knot', () =>
      surface(22, 32, (u, v) => {
        const a = v * tau,
          r = 17 + 1.4 * cos(u * tau * 2) + 0.85 * sin(a * 2)
        return [(u - 0.5) * 29, r * (0.41 + width * 0.94) * cos(a), r * sin(a)]
      }),
    )
    b.put(knot, silk, join(origin, at(0, 0, 13), turn(-0.11)))
  }
}
export function extra(s: Stem, small = false) {
  const kit = new Kit(small, s.style, s.opacity),
    b = new Batch(kit),
    { k, petal: c, green } = s
  const g = new T.Group()
  if ([44, 45, 46, 47, 48].includes(k)) {
    const n = k === 45 ? 44 : k === 44 ? 12 : k === 48 ? 15 : 9
    b.tube([V(0, -65), V(-6, 0, 3), V(5, 68, 5)], 2.2, green, new T.Matrix4(), 'matte', 0.38)
    for (let i = 0; i < n; i++) {
      const j = i % 2 ? -1 : 1,
        t = i / n
      const m = join(
        at(-5 + 9 * t * t, -46 + 112 * t, 4),
        new T.Matrix4().makeRotationY(0.54 * sin(i * phi)),
        turn(j * (1.25 - t * 0.7)),
        axis(0.23),
      )
      foliage(
        b,
        m,
        tint(c, (noise(i) - 0.42) * 0.17),
        (k === 45 ? 58 : 53) * (1 - 0.62 * t),
        k === 45 ? 4 : k === 48 ? 7 : k === 44 ? 18 : 17,
        k === 44 ? 'round' : k === 46 ? 'ivy' : k === 48 ? 'blade' : 'leaf',
        -0.24,
      )
    }
  } else if (k === 49) {
    // A heart-shaped blade, with a raised midrib and open fenestrations.
    const matrix = at(0, -60, 0)
    const holes = kit.texture('fenestrations', () =>
      fabric((ctx, n) => {
        ctx.fillStyle = 'white'
        ctx.fillRect(0, 0, n, n)
        ctx.globalCompositeOperation = 'destination-out'
        for (let j of [-1, 1])
          for (let i = 0; i < 5; i++) {
            ctx.beginPath()
            ctx.ellipse(
              n * 0.5 + j * (29 + 4 * sin(4 * i)),
              70 + 28 * i + (j === 1 ? 6 : 0),
              10 + 3 * cos(i),
              3.5,
              -j * 0.65,
              0,
              tau,
            )
            ctx.fill()
          }
      }),
    )
    b.put(
      blade(kit, 'split', 0.08, 1),
      kit.mat(c, 'monstera', { vertexColors: true, map: holes, alphaTest: 0.48 }),
      join(matrix, new T.Matrix4().makeScale(49, 136, 84)),
    )
    b.tube([V(), V(0, 35, 1), V(0, 88, 1.9), V(0, 132, 6.3)], 1.6, tint(c, 0.13), matrix, 'matte', 0.17)
  } else if (k === 50 || k === 55) {
    b.tube([V(-8, -70), V(1, 5), V(16, 82)], 1.5, tint(c, -0.34))
    for (let i = 0; i < (k === 50 ? 120 : 68); i++) {
      const n = k === 50 ? 120 : 68,
        t = i / n,
        s = i % 2 ? 1 : -1
      const matrix = join(
        at(18 * t - 6, 115 * t - 49, 0),
        new T.Matrix4().makeRotationY(k === 50 ? i * phi : 0.05),
        turn(s * (0.66 - t * 0.34)),
      )
      foliage(
        b,
        matrix,
        tint(c, (noise(i) - 0.51) * 0.34),
        k === 50 ? 26 + noise(i) * 24 : 17 + sin(t * 3.1) * 39,
        k === 50 ? 2.4 : 3.7,
        'blade',
        0.08,
      )
    }
  } else if (k === 51 || k === 57) {
    for (let i = 0; i < (k === 57 ? 24 : 5); i++) {
      const a = i * phi
      b.ball(
        k === 51
          ? at(cos(a) * 23, sin(a) * 24, 8 * sin(a * 3))
          : at(53 * cos((tau * i) / 24), 43 * sin((tau * i) / 24), 10 * sin((tau * i) / 12)),
        c,
        k === 51 ? 14 : 6.8,
        undefined,
        undefined,
        'pearl',
      )
    }
  } else if (k === 52) {
    b.ball(at(), tint(c, -0.68), 3, 23, 4)
    for (const j of [-1, 1]) {
      b.tube([V(0, 17), V(6 * j, 30), V(13 * j, 35)], 0.75, '#764844')
      const wing = new Batch(kit)
      for (let i = 0; i < 2; i++) {
        const p = (u: number, v: number) => {
          const a = (u - 0.5) * (i ? 1.48 : 1.21) + (i ? -0.67 : 0.54)
          const r = (i ? 39 : 56) * v * powEdge(u) * (1 + 0.043 * sin(8 * u * Math.PI))
          return V(j * cos(a) * r, sin(a) * r, 3 * sin(v * 4) + v * 7)
        }
        const geo = kit.shape('wing' + j + i, () =>
          surface(32, 12, (u, v) => {
            const a = p(u, v),
              shade = v > 0.89 ? 0.35 : 0.6 + 0.36 * v
            return [a.x, a.y, a.z, shade, shade, shade]
          }),
        )
        wing.put(geo, kit.mat(c, 'fold'))
        for (let l = 1; l <= 6; l++) {
          const t = l / 7
          wing.tube([p(t, 0), p(t, 0.43), p(t, 0.99)], 0.4, tint(c, -0.44))
          const spot = p(t, 0.82)
          wing.ball(at(spot.x, spot.y, spot.z + 0.75), '#fff7d8', 1.75)
        }
      }
      const layer = wing.finish()
      layer.name = 'wing'
      layer.userData.side = j
      g.add(layer)
    }
  } else if (k === 54) {
    for (let i = 0; i < 3; i++) {
      const m = join(at([0, -24, 37][i], [0, -34, 26][i], i * 3), scale(i ? 0.47 : 1))
      extrusion(
        b,
        [
          [0, 47],
          [6, 7],
          [32, 0],
          [6, -7],
          [0, -47],
          [-6, -7],
          [-32, 0],
          [-6, 7],
        ],
        2,
        c,
        m,
        true,
      )
    }
  } else if (k === 56) cherries(b, at(), c)
  g.add(b.finish())
  return { g, kit }
}
const powEdge = (u: number) => 0.21 + 0.79 * Math.pow(Math.max(0.001, sin(u * Math.PI)), 0.32)
