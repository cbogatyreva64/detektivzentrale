import { describe, expect, it } from 'vitest';
import { ANIMAL_IDS } from '../src/components/Animals';
import { DAYS } from '../src/lib/days';
import {
  hitSpot,
  isPair,
  makeLineup,
  makeMemory,
  makeShadowRounds,
  makeTangle,
  matchesAll,
  seeded,
  tangleAnswer,
} from '../src/lib/puzzles';
import { SPOTS } from '../src/components/Puzzles';

describe('Tier-Rätsel', () => {
  it('Schatten: Ziel ist immer unter den Antworten, keine doppelten', () => {
    for (let seed = 1; seed < 50; seed++) {
      const rounds = makeShadowRounds(ANIMAL_IDS, 3, 3, seeded(seed));
      expect(new Set(rounds.map((r) => r.target)).size).toBe(3);
      for (const r of rounds) {
        expect(r.options).toContain(r.target);
        expect(new Set(r.options).size).toBe(3);
      }
    }
  });

  it('Spuren: jede Spur endet woanders, genau ein Tier kommt beim Fund an', () => {
    for (let seed = 1; seed < 50; seed++) {
      const t = makeTangle(4, seeded(seed));
      expect([...t.ends].sort()).toEqual([0, 1, 2, 3]);
      t.ends.forEach((e, i) => expect(e).not.toBe(i));
      expect(t.ends[tangleAnswer(t)]).toBe(t.goal);
    }
  });

  it('Verdächtige: genau ein Tier passt zu allen Hinweisen', () => {
    for (let seed = 1; seed < 100; seed++) {
      for (const n of [2, 3]) {
        const l = makeLineup(ANIMAL_IDS, 4, n, seeded(seed));
        expect(l.clues).toHaveLength(n);
        const hits = l.suspects.map((s, i) => (matchesAll(s, l.clues) ? i : -1)).filter((i) => i >= 0);
        expect(hits).toEqual([l.thief]);
        expect(new Set(l.suspects.map((s) => s.animal)).size).toBe(4);
      }
    }
  });

  it('Unterschiede: Treffer nur in der Nähe, gefundene zählen nicht doppelt', () => {
    const s = SPOTS[0];
    expect(hitSpot(SPOTS, new Set(), s.x + 3, s.y - 3)?.id).toBe(s.id);
    expect(hitSpot(SPOTS, new Set([s.id]), s.x, s.y)).toBeNull();
    expect(hitSpot(SPOTS, new Set(), 2, 118)).toBeNull();
    // Kreise überlappen sich nicht
    for (const a of SPOTS)
      for (const b of SPOTS) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(a.r + b.r - 1);
  });

  it('Memory: 6 Paare, jedes Tier genau zweimal', () => {
    const cards = makeMemory(ANIMAL_IDS.slice(0, 6), seeded(7));
    expect(cards).toHaveLength(12);
    for (const a of ANIMAL_IDS.slice(0, 6)) expect(cards.filter((c) => c.animal === a)).toHaveLength(2);
    const i = cards.findIndex((c) => c.animal === cards[0].animal && c.key !== 0);
    expect(isPair(cards, 0, i)).toBe(true);
    expect(isPair(cards, 0, 0)).toBe(false);
  });

  it('Tage 19–24 sind Rätsel-Tage, Tag 24 ist das Finale', () => {
    expect(DAYS.filter((d) => d.raetsel).map((d) => d.tag)).toEqual([19, 20, 21, 22, 23, 24]);
    expect(DAYS.find((d) => d.tag === 24)?.raetsel).toBe('finale');
  });
});

import { voiceScore } from '../src/lib/speech';

describe('Vorlesestimme', () => {
  const v = (name: string, voiceURI: string, lang = 'de-DE') => ({ name, voiceURI, lang });
  it('nimmt Premium vor Erweitert vor Standard, Spaßstimmen nie zuerst', () => {
    const list = [
      v('Grandma (Deutsch (Deutschland))', 'com.apple.eloquence.de-DE.Grandma'),
      v('Anna', 'com.apple.voice.compact.de-DE.Anna'),
      v('Anna (Erweitert)', 'com.apple.voice.enhanced.de-DE.Anna'),
      v('Anna (Premium)', 'com.apple.voice.premium.de-DE.Anna'),
      v('Samantha', 'com.apple.voice.compact.en-US.Samantha', 'en-US'),
    ];
    const sorted = list.filter((x) => voiceScore(x) >= 0).sort((a, b) => voiceScore(b) - voiceScore(a));
    expect(sorted.map((x) => x.name)).toEqual(['Anna (Premium)', 'Anna (Erweitert)', 'Anna']);
  });
});

import { SpeechQueue, sentences } from '../src/lib/speech';

describe('Vorlese-Warteschlange', () => {
  function fake() {
    const said: string[] = [];
    let finish: (() => void) | null = null;
    const q = new SpeechQueue({
      say: (t, done) => {
        said.push(t);
        finish = done;
      },
      cancel: () => {
        finish = null;
      },
    });
    return { q, said, end: () => finish?.() };
  }

  it('teilt lange Texte in Sätze', () => {
    expect(sentences('Hallo Detektiv! Hier ist Eule. Los?')).toEqual(['Hallo Detektiv!', 'Hier ist Eule.', 'Los?']);
  });

  it('spricht angefangene Sätze zu Ende, neue warten', () => {
    const { q, said, end } = fake();
    q.speak('Erster Satz. Zweiter Satz.');
    q.speak('Richtig!', {});
    expect(said).toEqual(['Erster Satz.']);
    end();
    end();
    end();
    expect(said).toEqual(['Erster Satz.', 'Zweiter Satz.', 'Richtig!']);
  });

  it('veraltete Rückmeldungen werden ersetzt, wichtige nie', () => {
    const { q, said, end } = fake();
    q.speak('Aufgabe.');
    q.speak('Nein, falsch.', { droppable: true });
    q.speak('Nein, schau genau.', { droppable: true });
    q.speak('Hinweis bleibt.');
    end();
    end();
    expect(said).toEqual(['Aufgabe.', 'Hinweis bleibt.']);
    expect(q.pending()).toEqual([]);
  });

  it('Unterbrechen leert alles und beginnt sofort', () => {
    const { q, said, end } = fake();
    q.speak('Lang. Länger. Am längsten.');
    q.speak('Nochmal!', { interrupt: true });
    expect(said).toEqual(['Lang.', 'Nochmal!']);
    end();
    expect(q.pending()).toEqual([]);
  });
});

import { fundText } from '../src/components/PuzzleHost';

describe('Nach dem Rätsel', () => {
  it('schickt zum Fundort und dort zum Geheimcode', () => {
    expect(fundText('auf dem Sofa', true)).toBe(
      'Dein Fund ist versteckt auf dem Sofa. Lauf schnell hin! Dort findest du auch den Geheimcode. Tipp ihn hier ins Schloss!',
    );
    expect(fundText(null, false)).toBe('Frag Mama oder Papa, wo dein Fund versteckt ist!');
  });
});

import { cropBox, isSameSuspect, stationCards, stationOptions } from '../src/lib/puzzles';
import { STATION_POOL, defaultStations } from '../src/components/Stations';

describe('Stationen-Jagd', () => {
  it('Karten sind pro Tag fest (Druck und App passen zusammen) und verschieden', () => {
    for (const tag of [21, 22, 23, 24]) {
      const a = stationCards(tag, STATION_POOL);
      expect(stationCards(tag, STATION_POOL)).toEqual(a);
      expect(new Set(a.map((c) => c.animal)).size).toBe(3);
      expect(a.every((c) => c.animal !== 'eule')).toBe(true);
      expect(new Set(defaultStations(tag)).size).toBe(3);
    }
  });

  it('Auswahl: genau eine richtige Karte unter 6, mit Doppelgängern', () => {
    for (let seed = 1; seed < 60; seed++) {
      const card = stationCards(21 + (seed % 4), STATION_POOL)[seed % 3];
      const opts = stationOptions(card, STATION_POOL, 6, seeded(seed));
      expect(opts).toHaveLength(6);
      expect(opts.filter((o) => isSameSuspect(o, card))).toHaveLength(1);
      expect(opts.filter((o) => o.animal === card.animal).length).toBeGreaterThanOrEqual(3);
      for (const a of opts) expect(opts.filter((b) => isSameSuspect(a, b))).toHaveLength(1);
    }
  });

  it('Lupe zeigt erst einen Ausschnitt, am Ende das ganze Bild', () => {
    const [x, y, w] = cropBox(22, 1, 0).split(' ').map(Number);
    expect(w).toBeLessThan(50);
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x + w).toBeLessThanOrEqual(100);
    expect(y + w).toBeLessThanOrEqual(100);
    expect(cropBox(22, 1, 2)).toBe('0 0 100 100');
  });
});
