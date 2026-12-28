import { seat, webgl } from './depth'
import { en } from './copy'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { X, Search, Check, ChevronDown } from 'lucide-react'
import { use, colorOK, notify, saveLocal, type Design, type Stem } from './model'
import { flora, palette, colors, actions } from './copy'
import { BowMark } from './Hero'
export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => e.target === ref.current && close()}
    >
      <div className="modal-inner">
        <button aria-label={en.close} className="icon close" onClick={close}>
          <X />
        </button>
        <BowMark />
        <h2>{title}</h2>
        {children}
      </div>
    </dialog>
  )
}
export function Icon({
  label,
  children,
  active,
  onClick,
  disabled = false,
}: {
  label: string
  children: ReactNode
  active?: boolean
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      className={'icon ' + (active ? 'selected' : '')}
      aria-label={label}
      aria-pressed={active}
      title={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
export function Field({
  label,
  value,
  set,
  max = 40,
  area = false,
  type = 'text',
}: {
  label: string
  value: string
  set: (s: string) => void
  max?: number
  area?: boolean
  type?: string
}) {
  const props = {
    value,
    maxLength: max,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(e.target.value),
  }
  return (
    <label className="field">
      {label}
      {area ? (
        <>
          <textarea rows={4} {...props} />
          <small>
            {value.length} / {max}
          </small>
        </>
      ) : (
        <input type={type} {...props} />
      )}
    </label>
  )
}
export function Find({ label, set, value }: { label: string; set: (s: string) => void; value: string }) {
  return (
    <label className="find">
      <Search />
      <input
        aria-label={label}
        type="search"
        placeholder={label}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  )
}
export function Choice({
  label,
  opts,
  v,
  set,
  chips = false,
}: {
  label: string
  opts: string[]
  v: number
  set: (i: number) => void
  chips?: boolean
}) {
  return chips ? (
    <div role="group" aria-label={label} className="chips">
      {opts.map((s, i) => (
        <button key={s} aria-pressed={v === i} onClick={() => set(i)}>
          {s}
        </button>
      ))}
    </div>
  ) : (
    <label className="field">
      {label}
      <select aria-label={label} value={v} onChange={(e) => set(+e.target.value)}>
        {opts.map((s, i) => (
          <option key={i} value={i}>
            {s}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Range({
  label,
  min,
  max,
  v,
  set,
  step = 1,
}: {
  label: string
  min: number
  max: number
  v: number
  set: (num: number, live?: boolean) => void
  step?: number
}) {
  const drag = useRef(false)
  const [typed, type] = useState<string | null>(null)
  const commit = (s: string) =>
    Math.min(max, Math.max(min, Number((Math.round(Number(s) / step) * step).toFixed(2))))
  return (
    <label className="range">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={v}
        aria-label={label}
        onPointerDown={() => (drag.current = false)}
        onPointerUp={() => (drag.current = false)}
        onKeyDown={() => (drag.current = false)}
        onChange={(e) => {
          set(+e.target.value, drag.current)
          drag.current = true
        }}
      />
      <input
        type="number"
        aria-label={label + en.value}
        min={min}
        max={max}
        step={step}
        value={typed ?? v}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
        }}
        onBlur={() => {
          if (typed && commit(typed) !== v) set(commit(typed))
          type(null)
        }}
        onChange={(e) => {
          const raw = e.target.value
          type(raw)
          if (raw !== '' && +raw >= min && +raw <= max) set(commit(raw))
        }}
      />
    </label>
  )
}
export function Color({
  label,
  v,
  set,
  opts = palette,
}: {
  label: string
  v: string
  set: (c: string) => void
  opts?: string[]
}) {
  const recent = use((s) => s.recent)
  const [hex, update] = useState(v)
  useEffect(() => update(v), [v])
  function pick(c: string) {
    set(c)
    use.setState({ recent: [c, ...recent.filter((x) => x !== c)].slice(0, 5) })
  }
  return (
    <details className="color">
      <summary>
        <i style={{ background: v }} />
        {label}
        <ChevronDown />
      </summary>
      <div className="swatches">
        {[...opts, ...recent.filter((x) => !opts.includes(x))].map((c, i) => (
          <button
            key={c}
            aria-label={label + ' ' + (i < 8 && opts === palette ? colors[i] : c)}
            aria-pressed={c === v}
            title={c}
            onClick={() => pick(c)}
          >
            <i style={{ background: c }}>{v === c && <Check />}</i>
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="color"
          aria-label={en.custom + label}
          value={v}
          onChange={(e) => pick(e.target.value)}
        />
        <input
          value={hex}
          aria-label={label + en.hex}
          maxLength={7}
          onBlur={() => {
            if (!colorOK(hex)) {
              notify(en.useASixDigitHexColor)
              update(v)
            }
          }}
          onChange={(e) => {
            update(e.target.value)
            if (colorOK(e.target.value)) pick(e.target.value)
          }}
        />
      </div>
    </details>
  )
}
export const more = (children: ReactNode) => (
  <details className="more">
    <summary>
      {en.moreOptions} <ChevronDown />
    </summary>
    {children}
  </details>
)
export function controls<T extends object>(obj: T, patch: (s: Partial<T>, live?: boolean) => void) {
  const setter = (key: keyof T) => (v: unknown, live?: boolean) => patch({ [key]: v } as Partial<T>, live)
  const num = (k: keyof T) => Number(obj[k])
  return {
    f: (key: keyof T, label: string, max = 40, area = false, type = 'text') => (
      <Field {...{ label, max, area, type }} value={String(obj[key])} set={setter(key)} />
    ),
    c: (key: keyof T, label: string, opts?: string[]) => (
      <Color {...{ label, opts }} v={String(obj[key])} set={setter(key)} />
    ),
    r: (key: keyof T, label: string, min: number, max: number, step = 1) => (
      <Range {...{ min, max, label, step }} v={num(key)} set={setter(key)} />
    ),
    q: (key: keyof T, label: string, opts: string[], chips = false) => (
      <Choice {...{ opts, label, chips }} v={num(key)} set={setter(key)} />
    ),
    toggle: (key: keyof T, label: string) => (
      <label className="toggle">
        <input
          type="checkbox"
          role="switch"
          checked={Boolean(obj[key])}
          onChange={(e) => setter(key)(e.target.checked)}
        />
        {label}
      </label>
    ),
  }
}
export function part<K extends 'w' | 'p' | 'e'>(k: K) {
  const obj = use.getState().d[k]
  const update = (s: Partial<Design[K]>, live?: boolean) =>
    use.getState().edit({ [k]: { ...use.getState().d[k], ...s } }, live)
  return { ...controls<Design[K]>(obj, update), update }
}
export function colorIndex(k: number) {
  const s = flora[k]
  if (s.g === 4) return 6
  return palette
    .map((c) =>
      [1, 3, 5].reduce(
        (t, i) => t + (parseInt(c.slice(i, i + 2), 16) - parseInt(s.c.slice(i, i + 2), 16)) ** 2,
        0,
      ),
    )
    .reduce((a, v, i, all) => (v < all[a] ? i : a), 0)
}
export function removeSaved(id: string) {
  const saved = use.getState().saved.filter((x) => x.d.id !== id)
  if (saveLocal('saved', saved)) use.setState({ saved })
}
let copied: Partial<Stem> | undefined
export function act(i: number, id = use.getState().sel) {
  const { d, edit, set } = use.getState(),
    list = d.items.slice(),
    j = list.findIndex((b) => b.id === id),
    b = list[j]
  if (!b || (b.lock && ![4, 6].includes(i))) return
  if (i === 0) {
    if (list.length >= 40) return notify(en.removeAStemBeforeDuplicating)
    const item = {
      ...b,
      id: crypto.getRandomValues(new Uint32Array(2)).join('-'),
      x: Math.min(440, b.x + 24),
      y: Math.min(530, b.y + 18),
    }
    list.push(seat({ ...item, seed: (item.seed + 233) % 9999 }, list))
    set({ sel: item.id })
  } else if (i === 1) list[j] = { ...b, flip: !b.flip }
  else if (i === 4) list[j] = { ...b, lock: !b.lock }
  else if (i === 5) {
    list.splice(j, 1)
    set({ sel: '' })
  } else if (i === 6) {
    const { petal, center, green, style, size, opacity, bloom } = b
    copied = { petal, center, green, style, size, opacity, bloom }
    return notify(en.styleCopied)
  } else if (i === 7) {
    if (!copied) return notify(en.copyAFlowerStyleFirst)
    list[j] = { ...b, ...copied }
  } else {
    if (webgl) {
      list[j] = {
        ...b,
        z: Math.max(
          -550,
          Math.min(
            550,
            i === 8
              ? Math.max(...list.map((x) => x.z)) + 35
              : i === 9
                ? Math.min(...list.map((x) => x.z)) - 35
                : b.z + (i === 2 ? 25 : -25),
          ),
        ),
      }
      edit({ items: list })
      return
    }
    list.splice(j, 1)
    list.splice(i === 8 ? list.length : i === 9 ? 0 : Math.max(0, j + (i === 2 ? 1 : -1)), 0, b)
  }
  edit({ items: list })
}
export const actionLabel = (b: Stem, i: number) => (i === 4 && b.lock ? en.unlock : actions[i])
