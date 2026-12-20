/**
 * Logik der Tier-Detektiv-Rätsel – ohne Oberfläche, damit sie testbar bleibt.
 * Alle Generatoren nehmen eine Zufallsfunktion (Standard: Math.random).
 */
import type { AnimalId, Bow, Outfit } from '../components/Animals';

export type RaetselTyp = 'schatten' | 'weg' | 'verdaechtige' | 'unterschiede' | 'memory' | 'finale';

export type Rng = () => number;

/** Kleiner, reproduzierbarer Zufallsgenerator (für Tests). */
export function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(list: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick<T>(list: readonly T[], n: number, rng: Rng = Math.random): T[] {
  return shuffle(list, rng).slice(0, n);
}

/* ---------- Schatten: Wer versteckt sich im Schatten? ---------- */

export interface ShadowRound {
  target: AnimalId;
  options: AnimalId[];
}

export function makeShadowRounds(
  pool: readonly AnimalId[],
  rounds: number,
  choices = 3,
  rng: Rng = Math.random,
): ShadowRound[] {
  const targets = pick(pool, rounds, rng);
  return targets.map((target) => {
    const others = pick(
      pool.filter((a) => a !== target),
      choices - 1,
      rng,
    );
    return { target, options: shuffle([target, ...others], rng) };
  });
}

/* ---------- Weg: Welche Spur führt zum Fund? ---------- */

export interface Tangle {
  /** ends[i] = unteres Feld, bei dem die Spur von Tier i ankommt */
  ends: number[];
  /** Feld, in dem der Fund liegt */
  goal: number;
  /** x-Position (0–1) des Knicks in der Mitte jeder Spur */
  mids: number[];
}

export function makeTangle(n: number, rng: Rng = Math.random): Tangle {
  let ends: number[];
  // keine Spur soll gerade nach unten laufen – sonst ist es zu leicht
  do ends = shuffle([...Array(n).keys()], rng);
  while (ends.some((e, i) => e === i));
  const goal = Math.floor(rng() * n);
  const mids = ends.map(() => 0.08 + rng() * 0.84);
  return { ends, goal, mids };
}

/** Index des Tiers, dessen Spur beim Fund ankommt. */
export function tangleAnswer(t: Tangle): number {
  return t.ends.indexOf(t.goal);
}

/* ---------- Verdächtige: Wer passt zu den Hinweisen? ---------- */

export interface Suspect {
  animal: AnimalId;
  outfit: Required<Outfit>;
}

export type Clue =
  { kind: 'hat'; has: boolean } | { kind: 'glasses'; has: boolean } | { kind: 'bow'; color: 'rot' | 'blau' };

export function matches(s: Suspect, c: Clue): boolean {
  if (c.kind === 'hat') return s.outfit.hat === c.has;
  if (c.kind === 'glasses') return s.outfit.glasses === c.has;
  return s.outfit.bow === c.color;
}

export function matchesAll(s: Suspect, clues: readonly Clue[]): boolean {
  return clues.every((c) => matches(s, c));
}

const ALL_OUTFITS: Required<Outfit>[] = [];
for (const hat of [true, false])
  for (const glasses of [true, false])
    for (const bow of ['rot', 'blau'] as Bow[]) ALL_OUTFITS.push({ hat, glasses, bow });

function cluesFor(o: Required<Outfit>): Clue[] {
  return [
    { kind: 'hat', has: o.hat },
    { kind: 'glasses', has: o.glasses },
    { kind: 'bow', color: o.bow as 'rot' | 'blau' },
  ];
}

export interface Lineup {
  suspects: Suspect[];
  clues: Clue[];
  thief: number;
}

/** n Verdächtige, `clueCount` Hinweise – genau einer passt zu allen Hinweisen. */
export function makeLineup(pool: readonly AnimalId[], n: number, clueCount: number, rng: Rng = Math.random): Lineup {
  for (;;) {
    const animals = pick(pool, n, rng);
    const outfits = pick(ALL_OUTFITS, n, rng);
    const suspects = animals.map((animal, i) => ({ animal, outfit: outfits[i] }));
    const thief = Math.floor(rng() * n);
    const clues = pick(cluesFor(outfits[thief]), clueCount, rng);
    // Hinweise in fester Reihenfolge: Hut, Brille, Fliege
    clues.sort((a, b) => ORDER[a.kind] - ORDER[b.kind]);
    if (suspects.filter((s) => matchesAll(s, clues)).length === 1) return { suspects, clues, thief };
  }
}
const ORDER = { hat: 0, glasses: 1, bow: 2 } as const;

export function clueText(c: Clue): string {
  if (c.kind === 'hat') return c.has ? 'Der Dieb trägt einen Hut.' : 'Der Dieb hat keinen Hut.';
  if (c.kind === 'glasses') return c.has ? 'Der Dieb trägt eine Brille.' : 'Der Dieb hat keine Brille.';
  return c.color === 'rot' ? 'Der Dieb hat eine rote Fliege.' : 'Der Dieb hat eine blaue Fliege.';
}

/* ---------- Unterschiede: Finde die Fehler im Bild ---------- */

export interface Spot {
  id: string;
  x: number;
  y: number;
  r: number;
}

/** Welcher noch nicht gefundene Unterschied liegt bei (x, y)? */
export function hitSpot(spots: readonly Spot[], found: ReadonlySet<string>, x: number, y: number): Spot | null {
  let best: Spot | null = null;
  let bestD = Infinity;
  for (const s of spots) {
    if (found.has(s.id)) continue;
    const d = Math.hypot(s.x - x, s.y - y);
    if (d <= s.r && d < bestD) {
      best = s;
      bestD = d;
    }
  }
  return best;
}

/* ---------- Memory ---------- */

export interface MemCard {
  key: number;
  animal: AnimalId;
}

export function makeMemory(animals: readonly AnimalId[], rng: Rng = Math.random): MemCard[] {
  return shuffle(
    animals.flatMap((animal) => [animal, animal]),
    rng,
  ).map((animal, key) => ({ key, animal }));
}

export function isPair(cards: readonly MemCard[], a: number, b: number): boolean {
  return a !== b && cards[a].animal === cards[b].animal;
}

/* ---------- Stationen-Jagd (App + Wohnung) ---------- */

export const STATION_COUNT = 3;

function sameSuspect(a: Suspect, b: Suspect): boolean {
  return (
    a.animal === b.animal &&
    a.outfit.hat === b.outfit.hat &&
    a.outfit.glasses === b.outfit.glasses &&
    a.outfit.bow === b.outfit.bow
  );
}

/** Die ausgedruckten Agenten-Karten eines Tages – immer gleich, damit Druck und App zusammenpassen. */
export function stationCards(tag: number, pool: readonly AnimalId[]): Suspect[] {
  const rng = seeded(tag * 7919);
  const animals = pick(pool, STATION_COUNT, rng);
  const outfits = pick(ALL_OUTFITS, STATION_COUNT, rng);
  return animals.map((animal, i) => ({ animal, outfit: outfits[i] }));
}

/**
 * Auswahl in der App: die richtige Karte plus Doppelgänger –
 * dasselbe Tier mit anderem Hut/Brille/Fliege und andere Tiere im selben Outfit.
 */
export function stationOptions(card: Suspect, pool: readonly AnimalId[], n = 6, rng: Rng = Math.random): Suspect[] {
  const out: Suspect[] = [card];
  const add = (s: Suspect) => {
    if (out.length < n && !out.some((o) => sameSuspect(o, s))) out.push(s);
  };
  const variants = shuffle(
    ALL_OUTFITS.filter((o) => {
      const diff = +(o.hat !== card.outfit.hat) + +(o.glasses !== card.outfit.glasses) + +(o.bow !== card.outfit.bow);
      return diff === 1;
    }),
    rng,
  );
  variants.slice(0, 3).forEach((outfit) => add({ animal: card.animal, outfit }));
  shuffle(
    pool.filter((a) => a !== card.animal),
    rng,
  )
    .slice(0, 2)
    .forEach((animal) => add({ animal, outfit: card.outfit }));
  while (out.length < n) add({ animal: pick(pool, 1, rng)[0], outfit: pick(ALL_OUTFITS, 1, rng)[0] });
  return shuffle(out, rng);
}

export function isSameSuspect(a: Suspect, b: Suspect): boolean {
  return sameSuspect(a, b);
}

/** Lupen-Ausschnitt eines Ortsbilds (Raster 0–100). Stufe 0 = ganz nah, 2 = ganzes Bild. */
export function cropBox(tag: number, station: number, level: number): string {
  if (level >= 2) return '0 0 100 100';
  const rng = seeded(tag * 31 + station * 101);
  const size = level === 0 ? 42 : 68;
  const cx = 30 + rng() * 40;
  const cy = 30 + rng() * 40;
  const x = Math.max(0, Math.min(100 - size, cx - size / 2));
  const y = Math.max(0, Math.min(100 - size, cy - size / 2));
  return `${x.toFixed(1)} ${y.toFixed(1)} ${size} ${size}`;
}
