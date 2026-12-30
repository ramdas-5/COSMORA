# COSMORA

An interactive, real-time 3D atlas of the Solar System and deep space, built with Next.js, React Three Fiber, and WebGL. Explore the Sun and eight planets, fly into close-up planet views, survey galaxies, nebulae, a black hole, an asteroid, a comet, and the Moon, and complete eleven auto-tracked missions.

## Features

- **Solar System** — real-time orbiting planets with GLB models, procedural fallback textures, Saturn's rings, Earth's clouds/atmosphere/Moon, and toggleable orbit lines.
- **Close-up exploration** — smooth GSAP camera choreography that tracks moving planets while you orbit and zoom freely.
- **Galaxy Explorer** — procedurally generated particle visualizations for the Milky Way, Andromeda, Orion Nebula, Sagittarius A*, Ceres, Halley's Comet, and Luna.
- **Missions & progress** — eleven achievements with progress bars, toast notifications, and localStorage persistence.
- **Instrument HUD** — glass panels, global search (`Ctrl/Cmd + K`), settings (orbit speed, orbit lines, render quality), procedural Web Audio ambience, fullscreen support, and responsive mobile layout.
- **Zero external runtime assets** — all textures, audio, and deep-space models are generated locally or served from `public/models`.

## Tech Stack

- Next.js 14 (App Router) · React 18 · TypeScript (strict)
- Three.js · `@react-three/fiber` · `@react-three/drei`
- Tailwind CSS
- Zustand (with `persist`)
- GSAP · Framer Motion
- lucide-react

## Getting Started

Requires Node.js 18.17+ (Node 20 LTS recommended).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm run start   # serve the production build
```

## Deploy

The project is a standard Next.js app with zero required environment variables and deploys cleanly on both Vercel and Render.

### Vercel

**Option A — Dashboard**

1. Push this repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Framework preset **Next.js** is detected automatically. Keep the default build command (`npm run build`) and output settings.
4. Click **Deploy**.

**Option B — CLI**

```bash
npm i -g vercel
vercel
vercel --prod
```

### Render

The repository includes a [`render.yaml`](./render.yaml) Blueprint.

**Option A — Blueprint**

1. In the Render dashboard, choose **New → Blueprint**.
2. Connect the repository; Render reads `render.yaml` and provisions the `cosmora` web service.
3. Apply the plan. Render runs `npm ci && npm run build` and starts the app with `npm run start`.

**Option B — Manual Web Service**

- Runtime: **Node**
- Build command: `npm ci && npm run build`
- Start command: `npm run start`
- Environment variable: `NODE_VERSION=20.18.0`

`next start` respects the `PORT` environment variable and binds to all interfaces, so no extra host configuration is needed on Render.

### Notes

- There are **no environment variables or secrets** required.
- The raw, multi-hundred-MB source models under `src/components3d/3d models/` are intentionally ignored by git and excluded from the repository. Only the optimized models in `public/models/` (about 7.7 MB total) are tracked and deployed.
- A GitHub Actions workflow (`.github/workflows/ci.yml`) runs `npm ci && npm run build` on every push and pull request to `main`.

## Project Structure

```text
src/
  app/               # App Router entry, global styles, icon, metadata
  components/        # 2D HUD: navbar, panels, modals, search, controls
  components3d/      # React Three Fiber scene, planet models, camera, starfield
  data/              # Planets, moons, celestial objects, missions
  hooks/             # Planet selection and device performance hooks
  store/             # Zustand universe store
  types/             # Shared TypeScript types
  utils/             # Model loader, procedural textures, space audio
public/
  models/            # Optimized GLB models served at runtime
docs/                # Design, architecture, and visual specifications
```
