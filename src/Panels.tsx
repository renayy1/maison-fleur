import { webgl } from './depth'
import { en } from './copy'
import { useRef, useState, useEffect } from 'react'
import { Heart, Star, Plus, Trash2, Upload } from 'lucide-react'
import { use, notify, type Stem } from './model'
import {
  flora,
  colors,
  palette,
  groups,
  hydra,
  wrapTabs,
  shapes,
  materials,
  patterns,
  edges,
  bows,
  ribbons,
  charms,
  tags,
  fonts,
  ideas,
  occasions,
  borders,
  sizes,
  layouts,
} from './copy'
import { controls, part, more, Choice, Find, colorIndex, Range, Color } from './UI'
import { stickers, typeset, type EditArt } from './Stationery'
import { Thumb } from './Botany'
import { coords } from './Canvas'
export function Library() {
  const [q, search] = useState(''),
    [tab, select] = useState(0),
    [color, filter] = useState(0)
  const favorites = use((s) => s.favorites),
    count = use((s) => s.d.items.length),
    { set, add } = use.getState()
  const touch = useRef<{ x: number; y: number; k: number; t: number } | null>(null),
    grid = useRef<HTMLDivElement>(null)
  const [ghost, drag] = useState<{ x: number; y: number; k: number } | null>(null)
  useEffect(() => {
    const el = grid.current!
    const move = (e: TouchEvent) => {
      const p = e.touches[0],
        a = touch.current
      if (!a || !p || e.touches.length !== 1) return
      if (performance.now() - a.t < 200) {
        if (Math.hypot(p.clientX - a.x, p.clientY - a.y) > 10) touch.current = null
        return
      }
      if (e.cancelable) e.preventDefault()
      drag({ x: p.clientX, y: p.clientY, k: a.k })
    }
    el.addEventListener('touchmove', move, { passive: false })
    return () => el.removeEventListener('touchmove', move)
  }, [])
  const results = flora
    .map((f, k) => ({ ...f, k }))
    .filter(
      (f) =>
        f.name.toLowerCase().includes(q.trim().toLowerCase()) &&
        (!tab || (tab === 7 ? favorites.includes(f.k) : f.g === tab - 1)) &&
        (!color || colorIndex(f.k) === color - 1),
    )
  return (
    <>
      <div className="lib-filters">
        <div className="between">
          <h3>{en.flowers}</h3>
          <small>
            {count} {en.text40Stems}
          </small>
        </div>
        <Find label={en.findABloom} value={q} set={search} />
        <Choice label={en.collection} opts={groups} v={tab} set={select} chips />
        <select aria-label={en.filterByColor} value={color} onChange={(e) => filter(+e.target.value)}>
          {[en.allColors, ...colors].map((c, i) => (
            <option key={c} value={i}>
              {c}
            </option>
          ))}
        </select>
      </div>
      {ghost && (
        <div className="drag-copy" style={{ left: ghost.x, top: ghost.y }}>
          <Thumb k={ghost.k} />
        </div>
      )}
      <div className="flower-grid" ref={grid}>
        {results.map(({ k, name }) => (
          <div key={k}>
            <button
              className="pick"
              aria-label={en.add + name}
              draggable
              onDragStart={(e) => e.dataTransfer.setData('flower', String(k))}
              onContextMenu={(e) => e.preventDefault()}
              onTouchCancel={() => {
                touch.current = null
                drag(null)
              }}
              onTouchStart={(e) => {
                const p = e.touches[0]
                touch.current = { x: p.clientX, y: p.clientY, k, t: performance.now() }
              }}
              onTouchEnd={(e) => {
                const p = e.changedTouches[0],
                  flat = document.querySelector<SVGSVGElement>('.editor>svg'),
                  board = document.querySelector<HTMLElement>('.orbitArea'),
                  svg = flat || board,
                  r = svg?.getBoundingClientRect()
                if (
                  touch.current &&
                  svg &&
                  r &&
                  p.clientX >= r.left &&
                  p.clientX < r.right &&
                  p.clientY >= r.top &&
                  p.clientY < r.bottom
                ) {
                  if (flat) add(k, coords(flat, p))
                  else
                    board?.dispatchEvent(
                      new CustomEvent('flowerdrop', { detail: { k, x: p.clientX, y: p.clientY } }),
                    )
                }
                touch.current = null
                drag(null)
              }}
              onClick={() => add(k)}
            >
              <Thumb k={k} />
              <span>{name}</span>
            </button>
            <button
              className="fav"
              title={en.favorite + name}
              aria-label={en.favorite + name}
              aria-pressed={favorites.includes(k)}
              onClick={() =>
                set({
                  favorites: favorites.includes(k) ? favorites.filter((n) => n !== k) : [...favorites, k],
                })
              }
            >
              <Heart />
            </button>
          </div>
        ))}
      </div>
      {!results.length && <p>{tab === 7 ? en.tapAHeartToKeepA : en.noFlowersMatchTryAnotherColor}</p>}
    </>
  )
}
export function Inspector() {
  const { sel, d, change, edit } = use(),
    b = d.items.find((a) => a.id === sel)
  if (!b)
    return (
      <div className="empty-side">
        <Thumb k={2} />
        <h3>{en.makeItYours}</h3>
        <p>{en.selectAStemToChangeIts}</p>
      </div>
    )
  const { c, q, r } = controls<Stem>(b, change)
  return (
    <>
      <div className="between">
        <div>
          <h3>{flora[b.k].name}</h3>
          <p>{flora[b.k].meaning}</p>
        </div>
        <div className="tiny">
          <Thumb k={b.k} c={b.petal} />
        </div>
      </div>
      {b.lock && (
        <button className="btn" onClick={() => change({ lock: false })}>
          {en.unlock}
        </button>
      )}
      <fieldset disabled={b.lock}>
        {q(
          'variety',
          en.variety,
          b.k === 9 ? [en.mophead, en.lacecap, en.panicle, en.oakleaf] : [en.classic, en.garden, en.wild],
        )}
        {q('bloom', en.bloom, [en.bud, en.half, en.full], true)}
        {c('petal', b.k < 44 ? en.petalColor : en.color, b.k === 9 ? hydra : palette)}
        {b.k === 9 && (
          <>
            {q('mode', en.colorBlend, [en.single, en.twoTone, en.gradient])}
            {b.mode > 0 && c('tone', en.secondTone, hydra)}
            {r('head', en.headSize, 50, 160)}
            {r('density', en.floretDensity, 40, 120)}
          </>
        )}
        {r('size', en.size, 30, 200)}
        {webgl ? (
          <>
            {r('rotation', 'Rotate Z (°)', 0, 360)}
            {r('rx', 'Rotate X (°)', -180, 180)}
            {r('ry', 'Rotate Y (°)', -180, 180)}
            {r('z', 'Depth', -550, 550)}
            {r('x', 'Horizontal', 0, 480)}
            {r('y', 'Vertical', 0, 600)}
          </>
        ) : (
          r('rotation', en.rotation, 0, 360)
        )}
        {more(
          <>
            {q('style', en.artStyle, [en.watercolor, en.lineArt, en.paperCraft])}
            {c('center', en.centerColor)}
            {c('green', en.stemColor)}
            {r('length', en.stemLength, 40, 135)}
            {r('curve', en.stemCurve, -125, 125)}
            {r('opacity', en.opacity, 10, 100)}
            <button
              className="btn outline"
              onClick={() => {
                edit({
                  items: d.items.map((a) =>
                    a.k === b.k && !a.lock
                      ? {
                          ...a,
                          petal: b.petal,
                          green: b.green,
                          center: b.center,
                          tone: b.tone,
                          mode: b.mode,
                        }
                      : a,
                  ),
                })
                notify(en.colorsApplied)
              }}
            >
              {en.applyColorToAllOfThis}
            </button>
          </>,
        )}
      </fieldset>
    </>
  )
}
export function WrapControls({
  tab,
  setTab,
  right = false,
}: {
  tab: number
  setTab: (t: number) => void
  right?: boolean
}) {
  const w = use((s) => s.d.w),
    { c, r, f, q } = part('w')
  return (
    <>
      {' '}
      {right ? (
        <h3>
          {wrapTabs[tab]} {en.details180}
        </h3>
      ) : (
        <>
          <h3>{en.wrapRibbon}</h3>
          <Choice label={en.wrapping} opts={wrapTabs} chips v={tab} set={setTab} />
        </>
      )}
      {!right
        ? [
            <>
              {q('shape', en.shape, shapes, true)}
              {q('mat', en.material, materials)}
              {c('outer', en.outerPaper)}
              {c('inner', en.innerPaper)}
            </>,
            <>
              {q('ribbon', en.ribbonType, ribbons, true)}
              {c('c', en.ribbonColor)}
              {c('second', en.secondColor)}
            </>,
            <>
              {q('bow', en.bowStyle, bows, true)}
              {c('c', en.bowColor)}
            </>,
            <>
              {q('charm', en.charm, charms, true)}
              {w.charm === 6 && f('initial', en.initial, 1)}
            </>,
            <>
              {q('tag', en.shape, tags, true)}
              {f('text', en.tagMessage, 30)}
            </>,
          ][tab]
        : [
            <>
              {q('pat', en.pattern, patterns)}
              {c('pattern', en.patternColor)}
              {more(
                <>
                  {r('scale', en.patternScale, 30, 200)}
                  {q('edge', en.edge, edges)}
                  {r('layers', en.layers, 1, 3)}
                  {r('size', en.wrapSize, 70, 117)}
                </>,
              )}
            </>,
            <>
              {r('width', en.width, 35, 160)}
              {r('pos', en.verticalPosition, -50, 48)}
              {r('tilt', en.tilt, -40, 40)}
              {r('tail', en.tailLength, 20, 140)}
              {r('curve', en.tailCurve, -55, 55)}
            </>,
            <>
              {r('bs', en.bowSize, 45, 150)}
              {r('pos', en.verticalPosition, -50, 48)}
              {r('tilt', en.tilt, -40, 40)}
              {r('tail', en.tailLength, 20, 140)}
              {r('curve', en.tailCurve, -55, 55)}
            </>,
            q('metal', en.metal, [en.gold, en.silver, en.roseGold], true),
            <>
              {c('tc', en.tagColor)}
              {c('string', en.stringColor)}
            </>,
          ][tab]}
    </>
  )
}
type ArtProps = { edit: EditArt; set: (patch: Partial<EditArt>) => void; side: number }
export function PostControls({ right = false, edit, set, side }: ArtProps & { right?: boolean }) {
  const p = use((s) => s.d.p),
    { c, q, f, r, update } = part('p')
  const [occ, choose] = useState(0)
  const active = p.decals[edit.active]
  const insert = (kind: number, photo?: string) => {
    const now = use.getState().d.p
    if (now.decals.length >= 60) return notify(en.removeADecorationBeforeAddingAnother)
    const i = now.decals.length
    const a = {
      kind,
      x: kind === 3 ? 383 : kind >= 8 ? 150 + now.photos.length * 176 : 110 + (i % 5) * 60,
      y: kind === 3 ? 187 : kind >= 8 ? [148, 211, 174, 160][p.size] : 175 + (i % 4) * 70,
      size: kind >= 8 && p.size === 1 ? 65 : 100,
      side,
    }
    update({ decals: [...now.decals, a], photos: photo ? [...now.photos, photo] : now.photos })
    set({ active: i, tool: 0 })
  }
  const upload = async (file: File) => {
    if (file.size >= 5 * 1024 ** 2) return notify(en.thisPhotoIsTooLargeChoose)
    try {
      const img = await createImageBitmap(file),
        canvas = document.createElement('canvas'),
        s = Math.min(1, 850 / Math.max(img.width, img.height))
      canvas.width = img.width * s
      canvas.height = img.height * s
      const ctx = canvas.getContext('2d')!
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      img.close()
      if (use.getState().d.p.photos.length < 2)
        insert(8 + p.photos.length, canvas.toDataURL('image/jpeg', 0.87))
    } catch {
      notify(en.couldNotReadThisPhotoTry)
    }
  }
  function remove() {
    const k = active.kind
    update({
      decals: p.decals
        .filter((_, i) => i !== edit.active)
        .map((a) => (k === 8 && a.kind === 9 ? { ...a, kind: 8 } : a)),
      photos: p.photos.filter((_, i) => i !== k - 8),
    })
    set({ active: -1 })
  }
  return !right ? (
    <>
      <h3>{en.yourNote}</h3>
      {f('to', en.to)}
      {f('msg', en.message, 500, true)}
      {typeset(p).overflow && <p role="alert">{en.yourNoteIsTooLongShorten}</p>}
      {f('from', en.from)}
      {f('date', en.date, 20, false, 'date')}
      <details className="more">
        <summary>
          {en.messageIdeas} <Star />
        </summary>
        <Choice label={en.occasion} opts={occasions} v={occ} set={choose} />
        {ideas[occ].map((msg) => (
          <button key={msg} className="idea" onClick={() => update({ msg })}>
            {msg}
          </button>
        ))}
      </details>
      {q('font', en.font, fonts)}
      {c('ink', en.inkColor)}
      {more(
        <>
          {r('fs', en.textSize, 12, 50)}
          {r('spacing', en.lineSpacing, 1, 2, 0.1)}
          {q('align', en.alignment, [en.left, en.center, en.right], true)}
        </>,
      )}
    </>
  ) : (
    <>
      <h3>{en.cardExtras}</h3>
      {q('size', en.size229, sizes)}
      {q('layout', en.layout, layouts)}
      {c('paper', en.paperColor)}
      {q('texture', en.texture, [en.smooth, en.linen, en.cotton, en.aged])}
      {q('border', en.border, borders)}
      <h4>{en.decorate}</h4>
      <p className="hint">{en.addADecorationThenDragIt}</p>
      <div className="chips">
        {stickers.map((name, i) => (
          <button key={name} onClick={() => insert(i)}>
            <Plus />
            {name}
          </button>
        ))}
      </div>
      {active && active.side === side && (
        <div className="inset">
          {active.kind === 4 && (
            <>
              {f('city', en.city, 12)}
              {f('postdate', en.postmarkDate, 20, false, 'date')}
            </>
          )}
          <Range
            label={en.decorationSize}
            v={active.size}
            min={30}
            max={230}
            set={(size, live) =>
              update({ decals: p.decals.map((a) => (a === active ? { ...a, size } : a)) }, live)
            }
          />
          <button className="btn outline" onClick={remove}>
            <Trash2 />
            {en.remove}
          </button>
        </div>
      )}
      <h4>{en.draw}</h4>
      <Choice
        label={en.drawingTool}
        v={edit.tool}
        set={(tool) => set({ tool })}
        chips
        opts={[en.move, en.pen, en.eraser]}
      />
      <Color label={en.penColor} v={edit.color} set={(color) => set({ color })} />
      <h4>{en.photos}</h4>
      {q('frame', en.frame, [en.polaroid, en.oval, en.lace], true)}
      <label className="btn outline file">
        <Upload /> {en.addPhoto}
        {p.photos.length}/2)
        <input
          aria-label={en.addPhoto256}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={p.photos.length >= 2}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) upload(file)
            e.target.value = ''
          }}
        />
      </label>
      <small>{en.photosAppearInYourDownloadsOnly}</small>
    </>
  )
}
export function EnvelopeControls({ right = false }: { right?: boolean }) {
  const e = use((s) => s.d.e),
    { c, q, f, toggle } = part('e')
  return !right ? (
    <>
      <h3>{en.envelope}</h3>
      {f('name', en.recipientName)}
      {c('color', en.envelopeColor)}
      {q('liner', en.liner, [en.solid, en.floral, en.gingham, en.stripes, en.hearts])}
      {q('flap', en.flap, [en.pointed, en.rounded, en.scalloped], true)}
    </>
  ) : (
    <>
      <h3>{en.finishingTouches}</h3>
      {c('wax', en.waxSealColor)}
      {q('symbol', en.sealSymbol, [en.bow, en.rose, en.heart, en.initial], true)}
      {e.symbol === 3 && f('initial', en.initial, 1)}
      {toggle('tie', en.tieWithRibbon)}
    </>
  )
}
