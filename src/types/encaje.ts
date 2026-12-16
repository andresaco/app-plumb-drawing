export interface NormalizedPoint {
  x: number; // 0..1 relative to image width
  y: number; // 0..1 relative to image height
}

export type GridStrokeWeight = 'thin' | 'medium' | 'thick';

export interface GridConfig {
  quadrants: boolean;
  thirds: boolean;
  diagonals: boolean;
  color: string;
  opacity: number; // 0.15..1
  strokeWeight: GridStrokeWeight;
}

export interface InclinationLine {
  id: string;
  label: string;
  start: NormalizedPoint;
  end: NormalizedPoint;
  color: string;
  extended: boolean;
  showGuides: boolean;
  visible: boolean;
}

export interface ImageAdjustments {
  grayscale: boolean;
  flipX: boolean;
  dim: number; // 0..0.65 dark veil over image to boost line visibility
}

export interface ReferenceItem {
  id: string;
  title: string;
  category: string;
  aspectLabel: string;
  studyFocus: string;
  src: string;
  originalSrc?: string;
  isUserUpload?: boolean;
  suggestedLine?: {
    start: NormalizedPoint;
    end: NormalizedPoint;
    label: string;
  };
}

export interface CropRect {
  x: number; // 0..1
  y: number; // 0..1
  width: number; // 0..1
  height: number; // 0..1
}

export type CanvasToolMode = 'inclination' | 'zoom' | 'crop';
export type AppSection = 'studio' | 'about';

export interface VividColorOption {
  id: string;
  name: string;
  hex: string;
}

export const VIVID_LINE_COLORS: VividColorOption[] = [
  { id: 'lime', name: 'Lima eléctrico', hex: '#CCFF00' },
  { id: 'magenta', name: 'Magenta neón', hex: '#FF007A' },
  { id: 'cyan', name: 'Cian eléctrico', hex: '#00F5FF' },
  { id: 'orange', name: 'Naranja flúor', hex: '#FF5500' },
];

export const GRID_COLOR_OPTIONS: VividColorOption[] = [
  { id: 'white', name: 'Blanco', hex: '#FFFFFF' },
  { id: 'cyan', name: 'Cian técnico', hex: '#38BDF8' },
  { id: 'amber', name: 'Ámbar', hex: '#FACC15' },
  { id: 'black', name: 'Negro', hex: '#111113' },
];

export const MAX_INCLINATION_LINES = 3;

export function strokeWeightToPx(weight: GridStrokeWeight): number {
  switch (weight) {
    case 'thin':
      return 1;
    case 'medium':
      return 1.75;
    case 'thick':
      return 2.75;
  }
}

export interface LineMetrics {
  /** Signed angle in degrees relative to horizontal (-90..+90), positive slopes upward-right */
  angleFromHorizontal: number;
  /** Absolute acute angle from horizontal (0..90) */
  absHorizontalDeg: number;
  /** Absolute acute angle from vertical plumb line (0..90) */
  absVerticalDeg: number;
  /** True aspect-corrected pixel length */
  pixelLength: number;
}

export function calculateSegmentLength(
  start: NormalizedPoint,
  end: NormalizedPoint,
  imgWidth: number,
  imgHeight: number
): number {
  const dx = (end.x - start.x) * imgWidth;
  const dy = (end.y - start.y) * imgHeight;
  return Math.hypot(dx, dy);
}

const ARTIST_PROPORTIONS: { value: number; label: string }[] = [
  { value: 0.25, label: '1/4' },
  { value: 1 / 3, label: '1/3' },
  { value: 0.4, label: '2/5' },
  { value: 0.5, label: '1/2' },
  { value: 0.6, label: '3/5' },
  { value: 2 / 3, label: '2/3' },
  { value: 0.75, label: '3/4' },
  { value: 0.8, label: '4/5' },
  { value: 1, label: '1:1' },
  { value: 1.25, label: '5/4' },
  { value: 4 / 3, label: '4/3' },
  { value: 1.5, label: '3/2' },
  { value: 1.618, label: 'φ' },
  { value: 2, label: '2:1' },
  { value: 2.5, label: '5/2' },
  { value: 3, label: '3:1' },
  { value: 4, label: '4:1' },
];

export function formatProportionFraction(ratio: number): string | null {
  if (!Number.isFinite(ratio) || ratio <= 0) return null;
  let best: { label: string; diff: number } | null = null;
  for (const item of ARTIST_PROPORTIONS) {
    const relDiff = Math.abs(ratio - item.value) / item.value;
    if (relDiff <= 0.045 && (!best || relDiff < best.diff)) {
      best = { label: item.label, diff: relDiff };
    }
  }
  return best ? `≈ ${best.label}` : null;
}

export function calculateLineMetrics(
  start: NormalizedPoint,
  end: NormalizedPoint,
  imgWidth: number,
  imgHeight: number
): LineMetrics {
  const dx = (end.x - start.x) * imgWidth;
  const dy = (end.y - start.y) * imgHeight;
  const pixelLength = Math.hypot(dx, dy);

  if (pixelLength < 0.0001) {
    return {
      angleFromHorizontal: 0,
      absHorizontalDeg: 0,
      absVerticalDeg: 90,
      pixelLength: 0,
    };
  }

  // Screen Y grows downward; invert dy so upward slope reads positive
  let deg = (Math.atan2(-dy, dx) * 180) / Math.PI;
  if (deg > 90) deg -= 180;
  if (deg < -90) deg += 180;

  const absHorizontalDeg = Math.abs(deg);
  const absVerticalDeg = Math.abs(90 - absHorizontalDeg);

  return {
    angleFromHorizontal: deg,
    absHorizontalDeg,
    absVerticalDeg,
    pixelLength,
  };
}

/**
 * Clips the infinite line passing through p1 and p2 to the normalized [0, 1] x [0, 1] box.
 * Returns the two boundary intersection points so extended inclination rays end cleanly at image edges.
 */
export function clipLineToUnitBox(
  p1: NormalizedPoint,
  p2: NormalizedPoint
): [NormalizedPoint, NormalizedPoint] | null {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;

  if (Math.hypot(dx, dy) < 1e-6) {
    return null;
  }

  const candidates: { t: number; x: number; y: number }[] = [];
  const eps = 1e-6;

  // x = 0 and x = 1
  if (Math.abs(dx) > eps) {
    for (const bx of [0, 1]) {
      const t = (bx - p1.x) / dx;
      const y = p1.y + t * dy;
      if (y >= -eps && y <= 1 + eps) {
        candidates.push({ t, x: bx, y: Math.min(1, Math.max(0, y)) });
      }
    }
  }

  // y = 0 and y = 1
  if (Math.abs(dy) > eps) {
    for (const by of [0, 1]) {
      const t = (by - p1.y) / dy;
      const x = p1.x + t * dx;
      if (x >= -eps && x <= 1 + eps) {
        candidates.push({ t, x: Math.min(1, Math.max(0, x)), y: by });
      }
    }
  }

  if (candidates.length < 2) {
    return [p1, p2];
  }

  candidates.sort((a, b) => a.t - b.t);
  const first = candidates[0];
  const last = candidates[candidates.length - 1];

  return [
    { x: first.x, y: first.y },
    { x: last.x, y: last.y },
  ];
}
