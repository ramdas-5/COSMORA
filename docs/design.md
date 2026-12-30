---

## 2. `DESIGN.md`

```markdown
# DESIGN.md — COSMORA Visual & UI Specification

## Aesthetic Direction
**Theme**: Minimalist Futuristic Space Telemetry  
**Reference Feel**: NASA flight instrumentation meets cinema-grade sci-fi HUD.  
**Core Rule**: The 3D universe is 90% of the visual experience. Every UI surface is a quiet, precise glass instrument layered gently over deep space.

## Color System (Strict Consistency)
Use **only** these tokens across the entire application. Do not introduce random accent colors.

| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--bg-space` | `#03050A` | Base canvas background, loading screen |
| `--bg-surface` | `#080D1A` | Solid fallback panels, modals |
| `--glass-bg` | `rgba(8, 13, 26, 0.70)` | Floating navbar, planet drawer, galaxy/missions panels |
| `--glass-border` | `rgba(255, 255, 255, 0.10)` | Default 1px hairlines on all UI surfaces |
| `--border-active` | `rgba(56, 189, 248, 0.45)` | Active/selected states, focused inputs |
| `--accent-primary` | `#38BDF8` (Cyan) | Active indicators, selection rings, CTA borders, progress bars |
| `--accent-secondary` | `#818CF8` (Muted Indigo) | Subtle secondary telemetry tags & completed mission badges only |
| `--text-primary` | `#F8FAFC` | Headings, planet/object names, primary labels |
| `--text-secondary` | `#94A3B8` | Descriptions, metadata labels |
| `--text-muted` | `#475569` | Subtle hints, dividers, disabled states |

## Strict Anti-Patterns (DO NOT USE)
- **NO unnecessary gradients**: Do NOT use rainbow gradients, purple-to-pink hero text gradients, multi-color button gradients, or gradient card backgrounds.
- **Allowed lighting only**: Subtle radial falloff is allowed strictly inside the 3D WebGL scene (e.g., Sun corona, planetary Fresnel atmosphere, nebula/accretion glow) or a barely perceptible edge vignette (`rgba(3,5,10,0.4)`) for text legibility.
- **NO traditional dashboard layouts**: No heavy sidebars, no chunky stat boxes, no loud gamified banners.
- **NO cartoon aesthetics**: All planets and deep-space objects must look scientific and realistic.
- **NO heavy drop shadows**: Rely on `1px solid` hairline borders and `backdrop-filter: blur(16px)` for visual separation.

## Typography
- **Display & UI**: `Space Grotesk` (or `Inter`) — clean, geometric, minimal.
  - Hero Title: `uppercase`, wide tracking (`0.2em`), light-to-medium weight (`300`–`500`).
  - Section/Planet Titles: `uppercase`, tracking `0.12em`.
- **Telemetry / Data Values**: `JetBrains Mono` (monospace) for all numerical data, coordinates, mission progress percentages, and loading readouts.

## UI Components & Layout Rules
- **Floating Navbar**: Top floating bar (`h-14`), subtle `--glass-bg` with `1px solid var(--glass-border)`. Left: `COSMORA` wordmark. Center: minimal uppercase text links (`Home`, `Solar System`, `Explore`, `Missions`, `About`). Right: compact icon buttons (`Search`, `Sound`, `Settings`, `Fullscreen`).
- **Buttons**:
  - Primary: Translucent dark fill with `1px solid var(--accent-primary)` and crisp `--text-primary` uppercase text. Hover: subtle `rgba(56, 189, 248, 0.14)` fill.
  - Secondary: `1px solid var(--glass-border)`, transparent fill, hover border shifts to `rgba(255,255,255,0.3)`.
- **Planet Info Panel & Galaxy Explorer Panel**:
  - Desktop: Slim floating right-side glass panel (`w-[360px]`–`w-[380px]`, `rounded-xl`, `1px solid var(--glass-border)`), keeping the 3D viewport unobstructed.
  - Mobile: Collapsible bottom sheet (`max-h-[60vh]`) so the 3D object stays visible above it.
  - Data layout: Clean hairline dividers (`divide-y divide-white/10`), muted labels on the left, monospace values on the right.
- **Space Missions & Achievement Badges**:
  - Minimal floating drawer or modal using `--glass-bg` and hairline rows.
  - Progress bars: `2px` height in `--accent-primary` (`#38BDF8`) over `rgba(255,255,255,0.08)` track.
  - Achievement badges: Clean monochrome/cyan outline icons (`lucide-react`) inside `1px solid` bordered pills—no flashy gold/neon game badges.
- **Settings & About Modals**:
  - Compact centered glass panels (`max-w-md`), clean toggle switches in `--accent-primary`, and minimal sliders.

## Motion Language
- **UI Transitions (Framer Motion)**: Fast, quiet, architectural (`duration: 0.35`, easing `[0.22, 1, 0.36, 1]`). Fade + subtle `12px` translate. No bouncy springs.
- **Camera Transitions (GSAP)**: Smooth cinematic `power3.inOut` easing over `1.4s`–`1.8s`.