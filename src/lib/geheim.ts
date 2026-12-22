import { pick, seeded, shuffle, type Rng } from './puzzles';

/* Geheimschrift-Fall (Tage 23 und 24): Zettel in der Wohnung, Anlaut-Schlüssel in der App. */

/** Buchstabe → Bild, dessen Wort mit diesem Buchstaben anfängt */
export const ANLAUT: Record<string, { bild: string; wort: string }> = {
  A: { bild: '🍎', wort: 'Apfel' },
  B: { bild: '🍌', wort: 'Banane' },
  C: { bild: '🤡', wort: 'Clown' },
  D: { bild: '🐬', wort: 'Delfin' },
  E: { bild: '🐘', wort: 'Elefant' },
  F: { bild: '🐸', wort: 'Frosch' },
  H: { bild: '🐹', wort: 'Hamster' },
  I: { bild: '🦔', wort: 'Igel' },
  K: { bild: '🐊', wort: 'Krokodil' },
  L: { bild: '🦁', wort: 'Löwe' },
  M: { bild: '🐭', wort: 'Maus' },
  N: { bild: '👃', wort: 'Nase' },
  O: { bild: '👂', wort: 'Ohr' },
  R: { bild: '🤖', wort: 'Roboter' },
  S: { bild: '☀️', wort: 'Sonne' },
  T: { bild: '🍅', wort: 'Tomate' },
  U: { bild: '⏰', wort: 'Uhr' },
  V: { bild: '🐦', wort: 'Vogel' },
};
export const LETTERS = Object.keys(ANLAUT);

/** Klingen am Wortanfang gleich – nie zusammen zur Auswahl anbieten */
const KLINGT_WIE: Record<string, string> = { C: 'K', K: 'C', V: 'F', F: 'V' };

/** Mögliche Verstecke. Tag 23: ein Wort, Tag 24: ein ganzer Satz. */
export const VERSTECKE: Record<number, string[]> = {
  23: ['FENSTER', 'STIEFEL', 'SCHRANK', 'KLAVIER', 'TISCH', 'SOFA', 'BETT', 'HERD'],
  24: ['UNTER DEM BAUM', 'UNTER DEM BETT', 'UNTER DEM TISCH', 'HINTER DEM SOFA', 'IN DEM SCHRANK'],
};

export const ZETTEL = 3;

/** Lösung in drei Teile: ganze Wörter beim Satz, sonst gleich lange Stücke. */
export function teile(text: string): string[] {
  const words = text.split(' ');
  if (words.length === ZETTEL) return words;
  const n = text.length;
  const cut = [0, Math.ceil(n / 3), Math.ceil((2 * n) / 3), n];
  return [0, 1, 2].map((i) => text.slice(cut[i], cut[i + 1]));
}

/** Zettel in der Reihenfolge, in der er sie findet – nie schon richtig sortiert. */
export function zettel(tag: number, text: string): string[] {
  const t = teile(text);
  return tag % 2 ? [t[1], t[2], t[0]] : [t[2], t[0], t[1]];
}

/** Buchstaben, deren Zeichen beim Abschreiben angeboten werden (alle vom Fall plus Ablenker). */
export function tastatur(tag: number, text: string, n = 12): string[] {
  const need = [...new Set(text.replace(/ /g, ''))];
  const rng = seeded(tag * 53);
  const rest = LETTERS.filter((l) => !need.includes(l));
  return shuffle([...need, ...pick(rest, Math.max(0, n - need.length), rng)], rng);
}

/** Buchstaben zur Auswahl beim Entziffern: die richtigen plus Ablenker, ohne gleich klingende. */
export function auswahl(teil: string, n: number, rng: Rng = Math.random): string[] {
  const need = [...new Set(teil)];
  const tabu = need.map((l) => KLINGT_WIE[l]);
  const out = [...need];
  for (const l of shuffle(LETTERS, rng)) {
    if (out.length >= n) break;
    if (out.includes(l) || tabu.includes(l) || out.includes(KLINGT_WIE[l])) continue;
    out.push(l);
  }
  return shuffle(out, rng);
}

/* ---------- Tier-Sudoku 4×4 ---------- */

/** Felder, die in einer Zeile, Spalte oder einem Kasten doppelt vorkommen */
export function konflikte(g: readonly (number | null)[]): Set<number> {
  const bad = new Set<number>();
  for (let a = 0; a < 16; a++)
    for (let b = a + 1; b < 16; b++) {
      if (g[a] === null || g[a] !== g[b]) continue;
      const [ra, ca, rb, cb] = [a >> 2, a & 3, b >> 2, b & 3];
      if (ra === rb || ca === cb || (ra >> 1 === rb >> 1 && ca >> 1 === cb >> 1)) {
        bad.add(a);
        bad.add(b);
      }
    }
  return bad;
}

/** Anzahl Lösungen (höchstens 2 – mehr interessiert nicht) */
export function loesungen(g: (number | null)[]): number {
  const k = g.indexOf(null);
  if (k < 0) return 1;
  let n = 0;
  for (let v = 0; v < 4 && n < 2; v++) {
    g[k] = v;
    if (!konflikte(g).size) n += loesungen(g);
  }
  g[k] = null;
  return Math.min(n, 2);
}

/** 4×4-Sudoku mit genau einer Lösung */
export function makeSudoku(blanks: number, rng: Rng = Math.random): (number | null)[] {
  for (;;) {
    const v = shuffle([0, 1, 2, 3], rng);
    const rows = [...shuffle([0, 1], rng), ...shuffle([2, 3], rng)];
    const cols = [...shuffle([0, 1], rng), ...shuffle([2, 3], rng)];
    const base = [
      [0, 1, 2, 3],
      [2, 3, 0, 1],
      [1, 0, 3, 2],
      [3, 2, 1, 0],
    ];
    const g: (number | null)[] = rows.flatMap((r) => cols.map((c) => v[base[r][c]]));
    let left = blanks;
    for (const k of shuffle(
      g.map((_, i) => i),
      rng,
    )) {
      if (!left) break;
      const old = g[k];
      g[k] = null;
      if (loesungen([...g]) === 1) left--;
      else g[k] = old;
    }
    if (!left) return g;
  }
}
