import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Cloud,
  CloudUpload,
  Link2,
  RefreshCw,
  Trash2,
  LogOut,
  Flower2,
  ArrowDownToLine,
} from 'lucide-react'
import { use, notify, saveLocal, uid, type Design } from './model'
import { en } from './copy'
import { Bouquet } from './Canvas'
import { Modal, Icon, Field } from './UI'
import {
  configured,
  googleEnabled,
  useAccount,
  signIn,
  signOut,
  library,
  saveCopy,
  removeCopy,
  giftAddress,
  importGift,
  revoke,
  type CloudCopy,
} from './cloud'
import './garden.css'

type Collection = Awaited<ReturnType<typeof library>>
type Section = 'device' | 'cloud' | 'links'
type Owner = { id: string; email: string }

function ImportGift({ close }: { close: () => void }) {
  const [value, setValue] = useState('')
  const [busy, pending] = useState(false)
  const [message, warn] = useState('')
  const [preview, show] = useState<Design | null>(null)
  async function check() {
    pending(true)
    warn('')
    try {
      const d = await importGift(value)
      if (!d) warn('This gift could not be opened. Check that you pasted the complete link.')
      else show(d)
    } catch {
      warn('Could not reach this gift. Try again when you’re online.')
    } finally {
      pending(false)
    }
  }
  function keep(d: Design) {
    const saved = [{ d, date: Date.now() }, ...use.getState().saved]
    if (!saveLocal('saved', saved))
      return warn('There’s no room in this browser. Free up space and try again.')
    use.setState({ saved })
    close()
    notify('Added to this device')
  }
  return (
    <Modal title="Import a gift" close={close}>
      {preview ? (
        <>
          <div className="import-preview">
            <Bouquet d={preview} />
          </div>
          <h3>{preview.name}</h3>
          <p>This saves an editable copy with the postcard. Your current draft stays as it is.</p>
          <button className="btn" onClick={() => keep(preview)}>
            Save to this device
          </button>
          <button className="garden-text" onClick={() => show(null)}>
            Try another link
          </button>
        </>
      ) : (
        <>
          <p>Paste a Maison Fleur gift link, including one from the original site.</p>
          <Field label="Gift link" value={value} set={setValue} max={91000} />
          <button className="btn" disabled={!value.trim() || busy} onClick={check}>
            {busy ? 'Opening…' : 'Preview bouquet'}
          </button>
        </>
      )}
      {message && <p role="alert">{message}</p>}
    </Modal>
  )
}

export function Garden({
  children,
}: {
  children: (saveButton: (d: Design) => React.ReactNode) => React.ReactNode
}) {
  const { account, failed } = useAccount()
  // Remount all private UI when another tab signs in or out.
  return (
    <Shelf key={account?.id ?? 'guest'} owner={account} failed={failed}>
      {children}
    </Shelf>
  )
}

function Shelf({
  owner,
  children,
  failed,
}: {
  owner: Owner | null
  children: (saveButton: (d: Design) => React.ReactNode) => React.ReactNode
  failed: boolean
}) {
  const navigate = useNavigate()
  const [section, view] = useState<Section>('device')
  const [importing, showImport] = useState(false)
  const [google, allowGoogle] = useState(false)
  const [data, display] = useState<Collection | null>(null)
  const [busy, pending] = useState(false)
  const [error, warn] = useState('')
  const [stale, offline] = useState(false)
  const version = useRef(0)
  const id = owner?.id
  const refresh = useCallback(async () => {
    if (!id || document.hidden) return
    const current = ++version.current
    try {
      const next = await library(id)
      if (current === version.current) {
        display(next)
        offline(false)
      }
    } catch {
      if (current === version.current) offline(true)
    }
  }, [id])
  useEffect(() => {
    if (!id) {
      if (configured)
        googleEnabled()
          .then(allowGoogle)
          .catch(() => allowGoogle(false))
      return
    }
    void refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener('mf-gift-created', refresh)
    window.addEventListener('online', refresh)
    document.addEventListener('visibilitychange', refresh)
    const interval = window.setInterval(refresh, 60000)
    return () => {
      version.current++
      window.clearInterval(interval)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('mf-gift-created', refresh)
      window.removeEventListener('online', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [id, refresh])

  async function run(operation: () => Promise<void>) {
    if (busy) return
    pending(true)
    warn('')
    try {
      await operation()
    } catch {
      warn('Couldn’t connect. Check your connection and try again. Local bouquets are still here.')
    } finally {
      pending(false)
    }
  }
  async function change(operation: () => Promise<boolean>, message: string) {
    const success = await operation()
    if (success) notify(message)
    else
      warn('This bouquet changed on another device. Check the latest cloud copy before trying again.')
    await refresh()
  }
  function cloudButton(d: Design) {
    if (!id) return null
    const previous = data?.copies.find((copy) => copy.design.id === d.id)
    return (
      <button
        className="garden-text garden-upload"
        disabled={!data || busy || stale}
        onClick={() => {
          const question = previous
            ? 'Replace the cloud copy from ' + new Date(previous.updated).toLocaleString() + '?'
            : 'Save a private copy to ' + owner?.email + '?'
          if (!confirm(question + ' The postcard is included. Photos stay on this device.')) return
          void run(() => change(() => saveCopy(id, d, previous?.revision), 'Saved to the cloud'))
        }}
      >
        <CloudUpload />
        {previous ? 'Update cloud copy' : 'Save to cloud'}
      </button>
    )
  }
  function edit(copy: CloudCopy) {
    const { d, start } = use.getState()
    if ((d.items.length || d.p.msg || d.p.photos.length) && !confirm(en.openThisSavedDesignInPlace))
      return
    // A browser-only photo is never silently replaced by a photo-free cloud copy.
    const local = use.getState().saved.find((row) => row.d.id === copy.design.id)
    if (local?.d.p.photos.length) {
      if (
        !confirm('This cloud copy has no photos. Open as a separate bouquet to keep your local photos?')
      )
        return
      start({ ...copy.design, id: uid() })
    } else start(copy.design)
    navigate('/create')
  }

  return (
    <>
      <div className="garden-bar">
        {owner ? (
          <div className="garden-tabs" role="group" aria-label="Bouquet collections">
            {(['device', 'cloud', 'links'] as const).map((s, i) => (
              <button
                key={s}
                aria-pressed={section === s}
                onClick={() => {
                  view(s)
                  if (s !== 'device') void refresh()
                }}
              >
                {['On this device', 'In the cloud', 'Gift links'][i]}
              </button>
            ))}
          </div>
        ) : (
          <p>Saved in this browser. No account needed.</p>
        )}
        <div className="garden-tools">
          <button className="garden-text" onClick={() => showImport(true)}>
            <ArrowDownToLine />
            Import a gift
          </button>
          {!owner && google && (
            <button className="btn outline" disabled={busy} onClick={() => run(signIn)}>
              <Cloud />
              Sign in with Google
            </button>
          )}
          {owner && (
            <>
              <Icon label="Refresh cloud copies" onClick={() => void refresh()}>
                <RefreshCw />
              </Icon>
              <button className="garden-text" disabled={busy} onClick={() => run(signOut)}>
                <LogOut />
                Sign out
              </button>
            </>
          )}
        </div>
      </div>
      {owner && (
        <p className="garden-caption">
          {owner.email} ·{' '}
          {section === 'device'
            ? 'Choose which bouquets to save to the cloud. Photos stay here.'
            : section === 'cloud'
              ? 'Editing opens a draft on this device. Save it, then choose Update cloud copy.'
              : 'Revoking a short link stops new visits. Copies already saved stay with their recipients.'}
        </p>
      )}
      {!owner && google && (
        <p className="garden-caption">
          Sign in to save across devices and create short gift links. You choose what to upload.
        </p>
      )}
      {(error || stale || (failed && !owner)) && (
        <p className="garden-caption" role="alert">
          {error ||
            (stale
              ? 'Cloud copies may be out of date. Refresh when you’re back online.'
              : 'Sign-in didn’t finish. You can still work on this device.')}
        </p>
      )}
      {section === 'device' && children(cloudButton)}
      {section !== 'device' && !data && !stale && (
        <p role="status" className="garden-caption">
          Opening your collection…
        </p>
      )}
      {owner && section === 'cloud' && data && (
        <>
          {data.skipped > 0 && (
            <p role="alert">Some bouquets couldn’t be opened. They’re still in your collection.</p>
          )}
          {!data.copies.length && (
            <div className="empty">
              <Flower2 />
              <h2>Take your flowers with you</h2>
              <p>Choose Save to cloud on a bouquet from this device.</p>
              <button className="btn outline" onClick={() => view('device')}>
                View local bouquets
              </button>
            </div>
          )}
          <div className="tiles">
            {data.copies.map((copy) => (
              <article className="tile" key={copy.design.id}>
                <Bouquet d={copy.design} />
                <div>
                  <h3>{copy.design.name}</h3>
                  <p>{new Date(copy.updated).toLocaleString()}</p>
                  <div className="saved-actions">
                    <button className="btn outline" onClick={() => edit(copy)}>
                      Edit on this device
                    </button>
                    <Icon
                      label="Delete cloud copy"
                      disabled={busy || stale}
                      onClick={() => {
                        if (confirm('Delete this cloud copy? Local copies and shared gifts will stay.'))
                          void run(() => change(() => removeCopy(owner.id, copy), 'Cloud copy deleted'))
                      }}
                    >
                      <Trash2 />
                    </Icon>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
      {owner && section === 'links' && data && (
        <div className="gift-register">
          {!data.links.length && (
            <div className="empty">
              <Link2 />
              <h2>No short links yet</h2>
              <p>Choose Create short link when you share a bouquet.</p>
            </div>
          )}
          {data.links.map((link) => (
            <div className="garden-bar" key={link.code}>
              <div>
                <h3>{link.title}</h3>
                <p>{new Date(link.created_at).toLocaleString()}</p>
              </div>
              <a href={giftAddress(link.code)}>Open gift</a>
              <button
                className="garden-text"
                onClick={() =>
                  run(async () => {
                    await navigator.clipboard.writeText(giftAddress(link.code))
                    notify(en.linkCopied)
                  })
                }
              >
                Copy link
              </button>
              <button
                className="garden-text"
                disabled={busy}
                onClick={() => {
                  if (confirm('Stop this short link from opening? This cannot be undone.'))
                    void run(async () => {
                      await revoke(owner.id, link.code)
                      await refresh()
                      notify('Link revoked')
                    })
                }}
              >
                Revoke
              </button>
            </div>
          ))}
        </div>
      )}
      {importing && (
        <ImportGift
          close={() => {
            showImport(false)
            view('device')
          }}
        />
      )}
    </>
  )
}
