import { Viewport, saveModel } from './Viewport'
import { webgl, homeView } from './depth'
import { en } from './copy'
import { useState, useEffect, useMemo } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { useParams, Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import {
  Download,
  Link2,
  Share2,
  RotateCcw,
  Mail,
  Save,
  Play,
  ArrowLeftRight,
  Plus,
} from 'lucide-react'
import { type Design, decode, href, notify, use, fresh } from './model'
import { Bouquet } from './Canvas'
import { Envelope, Postcard, typeset, cardDims } from './Stationery'
import { Field, Modal } from './UI'
import { BowMark } from './Hero'
import { useAccount, publish, openGift } from './cloud'
import { fonts } from './copy'
import cg from '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2?inline'
import eb from '@fontsource/eb-garamond/files/eb-garamond-latin-400-normal.woff2?inline'
import pin from '@fontsource/pinyon-script/files/pinyon-script-latin-400-normal.woff2?inline'
import dancing from '@fontsource/dancing-script/files/dancing-script-latin-400-normal.woff2?inline'
import courier from '@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff2?inline'
import caveat from '@fontsource/caveat/files/caveat-latin-400-normal.woff2?inline'
const rules =
  fonts
    .map(
      (f, i) =>
        `@font-face{font-family:'${f}';font-weight:${i ? 400 : 600};src:url('${[cg, eb, pin, dancing, courier, caveat][i]}') format('woff2')}`,
    )
    .join('') +
  '.line-art path,.line-art circle,.line-art ellipse{fill:#fffaf4;stroke:currentColor;stroke-width:1.3}'
function saveBlob(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
async function raster(el: React.ReactElement) {
  const xml = renderToStaticMarkup(el)
    .replace(/^.*?<svg /s, '<svg xmlns="http://www.w3.org/2000/svg" ')
    .replace(/(<svg [^>]+>)/, `$1<style>${rules}</style>`)
  const img = new Image()
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
  await img.decode()
  return img
}
export async function download(d: Design, kind = 0, side = 0, transparent = false) {
  try {
    await document.fonts.ready
    const canvas = document.createElement('canvas'),
      ctx = canvas.getContext('2d')!
    const [w, h] = cardDims[d.p.size],
      story = kind === 2
    canvas.width = story ? 1080 : kind === 0 ? (webgl ? 960 : 1440) : w * 3
    canvas.height = story ? 1920 : kind === 0 ? (webgl ? 1200 : 1800) : h * 3
    ctx.fillStyle = d.bg
    if (!transparent) ctx.fillRect(0, 0, canvas.width, canvas.height)
    if (kind !== 1) {
      const img = webgl
        ? await (await import('./Stage')).snapshot(d, transparent)
        : await raster(<Bouquet d={d} />)
      ctx.drawImage(img, story ? 130 : 0, 0, story ? 820 : canvas.width, story ? 1025 : canvas.height)
    }
    if (kind !== 0) {
      const card = await raster(<Postcard d={d} side={side} plain />)
      const s = story ? Math.min(920 / w, 838 / h) : 3
      ctx.drawImage(
        card,
        (canvas.width - w * s) / 2,
        story ? 1036 + (838 - h * s) / 2 : 0,
        w * s,
        h * s,
      )
    }
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'))
    if (!blob) throw Error()
    saveBlob(
      blob,
      'Maison-Fleur-' + ['bouquet', side ? 'postcard-back' : 'postcard', 'story'][kind] + '.png',
    )
    notify(en.imageDownloaded)
  } catch (err) {
    console.error(err)
    notify(en.theImageCouldNotBeCreated)
  }
}
export function Shares({ d }: { d: Design }) {
  const { account } = useAccount()
  const full = useMemo(() => {
    try {
      return href(d)
    } catch {
      return ''
    }
  }, [d])
  return <GiftOptions key={account?.id ?? 'guest'} d={d} owner={account?.id} full={full} />
}
function GiftOptions({ d, full, owner }: { d: Design; full: string; owner?: string }) {
  const [snapshot, setSnapshot] = useState<{ full: string; link: string } | null>(null)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const shortened = snapshot && snapshot.full === full ? snapshot.link : ''
  const url = shortened || full
  const local = location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname)
  const [manual, show] = useState(false)
  async function shorten() {
    if (
      !owner ||
      saving ||
      !confirm(
        'Create a short link? This stores a snapshot of your bouquet and note without photos. Anyone with the link can open it until you revoke it in My Bouquets.',
      )
    )
      return
    setSaving(true)
    setFailed(false)
    try {
      const link = await publish(owner, d)
      setSnapshot({ full, link })
      show(false)
      notify('Short link ready in My Bouquets')
    } catch {
      setFailed(true)
    } finally {
      setSaving(false)
    }
  }
  async function share(device: boolean) {
    if (d.p.photos.length && !confirm(en.photosStayOnThisDeviceAnd)) return
    try {
      if (device && navigator.share && (!navigator.canShare || navigator.canShare({ url }))) {
        await navigator.share({ title: d.name, url })
        return
      }
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
    try {
      await navigator.clipboard.writeText(url)
      notify(en.linkCopied)
    } catch {
      show(true)
    }
  }
  return (
    <>
      <p className="hint">
        {en.anyoneWithThisLinkCanRead} {d.p.photos.length > 0 && en.photosAreExcludedFromLinks}
      </p>
      {local && <p className="hint">{en.localPreviewLinksWorkHereOnly}</p>}
      {owner &&
        full &&
        (shortened ? (
          <div className="short-gift">
            <label className="field">
              Short gift link
              <input value={shortened} readOnly onFocus={(e) => e.target.select()} />
            </label>
            <button className="garden-text" onClick={() => setSnapshot(null)}>
              Use regular link
            </button>
          </div>
        ) : (
          <button className="garden-text" disabled={saving} onClick={shorten}>
            <Link2 />
            {saving ? 'Creating…' : 'Create short link'}
          </button>
        ))}
      {failed && (
        <p role="alert" className="hint">
          Couldn’t create a short link. You can still copy your regular link.
        </p>
      )}
      {url && url.length < 90000 ? (
        <>
          <button className="btn" onClick={() => share(false)}>
            <Link2 />
            {en.copyLink}
          </button>
          <button className="btn outline" onClick={() => share(true)}>
            <Share2 />
            {en.share}
          </button>
          {manual && (
            <label>
              {en.copyThisLink}
              <input readOnly value={url} onFocus={(e) => e.target.select()} />
            </label>
          )}
          {url.length < 1900 && (
            <details className="qr">
              <summary>{en.showQRCode}</summary>
              <QRCodeSVG value={url} size={232} level="L" marginSize={4} />
            </details>
          )}
        </>
      ) : (
        <p>{en.theDrawingIsTooDetailedFor}</p>
      )}
    </>
  )
}
export function Unwrap({ d, preview = false }: { d: Design; preview?: boolean }) {
  const [angle, setAngle] = useState(d.view)
  const [scene, go] = useState(0),
    [side, flip] = useState(0)
  useEffect(() => {
    if (scene !== 1 && scene !== 2 && scene !== 3) return
    const t = setTimeout(
      () => go(scene + 1),
      [0, 430, 1000, Math.min(2150, d.items.length * 95 + 570)][scene],
    )
    return () => clearTimeout(t)
  }, [scene])
  return (
    <div className={'gift ' + (preview ? 'preview' : '')}>
      {scene < 3 ? (
        <>
          <h2>{scene === 0 ? en.aLittleSomethingForYou : en.withLove}</h2>
          <button
            aria-label={en.openSeal}
            className={'seal stage' + scene}
            onClick={() => scene === 0 && go(1)}
          >
            {webgl && scene !== 2 ? (
              <div className="sealModel">
                <Viewport d={{ ...d, view: homeView() }} mode="envelope" inert />
              </div>
            ) : (
              <Envelope d={d} open={scene === 2} />
            )}
          </button>
          <p>{scene === 0 ? en.tapTheSealToOpen : ''}</p>
        </>
      ) : (
        <>
          <h2>{d.name}</h2>
          <div className="opened">
            <Viewport mode="bouquet" d={{ ...d, view: angle }} onView={setAngle} play />
            {scene === 4 && (
              <div className="letter">
                <Postcard d={d} side={side} plain />
                <button className="btn ghost" onClick={() => flip(1 - side)}>
                  <ArrowLeftRight />
                  {side ? en.front : en.back}
                </button>
              </div>
            )}
          </div>
          {scene === 4 && (
            <div className="actions">
              <button
                className="btn outline"
                onClick={() => {
                  flip(0)
                  setAngle(d.view)
                  go(0)
                }}
              >
                <RotateCcw />
                {en.replay}
              </button>
              <button className="btn outline" onClick={() => download({ ...d, view: angle }, 2)}>
                <Download />
                {en.download}
              </button>
              {!preview && (
                <Link className="btn" to="/create">
                  <Mail />
                  {en.sendOneBack}
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
export function ShortGift() {
  const { code } = useParams()
  const [result, update] = useState<Design | 'loading' | 'offline' | null>('loading')
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let current = true
    openGift(code || '')
      .then((d) => {
        if (current) update(d)
      })
      .catch(() => {
        if (current) update('offline')
      })
    return () => {
      current = false
    }
  }, [code, attempt])
  return (
    <main className="recipient paper">
      {result && typeof result === 'object' ? (
        <Unwrap d={result} />
      ) : (
        <div className="empty" role="status">
          <BowMark />
          {result === 'loading' ? (
            <h2>Finding your bouquet…</h2>
          ) : result === 'offline' ? (
            <>
              <h2>We couldn’t reach your gift</h2>
              <button
                className="btn"
                onClick={() => {
                  update('loading')
                  retry(attempt + 1)
                }}
              >
                Try again
              </button>
            </>
          ) : (
            <>
              <h2>This link is no longer available</h2>
              <p>Ask the sender for a fresh link.</p>
              <Link className="btn" to="/">
                {en.visitMaisonFleur}
              </Link>
            </>
          )}
        </div>
      )}
    </main>
  )
}
export function Recipient() {
  const { code } = useParams(),
    d = useMemo(() => decode(code || ''), [code])
  return (
    <main className="recipient paper">
      {d ? (
        <Unwrap d={d} key={code} />
      ) : (
        <div className="empty">
          <BowMark />
          <h2>{en.thisLinkLostAFewPetals}</h2>
          <p>{en.askTheSenderToCopyThe}</p>
          <Link className="btn" to="/">
            {en.visitMaisonFleur}
          </Link>
        </div>
      )}
    </main>
  )
}
export function Sending({ right = false, play }: { right?: boolean; play: () => void }) {
  const { d, edit, set, store, start } = use()
  return right ? (
    <>
      <h3>{en.keepACopy}</h3>
      <button className="btn outline" onClick={() => download(d)}>
        <Download />
        {en.downloadBouquetPNG}
      </button>
      {webgl && (
        <>
          <button className="btn outline" onClick={() => download(d, 0, 0, true)}>
            <Download />
            Transparent PNG
          </button>
          <button className="btn outline" onClick={() => saveModel(d)}>
            <Download />
            3D model (.glb)
          </button>
        </>
      )}
      <button className="btn outline" onClick={() => download(d, 1)}>
        <Download />
        {en.downloadPostcardPNG}
      </button>
      {(d.p.draw.some((a) => a.side) || d.p.decals.some((a) => a.side)) && (
        <button className="btn outline" onClick={() => download(d, 1, 1)}>
          <Download />
          {en.postcardBackPNG}
        </button>
      )}
      <button className="btn outline" onClick={() => download(d, 2)}>
        <Download />
        {en.downloadBothAsAStoryImage}
      </button>
      <small>{en.text10801920Pixels}</small>
      <button className="btn" onClick={store}>
        <Save />
        {en.saveToMyBouquets}
      </button>
      <button
        className="btn ghost"
        onClick={() => {
          if (confirm(en.startANewBouquetUnsavedChanges)) start(fresh())
        }}
      >
        <Plus />
        {en.startNew}
      </button>
    </>
  ) : (
    <>
      <h3>{en.readyToSend}</h3>
      {!d.items.length && (
        <button className="idea" onClick={() => set({ step: 0 })}>
          {en.yourBouquetIsEmptyAddA}
        </button>
      )}
      {typeset(d.p).overflow && (
        <button className="idea" onClick={() => set({ step: 2 })}>
          {en.yourMessageIsTooLongEdit}
        </button>
      )}
      <Field label={en.bouquetName} value={d.name} set={(name) => edit({ name })} max={60} />
      <button className="btn outline" onClick={play}>
        <Play />
        {en.playUnwrapping}
      </button>
      <Shares d={d} />
    </>
  )
}
export function Preview({ close }: { close: () => void }) {
  return (
    <Modal title="" close={close}>
      <Unwrap d={use((s) => s.d)} preview />
    </Modal>
  )
}
