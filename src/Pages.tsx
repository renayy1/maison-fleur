import { en } from './copy'
import { useMemo, useState, useRef, useEffect } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  Share2,
  Copy,
  Pencil,
  Flower2,
  BookOpen,
} from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { type Design, use, template, uid, saveLocal, notify } from './model'
import { recipes, occasions, colors, flora, guide, how, palette, hydra } from './copy'
import { Bouquet } from './Canvas'
import { Thumb } from './Botany'
import { Drawing, Ornament } from './Hero'
import { Shares } from './Gift'
import { Garden } from './Garden'
import { Icon, Modal, Field, Find, Choice, removeSaved } from './UI'
export function How() {
  return (
    <section className="how wrap">
      <div className="heading">
        <Ornament bow />
        <h2>{en.howItWorks}</h2>
      </div>
      <div className="how-list">
        {how.map(([name, desc], i) => (
          <div key={name}>
            <Drawing i={i} />
            <h3>{name}</h3>
            <p>{desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
function Page({ name, children, sub }: { name: string; children: React.ReactNode; sub?: string }) {
  return (
    <main className="wrap page">
      <div className="heading">
        <Ornament bow />
        <h1>{name}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </main>
  )
}
function Template({ i }: { i: number }) {
  const d = useMemo(() => template(i), [i]),
    navigate = useNavigate()
  function start() {
    const { d: current, start } = use.getState()
    if ((current.items.length || current.p.msg) && !confirm(en.useThisTemplateInPlaceOf)) return
    start(d)
    navigate('/create')
  }
  const ref = useRef<HTMLElement>(null)
  const [visible, set] = useState(i < (innerWidth < 768 ? 2 : 4))
  useEffect(() => {
    const ob = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          set(true)
          ob.disconnect()
        }
      },
      { rootMargin: '220px' },
    )
    ob.observe(ref.current!)
    return () => ob.disconnect()
  }, [])
  return (
    <article className="tile" ref={ref}>
      <button aria-label={en.use + d.name} onClick={start}>
        {visible && <Bouquet d={d} />}
      </button>
      <div>
        <h3>{d.name}</h3>
        <div className="between">
          <small>{occasions[recipes[i][1]]}</small>
          <button className="btn outline" onClick={start}>
            {en.useThis}
          </button>
        </div>
      </div>
    </article>
  )
}
export function Featured() {
  const ref = useRef<HTMLDivElement>(null)
  const move = (n: number) => {
    const el = ref.current!
    const max = el.scrollWidth - el.clientWidth
    el.scrollTo({
      left:
        n === 1 && el.scrollLeft >= max - 2
          ? 0
          : n === -1 && el.scrollLeft < 2
            ? max
            : el.scrollLeft + n * (el.children[0].clientWidth + 24),
      behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
    })
  }
  return (
    <>
      <section className="featured">
        <div className="wrap">
          <div className="between">
            <h2>{en.featuredTemplates}</h2>
            <div className="actions">
              <Icon label={en.previousTemplates} onClick={() => move(-1)}>
                <ArrowLeft />
              </Icon>
              <Icon label={en.nextTemplates} onClick={() => move(1)}>
                <ArrowRight />
              </Icon>
            </div>
          </div>
          <div className="carousel" ref={ref}>
            {recipes.map((_, i) => (
              <Template key={i} i={i} />
            ))}
          </div>
          <Link className="btn outline" to="/templates">
            {en.allTemplates} <ArrowRight />
          </Link>
        </div>
      </section>
      <section className="occasions wrap heading">
        <Ornament bow />
        <h2>{en.flowersForEveryOccasion}</h2>
        <div className="actions">
          {occasions.map((s, i) => (
            <Link className="btn outline" key={s} to={'/templates?occasion=' + i}>
              {s}
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
export function Templates() {
  const [params, set] = useSearchParams()
  const [color, filter] = useState(0)
  const occ = Number(params.get('occasion') ?? -1)
  const found = recipes
    .map((r, i) => ({ r, i }))
    .filter(({ r }) => (occ === -1 || occ === r[1]) && (!color || color - 1 === r[2]))
  return (
    <Page name={en.templates} sub={en.pickAStartingPointEveryFlower}>
      <div className="filters">
        <Choice
          label={en.occasion}
          opts={[en.allOccasions, ...occasions]}
          v={occ + 1}
          set={(i) => set(i ? { occasion: '' + (i - 1) } : {})}
        />
        <Choice label={en.color} opts={[en.allColors, ...colors]} v={color} set={filter} />
      </div>
      <div className="tiles">
        {found.map(({ i }) => (
          <Template key={i} i={i} />
        ))}
      </div>
      {!found.length && (
        <div className="empty">
          <p>{en.noMatchingArrangements}</p>
          <button
            className="btn outline"
            onClick={() => {
              filter(0)
              set({})
            }}
          >
            {en.clearFilters}
          </button>
        </div>
      )}
    </Page>
  )
}
export function Language() {
  const [q, search] = useState(''),
    navigate = useNavigate(),
    found = flora
      .slice(0, 44)
      .map((f, k) => ({ ...f, k }))
      .filter((f) => (f.name + ' ' + f.meaning).toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <Page name={en.flowerLanguage} sub={en.explorePopularTraditionalMeaningsFromAffection}>
      <div className="filters">
        <Find label={en.searchByFlowerOrMeaning} value={q} set={search} />
      </div>
      <div className="tiles dictionary">
        {found.map(({ name, meaning, k }) => (
          <article key={k} className="tile">
            <Thumb k={k} />
            <h3>{name}</h3>
            <p>{meaning}</p>
            <div className="swatches" aria-label={en.availableColors}>
              {(k === 9 ? hydra : palette).map((c) => (
                <i key={c} style={{ background: c }} />
              ))}
            </div>
            <button
              className="btn outline"
              onClick={() => {
                use.getState().add(k)
                navigate('/create')
              }}
            >
              <Plus />
              {en.addToBouquet}
            </button>
          </article>
        ))}
      </div>
      {!found.length && <p className="text-center">{en.noMatchingFlowersTryADifferent}</p>}
    </Page>
  )
}
export function Saved() {
  const { saved, set, start, d, edit } = use(),
    navigate = useNavigate()
  const [modal, show] = useState(''),
    [item, choose] = useState<Design>(d),
    [name, rename] = useState('')
  function write(list: typeof saved) {
    if (saveLocal('saved', list)) {
      set({ saved: list })
      notify(en.saved)
    }
    show('')
  }
  return (
    <Page name={en.myBouquets}>
      <Garden>
        {(cloudButton) => (
          <>
            {!saved.length ? (
              <div className="empty">
                <Drawing i={0} />
                <h2>{en.yourVaseIsWaiting}</h2>
                <Link className="btn" to="/create">
                  <Flower2 />
                  {en.createABouquet}
                </Link>
              </div>
            ) : (
              <div className="tiles">
                {saved.map(({ d: b, date }) => (
                  <article key={b.id} className="tile">
                    <Bouquet d={b} />
                    <div>
                      <h3>{b.name}</h3>
                      <p>
                        {new Date(date).toLocaleDateString('en', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                      <div className="saved-actions">
                        <button
                          className="btn outline"
                          onClick={() => {
                            if (
                              d !== b &&
                              (d.items.length || d.p.msg) &&
                              !confirm(en.openThisSavedDesignInPlace)
                            )
                              return
                            start(b)
                            navigate('/create')
                          }}
                        >
                          {en.edit}
                        </button>
                        <Icon
                          label={en.rename}
                          onClick={() => {
                            choose(b)
                            rename(b.name)
                            show(en.rename)
                          }}
                        >
                          <Pencil />
                        </Icon>
                        <Icon
                          label={en.duplicate}
                          onClick={() =>
                            write([
                              {
                                date: Date.now(),
                                d: { ...b, id: uid(), name: b.name.slice(0, 54) + en.copy },
                              },
                              ...saved,
                            ])
                          }
                        >
                          <Copy />
                        </Icon>
                        <Icon
                          label={en.share}
                          onClick={() => {
                            choose(b)
                            show(en.share)
                          }}
                        >
                          <Share2 />
                        </Icon>
                        <Icon
                          label={en.delete}
                          onClick={() => {
                            if (confirm(en.deleteThisSavedBouquet)) removeSaved(b.id)
                          }}
                        >
                          <Trash2 />
                        </Icon>
                      </div>
                      {cloudButton(b)}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </Garden>
      {modal && (
        <Modal title={modal} close={() => show('')}>
          {modal === en.rename ? (
            <>
              <Field label={en.bouquetName} value={name} set={rename} max={60} />
              <button
                disabled={!name.trim()}
                className="btn"
                onClick={() => {
                  if (item.id === d.id) edit({ name })
                  write(saved.map((s) => (s.d.id === item.id ? { ...s, d: { ...item, name } } : s)))
                }}
              >
                {en.save}
              </button>
            </>
          ) : (
            <Shares d={item} />
          )}
        </Modal>
      )}
    </Page>
  )
}
export function Guide() {
  return (
    <main className="page wrap guide">
      <How />
      <div className="actions">
        <Link to="/create" className="btn">
          <Flower2 />
          {en.createABouquet}
        </Link>
        <button className="btn outline" onClick={() => use.setState({ tip: 0 })}>
          <BookOpen />
          {en.replayTips}
        </button>
      </div>
      <section>
        <h2>{en.helpfulDetails}</h2>
        {guide.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </main>
  )
}
