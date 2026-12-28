import { en } from './copy'
import { useId, useRef, useState, useEffect, type PointerEvent } from 'react'
import { use, notify, type Design, type Deco, type Ink } from './model'
import { coords, clamp } from './Canvas'
import { Gradient, light, dark, heart, paint, times, Extras, Rose, Leaf } from './Botany'
import { fonts } from './copy'
import { Bow, Pattern, Lace } from './Wrap'
import { part } from './UI'
type Card = Design['p']
export const cardDims = [
  [432, 540],
  [458, 320],
  [432, 432],
  [400, 490],
]
const measure = document.createElement('canvas').getContext('2d')!
function wrap(text: string, w: number) {
  const lines: string[] = []
  for (const para of text.split('\n')) {
    let l = ''
    for (const word of para.split(/(\s+)/)) {
      if (measure.measureText(l + word).width > w && l) {
        lines.push(l.trimEnd())
        l = ''
      }
      for (const ch of word) {
        if (measure.measureText(l + ch).width > w) {
          lines.push(l)
          l = ''
        }
        if (l || ch.trim()) l += ch
      }
    }
    lines.push(l)
  }
  return lines
}
export function typeset(p: Card) {
  const [width, height] = cardDims[p.size],
    margin = [46, 45, 42, 54, 33][p.layout] || 42
  const maxW = width - 2 * margin,
    space = height - margin * 2 - (p.layout === 1 ? 32 : 0)
  for (let size = p.fs; size >= 12; size--) {
    const lines: { v: string; size: number; weight: number; y: number }[] = []
    let y = 0
    for (const [i, str] of [p.to, p.msg, p.from, p.date].entries()) {
      if (!str) continue
      const fs = i === 3 ? Math.max(12, size * 0.72) : size
      measure.font = `${p.font === 0 ? 600 : 400} ${fs}px "${fonts[p.font]}"`
      if (y) y += fs * 0.52
      for (const v of wrap(str, maxW)) {
        y += fs * p.spacing
        lines.push({ v, size: fs, weight: p.font === 0 ? 600 : 400, y })
      }
    }
    if (y <= space || size === 12)
      return {
        lines,
        overflow: y > space,
        y: (height - y) / 2 - size * 0.29 + (p.layout === 1 ? 13 : 0),
        x: [margin, width / 2, width - margin][p.align],
      }
  }
  throw Error('Card text size')
}
export function Petals({ c = '#d57788' }: { c?: string }) {
  return (
    <g>
      <Leaf c="#749368" s={0.72} r={-77} y={8} />
      <Leaf c="#749368" s={0.75} r={-10} y={11} />
      {times(6, (i) => (
        <ellipse
          rx="8"
          ry="14"
          cy="-10"
          transform={`rotate(${60 * i})`}
          fill={i % 2 ? c : light(c, 0.32)}
          stroke={dark(c, 0.28)}
        />
      ))}
      <circle r="6" fill="#cd9043" />
    </g>
  )
}
export const stickers = [
  en.roseSticker,
  en.bowSticker,
  en.heartSticker,
  en.postageStamp,
  en.postmark,
  en.lipstickKiss,
  en.pressedPetals,
  en.washiTape,
]
function Mini({ p, a }: { p: Card; a: Deco }) {
  const id = useId(),
    k = a.kind
  return (
    <g>
      {k === 0 ? (
        <g transform="scale(.45)">
          <Rose c="#e68692" />
        </g>
      ) : k === 1 ? (
        <g transform="scale(.32)">
          <Bow small />
        </g>
      ) : k === 2 ? (
        <path d={heart} fill="#b5334b" transform="scale(1.8)" />
      ) : k === 3 ? (
        <g transform="rotate(8)">
          <rect
            x="-28"
            y="-34"
            width="56"
            height="68"
            stroke="#c29675"
            strokeDasharray="3 3"
            strokeWidth="4"
            fill="#f7ead1"
          />
          <g transform="scale(.7)">
            <Petals />
          </g>
          <text y="26" fontSize="10" textAnchor="middle" fill="#853238">
            {en.fleur50}
          </text>
        </g>
      ) : k === 4 ? (
        <g transform="rotate(-16)" fill="none" stroke="#674d42">
          <circle r="35" />
          <circle r="30" />
          {times(3, (i) => (
            <path d={`M-74 ${-13 + i * 10}q10 -9 20 0t20 0`} />
          ))}
          <text textAnchor="middle" stroke="none" fill="#674d42" fontSize="11">
            <tspan y="-3" x="0">
              {p.city}
            </tspan>
            <tspan x="0" dy="15">
              {p.postdate}
            </tspan>
          </text>
        </g>
      ) : k === 5 ? (
        <path
          fill="#b32a47"
          d="M-32 0Q-14 -16 -6 -14L0 -10Q10 -19 30 0Q-2 27 -32 0M-25 0Q0 5 23 0Q2 -4 -25 0"
        />
      ) : k === 6 ? (
        <Petals />
      ) : k === 7 ? (
        <g transform="rotate(-16)">
          <Pattern id={id} k={1} c="#ac4050" s={26} />
          <rect width="90" height="24" x="-45" y="-12" fill="#f4c5c5" />
          <rect width="90" height="24" x="-45" y="-12" fill={paint(id)} />
        </g>
      ) : p.photos[k - 8] ? (
        <g transform="rotate(-6)">
          <defs>
            <clipPath id={id}>
              {p.frame === 1 ? (
                <ellipse rx="60" ry="67" />
              ) : (
                <rect x="-60" y="-60" width="120" height="120" />
              )}
            </clipPath>
          </defs>
          {p.frame === 1 ? (
            <ellipse rx="66" ry="73" fill="white" />
          ) : (
            <rect
              x="-68"
              y="-68"
              width="136"
              height={p.frame === 0 ? 157 : 136}
              fill="white"
              stroke="#e1bca9"
              strokeWidth={p.frame === 2 ? 6 : 1}
              strokeDasharray={p.frame === 2 ? '3 4' : 'none'}
            />
          )}
          <image
            href={p.photos[k - 8]}
            x="-60"
            y="-67"
            width="120"
            height="134"
            clipPath={paint(id)}
            preserveAspectRatio="xMidYMid slice"
          />
        </g>
      ) : null}
    </g>
  )
}
export type EditArt = { tool: number; color: string; active: number; select: (i: number) => void }
export function Postcard({
  d,
  side = 0,
  edit,
  plain = false,
}: {
  d: Design
  side?: number
  edit?: EditArt
  plain?: boolean
}) {
  const id = useId(),
    p = d.p,
    [w, h] = cardDims[p.size],
    x = 240 - w / 2,
    y = 300 - h / 2
  const [, redraw] = useState(0)
  useEffect(() => {
    let mounted = true
    document.fonts.load(`${p.font === 0 ? 600 : 400} 24px "${fonts[p.font]}"`).then(() => {
      if (mounted) redraw((v) => v + 1)
    })
    return () => {
      mounted = false
    }
  }, [p.font])
  const { lines, overflow, x: tx, y: ty } = typeset(p)
  const drag = useRef<null | { i: number; x: number; y: number; live: boolean }>(null)
  const rim = `M17 17H${w - 17}V${h - 17}H17Z`,
    color = dark(p.paper, 0.43)
  const tool = edit?.tool || 0
  useEffect(() => {
    if (overflow && edit) notify(en.yourNoteIsTooLongShorten)
  }, [overflow, !!edit])
  function down(e: PointerEvent<SVGSVGElement>) {
    if (!edit) return
    const pt = coords(e.currentTarget, e)
    e.currentTarget.setPointerCapture(e.pointerId)
    const i = Number((e.target as Element).closest('[data-id]')?.getAttribute('data-id') ?? -1)
    if (tool === 2) {
      if (i >= 0) {
        const kind = p.decals[i].kind
        part('p').update({
          decals: p.decals
            .filter((_, j) => i !== j)
            .map((a) => (kind === 8 && a.kind === 9 ? { ...a, kind: 8 } : a)),
          photos: p.photos.filter((_, j) => j !== kind - 8),
        })
      } else
        part('p').update({
          draw: p.draw.filter(
            (a) =>
              a.side !== side ||
              !a.pts.some((v, j, arr) => j % 2 === 0 && Math.hypot(v - pt.x, arr[j + 1] - pt.y) < 18),
          ),
        })
      edit.select(-1)
      return
    }
    if (tool === 1) {
      if (p.draw.length >= 200 || p.draw.reduce((n, a) => n + a.pts.length, 0) > 15000)
        return notify(en.theDrawingIsFullEraseA)
      const ink: Ink = { side, c: edit.color, pts: [pt.x, pt.y, pt.x + 1, pt.y] }
      part('p').update({ draw: [...p.draw, ink] })
      drag.current = { i: -1, ...pt, live: true }
      return
    }
    edit.select(i)
    if (i >= 0) drag.current = { i, x: p.decals[i].x - pt.x, y: p.decals[i].y - pt.y, live: false }
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    const a = drag.current
    if (!a || !edit) return
    const pt = coords(e.currentTarget, e),
      now = use.getState().d.p
    if (a.i < 0) {
      const last = now.draw.at(-1)
      if (!last || last.pts.length > 2500 || Math.hypot(pt.x - a.x, pt.y - a.y) < 3) return
      part('p').update(
        { draw: [...now.draw.slice(0, -1), { ...last, pts: [...last.pts, pt.x, pt.y] }] },
        true,
      )
      Object.assign(a, pt)
    } else {
      part('p').update(
        {
          decals: now.decals.map((b, j) =>
            a.i === j
              ? {
                  ...b,
                  x: clamp(pt.x + a.x, x + 20, x + w - 20),
                  y: clamp(pt.y + a.y, y + 20, y + h - 20),
                }
              : b,
          ),
        },
        a.live,
      )
      a.live = true
    }
  }
  return (
    <svg
      viewBox={plain ? `${x} ${y} ${w} ${h}` : '0 0 480 600'}
      role="img"
      aria-label={side ? en.backOfPostcard : [p.to, p.msg, p.from, p.date].join(' ') || en.postcard}
      className="stationery"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
    >
      <defs>
        <clipPath id={id}>
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
        <pattern id={id + 'paper'} patternUnits="userSpaceOnUse" width="6" height="6">
          <path
            d={p.texture === 1 ? 'M0 0V6M0 1H6' : 'M0 3L2 2M4 5L3 4'}
            stroke={color}
            strokeWidth=".5"
          />
        </pattern>
        <Gradient
          id={id + 'aged'}
          colors={[color, p.paper, light(p.paper, 0.5), p.paper, color]}
          x={0.22}
        />
      </defs>
      {!plain && <rect width="480" height="600" fill={d.bg} />}
      <g clipPath={paint(id)}>
        <g transform={`translate(${x} ${y})`}>
          <rect
            width={w}
            height={h}
            fill={p.texture === 3 ? paint(id + 'aged') : p.paper}
            stroke={color}
            strokeWidth="2"
          />
          {p.texture > 0 && <rect width={w} height={h} fill={paint(id + 'paper')} opacity=".28" />}
          {p.size === 3 && <path d={`M8 0V${h}M12 0V${h}`} stroke={color} />}
          {p.border === 1 ? (
            <g stroke={color} fill="none">
              <path d={rim} />
              <rect x="22" y="22" width={w - 44} height={h - 44} />
            </g>
          ) : p.border === 2 || p.border === 3 ? (
            <Lace d={rim} edge={p.border === 2 ? 1 : 3} c={light(color, 0.4)} />
          ) : p.border === 4 ? (
            <g>
              <path d={rim} fill="none" stroke={color} />
              {times(4, (i) => (
                <g
                  transform={`translate(${i % 2 ? w - 27 : 27} ${i > 1 ? h - 27 : 27}) scale(${i % 2 ? 0.67 : -0.67} ${i > 1 ? 0.67 : -0.67})`}
                >
                  <Petals c={i % 2 ? '#df99a4' : '#ce6879'} />
                </g>
              ))}
            </g>
          ) : p.border === 5 ? (
            <g transform="translate(42 33) rotate(-38) scale(.45)">
              <Bow small />
            </g>
          ) : null}
          {p.layout === 1 ? (
            <>
              <rect x="27" y="27" width={w - 54} height={h - 54} fill="#fffdfa" stroke="#d9bdac" />
              <g transform={`translate(${w / 2} 32)`}>
                <Mini p={p} a={{ kind: 7 } as Deco} />
              </g>
            </>
          ) : p.layout === 2 ? (
            <path
              d={rim}
              stroke="#994342"
              strokeDasharray="15 12"
              strokeWidth="7"
              opacity=".55"
              fill="none"
            />
          ) : p.layout === 3 ? (
            <path
              d={heart}
              transform={`translate(${w / 2} ${h / 2}) scale(10)`}
              fill="#cc405d"
              opacity=".08"
            />
          ) : null}
          {side ? (
            <g transform={`translate(${w / 2} ${h / 2})`}>
              <g transform="translate(0 -30) scale(.6)">
                <Petals />
              </g>
              <text fill={p.ink} textAnchor="middle" y="31" fontFamily="Pinyon Script" fontSize="32">
                {en.maisonFleur}
              </text>
            </g>
          ) : (
            <g
              fill={p.ink}
              fontFamily={fonts[p.font]}
              textAnchor={(['start', 'middle', 'end'] as const)[p.align]}
            >
              {lines.map((l, i) => (
                <text key={i} x={tx} y={ty + l.y} fontWeight={l.weight} fontSize={l.size}>
                  {l.v}
                </text>
              ))}
            </g>
          )}
        </g>
        {p.decals.map(
          (a, i) =>
            side === a.side && (
              <g
                key={i}
                data-id={i}
                transform={`translate(${a.x} ${a.y}) scale(${a.size / 100})`}
                style={{ cursor: 'grab' }}
              >
                <Mini a={a} p={p} />
                {edit && (
                  <rect
                    x="-37"
                    y="-37"
                    width="74"
                    height="74"
                    fill="transparent"
                    stroke={edit.active === i ? '#a04155' : 'none'}
                    strokeDasharray="4 4"
                  />
                )}
              </g>
            ),
        )}
        {p.draw.map(
          (a, i) =>
            a.side === side && (
              <polyline
                key={i}
                stroke={a.c}
                points={a.pts.join(' ')}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            ),
        )}
      </g>
    </svg>
  )
}
export function Envelope({ d, open = false }: { d: Design; open?: boolean }) {
  const { e, p } = d,
    id = useId(),
    c = e.color,
    a = dark(c, 0.3),
    s = e.wax
  const name = e.name || p.to
  const flap = e.flap === 1 ? 'M40 180Q240 508 440 180Z' : 'M40 180L234 342Q240 348 246 342L440 180Z'
  return (
    <svg viewBox="0 0 480 600" role="img" aria-label={en.sealedEnvelope + name}>
      <defs>
        <Gradient id={id} colors={[light(c, 0.64), c, a]} x={0.35} />
        <Gradient id={id + 'wax'} colors={[light(s, 0.44), s, dark(s, 0.6), s, light(s, 0.18)]} x={0.8} />
        <Pattern id={id + 'liner'} c={dark(c, 0.47)} k={[0, 4, 1, 2, 5][e.liner]} s={70} />
      </defs>
      <g stroke={a} strokeWidth="1.5">
        <rect x="40" y="180" width="400" height="265" fill={c} rx="5" />
        {open && (
          <g transform="translate(0 360) scale(1 -1)">
            <path d={flap} fill={c} />
            <path d={flap} fill={paint(id + 'liner')} />
          </g>
        )}
        {open && (
          <g className="slide-card">
            <rect x="75" y="105" width="330" height="240" fill={p.paper} />
            <g transform="translate(240 168)">
              <Petals />
            </g>
          </g>
        )}
        <path d="M40 180L240 335L440 180V445H40Z" fill={paint(id)} />
        <path d="M40 445L240 284L440 445Z" fill={light(c, 0.24)} />
        {!open && (
          <>
            <path d={flap} fill={paint(id)} />
            <path d={flap} fill={paint(id + 'liner')} opacity=".45" />
            {e.flap === 2 && <Lace d={flap} c={c} edge={1} />}
          </>
        )}
      </g>
      {e.tie && (
        <g>
          <path d="M40 308H440M240 180V445" stroke={d.w.c} strokeWidth="13" />
          <g transform="translate(240 308) scale(.68)">
            <Bow c={d.w.c} small />
          </g>
        </g>
      )}
      {!open && (
        <g transform="translate(240 312)">
          <path
            d="M-38 6Q-43 -24 -21 -31Q-14 -43 7 -37Q37 -36 36 -13Q49 9 30 23Q28 42 4 38Q-27 43 -32 22Z"
            fill={paint(id + 'wax')}
          />
          <circle r="30" fill={s} stroke={light(s, 0.32)} strokeWidth="3" />
          {e.symbol === 0 ? (
            <g transform="scale(.36)">
              <Extras k={53} c={light(s, 0.47)} />
            </g>
          ) : e.symbol === 1 ? (
            <g transform="scale(.34)">
              <Rose c={light(s, 0.27)} />
            </g>
          ) : e.symbol === 2 ? (
            <path d={heart} transform="scale(1.5)" fill={light(s, 0.48)} />
          ) : (
            <text
              y="14"
              fontFamily="Pinyon Script"
              textAnchor="middle"
              fill={light(s, 0.7)}
              fontSize="40"
            >
              {e.initial}
            </text>
          )}
        </g>
      )}
      <text
        x="240"
        y="404"
        textAnchor="middle"
        fontFamily="Pinyon Script"
        fontSize={Math.min(40, 580 / Math.max(name.length, 1))}
        fill={dark(c, 0.8)}
      >
        {name}
      </text>
    </svg>
  )
}
