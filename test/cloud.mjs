import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'

const db = new PGlite()
const [alice, bob] = [1, 2].map((n) => '00000000-0000-4000-8000-00000000000' + n)
const as = async (user) =>
  db.exec(`reset role; set role ${user ? 'authenticated' : 'anon'};
  set request.jwt.claim.sub = '${user || ''}';`)
const rows = async (s, args) => (await db.query(s, args)).rows
const open = async (code) => (await rows('select public.mf_open_gift($1) as gift', [code]))[0].gift
try {
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${alice}'), ('${bob}');
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
  `)
  await db.exec(
    readFileSync(
      new URL('../supabase/migrations/20261229121553_maison_fleur_cloud.sql', import.meta.url),
      'utf8',
    ),
  )
  await as(alice)
  const insert = "insert into public.mf_bouquets(design_id,payload) values ('12-32','original')"
  await db.exec(insert)
  const [gift] = await rows(
    "insert into public.mf_gifts(title,payload) values ('Rose','original') returning code",
  )
  assert.match(gift.code, /^[a-zA-Z0-9_-]{22}$/)
  const edit = "update public.mf_bouquets set payload='edited' where revision=1 returning revision"
  assert.deepEqual(await rows(edit), [{ revision: 2 }])
  assert.deepEqual(await rows(edit), [])
  assert.equal(await open(gift.code), 'original')
  await assert.rejects(db.exec("update public.mf_gifts set payload='changed'"), /permission denied/)
  await assert.rejects(
    db.exec("update public.mf_bouquets set payload=repeat('a',90000)"),
    /check constraint/,
  )
  await as(bob)
  for (const table of ['mf_bouquets', 'mf_gifts']) {
    assert.deepEqual(await rows('select * from public.' + table), [])
    assert.deepEqual(await rows('delete from public.' + table + ' returning *'), [])
  }
  await assert.rejects(
    db.exec(`insert into public.mf_gifts(title,payload,owner_id) values ('X','x','${alice}')`),
    /permission denied/,
  )
  await db.exec(insert)
  await as(null)
  for (const query of ['select * from public.mf_bouquets', 'select * from public.mf_gifts', insert]) {
    await assert.rejects(db.exec(query), /permission denied/)
  }
  assert.equal(await open(gift.code), 'original')
  assert.equal(await open(gift.code.slice(0, 12)), null)
  assert.equal(await open('%'), null)
  await as(alice)
  assert.deepEqual(await rows('select payload from public.mf_bouquets'), [{ payload: 'edited' }])
  await db.exec('delete from public.mf_gifts')
  await as(null)
  assert.equal(await open(gift.code), null)
  console.log(
    'Passed PostgreSQL isolation, guest access, size limits, version conflicts and revocation.',
  )
} finally {
  await db.close()
}
