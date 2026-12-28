import { memo, useId, type ReactNode } from 'react'
import type { Stem } from './model'
import { flora } from './copy'
export const times = (n: number, f: (i: number) => ReactNode) =>
  Array.from({ length: n }, (_, i) => <g key={i}>{f(i)}</g>)
export const rad = Math.PI / 180
export const rand = (i: number) => {
  let v = Math.sin(i * 37.541 + 7.132) * 7521.33
  return v - Math.floor(v)
}
export function mix(a: string, b: string, t: number) {
  return (
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
export const light = (a: string, t: number) => mix(a, '#fffdf2', t)
export const dark = (a: string, t: number) => mix(a, '#52172d', t)
export function Gradient({
  id,
  colors,
  x = 0,
  y = 1,
}: {
  id: string
  colors: string[]
  x?: number
  y?: number
}) {
  return (
    <linearGradient id={id} x2={x} y2={y}>
      {colors.map((c, i) => (
        <stop key={i} offset={i / (colors.length - 1)} stopColor={c} />
      ))}
    </linearGradient>
  )
}
export const paint = (id: string) => `url(#${id})`
export function Leaf({
  c = '#758858',
  x = 0,
  y = 0,
  r = 0,
  s = 1,
  w = 0.6,
  round = false,
}: {
  c?: string
  x?: number
  y?: number
  r?: number
  s?: number
  w?: number
  round?: boolean
}) {
  const path = round
    ? 'M0 0C-40 -5 -42 -57 -14 -60Q18 -67 23 -42C32 -23 13 -1 0 0'
    : 'M0 0C-25 -15 -27 -35 -8 -70C-3 -59 39 -30 0 0'
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * w} ${s})`}>
      <path d={path} fill={c} stroke={dark(c, 0.35)} strokeWidth=".85" />
      <path
        d={round ? 'M0 0Q-16 -33 -11 -58Q-53 -38 0 0' : 'M0 0Q4 -23 -8 -70Q-28 -22 0 0'}
        fill={light(c, 0.45)}
        opacity=".65"
      />
      <path
        d="M0 4Q1 -25 -8 -57M0 -10Q8 -13 15 -25M-1 -18Q-9 -22 -16 -33M-2 -28Q4 -30 10 -42M-3 -36L-12 -45"
        fill="none"
        stroke={light(c, 0.72)}
        strokeWidth=".9"
        opacity=".75"
      />
    </g>
  )
}
export function Sprig({ k = 47, c = '#668156' }: { k?: number; c?: string }) {
  const n = k === 45 ? 22 : k === 48 ? 9 : 7
  return (
    <g>
      <path d="M2 69Q-9 4 1 -56" stroke={dark(c, 0.28)} strokeWidth="2" fill="none" />
      {times(n, (i) => {
        const sign = i % 2 ? 1 : -1,
          t = i / n
        return (
          <Leaf
            c={mix(c, i % 3 ? '#fff9d9' : '#314422', rand(i) * 0.28)}
            x={-3}
            y={49 - 99 * t}
            r={sign * (65 - 32 * t + rand(i) * 15)}
            s={(1 - t * 0.58) * (k === 45 ? 0.72 : 0.82)}
            w={k === 45 ? 0.28 : k === 48 ? 0.35 : k === 44 ? 0.87 : 0.78}
            round={k === 44}
          />
        )
      })}
      <Leaf c={light(c, 0.15)} x={0} y={-40} r={8} s={0.51} w={k === 45 ? 0.25 : 0.65} round={k === 44} />
    </g>
  )
}
const petals = [
  'M0 3C-10 -6 -28 -28 -22 -47C-18 -66 19 -69 24 -46Q29 -26 0 3Z',
  'M0 3Q-29 -25 0 -66Q31 -28 0 3',
  'M0 0C-9 -23 -12 -54 -3 -61C13 -69 10 -16 0 0',
  'M0 3C-13 -4 -34 -26 -26 -49Q-19 -64 0 -53Q22 -68 26 -42C28 -24 11 -14 0 3',
  'M0 1C-15 -15 -29 -31 -25 -50L-19 -49L-17 -59L-11 -54L-6 -65L0 -59L7 -64L10 -57L19 -61L20 -53L25 -55Q25 -19 0 1',
  'M0 4C-20 -18 -19 -38 -6 -58Q10 -74 26 -47Q35 -20 0 4',
  'M0 2C-8 -28 -5 -52 12 -61Q28 -70 35 -58Q17 -63 14 -35Q12 -8 0 2',
  'M0 0C-16 -11 -49 -39 -28 -51Q-27 -64 -14 -59Q-7 -69 1 -60Q9 -68 17 -58Q37 -62 34 -45Q41 -28 0 0',
  'M0 2C-20 -10 -8 -30 -19 -38Q-30 -51 -14 -60Q-5 -70 0 -64Q14 -73 19 -52C28 -36 6 -30 0 2',
]
export function Rose({
  c,
  k = 0,
  bloom = 2,
  flat = false,
  detail = false,
}: {
  c: string
  k?: number
  bloom?: number
  flat?: boolean
  detail?: boolean
}) {
  const id = useId(),
    ruff = k === 2 || k === 36,
    n = k === 5 ? 9 : k === 1 || ruff ? 7 : 5
  const shadow = dark(c, c === '#fff6d7' ? 0.31 : 0.52)
  return (
    <g>
      <defs>
        {times(4, (i) => (
          <Gradient
            id={id + i}
            colors={[
              light(c, 0.55 - i * 0.11),
              light(c, 0.32 - i * 0.1),
              mix(c, shadow, 0.19 * i),
              shadow,
              dark(c, 0.72),
            ]}
            x={i * 0.2}
            y={1}
          />
        ))}
      </defs>
      <ellipse rx="49" ry="48" fill={shadow} />
      {times(n, (j) => {
        const count = (ruff ? 11 : k === 5 ? 10 : k === 1 ? 8 : 5) - Math.floor((j * 2) / n)
        return (
          <g transform={`rotate(${j * 51 + 13}) scale(${(1 - j / n) ** 0.88})`}>
            {times(count, (i) => {
              const u = rand(i + j * 22),
                v = rand(i * 4 + j),
                d = ruff
                  ? 'M-24 -20Q-40 -35 -32 -48Q-38 -58 -24 -58Q-23 -67 -15 -62Q-6 -68 0 -60Q7 -66 11 -61Q24 -68 26 -55C39 -51 25 -22 16 -20Q-3 -8 -24 -20'
                  : 'M-49 -13C-54 -28 -34 -61 -16 -60C-2 -59 3 -68 16 -60Q42 -58 49 -18Q30 -28 19 -21C-8 -9 -28 -13 -49 -13'
              return (
                <g
                  transform={`rotate(${(i * 360) / count + u * 11}) scale(${(ruff ? 1 : k === 5 ? 0.51 : k === 1 ? 0.82 : 1) * (1.06 - u * 0.12)} ${0.88 + v * 0.19})`}
                >
                  <path
                    d={d}
                    fill={flat ? c : paint(id + Math.min(3, Math.floor(u * 2 + (j * 2.3) / n)))}
                    stroke={dark(c, 0.38)}
                    strokeWidth=".66"
                  />
                  <path
                    d={
                      ruff
                        ? 'M-32 -47Q-34 -58 -23 -55Q-20 -65 -14 -59Q-6 -64 1 -56Q9 -63 12 -58Q25 -65 26 -53Q18 -59 14 -52Q3 -55 -3 -47Q-12 -59 -18 -51Q-27 -54 -32 -47'
                        : 'M-48 -27C-36 -60 -23 -55 -10 -59Q14 -68 28 -49Q5 -55 -14 -42Q-28 -39 -48 -27'
                    }
                    fill={light(c, 0.83)}
                    opacity={0.36 + u * 0.48}
                  />
                  <path
                    d={
                      ruff
                        ? 'M-23 -54Q-25 -35 -3 -21Q-21 -44 -18 -55M12 -57Q6 -32 -4 -24Q12 -37 12 -57'
                        : 'M-45 -28Q-20 -34 -12 -42Q-28 -39 -45 -28M28 -50Q42 -38 41 -26Q39 -40 28 -50'
                    }
                    fill={dark(c, 0.48)}
                    opacity=".38"
                  />
                  {detail &&
                    times(5, (z) => (
                      <path
                        d={`M${-18 + z * 8} -48q${(2 - z) * 2} 14 ${-z * 3 + 6} 24`}
                        stroke={z % 2 ? light(c, 0.72) : shadow}
                        opacity=".32"
                        strokeWidth=".6"
                        fill="none"
                      />
                    ))}
                </g>
              )
            })}
          </g>
        )
      })}
      <path
        d="M-11 4C-9 -10 10 -11 7 0Q6 6 -2 4Q-6 -1 1 -2"
        fill="none"
        stroke={light(c, 0.39)}
        strokeWidth="3"
      />
      {bloom === 0 && <path d="M-52 22Q-6 55 55 5Q32 70 0 68Q-35 64 -52 22" fill="#879057" />}
    </g>
  )
}
function Small({
  c,
  core,
  n = 5,
  s = 1,
  form = 0,
}: {
  c: string
  core: string
  n?: number
  s?: number
  form?: number
}) {
  return (
    <g transform={`scale(${s})`}>
      {times(n, (i) => (
        <path
          transform={`rotate(${(360 * i) / n}) scale(.22 .16)`}
          d={petals[form]}
          stroke={dark(c, 0.27)}
          strokeWidth="2"
          fill={i % 2 ? c : light(c, 0.24)}
        />
      ))}
      <circle r="2.4" fill={core} />
      <circle r=".9" cx=".6" cy="-.8" fill="#fff8d5" />
    </g>
  )
}
export function Spray({ k, c, core, green }: { k: number; c: string; core: string; green: string }) {
  const hanging = [17, 24, 43].includes(k),
    cloud = [16, 18, 21, 23].includes(k),
    n =
      k === 16
        ? 27
        : k === 22
          ? 32
          : k === 15
            ? 18
            : k === 43
              ? 26
              : k === 38
                ? 23
                : k === 18
                  ? 5
                  : k === 20
                    ? 4
                    : 9
  return (
    <g>
      <path
        d={hanging ? 'M-42 67Q-46 -98 6 -56' : 'M0 65Q-10 11 1 -60'}
        fill="none"
        stroke={green}
        strokeWidth="2"
      />
      {times(n, (i) => {
        const t = i / (n - 1),
          dir = i % 2 ? 1 : -1
        const x = cloud
          ? Math.sin(137.5 * i * rad) * Math.sqrt(t) * 51
          : (k === 39 ? 1 : dir) *
            (k === 15 ? 6 : 10 + rand(i + 1) * 15) *
            (hanging || k === 22 || k === 43 ? (hanging ? 1 - t : t) + 0.21 : 0.9)
        const y = cloud ? Math.cos(137.5 * i * rad) * Math.sqrt(t) * 47 - 7 : t * 106 - 57
        const col = mix(c, rand(i) > 0.5 ? '#fffaf1' : '#643048', rand(i) * 0.32)
        return (
          <g>
            <path
              d={`M${hanging ? -18 : -3} ${cloud ? 53 : y + (hanging ? -8 : 16)}Q${x} ${y + (hanging ? -22 : 12)} ${x} ${y}`}
              fill="none"
              stroke={green}
              strokeWidth={cloud ? 0.95 : 1.3}
            />
            <g
              transform={`translate(${x} ${y}) rotate(${(hanging ? 10 : 30) * dir}) scale(${0.75 + 0.33 * rand(i)})`}
            >
              {k === 15 ? (
                <ellipse rx="4.8" ry="9" fill={col} stroke={dark(c, 0.35)} />
              ) : k === 17 || k === 24 ? (
                <path
                  d={
                    k === 17
                      ? 'M0 -5Q-12 -4 -10 12L-6 9L-2 14L3 10L7 13L11 9Q10 -6 0 -5'
                      : 'M0 -5C-12 -2 -4 15 -16 21Q-9 18 -7 24L0 19L6 24L12 20Q6 19 7 6Q6 -5 0 -5'
                  }
                  fill={col}
                  stroke={dark(c, 0.3)}
                />
              ) : k === 40 || k === 20 || k === 43 ? (
                <g transform={k === 20 ? 'scale(1.9)' : k === 43 ? 'scale(.75)' : ''}>
                  <path
                    d="M0 3Q-18 7 -18 -7Q-17 -21 0 -9C20 -23 24 5 0 3"
                    stroke={dark(c, 0.4)}
                    fill={col}
                  />
                  <path d="M-12 0Q0 -9 12 0Q0 20 -12 0" fill={light(col, 0.5)} />
                </g>
              ) : (
                <Small
                  c={col}
                  core={core}
                  n={k === 22 ? 4 : k === 42 ? 8 : 5}
                  s={
                    k === 16
                      ? 0.47
                      : k === 18
                        ? 2.15
                        : k === 39
                          ? 2
                          : k === 22
                            ? 0.89
                            : k === 38
                              ? 1.2
                              : k === 41
                                ? 1.52
                                : 1.15
                  }
                  form={k === 18 ? 3 : k === 23 || k === 38 ? 1 : k === 42 ? 7 : 0}
                />
              )}
            </g>
          </g>
        )
      })}
    </g>
  )
}
export const heart = 'M0 12C-4 7 -18 -2 -10 -9Q-5 -13 0 -6Q6 -13 11 -8Q18 -1 0 12'
export function Extras({ k, c }: { k: number; c: string }) {
  const id = useId()
  return (
    <g>
      <defs>
        <Gradient id={id} colors={[light(c, 0.88), c, dark(c, 0.45)]} x={0.5} />
      </defs>
      {k === 46 ? (
        times(5, (i) => (
          <g
            transform={`translate(${(i % 2 ? 1 : -1) * 25} ${45 - i * 21}) rotate(${i % 2 ? -140 : 138}) scale(2.1)`}
          >
            <path
              d="M0 15Q-4 5 -15 4L-9 -3L-12 -12L-3 -8L0 -15L5 -8L12 -11L9 -2L14 4Z"
              fill={paint(id)}
            />
            <path d="M0 -12V15" stroke="#d6dc9b" />
          </g>
        ))
      ) : k === 49 ? (
        <g>
          <path
            d="M0 -66C-42 -63 -53 -31 -52 0L-18 16L-51 9Q-44 50 -4 64L-1 18L5 61Q36 46 46 23L21 24L50 13L53 -6L14 7L52 -17Q49 -39 30 -52L13 -26L25 -56Z"
            fill={paint(id)}
          />
          <path d="M0 -54L0 59" stroke={light(c, 0.55)} strokeWidth="3" />
        </g>
      ) : k === 50 || k === 55 ? (
        <g transform="rotate(15)">
          <path d="M0 68V-60" stroke={dark(c, 0.32)} strokeWidth="2" />
          {times(44, (i) => (
            <path
              d={`M0 ${58 - i * 2.55}q${i % 2 ? 25 : -25} -16 ${(i % 2 ? 1 : -1) * Math.sin(i * 0.072) * (k === 55 ? 40 : 24)} -36`}
              stroke={i % 3 ? c : light(c, 0.4)}
              fill="none"
              strokeWidth={k === 55 ? 5 : 3}
            />
          ))}
        </g>
      ) : k === 51 || k === 57 ? (
        times(8, (i) => (
          <circle
            cx={40 * Math.cos(i * 0.84)}
            cy={i * 14 - 50}
            r="11"
            fill={paint(id)}
            stroke="#b99d83"
          />
        ))
      ) : k === 52 ? (
        <>
          {' '}
          {[-1, 1].map((t) => (
            <g key={t} transform={`scale(${t} 1)`}>
              <path
                d="M0 0Q77 -90 56 -15Q54 0 31 2Q60 37 28 42Q8 48 0 0"
                fill={paint(id)}
                stroke={dark(c, 0.5)}
                strokeWidth="3"
              />
              <path
                d="M0 0L49 -30M0 0L39 -10M0 0L29 29M0 -4Q0 -27 12 -32"
                stroke={dark(c, 0.5)}
                fill="none"
                strokeWidth="2"
              />
            </g>
          ))}
          <ellipse rx="4" ry="21" fill="#674644" />
        </>
      ) : k === 53 ? (
        <>
          <path
            d="M-5 0L-38 56L-14 46L2 6L24 58L32 39L8 0M0 0Q-65 -67 -59 -7Q-56 27 0 0Q64 33 58 -18Q56 -53 0 0"
            fill={paint(id)}
          />
          <circle r="10" fill={c} />
        </>
      ) : k === 54 ? (
        times(3, (i) => (
          <path
            transform={['', 'translate(36 -39) scale(.42)', 'translate(-36 27) scale(.5)'][i]}
            d="M0 -51Q2 -3 31 0Q4 3 0 51Q-3 3 -31 0Q-4 -4 0 -51"
            fill={paint(id)}
          />
        ))
      ) : (
        <>
          <path d="M-23 13Q12 -28 21 -54Q14 -8 24 28" stroke="#688353" strokeWidth="3" fill="none" />
          {[-1, 1].map((t) => (
            <circle key={t} cx={t * 24} cy={20 + t * 8} r="24" fill={paint(id)} />
          ))}
        </>
      )}
    </g>
  )
}
const forms: Record<number, number[]> = {
  4: [6, 6, 1.4, 5],
  6: [8, 0, 1.26, 18],
  7: [19, 2, 0.82, 17],
  8: [26, 1, 0.48, 30, 2],
  10: [5, 0, 1.3, 7],
  11: [11, 4, 0.88, 6, 5],
  13: [15, 1, 0.71, 7, 5],
  14: [7, 0, 1.2, 12, 3],
  19: [8, 4, 0.87, 11],
  25: [5, 0, 1.64, 6],
  27: [3, 8, 1.62, 7, 2],
  30: [26, 6, 0.7, 9, 5],
  31: [5, 7, 1.22, 17],
  32: [5, 7, 1.16, 6],
  33: [10, 1, 1, 12, 3],
  34: [5, 5, 1.13, 5],
  35: [12, 0, 0.68, 15, 3],
  37: [6, 1, 1.45, 14],
}
export const Bloom = memo(
  function Bloom({ b, detail = false }: { b: Stem; detail?: boolean }) {
    const { k, petal: c, green, center: core, style, variety: v } = b,
      id = useId()
    const [n, form, width, r, layers = 1] = forms[k] || [6, 0, 1, 9]
    const flat = style === 2
    const gg = dark(c, 0.54)
    const fill = flat ? c : paint(id)
    const ro = [0, 1, 2, 5, 12, 28, 36].includes(k)
    return (
      <g
        transform={`scale(${[0.55, 0.81, 1][b.bloom] * (k === 9 ? 1 : [1, 1.13, 0.85][v] || 1)} ${[0.82, 0.93, 1][b.bloom] * (k === 9 ? 1 : [1, 0.92, 1.08][v] || 1)}) rotate(${v * 21})`}
        className={style === 1 ? 'line-art' : ''}
        style={{ color: dark(c, 0.49) }}
      >
        <defs>
          <Gradient id={id} colors={[light(c, 0.62), c, c, gg]} x={0.35} />
          <Gradient id={id + 'b'} colors={[gg, c, light(c, 0.7), c, gg]} x={1} y={0} />
        </defs>
        {ro ? (
          <g transform={k === 12 ? 'scale(.82 1)' : k === 1 ? 'scale(1 .88)' : ''}>
            <Rose c={c} k={k} bloom={b.bloom} flat={flat} detail={detail} />
          </g>
        ) : k === 9 ? (
          <g transform={`rotate(${-v * 21}) scale(${b.head / 100})`}>
            <Leaf x={-16} y={42} r={-75} c={green} w={1.3} />
            <Leaf x={11} y={39} r={69} c={green} w={1.3} />
            {times(b.density, (i) => {
              const t = (i + 0.5) / b.density,
                a = i * 2.39996,
                p = Math.sqrt(1 - t)
              const y =
                v === 3
                  ? 97 * t - 58 + 7 * Math.sin(a)
                  : v === 2
                    ? 134 * t - 79
                    : Math.sin(a) * p * (v ? 37 : 53)
              const x =
                v === 3
                  ? Math.cos(a) * (29 + 32 * t) + Math.sin(t * 4) * 13 - 12
                  : v === 2
                    ? Math.cos(a) * (5 + 39 * t)
                    : Math.cos(a) * p * 57
              const col =
                b.mode === 2
                  ? mix(c, b.tone, Math.min(1, Math.max(0, y / 120 + 0.5)))
                  : b.mode === 1 && rand(i) > 0.48
                    ? b.tone
                    : c
              return (
                <g transform={`translate(${x} ${y}) rotate(${i * 51})`}>
                  <Small
                    n={4}
                    c={mix(col, i % 2 ? '#fffbe9' : '#542846', rand(i) * 0.36)}
                    core={core}
                    s={
                      (v === 1 ? (t < 0.28 ? 1.74 : 0.58) : 1.32) *
                      (0.76 + rand(i + 2) * 0.58) *
                      Math.sqrt(64 / b.density)
                    }
                  />
                </g>
              )
            })}
          </g>
        ) : k === 3 || k === 26 ? (
          <g transform={k === 26 ? 'scale(1.32 1)' : ''}>
            {times(6, (i) => (
              <path
                transform={`translate(0 48) rotate(${[-12, 12, 0, -24, 24, 6][i]}) scale(1 1.65)`}
                d={i < 3 ? petals[1] : k === 3 ? 'M0 2Q-33 -4 -24 -62Q-4 -54 9 -38Q37 -6 0 2' : petals[0]}
                fill={i % 2 || flat ? fill : paint(id + 'b')}
                stroke={gg}
                strokeWidth=".8"
              />
            ))}
          </g>
        ) : k === 29 ? (
          <g>
            <path
              d="M0 59Q-10 27 -39 -8Q-63 -54 33 -64Q30 -47 40 -39Q53 -21 0 59"
              fill={paint(id + 'b')}
              stroke={gg}
            />
            <path d="M0 31L6 -33" stroke={core} strokeWidth="9" strokeLinecap="round" />
            <path d="M-39 -6Q-9 11 39 -31L1 58Z" fill={fill} />
          </g>
        ) : [15, 16, 17, 18, 20, 21, 22, 23, 24, 38, 39, 40, 41, 42, 43].includes(k) ? (
          <Spray k={k} c={c} green={green} core={core} />
        ) : [44, 45, 47, 48].includes(k) ? (
          <Sprig k={k} c={c} />
        ) : k >= 44 ? (
          <Extras k={k} c={c} />
        ) : (
          <>
            {times(layers, (j) => (
              <g transform={`rotate(${(j * 177) / n}) scale(${1 - (j * 0.73) / layers})`}>
                {times(n, (i) => (
                  <g
                    transform={`rotate(${(i * 360) / n + rand(i) * 4}) scale(${width} ${(0.93 + rand(i + n) * 0.14) * (k === 10 && i === 0 ? 0.7 : 1)})`}
                  >
                    <path
                      d={petals[form]}
                      fill={flat || i % 3 ? fill : paint(id + 'b')}
                      stroke={dark(c, 0.33)}
                      strokeWidth="1"
                    />
                    {n <= 12 && (
                      <path
                        d="M0 0Q-5 -30 -3 -48Q-1 -30 0 0Q1 -31 10 -43Q3 -31 0 0"
                        fill={light(c, 0.77)}
                        opacity=".7"
                      />
                    )}
                    {(k === 25 || k === 27) && (
                      <path d="M0 0Q-36 -49 0 -31Q31 -48 0 0" fill={dark(c, 0.66)} />
                    )}
                    {k === 4 && <path d="M2 0Q-15 -11 -4 -37Q-3 -12 2 0" fill={core} />}
                  </g>
                ))}
              </g>
            ))}
            <circle r={r} fill={core} stroke={dark(core, 0.38)} />
            {r >= 10 &&
              times(r * 2, (i) => (
                <circle
                  cx={Math.sin(i * 2.4) * Math.sqrt(i / (r * 2)) * r}
                  cy={Math.cos(i * 2.4) * Math.sqrt(i / (r * 2)) * r}
                  r={r * 0.102}
                  fill={i % 2 ? light(core, 0.54) : dark(core, 0.54)}
                />
              ))}
            {k === 4 &&
              times(6, (i) => (
                <g transform={`rotate(${i * 60 + 21})`}>
                  <path d="M0 0L4 -33" stroke="#785432" strokeWidth="1.6" />
                  <ellipse cx="4" cy="-33" rx="2.3" ry="5.7" fill="#96452f" />
                </g>
              ))}
            {k === 10 && (
              <path d="M0 0Q-46 26 -4 43Q39 43 0 0" fill={dark(c, 0.54)} stroke={core} strokeWidth="4" />
            )}
            {k === 32 && (
              <path d="M0 0Q19 -20 48 -21" stroke={core} strokeWidth="6" strokeLinecap="round" />
            )}
            {k === 37 && (
              <circle
                r="19"
                fill={dark(core, 0.19)}
                stroke={core}
                strokeWidth="8"
                strokeDasharray="8 2"
              />
            )}
          </>
        )}
        {(ro || [3, 26, 15, 17, 24, 20, 40, 43].includes(k)) && core !== '#e8ac41' && (
          <g>
            {times(9, (i) => (
              <circle
                cx={Math.cos(i * 2.4) * Math.sqrt(i) * 2.7}
                cy={Math.sin(i * 2.4) * Math.sqrt(i) * 2.7}
                r="2.85"
                fill={i % 2 ? core : light(core, 0.2)}
              />
            ))}
          </g>
        )}
      </g>
    )
  },
  (a, z) =>
    a.detail === z.detail &&
    (
      [
        'k',
        'petal',
        'center',
        'green',
        'style',
        'bloom',
        'variety',
        'mode',
        'tone',
        'density',
        'head',
      ] as const
    ).every((key) => a.b[key] === z.b[key]),
)
export const Thumb = memo(function Thumb({ k, c }: { k: number; c?: string }) {
  const b = {
    k,
    petal: c || flora[k].c,
    green: '#688458',
    style: 0,
    center: [6, 31].includes(k) ? '#3d2633' : k === 8 ? '#814222' : '#e5ab40',
    variety: 0,
    density: 48,
    head: 100,
    mode: 0,
    bloom: 2,
  } as Stem
  return (
    <svg viewBox="-80 -86 160 172" aria-label={flora[k].name} role="img">
      <g transform="rotate(-11)">
        <Bloom b={b} />
      </g>
    </svg>
  )
})
