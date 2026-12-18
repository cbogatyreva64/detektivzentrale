import type { JSX } from 'preact';

/**
 * Die Tier-Agentur: eigene, bunte Tierköpfe im Raster 0–100 (viewBox 0 -12 100 118).
 * `shadow` zeichnet nur den Umriss (für das Schatten-Rätsel).
 * Hut, Brille und Fliege sitzen bei allen Tieren an denselben Stellen (Augen bei x 38/62).
 */

export type AnimalId =
  | 'flink' // Agentin Flink, Wüstenfuchs
  | 'brummel' // Agent Brummel, Waschbär
  | 'eule' // Kommissarin Eule, die Chefin
  | 'affe'
  | 'tukan'
  | 'faultier'
  | 'krokodil'
  | 'frosch'
  | 'elefant';

const INK = '#1b1b1b';
const WHITE = '#ffffff';
const PINK = '#ff8fb1';

interface AnimalDef {
  name: string;
  der: string;
  top: number; // Kopf oben (Mitte) – für den Hut
  eyeY: number;
  chin: number;
  color: string;
  outline: (fill: string) => JSX.Element;
  face: () => JSX.Element;
}

/** Große, glänzende Kulleraugen */
const eyes = (y: number, r = 7.5) => (
  <g>
    {[38, 62].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill={WHITE} stroke-width="2.2" />
        <circle cx={x} cy={y + r * 0.2} r={r * 0.62} fill={INK} stroke="none" />
        <circle cx={x + r * 0.22} cy={y - r * 0.18} r={r * 0.24} fill={WHITE} stroke="none" />
        <circle cx={x - r * 0.2} cy={y + r * 0.42} r={r * 0.1} fill={WHITE} stroke="none" />
      </g>
    ))}
  </g>
);

const smile = (y: number, w = 7) => (
  <path d={`M${50 - w} ${y} Q50 ${y + w * 0.9} ${50 + w} ${y}`} fill="none" stroke-width="2.4" />
);

export const ANIMALS: Record<AnimalId, AnimalDef> = {
  flink: {
    name: 'Agentin Flink',
    der: 'Agentin Flink',
    top: 40,
    eyeY: 62,
    chin: 92,
    color: '#f39a3d',
    outline: (f) => (
      <g fill={f}>
        <path d="M30 48 Q8 20 6 -8 Q34 6 46 40 Z" />
        <path d="M70 48 Q92 20 94 -8 Q66 6 54 40 Z" />
        <ellipse cx="50" cy="64" rx="31" ry="27" />
      </g>
    ),
    face: () => (
      <g>
        <path d="M31 40 Q16 20 14 4 Q32 14 40 36 Z" fill={PINK} stroke="none" />
        <path d="M69 40 Q84 20 86 4 Q68 14 60 36 Z" fill={PINK} stroke="none" />
        <path d="M22 70 Q36 72 50 80 Q64 72 78 70 Q72 90 50 92 Q28 90 22 70 Z" fill="#fff4dc" stroke="none" />
        {eyes(62)}
        <ellipse cx="50" cy="78" rx="4.5" ry="3.4" fill={INK} stroke="none" />
        {smile(83, 5)}
      </g>
    ),
  },
  brummel: {
    name: 'Agent Brummel',
    der: 'Agent Brummel',
    top: 30,
    eyeY: 58,
    chin: 92,
    color: '#a3a9b8',
    outline: (f) => (
      <g fill={f}>
        <path d="M18 42 L20 18 L40 30 Z" />
        <path d="M82 42 L80 18 L60 30 Z" />
        <path d="M18 60 Q18 30 50 30 Q82 30 82 60 Q82 72 92 78 Q72 92 50 92 Q28 92 8 78 Q18 72 18 60 Z" />
      </g>
    ),
    face: () => (
      <g>
        <path d="M23 36 L24 24 L33 31 Z" fill={INK} stroke="none" />
        <path d="M77 36 L76 24 L67 31 Z" fill={INK} stroke="none" />
        <path
          d="M18 56 Q30 46 50 54 Q70 46 82 56 Q74 70 62 66 Q50 62 38 66 Q26 70 18 56 Z"
          fill="#454b5c"
          stroke="none"
        />
        <path d="M30 74 Q50 66 70 74 Q66 90 50 90 Q34 90 30 74 Z" fill={WHITE} stroke="none" />
        {eyes(58)}
        <ellipse cx="50" cy="74" rx="5" ry="3.6" fill={INK} stroke="none" />
        {smile(80, 6)}
      </g>
    ),
  },
  eule: {
    name: 'Kommissarin Eule',
    der: 'Kommissarin Eule',
    top: 24,
    eyeY: 52,
    chin: 92,
    color: '#8a63d2',
    outline: (f) => (
      <g fill={f}>
        <path d="M20 34 L24 6 L42 26 Z" />
        <path d="M80 34 L76 6 L58 26 Z" />
        <ellipse cx="50" cy="58" rx="34" ry="34" />
      </g>
    ),
    face: () => (
      <g>
        <ellipse cx="50" cy="76" rx="20" ry="14" fill="#c7b3f2" stroke="none" />
        <circle cx="38" cy="52" r="12" fill="#e9defc" stroke-width="2" />
        <circle cx="62" cy="52" r="12" fill="#e9defc" stroke-width="2" />
        {eyes(52, 8)}
        <path d="M45 64 L55 64 L50 74 Z" fill="#ffc94a" />
        <path d="M36 82 q4 4 8 0 M48 86 q4 4 8 0 M58 80 q4 4 8 0" stroke-width="2" fill="none" />
      </g>
    ),
  },
  affe: {
    name: 'Affe',
    der: 'der Affe',
    top: 30,
    eyeY: 56,
    chin: 92,
    color: '#9a5b34',
    outline: (f) => (
      <g fill={f}>
        <circle cx="16" cy="60" r="12" />
        <circle cx="84" cy="60" r="12" />
        <circle cx="50" cy="58" r="30" />
      </g>
    ),
    face: () => (
      <g>
        <circle cx="16" cy="60" r="6" fill="#f2c9a0" stroke="none" />
        <circle cx="84" cy="60" r="6" fill="#f2c9a0" stroke="none" />
        <path
          d="M50 46 Q40 36 30 44 Q22 56 30 66 Q24 84 50 88 Q76 84 70 66 Q78 56 70 44 Q60 36 50 46 Z"
          fill="#f2c9a0"
          stroke="none"
        />
        {eyes(56, 7)}
        <circle cx="47" cy="72" r="1.6" fill={INK} stroke="none" />
        <circle cx="53" cy="72" r="1.6" fill={INK} stroke="none" />
        {smile(78, 9)}
      </g>
    ),
  },
  tukan: {
    name: 'Tukan',
    der: 'der Tukan',
    top: 30,
    eyeY: 54,
    chin: 98,
    color: '#26262b',
    outline: (f) => (
      <g fill={f}>
        <circle cx="50" cy="54" r="27" />
        <path d="M36 64 Q50 56 64 64 Q66 88 50 104 Q34 88 36 64 Z" />
      </g>
    ),
    face: () => (
      <g>
        <path d="M30 56 Q36 72 50 72 Q64 72 70 56 Q66 78 50 80 Q34 78 30 56 Z" fill="#fff4dc" stroke="none" />
        <circle cx="38" cy="54" r="10" fill="#4fd1c5" stroke="none" />
        <circle cx="62" cy="54" r="10" fill="#4fd1c5" stroke="none" />
        {eyes(54, 6.5)}
        <path d="M36 64 Q50 56 64 64 Q66 88 50 104 Q34 88 36 64 Z" fill="#ff9f1c" />
        <path d="M37 66 Q50 59 63 66 Q62 74 50 76 Q38 74 37 66 Z" fill="#ffd23f" stroke="none" />
        <path d="M46 98 Q50 104 54 98" fill="#e63946" stroke="none" />
      </g>
    ),
  },
  faultier: {
    name: 'Faultier',
    der: 'das Faultier',
    top: 30,
    eyeY: 58,
    chin: 92,
    color: '#b89a78',
    outline: (f) => (
      <g fill={f}>
        <path d="M20 60 Q18 30 50 28 Q82 30 80 60 Q82 90 50 92 Q18 90 20 60 Z" />
        <path d="M30 34 Q40 22 50 30 Q60 22 70 34 Z" />
      </g>
    ),
    face: () => (
      <g>
        <ellipse cx="50" cy="64" rx="25" ry="22" fill="#f3e3c8" stroke="none" />
        <path d="M22 54 Q30 48 44 60 Q38 70 26 66 Z" fill="#6b4a32" stroke="none" />
        <path d="M78 54 Q70 48 56 60 Q62 70 74 66 Z" fill="#6b4a32" stroke="none" />
        {eyes(58, 6)}
        <ellipse cx="50" cy="72" rx="5" ry="3.5" fill={INK} stroke="none" />
        {smile(78, 7)}
      </g>
    ),
  },
  krokodil: {
    name: 'Krokodil',
    der: 'das Krokodil',
    top: 30,
    eyeY: 40,
    chin: 96,
    color: '#4caf50',
    outline: (f) => (
      <g fill={f}>
        <circle cx="38" cy="40" r="12" />
        <circle cx="62" cy="40" r="12" />
        <ellipse cx="50" cy="58" rx="30" ry="20" />
        <path d="M26 64 Q24 96 50 96 Q76 96 74 64 Z" />
      </g>
    ),
    face: () => (
      <g>
        {eyes(40, 7)}
        <path d="M26 64 Q24 96 50 96 Q76 96 74 64 Z" fill="#7bd17f" />
        <circle cx="43" cy="72" r="2" fill={INK} stroke="none" />
        <circle cx="57" cy="72" r="2" fill={INK} stroke="none" />
        <path
          d="M30 84 L35 89 L40 84 L45 89 L50 84 L55 89 L60 84 L65 89 L70 84"
          fill={WHITE}
          stroke-width="1.8"
        />
      </g>
    ),
  },
  frosch: {
    name: 'Frosch',
    der: 'der Frosch',
    top: 28,
    eyeY: 34,
    chin: 92,
    color: '#7ed957',
    outline: (f) => (
      <g fill={f}>
        <circle cx="36" cy="34" r="15" />
        <circle cx="64" cy="34" r="15" />
        <ellipse cx="50" cy="66" rx="38" ry="26" />
      </g>
    ),
    face: () => (
      <g>
        {eyes(34, 9)}
        <circle cx="24" cy="72" r="5" fill={PINK} stroke="none" opacity="0.8" />
        <circle cx="76" cy="72" r="5" fill={PINK} stroke="none" opacity="0.8" />
        <path d="M24 66 Q50 92 76 66" fill="none" stroke-width="2.6" />
        <circle cx="45" cy="58" r="1.5" fill={INK} stroke="none" />
        <circle cx="55" cy="58" r="1.5" fill={INK} stroke="none" />
      </g>
    ),
  },
  elefant: {
    name: 'Elefant',
    der: 'der Elefant',
    top: 30,
    eyeY: 54,
    chin: 90,
    color: '#8fa6c9',
    outline: (f) => (
      <g fill={f}>
        <ellipse cx="16" cy="56" rx="15" ry="24" />
        <ellipse cx="84" cy="56" rx="15" ry="24" />
        <circle cx="50" cy="54" r="27" />
        <path d="M42 66 Q40 90 50 100 Q58 104 60 98 Q52 92 58 66 Z" />
      </g>
    ),
    face: () => (
      <g>
        <ellipse cx="16" cy="56" rx="9" ry="16" fill={PINK} stroke="none" opacity="0.75" />
        <ellipse cx="84" cy="56" rx="9" ry="16" fill={PINK} stroke="none" opacity="0.75" />
        {eyes(54, 6.5)}
        <path d="M45 80 Q48 82 51 80 M46 88 Q49 90 52 88" fill="none" stroke-width="1.6" />
      </g>
    ),
  },
};

export const ANIMAL_IDS = Object.keys(ANIMALS) as AnimalId[];
/** Das Agenten-Team – nie verdächtig. */
export const TEAM: AnimalId[] = ['flink', 'brummel', 'eule'];

export type Bow = 'rot' | 'blau' | null;
export interface Outfit {
  hat?: boolean;
  glasses?: boolean;
  bow?: Bow;
}

const BOW_COLOR = { rot: '#ff3b5c', blau: '#2f9bff' } as const;

/** Detektiv-Hut */
export function HatShape({ x = 50, y }: { x?: number; y: number }) {
  return (
    <g transform={`translate(${x - 50} ${y})`}>
      <path d="M34 2 Q36 -18 50 -19 Q64 -18 66 2 Z" fill="#8b6b4a" />
      <path d="M36 -4 Q50 -7 64 -4" stroke="#5a4330" stroke-width="3" fill="none" />
      <ellipse cx="50" cy="2" rx="24" ry="5.5" fill="#6d5238" />
    </g>
  );
}

export function GlassesShape({ y }: { y: number }) {
  return (
    <g stroke-width="2.6" fill="rgba(120,220,255,0.3)">
      <circle cx="38" cy={y} r="10" />
      <circle cx="62" cy={y} r="10" />
      <path d={`M48 ${y} Q50 ${y - 3} 52 ${y}`} fill="none" />
    </g>
  );
}

export function BowShape({ y, color }: { y: number; color: 'rot' | 'blau' }) {
  const c = BOW_COLOR[color];
  return (
    <g transform={`translate(0 ${y})`} fill={c} stroke-width="2.4">
      <path d="M50 0 L36 -8 L36 8 Z" />
      <path d="M50 0 L64 -8 L64 8 Z" />
      <circle cx="50" cy="0" r="4" />
    </g>
  );
}

/** Ein Tierkopf, optional als Schatten oder mit Hut/Brille/Fliege. */
export function Animal({
  id,
  shadow = false,
  outfit = {},
  size = 120,
  class: cls,
}: {
  id: AnimalId;
  shadow?: boolean;
  outfit?: Outfit;
  size?: number | string;
  class?: string;
}) {
  const a = ANIMALS[id];
  return (
    <svg
      viewBox="0 -12 100 118"
      width={size}
      height={size}
      class={cls}
      stroke={shadow ? '#000' : INK}
      stroke-width="3"
      stroke-linejoin="round"
      stroke-linecap="round"
      role="img"
      aria-label={a.name}
    >
      {a.outline(shadow ? '#000' : a.color)}
      {!shadow && a.face()}
      {!shadow && outfit.glasses && <GlassesShape y={a.eyeY} />}
      {!shadow && outfit.bow && <BowShape y={a.chin} color={outfit.bow} />}
      {!shadow && outfit.hat && <HatShape y={a.top} />}
    </svg>
  );
}
