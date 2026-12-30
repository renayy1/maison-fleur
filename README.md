<h1 align="center">Maison Fleur</h1>

<p align="center">
  Arrange a bouquet in 3D, write a postcard, and send a gift that blooms when opened.
</p>

<p align="center">
  <strong><a href="https://maisonfleur3d.vercel.app/#/create">Create a bouquet</a></strong> &nbsp;·&nbsp;
  <a href="https://maisonfleur3d.vercel.app/#/templates">Templates</a> &nbsp;·&nbsp;
  <a href="#run-locally">Run locally</a>
</p>

[<img src="docs/envelope.jpg" width="32%" alt="A cream envelope addressed to June, closed with a red wax seal">][sample] [<img src="docs/wildflowers.jpg" width="32%" alt="Wildflower Picnic, a woven basket of pink, orange and blue flowers tied with a red bow">][sample] [<img src="docs/postcard.jpg" width="32%" alt="Iris writes to June about the meadow by the station on a floral postcard">][sample]

**[Open a sample gift][sample]** · Tap the wax seal to open *Wildflower Picnic*. Turn the bouquet, flip the postcard, or choose **Send one back** to make your own.

[Maison Fleur](https://maisonfleur3d.vercel.app/) runs in your browser. **No account is required** to make, save, download, send, or open a bouquet. Google sign-in adds private cloud copies and short links you can revoke.

## Make a bouquet

Start from scratch or customize one of [12 templates](https://maisonfleur3d.vercel.app/#/templates). In *Blush Romance* below, try swapping the paper wrap for a glass vase.

[![Blush Romance in the 3D editor, with blush roses, blush wrapping paper and a burgundy bow beside the wrap controls](docs/bouquet-editor.png)](https://maisonfleur3d.vercel.app/#/templates)

1. **Flowers** — Arrange up to 40 stems from 44 kinds of flowers, seven kinds of greenery, and decorative accents. Search [Flower Language](https://maisonfleur3d.vercel.app/#/flowers) for a meaning like *gratitude* to find a hydrangea.
2. **Wrap & Ribbon** — Fold paper around the stems or choose a basket, hat box, or vase. Finish with a bow, charm, or tag.
3. **Postcard** — Write a message, choose the lettering and paper, then draw or add stickers on either side.
4. **Envelope** — Choose a lining and flap. Stamp the wax with a bow, rose, heart, or initial.
5. **Send** — Set the camera angle and lighting. Select **Play unwrapping** to preview the gift, then **Copy link** or **Share**.

<details>
<summary><strong>Editor controls and keyboard shortcuts</strong></summary>

| Action | Mouse or keyboard | Touch |
| --- | --- | --- |
| Turn the arrangement | Drag the background | Drag the background |
| Zoom | Scroll over the scene | Pinch the background |
| Move a stem | Drag it or press the arrow keys | Drag the flower |
| Resize or rotate | Drag the scale or axis handles | Pinch or twist the flower |
| Open the item menu | Right-click a flower | Press and hold a flower |
| Reset the camera | Click **Reset view** | Double-tap empty space |

Use **Layers** to select a hidden stem and adjust its depth. Check the front, side, top, or three-quarter view, or turn on **Auto-spin** to inspect the arrangement from every angle.

Hold <kbd>Ctrl</kbd> or <kbd>⌘</kbd> and press <kbd>Z</kbd> to undo, <kbd>Shift</kbd> + <kbd>Z</kbd> to redo, or <kbd>D</kbd> to duplicate a selection. Hold <kbd>Shift</kbd> while using the arrow keys to move in larger steps.

The 3D editor uses WebGL 2. Browsers without it get an illustrated SVG editor with postcards and PNG downloads. Older 2D gifts keep their original layout and gain depth automatically.

</details>

## Explore Asset Studio

[Asset Studio](https://maisonfleur3d.vercel.app/#/studio) has 97 models, from individual blooms to wax seals. Rotate a model and compare **Morning**, **Golden hour**, **Candlelight**, and **Moonlit** before placing it in the arrangement.

[![A blue and lilac Mophead hydrangea in Asset Studio with controls for variety, petal colors, bloom and lighting](docs/hydrangea.png)](https://maisonfleur3d.vercel.app/#/studio?asset=9)

**[Try the hydrangea](https://maisonfleur3d.vercel.app/#/studio?asset=9)** · Compare Mophead, Lacecap, Panicle, and Oakleaf. Choose a two-tone or gradient blend and move the bloom slider. **Add to bouquet** keeps your colors and picks the nearest stage, from bud to full bloom.

## Save and share

| Goal | How it works |
| --- | --- |
| Keep a local copy | The editor saves your draft automatically. Choose **Save** to keep a named arrangement in [My Bouquets](https://maisonfleur3d.vercel.app/#/saved). |
| Send a regular link | **Copy link** embeds a snapshot of the design and note. Later edits won’t change the gift. Use the [public site](https://maisonfleur3d.vercel.app/) to create links for other devices. |
| Import a gift | In **My Bouquets**, choose **Import a gift**, paste the link, and preview it. Saving the editable copy leaves your current draft intact. |
| Work across devices | Sign in with Google and choose **Save to cloud** on a local bouquet. On another device, open **In the cloud** and select **Edit on this device**. Save locally, then choose **Update cloud copy** to sync changes. |
| Revoke a short link | While signed in, select **Create short link** in Send or Share. Go to **My Bouquets → Gift links** to revoke it. This stops new visits through that link. Regular links and downloaded copies still work. |

**Anyone with a gift link can read the note.** Signing in alone uploads no bouquets. Photos stay on your device and appear in local previews and image exports. Links, QR codes, and cloud copies omit them.

Signing out leaves local copies in the browser. Clearing site data removes local drafts, saved bouquets, favorites, and recent colors.

<details>
<summary><strong>QR codes, image sizes, and 3D downloads</strong></summary>

| Format | What you get |
| --- | --- |
| QR code | **Show QR code** appears for links shorter than 1,900 characters. Scan to open the interactive gift. |
| Bouquet PNG | A 960 × 1200 image of the current 3D view. Transparent export removes the background and floor shadow. |
| Postcard PNG | The front of the card and a separate download for a decorated back. |
| Story PNG | A 1080 × 1920 portrait combining the bouquet and postcard front. Useful when a messaging app cuts off a long link. |
| GLB | A static 3D model of the flowers and packaging at the chosen bloom stages. Use a viewer with `EXT_mesh_gpu_instancing` and per-instance color support. |

</details>

## Run locally

Use **Node.js 24** or **Node.js 22** (22.12 or later) with npm. Guest mode needs no database or API keys.

```sh
git clone https://github.com/renayy1/maison-fleur.git
cd maison-fleur
npm ci
npm run dev
```

Open the local URL printed by Vite. Press <kbd>Ctrl</kbd> + <kbd>C</kbd> to stop the server.

For Google sign-in, cloud copies, and short links, follow the [Supabase setup guide](docs/CONNECTIVITY.md). The [environment template](.env.example) lists the two public settings. Keep private keys and OAuth secrets out of the browser bundle.

<details>
<summary><strong>Tests, builds, and deployment</strong></summary>

| Command | Purpose |
| --- | --- |
| `npm test` | Check legacy gifts, cameras, templates, catalog round trips, stem spacing, and PostgreSQL access policies. |
| `npm run test:browser` | Exercise guest import, a simulated sign-in callback, two-device saves, and revocation in Chrome. |
| `npm run check:auth` | Check the configured provider and Google redirect. This requires both public settings and stops before account selection. |
| `npm run build` | Type-check and build the site into `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run offline` | Bundle scripts, fonts, and artwork into a standalone `offline/index.html` for guest use. |

The connected Vercel project builds previews from branch pushes and deploys `main` to production. For another static HTTPS host, run `npm ci` and `npm run build`, then publish all of `dist/`, including `assets/`. Hash routes need no server rewrites. Keep the public address stable so existing gift links continue to open.

</details>

<details>
<summary><strong>Architecture and source files</strong></summary>

React, TypeScript, React Router, and Zustand manage the interface, routing, and edit history. Three.js, React Three Fiber, and drei render the 3D scene. The hosted app loads the renderer and GLB exporter on demand.

| Area | Source |
| --- | --- |
| Petal geometry, stems, leaves, and textures | [flowers3.ts](src/flowers3.ts) · [silk.ts](src/silk.ts) |
| Greenery, ribbon, paper, and containers | [trims.ts](src/trims.ts) · [packing.ts](src/packing.ts) |
| Camera, lighting, gestures, and 3D exports | [world.ts](src/world.ts) · [Stage.tsx](src/Stage.tsx) |
| Bouquet editor and asset previews | [Builder.tsx](src/Builder.tsx) · [Studio.tsx](src/Studio.tsx) |
| Share format, stem placement, and 2D migration | [model.ts](src/model.ts) · [depth.ts](src/depth.ts) |
| Postcards, gift opening, and image exports | [Stationery.tsx](src/Stationery.tsx) · [Gift.tsx](src/Gift.tsx) |
| Optional accounts, cloud copies, and revocation | [Garden.tsx](src/Garden.tsx) · [cloud.ts](src/cloud.ts) · [SQL migrations](supabase/migrations) |

Gift links use stable numeric indexes from [the catalog](src/copy.ts). Append new entries to preserve existing links. Run the [design regression tests](test/designs.mjs) after changing the catalog or saved format.

</details>

## Credits

Project and creative direction by [@renayy1](https://github.com/renayy1). OpenAI Codex assisted with the 3D models, editor, testing, and documentation.

[User guide](https://maisonfleur3d.vercel.app/#/guide) · [3D release notes](CHANGES.md) · [Third-party notices](THIRD-PARTY-NOTICES.txt)

[sample]: https://maisonfleur3d.vercel.app/#/gift/eNpllD9v2zAQxb8Kwa50YP6V5LlLig4dCnQwMtA2FQuwrcBS4iZGvnvvHSnZRRZJJMUf37073lW-yZVR8q1LF7m6yvghV0sl00GuGiU_-v4oV3pJM4fueT_S2qeSp3hMciX_dIdde-gv6Sx-ddtTt5VKbp5p4Vvbtk1radiN6TjI1XrtnFobpZfuSa2t0sHQ2ylrMPZKm5reRqsFTxijFlbjw04fTvnK2ifsqkCy3maSaQopgyyGAHkmAlRlkAmZYyunmVOzoroo0j5zaDGDAASowkEMYjQp0jzjaK9vQNIBJFMvM2mZFWmcRyDNEQHE--9A_HKqdgQEpmFBDsJJrgaOBFmMYRHGWityd9vEmGTGukmVKT5pWwfg2CZjED2JYjuI5iefoCrT2naXqkJb6IBjWCUbgARkrtM5WqvZf04UgZvsmylcfmeuD842hcvugmr4A_umbFSA0i-AVogBqcqxuwyleAqzdvGmtZoynPNhlWXp5IC2npV6tsBnC0zISoud_HMxIG5cKNCGowa0hM_ZQ12Qk5Or2U1CNjgZxVegS4wnVzfJT9FzIKCWWlxM4bua6m_OfeZRIOzSbGp98_Q-8zpMBVWkZslOBeyftNb4CdHjaJJaypLN-Jr_evZ0zj4njKCe7uxd-rFOR_LyrJQP-Zp9onHgqCq-hbf8Vw3lfL5DudjJAD6e7jz88CXTFHGuHsJwViiqUpsh0OWbKZqvDijlCmmcTuoKJrCGG2UxFU6oAmXjSUnuhMM-vlCb80q-RGp8FFX_OqYz9ze9ayLa3RajnfWVqyQ1xhfsG3ua_J7iWfx4PSVFf7VndFH5s39LSjyeu4HmjgM65e99EscUd_1FbN7FSKNhjGPXn0Q3iO4kNgdqwCI-x-70IB7FpRv24r1_FdRzk9jjMfZiSEl04wMEkN6r3PaH_n-Zl_j3XujnP1bpfQA
