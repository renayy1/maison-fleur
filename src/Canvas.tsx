import { en } from './copy'
import { useRef, useState, useEffect, memo, type PointerEvent as PE, type ReactNode } from 'react'
import {
  Copy,
  FlipHorizontal,
  BringToFront,
  SendToBack,
  Lock,
  Unlock,
  Trash2,
  RotateCw,
} from 'lucide-react'
import { use, type Stem, type Design } from './model'
import { Bloom, Leaf, dark } from './Botany'
import { Paper, Finish } from './Wrap'
import { act, Icon, actionLabel } from './UI'
import { flora } from './copy'
export const clamp = (a: number, min: number, max: number) => Math.max(min, Math.min(max, a))
export function coords(svg: SVGSVGElement, e: { clientX: number; clientY: number }) {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
  return { x: Math.round(p.x), y: Math.round(p.y) }
}
type Point = { x: number; y: number }
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const angle = (a: Point, b: Point) => (Math.atan2(a.y - b.y, a.x - b.x) * 180) / Math.PI
export const describe = (d: Design) =>
  en.bouquetOf + (Array.from(new Set(d.items.map((b) => flora[b.k].name))).join(', ') || en.noFlowersYet)
const StemPath = memo(function StemPath({ b }: { b: Stem }) {
  const { x, y, green, length, curve, k } = b
  if (k > 50) return null
  const tx = 240 + (240 - x) * 0.08,
    ty = 416 + (66 * length) / 100
  return (
    <g opacity={b.opacity / 100}>
      <path
        d={`M${x} ${y}Q${(x + 240) / 2 + curve} ${(416 + y) / 2} 240 416L${tx} ${ty}`}
        fill="none"
        stroke={dark(green, 0.18)}
        strokeWidth={(4 * b.size) / 100}
        strokeLinecap="round"
      />
      {k < 44 && (
        <g
          transform={`translate(${x + (tx - x) * 0.24 + curve * 0.36} ${y + (ty - y) * 0.24}) rotate(${angle(b, { x: 240, y: 440 }) + 90}) scale(${b.size / 100})`}
        >
          <Leaf c={green} r={-68} s={0.93} w={0.95} />
          <Leaf c={green} r={60} y={24} s={0.84} w={0.9} />
        </g>
      )}
    </g>
  )
})
export function Bouquet({
  d,
  wrapped = true,
  play = false,
  children,
  handle,
  selected = '',
  ...props
}: {
  d: Design
  wrapped?: boolean
  play?: boolean
  children?: ReactNode
  handle?: (e: PE, b: Stem, mode?: string) => void
  selected?: string
} & Omit<React.SVGProps<SVGSVGElement>, 'd'>) {
  const current = d.items.find((b) => b.id === selected)
  const tr = (b: Stem) => `translate(${b.x} ${b.y}) rotate(${b.rotation}) scale(${b.size / 100})`
  return (
    <svg viewBox="0 0 480 600" role="img" aria-label={describe(d)} {...props}>
      <rect width="480" height="600" fill={d.bg} />
      {wrapped && !!d.items.length && <Paper w={d.w} back />}
      {d.items.map((b) => (
        <StemPath key={b.id} b={b} />
      ))}
      {d.items.map((b, i) => (
        <g
          key={b.id}
          opacity={b.opacity / 100}
          transform={tr(b)}
          style={handle ? { cursor: b.lock ? 'default' : 'grab' } : undefined}
          onPointerDown={(e) => handle?.(e, b)}
        >
          <g transform={b.flip ? 'scale(-1 1)' : undefined}>
            <g
              className={play || handle ? 'bloom' : ''}
              style={{ animationDelay: play ? Math.min(1500, i * 95) + 'ms' : '0s' }}
            >
              <Bloom b={b} />
            </g>
            {handle && <circle r="56" fill="transparent" />}
          </g>
        </g>
      ))}
      {wrapped && !!d.items.length && (
        <g pointerEvents="none">
          <Paper w={d.w} />
          <Finish w={d.w} />
        </g>
      )}
      {children}
      {current && (
        <g transform={tr(current)} stroke="#9c334a" strokeWidth="2" fill="white">
          <rect
            x="-67"
            y="-67"
            width="134"
            height="134"
            fill="none"
            strokeDasharray="7 6"
            pointerEvents="none"
          />
          {!current.lock && (
            <>
              <path d="M0 -67V-97" pointerEvents="none" />
              {[
                [0, -97],
                [67, 67],
                [-67, -67],
                [-67, 67],
                [67, -67],
              ].map(([x, y], i) => (
                <g
                  key={i}
                  transform={`translate(${x} ${y}) scale(${100 / current.size})`}
                  style={{ cursor: i ? 'nwse-resize' : 'grab' }}
                  onPointerDown={(e) => handle?.(e, current, i ? 'size' : 'turn')}
                >
                  <circle r="19" stroke="none" fill="transparent" />
                  <circle r={i ? 7 : 13} />
                  {!i && <RotateCw x={-8} y={-8} size={16} color="#7a1f2e" />}
                </g>
              ))}
            </>
          )}
        </g>
      )}
    </svg>
  )
}
export function Editor({ wrapped }: { wrapped: boolean }) {
  const { d, sel, set, change, add } = use(),
    b = d.items.find((v) => v.id === sel)
  const ref = useRef<HTMLDivElement>(null)
  const [menu, show] = useState<Point | null>(null),
    [guide, snap] = useState(false)
  const hold = useRef(0),
    pointers = useRef(new Map<number, Point>()),
    drag = useRef<{ item: Stem; start: Point; second?: Point; mode: string; live: boolean } | null>(null)
  const [width, resize] = useState(380)
  useEffect(() => {
    const ob = new ResizeObserver((entries) => resize(entries[0].contentRect.width))
    ob.observe(ref.current!)
    return () => {
      ob.disconnect()
      clearTimeout(hold.current)
    }
  }, [])
  function end() {
    drag.current = null
    pointers.current.clear()
    clearTimeout(hold.current)
    snap(false)
  }
  function menuAt(x: number, y: number) {
    end()
    show({ x: clamp(x, 4, innerWidth - 206), y: clamp(y, 4, innerHeight - 404) })
  }
  function start(e: PE, item: Stem, mode = 'move') {
    e.stopPropagation()
    show(null)
    const svg = ref.current!.querySelector('svg')!
    svg.setPointerCapture(e.pointerId)
    if (!pointers.current.size) {
      set({ sel: item.id })
      if (e.button === 2) return menuAt(e.clientX, e.clientY)
      hold.current = window.setTimeout(() => menuAt(e.clientX, e.clientY), 550)
    } else clearTimeout(hold.current)
    pointers.current.set(e.pointerId, coords(svg, e))
    const [a, z] = [...pointers.current.values()]
    drag.current = { item: z && b ? b : item, start: a, second: z, mode, live: false }
  }
  function move(e: PE<SVGSVGElement>) {
    const v = drag.current
    if (!v || v.item.lock || !pointers.current.has(e.pointerId)) return
    const p = coords(e.currentTarget, e)
    pointers.current.set(e.pointerId, p)
    const { item, start, mode, second } = v
    if (!second && dist(start, p) < 2 && !v.live) return
    clearTimeout(hold.current)
    const [a, z] = [...pointers.current.values()]
    const adjust = (f: Partial<Stem>) => {
      change(f, v.live)
      v.live = true
    }
    const scale = (amount: number) => clamp(Math.round(amount * item.size), 30, 200),
      rot = (deg: number) => Math.round((item.rotation + deg + 720) % 360)
    if (z && second)
      adjust({
        size: scale(dist(a, z) / Math.max(1, dist(start, second))),
        rotation: rot(angle(a, z) - angle(start, second)),
      })
    else if (mode === 'turn') adjust({ rotation: rot(angle(p, item) - angle(start, item)) })
    else if (mode === 'size') adjust({ size: scale(dist(p, item) / Math.max(1, dist(start, item))) })
    else {
      const x = clamp(item.x + p.x - start.x, 15, 465),
        y = clamp(item.y + p.y - start.y, 15, 580)
      snap(Math.abs(x - 240) < 6)
      adjust({ x: Math.abs(x - 240) < 6 ? 240 : x, y })
    }
  }
  return (
    <div ref={ref} className="editor">
      <Bouquet
        d={d}
        wrapped={wrapped}
        handle={start}
        selected={sel}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (pointers.current.size && b) start(e, b)
          else {
            set({ sel: '' })
            show(null)
          }
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const k = e.dataTransfer.getData('flower')
          if (k && flora[+k]) add(+k, coords(e.currentTarget, e))
        }}
      >
        {guide && <path d="M240 0V600" stroke="#bb697e" strokeDasharray="7 4" />}
        {!d.items.length && (
          <g pointerEvents="none" textAnchor="middle" fill="#7a1f2e">
            <path
              fill="none"
              stroke="#bf7586"
              d="M240 260Q196 225 218 216Q230 210 240 228Q252 207 264 216Q282 230 240 260Z"
            />
            <text x="240" y="310" fontSize="30" fontFamily="Cormorant Garamond">
              {en.pickYourFirstBloom}
            </text>
          </g>
        )}
      </Bouquet>
      {b && !menu && (
        <div
          className="floating"
          style={{
            left: clamp((b.x / 480) * width, Math.min(width / 2, 135), Math.max(width / 2, width - 135)),
            top: Math.max(2, ((b.y - b.size * 1.1) * width) / 480 - 48),
          }}
        >
          {[Copy, FlipHorizontal, BringToFront, SendToBack, b.lock ? Unlock : Lock, Trash2].map(
            (A, i) => (
              <Icon key={i} label={actionLabel(b, i)} disabled={b.lock && i !== 4} onClick={() => act(i)}>
                <A />
              </Icon>
            ),
          )}
        </div>
      )}
      {menu && b && (
        <div className="overlay" onPointerDown={() => show(null)}>
          <div
            className="context"
            style={{ top: menu.y, left: menu.x }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            {Array.from({ length: 10 }, (_, i) => (
              <button
                key={i}
                disabled={b.lock && ![4, 6].includes(i)}
                onClick={() => {
                  act(i)
                  show(null)
                }}
              >
                {actionLabel(b, i)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
