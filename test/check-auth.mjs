// Live, read-only release check. Keep it separate from the offline test suite.
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'
import { loadEnv } from 'vite'

const { homepage } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
const env = loadEnv('production', process.cwd(), 'VITE_SUPABASE_')

async function check() {
  const endpoint = env.VITE_SUPABASE_URL?.replace(/\/$/, '')
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(endpoint) || !key?.startsWith('sb_publishable_')) {
    throw Error('Set a hosted Supabase URL and a publishable key. See docs/CONNECTIVITY.md.')
  }
  const api = endpoint + '/auth/v1'
  const settings = await fetch(api + '/settings', {
    headers: { apikey: key, 'cache-control': 'no-cache' },
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
  })
  if (!settings.ok) throw Error('Supabase settings could not be read (HTTP ' + settings.status + ').')
  const enabled = (await settings.json()).external?.google === true
  const supabase = createClient(endpoint, key, {
    auth: {
      flowType: 'pkce',
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  })
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: homepage, skipBrowserRedirect: true },
  })
  if (error || !data.url) throw Error('Could not start the Google OAuth request.')
  const start = new URL(data.url)
  if (!start.searchParams.get('code_challenge') || start.searchParams.get('redirect_to') !== homepage) {
    throw Error('The OAuth request is missing the PKCE challenge or site URL.')
  }
  // Ask for a normal browser redirect but don't follow it or log the state.
  start.searchParams.delete('skip_http_redirect')
  const response = await fetch(start, { redirect: 'manual', signal: AbortSignal.timeout(12000) })
  if (!enabled) {
    throw Error(
      'Google is disabled in ' +
        new URL(endpoint).hostname +
        ' (authorize HTTP ' +
        response.status +
        ').',
    )
  }
  const location = response.headers.get('location')
  if (!response.status.toString().startsWith('3') || !location) {
    throw Error('No Google redirect from Supabase (HTTP ' + response.status + ').')
  }
  const next = new URL(location, endpoint)
  if (
    next.origin !== 'https://accounts.google.com' ||
    !next.searchParams.get('client_id')?.endsWith('.apps.googleusercontent.com') ||
    next.searchParams.get('redirect_uri') !== api + '/callback'
  ) {
    throw Error('Unexpected Google endpoint, client ID or Supabase callback. Review provider settings.')
  }
  console.log('Google is enabled. Supabase redirected to Google with the expected callback.')
  console.log('Complete sign-in in a browser to verify the return to My Bouquets.')
}

check().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
