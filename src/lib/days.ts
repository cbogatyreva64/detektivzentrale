import raw from '../data/days.json';
import type { RaetselTyp } from './puzzles';

export type FundTyp = 'lego' | 'experiment' | 'pixi' | 'buch' | 'figur';
export type Lang = 'de' | 'ru';

export interface Day {
  tag: number;
  datum: string; // YYYY-MM-DD
  typ: FundTyp;
  titel: string;
  fund: string;
  code: number;
  tagebuch: boolean;
  /** Rätsel direkt in der App statt Zahlenschloss */
  raetsel?: RaetselTyp;
  /** nach dem Rätsel: Stationen-Jagd mit ausgedruckten Agenten-Karten */
  stationen?: boolean;
  /** großer Geheimschrift-Fall statt Rätsel + Stationen (im Elternbereich abschaltbar) */
  geheim?: boolean;
}

export const DAYS: readonly Day[] = raw as Day[];

export function getDay(tag: number): Day | undefined {
  return DAYS.find((d) => d.tag === tag);
}
