// Run against an isolated project origin. No production credentials or test
// accounts. Only the OAuth provider and the HTTP adapter are simulated.
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const endpoint = 'https://atelier-tests.supabase.co'
const owner = '00000000-0000-4000-8000-000000000001'
const server = await createServer({
  envFile: false,
  define: {
    'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(endpoint),
    'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify('sb_publishable_test'),
  },
  server: { host: '127.0.0.1', port: 5197, hmr: false },
})
const db = new PGlite()
const errors = []
const query = async (sql, args = []) => (await db.query(sql, args)).rows
let browser, origin
const sample = readFileSync(new URL('./v1-bouquet.txt', import.meta.url), 'utf8').trim()
const session = {
  token_type: 'bearer',
  access_token: 'test-access',
  refresh_token: 'test-refresh',
  expires_in: 3600,
  user: { id: owner, email: 'test@example.com', aud: 'authenticated' },
}

async function service(route) {
  const req = route.request()
  const { pathname, searchParams } = new URL(req.url())
  const method = req.method()
  const headers = {
    'access-control-allow-origin': origin.slice(0, -1),
    'access-control-allow-headers': '*',
    'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  }
  const send = (json) => route.fulfill({ status: 200, headers, json })
  if (method === 'OPTIONS') return route.fulfill({ status: 204, headers })
  const input = req.postDataJSON()
  if (pathname === '/auth/v1/settings') return send({ external: { google: true } })
  if (pathname === '/auth/v1/authorize') {
    assert.equal(searchParams.get('provider'), 'google')
    assert.ok(searchParams.has('code_challenge'))
    assert.equal(searchParams.get('redirect_to'), origin)
    return route.fulfill({ status: 302, headers: { location: origin + '?code=mock' } })
  }
  if (pathname === '/auth/v1/token') {
    assert.equal(input.auth_code, 'mock')
    assert.ok(input.code_verifier)
    return send(session)
  }
  if (pathname === '/auth/v1/logout') return route.fulfill({ status: 204, headers })
  if (pathname === '/rest/v1/rpc/mf_open_gift')
    return send((await query('select public.mf_open_gift($1) as data', [input.p_code]))[0].data)
  assert.equal(req.headers().authorization, 'Bearer test-access')
  const field = (name) => searchParams.get(name)?.slice(3)
  const respond = (rows) => send(req.headers().accept?.includes('object+json') ? rows[0] : rows)
  if (pathname === '/rest/v1/mf_bouquets') {
    if (method === 'POST')
      return respond(
        await query(
          'insert into public.mf_bouquets(design_id,payload) values ($1,$2) returning revision',
          [input.design_id, input.payload],
        ),
      )
    if (method === 'GET')
      return send(
        await query('select * from public.mf_bouquets where owner_id=$1', [field('owner_id')]),
      )
    if (method === 'PATCH')
      return respond(
        await query(
          'update public.mf_bouquets set payload=$1 where design_id=$2 and revision=$3 returning revision',
          [input.payload, field('design_id'), field('revision')],
        ),
      )
    if (method === 'DELETE')
      return respond(
        await query(
          'delete from public.mf_bouquets where design_id=$1 and revision=$2 returning design_id',
          [field('design_id'), field('revision')],
        ),
      )
  }
  if (pathname === '/rest/v1/mf_gifts') {
    if (method === 'GET')
      return send(
        await query('select code, title, created_at from public.mf_gifts where owner_id=$1', [
          field('owner_id'),
        ]),
      )
    if (method === 'POST')
      return respond(
        await query('insert into public.mf_gifts(title,payload) values ($1,$2) returning code', [
          input.title,
          input.payload,
        ]),
      )
    if (method === 'DELETE')
      return send(await query('delete from public.mf_gifts where code=$1', [field('code')]))
  }
  throw new Error(method + ' ' + pathname)
}
async function tab(width = 1240) {
  const page = await browser.newPage({ viewport: { width, height: 900 } })
  page.setDefaultTimeout(20000)
  await page.route('https://**.supabase.co/**', (route) =>
    service(route).catch((error) => {
      errors.push(error.message)
      return route.abort()
    }),
  )
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('dialog', (d) => d.accept())
  return page
}
const button = (p, name) => p.getByRole('button', { name, exact: true }).first()
const click = (p, name) => button(p, name).click()
const visible = (p, name) => button(p, name).waitFor()
async function login(p) {
  await p.goto(origin + '#/saved')
  await click(p, 'Sign in with Google')
  await visible(p, 'In the cloud')
  assert.equal(p.url(), origin + '#/saved')
}

try {
  await db.exec(`create role anon; create role authenticated;
    create schema auth; create table auth.users (id uuid primary key);
    insert into auth.users values ('${owner}');
    create function auth.uid() returns uuid language sql stable as $$ select '${owner}'::uuid $$;
    grant usage on schema auth to authenticated;`)
  await db.exec(
    readFileSync(
      new URL('../supabase/migrations/20261229121553_maison_fleur_cloud.sql', import.meta.url),
      'utf8',
    ),
  )
  await db.exec('set role authenticated')
  await server.listen()
  origin = server.resolvedUrls.local[0]
  browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--enable-webgl'],
  })
  const first = await tab()
  await first.goto(origin + '#/saved')
  await click(first, 'Import a gift')
  const input = first.getByLabel('Gift link', { exact: true })
  await input.fill('https://example.invalid/#/gift/broken')
  await click(first, 'Preview bouquet')
  await first.getByRole('alert').waitFor()
  await input.fill('https://example.invalid/#/gift/' + sample)
  await click(first, 'Preview bouquet')
  await click(first, 'Save to this device')
  await visible(first, 'Edit')
  await login(first)
  assert.equal((await query('select * from public.mf_bouquets')).length, 0)
  await click(first, 'Save to cloud')
  await visible(first, 'Update cloud copy')
  await click(first, 'Rename')
  await first.locator('dialog input').fill('Camellias for May')
  await click(first, 'Save')
  await click(first, 'Update cloud copy')
  await first.getByText('Saved to the cloud', { exact: true }).waitFor()
  assert.equal((await query('select revision from public.mf_bouquets'))[0].revision, 2)
  console.log('Passed guest import, sign-in callback, explicit cloud upload and update')
  const second = await tab(390)
  await login(second)
  await click(second, 'In the cloud')
  await second.getByText('Camellias for May').waitFor()
  assert.ok(await second.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  if (process.env.MF_SCREENSHOT) await second.screenshot({ path: process.env.MF_SCREENSHOT })
  await click(first, 'Share')
  await click(first, 'Create short link')
  const url = await first.getByLabel('Short gift link').inputValue()
  assert.match(url, /#\/g\/[\w-]{22}$/)
  const guest = await tab(390)
  await guest.goto(url)
  await click(guest, 'Open seal')
  await guest.locator('.letter').waitFor()
  await click(first, 'Close')
  await click(first, 'Gift links')
  await click(first, 'Revoke')
  await first.getByText('No short links yet').waitFor()
  await guest.reload()
  await guest.getByText('This link is no longer available').waitFor()
  await click(second, 'Delete cloud copy')
  await second.getByText('Take your flowers with you').waitFor()
  await click(first, 'Sign out')
  await visible(first, 'Sign in with Google')
  await visible(first, 'Edit')
  assert.equal(await button(first, 'Gift links').count(), 0)
  assert.deepEqual(errors, [])
  console.log(
    'Passed cross-device read, guest unwrapping, revocation, deletion and local retention after sign-out',
  )
} catch (e) {
  console.error(errors)
  for (const c of browser?.contexts() ?? [])
    for (const p of c.pages())
      console.error(
        (
          await p
            .locator('body')
            .innerText({ timeout: 1500 })
            .catch(() => '')
        ).slice(0, 450),
      )
  throw e
} finally {
  await browser?.close()
  await server.close()
  await db.close()
}
