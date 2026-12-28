import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Plus, Sunrise, Sun, Moon, Flame, Rotate3D } from 'lucide-react'
import { fresh, stem, use, notify, type Design } from './model'
import { flora, materials, shapes, ribbons, bows, charms, tags } from './copy'
import { homeView } from './depth'
import { Viewport } from './Viewport'
import { Range, Icon, Choice, Field } from './UI'
import { Ornament } from './Hero'
import type { Focus } from './packing'
type Spec = {
  title: string
  group: string
  focus: Focus
  k?: number
  w?: Partial<Design['w']>
  e?: Partial<Design['e']>
}
const list: Spec[] = [
  ...flora.map(({ name }, k) => ({
    title: name,
    group: k < 44 ? 'Flowers' : k < 51 ? 'Greenery' : 'Decorations',
    focus: 'flower' as const,
    k,
  })),
  ...ribbons.map((title, ribbon) => ({
    title: title.endsWith('ribbon') ? title : title + ' ribbon',
    group: 'Ribbons',
    focus: 'ribbon' as const,
    w: { ribbon, c: ribbon === 5 ? '#f6e6d0' : ribbon === 4 ? '#ba9166' : '#ba4962' },
  })),
  ...bows
    .slice(0, -1)
    .map((title, bow) => ({
      title: title + ' bow',
      group: 'Bows',
      focus: 'ribbon' as const,
      w: { bow },
    })),
  ...charms
    .slice(1)
    .map((title, i) => ({
      title: title + ' charm',
      group: 'Charms',
      focus: 'charm' as const,
      w: { charm: i + 1 },
    })),
  ...shapes
    .slice(0, -1)
    .map((title, shape) => ({
      title,
      group: 'Containers',
      focus: 'vessel' as const,
      w: { shape, outer: shape === 5 ? '#c99b66' : shape === 7 ? '#b7c6b0' : '#edbfbd' },
    })),
  ...materials.map((title, mat) => ({ title, group: 'Paper', focus: 'vessel' as const, w: { mat } })),
  ...tags
    .slice(1)
    .map((title, i) => ({
      title: title === 'Gift tag' ? title : title + ' tag',
      group: 'Gift tags',
      focus: 'tag' as const,
      w: { tag: i + 1 },
    })),
  { title: 'Envelope', group: 'Stationery', focus: 'envelope', e: { name: 'For you' } },
  { title: 'Wax seal', group: 'Stationery', focus: 'seal', e: { symbol: 1 } },
]
const collections = Array.from(new Set(list.map((a) => a.group)))
function sample(i: number) {
  const a = list[i],
    d = fresh(),
    s = stem(a.k ?? 0)
  d.items = [
    {
      ...s,
      seed: 571,
      x: 240,
      y: 220,
      rx: s.k === 3 || s.k === 29 ? -64 : s.k === 26 ? -42 : s.k >= 44 ? -9 : -18,
      rotation: 348,
      ry: -8,
    },
  ]
  Object.assign(d.w, a.w)
  Object.assign(d.e, a.e)
  d.view = { ...homeView(), el: 10, az: 12 }
  return d
}
function Palette({ colors }: { colors: [string, string, (v: string) => void][] }) {
  return (
    <div className="silkColors">
      {colors.map(([label, c, pick]) => (
        <label key={label}>
          <span style={{ backgroundColor: c }}>
            <input type="color" aria-label={label} value={c} onChange={(e) => pick(e.target.value)} />
          </span>
          {label}
        </label>
      ))}
    </div>
  )
}
export function Studio() {
  const [search, params] = useSearchParams(),
    i = Math.min(list.length - 1, Math.max(0, Math.trunc(Number(search.get('asset')) || 0)))
  const [d, edit] = useState(() => sample(i)),
    [bloom, open] = useState(100),
    navigate = useNavigate()
  const spec = list[i],
    group = list.filter((a) => a.group === spec.group),
    s = d.items[0],
    f = spec.focus
  const shown = useRef(i)
  useEffect(() => {
    if (shown.current === i) return
    shown.current = i
    edit((previous) => ({ ...sample(i), view: previous.view, bg: previous.bg }))
    open(100)
  }, [i])
  const pick = (n: number) => {
    const next = (n + list.length) % list.length
    params({ asset: String(next) }, { replace: true })
  }
  const update = (obj: Partial<typeof s>) => edit({ ...d, items: [{ ...s, ...obj }] })
  const paper = (obj: Partial<Design['w']>) => edit({ ...d, w: { ...d.w, ...obj } })
  const envelope = (obj: Partial<Design['e']>) => edit({ ...d, e: { ...d.e, ...obj } })
  const which: Record<string, number> = {
    flower: 0,
    envelope: 3,
    seal: 3,
    vessel: 1,
    charm: 1,
    tag: 1,
    ribbon: 1,
  }
  function apply() {
    const state = use.getState()
    if (f === 'flower') {
      if (state.d.items.length >= 40) {
        notify('Your bouquet already has 40 stems.')
        return
      }
      state.add(s.k)
      use
        .getState()
        .change(
          {
            bloom: Math.round(bloom / 50),
            petal: s.petal,
            green: s.green,
            center: s.center,
            mode: s.mode,
            tone: s.tone,
            variety: s.variety,
            head: s.head,
            density: s.density,
          },
          true,
        )
    } else if (f === 'envelope' || f === 'seal') {
      state.edit({
        e: {
          ...state.d.e,
          ...(f === 'envelope'
            ? {
                color: d.e.color,
                liner: d.e.liner,
                flap: d.e.flap,
                wax: d.e.wax,
                symbol: d.e.symbol,
                initial: d.e.initial,
              }
            : { wax: d.e.wax, symbol: d.e.symbol, initial: d.e.initial }),
        },
      })
    } else {
      const keys: Record<string, (keyof Design['w'])[]> = {
        charm: ['charm', 'metal', 'initial'],
        tag: ['tag', 'text', 'tc', 'string'],
        ribbon: ['ribbon', 'bow', 'c', 'second', 'width', 'tail'],
        vessel: ['shape', 'mat', 'outer', 'inner', 'edge', 'pat'],
      }
      state.edit({ w: { ...state.d.w, ...Object.fromEntries(keys[f].map((key) => [key, d.w[key]])) } })
    }
    state.set({ step: which[f] })
    navigate('/create')
  }
  return (
    <main className="salon">
      <div className="salonTitle">
        <Ornament bow />
        <h1>Asset Studio</h1>
      </div>
      <div className="showcase">
        <section className="plinth">
          <div className="plate">
            <span>Maison Fleur</span>
            <span>
              {String(i + 1).padStart(2, '0')} / {list.length}
            </span>
          </div>
          <Viewport mode="studio" d={d} focus={f} bloom={bloom} onView={(view) => edit({ ...d, view })} />
        </section>
        <section className="swatchbook">
          <div className="specnav">
            <Icon label="Previous asset" onClick={() => pick(i - 1)}>
              <ChevronLeft />
            </Icon>
            <div>
              <h2>{spec.title}</h2>
              {f === 'flower' && <p>{flora[s.k].meaning}</p>}
            </div>
            <Icon label="Next asset" onClick={() => pick(i + 1)}>
              <ChevronRight />
            </Icon>
          </div>
          <div className="pickers">
            <Choice
              label="Collection"
              opts={collections}
              v={collections.indexOf(spec.group)}
              set={(n) => pick(list.findIndex((a) => a.group === collections[n]))}
            />
            <Choice
              label="Asset"
              opts={group.map((a) => a.title)}
              v={group.indexOf(spec)}
              set={(n) => pick(list.indexOf(group[n]))}
            />
          </div>
          {f === 'flower' ? (
            <>
              {s.k === 9 && (
                <div className="pickers">
                  <Choice
                    label="Variety"
                    opts={['Mophead', 'Lacecap', 'Panicle', 'Oakleaf']}
                    v={s.variety}
                    set={(variety) => update({ variety })}
                  />
                  <Choice
                    label="Color blend"
                    opts={['Single', 'Two-tone', 'Gradient']}
                    v={s.mode}
                    set={(mode) => update({ mode })}
                  />
                </div>
              )}
              <Palette
                colors={
                  s.k < 44
                    ? [
                        ['Petals', s.petal, (petal) => update({ petal })],
                        ['Center', s.center, (center) => update({ center })],
                        ['Stem', s.green, (green) => update({ green })],
                        ...(s.mode
                          ? [
                              ['Second', s.tone, (tone: string) => update({ tone })] as [
                                string,
                                string,
                                (v: string) => void,
                              ],
                            ]
                          : []),
                      ]
                    : [
                        ['Color', s.petal, (petal) => update({ petal })],
                        ['Ground', d.bg, (bg) => edit({ ...d, bg })],
                      ]
                }
              />
              {s.k < 44 && <Range label="Bloom (%)" min={0} max={100} v={bloom} set={open} />}
            </>
          ) : f === 'ribbon' ? (
            <>
              <Palette
                colors={[
                  ['Ribbon', d.w.c, (c) => paper({ c })],
                  ['Trim', d.w.second, (second) => paper({ second })],
                ]}
              />
              <Range
                label="Tail length"
                v={d.w.tail}
                min={20}
                max={140}
                set={(tail) => paper({ tail })}
              />
            </>
          ) : f === 'charm' ? (
            <>
              <Choice
                chips
                label="Metal"
                opts={['Gold', 'Silver', 'Rose gold']}
                v={d.w.metal}
                set={(metal) => paper({ metal })}
              />
              {d.w.charm === 6 && (
                <Field
                  label="Initial"
                  max={1}
                  value={d.w.initial}
                  set={(initial) => paper({ initial })}
                />
              )}
            </>
          ) : f === 'vessel' ? (
            <>
              <Palette
                colors={[
                  ['Outside', d.w.outer, (outer) => paper({ outer })],
                  ['Lining', d.w.inner, (inner) => paper({ inner })],
                ]}
              />
              <Choice
                label="Pattern"
                opts={['Plain', 'Gingham', 'Stripes', 'Polka dot', 'Floral', 'Hearts']}
                v={d.w.pat}
                set={(pat) => paper({ pat })}
              />
            </>
          ) : f === 'tag' ? (
            <>
              <Palette colors={[['Paper', d.w.tc, (tc) => paper({ tc })]]} />
              <input
                aria-label="Gift tag message"
                value={d.w.text}
                maxLength={30}
                onChange={(e) => paper({ text: e.target.value })}
              />
            </>
          ) : (
            <>
              <Palette
                colors={
                  f === 'seal'
                    ? [['Wax', d.e.wax, (wax) => envelope({ wax })]]
                    : [
                        ['Wax', d.e.wax, (wax) => envelope({ wax })],
                        ['Envelope', d.e.color, (color) => envelope({ color })],
                      ]
                }
              />
              <Choice
                label="Seal"
                chips
                opts={['Bow', 'Rose', 'Heart', 'Initial']}
                v={d.e.symbol}
                set={(symbol) => envelope({ symbol })}
              />
              {d.e.symbol === 3 && (
                <Field
                  label="Initial"
                  max={1}
                  value={d.e.initial}
                  set={(initial) => envelope({ initial })}
                />
              )}
            </>
          )}
          <div className="lightShelf">
            {[Sunrise, Sun, Flame, Moon].map((A, l) => (
              <button
                key={l}
                aria-pressed={d.view.light === l}
                onClick={() => edit({ ...d, view: { ...d.view, light: l } })}
              >
                <A />
                {['Morning', 'Golden hour', 'Candlelight', 'Moonlit'][l]}
              </button>
            ))}
          </div>
          <button className="btn" onClick={apply}>
            <Plus />
            {f === 'flower' ? 'Add to bouquet' : 'Use in bouquet'}
          </button>
        </section>
      </div>
      <p className="turnNote">
        <Rotate3D />
        Drag to turn, scroll or pinch to zoom. Double-tap to reset.
      </p>
    </main>
  )
}
