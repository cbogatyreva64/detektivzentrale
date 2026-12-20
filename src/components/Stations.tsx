import { useEffect, useState } from 'preact/hooks';
import { cropBox, pick, seeded, stationDigits, STATION_COUNT } from '../lib/puzzles';
import { sfx } from '../lib/sounds';
import { IconLupe } from './Icons';
import { PLACES, PlaceView } from './Places';
import type { PuzzleProps } from './Puzzles';

/** Vorschlag für die drei Stationen, falls im Elternbereich nichts gewählt wurde. */
export function defaultStations(tag: number): string[] {
  return pick(
    PLACES.map((p) => p.id),
    STATION_COUNT,
    seeded(tag * 13),
  );
}

/**
 * App + Wohnung: Die Lupe zeigt nur einen Ausschnitt eines Ortes. Dort klebt ein Zettel mit einer Zahl.
 * Zurück am iPad tippt er die Zahl ein.
 */
export function StationHunt({
  tag,
  places,
  say,
  onDone,
}: Pick<PuzzleProps, 'say' | 'onDone'> & { tag: number; places: string[] }) {
  const digits = stationDigits(tag);
  const [i, setI] = useState(0);
  const [level, setLevel] = useState(0);
  const [pause, setPause] = useState(false);
  const [right, setRight] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);

  useEffect(() => {
    say(
      i === 0
        ? 'Jetzt geht es auf Spurensuche in der Wohnung! Schau durch die Lupe: Wo ist das? Lauf hin! Dort klebt ein Zettel mit einer Zahl. Merk sie dir und tippe sie hier ein.'
        : `Station ${i + 1}! Wo ist das? Lauf hin und such den Zettel mit der Zahl.`,
      { important: true },
    );
  }, [i]);

  function choose(n: number) {
    if (pause || right !== null) return;
    if (n !== digits[i]) {
      sfx.wrong();
      setWrong(n);
      setPause(true);
      say('Nein, das ist nicht die Zahl vom Zettel. Lauf nochmal hin und schau nach!');
      window.setTimeout(() => {
        setWrong(null);
        setPause(false);
      }, 3500);
      return;
    }
    sfx.right();
    setRight(n);
    say(i + 1 < STATION_COUNT ? `Richtig! Station ${i + 1} geschafft!` : 'Richtig! Alle Stationen geschafft!', {
      important: true,
    });
    window.setTimeout(() => {
      setRight(null);
      if (i + 1 < STATION_COUNT) {
        setI(i + 1);
        setLevel(0);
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
      <div class={`station-pad ${pause ? 'is-paused' : ''}`}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button
            key={n}
            class={`pad-key ${wrong === n ? 'wiggle' : ''} ${right === n ? 'caught' : ''}`}
            onClick={() => choose(n)}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
