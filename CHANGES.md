# Maison Fleur 3D

## New files

| File | Purpose |
| --- | --- |
| src/Studio.tsx | Asset Studio and collection controls |
| src/Viewport.tsx | Deferred renderer and illustrated fallback |
| src/Stage.tsx | Touch and mouse input, views, snapshots and binary glTF export |
| src/depth.ts | Placement, collision estimates, WebGL detection and migration |
| src/world.ts | Scene, lighting, shadow, camera and animation |
| src/silk.ts | Geometry, procedural veins, resource sharing and instancing |
| src/flowers3.ts | 44 flower models, four hydrangea varieties and stems |
| src/trims.ts | Leaves, decorations, printed cloth, ribbons, charms and gift tags |
| src/packing.ts | Containers, wraps, envelope and wax seal |
| src/three.css | Studio layout and 3D controls |
| test/designs.mjs, test/v1-bouquet.txt | Automated checks and original share-link fixture |
| .gitignore | Local dependencies and offline build exclusions |
| CHANGES.md | This file list |

## Updated files

| File | Purpose |
| --- | --- |
| src/App.tsx, src/copy.ts | Studio route, navigation, help text and action names |
| src/Botany.tsx | Pearl-string illustration for the 2D fallback |
| src/Builder.tsx | 3D editing, envelope camera, layers, zoom and redo |
| src/Panels.tsx, src/UI.tsx | Drag and drop, transform controls and depth actions |
| src/Gift.tsx | Animated 3D gift, PNG and GLB downloads |
| src/model.ts | Version 2 state, old links, saved designs and placement |
| index.html | Site description |
| package.json, package-lock.json, vite.config.ts | 3D dependencies, tests, split production build and offline build |
| THIRD-PARTY-NOTICES.txt | Additional dependency notices |
| README.md | Controls, compatibility, build and run instructions |

The hosted build also regenerates dist/index.html and dist/assets/. The source package excludes generated builds, installed dependencies and hosting metadata.
