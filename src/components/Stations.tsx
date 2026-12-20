import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  cropBox,
  isSameSuspect,
  pick,
  seeded,
  stationCards,
  stationOptions,
  STATION_COUNT,
  type Suspect,
} from '../lib/puzzles';
import { sfx } from '../lib/sounds';
import { ANIMAL_IDS, Animal } from './Animals';
import { IconLupe } from './Icons';
import { PLACES, PlaceView } from './Places';
import type { PuzzleProps } from './Puzzles';

/** Tiere, die auf Agenten-Karten vorkommen (Kommissarin Eule ist die Chefin, nie auf einer Karte). */
export const STATION_POOL = ANIMAL_IDS.filter((a) => a !== 'eule');

/** Vorschlag für die drei Stationen, falls im Elternbereich nichts gewählt wurde. */
export function defaultStations(tag: number): string[] {
  return pick(
    PLACES.map((p) => p.id),
    STATION_COUNT,
    seeded(tag * 13),
  );
}

export function cardsFor(tag: number): Suspect[] {
  return stationCards(tag, STATION_POOL);
}

/**
 * App + Wohnung: Die Lupe zeigt nur einen Ausschnitt eines Ortes. Dort hängt eine Agenten-Karte.
 * Zurück am iPad tippt er das Tier an, das auf der Karte war – Doppelgänger inklusive.
 */
export function StationHunt({
  tag,
  places,
  say,
  onDone,
}: Pick<PuzzleProps, 'say' | 'onDone'> & { tag: number; places: string[] }) {
  const cards = useMemo(() => cardsFor(tag), [tag]);
  const [i, setI] = useState(0);
  const [level, setLevel] = useState(0);
  const [options, setOptions] = useState(() => stationOptions(cards[0], STATION_POOL));
  const [pause, setPause] = useState(false);
  const [right, setRight] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);

  useEffect(() => {
    say(
      i === 0
        ? 'Jetzt geht es auf Spurensuche in der Wohnung! Schau durch die Lupe: Wo ist das? Lauf hin und such die Agenten-Karte. Merk dir genau, wer darauf ist: welches Tier, Hut, Brille und Fliege. Dann tippe hier das richtige Tier an.'
        : `Station ${i + 1}! Wo ist das? Lauf hin, such die Karte und merk dir genau, wer darauf ist.`,
      { important: true },
    );
  }, [i]);

  function choose(k: number) {
    if (pause || right !== null) return;
    if (!isSameSuspect(options[k], cards[i])) {
      sfx.wrong();
      setWrong(k);
      setPause(true);
      say('Nein, das war nicht auf der Karte. Lauf nochmal hin und schau ganz genau!');
      window.setTimeout(() => {
        setWrong(null);
        setOptions(stationOptions(cards[i], STATION_POOL));
        setPause(false);
      }, 3500);
      return;
    }
    sfx.right();
    setRight(k);
    say(i + 1 < STATION_COUNT ? `Richtig! Station ${i + 1} geschafft!` : 'Richtig! Alle Stationen geschafft!', {
      important: true,
    });
    window.setTimeout(() => {
      setRight(null);
      if (i + 1 < STATION_COUNT) {
        setI(i + 1);
        setLevel(0);
        setOptions(stationOptions(cards[i + 1], STATION_POOL));
      } else onDone();
    }, 1900);
  }

  function zoomOut() {
    if (level >= 2) return;
    sfx.tap();
    setLevel(level + 1);
    say(level === 0 ? 'Hier, jetzt siehst du ein bisschen mehr.' : 'Jetzt siehst du alles!');
  }

  const place = places[i];
  return (
    <div class="pz pz-stationen">
      <div class="pz-steps">
        {Array.from({ length: STATION_COUNT }, (_, k) => (
          <span key={k} class={k < i ? 'done' : k === i ? 'now' : ''}>
            {k + 1}
          </span>
        ))}
      </div>
      <div class="station-top">
        <div class="lupe-view" key={`${i}-${level}`}>
          {place ? (
            <PlaceView id={place} viewBox={cropBox(tag, i, level)} class="lupe-pic" />
          ) : (
            <span class="lupe-empty">?</span>
          )}
          <span class="lupe-handle" aria-hidden="true" />
        </div>
        {level < 2 && (
          <button class="round-btn lupe-tipp" onClick={zoomOut} aria-label="Lupe weiter weg halten">
            <IconLupe size={30} />
            <span>−</span>
          </button>
        )}
      </div>
      <div class={`station-options ${pause ? 'is-paused' : ''}`}>
        {options.map((s, k) => (
          <button
            key={`${i}-${k}-${s.animal}`}
            class={`pz-choice suspect ${wrong === k ? 'wiggle' : ''} ${right === k ? 'caught' : ''} ${right !== null && right !== k ? 'faded' : ''}`}
            onClick={() => choose(k)}
            aria-label={`Karte ${k + 1}`}
          >
            <Animal id={s.animal} outfit={s.outfit} size="100%" />
          </button>
        ))}
      </div>
    </div>
  );
}
