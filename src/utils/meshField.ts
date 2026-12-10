export interface MeshCursor {
  /** Normalized X coordinate in [0, 1] */
  u: number;
  /** Normalized Y coordinate in [0, 1] */
  v: number;
  active: boolean;
  strength: number;
}

export interface MeshFieldConfig {
  bufferWidth: number;
  bufferHeight: number;
  flowSpeed: number;
  cursorWarpRadius: number;
  cursorWarpStrength: number;
}

export const DEFAULT_MESH_CONFIG: MeshFieldConfig = {
  bufferWidth: 96,
  bufferHeight: 60,
  flowSpeed: 0.42,
  cursorWarpRadius: 0.34,
  cursorWarpStrength: 0.14,
};

// Curated BriefReady executive editorial light palette (keeps dark ink #0F2138 >= 9:1 contrast)
const BASE_PAPER: readonly [number, number, number] = [249, 248, 246]; // #F9F8F6
const SILK_TERRACOTTA: readonly [number, number, number] = [234, 152, 114]; // Warm editorial apricot-terracotta
const SILK_TEAL: readonly [number, number, number] = [132, 198, 189]; // Serene studio sage-teal
const SILK_CHAMPAGNE: readonly [number, number, number] = [246, 218, 170]; // Soft sunlit champagne
const SILK_SLATE: readonly [number, number, number] = [194, 211, 229]; // Cool architectural mist

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Smoothly interpolates the normalized cursor state so fluid silk light folds
 * bend gently like optical glass without snapping.
 */
export function stepMeshCursor(
  smooth: MeshCursor,
  target: { u: number; v: number; active: boolean },
  dtScale: number = 1
): void {
  const clampedDt = Math.min(2.2, Math.max(0.25, dtScale));
  const posEase = 1 - Math.pow(0.86, clampedDt);
  const strengthEase = 1 - Math.pow(0.88, clampedDt);

  if (target.active) {
    if (!smooth.active && smooth.strength < 0.02) {
      smooth.u = clamp01(target.u);
      smooth.v = clamp01(target.v);
    } else {
      smooth.u += (clamp01(target.u) - smooth.u) * posEase;
      smooth.v += (clamp01(target.v) - smooth.v) * posEase;
    }
    smooth.active = true;
    smooth.strength += (1 - smooth.strength) * strengthEase;
  } else {
    smooth.strength *= Math.pow(0.9, clampedDt);
    if (smooth.strength < 0.008) {
      smooth.strength = 0;
      smooth.active = false;
    }
  }
}

/**
 * Evaluates a single normalized point `(u, v)` in the Stripe-inspired flowing
 * fluid silk mesh gradient. Uses domain-warped multi-harmonic waves plus a
 * gentle optical cursor lens so the hero feels luminous, atmospheric, and calm.
 */
export function evaluateMeshColor(
  u: number,
  v: number,
  timeSec: number,
  cursor: MeshCursor,
  config: MeshFieldConfig = DEFAULT_MESH_CONFIG
): [number, number, number] {
  const t = timeSec * config.flowSpeed;

  // 1. Subtle cursor optical swirl / refraction warp
  let wu = u;
  let wv = v;
  let cursorGlow = 0;

  if (cursor.strength > 0.005) {
    const du = u - cursor.u;
    const dv = (v - cursor.v) * 0.72; // aspect balance for landscape hero
    const distSq = du * du + dv * dv;
    const r = config.cursorWarpRadius;
    const rSq = r * r;

    if (distSq < rSq) {
      const falloff = Math.exp(-distSq / (rSq * 0.36)) * cursor.strength;
      cursorGlow = falloff;
      const push = falloff * config.cursorWarpStrength;
      // Gentle tangential silk curl + radial lift
      wu += (du * 0.65 - dv * 0.55) * push;
      wv += (dv * 0.65 + du * 0.55) * push;
    }
  }

  // 2. Domain-warped flowing silk fold coordinates (2-octave curl wave)
  const warp1X = Math.sin(wv * 3.1 + t * 0.85) * 0.22 + Math.cos(wu * 2.4 - t * 0.6) * 0.14;
  const warp1Y = Math.cos(wu * 2.9 - t * 0.72) * 0.2 + Math.sin(wv * 3.4 + t * 0.55) * 0.12;

  const fx = wu + warp1X;
  const fy = wv + warp1Y;

  // 3. Organic billowing light bands
  const foldTerracotta =
    0.5 + 0.5 * Math.sin(fx * 3.6 - fy * 2.3 + t * 0.92 + Math.cos(fy * 2.8 + t * 0.5) * 0.7);
  const foldTeal =
    0.5 + 0.5 * Math.cos(fx * 3.0 + fy * 3.4 - t * 0.78 + Math.sin(fx * 2.5 - t * 0.45) * 0.75);
  const foldChampagne =
    0.5 + 0.5 * Math.sin((fx + fy) * 4.2 + t * 0.64);
  const foldSlate =
    0.5 + 0.5 * Math.cos((fx - fy) * 2.8 - t * 0.52);

  // Sculptural silk specular ridge highlights (creates subtle billowing folds like studio satin)
  const ridgeA = Math.pow(smoothstep(0.32, 0.96, foldTerracotta), 1.65);
  const ridgeB = Math.pow(smoothstep(0.3, 0.95, foldTeal), 1.55);
  const ridgeC = Math.pow(smoothstep(0.45, 0.98, foldChampagne), 1.8);
  const ridgeD = Math.pow(smoothstep(0.35, 0.94, foldSlate), 1.6);

  // Compositional spatial weighting:
  // - Warm terracotta + champagne drape gracefully from top-left and sweeping diagonal
  // - Cool serene teal + slate anchor the right side behind the interactive preview stage
  // - Bottom edge smoothly dissolves back into pure warm paper (#F9F8F6) before #honesty-proof
  const verticalFade = 1 - smoothstep(0.76, 1.0, v);
  const topPresence = 0.68 + 0.32 * (1 - smoothstep(0.0, 0.72, v));

  const wTerracotta =
    (ridgeA * (0.34 + 0.24 * (1 - u)) + cursorGlow * 0.26) * verticalFade * topPresence;
  const wTeal =
    (ridgeB * (0.28 + 0.32 * u) + cursorGlow * 0.1) * verticalFade * topPresence;
  const wChampagne =
    (ridgeC * 0.32 + cursorGlow * 0.14) * verticalFade * topPresence;
  const wSlate = ridgeD * (0.2 + 0.18 * u) * verticalFade * (1 - smoothstep(0.55, 0.98, v));

  // Weighted soft-light blend anchored solidly to warm paper so text contrast stays razor-sharp
  let r = BASE_PAPER[0];
  let g = BASE_PAPER[1];
  let b = BASE_PAPER[2];

  const mixIn = (col: readonly [number, number, number], weight: number) => {
    const w = clamp01(weight);
    r += (col[0] - r) * w;
    g += (col[1] - g) * w;
    b += (col[2] - b) * w;
  };

  mixIn(SILK_SLATE, wSlate * 0.68);
  mixIn(SILK_CHAMPAGNE, wChampagne * 0.78);
  mixIn(SILK_TEAL, wTeal * 0.66);
  mixIn(SILK_TERRACOTTA, wTerracotta * 0.58);

  // Subtle pearlescent silk sheen along wave crests
  const sheen = Math.pow(clamp01(foldTerracotta * foldChampagne), 2.4) * 0.16 * verticalFade;
  r += (255 - r) * sheen;
  g += (255 - g) * sheen;
  b += (255 - b) * sheen;

  return [
    Math.round(Math.min(255, Math.max(0, r))),
    Math.round(Math.min(255, Math.max(0, g))),
    Math.round(Math.min(255, Math.max(0, b))),
  ];
}

/**
 * Renders the full fluid silk mesh field into an RGBA pixel buffer.
 */
export function renderMeshBuffer(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  timeSec: number,
  cursor: MeshCursor,
  config: MeshFieldConfig = DEFAULT_MESH_CONFIG
): void {
  if (width <= 0 || height <= 0) return;
  const invW = width > 1 ? 1 / (width - 1) : 0;
  const invH = height > 1 ? 1 / (height - 1) : 0;

  let offset = 0;
  for (let y = 0; y < height; y++) {
    const v = y * invH;
    for (let x = 0; x < width; x++) {
      const u = x * invW;
      const [r, g, b] = evaluateMeshColor(u, v, timeSec, cursor, config);
      rgba[offset++] = r;
      rgba[offset++] = g;
      rgba[offset++] = b;
      rgba[offset++] = 255;
    }
  }
}
