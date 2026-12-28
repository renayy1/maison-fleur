import { useState, useRef, useMemo, useLayoutEffect, useEffect, type PointerEvent as PE } from 'react'
import { createPortal } from 'react-dom'
import * as T from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrthographicCamera } from '@react-three/drei'
import {
  Copy,
  FlipHorizontal,
  BringToFront,
  SendToBack,
  Lock,
  Unlock,
  Trash2,
  Pause,
  Rotate3D,
  Expand,
  RotateCcw,
} from 'lucide-react'
import { World, pointCamera, pos } from './world'
import { use, type Design, type Stem } from './model'
import { V } from './silk'
import { limit, radius, homeView, type View } from './depth'
import { act, actionLabel, Icon } from './UI'
import { describe } from './Canvas'
import type { Props } from './Viewport'
const cameraFor = (p: Props, v: View, ratio: number) => {
  const cam = new T.OrthographicCamera()
  pointCamera(cam, p, v, ratio)
  return cam
}
const reduced = () => window.matchMedia('(prefers-reduced-motion:reduce)').matches
function Diorama({ p, v }: { p: Props; v: View }) {
  const world = useMemo(() => new World(), [])
  const { camera, invalidate, size } = useThree()
  useLayoutEffect(() => {
    world.sync(p, performance.now())
    invalidate()
  }, [world, p.d.items, p.d.w, p.d.e, p.d.p.to, p.mode, p.focus, p.d.view.light, p.bloom])
  useLayoutEffect(() => {
    if (camera instanceof T.OrthographicCamera) {
      pointCamera(camera, p, v, size.width / Math.max(size.height, 1))
      invalidate()
    }
  }, [camera, size, v, p.mode, p.focus, p.d.items])
  useEffect(() => () => world.dispose(), [world])
  useFrame(() => {
    if (world.motion(p, performance.now(), reduced())) invalidate()
  })
  return <primitive object={world.root} dispose={null} />
}
type Point = { x: number; y: number }
type Drag = {
  from: Point
  stem?: Stem
  v: View
  live: boolean
  mode: string
  dist: number
  angle?: number
}
const xyz = (p: T.Vector3, cam: T.Camera, w: number, h: number) => {
  const a = p.project(cam)
  return { x: ((a.x + 1) * w) / 2, y: ((1 - a.y) * h) / 2, z: a.z }
}
const poses: [string, number, number][] = [
  ['Front', 0, 0],
  ['Side', 90, 0],
  ['Top', 0, 90],
  ['¾', 38, 23],
]
export const lights = ['Morning', 'Golden hour', 'Candlelight', 'Moonlit']
export default function Stage(p: Props) {
  const { d, editing, mode, onView, inert } = p
  const studio = mode === 'studio'
  const [v, setV] = useState(d.view),
    [spin, auto] = useState(false),
    [menu, popup] = useState<Point | null>(null)
  const [lost, fail] = useState(false)
  const view = useRef(v),
    area = useRef<HTMLDivElement>(null),
    pointers = useRef(new Map<number, Point>()),
    drag = useRef<Drag | null>(null)
  const [dims, size] = useState([360, 450])
  const last = useRef(0),
    hold = useRef(0),
    delayed = useRef(0),
    touch = useRef(0)
  const id = use((s) => (editing ? s.sel : ''))
  const updateView = useRef(onView)
  updateView.current = onView
  const b = d.items.find((a) => a.id === id)
  const [w, h] = dims,
    cam = cameraFor(p, v, w / h)
  const focus = b ? xyz(pos(b), cam, w, h) : null
  const point = (clientX: number, clientY: number) => {
    const r = area.current!.getBoundingClientRect()
    return { x: clientX - r.left, y: clientY - r.top }
  }
  const local = (s: View) => {
    view.current = s
    setV(s)
  }
  const persist = (s: View) => updateView.current?.(s)
  const save = (s: View) => {
    clearTimeout(delayed.current)
    local(s)
    persist(s)
  }
  useEffect(() => {
    if (!menu) return
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') popup(null)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [menu])
  const go = (patch: Partial<View>) => {
    auto(false)
    save({ ...view.current, ...patch })
  }
  const zoom = (z: number) => ({ ...view.current, zoom: limit(Math.round(z), 50, 220) })
  useLayoutEffect(() => {
    local(d.view)
    auto(false)
  }, [d.view, mode])
  useEffect(() => {
    const el = area.current!
    const ob = new ResizeObserver(() => {
      if (el.clientWidth && el.clientHeight) size([el.clientWidth, el.clientHeight])
    })
    ob.observe(el)
    const wheel = (e: WheelEvent) => {
      if (inert) return
      e.preventDefault()
      auto(false)
      const next = zoom(view.current.zoom * Math.exp(-0.0016 * e.deltaY))
      local(next)
      clearTimeout(delayed.current)
      delayed.current = window.setTimeout(() => {
        updateView.current?.(view.current)
      }, 100)
    }
    const drop = (e: Event) => {
      const { x, y, k } = (e as CustomEvent).detail
      placeBloom(k, point(x, y))
    }
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('flowerdrop', drop)
    return () => {
      ob.disconnect()
      clearTimeout(delayed.current)
      clearTimeout(hold.current)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('flowerdrop', drop)
    }
  }, [mode])
  useEffect(() => {
    if (!spin) return
    let id = 0
    const t = performance.now(),
      start = view.current.az
    const stopToSave = (e: Event) => {
      if (e.target instanceof Node && !area.current?.parentElement?.contains(e.target)) {
        auto(false)
        updateView.current?.(view.current, true)
      }
    }
    document.addEventListener('pointerdown', stopToSave, true)
    document.addEventListener('keydown', stopToSave, true)
    const run = () => {
      const n = performance.now()
      if (n - last.current > 30) {
        const next = { ...view.current, az: Math.round((start + 0.019 * (n - t)) % 360) }
        if (next.az !== view.current.az) local(next)
        last.current = n
      }
      id = requestAnimationFrame(run)
    }
    id = requestAnimationFrame(run)
    return () => {
      cancelAnimationFrame(id)
      document.removeEventListener('pointerdown', stopToSave, true)
      document.removeEventListener('keydown', stopToSave, true)
    }
  }, [spin])
  function placeBloom(k: number, a: Point) {
    if (!editing || !Number.isInteger(k) || k < 0 || k > 57) return
    const el = area.current!,
      r = el.clientWidth / el.clientHeight
    const camera = cameraFor(p, view.current, r),
      q = V(
        (a.x / el.clientWidth) * 2 - 1,
        1 - (a.y / el.clientHeight) * 2,
        V().project(camera).z,
      ).unproject(camera)
    use
      .getState()
      .add(k, { x: limit(Math.round(240 + q.x), 15, 465), y: limit(Math.round(300 - q.y), 15, 580) })
  }
  function start(e: PE, action = '') {
    if (inert) return
    e.preventDefault()
    e.stopPropagation()
    area.current!.setPointerCapture(e.pointerId)
    const a = point(e.clientX, e.clientY)
    pointers.current.set(e.pointerId, a)
    popup(null)
    clearTimeout(hold.current)
    clearTimeout(delayed.current)
    if (spin) {
      auto(false)
      save(v)
    }
    if (pointers.current.size === 2) {
      const [f, z] = [...pointers.current.values()]
      const selected = drag.current?.stem
      drag.current = {
        from: a,
        dist: Math.max(1, Math.hypot(f.x - z.x, f.y - z.y)),
        angle: Math.atan2(z.y - f.y, z.x - f.x),
        stem: selected?.lock ? undefined : selected,
        mode: 'pinch',
        v: view.current,
        live: false,
      }
      return
    }
    const hit = action
      ? b
      : editing
        ? d.items
            .map((s) => ({ s, p: xyz(pos(s), cam, w, h) }))
            .filter(
              ({ s, p }) =>
                Math.hypot(a.x - p.x, a.y - p.y) <
                Math.max(14, ((radius(s) + 7) * cam.zoom * w) / (cam.right - cam.left)),
            )
            .sort((x, y) => x.p.z - y.p.z)[0]?.s
        : undefined
    if (editing) use.setState({ sel: hit?.id || '' })
    const context = () => {
      drag.current = null
      popup({ x: limit(e.clientX, 4, innerWidth - 212), y: limit(e.clientY, 4, innerHeight - 408) })
    }
    if (hit && !action) {
      if (e.button === 2) {
        context()
        return
      }
      hold.current = window.setTimeout(context, 540)
    }
    drag.current = { from: a, stem: hit, v: view.current, live: false, mode: action || 'move', dist: 0 }
  }
  function move(e: PE) {
    const g = drag.current
    if (!g || !pointers.current.has(e.pointerId)) return
    const a = point(e.clientX, e.clientY)
    pointers.current.set(e.pointerId, a)
    const dx = a.x - g.from.x,
      dy = a.y - g.from.y
    if (g.mode !== 'pinch' && !g.live && Math.hypot(dx, dy) < 3) return
    clearTimeout(hold.current)
    const s = g.stem
    if (g.mode === 'pinch') {
      const [f, z] = [...pointers.current.values()]
      if (!z) return
      const factor = Math.hypot(f.x - z.x, f.y - z.y) / g.dist
      if (s) {
        const change = ((Math.atan2(z.y - f.y, z.x - f.x) - (g.angle || 0)) * 180) / Math.PI
        use
          .getState()
          .change(
            {
              size: limit(Math.round(s.size * factor), 30, 200),
              rotation: Math.round(s.rotation + change + 720) % 360,
            },
            g.live,
          )
      } else local(zoom(g.v.zoom * factor))
    } else if (s) {
      if (s.lock) return
      const delta = V(
        (dx * (cam.right - cam.left)) / w,
        (-dy * (cam.top - cam.bottom)) / h,
        0,
      ).applyQuaternion(cam.quaternion)
      const patch: Partial<Stem> =
        g.mode === 'size'
          ? { size: limit(s.size + Math.round(dx - dy), 30, 200) }
          : g.mode === 'rotation'
            ? { rotation: Math.round((s.rotation + dx - dy + 3600) % 360) }
            : g.mode === 'rx' || g.mode === 'ry'
              ? { [g.mode]: limit(Math.round(s[g.mode] + dx - dy), -180, 180) }
              : {
                  x: limit(Math.round(s.x + delta.x), 6, 474),
                  y: limit(Math.round(s.y - delta.y), 10, 585),
                  z: limit(Math.round(s.z + delta.z), -550, 550),
                }
      use.getState().change(patch, g.live)
    } else
      local({
        ...g.v,
        az: Math.round((g.v.az - (dx * 240) / w + 3600) % 360),
        el: limit(Math.round(g.v.el + (dy * 134) / h), 0, 90),
      })
    g.live = true
  }
  function end() {
    clearTimeout(hold.current)
    const g = drag.current
    if (g && !g.stem && g.live) save(view.current)
    if (g && !g.live && !g.stem) {
      const now = performance.now()
      if (now - touch.current < 310) go({ ...homeView(), light: v.light })
      touch.current = now
    }
    pointers.current.clear()
    drag.current = null
  }
  const y = focus ? limit(focus.y, 10, h - 10) : 0,
    x = focus ? limit(focus.x, 10, w - 10) : 0
  const r = b ? limit((radius(b) * w) / (cam.right - cam.left) + 14, 36, Math.min(w, h) * 0.34) : 0
  if (lost) throw Error('WebGL context lost')
  return (
    <div
      className={'model-frame model-' + mode + (p.play ? ' unveiling' : '')}
      style={{ backgroundColor: d.bg }}
    >
      <div
        className="orbitArea"
        ref={area}
        aria-label={
          mode === 'envelope' ? 'Wax-sealed envelope' : studio ? '3D model, drag to turn' : describe(d)
        }
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => start(e)}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const k = e.dataTransfer.getData('flower')
          if (k) placeBloom(+k, point(e.clientX, e.clientY))
        }}
      >
        <Canvas
          dpr={[1, d.items.length > 24 && !studio ? 1 : innerWidth < 768 ? 1.4 : 1.7]}
          frameloop="demand"
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: T.NoToneMapping,
          }}
          onCreated={({ gl }) =>
            gl.domElement.addEventListener('webglcontextlost', () => {
              if (area.current?.isConnected) fail(true)
            })
          }
        >
          <OrthographicCamera makeDefault manual position={[0, 0, 1850]} />
          <Diorama p={p} v={v} />
        </Canvas>
        {editing && !d.items.length && (
          <div className="firstFlower">
            <h3>Pick your first bloom</h3>
            <p>Choose a flower or try Surprise me.</p>
          </div>
        )}
        {b && focus && (
          <>
            <div className="halo" style={{ left: x, top: y, width: r * 2, height: r * 2 }}>
              {!b.lock &&
                ['rx', 'ry', 'rotation', 'size'].map((key, i) => (
                  <button
                    key={key}
                    aria-label={['Rotate X', 'Rotate Y', 'Rotate Z', 'Scale'][i]}
                    title={['Drag to tilt', 'Drag to turn', 'Drag to twist', 'Drag to resize'][i]}
                    className={'axis axis' + i}
                    onPointerDown={(e) => start(e, key)}
                    onKeyDown={(e) => {
                      if (e.key.includes('Arrow')) {
                        e.stopPropagation()
                        const by = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 5 : -5
                        use
                          .getState()
                          .change({
                            [key]:
                              key === 'size'
                                ? limit(b.size + by, 30, 200)
                                : key === 'rotation'
                                  ? (b.rotation + 360 + by) % 360
                                  : limit(b[key as 'rx' | 'ry'] + by, -180, 180),
                          })
                      }
                    }}
                  >
                    {i === 3 ? <Expand /> : 'XYZ'[i]}
                  </button>
                ))}
            </div>
            <div
              className="floating"
              style={{
                left: limit(x, Math.min(136, w / 2), Math.max(w / 2, w - 136)),
                top: y - r < 65 ? Math.min(h - 43, y + r + 19) : y - r - 60,
              }}
              onPointerDown={(e) => e.stopPropagation()}
            >
              {[Copy, FlipHorizontal, BringToFront, SendToBack, b.lock ? Unlock : Lock, Trash2].map(
                (A, i) => (
                  <Icon
                    key={i}
                    label={actionLabel(b, i)}
                    disabled={b.lock && i !== 4}
                    onClick={() => act(i)}
                  >
                    <A />
                  </Icon>
                ),
              )}
            </div>
          </>
        )}
      </div>
      {!inert && !p.play && (
        <div className="angleBar" onPointerDown={(e) => e.stopPropagation()}>
          {poses.map(([label, az, el]) => (
            <button
              key={label}
              onClick={() => go({ az, el })}
              aria-label={label === '¾' ? 'Three-quarter' : label}
              aria-pressed={!spin && v.az === az && v.el === el}
            >
              {label}
            </button>
          ))}
          <Icon
            label={spin ? 'Pause spin' : 'Auto-spin'}
            active={spin}
            onClick={() => {
              if (spin) save(v)
              auto(!spin)
            }}
          >
            {spin ? <Pause /> : <Rotate3D />}
          </Icon>
          <Icon label="Reset view" onClick={() => go({ ...homeView(), light: v.light })}>
            <RotateCcw />
          </Icon>
          {!studio && (
            <select
              aria-label="Lighting"
              value={v.light}
              onChange={(e) => go({ light: +e.target.value })}
            >
              {lights.map((s, i) => (
                <option key={i} value={i}>
                  {s}
                </option>
              ))}
            </select>
          )}
        </div>
      )}
      {menu &&
        b &&
        createPortal(
          <div className="overlay" onPointerDown={() => popup(null)}>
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
                    popup(null)
                  }}
                >
                  {actionLabel(b, i)}
                </button>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
export async function snapshot(d: Design, transparent: boolean) {
  await document.fonts.ready
  const f: Props = { mode: 'bouquet', d },
    world = new World(),
    scene = new T.Scene()
  const gl = new T.WebGLRenderer({ preserveDrawingBuffer: true, alpha: true, antialias: true })
  const img = document.createElement('canvas')
  try {
    world.sync(f)
    scene.add(world.root)
    world.shadow.visible = !transparent
    img.width = 960
    img.height = 1200
    gl.setSize(960, 1200)
    if (!transparent) gl.setClearColor(d.bg, 1)
    gl.render(scene, cameraFor(f, d.view, 0.8))
    img.getContext('2d')!.drawImage(gl.domElement, 0, 0)
    return img
  } finally {
    world.dispose()
    gl.dispose()
    gl.forceContextLoss()
  }
}
export async function modelFile(d: Design) {
  const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js')
  const world = new World()
  try {
    world.sync({ d, mode: 'bouquet' })
    world.model.traverse((o) => {
      o.userData = {}
    })
    world.model.scale.setScalar(0.001)
    const data = (await new GLTFExporter().parseAsync(world.model, {
      binary: true,
      trs: true,
      maxTextureSize: 1024,
    })) as ArrayBuffer
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([data], { type: 'model/gltf-binary' }))
    a.download = 'Maison-Fleur.glb'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  } finally {
    world.dispose()
  }
}
