# Maison Fleur

[maisonfleur3d.vercel.app](https://maisonfleur3d.vercel.app/) · [Create a bouquet](https://maisonfleur3d.vercel.app/#/create) · [Browse templates](https://maisonfleur3d.vercel.app/#/templates) · [Explore Asset Studio](https://maisonfleur3d.vercel.app/#/studio)

Maison Fleur is a 3D flower studio for making a gift someone can open in their browser. Arrange the stems, tie a ribbon, write a postcard, and seal the envelope. Send a single link. When the recipient taps the wax seal, the bouquet blooms and the postcard opens.

[![Blush Romance in the Maison Fleur editor with a pink bouquet, paper wrap, satin bow and gift tag](docs/bouquet-editor.png)](https://maisonfleur3d.vercel.app/#/templates)

*Blush Romance, one of 12 starting arrangements. Open it in [Templates](https://maisonfleur3d.vercel.app/#/templates) to change the flowers, paper, or ribbon.*

## Make a gift

1. **Flowers** — Choose from 44 kinds of flowers, seven types of greenery, and decorative accents. Arrange up to 40 stems. Use the [flower guide](https://maisonfleur3d.vercel.app/#/flowers) to choose blooms by meaning.
2. **Wrap & Ribbon** — Try folded paper, a basket, a hat box, or a vase. Finish with a bow, charm, or gift tag.
3. **Postcard** — Write a note, draw on the card, or add stickers. You can decorate both sides.
4. **Envelope** — Choose the paper, lining, flap, and wax seal. Preview how the gift opens.
5. **Send** — Choose a viewing angle and lighting, then select **Copy link** or download the design.

For a closer look, open the [hydrangea in Asset Studio](https://maisonfleur3d.vercel.app/#/studio?asset=9). Switch between Mophead, Lacecap, Panicle, and Oakleaf, choose a two-tone or gradient blend, and drag the bloom slider. **Add to bouquet** carries your colors and the nearest bloom stage into the editor. The studio has 97 entries, from individual flowers to ribbons and stationery.

## Work in 3D

| To | Mouse or keyboard | Touch |
| --- | --- | --- |
| Turn the bouquet | Drag the background | Drag the background |
| Zoom | Scroll over the scene | Pinch the background |
| Move a stem | Select and drag the flower, or use the arrow keys | Drag the flower |
| Resize or turn a flower | Drag the scale handle or the X, Y, and Z handles | Pinch or twist the flower, or drag a handle |
| Open the item menu | Right-click a flower | Press and hold a flower |
| Reset the camera | Click **Reset view** | Double-tap empty space |

Use **Layers** to select a hidden stem and adjust its depth. The view controls include front, side, top, three-quarter, and auto-spin. Compare Morning, Golden hour, Candlelight, and Moonlit before exporting. Use Ctrl or Command with Z to undo, Shift + Z to redo, and D to duplicate a selected stem.

WebGL 2 enables the 3D editor. Browsers without it use an illustrated SVG editor with the postcard and PNG workflow. Older 2D gifts and saved bouquets open with their original layout and automatically assigned depth.

## Sharing and downloads

| Format | What you get |
| --- | --- |
| Gift link | An interactive snapshot of the arrangement, lighting, camera, envelope, and note. Short links also offer a QR code. |
| Bouquet PNG | A 960 × 1200 image from the current 3D view. Transparent export removes the background and floor shadow. |
| Postcard PNG | A separate image for each side of the card. |
| Story PNG | A 1080 × 1920 portrait with the bouquet and the front of the postcard. |
| GLB | A static 3D model of the bouquet and its packaging at the selected bloom stages. Use a viewer that supports `EXT_mesh_gpu_instancing` and per-instance colors. |

**Anyone with a gift link can read the note.** Regular links contain a compressed copy of the design. Later edits to the draft leave previously sent gifts unchanged. Create shareable links on the [public site](https://maisonfleur3d.vercel.app/) so they open on other devices.

**Photos stay on the device.** They appear in local previews and downloaded card images. Gift links, QR codes, and cloud copies omit them. To share a photo, send the exported image. Drafts, favorites, recent colors, and local bouquets live in the current browser’s storage. Clearing site data removes those copies.

## My Bouquets and optional sync

- **Keep going as a guest.** Create, save locally, export, and send a regular link without an account. To move a bouquet to another browser, choose **My Bouquets → Import a gift**, paste a link, preview it, and save an editable copy. The current draft stays intact.
- **Save across devices.** When Google sign-in is configured, sign in under **My Bouquets**. Select **Save to cloud** for each local bouquet you want on other devices. Signing in alone uploads nothing. Choose **In the cloud** on the other device to edit a local draft. Save it locally and select **Update cloud copy** to publish your edits to your private collection.
- **Make a revocable link.** While signed in, choose **Create short link** in Send or Share. Copy the new address or share its QR code. Manage these links in **My Bouquets → Gift links**. Revoking a short link stops future visits through that address. Previously downloaded copies and regular gift links remain usable.

Signing out removes the cloud collection from view. Local copies, including drafts opened from the cloud, remain in that browser. See the [connection guide](docs/CONNECTIVITY.md) for setup and access rules.

## Run locally

Use Node.js 22.12 or later in the 22.x line, or Node.js 24, with npm. Guest mode runs without a database or API keys.

```sh
git clone https://github.com/renayy1/maison-fleur.git
cd maison-fleur
npm ci
npm run dev
```

Open the local address printed by Vite. Press Ctrl+C to stop the server.

| Command | Purpose |
| --- | --- |
| `npm test` | Check legacy gifts, camera validation, catalog and template round trips, stem spacing, and PostgreSQL access policies. |
| `npm run test:browser` | Exercise guest import, an isolated sign-in callback, two-device cloud saves, and short-link revocation in Chrome. |
| `npm run check:auth` | Check the configured Supabase project and Google redirect without signing in. Requires the two public environment values. |
| `npm run build` | Type-check the project and build the static site in `dist/`. |
| `npm run preview` | Serve the production build locally after building. |
| `npm run offline` | Bundle the app, fonts, and artwork into a standalone `offline/index.html`. |

### Deploy

Run `npm ci` and `npm run build`, then publish the entire `dist/` directory, including `assets/`, to a static HTTPS host. Hash-based routes work without server rewrites. Keep the public address stable so existing gift links continue to open.

## How it works

React, TypeScript, React Router, and Zustand handle the editor, navigation, and design history. Three.js, React Three Fiber, and drei render the 3D scene. The hosted build loads the renderer on demand and loads the GLB exporter when requested.

| Source | Responsibility |
| --- | --- |
| [`src/flowers3.ts`](src/flowers3.ts), [`src/silk.ts`](src/silk.ts) | Curved petals, florets, stems, leaves, canvas textures, and shared geometry |
| [`src/trims.ts`](src/trims.ts), [`src/packing.ts`](src/packing.ts) | Greenery, ribbons, charms, folded paper, containers, and stationery |
| [`src/world.ts`](src/world.ts), [`src/Stage.tsx`](src/Stage.tsx) | Lighting, animation, camera controls, gestures, and 3D exports |
| [`src/Builder.tsx`](src/Builder.tsx), [`src/Studio.tsx`](src/Studio.tsx) | The five-step editor and individual asset previews |
| [`src/model.ts`](src/model.ts), [`src/depth.ts`](src/depth.ts) | Saved designs, share links, stem placement, and 2D migration |
| [`src/Stationery.tsx`](src/Stationery.tsx), [`src/Gift.tsx`](src/Gift.tsx) | Postcards, gift opening, sharing, and image downloads |

The catalog in [`src/copy.ts`](src/copy.ts) uses stable numeric indexes in gift links. Append new entries to preserve existing links. Run the [regression tests](test/designs.mjs) after changing the catalog or saved design format.

## Contributors

- [@renayy1](https://github.com/renayy1) — Project creator and creative direction.
- OpenAI Codex — AI assistance with the 3D models, editor, testing, and documentation.

[3D release notes](CHANGES.md) · [Third-party notices](THIRD-PARTY-NOTICES.txt)
