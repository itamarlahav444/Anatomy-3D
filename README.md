# אנטומיה בתלת-ממד · 3D Musculoskeletal Anatomy

Interactive Hebrew (RTL) web app for learning human musculoskeletal anatomy in 3D, built for physiotherapy
studies and the Israeli certified gym instructor course (קורס מדריכי חדר כושר).

**Live:** https://itamarlahav444.github.io/anatomy-3d/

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

The MVP uses procedurally generated meshes so the release loop works with no large assets. The plan is to swap in
per-region GLB exports from [Z-Anatomy](https://github.com/LluisV/Z-Anatomy) (CC BY-SA 4.0, derived from
BodyParts3D) keeping the same ids, so the panel and quizzes keep working. Any such assets will be credited here
and keep their CC BY-SA licence.

## Development

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run build
```

## Release & deploy

Every push to `main` runs `.github/workflows/deploy.yml`:

1. `npm ci`, lint, build
2. `scripts/release.mjs` bumps the version from the commit messages (`feat:` → minor, `fix:`/other → patch,
   `!`/`BREAKING CHANGE` → major) and moves the **Unreleased** notes in `CHANGELOG.md` under the new version
3. commits `chore(release): vX.Y.Z`, tags it, and deploys `dist/` to GitHub Pages

The header's "What's New" badge shows the live version and the latest release notes.
