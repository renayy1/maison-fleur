import { en } from './copy'
import { useId } from 'react'
import { Gradient, paint, dark, light, times, heart, Extras } from './Botany'
import type { Design } from './model'
type Wrap = Design['w']
export function Pattern({ id, c, k, s = 100 }: { id: string; c: string; k: number; s?: number }) {
  return (
    <pattern
      id={id}
      patternUnits="userSpaceOnUse"
      width={(32 * s) / 100}
      height={(32 * s) / 100}
      viewBox="0 0 32 32"
    >
      {k === 1 ? (
        <path d="M0 0H16V32H0ZM0 0H32V16H0Z" fill={c} fillRule="evenodd" opacity=".42" />
      ) : k === 2 ? (
        <path d="M0 0H8V32H0ZM16 0H24V32H16Z" fill={c} />
      ) : k === 3 ? (
        <g fill={c}>
          <circle r="2.6" cx="8" cy="8" />
          <circle r="2.6" cx="24" cy="24" />
        </g>
      ) : k === 4 ? (
        <g stroke={c} strokeWidth=".8" fill="none">
          <path d="M0 32Q27 13 16 8M10 23Q-2 20 1 13Q9 13 10 23Q29 21 27 14Q20 14 10 23" />
          {times(5, (i) => (
            <ellipse cx="16" cy="4.5" rx="3" ry="4" transform={`rotate(${72 * i} 16 9)`} />
          ))}
        </g>
      ) : k === 5 ? (
        <path d={heart} transform="translate(16 16) scale(.55)" fill={c} />
      ) : k === 6 ? (
        <text fontSize="6" fill={c} transform="rotate(-9 16 16)">
          {times(4, (i) => (
            <tspan x="-2" y={i * 8 + 6}>
              {[en.laGazette, en.desPTales, en.joliMatin, en.enFleurs][i]}
            </tspan>
          ))}
        </text>
      ) : k === 7 ? (
        <path
          d="M0 0Q32 16 0 32Q16 0 32 32Q0 16 32 0Q16 32 0 0Z"
          fill="none"
          stroke={c}
          strokeWidth="3"
        />
      ) : k === 8 ? (
        <path d="M0 4H32M0 12H32M0 20H32M0 28H32" stroke={c} strokeWidth="2" />
      ) : null}
    </pattern>
  )
}
export function Bow({ c = '#b54260', w, small = false }: { c?: string; w?: Wrap; small?: boolean }) {
  const id = useId(),
    a = dark(c, 0.62),
    b = dark(c, 0.27),
    h = light(c, 0.64),
    m = light(c, 0.32)
  const type = w?.ribbon || 0,
    style = w?.bow || 0,
    second = w?.second || h
  const y = ((w?.width || 100) / 100) * (type === 4 ? 0.35 : 1),
    tail = ((w?.tail || 100) / 100) * (style === 2 ? 1.36 : small ? 0.52 : 1),
    bend = w?.curve || 0
  if (style === 5) return null
  const loops = (l: number) =>
    [-1, 1].map((sign, i) => (
      <g key={i} transform={`scale(${sign * l} ${l * y}) rotate(${i ? 6 : -6})`}>
        <path
          d="M2 -4C31 -30 81 -60 96 -42C105 -31 113 -2 102 10C81 34 39 15 4 8Z"
          fill={paint(id + '1')}
          stroke={b}
          strokeWidth="1.1"
        />
        <path d="M8 3Q73 -39 96 -37Q86 -27 91 -13Q75 -24 8 3" fill={h} opacity=".55" />
        <path d="M7 5C53 -3 87 -24 100 0C94 24 53 16 7 5" fill={paint(id + '2')} />
        <path d="M15 6Q70 -4 97 5Q87 21 55 14Q26 10 15 6" fill={a} opacity=".5" />
        <path d="M6 0Q52 -37 78 -39M11 9Q61 19 86 17" stroke={h} strokeWidth="1.4" fill="none" />
        <path
          d="M2 -4C31 -30 81 -60 96 -42C105 -31 113 -2 102 10C81 34 39 15 4 8Z"
          fill={paint(id + 'p')}
          opacity=".55"
        />
      </g>
    ))
  return (
    <g>
      <defs>
        <Gradient
          id={id + '1'}
          colors={type === 1 ? [a, b, c, b, a] : [a, c, m, h, m, c, b, a, m]}
          x={1}
          y={0.12}
        />
        <Gradient id={id + '2'} colors={[a, b, c, m, b, a]} x={1} y={0} />
        <Gradient
          id={id + '3'}
          colors={type === 1 ? [c, b, c, b] : [a, c, h, m, c, b, m, h, c, a]}
          x={0.23}
        />
        <Pattern id={id + 'p'} c={second} k={[0, 0, 7, 8, 0, 3, 1, 2][type]} s={65} />
      </defs>
      {[-1, 1].map((t, i) => {
        const path = `M4 -2 C29 39 ${93 + bend} 46 ${72 + bend} 88 Q${57 + bend} 130 ${115 + bend} 155 L${79 + bend} 151 L${66 + bend} 174 C${14 + bend} 130 ${56 + bend} 92 ${40 + bend} 68 Q25 41 -5 9Z`
        return (
          <g key={t} transform={`rotate(${i ? -9 : 13}) scale(${t * y} ${tail * (i ? 0.8 : 1)})`}>
            <path d={path} fill={paint(id + '3')} stroke={b} strokeWidth="1" />
            <path
              d={`M9 13C56 60 ${73 + bend} 54 ${57 + bend} 103Q${43 + bend} 131 ${86 + bend} 151Q${50 + bend} 113 ${66 + bend} 94C${87 + bend} 55 36 44 9 13`}
              fill={h}
              opacity=".5"
            />
            <path d={path} fill={paint(id + 'p')} opacity=".56" />
          </g>
        )
      })}
      {style !== 4 && loops(1)}
      {style === 1 && <g transform="rotate(-16)">{loops(0.72)}</g>}
      {style === 3 && times(4, (i) => <g transform={`rotate(${45 * i})`}>{loops(0.54)}</g>)}
      <path d="M-16 -10Q0 -24 16 -11L14 14Q1 19 -13 14Q-21 4 -16 -10" fill={paint(id + '1')} stroke={b} />
      <path d="M-7 -11Q-14 7 -7 12" stroke={h} strokeWidth="2.8" fill="none" opacity=".72" />
    </g>
  )
}
export function Lace({ d, edge, c }: { d: string; edge: number; c: string }) {
  return (
    <g fill="none" stroke={c}>
      {edge !== 0 && (
        <path
          d={d}
          strokeWidth={edge === 2 ? 18 : 13}
          strokeLinecap="round"
          strokeDasharray={edge === 2 ? '1 4' : '1 10'}
        />
      )}
      <path d={d} strokeWidth="3" />
      {edge === 3 && (
        <path
          d={d}
          stroke={dark(c, 0.27)}
          strokeWidth="3.4"
          strokeDasharray="1 10"
          strokeLinecap="round"
        />
      )}
    </g>
  )
}
export function Paper({ w, back = false }: { w: Wrap; back?: boolean }) {
  const id = useId(),
    { mat, shape: q, inner, edge, layers } = w
  const outer = mat === 0 ? (w.outer === '#f7d3cd' ? '#c89a66' : dark(w.outer, 0.16)) : w.outer
  const o = outer,
    h = light(o, 0.82),
    s = dark(o, 0.35)
  const path = [
    'M-183 -153Q-95 -104 46 -23L74 139L-52 143Q-133 -9 -183 -153',
    'M-205 -166Q-155 -147 -94 -163Q-38 -114 28 -78L93 132Q27 166 -75 145Z',
    'M-190 -158Q0 1 190 -158Q137 44 0 142Q-125 60 -190 -158',
    'M-141 -91H141V137H-141Z',
    'M-149 -92Q0 -65 149 -92L142 101Q0 162 -142 101Z',
    'M-158 -74H158L116 108Q0 149 -116 108Z',
    'M-86 -98Q-54 -52 -92 45L-82 134H82L92 45Q54 -52 86 -98Z',
    'M-74 -103Q-48 -66 -88 -17Q-138 34 -61 134H61Q138 34 88 -17Q48 -66 74 -103Z',
  ][q]
  if (!path) return null
  return (
    <g transform={`translate(240 416) scale(${w.size / 100})`} opacity={mat === 3 ? 0.7 : 1}>
      <defs>
        <Gradient
          id={id}
          colors={mat === 5 ? [s, o, h, o, s, h, o, h, s] : [s, o, h, o, light(o, 0.4), s]}
          x={1}
          y={0.08}
        />
        <Gradient
          id={id + 'light'}
          colors={[o, inner, light(inner, 0.85), dark(inner, 0.12), inner]}
          x={0.8}
          y={0.4}
        />
        <Gradient
          id={id + 'l'}
          colors={mat === 5 ? [s, o, h, o, h, s, h, o, h, s] : [s, h, o, s, o, h, o]}
          x={0.87}
          y={0.36}
        />
        <Pattern id={id + 'p'} c={w.pattern} k={q === 5 ? 1 : w.pat} s={w.scale} />
        <Pattern
          id={id + 'm'}
          c={mat === 2 ? '#fffdf6' : dark(o, 0.6)}
          k={mat === 2 ? 7 : mat === 4 ? 6 : 0}
        />
      </defs>
      {back ? (
        q < 3 ? (
          times(layers, (i) => (
            <g transform={`rotate(${[0, -16, 15][i]}) scale(${1 - i * 0.05})`}>
              <path
                d="M-44 61L-201 -199L-126 -302L-55 -275L-1 -333L99 -278L165 -284L195 -180L42 64Z"
                fill={paint(id + 'light')}
                stroke={dark(inner, 0.16)}
              />
              <Lace
                d="M-201 -199L-126 -302L-55 -275L-1 -333L99 -278L165 -284L195 -180"
                edge={edge}
                c={light(inner, 0.85)}
              />
            </g>
          ))
        ) : q === 5 ? (
          <ellipse rx="119" ry="180" cy="-93" stroke={s} strokeWidth="14" fill="none" />
        ) : null
      ) : q <= 1 ? (
        [-1, 1].map((t, i) => (
          <g key={i} transform={`scale(${t} 1)`}>
            {layers > 1 && (
              <path
                d="M-200 -187Q-107 -121 -24 -52L54 112L-38 133Z"
                stroke={dark(inner, 0.22)}
                fill={paint(id + 'light')}
              />
            )}
            <path d={path} fill={paint(id + (i ? 'l' : ''))} stroke={s} strokeWidth=".9" />
            <path d={path} fill={paint(id + 'p')} opacity=".6" />
            <path d={path} fill={paint(id + 'm')} opacity=".55" />
            <path d="M-173 -137Q-125 -60 -22 1L-126 -106L1 0L-63 -36Z" fill={s} opacity=".35" />
            <path d="M-145 -120L-28 1L-119 -92L14 5Z" fill={h} opacity=".66" />
            <Lace
              d={q === 0 ? 'M-183 -153Q-95 -104 46 -23' : 'M-205 -166Q-155 -147 -94 -163Q-38 -114 28 -78'}
              edge={edge}
              c={h}
            />
          </g>
        ))
      ) : (
        <g opacity={q === 6 ? 0.58 : 1}>
          <path d={path} fill={paint(id)} stroke={s} strokeWidth="2" />
          <path d={path} fill={paint(id + 'p')} opacity=".62" />
          <path d={path} fill={paint(id + 'm')} opacity=".55" />
          <Lace
            d={
              [
                '',
                '',
                'M-190 -158Q0 1 190 -158',
                'M-141 -91H141',
                'M-149 -92Q0 -65 149 -92',
                'M-158 -74H158',
                'M-86 -98H86',
                'M-74 -103H74',
              ][q]
            }
            edge={edge}
            c={h}
          />
        </g>
      )}
    </g>
  )
}
export function Finish({ w }: { w: Wrap }) {
  const id = useId(),
    { c, tag, tc, text, string, charm, metal } = w
  const gold = ['#e3b45f', '#bbbcc5', '#e49e85'][metal]
  const width = ([68, 95, 122, 142, 145, 138, 82, 102, 23][w.shape] * w.size) / 100
  return (
    <g transform={`translate(240 ${416 + w.pos}) rotate(${w.tilt})`}>
      <defs>
        <Gradient
          id={id}
          colors={[dark(c, 0.45), light(c, 0.55), c, dark(c, 0.45), light(c, 0.18)]}
          x={1}
          y={0.1}
        />
        <Pattern id={id + 'p'} c={w.second} k={[0, 0, 7, 8, 0, 3, 1, 2][w.ribbon]} s={55} />
      </defs>
      <g transform={`scale(1 ${(w.width / 100) * (w.ribbon === 4 ? 0.17 : 1)})`}>
        {w.ribbon === 5 ? (
          times(21, (i) => (
            <circle
              cx={width * (i / 10 - 1)}
              cy={4 * Math.sin(i * 0.15)}
              r={width / 20}
              stroke="#af9073"
              fill="#fffaea"
            />
          ))
        ) : (
          <>
            <rect x={-width} y="-13" width={width * 2} height="28" fill={paint(id)} rx="5" />
            <rect x={-width} y="-13" width={width * 2} height="28" fill={paint(id + 'p')} rx="5" />
          </>
        )}
      </g>
      <g className="sway">
        <g transform={`scale(${(w.bs / 100) * 0.81})`}>
          <Bow c={c} w={w} />
        </g>
      </g>
      {tag > 0 && (
        <g transform="rotate(-18)">
          <path d="M3 4Q0 50 73 55" stroke={string} strokeWidth="1.6" fill="none" />
          <g transform="translate(78 83) rotate(-9)" stroke={dark(tc, 0.4)} fill={tc}>
            {tag === 1 ? (
              <path d="M-45 -32H45V36H-45L-59 2Z" />
            ) : tag === 2 ? (
              <ellipse rx="56" ry="40" />
            ) : tag === 3 ? (
              <path transform="scale(4)" d={heart} />
            ) : (
              <rect x="-50" y="-33" width="100" height="66" />
            )}
            <circle cx={tag === 3 ? 0 : -40} cy="0" r="3.2" fill={string} />
            <text
              textAnchor="middle"
              stroke="none"
              fill="#7a1f2e"
              fontFamily="Pinyon Script"
              fontSize={Math.min(25, 175 / Math.min(15, text.length))}
              y={text.length > 15 ? -3 : 5}
            >
              {text.slice(0, 15)}
              <tspan x="0" dy="15">
                {text.slice(15)}
              </tspan>
            </text>
            {text.length < 16 && (
              <path d={heart} fill="#a3384b" stroke="none" transform="translate(0 19) scale(.4)" />
            )}
          </g>
        </g>
      )}
      {charm > 0 && (
        <g stroke={dark(gold, 0.36)} fill={gold}>
          <path d="M3 8Q-14 27 0 60" stroke={gold} strokeWidth="3" strokeDasharray="2 1.4" fill="none" />
          <g transform="translate(0 68)">
            {charm === 1 ? (
              <path d={heart} />
            ) : charm === 3 ? (
              <path d="M-4 -7a7 7 0 1 1 8 0V14H12V20H-3Z" />
            ) : charm === 5 ? (
              <g transform="scale(.35)">
                <Extras k={56} c="#bc3143" />
              </g>
            ) : (
              <ellipse rx="12" ry="17" fill={charm === 4 ? '#fff9eb' : gold} />
            )}
            {charm === 6 && (
              <text y="6" textAnchor="middle" fill="#601f2a">
                {w.initial}
              </text>
            )}
            {charm === 2 && <path d={heart} transform="scale(.58)" fill="#ffefc5" />}
          </g>
        </g>
      )}
    </g>
  )
}
