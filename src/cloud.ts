import { useEffect } from 'react'
import { create } from 'zustand'
import type { SupabaseClient, Session } from '@supabase/supabase-js'
import { decode, encode, type Design } from './model'

const endpoint = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const configured = Boolean(
  import.meta.env.MODE !== 'offline' && endpoint && key?.startsWith('sb_publishable_'),
)

// Only load the SDK for people using the library, Send, or a short link.
let connection: Promise<SupabaseClient> | undefined
async function connect() {
  if (!configured) throw new Error('Cloud storage is unavailable here.')
  connection ??= import('@supabase/supabase-js')
    .then(({ createClient }) =>
      createClient(endpoint, key, {
        auth: { flowType: 'pkce', detectSessionInUrl: false },
      }),
    )
    .catch((error) => {
      connection = undefined
      throw error
    })
  return connection
}

type Account = { id: string; email: string }
type Auth = { account: Account | null; failed: boolean }
const useSessionState = create<Auth>(() => ({ account: null, failed: false }))
let listening: Promise<void> | undefined
function changeAccount(session: Session | null) {
  const user = session?.user
  useSessionState.setState({
    account: user ? { id: user.id, email: user.email || 'My account' } : null,
    failed: false,
  })
}
function listen() {
  if (!configured) return
  listening ??= connect()
    .then((client) => {
      client.auth.onAuthStateChange((event, session) => {
        if (event !== 'INITIAL_SESSION' || session || !useSessionState.getState().failed)
          changeAccount(session)
      })
    })
    .catch(() => {
      listening = undefined
      useSessionState.setState({ failed: true })
    })
}
export function useAccount() {
  useEffect(listen, [])
  return useSessionState()
}

export async function googleEnabled() {
  const settings = await fetch(endpoint + '/auth/v1/settings', {
    headers: { apikey: key },
    signal: AbortSignal.timeout(10000),
  })
  if (!settings.ok) throw new Error()
  return !!(await settings.json()).external?.google
}
export async function signIn() {
  const client = await connect()
  const { error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: location.origin + location.pathname },
  })
  if (error) throw error
}

// Supabase returns a query parameter, while the editor uses hash routes.
// Remove the one-time code from history before mounting the router.
export async function finishLogin() {
  if (!configured) return
  const params = new URLSearchParams(location.search)
  const code = params.get('code')
  if (!code && !params.has('error')) return
  history.replaceState(null, '', location.pathname + '#/saved')
  try {
    if (!code) throw new Error()
    const client = await connect()
    const { error, data } = await client.auth.exchangeCodeForSession(code, {
      flowId: params.get('sb_flow_id') ?? undefined,
    })
    if (error || !data.session) throw new Error()
    changeAccount(data.session)
  } catch {
    useSessionState.setState({ failed: true })
  }
}
export async function signOut() {
  const client = await connect()
  const { error } = await client.auth.signOut({ scope: 'local' })
  if (error) throw error
  changeAccount(null)
}

export type CloudCopy = { design: Design; revision: number; updated: string }
export type GiftLink = { code: string; title: string; created_at: string }
export const giftAddress = (code: string) => location.origin + location.pathname + '#/g/' + code

function payload(d: Design) {
  const body = encode(d)
  if (!decode(body)) throw new Error('Invalid design')
  return body
}
async function owned(owner: string) {
  const client = await connect()
  const { data, error } = await client.auth.getSession()
  if (error || data.session?.user.id !== owner) throw new Error('Please sign in again.')
  return client
}

export async function library(owner: string) {
  const client = await owned(owner)
  const [garden, links] = await Promise.all([
    client
      .from('mf_bouquets')
      .select('design_id,payload,revision,updated_at')
      .eq('owner_id', owner)
      .order('updated_at', { ascending: false }),
    client
      .from('mf_gifts')
      .select('code,title,created_at')
      .eq('owner_id', owner)
      .order('created_at', { ascending: false }),
  ])
  if (garden.error || links.error) throw new Error()
  const copies: CloudCopy[] = []
  for (const row of garden.data) {
    const design = decode(row.payload)
    if (design)
      copies.push({
        design: { ...design, id: row.design_id },
        revision: row.revision,
        updated: row.updated_at,
      })
  }
  return { copies, links: links.data as GiftLink[], skipped: garden.data.length - copies.length }
}

// Compare against the revision actually shown to the user. Never upsert over
// someone editing the same bouquet in a second browser.
export async function saveCopy(owner: string, d: Design, revision?: number) {
  const client = await owned(owner)
  const body = payload(d)
  const table = client.from('mf_bouquets')
  const query =
    revision === undefined
      ? table.insert({ design_id: d.id, payload: body })
      : table
          .update({ payload: body })
          .eq('owner_id', owner)
          .eq('design_id', d.id)
          .eq('revision', revision)
  const { data, error } = await query.select('revision').maybeSingle()
  if (error?.code === '23505') return false
  if (error) throw error
  return !!data
}
export async function removeCopy(owner: string, copy: CloudCopy) {
  const client = await owned(owner)
  const { data, error } = await client
    .from('mf_bouquets')
    .delete()
    .eq('owner_id', owner)
    .eq('design_id', copy.design.id)
    .eq('revision', copy.revision)
    .select('design_id')
    .maybeSingle()
  if (error) throw error
  return !!data
}
export async function publish(owner: string, design: Design) {
  const client = await owned(owner)
  const { data, error } = await client
    .from('mf_gifts')
    .insert({ title: design.name, payload: payload(design) })
    .select('code')
    .single()
  if (error || !data) throw new Error()
  window.dispatchEvent(new Event('mf-gift-created'))
  return giftAddress(data.code)
}
export async function revoke(owner: string, code: string) {
  const client = await owned(owner)
  const { error } = await client.from('mf_gifts').delete().eq('owner_id', owner).eq('code', code)
  if (error) throw error
}
export async function openGift(code: string) {
  if (!/^[a-zA-Z0-9_-]{22}$/.test(code)) return null
  const client = await connect()
  const { data, error } = await client.rpc('mf_open_gift', { p_code: code })
  if (error) throw error
  return typeof data === 'string' ? decode(data) : null
}

// Never navigate to or fetch user-provided addresses. Decode locally or
// resolve a short code through this deployment's own project.
export async function importGift(input: string) {
  if (input.length > 91000) return null
  let link: URL
  try {
    link = new URL(input.trim())
  } catch {
    return null
  }
  if (!['https:', 'http:'].includes(link.protocol)) return null
  const full = link.hash.match(/^#\/gift\/([\w-]+)$/)
  if (full) return decode(full[1])
  const short = link.hash.match(/^#\/g\/([\w-]{22})$/)
  return short ? openGift(short[1]) : null
}
