import { Viewport } from './Viewport'
import { webgl, homeView } from './depth'
import { en } from './copy'
import { useState, useRef, useEffect } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Undo2,
  Redo2,
  Shuffle,
  Wand2,
  Layers,
  Palette,
  ZoomIn,
  ZoomOut,
  Eye,
  Save,
  RotateCcw,
  Flower2,
  SlidersHorizontal,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  Lock,
  Unlock,
  X,
  Play,
  ArrowLeftRight,
} from 'lucide-react'
import { use, arranged, template, fresh, read, saveLocal, notify } from './model'
import { steps, flora, tips } from './copy'
import { act, Modal, Color, Icon, Range } from './UI'
import { BowMark } from './Hero'
import { Library, Inspector, WrapControls, PostControls, EnvelopeControls } from './Panels'
import { Bouquet, Editor, clamp } from './Canvas'
import { Envelope, Postcard, type EditArt } from './Stationery'
import { Sending, Preview } from './Gift'
export function Tour() {
  const { tip, set } = use()
  const close = () => {
    saveLocal('tips', true)
    set({ tip: -1 })
  }
  return tip >= 0 ? (
    <Modal title={[en.pickYourFlowers, en.makeItYours, en.sendWithLove][tip]} close={close}>
      <p>{tips[tip]}</p>
      <div className="dots">
        {tips.map((_, i) => (
          <span key={i} className={i === tip ? 'on' : ''} />
        ))}
      </div>
      <div className="actions">
        <button className="btn ghost" onClick={close}>
          {en.skip}
        </button>
        <button className="btn" onClick={() => (tip === 2 ? close() : set({ tip: tip + 1 }))}>
          {tip === 2 ? en.startCreating : en.next}
          <ArrowRight />
        </button>
      </div>
    </Modal>
  ) : null
}
function LayerPanel({ close }: { close: () => void }) {
  const { d, sel, set, change } = use(),
    b = d.items.find((a) => a.id === sel)
  return (
    <Modal title={en.layers} close={close}>
      {b && !b.lock && (
        <div className="layer-controls">
          <h4>{flora[b.k].name}</h4>
          <Range label={en.horizontal} min={10} max={470} v={b.x} set={(x, l) => change({ x }, l)} />
          <Range label={en.vertical} min={10} max={590} v={b.y} set={(y, l) => change({ y }, l)} />
        </div>
      )}
      {webgl && b && !b.lock && (
        <Range label="Depth" min={-550} max={550} v={b.z} set={(z, l) => change({ z }, l)} />
      )}
      {!d.items.length && <p>{en.pickABloomToStartA}</p>}
      {d.items
        .slice()
        .reverse()
        .sort((a, b) => (webgl ? b.z - a.z : 0))
        .map((a, i) => (
          <div key={a.id} className={'layer ' + (a.id === sel ? 'active' : '')}>
            <button onClick={() => set({ sel: a.id })}>
              <i style={{ background: a.petal }} />
              {flora[a.k].name} {d.items.indexOf(a) + 1}
            </button>
            <Icon
              label={en.bringForward}
              disabled={a.lock || (!webgl && !i)}
              onClick={() => act(2, a.id)}
            >
              <ArrowUp />
            </Icon>
            <Icon
              label={en.sendBack}
              disabled={a.lock || (!webgl && i === d.items.length - 1)}
              onClick={() => act(3, a.id)}
            >
              <ArrowDown />
            </Icon>
            <Icon label={a.lock ? en.unlock : en.lock} onClick={() => act(4, a.id)}>
              {a.lock ? <Unlock /> : <Lock />}
            </Icon>
          </div>
        ))}
    </Modal>
  )
}
const tabs = [
  [en.flowers, en.customize],
  [en.wrapRibbon, en.details],
  [en.write, en.cardExtras],
  [en.envelope, en.seal],
  [en.share, en.downloads],
]
export default function Builder() {
  const { d, step, sel, set, undo, edit, change, past, future, store } = use()
  const [modal, show] = useState(''),
    [tab, setTab] = useState(0),
    [side, flip] = useState(0),
    [zoom, scale] = useState(100),
    [sheet, expand] = useState(1),
    [pane, panel] = useState(0),
    [open, slide] = useState(false)
  const [art, update] = useState<EditArt>({
    active: -1,
    color: '#7a1f2e',
    tool: 0,
    select: (i) => update((a) => ({ ...a, active: i })),
  })
  const [visited, mark] = useState<number[]>([])
  const start = useRef(0)
  const current = d.items.find((b) => b.id === sel)
  useEffect(() => {
    if (step === 0 && sel && innerWidth < 768 && sheet === 2) expand(1)
  }, [sel])
  useEffect(() => {
    if (step === 0 && sel && innerWidth >= 768 && innerWidth < 1024) slide(false)
  }, [sel])
  useEffect(() => {
    mark([])
  }, [d.id])
  useEffect(() => {
    if (!read('tips', false)) set({ tip: 0 })
  }, [])
  useEffect(() => {
    panel(0)
    expand(1)
    scale(100)
    slide(false)
    update((a) => ({ ...a, tool: 0, active: -1 }))
    document.querySelectorAll('.panel').forEach((p) => (p.scrollTop = 0))
  }, [step])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        document.querySelector('dialog[open]') ||
        /INPUT|TEXTAREA|SELECT/.test((e.target as Element)?.tagName)
      )
        return
      const k = e.key.toLowerCase()
      if (k === 'escape') {
        set({ sel: '' })
        slide(false)
        return
      }
      if (e.metaKey || e.ctrlKey) {
        if (k === 'z' || k === 'y') {
          e.preventDefault()
          undo(e.shiftKey || k === 'y')
        } else if (k === 'd' && current && step < 2) {
          e.preventDefault()
          act(0)
        }
        return
      }
      if (!current || current.lock || step > 1) return
      if (k === 'delete' || k === 'backspace') {
        e.preventDefault()
        act(5)
        return
      }
      const by = e.shiftKey ? 10 : 1
      if (k.startsWith('arrow')) {
        e.preventDefault()
        change({
          x: clamp(
            current.x + by * ((k === 'arrowright' ? 1 : 0) - (k === 'arrowleft' ? 1 : 0)),
            10,
            470,
          ),
          y: clamp(current.y + by * ((k === 'arrowdown' ? 1 : 0) - (k === 'arrowup' ? 1 : 0)), 10, 590),
        })
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [current, step])
  function go(i: number) {
    mark((prev) => [...new Set([...prev, step])])
    set({ step: i, sel: '' })
  }
  const preview = () => show('preview')
  function surprise() {
    const n = template(Math.floor(Math.random() * 12))
    edit({ items: n.items, w: n.w, name: n.name })
    set({ sel: '', step: 0 })
    notify(en.aFreshArrangementUndoToGo)
  }
  const makePane = (right: boolean) =>
    step === 0 ? (
      right ? (
        <Inspector />
      ) : (
        <Library />
      )
    ) : step === 1 ? (
      <WrapControls {...{ tab, setTab, right }} />
    ) : step === 2 ? (
      <PostControls right={right} edit={art} side={side} set={(p) => update((a) => ({ ...a, ...p }))} />
    ) : step === 3 ? (
      <EnvelopeControls right={right} />
    ) : (
      <Sending right={right} play={preview} />
    )
  const pickPane = (i: number) => {
    panel(i)
    slide(true)
    if (sheet === 0) expand(1)
  }
  const [envelope, turnEnvelope] = useState(homeView)
  const space = webgl && step !== 2
  const active = step === 3 ? envelope : d.view
  const level = space ? active.zoom : zoom
  const camera = (view: typeof d.view, live?: boolean) =>
    step === 3 ? turnEnvelope(view) : edit({ view }, live)
  const magnify = (value: number) => (space ? camera({ ...active, zoom: value }) : scale(value))
  return (
    <main className="builder">
      <div className="steps">
        {steps.map((s, i) => (
          <button
            key={s}
            aria-current={step === i ? 'step' : undefined}
            aria-label={s}
            onClick={() => go(i)}
          >
            <span>{visited.includes(i) && i !== step ? <BowMark size={23} /> : i + 1}</span>
            <b>{s}</b>
          </button>
        ))}
      </div>
      <div className={'workbench sheet' + sheet}>
        <div className="rail">
          <Icon label={tabs[step][0]} onClick={() => pickPane(0)}>
            <Flower2 />
          </Icon>
          <Icon label={tabs[step][1]} onClick={() => pickPane(1)}>
            <SlidersHorizontal />
          </Icon>
        </div>
        {open && <button aria-label={en.closePanel} className="scrim" onClick={() => slide(false)} />}
        <div className={'dock ' + (open ? 'shown' : '')}>
          <div
            className="grab"
            onPointerDown={(e) => {
              start.current = e.clientY
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onPointerUp={(e) => {
              const dy = start.current - e.clientY
              expand(Math.abs(dy) < 14 ? (sheet + 1) % 3 : clamp(sheet + Math.sign(dy), 0, 2))
            }}
          >
            <span />
          </div>
          <div className="pane-bar">
            {tabs[step].map((s, i) => (
              <button key={i} aria-pressed={pane === i && sheet > 0} onClick={() => pickPane(i)}>
                {s}
                {!step && !i && <small> ({d.items.length}/40)</small>}
              </button>
            ))}
            <Icon
              label={sheet === 0 ? en.expand : en.collapse}
              onClick={() => expand(sheet === 0 ? 1 : 0)}
            >
              <ChevronDown />
            </Icon>
            <Icon label={en.closePanel} onClick={() => slide(false)}>
              <X />
            </Icon>
          </div>
          {[0, 1].map((i) => (
            <aside key={i} className={`panel panel${i} ${pane === i ? 'show-pane' : ''}`}>
              {makePane(i === 1)}
            </aside>
          ))}
        </div>
        <div className="studio">
          <div className="tools">
            <Icon label={en.undo} disabled={!past.length} onClick={() => undo()}>
              <Undo2 />
            </Icon>
            <Icon label={en.redo} disabled={!future.length} onClick={() => undo(true)}>
              <Redo2 />
            </Icon>
            <Icon
              label={en.autoArrange}
              disabled={!d.items.length}
              onClick={() => {
                edit({ items: arranged(d.items) })
                set({ step: 0, sel: '' })
              }}
            >
              <Shuffle />
            </Icon>
            <Icon label={en.surpriseMe} onClick={surprise}>
              <Wand2 />
            </Icon>
            <Icon
              label={en.layers}
              onClick={() => {
                set({ step: 0 })
                show('layers')
              }}
            >
              <Layers />
            </Icon>
            <Icon label={en.background} onClick={() => show('bg')}>
              <Palette />
            </Icon>
            <Icon
              label={en.zoomOut}
              disabled={level <= 50}
              onClick={() => magnify(Math.max(50, level - 10))}
            >
              <ZoomOut />
            </Icon>
            <button className="zoom" aria-label={en.resetZoom} onClick={() => magnify(100)}>
              {level}%
            </button>
            <Icon
              label={en.zoomIn}
              disabled={level >= 220}
              onClick={() => magnify(Math.min(220, level + 10))}
            >
              <ZoomIn />
            </Icon>
            <Icon label={en.preview} onClick={preview}>
              <Eye />
            </Icon>
            <Icon label={en.save} onClick={store}>
              <Save />
            </Icon>
            <Icon
              label={en.reset}
              onClick={() => {
                if (confirm(en.resetThisDesignYouCanUndo)) {
                  edit(fresh())
                  set({ step: 0, sel: '' })
                  scale(100)
                }
              }}
            >
              <RotateCcw />
            </Icon>
          </div>
          {space ? (
            <Viewport
              d={step === 3 ? { ...d, view: envelope } : d}
              editing={step <= 1}
              mode={step === 3 ? 'envelope' : step === 0 ? 'flowers' : 'bouquet'}
              onView={camera}
            />
          ) : (
            <div className="surface">
              <div className="scrollcanvas">
                <div className="artboard" style={{ width: `min(${zoom}cqw,${0.8 * zoom}cqh)` }}>
                  {step <= 1 ? (
                    <Editor wrapped={step === 1} />
                  ) : step === 2 ? (
                    <Postcard key={side} d={d} side={side} edit={art} />
                  ) : step === 3 ? (
                    <Envelope d={d} />
                  ) : (
                    <Bouquet d={d} />
                  )}
                </div>
              </div>
            </div>
          )}
          {step === 2 && (
            <button
              className="btn outline flip"
              onClick={() => {
                flip(1 - side)
                art.select(-1)
              }}
            >
              <ArrowLeftRight />
              {side ? en.backFlipToFront : en.frontFlipToBack}
            </button>
          )}
          {step === 4 && (
            <button className="btn outline flip" onClick={preview}>
              <Play />
              {en.playUnwrapping}
            </button>
          )}
        </div>
      </div>
      <div className="bottom">
        <span>{d.name}</span>
        <button className="btn ghost" disabled={!step} onClick={() => go(step - 1)}>
          <ArrowLeft />
          {en.back}
        </button>
        {step < 4 ? (
          <button className="btn" onClick={() => go(step + 1)}>
            {en.next}
            <ArrowRight />
          </button>
        ) : (
          <button
            className="btn"
            onClick={() => {
              pickPane(0)
              expand(2)
              if (innerWidth >= 1024) show('send')
            }}
          >
            {en.send}
          </button>
        )}
      </div>
      {modal === 'preview' && <Preview close={() => show('')} />}
      {modal === 'send' && (
        <Modal title={en.sendYourBouquet} close={() => show('')}>
          <Sending play={preview} />
        </Modal>
      )}
      {modal === 'layers' && <LayerPanel close={() => show('')} />}
      {modal === 'bg' && (
        <Modal title={en.background} close={() => show('')}>
          <Color
            label={en.backgroundColor}
            opts={[
              '#fff9f3',
              '#f7dfdf',
              '#f6e7b4',
              '#e2ecdd',
              '#dce7ed',
              '#f1e2f3',
              '#fffdfa',
              '#552936',
            ]}
            v={d.bg}
            set={(bg) => edit({ bg })}
          />
          <div className="mini-preview">
            <Bouquet d={d} wrapped={step > 0} />
          </div>
        </Modal>
      )}
    </main>
  )
}
