# Maison Fleur connectivity

## Guest mode

With no environment variables the app can create, save, import, open, and export regular gifts. The offline build also uses this mode. Regular links carry the compressed design after `#/gift/`. A guest can import one without contacting the original host. Import makes a copy with a fresh ID. A short link uses `#/g/` and needs the original Supabase project to resolve its code.

## Configure a hosted build

1. Use a dedicated Supabase project. Apply the [migration](../supabase/migrations/20261229121553_maison_fleur_cloud.sql) once using Supabase migrations. Check that both tables have row-level security enabled. The migration assumes the standard Supabase `auth` schema and roles.
2. Copy [the environment template](../.env.example) to `.env.local` for local development. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` using the project URL and its **publishable** key. Vite puts these values in the browser. Never use an admin key, OAuth secret, or database password here.
3. In [Supabase Auth URL Configuration](https://supabase.com/docs/guides/auth/redirect-urls), use the canonical site root as the Site URL. For production that is `https://maisonfleur3d.vercel.app/`. Allow the exact development root only for a development project. Avoid wildcard redirects to arbitrary previews.
4. Follow the [Supabase Google sign-in guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-google). Create a Google OAuth web client, add your site origin and register the callback shown by Supabase, typically `https://<project-ref>.supabase.co/auth/v1/callback`. Keep the client ID and secret in the Google provider settings in Supabase. Enable the provider and check who is allowed by the Google consent screen.
5. Configure the two public values for the intended Vercel environment and rebuild. The Google button in My Bouquets only appears when the project reports Google is enabled. The app exchanges the returned authorization code using [PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow), removes the query from history and returns to My Bouquets.
6. Connect the existing Vercel project to this repository. Use the Vite preset, `npm ci`, `npm run build` and `dist`. A branch push should generate a preview. Keep production on `main` and test changes before merging. Use a separate Supabase project for account-enabled previews. Leave preview variables empty for guest-only reviews.

## What leaves a device

| Action | Data and access |
| --- | --- |
| Edit, save locally or copy a regular link | No design upload. Anyone holding the full link can decode the gift. |
| Sign in | Creates a Supabase session in this browser. No automatic import of local designs. |
| Save to cloud | Stores the selected design and card without photos. Only its owner may read, update or delete it through the app. |
| Open a cloud copy for editing | Creates a local draft. Local work remains after sign-out, so take care on shared computers. |
| Create a short link | Stores a separate snapshot without photos. The public lookup returns only the design for the exact random code. Recipients do not sign in. |
| Revoke | Removes the snapshot. This cannot recall saved copies, screenshots or regular links. |

The library refreshes on collection changes, window focus, reconnect and once per minute while visible. A save sends the revision the sender saw. If another device has updated or deleted that revision, the write stops and the latest list loads. Deleting a local copy, a cloud copy and a shared gift are separate actions. Account removal cascades to that account’s cloud copies and gifts.

## Verification

Run `npm run check:auth` with the two public production settings before releasing account features. This checks the provider flag and the first OAuth redirect. It stops before Google’s account chooser and never sends a password, creates a user, or opens a session. A successful result still requires a real sign-in to verify consent, the client secret and the return to My Bouquets. If Google is disabled, reopen the project’s Google provider settings, save both OAuth fields and check again. Do not commit OAuth credentials.

- `npm test` runs legacy design fixtures and the real migration in an isolated PostgreSQL engine. It checks access as two users and a guest, including exact-code lookup, revocation and stale writes.
- `npm run test:browser` uses installed Chrome or the browser specified by `CHROME_PATH`. It runs with a test-only authentication callback and HTTP adapter backed by local PostgreSQL. It does not exercise Google's live consent screen.
- Before a release with sign-in, verify the actual Google flow on an allowed origin. Sign in from two devices, save a bouquet with a note, open it on the second device, create a short link and open it in a signed-out window. Revoke the link and reload it. Repeat creation with Google unavailable to confirm guest mode still works.
