import * as T from 'three'
import {
  Batch,
  Kit,
  place,
  at,
  turn,
  axis,
  scale,
  join,
  D,
  tau,
  phi,
  sin,
  cos,
  sqrt,
  surface,
  pow,
  noise,
  tint,
  mix,
  blade,
  foliage,
  V,
  type Form,
} from './silk'
import type { Stem } from './model'
type M = T.Matrix4
type Ring = [Form, number, number, number, number, number, number, number?, number?, number?]
// Profile, petal count, length, half width, lift, basal radius, height, sweep, twist and tip curl.
const patterns: Record<number, Ring[]> = {
  0: [
    ['rose', 6, 48, 34, 18, 9, -9, 17, 12, -0.21],
    ['rose', 6, 48, 33, 33, 8, -5, 24, 16, -0.19],
    ['cup', 5, 44, 29, 42, 7, 1, 33, 21, -0.1],
    ['rose', 5, 39, 22, 59, 5, 3, 32, 21, 0.02],
    ['rose', 5, 33, 16, 71, 4, 6, 36, 34, 0.06],
    ['cup', 4, 29, 11, 82, 3, 9, 54, 38, 0.02],
    ['rose', 3, 22, 8, 86, 1, 13, 68, 36, 0.04],
  ],
  1: [
    ['cup', 8, 51, 33, 19, 11, -11, 13, 12, -0.15],
    ['rose', 8, 48, 27, 39, 9, -6, 18, 18, -0.2],
    ['rose', 10, 42, 21, 50, 7, 1, 15, 23, -0.06],
    ['ruffle', 11, 36, 15, 59, 6, 5, 22, 36],
    ['ruffle', 10, 31, 14, 68, 6, 7, 22, 17],
    ['rose', 8, 28, 12, 77, 3, 9, 25, 34],
    ['rose', 6, 20, 8, 86, 2, 12, 22, 26],
  ],
  2: Array.from({ length: 7 }, (_, i) => [
    i < 2 ? 'cup' : 'ruffle',
    i < 2 ? 8 : 13 - i,
    55 - i * 4,
    35 - i * 3.8,
    14 + i * 12,
    10 - i,
    -13 + i * 5,
    9 + i * 4,
    16 + i * 2,
    -0.11,
  ]),
  3: [
    ['cup', 3, 76, 35, 57, 7, -34, 5, 5, -0.04],
    ['oval', 3, 73, 32, 66, 5, -32, 8, 10, 0.13],
  ],
  4: [
    ['lily', 3, 69, 16, 31, 5, -5, 2, 9],
    ['lily', 3, 74, 22, 35, 2, 0, 0, 6],
  ],
  5: Array.from({ length: 10 }, (_, i) => [
    'rose',
    12 - i,
    44 - i * 2.5,
    18 - i * 1.25,
    14 + i * 7.5,
    8 - i * 0.69,
    -7 + i * 2.2,
    11,
    16,
    -0.09,
  ]),
  6: [
    ['oval', 5, 51, 24, 12, 9, -4, 6, 3, -0.18],
    ['oval', 4, 50, 26, 17, 7, 0, 4, 4, -0.05],
  ],
  7: [
    ['ray', 19, 41, 6, 3, 10, -3, 1, 2, -0.08],
    ['ray', 17, 40, 6, 12, 11, 0, -4, 4, -0.12],
  ],
  8: [
    ['point', 24, 39, 7, 0, 25, -6, 11, 6, -0.16],
    ['point', 23, 38, 8, 8, 24, -2, 0, 8, -0.18],
    ['star', 21, 32, 7, 23, 23, 0, -9, 8, -0.24],
  ],
  10: [
    ['star', 3, 58, 19, 5, 5, -4],
    ['orchid', 2, 52, 35, 9, 5, 1, 0, 2, -0.13],
  ],
  11: Array.from({ length: 6 }, (_, i) => [
    'ruff',
    10 - i,
    47 - i * 2,
    21 - i,
    15 + i * 13,
    6,
    -13 + i * 3,
    11,
    21,
    0.02,
  ]),
  12: [
    ['flag', 5, 57, 34, 30, 7, -14, 24, 14, -0.2],
    ['cup', 5, 51, 28, 42, 5, -8, 26, 12, -0.14],
    ['rose', 5, 41, 22, 60, 6, 0, 24, 21, 0.05],
  ],
  13: Array.from({ length: 7 }, (_, i) => [
    'point',
    16 - i,
    54 - 5 * i,
    11 - i,
    3 + i * 13,
    8 - i,
    -9 + i * 4,
    3,
    7,
    -0.12,
  ]),
  14: [
    ['oval', 8, 49, 24, 1, 7, -7, 17, 10, -0.13],
    ['oval', 7, 47, 22, 14, 6, -4, 18, 12, -0.1],
    ['oval', 6, 41, 20, 29, 7, -1, 24, 13],
    ['cup', 5, 28, 16, 44, 6, 1, 18, 9],
  ],
  19: [['fan', 8, 49, 21, 13, 7, 0, 3, 1, -0.23]],
  25: [
    ['flag', 2, 46, 31, 9, 6, -5],
    ['oval', 2, 42, 29, 7, 5, -1],
    ['flag', 1, 45, 32, 6, 6, 2],
  ],
  26: [
    ['lotus', 5, 59, 23, 16, 6, -13, 7, 7, -0.2],
    ['cup', 4, 65, 27, 44, 4, -8, 11, 12, -0.19],
    ['lotus', 3, 54, 19, 65, 4, -3, 9, 10],
  ],
  27: [
    ['iris', 3, 63, 22, 14, 6, -3, 0, 4],
    ['flag', 3, 61, 21, 66, 4, 0, 7, 9, 0.1],
    ['blade', 3, 34, 8, 39, 4, 0],
  ],
  28: [
    ['sickle', 7, 56, 26, 11, 4, -6, 25, 23, -0.16],
    ['rose', 6, 47, 27, 28, 6, -3, 29, 21, -0.08],
    ['cup', 5, 36, 22, 44, 6, 1, 32, 28],
    ['rose', 4, 29, 16, 69, 4, 3, 44, 36],
  ],
  30: Array.from({ length: 7 }, (_, i) => [
    'sickle',
    25 - i * 2,
    52 - i * 4,
    6 - i * 0.45,
    6 + 13 * i,
    6,
    -9 + i * 4,
    6,
    3,
    i < 3 ? -0.19 : 0.09,
  ]),
  31: [
    ['crush', 3, 53, 39, 18, 7, -6, 6, 7, -0.22],
    ['crush', 3, 51, 35, 32, 5, -3, 4, 8, -0.2],
  ],
  32: [['ruffle', 5, 58, 36, 10, 3, -5, 19, 15, -0.15]],
  33: [
    ['lotus', 9, 53, 18, 2, 9, -12, 1, 4],
    ['lotus', 8, 52, 21, 14, 8, -6, 3, 7],
    ['lotus', 7, 45, 20, 28, 7, -1, 1, 6],
    ['lotus', 6, 36, 16, 41, 5, 5, 3, 5],
  ],
  34: [['oval', 5, 56, 26, 12, 1, 0, 25, 25, -0.21]],
  35: Array.from({ length: 4 }, (_, i) => [
    'oval',
    14 - i,
    47 - i * 6,
    12,
    5 + i * 12,
    7,
    -8 + i * 4,
    7,
    3,
    -0.12,
  ]),
  36: Array.from({ length: 8 }, (_, i) => [
    'ruffle',
    16 - i,
    42 - i * 2,
    11,
    3 + i * 12,
    7,
    -9 + i * 4,
    14,
    20,
    0.22,
  ]),
  37: [
    ['point', 3, 55, 22, 2, 4, 0, 4, 5, -0.13],
    ['star', 3, 53, 23, 8, 4, 1, -4, 4, -0.12],
  ],
}
const sprays = [15, 16, 17, 18, 20, 21, 22, 23, 24, 38, 39, 40, 41, 42, 43]
export function makeFlower(s: Stem, small = false) {
  const { k, petal: c, center: core, green, seed } = s,
    kit = new Kit(small, s.style, s.opacity),
    b = new Batch(kit)
  const rnd = (i: number) => noise(seed * 13 + i)
  const m = turn(0.34 * rnd(16) - 0.17)
  const shape = (
    form: Form,
    n: number,
    len: number,
    w: number,
    lift: number,
    r: number,
    z: number,
    base: M,
    hue: string,
    sweep = 0,
    twist = 0,
    curl = 0,
    start = 0,
    tiny = false,
  ) => {
    const geoVar = tiny || small ? 1 : 2
    for (let i = 0; i < n; i++) {
      const v = i % geoVar,
        a = (i * tau) / n + start + (rnd(43 * i + n) - 0.5) * 0.13
      const geo = blade(kit, form, curl, v, tiny)
      const opening = lift * D + (rnd(i * 63 + n * 73) - 0.5) * (tiny ? 0.12 : 0.18)
      const local = join(
        base,
        turn(a),
        at(0, r, z),
        turn((sweep + (rnd(i * 22) - 0.5) * 10) * D),
        axis(opening),
        new T.Matrix4().makeRotationY(twist * D),
        scale(0.94 + rnd(i * 39 + n) * 0.115),
      )
      const col = mix(hue, rnd(i + 205) > 0.45 ? '#fff3cb' : '#692038', rnd(i + 54) * 0.073)
      b.put(
        geo,
        kit.mat('#ffffff', 'petal'),
        local,
        col,
        Math.max(0.05, 1.43 - opening),
        new T.Matrix4().makeScale(w, len, len * 0.72),
      )
    }
  }
  function button(base: M, r: number, color = core, seeds = 30, height = r * 0.45) {
    b.ball(base, color, r, r, height)
    for (let i = 0; i < seeds; i++) {
      const a = i * phi,
        t = sqrt((i + 0.2) / seeds),
        y = sqrt(1 - t * t)
      const p = join(base, turn(a), at(0, t * r * 0.96, y * height), axis(-t))
      b.ball(
        p,
        tint(color, (rnd(i + 99) - 0.56) * 0.46),
        (r * 1.02) / sqrt(seeds),
        (r * 1.02) / sqrt(seeds),
        (r * 1.56) / sqrt(seeds),
        'matte',
      )
    }
  }
  function pollen(base: M, n: number, r: number, h: number, color = core) {
    for (let j = 0; j < n; j++) {
      const a = (j * tau) / n,
        l = h * (0.8 + 0.23 * rnd(j + 31))
      const t = join(base, turn(a), at(0, r * 0.36, 0))
      b.tube([V(), V(0, r * 0.32, l * 0.62), V(0, r * 0.67, l)], h > 28 ? 1 : 0.58, tint(color, 0.36), t)
      b.ball(
        join(t, at(0, r * 0.67, l), axis(-0.6)),
        k === 4 ? '#914529' : color,
        h > 30 ? 1.9 : 1.24,
        h > 30 ? 5 : 1.6,
        h > 30 ? 2 : 1.4,
      )
    }
  }
  function sepal(base: M, rad = 1) {
    shape('star', 5, 21, 6, -24, 2, -3, join(base, scale(rad)), green, 0, 3, -0.16, 0.25, true)
  }
  const simple = (base: M, count: number, color: string, form: Form = 'oval', angle = 12) => {
    shape(
      form,
      count,
      10,
      count === 4 ? 6.8 : count === 5 ? 5.7 : 4.2,
      angle,
      0.55,
      0,
      base,
      color,
      6,
      6,
      -0.04,
      0,
      true,
    )
    b.ball(join(base, at(0, 0, 2)), core, 1.95, 1.95, 1.6)
  }
  if (k === 9) {
    const density = s.density,
      kind = s.variety
    for (let i = 0; i < density; i++) {
      const t = (i + 0.45) / density,
        a = phi * i
      let y = 1 - 1.55 * t,
        r = sqrt(1 - y * y),
        x = cos(a) * r,
        z = sin(a) * r
      let normal = V(x, y, z),
        position = V(x * 50, y * 46, z * 49),
        size = 1.57
      if (kind === 1) {
        const edge = t < 0.34
        const u = edge ? 0.84 + (0.16 * t) / 0.34 : sqrt((t - 0.34) / 0.66) * 0.8
        position = V(cos(a) * 60 * u, 17 * (1 - u * u), sin(a) * 60 * u)
        normal = V(0.57 * cos(a) * u, 1, 0.57 * sin(a) * u)
        size = edge ? 1.54 : 0.61
      }
      if (kind > 1) {
        const rad = kind === 2 ? 6 + 34 * pow(t, 0.8) : 16 + 29 * Math.sqrt(t) + 6 * sin(14 * t)
        position = V(
          cos(a) * rad + (kind === 3 ? 14 * sin(3 * t) : 0),
          kind === 2 ? 81 - 126 * t : 59 - 99 * t,
          sin(a) * rad,
        )
        normal = V(cos(a), 0.24 + 0.36 * (1 - t), sin(a))
        size = kind === 2 ? 1.31 : 1.06 + (i % 3 === 0 ? 0.83 : 0)
      }
      const orient = new T.Matrix4().makeRotationFromQuaternion(
        new T.Quaternion().setFromUnitVectors(V(0, 0, 1), normal.normalize()),
      )
      const shade = s.mode === 1 ? (rnd(i + 2) < 0.49 ? s.tone : c) : s.mode === 2 ? mix(c, s.tone, t) : c
      const col = tint(shade, (rnd(i * 7 + 1) - 0.51) * 0.31)
      const face = join(
        m,
        at(position.x, position.y, position.z),
        orient,
        turn(i * 0.541),
        axis((rnd(i) - 0.5) * 0.46),
        scale(size * (0.81 + 0.31 * rnd(i + 20)) * Math.sqrt(64 / density)),
      )
      simple(face, 4, col, 'notch', 9 + rnd(i) * 21)
      if (!small || i % 4 === 0)
        b.tube([V(0, -23, 0), position.clone().multiplyScalar(0.6), position], 0.6, green, m)
    }
    b.ball(
      join(m, at(0, kind === 1 ? 0 : 5, 0)),
      tint(c, -0.48),
      kind === 1 ? 41 : kind > 1 ? 23 : 39,
      kind === 1 ? 9 : kind > 1 ? 47 : 31,
      kind === 1 ? 41 : kind > 1 ? 23 : 39,
    )
  } else if (sprays.includes(k)) {
    const cloud = [16, 18, 21, 23].includes(k),
      hang = [17, 24, 43].includes(k)
    const n: Record<number, number> = {
      15: 37,
      16: 34,
      17: 10,
      18: 8,
      20: 6,
      21: 15,
      22: 58,
      23: 9,
      24: 10,
      38: 33,
      39: 8,
      40: 14,
      41: 14,
      42: 16,
      43: 32,
    }
    const count = n[k],
      branch = (t: number) =>
        hang
          ? V(
              -26 + 54 * (0.5 - 0.5 * cos(t * Math.PI)) + 0.12 * 43 * sin(3 * t),
              -55 + 115 * sin(t * Math.PI),
              3 * cos(t * 3.1),
            )
          : V(6 * sin(3 * t), -61 + 126 * t, 4 * sin(4 * t))
    if (!cloud)
      b.tube(
        Array.from({ length: 11 }, (_, i) => branch(i / 10)),
        2.1,
        green,
        m,
        'matte',
        0.36,
      )
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count,
        a = i * phi,
        dir = i % 2 === 0 ? -1 : 1
      const base = cloud ? V(0, -49, 0) : branch(hang ? 0.51 + 0.46 * t : 0.15 + 0.85 * t)
      let offset = V(cos(a) * 15, 6, sin(a) * 15),
        rot = place(V(), [-0.39, (a % tau) - Math.PI, a])
      if (cloud) {
        const p = phi * i,
          spread = 51 * sqrt(t)
        offset = V(sin(p) * spread, 59 + cos(p) * spread, 23 * rnd(i) - 7)
        rot = place(V(), [(rnd(i) - 0.5) * 1.6, (rnd(i + 2) - 0.5) * 1.8, p])
      } else if (hang) {
        offset = V(18 * dir * (1 - t * 0.5), -8, 11 * sin(a))
        rot = place(V(), [1.24, 0.23, dir * 0.41])
      } else if (k === 39) {
        offset = V(6, 6, 7)
        rot = place(V(), [-0.42, -0.46, dir * 0.53])
      } else if (k === 15 || k === 22) {
        offset.multiplyScalar((k === 15 ? 0.49 : 1.86) * (1 - t * 0.65))
      } else if (k === 20 || k === 40) {
        offset = V(dir * 14, 8, 9)
        rot = place(V(), [-0.37, dir * 0.59, -dir * 0.33])
      }
      const p = base.clone().add(offset),
        mid = base.clone().lerp(p, 0.55)
      mid.y += hang ? 8 : 4
      if (cloud) mid.x += dir * 7
      b.tube([base, mid, p], k === 16 ? 0.47 : 1, green, m, 'matte', 0.48)
      const f = join(
        m,
        at(p.x, p.y, p.z),
        rot,
        scale((0.84 + 0.28 * rnd(i + 2)) * (cloud ? 1 : 1.07 - t * 0.38)),
      )
      const co = tint(c, (rnd(i + 3) - 0.5) * 0.22)
      if (k === 15) {
        b.ball(f, co, 3.6, 4.5, 6)
        simple(join(f, at(0, 0, 4), scale(0.35)), 4, co, 'cup', 45)
      } else if (k === 17 || k === 24) {
        const h = join(f, scale(k === 24 ? 1.4 : 1))
        shape('bell', 6, 16, 6, 64, 1, 0, h, co, 0, 0, -0.19, 0, true)
        b.ball(h, green, 3, 3, 3)
        b.ball(join(h, at(0, 0, 9)), core, 2)
      } else if (k === 20 || k === 40 || k === 43) {
        const h = join(f, scale(k === 20 ? 2.65 : k === 40 ? 1.53 : 1))
        shape('flag', 2, 11, 8, k === 40 ? 37 : 18, 1, 0, h, co, 0, 0, 0.13, 0.76, true)
        shape('lip', 1, 10, 10, 29, 1, 1, h, tint(co, 0.24), 0, 0, -0.2, Math.PI, true)
        b.ball(join(h, at(0, 0, 3)), core, 2)
      } else {
        const lengths: Record<number, number> = {
          16: 0.48,
          18: 2.24,
          21: 1.23,
          22: 0.83,
          23: 1.87,
          38: 1.57,
          39: 3,
          41: 2.15,
          42: 1.9,
        }
        const h = join(f, scale(lengths[k]))
        simple(
          h,
          k === 22 ? 4 : k === 38 || k === 39 ? 6 : k === 42 ? 7 : 5,
          co,
          [23, 38].includes(k)
            ? 'star'
            : k === 18
              ? 'notch'
              : k === 42
                ? 'ruffle'
                : k === 39
                  ? 'lily'
                  : 'oval',
          k === 38 ? 41 : k === 39 ? 34 : 16,
        )
        if (k === 18 || k === 41 || k === 39) pollen(h, 7, 3, 4)
        if (k === 42 || k === 16) simple(join(h, turn(0.6), scale(0.62)), 5, tint(co, 0.18), 'ruffle', 41)
      }
    }
  } else if (k === 29) {
    const g = kit.shape('calla', () =>
      surface(36, 29, (u, v) => {
        const a = (u - 0.5) * tau * 1.17,
          r = 5 + v * 25 + v * v * 10,
          t = pow(sin(u * Math.PI), 5)
        return [
          r * sin(a),
          r * cos(a),
          v * (56 + t * 40) - 32 + 7 * sin(a) * v,
          0.52 + 0.46 * v,
          0.43 + 0.55 * v,
          0.32 + 0.63 * v,
        ]
      }),
    )
    b.put(g, kit.mat(c, 'petal'), m)
    b.ball(join(m, at(0, 0, 5)), core, 5, 5, 33)
    sepal(join(m, at(0, 0, -29)), 0.62)
  } else if (k < 44) {
    const rings = patterns[k]!
    rings.forEach(([form, n, len, w, lift, r, z, sweep, twist, curl], j) => {
      const offset =
        k === 25
          ? [0.55, 1.8, Math.PI][j]
          : k === 10
            ? (j * Math.PI) / 2
            : [3, 4, 27, 31, 37].includes(k)
              ? (j * Math.PI) / 3
              : j * phi
      const base = k === 25 && j === 0 ? join(m, turn(-0.59)) : m
      shape(
        form,
        n,
        len,
        w,
        lift,
        r,
        z,
        base,
        tint(c, (0.36 - j / rings.length) * 0.12),
        sweep,
        twist,
        curl,
        offset,
      )
    })
    const foundation = rings[0][6]
    sepal(join(m, at(0, 0, foundation)), k === 3 ? 0.72 : 1)
    b.ball(join(m, at(0, 0, foundation)), tint(green, -0.22), 8, 8, 7)
    if ([0, 1, 2, 5, 11, 12, 14, 28, 30, 36].includes(k)) {
      b.ball(join(m, at(0, 0, 7)), tint(c, -0.43), 19, 19, 13)
    }
    if (k === 3) b.ball(join(m, at(0, 0, -21)), tint(c, -0.26), 14, 14, 15)
    if ([7, 8, 19, 35, 6, 31].includes(k)) {
      const r = k === 8 ? 29 : k === 7 ? 12 : 10
      button(join(m, at(0, 0, 4)), r, core, small ? 36 : k === 8 ? 340 : 94)
      if (k === 6 || k === 31 || k === 35) pollen(m, 31, 14, 10, k === 35 ? '#ffcc41' : core)
    } else if (k === 4 || k === 3 || k === 32 || k === 26 || k === 33 || k === 14 || k === 12) {
      if (k === 32) {
        b.tube([V(), V(5, 0, 35), V(16, 2, 60)], 2.45, core, m)
        button(join(m, at(16, 2, 60)), 5, tint(c, -0.34))
      }
      if (k === 26 || k === 33) button(join(m, at(0, 0, 12)), 10, core, 34, 11)
      pollen(
        k === 32 ? join(m, at(13, 1, 47)) : m,
        k === 4 ? 6 : k === 3 ? 7 : 25,
        k === 4 ? 19 : 10,
        k === 4 ? 44 : k === 3 ? 30 : k === 32 ? 8 : 19,
      )
    } else if (k === 10) {
      shape('lip', 1, 33, 25, 31, 3, 3, m, tint(c, -0.51), 0, 0, -0.25, Math.PI)
      button(join(m, at(0, -4, 12)), 5)
    } else if (k === 27) {
      for (let i = 0; i < 3; i++)
        b.ball(join(m, turn((i * tau) / 3), at(0, 20, 8), axis(0.34)), core, 3.6, 13, 3)
    } else if (k === 37) {
      const g = kit.shape('trumpet', () =>
        surface(42, 12, (u, v) => {
          const a = tau * u,
            r = 10 + 6 * v + v * v * 3 * sin(9 * a)
          return [
            sin(a) * r,
            cos(a) * r,
            33 * v + 1.9 * sin(12 * a) * v,
            0.62 + 0.37 * v,
            0.43 + 0.53 * v,
            0.2 + 0.75 * v,
          ]
        }),
      )
      b.put(g, kit.mat(core, 'petal'), m)
      pollen(m, 8, 6, 26)
    } else if (k === 25) {
      for (let i = 0; i < 3; i++)
        shape('oval', 1, 21, 10, 14, 2, 6, m, tint(c, -0.83), 0, 0, 0, Math.PI + i * 1.8)
      button(join(m, at(0, 0, 11)), 5)
    } else button(join(m, at(0, 0, k === 34 ? 3 : 15)), k === 34 ? 8 : 6, core, 12)
  }
  const g = b.finish()
  if (k === 9) g.scale.setScalar(s.head / 100)
  return { g, kit }
}
export function plantStem(b: Stem, end: T.Vector3, short = false, small = false) {
  const kit = new Kit(small, b.style, b.opacity),
    a = new Batch(kit)
  const { k, green: c } = b
  // Attach the stem in the same local coordinate system as the flower's calyx.
  const socket =
    k === 50
      ? V(-8, -70)
      : k === 49
        ? V(0, -60)
        : k >= 44
          ? V(0, -65)
          : [16, 18, 21, 23].includes(k)
            ? V(0, -49)
            : [17, 24, 43].includes(k)
              ? V(-26, -55, 3)
              : sprays.includes(k)
                ? V(0, -61)
                : k === 9
                  ? V(0, -23, 0).multiplyScalar(b.head / 100)
                  : V(0, 0, k === 29 ? -31 : (patterns[k]?.[0][6] ?? -5))
  if (k < 44) socket.applyMatrix4(turn(0.34 * noise(b.seed * 13 + 16) - 0.17))
  if (b.flip) socket.x *= -1
  const start = socket
    .multiplyScalar(b.size / 100)
    .applyEuler(new T.Euler(b.rx * D, b.ry * D, -b.rotation * D, 'YXZ'))
    .add(end)
  const tie = short ? end.clone().add(V(-17, (-158 * b.length) / 100, -23)) : V(0, -116, 0)
  const bend = tie.clone().lerp(start, 0.59)
  bend.x += b.curve * 0.56 + (noise(b.seed) - 0.5) * 17
  const base = short
    ? tie.clone().add(V(6, -16, 3))
    : V(-start.x * 0.18, -116 - (101 * b.length) / 100, -start.z * 0.2)
  const weight =
    [3, 3, 3, 3.4, 2, 2.1, 2.1, 1.72, 4, 3, 2.6, 1.6, 2.2, 2.9, 3.1][k] || 1.67 + (k % 4) * 0.31
  const path = [base, tie, bend, start],
    spine = new T.CatmullRomCurve3(path)
  a.tube(path, weight, c, new T.Matrix4(), 'matte', 0.78)
  const broad = [9, 8, 26, 29, 33].includes(k),
    thin = [3, 4, 15, 17, 24, 27, 37, 38, 39, 41].includes(k)
  const count = k >= 44 ? 0 : k === 16 ? 2 : 2 + (k % 2)
  for (let i = 0; i < count; i++) {
    const dir = i % 2 ? 1 : -1,
      t = (i + 0.8) / (count + 1.7)
    const p = spine.getPoint((1 + 2 * t) / 3)
    const base = join(
      at(p.x, p.y, p.z),
      new T.Matrix4().makeRotationY(sin(k + i) * 0.59 + 0.35 * cos(i)),
      turn(dir * (thin ? 0.35 : 0.91) + sin(i) * 0.18),
      axis(0.16 + i * 0.05),
    )
    const len = (thin ? 88 : broad ? 68 : k === 16 ? 39 : 51) + (k % 7) * 2
    foliage(
      a,
      base,
      tint(c, noise(k + i) * 0.064),
      len,
      thin ? 8 : broad ? 23 : 11 + (k % 6),
      thin ? 'blade' : broad ? 'spade' : 'leaf',
      -0.21 - i * 0.04,
    )
    if ([0, 1, 2, 28].includes(k))
      for (const j of [-1, 1])
        foliage(a, join(base, at(0, len * 0.23, 2), turn(j * 1.02)), c, len * 0.61, 9)
  }
  return { kit, g: a.finish() }
}
