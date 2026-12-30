import * as THREE from 'three';
import type { PlanetId } from '@/types/universe';

export type TextureKey =
  | PlanetId
  | 'sun'
  | 'moon'
  | 'clouds'
  | 'ring'
  | 'star'
  | 'glow';

const cache = new Map<TextureKey, THREE.Texture>();

/* -------------------------------------------------------------------------- */
/*  Deterministic noise helpers                                               */
/* -------------------------------------------------------------------------- */

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(xi: number, yi: number, seed: number): number {
  let h = Math.imul(xi, 374761393) + Math.imul(yi, 668265263) + Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Value noise, periodic in x (for seamless sphere wraps) and clamped in y. */
function valueNoise(
  x: number,
  y: number,
  periodX: number,
  periodY: number,
  seed: number,
): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const x0 = ((xi % periodX) + periodX) % periodX;
  const x1 = (x0 + 1) % periodX;
  const y0 = Math.min(periodY, Math.max(0, yi));
  const y1 = Math.min(periodY, Math.max(0, yi + 1));
  const v00 = hash2(x0, y0, seed);
  const v10 = hash2(x1, y0, seed);
  const v01 = hash2(x0, y1, seed);
  const v11 = hash2(x1, y1, seed);
  const sx = smooth(xf);
  const sy = smooth(yf);
  const a = v00 + (v10 - v00) * sx;
  const b = v01 + (v11 - v01) * sx;
  return a + (b - a) * sy;
}

/** Fractal brownian motion over periodic value noise. Returns values in [0,1]. */
function fbm(
  u: number,
  v: number,
  freqU: number,
  freqV: number,
  seed: number,
  octaves = 4,
  gain = 0.5,
): number {
  let amp = 1;
  let sum = 0;
  let norm = 0;
  let fU = freqU;
  let fV = freqV;
  for (let o = 0; o < octaves; o += 1) {
    sum += valueNoise(u * fU, v * fV, fU, fV, seed + o * 101) * amp;
    norm += amp;
    amp *= gain;
    fU *= 2;
    fV *= 2;
  }
  return sum / norm;
}

/* -------------------------------------------------------------------------- */
/*  Color helpers                                                             */
/* -------------------------------------------------------------------------- */

type RGB = [number, number, number];

function hex(value: string): RGB {
  const clean = value.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mix(a: RGB, b: RGB, t: number): RGB {
  const k = clamp01(t);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

/** Multi-stop ramp. stops must be sorted from 0 to 1. */
function ramp(stops: Array<{ t: number; c: RGB }>, t: number): RGB {
  const k = clamp01(t);
  for (let i = 0; i < stops.length - 1; i += 1) {
    const a = stops[i];
    const b = stops[i + 1];
    if (k >= a.t && k <= b.t) {
      const local = (k - a.t) / Math.max(0.0001, b.t - a.t);
      return mix(a.c, b.c, local);
    }
  }
  return stops[stops.length - 1].c;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/* -------------------------------------------------------------------------- */
/*  Canvas helpers                                                            */
/* -------------------------------------------------------------------------- */

type PixelShader = (u: number, v: number) => RGB;

function renderSurface(width: number, height: number, shader: PixelShader): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const image = ctx.createImageData(width, height);
  const data = image.data;
  let i = 0;
  for (let y = 0; y < height; y += 1) {
    const v = (y + 0.5) / height;
    for (let x = 0; x < width; x += 1) {
      const u = (x + 0.5) / width;
      const c = shader(u, v);
      data[i] = c[0];
      data[i + 1] = c[1];
      data[i + 2] = c[2];
      data[i + 3] = 255;
      i += 4;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/** Draw shaded impact craters onto an existing surface canvas. */
function drawCraters(
  canvas: HTMLCanvasElement,
  count: number,
  seed: number,
  rimColor: string,
  options: { minR?: number; maxR?: number; highlight?: string } = {},
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const rng = mulberry32(seed);
  const minR = options.minR ?? 2;
  const maxR = options.maxR ?? 14;
  for (let c = 0; c < count; c += 1) {
    const cx = rng() * canvas.width;
    const cy = (0.06 + rng() * 0.88) * canvas.height;
    const r = minR + Math.pow(rng(), 2.4) * (maxR - minR);
    const squash = 0.55 + rng() * 0.45;
    // Dark floor
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, squash);
    const floor = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
    floor.addColorStop(0, 'rgba(0,0,0,0.34)');
    floor.addColorStop(0.62, 'rgba(0,0,0,0.16)');
    floor.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = floor;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    // Bright rim
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = Math.max(0.6, r * 0.1);
    ctx.globalAlpha = 0.28 + rng() * 0.3;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.94, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    if (options.highlight) {
      ctx.strokeStyle = options.highlight;
      ctx.globalAlpha = 0.2 + rng() * 0.25;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.94, Math.PI * 0.08, Math.PI * 0.92);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function toTexture(canvas: HTMLCanvasElement, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/* -------------------------------------------------------------------------- */
/*  Planet surface generators                                                 */
/* -------------------------------------------------------------------------- */

const W = 1024;
const H = 512;

function mercuryTexture(): THREE.CanvasTexture {
  const dark = hex('#4d4c50');
  const mid = hex('#8d8a86');
  const light = hex('#c3beb4');
  const canvas = renderSurface(W, H, (u, v) => {
    const n = fbm(u, v, 8, 4, 11, 5);
    const m = fbm(u, v, 3, 2, 17, 4);
    const t = clamp01(n * 0.62 + m * 0.5);
    const c = ramp(
      [
        { t: 0.25, c: dark },
        { t: 0.55, c: mid },
        { t: 0.85, c: light },
      ],
      t,
    );
    return c;
  });
  drawCraters(canvas, 300, 101, '#e7e1d6', { maxR: 18, highlight: '#2c2b2e' });
  drawCraters(canvas, 900, 202, '#d8d2c8', { minR: 1, maxR: 4 });
  return toTexture(canvas);
}

function venusTexture(): THREE.CanvasTexture {
  const dark = hex('#8a6a3f');
  const mid = hex('#cfae73');
  const light = hex('#f4e6c2');
  const canvas = renderSurface(W, H, (u, v) => {
    const warp = fbm(u, v, 4, 2, 21, 4);
    const bands = Math.sin((v * 10 + warp * 2.6) * Math.PI) * 0.5 + 0.5;
    const swirl = fbm(u + warp * 0.18, v, 9, 6, 27, 4);
    const t = clamp01(bands * 0.45 + swirl * 0.55);
    return ramp(
      [
        { t: 0.2, c: dark },
        { t: 0.55, c: mid },
        { t: 0.9, c: light },
      ],
      t,
    );
  });
  return toTexture(canvas);
}

function earthTexture(): THREE.CanvasTexture {
  const deepOcean = hex('#08213d');
  const shallowOcean = hex('#155e8a');
  const coast = hex('#2b8aa8');
  const forest = hex('#2f5f33');
  const grass = hex('#5a7c3a');
  const desert = hex('#a08a55');
  const rock = hex('#8a8272');
  const snow = hex('#eef3f5');
  const canvas = renderSurface(W, H, (u, v) => {
    const lat = Math.abs(v - 0.5) * 2; // 0 equator, 1 poles
    const elevNoise = fbm(u, v, 5, 3, 31, 5);
    const detail = fbm(u, v, 14, 8, 32, 4);
    const elev = elevNoise * 0.78 + detail * 0.22 + 0.06 * Math.sin(u * Math.PI * 4);
    const landLevel = 0.535 - lat * 0.02;
    let c: RGB;
    if (elev > landLevel) {
      const landT = clamp01((elev - landLevel) / 0.28);
      const moisture = fbm(u, v, 7, 4, 37, 4);
      const green = moisture > 0.48 ? mix(grass, forest, (moisture - 0.48) / 0.5) : mix(desert, grass, moisture / 0.48);
      c = mix(green, rock, smoothstep(0.55, 1, landT));
      if (lat > 0.72) c = mix(c, snow, smoothstep(0.72, 0.84, lat));
    } else {
      const depth = clamp01((landLevel - elev) / 0.35);
      c = mix(shallowOcean, deepOcean, smoothstep(0.05, 0.75, depth));
      c = mix(coast, c, smoothstep(0, 0.06, depth));
    }
    if (lat > 0.86) c = mix(c, snow, smoothstep(0.86, 0.94, lat));
    return c;
  });
  return toTexture(canvas);
}

function cloudTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return toTexture(canvas);
  const image = ctx.createImageData(W, H);
  const data = image.data;
  let i = 0;
  for (let y = 0; y < H; y += 1) {
    const v = (y + 0.5) / H;
    for (let x = 0; x < W; x += 1) {
      const u = (x + 0.5) / W;
      const warp = fbm(u, v, 4, 2, 41, 3);
      const n = fbm(u + warp * 0.12, v, 6, 4, 47, 5);
      const streak = fbm(u, v, 10, 14, 53, 3);
      const density = n * 0.72 + streak * 0.28;
      const alpha = smoothstep(0.5, 0.72, density);
      data[i] = 248;
      data[i + 1] = 250;
      data[i + 2] = 255;
      data[i + 3] = Math.round(alpha * 235);
      i += 4;
    }
  }
  ctx.putImageData(image, 0, 0);
  const tex = toTexture(canvas);
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function marsTexture(): THREE.CanvasTexture {
  const dark = hex('#4a2118');
  const rust = hex('#a14a2a');
  const light = hex('#d38655');
  const cap = hex('#f0ebe2');
  const canvas = renderSurface(W, H, (u, v) => {
    const lat = Math.abs(v - 0.5) * 2;
    const n = fbm(u, v, 6, 3, 61, 5);
    const m = fbm(u, v, 3, 2, 67, 4);
    const t = clamp01(n * 0.55 + m * 0.55);
    let c = ramp(
      [
        { t: 0.22, c: dark },
        { t: 0.55, c: rust },
        { t: 0.85, c: light },
      ],
      t,
    );
    if (lat > 0.88) c = mix(c, cap, smoothstep(0.88, 0.95, lat));
    if (lat > 0.99) c = mix(c, cap, 0.8);
    // Valles Marineris-like dark scar near equator
    const scarV = Math.exp(-Math.pow((v - 0.53) * 90, 2)) * smoothstep(0.06, 0.14, Math.abs(u - 0.55) < 0.16 ? 0.2 : 0);
    if (scarV > 0 && Math.abs(u - 0.55) < 0.16) c = mix(c, dark, scarV * 0.55);
    const capSouth = smoothstep(0.93, 0.985, 1 - lat * 1.0) * (v > 0.5 ? 1 : 0);
    if (capSouth > 0) c = mix(c, cap, capSouth * 0.85);
    return c;
  });
  drawCraters(canvas, 90, 303, '#f0c9a5', { maxR: 9, highlight: '#38180f' });
  return toTexture(canvas);
}

function jupiterTexture(): THREE.CanvasTexture {
  const stops = [
    { t: 0.05, c: hex('#6b4530') },
    { t: 0.22, c: hex('#9c6c4a') },
    { t: 0.42, c: hex('#d8b48c') },
    { t: 0.56, c: hex('#efe0c6') },
    { t: 0.72, c: hex('#b98458') },
    { t: 0.9, c: hex('#f1e2c8') },
  ];
  const spotC = hex('#b5543a');
  const spotCore = hex('#d98c5f');
  const canvas = renderSurface(W, H, (u, v) => {
    const lat = (v - 0.5) * 2;
    const turb = fbm(u, v, 5, 9, 71, 4);
    const detail = fbm(u, v, 14, 28, 73, 4);
    const band = Math.sin(lat * Math.PI * 9 + turb * 2.8) * 0.5 + 0.5;
    const t = clamp01(0.5 + (band - 0.5) * 0.55 + (turb - 0.5) * 0.5 + (detail - 0.5) * 0.42);
    let c = ramp(stops, t);
    // Polar darkening
    const polar = smoothstep(0.72, 1, Math.abs(lat));
    c = mix(c, hex('#8a7a6a'), polar * 0.45);
    // Great Red Spot
    const du = Math.min(Math.abs(u - 0.38), 1 - Math.abs(u - 0.38)) * 2;
    const dv = (v - 0.615) * 3.4;
    const d = Math.sqrt(du * du * 0.62 + dv * dv * 2.4);
    if (d < 1.05) {
      const swirl = fbm(u * 3, v * 3, 6, 6, 79, 3);
      const edge = smoothstep(1.05, 0.82, d);
      const inner = mix(spotCore, spotC, clamp01(d * 0.9 + swirl * 0.3));
      c = mix(c, inner, edge * 0.92);
    }
    return c;
  });
  return toTexture(canvas);
}

function saturnTexture(): THREE.CanvasTexture {
  const stops = [
    { t: 0.1, c: hex('#8a7048') },
    { t: 0.3, c: hex('#b89a68') },
    { t: 0.5, c: hex('#dcc596') },
    { t: 0.68, c: hex('#c4a878') },
    { t: 0.86, c: hex('#ecdcb8') },
  ];
  const canvas = renderSurface(W, H, (u, v) => {
    const lat = (v - 0.5) * 2;
    const turb = fbm(u, v, 4, 7, 81, 4);
    const detail = fbm(u, v, 12, 22, 83, 3);
    const band = Math.sin(lat * Math.PI * 8 + turb * 1.8) * 0.5 + 0.5;
    const t = clamp01(0.5 + (band - 0.5) * 0.5 + (turb - 0.5) * 0.36 + (detail - 0.5) * 0.32);
    let c = ramp(stops, t);
    const polar = smoothstep(0.7, 1, Math.abs(lat));
    c = mix(c, hex('#9a9a86'), polar * 0.4);
    return c;
  });
  return toTexture(canvas);
}

function uranusTexture(): THREE.CanvasTexture {
  const dark = hex('#5f97a8');
  const mid = hex('#9bd0d8');
  const light = hex('#c8ecef');
  const canvas = renderSurface(W, H, (u, v) => {
    const lat = (v - 0.5) * 2;
    const n = fbm(u, v, 5, 5, 91, 4);
    const band = Math.sin(lat * Math.PI * 4 + n * 1.2) * 0.5 + 0.5;
    const t = clamp01(0.5 + (band - 0.5) * 0.28 + (n - 0.5) * 0.35);
    let c = ramp(
      [
        { t: 0.2, c: dark },
        { t: 0.55, c: mid },
        { t: 0.9, c: light },
      ],
      t,
    );
    const polar = smoothstep(0.78, 1, Math.abs(lat));
    c = mix(c, light, polar * 0.3);
    return c;
  });
  return toTexture(canvas);
}

function neptuneTexture(): THREE.CanvasTexture {
  const stops = [
    { t: 0.08, c: hex('#0f2a66') },
    { t: 0.28, c: hex('#1b4596') },
    { t: 0.48, c: hex('#2d63c4') },
    { t: 0.66, c: hex('#4a86e0') },
    { t: 0.86, c: hex('#1f4aa0') },
  ];
  const canvas = renderSurface(W, H, (u, v) => {
    const lat = (v - 0.5) * 2;
    const turb = fbm(u, v, 5, 6, 101, 4);
    const detail = fbm(u, v, 12, 20, 103, 3);
    const band = Math.sin(lat * Math.PI * 6 + turb * 2.0) * 0.5 + 0.5;
    const t = clamp01(0.5 + (band - 0.5) * 0.42 + (turb - 0.5) * 0.42 + (detail - 0.5) * 0.25);
    let c = ramp(stops, t);
    // Great Dark Spot
    const du = Math.min(Math.abs(u - 0.62), 1 - Math.abs(u - 0.62)) * 2;
    const dv = (v - 0.6) * 3.2;
    const d = Math.sqrt(du * du * 0.7 + dv * dv * 2.6);
    if (d < 1) {
      const edge = smoothstep(1, 0.7, d);
      c = mix(c, hex('#0b1d4a'), edge * 0.8);
    }
    const polar = smoothstep(0.8, 1, Math.abs(lat));
    c = mix(c, hex('#2a4f9a'), polar * 0.35);
    return c;
  });
  return toTexture(canvas);
}

function moonTexture(): THREE.CanvasTexture {
  const maria = hex('#45454b');
  const highland = hex('#a7a49f');
  const bright = hex('#d3d0c8');
  const canvas = renderSurface(W, H, (u, v) => {
    const n = fbm(u, v, 5, 3, 111, 5);
    const m = fbm(u, v, 2, 2, 113, 3);
    let c = ramp(
      [
        { t: 0.25, c: highland },
        { t: 0.75, c: bright },
      ],
      n,
    );
    const mariaMask = smoothstep(0.5, 0.62, m);
    c = mix(c, maria, mariaMask * 0.85);
    return c;
  });
  drawCraters(canvas, 420, 404, '#f2efe8', { maxR: 16, highlight: '#2b2b2f' });
  drawCraters(canvas, 900, 505, '#e2ded6', { minR: 1, maxR: 4 });
  return toTexture(canvas);
}

function sunTexture(): THREE.CanvasTexture {
  const stops = [
    { t: 0.12, c: hex('#7c2d12') },
    { t: 0.32, c: hex('#d94f0b') },
    { t: 0.52, c: hex('#f59e0b') },
    { t: 0.72, c: hex('#fde68a') },
    { t: 0.92, c: hex('#fffbeb') },
  ];
  const canvas = renderSurface(W, H, (u, v) => {
    const warp = fbm(u, v, 4, 3, 121, 4);
    const n = fbm(u + warp * 0.15, v + warp * 0.1, 9, 6, 123, 5);
    const gran = fbm(u, v, 26, 14, 127, 3);
    const t = clamp01(n * 0.7 + gran * 0.4 - 0.05);
    return ramp(stops, t);
  });
  // Bright plasma filaments
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const rng = mulberry32(606);
    for (let i = 0; i < 160; i += 1) {
      const x = rng() * W;
      const y = rng() * H;
      const len = 20 + rng() * 90;
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(255,244,200,0.20)' : 'rgba(255,150,40,0.22)';
      ctx.lineWidth = 1 + rng() * 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + len * 0.5, y + (rng() - 0.5) * 30, x + len, y + (rng() - 0.5) * 18);
      ctx.stroke();
    }
  }
  return toTexture(canvas);
}

/** Radial ring band texture. Used with ring geometry whose U runs inner to outer. */
function ringTexture(): THREE.CanvasTexture {
  const width = 1024;
  const height = 8;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return toTexture(canvas);
  const image = ctx.createImageData(width, height);
  const data = image.data;
  const rng = mulberry32(707);
  // Band noise table for smooth radial detail
  const bandSamples: number[] = [];
  for (let i = 0; i < 256; i += 1) bandSamples.push(rng());
  for (let x = 0; x < width; x += 1) {
    const r = x / (width - 1);
    const n1 = bandSamples[x % 256];
    const n2 = bandSamples[(x * 2) % 256];
    const n3 = bandSamples[(x * 3 + 40) % 256];
    const fine = 0.6 + 0.4 * Math.sin(r * 420) * 0.5 + n2 * 0.3;
    let alpha = 0.78 + (n1 - 0.5) * 0.4;
    // C ring (inner, faint)
    if (r < 0.16) alpha *= 0.18 + r * 1.8;
    // B ring bright
    if (r >= 0.16 && r < 0.56) alpha *= 0.92 + (n3 - 0.5) * 0.2;
    // Cassini Division
    if (r >= 0.56 && r < 0.63) alpha *= 0.06;
    // A ring
    if (r >= 0.63 && r < 0.94) alpha *= 0.74 + (n3 - 0.5) * 0.3;
    // Encke gap
    if (r >= 0.86 && r < 0.875) alpha *= 0.15;
    // Outer fade
    if (r >= 0.94) alpha *= Math.max(0, 1 - (r - 0.94) / 0.06) * 0.6;
    alpha *= clamp01(fine * 0.7 + 0.3 * n2 + 0.2);
    // subtle color banding, pale gold
    const tone = 0.78 + (n2 - 0.5) * 0.22 + (r > 0.63 ? 0.06 : 0);
    const cr = Math.round(226 * tone);
    const cg = Math.round(208 * tone);
    const cb = Math.round(168 * tone);
    for (let y = 0; y < height; y += 1) {
      const idx = (y * width + x) * 4;
      data[idx] = cr;
      data[idx + 1] = cg;
      data[idx + 2] = cb;
      data[idx + 3] = Math.round(clamp01(alpha) * 255);
    }
  }
  ctx.putImageData(image, 0, 0);
  const tex = toTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function starSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return toTexture(canvas, false);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.25)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = toTexture(canvas, false);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function glowSpriteTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return toTexture(canvas, false);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,240,210,0.85)');
  g.addColorStop(0.4, 'rgba(255,190,110,0.35)');
  g.addColorStop(0.7, 'rgba(255,140,50,0.10)');
  g.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = toTexture(canvas, false);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/* -------------------------------------------------------------------------- */
/*  Public cache + async preloader                                            */
/* -------------------------------------------------------------------------- */

const BUILDERS: Record<TextureKey, () => THREE.CanvasTexture> = {
  mercury: mercuryTexture,
  venus: venusTexture,
  earth: earthTexture,
  clouds: cloudTexture,
  mars: marsTexture,
  jupiter: jupiterTexture,
  saturn: saturnTexture,
  uranus: uranusTexture,
  neptune: neptuneTexture,
  moon: moonTexture,
  sun: sunTexture,
  ring: ringTexture,
  star: starSpriteTexture,
  glow: glowSpriteTexture,
};

const PRELOAD_ORDER: TextureKey[] = [
  'star',
  'glow',
  'sun',
  'mercury',
  'venus',
  'earth',
  'clouds',
  'mars',
  'jupiter',
  'saturn',
  'ring',
  'uranus',
  'neptune',
  'moon',
];

export function getTexture(key: TextureKey): THREE.Texture {
  const existing = cache.get(key);
  if (existing) return existing;
  const tex = BUILDERS[key]();
  cache.set(key, tex);
  return tex;
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve();
      return;
    }
    window.requestAnimationFrame(() => resolve());
  });
}

/** Generate every procedural texture, yielding to the browser between each one. */
export async function preloadTextures(onProgress?: (progress: number) => void): Promise<void> {
  if (typeof document === 'undefined') return;
  const total = PRELOAD_ORDER.length;
  for (let i = 0; i < total; i += 1) {
    getTexture(PRELOAD_ORDER[i]);
    onProgress?.((i + 1) / total);
    await nextFrame();
  }
}
