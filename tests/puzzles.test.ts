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

import { cropBox, makeTrackRounds, stationDigits } from '../src/lib/puzzles';
import { defaultStations } from '../src/components/Stations';

describe('Stationen-Jagd', () => {
  it('Zettel-Zahlen und Orte sind pro Tag fest und verschieden', () => {
    for (const tag of [21, 22, 23, 24]) {
      const d = stationDigits(tag);
      expect(stationDigits(tag)).toEqual(d);
      expect(new Set(d).size).toBe(3);
      expect(d.every((n) => n >= 1 && n <= 9)).toBe(true);
      expect(new Set(defaultStations(tag)).size).toBe(3);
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

describe('Fußspuren', () => {
  it('1, 2, dann 3 Spuren; alle Läufer stehen im Spurenbuch; zuletzt ist das Buch zu', () => {
    for (let seed = 1; seed < 40; seed++) {
      const r = makeTrackRounds(ANIMAL_IDS, seeded(seed));
      expect(r.map((x) => x.walkers.length)).toEqual([1, 2, 3]);
      expect(r.map((x) => x.hidden)).toEqual([false, false, true]);
      for (const x of r) {
        expect(x.book).toHaveLength(6);
        expect(new Set(x.walkers).size).toBe(x.walkers.length);
        expect(x.walkers.every((w) => x.book.includes(w))).toBe(true);
      }
    }
  });

  it('Tag 21 ist das Fußspuren-Rätsel', () => {
    expect(DAYS.find((d) => d.tag === 21)?.raetsel).toBe('fussspuren');
  });
});

import { CULPRIT, TRAIL_TEXT } from '../src/components/FalseTrail';

describe('Falsche Fährte', () => {
  it('nennt den Dieb, verrät aber nicht, wie seine Spur aussieht', () => {
    expect(TRAIL_TEXT).toMatch(/Tukan/);
    expect(TRAIL_TEXT).toMatch(/Geheimcode/);
    expect(TRAIL_TEXT).not.toMatch(/Zehen|spitz|rund|Vogel/i);
  });

  it('der Dieb steckt genau einmal und immer im letzten Schatten', () => {
    for (let seed = 1; seed < 40; seed++) {
      for (const n of [1, 4]) {
        const r = makeShadowRounds(ANIMAL_IDS, n, 4, seeded(seed), CULPRIT);
        expect(r).toHaveLength(n);
        expect(r.filter((x) => x.target === CULPRIT)).toHaveLength(1);
        expect(r[n - 1].target).toBe(CULPRIT);
        expect(r.every((x) => x.options.includes(x.target) && new Set(x.options).size === 4)).toBe(true);
      }
    }
  });
});

import {
  ANLAUT,
  LETTERS,
  VERSTECKE,
  auswahl,
  konflikte,
  loesungen,
  makeSudoku,
  tastatur,
  teile,
  zettel,
} from '../src/lib/geheim';

describe('Geheimschrift-Fall', () => {
  const alle = [23, 24].flatMap((tag) => VERSTECKE[tag].map((text) => [tag, text] as const));

  it('jeder Buchstabe hat ein Bild mit passendem Anlaut', () => {
    for (const l of LETTERS) expect(ANLAUT[l].wort[0]).toBe(l);
    for (const [, text] of alle) for (const l of text.replace(/ /g, '')) expect(LETTERS).toContain(l);
  });

  it('Zettel ergeben zusammen die Lösung, liegen aber nie schon richtig', () => {
    for (const [tag, text] of alle) {
      const z = zettel(tag, text);
      expect([...z].sort()).toEqual([...teile(text)].sort());
      expect(z.join('')).not.toBe(teile(text).join(''));
      expect(z.every((x) => x.length > 0 && x.length <= 8)).toBe(true);
    }
  });

  it('Tastaturen enthalten alles Nötige; gleich klingende Buchstaben nie zusammen', () => {
    for (const [tag, text] of alle) {
      const k = tastatur(tag, text);
      expect(k).toHaveLength(new Set(k).size);
      expect(k).not.toContain('?');
      for (const z of zettel(tag, text)) {
        for (const l of z) expect(k).toContain(l);
        for (let s = 1; s < 20; s++) {
          const a = auswahl(z, 10, seeded(s));
          expect(a).toHaveLength(10);
          for (const l of z) expect(a).toContain(l);
          if (!z.includes('C') || !z.includes('K')) expect(a.includes('C') && a.includes('K')).toBe(false);
          expect(a.includes('F') && a.includes('V')).toBe(false);
        }
      }
    }
  });

  it('Sudoku hat genau eine Lösung', () => {
    for (const blanks of [7, 9])
      for (let s = 1; s < 25; s++) {
        const g = makeSudoku(blanks, seeded(s));
        expect(g.filter((x) => x === null)).toHaveLength(blanks);
        expect(konflikte(g).size).toBe(0);
        expect(loesungen([...g])).toBe(1);
      }
  });
});
