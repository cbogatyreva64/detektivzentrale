import { useEffect, useRef, useState } from 'preact/hooks';
import { konflikte, makeSudoku } from '../lib/geheim';
import { sfx } from '../lib/sounds';
import { Animal, type AnimalId } from './Animals';
import { IconPlay } from './Icons';
import type { PuzzleProps } from './Puzzles';

const SUDOKU_TIERE: AnimalId[] = ['flink', 'frosch', 'tukan', 'elefant'];

/** Jedes Tier nur einmal pro Reihe, Spalte und Kasten. Geprüft wird erst, wenn alles voll ist. */
export function TierSudoku({ onDone, say, blanks = 7 }: PuzzleProps & { blanks?: number }) {
  const [start] = useState(() => makeSudoku(blanks));
  const [grid, setGrid] = useState(start);
  const [sel, setSel] = useState(() => start.indexOf(null));
  const [bad, setBad] = useState<Set<number>>(new Set());
  const [done, setDone] = useState(false);

  useEffect(() => {
    say(
      'Tier-Sudoku! In jeder Reihe, in jeder Spalte und in jedem dicken Kasten darf jedes Tier nur ein einziges Mal wohnen. Tippe auf ein leeres Feld und dann auf das Tier, das dort wohnt.',
      { important: true },
    );
  }, []);

  function put(v: number) {
    if (done || sel < 0) return;
    sfx.tap();
    const g = [...grid];
    g[sel] = v;
    setGrid(g);
    setBad(new Set());
    const next = g.indexOf(null);
    if (next >= 0) {
      setSel(next);
      return;
    }
    const k = konflikte(g);
    if (k.size) {
      sfx.wrong();
      setBad(k);
      say('Fast! Die roten Tiere wohnen doppelt. Tippe auf ein Feld und tausche das Tier aus.', { important: true });
      return;
    }
    setDone(true);
    setSel(-1);
    sfx.right();
    say('Richtig! Jedes Tier hat sein Zuhause gefunden.', { important: true });
    window.setTimeout(onDone, 2200);
  }

  return (
    <div class="pz pz-sudoku">
      <div class="sudoku">
        {grid.map((v, k) => (
          <button
            key={k}
            class={`sud-cell ${start[k] !== null ? 'fix' : ''} ${sel === k ? 'sel' : ''} ${bad.has(k) ? 'bad' : ''}`}
            disabled={start[k] !== null || done}
            onClick={() => {
              sfx.tap();
              setSel(k);
            }}
            aria-label={`Feld ${k + 1}`}
          >
            {v !== null && <Animal id={SUDOKU_TIERE[v]} size="100%" />}
          </button>
        ))}
      </div>
      <div class="sud-pick">
        {SUDOKU_TIERE.map((a, v) => (
          <button key={a} class="pz-choice" onClick={() => put(v)} aria-label={`Tier ${v + 1}`}>
            <Animal id={a} size="100%" />
          </button>
        ))}
      </div>
    </div>
  );
}

const FOLGE_TIERE: AnimalId[] = ['flink', 'krokodil', 'affe', 'brummel', 'tukan', 'elefant'];

function neueFolge(n: number): number[] {
  const out: number[] = [];
  while (out.length < n) {
    const v = Math.floor(Math.random() * FOLGE_TIERE.length);
    if (v !== out[out.length - 1]) out.push(v);
  }
  return out;
}

/** Tiere leuchten nacheinander auf – in derselben Reihenfolge antippen. */
export function MerkFolge({ onDone, say, laengen = [3, 4, 5] }: PuzzleProps & { laengen?: number[] }) {
  const [list] = useState(() => laengen.map(neueFolge));
  const [i, setI] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [phase, setPhase] = useState<'bereit' | 'zeigen' | 'tippen' | 'pause'>('bereit');
  const [at, setAt] = useState(0);
  const alive = useRef(true);
  useEffect(() => {
    say(
      'Das Alarm-Schloss! Drück auf den blauen Knopf. Die Tiere leuchten nacheinander auf. Merk dir die Reihenfolge und tippe sie genauso nach!',
      { important: true },
    );
    return () => void (alive.current = false);
  }, []);
  const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

  async function show() {
    setPhase('zeigen');
    setAt(0);
    await wait(500);
    for (const v of list[i]) {
      if (!alive.current) return;
      setLit(v);
      sfx.tap();
      await wait(750);
      setLit(null);
      await wait(250);
    }
    if (alive.current) setPhase('tippen');
  }

  async function tapAnimal(v: number) {
    // Tier angetippt, bevor es losging: einfach starten, statt nichts zu tun
    if (phase === 'bereit') return void show();
    if (phase !== 'tippen') return;
    if (v !== list[i][at]) {
      sfx.wrong();
      setPhase('pause');
      say('Hoppla, das war die falsche Reihenfolge. Schau dir das Leuchten noch einmal an!');
      await wait(1500);
      if (alive.current) setPhase('bereit');
      return;
    }
    sfx.tap();
    setLit(v);
    window.setTimeout(() => setLit(null), 250);
    if (at + 1 < list[i].length) {
      setAt(at + 1);
      return;
    }
    setPhase('pause');
    sfx.right();
    const last = i + 1 === list.length;
    say(last ? 'Richtig! Das Alarm-Schloss ist aus.' : 'Richtig! Jetzt wird die Reihe länger.', { important: true });
    await wait(1900);
    if (!alive.current) return;
    if (last) onDone();
    else {
      setI(i + 1);
      setPhase('bereit');
    }
  }

  return (
    <div class="pz pz-folge">
      <div class="pz-dots">
        {list.map((_, k) => (
          <span key={k} class={k < i ? 'done' : k === i ? 'now' : ''} />
        ))}
      </div>
      <div class="folge-buehne">
        <div class="folge-steuer">
          <button
            class={`big-btn folge-start ${phase === 'bereit' ? 'puls' : ''}`}
            disabled={phase !== 'bereit'}
            onClick={() => void show()}
            aria-label="Start"
          >
            {phase === 'bereit' ? <IconPlay size={48} /> : <span>{phase === 'tippen' ? '👆' : '👀'}</span>}
          </button>
          <div class="folge-punkte">
            {list[i].map((_, n) => (
              <span key={n} class={phase === 'tippen' && n < at ? 'an' : ''} />
            ))}
          </div>
        </div>
        <div class={`folge-grid ${phase === 'zeigen' ? 'wartet' : ''}`}>
          {FOLGE_TIERE.map((a, v) => (
            <button
              key={a}
              class={`pz-choice ${lit === v ? 'lit' : ''}`}
              onClick={() => void tapAnimal(v)}
              aria-label={a}
            >
              <Animal id={a} size="100%" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
