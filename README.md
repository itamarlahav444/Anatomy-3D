# אנטומיה בתלת-ממד · 3D Musculoskeletal Anatomy

Interactive Hebrew (RTL) web app for learning human musculoskeletal anatomy in 3D, built for physiotherapy
studies and the Israeli certified gym instructor course (קורס מדריכי חדר כושר).

**Live:** https://itamarlahav444.github.io/Anatomy-3D/

## Stack

Vite · React 19 · TypeScript · Tailwind CSS v4 (RTL) · React Three Fiber + drei · Zustand

## Project layout

```
src/
  data/        typed anatomy content (muscles, bones, motions) – the single source of truth
  viewer/      3D scene: rig (pelvis → thigh → leg → foot), procedural bones & muscles, pose driver
  features/    UI: detail panel, layer controls, quiz modes, What's New badge
  store.ts     Zustand app state (selection, layers, pose, quiz)
scripts/release.mjs   automatic semver bump + CHANGELOG on every push to main
```

Each muscle record in `src/data` holds its Hebrew + Latin names, origin, insertion, innervation (nerve + roots),
actions, synergists/antagonists, gym exercises and clinical notes. Its 3D shape lives in `src/viewer/muscleShapes.ts`
under the same id: a path of anchor points attached to rig segments, so the mesh stretches and shortens as the
joints move. Every quiz mode is generated from the same data.

### 3D models

The body is a single skinned GLB (`public/models/body.glb`, about 7 MB, 614 structures) built by
`scripts/build-model.mjs` from:

- [Z-Anatomy](https://github.com/LluisV/Z-Anatomy) by Lluís Vinent, licensed CC BY-SA 4.0 (bones and muscles of the whole body).
- [BodyParts3D](https://lifesciencedb.jp/bp3d/), © The Database Center for Life Science, licensed CC BY-SA 2.1 JP (tensor fasciae latae).

The script classifies every mesh, adds a 13-joint skeleton (hips, knees, ankles, shoulders, elbows, wrists),
weights each muscle to the limb chain it lies on, and compresses the result with meshopt. The files in
`public/models/` are a derivative work and are shared under CC BY-SA 4.0. Rebuild with:

```bash
node scripts/build-model.mjs <z-anatomy-body.glb> [bodyparts3d-stl-dir]
```

## Development

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm test
npm run build
```

## Release & deploy

Every push to `main` runs `.github/workflows/deploy.yml`:

1. `npm ci`, lint, test, build
2. `scripts/release.mjs` bumps the version from the commit messages (`feat:` → minor, `fix:`/other → patch,
   `!`/`BREAKING CHANGE` → major) and moves the **Unreleased** notes in `CHANGELOG.md` under the new version
3. commits `chore(release): vX.Y.Z`, tags it, and deploys `dist/` to GitHub Pages

The header's "What's New" badge shows the live version and the latest release notes.
