# SKILL.md — COSMORA 3D WebGL & React Three Fiber Playbook

## 1. Next.js + R3F Setup (No SSR Errors)
- Mark all 3D components and browser-API hooks with `'use client'`.
- Dynamically import `UniverseCanvas.tsx` in `src/app/page.tsx` using `next/dynamic` with `{ ssr: false }`.
- Wrap the 3D scene in `<Suspense fallback={null}>` and drive `LoadingScreen.tsx` smoothly so both procedural and external textures transition cleanly into the experience.

## 2. Performance Rules (Mandatory)
- **Never call React `setState` inside `useFrame`**. Mutate `mesh.current.rotation`, `group.current.position`, or refs directly.
- **Adaptive DPR**: Set `<Canvas dpr={[1, 2]}>` on desktop and `<Canvas dpr={[1, 1.5]}>` on mobile via `useDevicePerformance.ts` (and respect the user's Settings quality preference).
- **Instanced Stars**: Render background stars using a single `Points` / `BufferGeometry` (4,000–6,000 stars on desktop, 1,500 on mobile) with subtle vertex colors. Never render individual star meshes.
- **Lighting Budget**: Use one central `pointLight` inside the Sun (decay `0` for outer planet visibility) + subtle `ambientLight` (`intensity={0.18}`). Avoid expensive full-scene shadow maps.
- **Post-Processing**: Use lightweight additive Fresnel shaders and sprite halos rather than heavy multi-pass bloom stacks.

## 3. Textures & Zero-Broken-Assets Strategy
- Support high-res textures in `public/textures/`, AND build a rich HTML5 Canvas procedural texture generator (`src/utils/proceduralTextures.ts`) so every planet (Mercury craters, Venus swirling clouds, Earth continents/oceans/clouds, Mars rust/polar caps, Jupiter storm bands + Great Red Spot, Saturn bands + concentric ring alpha map, Uranus pale cyan, Neptune deep azure bands, Moon craters, Sun turbulent plasma) renders realistically immediately with zero 404 texture errors.

## 4. Solar System Scale & Orbital Mechanics
- Use visual-educational scaling so the Sun and all 8 planets are clearly discoverable in one viewport, with staggered starting orbital angles.
- Apply realistic axial tilts (Earth `23.4°`, Saturn `26.7°`, Uranus `97.8°`).
- **Earth**: Base sphere + rotating transparent cloud sphere (`1.015x`) + subtle Fresnel atmosphere rim shader + orbiting 3D Moon (selectable to complete the Moon mission).
- **Saturn**: `RingGeometry` with radial UV mapping so concentric ring bands render properly, double-sided and transparent.
- **Orbit Lines**: Thin hairline rings (`opacity: 0.12`, `#94A3B8`) that brighten (`#38BDF8`, `opacity: 0.45`) on hover/selection and can be toggled in Settings.

## 5. Cinematic Camera & Selection (`CameraController.tsx`)
- Store `activeSection` (`'landing' | 'solar-system' | 'explore-planet' | 'galaxy-explorer'`), `selectedPlanetId`, `selectedCelestialId`, `isPaused`, `orbitSpeed`, `showOrbits`, and `cameraResetTrigger` in Zustand (`universeStore.ts`).
- Maintain a mutable ref map (`planetRefs`) mapping `id -> THREE.Group` so `CameraController` reads live world positions without triggering React re-renders.
- Use `gsap.to()` to animate `camera.position` and `controls.target` smoothly (`1.4s`–`1.8s`, `power3.inOut`) when selecting a planet, entering Close-Up Explore mode, or resetting to overview.
- While locked onto an orbiting planet, apply the planet's per-frame world-position delta to both `camera.position` and `controls.target` so users can freely rotate/zoom around the moving planet.

## 6. Galaxy Explorer 3D Visualizations (`CelestialObject3D.tsx`)
When the user enters the Galaxy Explorer section, render interactive 3D procedural WebGL models inside the main canvas (switching cleanly from the Solar System scene) for each celestial object:
- **Milky Way & Andromeda**: Multi-arm logarithmic spiral `Points` particle galaxies with core-to-arm color falloff and slow rotation.
- **Nebula**: Layered additive particle clouds in subtle deep-space cyan/indigo/violet dust hues with gentle drift.
- **Black Hole**: Pitch-black event horizon sphere surrounded by a tilted, glowing additive accretion disk (`RingGeometry`/particles) and subtle gravitational photon ring.
- **Asteroid**: Procedurally vertex-displaced rocky `IcosahedronGeometry` with cratered surface shading.
- **Comet**: Icy displaced nucleus + directional glowing particle coma and ion tail.
- **Moons**: High-detail cratered lunar sphere with orbital lighting.

## 7. Procedural Space Audio (`src/utils/spaceAudio.ts`)
- Implement a lightweight Web Audio API synthesizer (soft low-pass filtered deep-space ambient drone + subtle quiet telemetry click on UI selection) that initializes cleanly on user interaction when the Sound toggle is enabled. Zero external audio file dependencies.

## 8. Mission Tracking & Persistence
- Use Zustand's `persist` middleware (`localStorage` key: `cosmora-progress`) to track visited planets, explored modes, and inspected celestial objects.
- Automatically evaluate and unlock missions when criteria are met (e.g., visiting Earth's Moon, inspecting Saturn, inspecting Jupiter, viewing Black Holes, visiting all 8 planets) and display a quiet, minimal telemetry toast notification when a mission completes.