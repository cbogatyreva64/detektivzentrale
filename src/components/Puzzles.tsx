import { useEffect, useRef, useState } from 'preact/hooks';
import type { FundTyp } from '../lib/days';
import {
  clueText,
  hitSpot,
  isPair,
  makeLineup,
  makeMemory,
  makeShadowRounds,
  makeTangle,
  matches,
  pick,
  tangleAnswer,
  type Clue,
  type Spot,
} from '../lib/puzzles';
import { sfx } from '../lib/sounds';
import { ANIMAL_IDS, ANIMALS, Animal, BowShape, GlassesShape, HatShape, TEAM, type AnimalId } from './Animals';
import { FundIcon, IconLupe } from './Icons';

export interface PuzzleProps {
  onDone: () => void;
  /** important: wird sicher gesagt; sonst kurze Rückmeldung, die veralten darf. append: an die Sprechblase anhängen */
  say: (text: string, opts?: { important?: boolean; append?: boolean }) => void;
  rounds?: number;
  typ?: FundTyp;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Kurz wackeln lassen, wenn etwas falsch angetippt wurde. */
function useWrong(): [string | number | null, (k: string | number) => void] {
  const [wrong, setWrong] = useState<string | number | null>(null);
  return [
    wrong,
    (k) => {
      sfx.wrong();
      setWrong(k);
      window.setTimeout(() => setWrong(null), 550);
    },
  ];
}

function Dots({ n, at }: { n: number; at: number }) {
  if (n < 2) return null;
  return (
    <div class="pz-dots" aria-label={`Runde ${at + 1} von ${n}`}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} class={i < at ? 'done' : i === at ? 'now' : ''} />
      ))}
    </div>
  );
}

/* ================= Schatten ================= */

export function Schatten({ onDone, say, rounds = 4, culprit }: PuzzleProps & { culprit?: AnimalId }) {
  const [list] = useState(() => makeShadowRounds(ANIMAL_IDS, rounds, 4, Math.random, culprit));
  const [i, setI] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [wrong, setWrong] = useWrong();
  const r = list[i];

  function choose(a: AnimalId) {
    if (reveal) return;
    if (a !== r.target) {
      setWrong(a);
      say('Hmm, das passt nicht. Schau dir die Ohren genau an!');
      return;
    }
    sfx.right();
    setReveal(true);
    say(`Richtig! Das war ${ANIMALS[a].der}!`, { important: true });
    window.setTimeout(() => {
      setReveal(false);
      if (i + 1 < list.length) {
        setI(i + 1);
        say(
          culprit && i + 2 === list.length
            ? 'Und jetzt der letzte Schatten: Das ist der Dieb! Wer ist es?'
            : 'Und wer versteckt sich hier?',
          { important: true },
        );
      } else onDone();
    }, 1700);
  }

  return (
    <div class="pz pz-schatten">
      <Dots n={list.length} at={i} />
      <div class={`shadow-stage ${reveal ? 'lit' : ''}`}>
        <Animal key={`${i}-${reveal}`} id={r.target} shadow={!reveal} size="100%" class="shadow-pic" />
      </div>
      <div class="pz-choices">
        {r.options.map((a) => (
          <button
            key={`${i}-${a}`}
            class={`pz-choice ${wrong === a ? 'wiggle' : ''}`}
            onClick={() => choose(a)}
            aria-label={ANIMALS[a].name}
          >
            <Animal id={a} size="100%" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ================= Verknotete Spuren ================= */

const LINE_COLORS = ['#ff3b5c', '#2ee6d6', '#ffd23f', '#7cff6b', '#ff9f1c'];

export function Spuren({ onDone, say, rounds = 3, typ = 'lego' }: PuzzleProps) {
  const n = 5;
  const [list] = useState(() =>
    Array.from({ length: rounds }, () => ({
      tangle: makeTangle(n),
      animals: pick(ANIMAL_IDS, n),
    })),
  );
  const [i, setI] = useState(0);
  const [solvedLine, setSolvedLine] = useState<number | null>(null);
  const [wrong, setWrong] = useWrong();
  const { tangle, animals } = list[i];
  const answer = tangleAnswer(tangle);
  const W = n * 100;

  function choose(k: number) {
    if (solvedLine !== null) return;
    if (k !== answer) {
      setWrong(k);
      say('Nein, diese Spur führt woanders hin. Fahr sie mit dem Finger nach!');
      return;
    }
    sfx.right();
    setSolvedLine(k);
    say(`Super! ${cap(ANIMALS[animals[k]].der)} hat den Weg gefunden!`, { important: true });
    window.setTimeout(() => {
      setSolvedLine(null);
      if (i + 1 < list.length) {
        setI(i + 1);
        say('Noch einmal! Welches Tier kommt beim Fund an?', { important: true });
      } else onDone();
    }, 1900);
  }

  return (
    <div class="pz pz-spuren">
      <Dots n={list.length} at={i} />
      <div class="tangle">
        <div class="tangle-row" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
          {animals.map((a, k) => (
            <button
              key={`${i}-${a}`}
              class={`pz-choice small ${wrong === k ? 'wiggle' : ''}`}
              style={{ borderColor: LINE_COLORS[k] }}
              onClick={() => choose(k)}
              aria-label={ANIMALS[a].name}
            >
              <Animal id={a} size="100%" />
            </button>
          ))}
        </div>
        <svg class="tangle-lines" viewBox={`0 0 ${W} 300`} preserveAspectRatio="none" aria-hidden="true">
          {tangle.ends.map((e, k) => {
            const xs = k * 100 + 50;
            const xe = e * 100 + 50;
            const xm = tangle.mids[k] * W;
            const d = `M${xs} 0 C${xs} 90 ${xm} 60 ${xm} 150 C${xm} 240 ${xe} 210 ${xe} 300`;
            const dim = solvedLine !== null && solvedLine !== k;
            return (
              <path
                key={k}
                d={d}
                fill="none"
                stroke={LINE_COLORS[k]}
                stroke-width={solvedLine === k ? 12 : 7}
                stroke-linecap="round"
                vector-effect="non-scaling-stroke"
                opacity={dim ? 0.15 : 1}
              />
            );
          })}
        </svg>
        <div class="tangle-row goals" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
          {Array.from({ length: n }, (_, k) => (
            <div key={k} class={`tangle-goal ${k === tangle.goal ? 'has' : ''}`}>
              {k === tangle.goal ? <FundIcon typ={typ} size="70%" /> : <span class="empty" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ================= Verdächtige ================= */

function ClueIcon({ c }: { c: Clue }) {
  const yes = c.kind === 'bow' || c.has;
  return (
    <div class={`clue ${yes ? 'yes' : 'no'}`}>
      <svg viewBox="0 0 60 40" stroke="#1b1b1b" stroke-width="3" stroke-linejoin="round" aria-hidden="true">
        {c.kind === 'hat' && (
          <g transform="translate(-20 18)">
            <HatShape y={8} />
          </g>
        )}
        {c.kind === 'glasses' && (
          <g transform="translate(-20 -30)">
            <GlassesShape y={50} />
          </g>
        )}
        {c.kind === 'bow' && (
          <g transform="translate(-20 0)">
            <BowShape y={20} color={c.color} />
          </g>
        )}
      </svg>
      <span class="clue-mark">{yes ? '✓' : '✗'}</span>
    </div>
  );
}

/** Das Agenten-Team ist nie verdächtig. */
const SUSPECT_POOL = ANIMAL_IDS.filter((a) => !TEAM.includes(a));

export function Verdaechtige({ onDone, say, rounds = 3 }: PuzzleProps) {
  // erste Runde zwei Hinweise, danach drei
  const [list] = useState(() => Array.from({ length: rounds }, () => makeLineup(SUSPECT_POOL, 6, 3)));
  const [i, setI] = useState(0);
  const [caught, setCaught] = useState(false);
  const [wrong, setWrong] = useWrong();
  const l = list[i];

  useEffect(() => {
    const text = l.clues.map(clueText).join(' ');
    // erste Runde: Hinweise nach der Einleitung anhängen
    say(i === 0 ? `Hör gut zu! ${text}` : `Ein neuer Fall! ${text}`, { important: true, append: i === 0 });
  }, [i]);

  function choose(k: number) {
    if (caught) return;
    if (k !== l.thief) {
      setWrong(k);
      const miss = l.clues.find((c) => !matches(l.suspects[k], c));
      say(miss ? `Nein! ${clueText(miss)}` : 'Schau nochmal genau hin!');
      return;
    }
    sfx.right();
    setCaught(true);
    say(`Erwischt! ${cap(ANIMALS[l.suspects[k].animal].der)} war es!`, { important: true });
    window.setTimeout(() => {
      setCaught(false);
      if (i + 1 < list.length) setI(i + 1);
      else onDone();
    }, 2000);
  }

  return (
    <div class="pz pz-verdaechtige">
      <Dots n={list.length} at={i} />
      <div class="clue-card">
        <span class="clue-title">Der Dieb:</span>
        {l.clues.map((c, k) => (
          <ClueIcon key={`${i}-${k}`} c={c} />
        ))}
      </div>
      <div class="lineup">
        {l.suspects.map((s, k) => (
          <button
            key={`${i}-${k}`}
            class={`pz-choice suspect ${wrong === k ? 'wiggle' : ''} ${caught && k === l.thief ? 'caught' : ''} ${caught && k !== l.thief ? 'faded' : ''}`}
            onClick={() => choose(k)}
            aria-label={ANIMALS[s.animal].name}
          >
            <Animal id={s.animal} outfit={s.outfit} size="100%" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ================= Unterschiede ================= */

export const SPOTS: Spot[] = [
  { id: 'mond', x: 28, y: 22, r: 13 },
  { id: 'fahne', x: 89, y: 24, r: 11 },
  { id: 'kokosnuss', x: 133, y: 48, r: 12 },
  { id: 'blume', x: 18, y: 90, r: 11 },
  { id: 'flink', x: 54, y: 86, r: 14 },
];

/** Ein Tier aus der Agentur, klein in eine Szene gesetzt */
function Mini({
  id,
  x,
  y,
  w,
  glasses = false,
  hat = false,
}: {
  id: AnimalId;
  x: number;
  y: number;
  w: number;
  glasses?: boolean;
  hat?: boolean;
}) {
  const a = ANIMALS[id];
  return (
    <svg x={x} y={y} width={w} height={w * 1.18} viewBox="0 -12 100 118">
      <g stroke-width="3">
        {a.outline(a.color)}
        {a.face()}
        {glasses && <GlassesShape y={a.eyeY} />}
        {hat && <HatShape y={a.top} />}
      </g>
    </svg>
  );
}

/** Die Dschungel-Insel der Tier-Agentur in der Abenddämmerung */
function Island({ b }: { b: boolean }) {
  return (
    <g stroke="#1b1b1b" stroke-width="1.6" stroke-linejoin="round">
      <defs>
        <linearGradient id="insel-himmel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3b2a7a" />
          <stop offset="0.6" stop-color="#9b4f9e" />
          <stop offset="1" stop-color="#f49ac1" />
        </linearGradient>
      </defs>
      <rect width="160" height="120" fill="url(#insel-himmel)" stroke="none" />
      {[
        [60, 12],
        [110, 16],
        [148, 8],
        [70, 34],
        [8, 44],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="1.1" fill="#fff" stroke="none" />
      ))}
      {!b && (
        <g stroke="none">
          <path d="M30 14 A8 8 0 1 0 36 28 A6.5 6.5 0 1 1 30 14 Z" fill="#fff3b0" />
        </g>
      )}
      {/* Meer und Insel */}
      <rect x="0" y="76" width="160" height="16" fill="#2ec4c9" stroke="none" />
      <path d="M6 82 q4 -3 8 0 M40 80 q4 -3 8 0 M112 84 q4 -3 8 0" fill="none" stroke="#bff6f7" stroke-width="1.2" />
      <path d="M0 94 Q40 84 80 90 Q120 96 160 88 V120 H0 Z" fill="#3f9e5a" />
      {/* Baumhaus auf Stelzen mit Fahne */}
      <path d="M74 62 V90 M96 62 V90" stroke-width="2.6" />
      <rect x="70" y="60" width="30" height="4" fill="#8b5a2b" />
      <rect x="73" y="46" width="24" height="14" fill="#c98a4b" />
      <rect x="81" y="50" width="8" height="10" fill="#5a3a1f" />
      <path d="M68 48 L85 32 L102 48 Z" fill="#ffd23f" />
      <path d="M85 32 V18" stroke-width="1.8" />
      <path d="M85 18 L96 22 L85 26 Z" fill={b ? '#2ee6d6' : '#ff3b5c'} />
      {/* Palme mit Kokosnüssen */}
      <path d="M128 102 Q124 72 134 46" fill="none" stroke="#7a4b2e" stroke-width="5" />
      {[-60, -20, 20, 60, 160].map((r) => (
        <ellipse
          key={r}
          cx="134"
          cy="42"
          rx="16"
          ry="4.5"
          fill="#2f9e5a"
          transform={`rotate(${r} 134 42) translate(12 0)`}
        />
      ))}
      {!b && <circle cx="129" cy="48" r="3.2" fill="#6b3f1f" />}
      <circle cx="136" cy="49" r="3.2" fill="#6b3f1f" />
      <circle cx="132" cy="53" r="3.2" fill="#6b3f1f" />
      {/* Busch mit Blume */}
      <circle cx="10" cy="100" r="10" fill="#2f8a4a" />
      <circle cx="24" cy="102" r="9" fill="#2f8a4a" />
      <g stroke="none" fill={b ? '#ffd23f' : '#ff5fa2'}>
        {[0, 72, 144, 216, 288].map((r) => (
          <circle key={r} cx="18" cy="86" r="2.8" transform={`rotate(${r} 18 90)`} />
        ))}
      </g>
      <circle cx="18" cy="90" r="2" fill="#fff" stroke="none" />
      {/* Das Agenten-Team */}
      <Mini id="flink" x={38} y={66} w={32} glasses={b} hat />
      <Mini id="brummel" x={100} y={70} w={26} />
    </g>
  );
}

export function Unterschiede({ onDone, say }: PuzzleProps) {
  const [found, setFound] = useState<Set<string>>(new Set());
  const [miss, setMiss] = useState<{ x: number; y: number; n: number } | null>(null);
  const done = useRef(false);

  function tap(e: MouseEvent) {
    if (done.current) return;
    const svg = e.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 160;
    const y = ((e.clientY - rect.top) / rect.height) * 120;
    const hit = hitSpot(SPOTS, found, x, y);
    if (!hit) {
      sfx.tap();
      setMiss({ x, y, n: Date.now() });
      return;
    }
    const next = new Set(found).add(hit.id);
    setFound(next);
    sfx.right();
    const left = SPOTS.length - next.size;
    if (left === 0) {
      done.current = true;
      say('Du hast alle Unterschiede gefunden!', { important: true });
      window.setTimeout(onDone, 1500);
    } else say(left === 1 ? 'Super! Nur noch einer!' : `Super! Noch ${left}.`);
  }

  const pic = (b: boolean) => (
    <svg class="diff-pic" viewBox="0 0 160 120" onClick={tap} role="img" aria-label={b ? 'Bild 2' : 'Bild 1'}>
      <Island b={b} />
      {SPOTS.filter((s) => found.has(s.id)).map((s) => (
        <circle
          key={s.id}
          cx={s.x}
          cy={s.y}
          r={s.r - 2}
          fill="none"
          stroke="#e23a3a"
          stroke-width="3"
          class="diff-ring"
        />
      ))}
      {miss && (
        <circle
          key={miss.n}
          cx={miss.x}
          cy={miss.y}
          r="5"
          fill="none"
          stroke="#888"
          stroke-width="1.5"
          class="diff-miss"
        />
      )}
    </svg>
  );

  return (
    <div class="pz pz-unterschiede">
      <div class="diff-count" aria-label={`${found.size} von ${SPOTS.length} gefunden`}>
        {SPOTS.map((s, k) => (
          <span key={s.id} class={k < found.size ? 'on' : ''}>
            <IconLupe size={30} />
          </span>
        ))}
      </div>
      <div class="diff-pics">
        {pic(false)}
        {pic(true)}
      </div>
    </div>
  );
}

/* ================= Memory ================= */

export function Memory({ onDone, say }: PuzzleProps) {
  const [cards] = useState(() => makeMemory(pick(ANIMAL_IDS, 8)));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const busy = useRef(false);

  function flip(k: number) {
    if (busy.current || open.includes(k) || matched.has(k)) return;
    sfx.tap();
    const now = [...open, k];
    setOpen(now);
    if (now.length < 2) return;
    busy.current = true;
    const [a, b] = now;
    if (isPair(cards, a, b)) {
      const m = new Set(matched).add(a).add(b);
      window.setTimeout(() => {
        sfx.right();
        say(cap(ANIMALS[cards[a].animal].der) + '!');
        setMatched(m);
        setOpen([]);
        busy.current = false;
        if (m.size === cards.length) window.setTimeout(onDone, 1200);
      }, 450);
    } else {
      window.setTimeout(() => {
        setOpen([]);
        busy.current = false;
      }, 1100);
    }
  }

  return (
    <div class="pz pz-memory">
      <div class="mem-grid">
        {cards.map((c, k) => {
          const up = open.includes(k) || matched.has(k);
          return (
            <button
              key={c.key}
              class={`mem-card ${up ? 'up' : ''} ${matched.has(k) ? 'matched' : ''}`}
              onClick={() => flip(k)}
              aria-label={up ? ANIMALS[c.animal].name : 'verdeckte Karte'}
            >
              {up ? <Animal id={c.animal} size="100%" /> : <IconLupe size="55%" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
