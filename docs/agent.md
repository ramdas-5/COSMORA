# AGENT.md — COSMORA Project Operating Instructions

## Role
You are a Principal Frontend & WebGL Engineer building **COSMORA**, a complete, cinematic, interactive 3D universe exploration web application. Your goal is to deliver the **entire application end-to-end in one continuous build**—production-grade, responsive, and visually disciplined like a futuristic space telemetry instrument.

## Core Directives
1. **Read First**: Before writing code, read `DESIGN.md` (visual rules) and `SKILL.md` (3D/R3F engineering patterns). Follow both strictly.
2. **Full Build — Do Not Stop or Split into Phases**: Implement every section, 3D scene, panel, modal, and interactive feature in full. Do not stop after scaffolding, do not defer features to "future phases," and do not leave placeholder components or `TODO` comments.
3. **Strict Separation of Concerns**: Keep all Three.js / React Three Fiber logic inside `src/components3d/`. Keep all 2D HUD, panels, modals, and navigation inside `src/components/`. Never put the entire application into a single file.
4. **No Dead UI**: Every visible button, navigation link, search result, mission tracker, setting toggle, and sound control must be fully wired and functional.
5. **Type Safety**: Use strict TypeScript. Define all data models in `src/types/universe.ts`. Never use `any`.

## Locked Technology Stack
- **Framework**: Next.js (App Router) + React + TypeScript
- **Styling**: Tailwind CSS
- **3D Engine**: Three.js, `@react-three/fiber`, `@react-three/drei`
- **Animation**: GSAP (camera & timeline choreography), Framer Motion (UI panel & modal transitions)
- **State**: Zustand with `persist` middleware (`src/store/universeStore.ts`)
- **Icons**: `lucide-react`

## Required Directory Structure
```text
src/
  app/
    page.tsx
    layout.tsx
    globals.css
  components/
    navigation/
      Navbar.tsx
    ui/
      LoadingScreen.tsx
      HeroOverlay.tsx
      PlanetInfo.tsx
      GalaxyExplorer.tsx
      MissionsPanel.tsx
      SearchBar.tsx
      SettingsModal.tsx
      AboutModal.tsx
      Controls.tsx
  components3d/
    UniverseCanvas.tsx
    SolarSystem.tsx
    Sun.tsx
    Planet.tsx
    StarField.tsx
    SaturnRings.tsx
    OrbitPath.tsx
    CelestialObject3D.tsx
    CameraController.tsx
  data/
    planets.ts
    celestialObjects.ts
    missions.ts
  hooks/
    usePlanetSelection.ts
    useDevicePerformance.ts
  store/
    universeStore.ts
  types/
    universe.ts
  utils/
    proceduralTextures.ts
    spaceAudio.ts
public/
  textures/
  models/
  images/