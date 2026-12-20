import { useEffect, useState } from 'preact/hooks';
import { makeTrackRounds, type TrackRound } from '../lib/puzzles';
import { sfx } from '../lib/sounds';
import { ANIMAL_IDS, ANIMALS, Animal, type AnimalId } from './Animals';
import type { PuzzleProps } from './Puzzles';

const W = 3.2;
const line = { fill: 'none', stroke: 'currentColor', 'stroke-width': W, 'stroke-linecap': 'round' } as const;

/** Ein Fußabdruck im Raster 40×40, Zehen zeigen nach oben. */
function printShape(id: AnimalId) {
  switch (id) {
    case 'elefant':
      return (
        <g>
          <circle cx="20" cy="23" r="14" />
          {[9, 16, 24, 31].map((x) => (
            <ellipse key={x} cx={x} cy={x === 9 || x === 31 ? 10 : 6.5} rx="3.2" ry="2.4" />
          ))}
        </g>
      );
    case 'flink':
      return (
        <g>
          <path d="M12 31 Q20 18 28 31 Q20 36 12 31Z" />
          <ellipse cx="12.5" cy="19" rx="2.8" ry="3.8" />
          <ellipse cx="17.5" cy="12" rx="2.8" ry="4" />
          <ellipse cx="22.5" cy="12" rx="2.8" ry="4" />
          <ellipse cx="27.5" cy="19" rx="2.8" ry="3.8" />
        </g>
      );
    case 'brummel':
      return (
        <g>
          <ellipse cx="20" cy="27" rx="9" ry="6.5" />
          <g {...line} stroke-width={4}>
            <path d="M13 24 L6 15" />
            <path d="M16 21 L13 8" />
            <path d="M20 20 L20 5" />
            <path d="M24 21 L27 8" />
            <path d="M27 24 L34 15" />
          </g>
        </g>
      );
    case 'affe':
      return (
        <g>
          <rect x="13" y="17" width="15" height="18" rx="5" />
          <g {...line} stroke-width={3.6}>
            <path d="M15 18 L14.5 6" />
            <path d="M19 18 L19 4.5" />
            <path d="M23 18 L23.5 5" />
            <path d="M26.5 19 L28.5 8" />
            <path d="M14 29 L5 23" />
          </g>
        </g>
      );
    case 'eule':
      return (
        <g>
          <circle cx="20" cy="21" r="3.2" />
          <g {...line}>
            <path d="M20 21 L11 5" />
            <path d="M20 21 L29 5" />
            <path d="M20 21 L12 36" />
            <path d="M20 21 L28 36" />
          </g>
        </g>
      );
    case 'tukan':
      return (
        <g>
          <circle cx="20" cy="25" r="3" />
          <g {...line}>
            <path d="M20 25 L20 4" />
            <path d="M20 25 L7 10" />
            <path d="M20 25 L33 10" />
            <path d="M20 25 L20 37" />
          </g>
        </g>
      );
    case 'faultier':
      return (
        <g>
          <ellipse cx="20" cy="30" rx="6.5" ry="5" />
          <g {...line} stroke-width={3}>
            <path d="M15 26 Q11 16 13 5" />
            <path d="M20 25 Q19 14 22 3" />
            <path d="M25 26 Q28 16 30 6" />
          </g>
        </g>
      );
    case 'krokodil':
      return (
        <g>
          <circle cx="20" cy="27" r="5.5" />
          <g {...line} stroke-width={2.6}>
            {[-160, -120, -90, -60, -20].map((a) => {
              const r = (a * Math.PI) / 180;
              return <path key={a} d={`M20 27 L${20 + Math.cos(r) * 15} ${27 + Math.sin(r) * 15}`} />;
            })}
          </g>
          {[-160, -120, -90, -60, -20].map((a) => {
            const r = (a * Math.PI) / 180;
            return <circle key={a} cx={20 + Math.cos(r) * 15} cy={27 + Math.sin(r) * 15} r="2.2" />;
          })}
        </g>
      );
    case 'frosch':
      return (
        <g>
          <ellipse cx="20" cy="32" rx="4" ry="3" />
          <g {...line} stroke-width={1.8}>
            <path d="M20 31 L8 13" />
            <path d="M20 31 L15 6" />
            <path d="M20 31 L25 6" />
            <path d="M20 31 L32 13" />
          </g>
          <circle cx="8" cy="13" r="3" />
          <circle cx="15" cy="6" r="3" />
          <circle cx="25" cy="6" r="3" />
          <circle cx="32" cy="13" r="3" />
        </g>
      );
  }
}

export function Footprint({ id, size = 40 }: { id: AnimalId; size?: number | string }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} class="footprint" fill="currentColor" aria-hidden="true">
      {printShape(id)}
    </svg>
  );
}

interface Trail {
  id: AnimalId;
  from: [number, number];
  to: [number, number];
}

/** Spuren quer durch den Schlamm, bei mehreren Tieren überkreuzt. */
function makeTrails(walkers: AnimalId[]): Trail[] {
  const n = walkers.length;
  const ys = n === 1 ? [70] : n === 2 ? [55, 185] : [45, 120, 195];
  const ends = n === 1 ? [175] : [...ys].reverse();
  return walkers.map((id, k) => {
    const ltr = Math.random() < 0.5;
    const a: [number, number] = [20, ys[k]];
    const b: [number, number] = [380, ends[k]];
    return { id, from: ltr ? a : b, to: ltr ? b : a };
  });
}

function TrailPrints({ t }: { t: Trail }) {
  const [x0, y0] = t.from;
  const [x1, y1] = t.to;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  const steps = 6;
  return (
    <g>
      {t.id === 'krokodil' && <path d={`M${x0} ${y0} L${x1} ${y1}`} class="tail-drag" stroke-dasharray="14 6" />}
      {Array.from({ length: steps }, (_, i) => {
        const p = 0.06 + (0.88 * i) / (steps - 1);
        const side = i % 2 ? 1 : -1;
        const x = x0 + dx * p + nx * side * 13;
        const y = y0 + dy * p + ny * side * 13;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${deg + side * 6}) scale(0.95) translate(-20 -20)`}>
            {printShape(t.id)}
          </g>
        );
      })}
    </g>
  );
}

/** Wer ist durch den Schlamm gelaufen? Spurenbuch vergleichen – zuletzt aus dem Gedächtnis. */
export function Fussspuren({ onDone, say }: PuzzleProps) {
  const [rounds] = useState<TrackRound[]>(() => makeTrackRounds(ANIMAL_IDS));
  const [i, setI] = useState(0);
  const r = rounds[i];
  const [trails, setTrails] = useState(() => makeTrails(rounds[0].walkers));
  const [found, setFound] = useState<AnimalId[]>([]);
  const [wrong, setWrong] = useState<AnimalId | null>(null);
  const [peek, setPeek] = useState(false);
  const [lock, setLock] = useState(false);

  useEffect(() => {
    if (i === 1) say('Oh! Hier sind zwei Tiere durch den Schlamm gelaufen. Finde beide!', { important: true });
    if (i === 2)
      say(
        'Jetzt wird es schwer: drei Spuren, und das Spurenbuch ist zugeklappt! Tipp auf das Buch, dann darfst du ganz kurz hineinschauen.',
        { important: true },
      );
  }, [i]);

  function choose(a: AnimalId) {
    if (lock || found.includes(a)) return;
    if (!r.walkers.includes(a)) {
      sfx.wrong();
      setWrong(a);
      setLock(true);
      say(`Nein, ${ANIMALS[a].der} war das nicht. Vergleiche die Zehen ganz genau!`);
      window.setTimeout(() => {
        setWrong(null);
        setLock(false);
      }, 1500);
      return;
    }
    sfx.right();
    const next = [...found, a];
    setFound(next);
    if (next.length < r.walkers.length) {
      say(`Ja, ${ANIMALS[a].der}! Und wer noch?`, { important: true });
      return;
    }
    setLock(true);
    say(r.walkers.length === 1 ? `Richtig, das war ${ANIMALS[a].der}!` : 'Richtig, alle gefunden!', {
      important: true,
    });
    window.setTimeout(() => {
      if (i + 1 < rounds.length) {
        setI(i + 1);
        setTrails(makeTrails(rounds[i + 1].walkers));
        setFound([]);
        setPeek(false);
        setLock(false);
      } else onDone();
    }, 1800);
  }

  function openBook() {
    if (peek) return;
    sfx.tap();
    setPeek(true);
    window.setTimeout(() => setPeek(false), 3000);
  }

  const showPrints = !r.hidden || peek;
  return (
    <div class="pz pz-tracks">
      <div class="pz-dots">
        {rounds.map((_, k) => (
          <span key={k} class={k < i ? 'done' : k === i ? 'now' : ''} />
        ))}
      </div>
      <svg viewBox="0 0 400 240" class="tracks-scene" key={i}>
        <rect x="0" y="0" width="400" height="240" rx="18" class="mud" />
        {[
          [60, 30, 26],
          [330, 210, 34],
          [200, 120, 50],
          [110, 200, 22],
          [300, 40, 20],
        ].map(([x, y, r2], k) => (
          <ellipse key={k} cx={x} cy={y} rx={r2} ry={r2 * 0.45} class="puddle" />
        ))}
        <g class="prints">
          {trails.map((t) => (
            <TrailPrints key={t.id} t={t} />
          ))}
        </g>
      </svg>
      <div class="track-book-head">
        <span>{r.walkers.length === 1 ? 'Wer war das?' : `${found.length} von ${r.walkers.length} gefunden`}</span>
        {r.hidden && (
          <button class={`p-btn book-btn ${peek ? 'open' : ''}`} onClick={openBook} aria-label="Spurenbuch aufmachen">
            📖 Spurenbuch
          </button>
        )}
      </div>
      <div class="track-book">
        {r.book.map((a) => (
          <button
            key={`${i}-${a}`}
            class={`pz-choice track-pick ${wrong === a ? 'wiggle' : ''} ${found.includes(a) ? 'caught' : ''}`}
            onClick={() => choose(a)}
            aria-label={ANIMALS[a].name}
          >
            <Animal id={a} size="100%" />
            <span class="track-print">{showPrints ? <Footprint id={a} size="100%" /> : '?'}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
