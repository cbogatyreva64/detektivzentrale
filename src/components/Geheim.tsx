import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { FundTyp } from '../lib/days';
import { ANLAUT, LETTERS, VERSTECKE, ZETTEL, auswahl, tastatur, teile, zettel } from '../lib/geheim';
import { cropBox, pick, shuffle } from '../lib/puzzles';
import { sfx } from '../lib/sounds';
import { speak, stopSpeaking } from '../lib/speech';
import { updateSetting, useAppState } from '../store';
import { Animal } from './Animals';
import { IconLupe, IconPlay } from './Icons';
import { MerkFolge, TierSudoku } from './Knobel';
import { PlaceView } from './Places';
import { Eule } from './PuzzleHost';
import { Memory, Verdaechtige, type PuzzleProps } from './Puzzles';
import { Zeichen } from './Zeichen';

/* Schritte: 0 Einleitung, dann je Zettel Rätsel / Zettel abschreiben / entziffern, dann ordnen, dann Schloss. */
export const SCHRITT_ORDNEN = 1 + ZETTEL * 3;
export const SCHRITT_SCHLOSS = SCHRITT_ORDNEN + 1;

const INTRO: Record<number, string> = {
  23: 'Hallo Detektiv! Das ist ein richtig schwerer Fall. Der Dieb hat eine Nachricht in Geheimschrift geschrieben und auf drei Zettel verteilt. Löse die Rätsel, finde die Zettel und knacke die Geheimschrift! Sie verrät dir das Versteck.',
  24: 'Hallo Detektiv! Heute ist dein letzter und schwerster Fall. Der Dieb hat einen ganzen Satz in Geheimschrift geschrieben. Und pass auf: Er hat einen falschen Zettel dazugelegt! Nur ein echter Meisterdetektiv kann das lösen.',
};

const MEMORY_TEXT = 'Jetzt ein großes Memory! Deck immer zwei Karten auf und finde alle acht Paare.';
const DIEB_TEXT =
  'Zuerst: Finde den Dieb! Grüner Haken heißt: hat er. Rotes Kreuz heißt: hat er nicht. Alle Hinweise müssen passen.';

function raetsel(tag: number, k: number, p: PuzzleProps) {
  if (tag === 24) {
    if (k === 0) return <Verdaechtige {...p} rounds={3} />;
    if (k === 1) return <TierSudoku {...p} blanks={9} />;
    return <MerkFolge {...p} laengen={[4, 5, 5]} />;
  }
  if (k === 0) return <TierSudoku {...p} blanks={7} />;
  if (k === 1) return <Memory {...p} />;
  return <MerkFolge {...p} laengen={[3, 4, 5]} />;
}

export function geheimText(tag: number, wahl: Record<number, string>): string {
  const list = VERSTECKE[tag] ?? VERSTECKE[23];
  return list.includes(wahl[tag]) ? wahl[tag] : list[0];
}

type Say = PuzzleProps['say'];

/** Lupe zeigt den Ort; die Zeichen vom Zettel müssen in der App nachgetippt werden. */
function ZettelSuche({
  tag,
  k,
  soll,
  text,
  place,
  say,
  onDone,
}: {
  tag: number;
  k: number;
  soll: string;
  text: string;
  place: string;
  say: Say;
  onDone: () => void;
}) {
  const [ist, setIst] = useState('');
  const [level, setLevel] = useState(0);
  const [tipp, setTipp] = useState(false);
  const [pause, setPause] = useState(false);
  const falsch = tag === 24 && k === ZETTEL - 1;

  useEffect(() => {
    say(
      falsch
        ? 'Rätsel gelöst! Schau durch die Lupe: Wo ist das? Dort sind zwei Zettel, aber einer ist falsch! Vergleiche die Zeichen mit denen hier: Auf dem falschen Zettel ist ein Zeichen, das es hier gar nicht gibt. Tippe die Zeichen vom echten Zettel ein.'
        : 'Rätsel gelöst! Schau durch die Lupe: Wo ist das? Dort ist ein Zettel mit Geheimzeichen versteckt. Bring ihn her und tippe die Zeichen in der richtigen Reihenfolge ein!',
      { important: true },
    );
    // Weiter weg halten geht erst nach einer Weile – erst selbst überlegen
    const t = window.setTimeout(() => setTipp(true), 40000);
    return () => window.clearTimeout(t);
  }, []);

  function check() {
    if (pause || !ist) return;
    if (ist === soll) {
      setPause(true);
      sfx.right();
      say('Genau, das steht auf dem Zettel!', { important: true });
      window.setTimeout(onDone, 1800);
      return;
    }
    sfx.wrong();
    setPause(true);
    say('Das stimmt noch nicht. Vergleiche jedes Zeichen mit deinem Zettel!', { important: true });
    window.setTimeout(() => {
      setIst('');
      setPause(false);
    }, 3000);
  }

  return (
    <div class="pz gh-zwei">
      <div class="station-top">
        <div class="lupe-view" key={level}>
          <PlaceView id={place} viewBox={cropBox(tag, k, level)} class="lupe-pic" />
          <span class="lupe-handle" aria-hidden="true" />
        </div>
        {tipp && level < 2 && (
          <button
            class="round-btn lupe-tipp"
            onClick={() => {
              sfx.tap();
              setLevel(level + 1);
            }}
            aria-label="Lupe weiter weg halten"
          >
            <IconLupe size={30} />
            <span>−</span>
          </button>
        )}
      </div>
      <div class={`gh-rechts ${pause ? 'is-paused' : ''}`}>
        <div class="gh-streifen">
          {[...ist].map((l, i) => (
            <Zeichen key={i} id={l} size={44} />
          ))}
        </div>
        <div class="gh-tasten">
          {tastatur(tag, text).map((l) => (
            <button
              key={l}
              class="gh-taste"
              onClick={() => {
                if (pause || ist.length >= 8) return;
                sfx.tap();
                setIst(ist + l);
              }}
              aria-label={`Zeichen ${l}`}
            >
              <Zeichen id={l} size="100%" />
            </button>
          ))}
        </div>
        <div class="gh-knoepfe">
          <button class="gh-taste" onClick={() => !pause && setIst(ist.slice(0, -1))} aria-label="Zeichen löschen">
            ⌫
          </button>
          <button class="gh-taste ok" onClick={check} aria-label="Fertig">
            ✓
          </button>
        </div>
      </div>
    </div>
  );
}

/** Schlüssel: Zeichen = Bild. Der erste Laut vom Bild ist der Buchstabe. */
function Entziffern({ k, soll, say, onDone }: { k: number; soll: string; say: Say; onDone: () => void }) {
  const [key] = useState(() => {
    const need = [...new Set(soll)];
    const rest = LETTERS.filter((l) => !need.includes(l));
    return shuffle([...need, ...pick(rest, Math.max(2, 7 - need.length))]);
  });
  const [tasten] = useState(() => auswahl(soll, 10));
  const [ist, setIst] = useState<(string | null)[]>(() => [...soll].map(() => null));
  const [sel, setSel] = useState(0);
  const [pause, setPause] = useState(false);
  const fehler = useRef(0);

  useEffect(() => {
    say(
      k === 0
        ? 'Jetzt knacken wir die Geheimschrift! Unten ist der Schlüssel: Zu jedem Zeichen gehört ein Bild. Der erste Buchstabe vom Bild ist der gesuchte Buchstabe. Tippe auf ein Bild, dann sage ich dir das Wort.'
        : 'Und wieder die Geheimschrift! Such das Zeichen im Schlüssel. Mit welchem Buchstaben fängt das Bild an?',
      { important: true },
    );
  }, []);

  function put(l: string) {
    if (pause || sel < 0) return;
    sfx.tap();
    const neu = [...ist];
    neu[sel] = l;
    setIst(neu);
    const next = neu.indexOf(null);
    if (next >= 0) {
      setSel(next);
      return;
    }
    setPause(true);
    if (neu.join('') === soll) {
      setSel(-1);
      sfx.right();
      say('Super entziffert! Diesen Teil heben wir auf.', { important: true });
      window.setTimeout(onDone, 2200);
      return;
    }
    fehler.current++;
    sfx.wrong();
    const hilfe = fehler.current >= 2;
    say(
      hilfe
        ? 'Da stimmt noch etwas nicht. Die richtigen Buchstaben lasse ich dir stehen.'
        : 'Da stimmt noch etwas nicht. Hör dir die Bilder nochmal genau an!',
      { important: true },
    );
    window.setTimeout(() => {
      const rest = neu.map((x, i) => (hilfe && x === soll[i] ? x : null));
      setIst(rest);
      setSel(rest.indexOf(null));
      setPause(false);
    }, 2500);
  }

  return (
    <div class="pz gh-entziffern">
      <div class="gh-felder">
        {[...soll].map((l, i) => (
          <button key={i} class={`gh-feld ${sel === i ? 'sel' : ''}`} onClick={() => !pause && setSel(i)}>
            <Zeichen id={l} size={46} />
            <b>{ist[i] ?? ' '}</b>
          </button>
        ))}
      </div>
      <div class="gh-schluessel">
        {key.map((l) => (
          <button
            key={l}
            class="gh-key"
            onClick={() => speak(ANLAUT[l].wort, { interrupt: true })}
            aria-label={ANLAUT[l].wort}
          >
            <Zeichen id={l} size={38} />
            <span>{ANLAUT[l].bild}</span>
          </button>
        ))}
      </div>
      <div class={`gh-abc ${pause ? 'is-paused' : ''}`}>
        {tasten.map((l) => (
          <button key={l} class="gh-taste" onClick={() => put(l)}>
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Die drei entzifferten Teile in die richtige Reihenfolge bringen. */
function Ordnen({ text, stuecke, say, onDone }: { text: string; stuecke: string[]; say: Say; onDone: () => void }) {
  const satz = text.includes(' ');
  const richtig = teile(text).join('|');
  const [gelegt, setGelegt] = useState<number[]>([]);
  const [pause, setPause] = useState(false);

  useEffect(() => {
    say(
      satz
        ? 'Du hast alle Wörter! Aber sie sind durcheinander. Lies sie und tippe sie so an, dass ein richtiger Satz daraus wird.'
        : 'Du hast alle drei Teile! Aber sie sind durcheinander. Lies sie und tippe sie so an, dass ein richtiges Wort daraus wird.',
      { important: true },
    );
  }, []);

  function lege(k: number) {
    if (pause || gelegt.includes(k)) return;
    sfx.tap();
    const neu = [...gelegt, k];
    setGelegt(neu);
    if (neu.length < stuecke.length) return;
    setPause(true);
    if (neu.map((i) => stuecke[i]).join('|') === richtig) {
      sfx.success();
      say('Du hast die Geheimschrift geknackt!', { important: true });
      window.setTimeout(onDone, 2200);
      return;
    }
    sfx.wrong();
    say('Hm, das ergibt keinen Sinn. Lies es laut vor und versuch es noch einmal!', { important: true });
    window.setTimeout(() => {
      setGelegt([]);
      setPause(false);
    }, 4000);
  }

  return (
    <div class="pz gh-ordnen">
      <div class="gh-loesung">
        {stuecke.map((_, i) => (
          <span key={i} class={satz ? 'luecke' : ''}>
            {gelegt[i] !== undefined ? stuecke[gelegt[i]] : '…'}
          </span>
        ))}
      </div>
      <div class="gh-teile">
        {stuecke.map((t, k) => (
          <button key={k} class={`gh-teil ${gelegt.includes(k) ? 'weg' : ''}`} onClick={() => lege(k)}>
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Im Testmodus bleibt der Zwischenstand nur im Speicher, sonst übersteht er das Schließen der App. */
const testStand = new Map<number, number>();

export function GeheimHost({
  tag,
  typ,
  places,
  children,
}: {
  tag: number;
  typ: FundTyp;
  places: string[];
  /** Zahlenschloss, sobald das Versteck entziffert ist */
  children: ComponentChildren;
}) {
  const { settings } = useAppState();
  const test = !!settings.simulatedDate;
  const step = (test ? testStand.get(tag) : settings.geheimStand[tag]) ?? 0;
  const [, neu] = useState(0);
  const text = geheimText(tag, settings.geheimwort);
  const stuecke = zettel(tag, text);
  const [hint, setHint] = useState(INTRO[tag]);

  useEffect(() => stopSpeaking, []);

  function say(t: string, opts: { important?: boolean; append?: boolean } = {}) {
    setHint(opts.append ? (h) => `${h} ${t}` : t);
    speak(t, { droppable: !opts.important });
  }

  function weiter() {
    if (tag === 23 && step === 3) say(MEMORY_TEXT, { important: true });
    if (test) {
      testStand.set(tag, step + 1);
      neu((n) => n + 1);
    } else void updateSetting('geheimStand', { ...settings.geheimStand, [tag]: step + 1 });
  }

  const schluss =
    'Lies die Nachricht! Dort ist dein Fund versteckt, und dort findest du auch den Geheimcode. Tipp ihn hier ins Schloss!';
  useEffect(() => {
    if (step === SCHRITT_SCHLOSS) say(schluss, { important: true });
  }, [step]);

  if (step === 0) {
    return (
      <div class="puzzle-host intro">
        <Animal id="eule" outfit={{ hat: true }} size={150} class="eule-big" />
        <p class="eule-bubble big">{INTRO[tag]}</p>
        <button
          class="big-btn go-btn"
          onClick={() => {
            sfx.tap();
            speak(INTRO[tag], { interrupt: true });
            if (tag === 24) say(DIEB_TEXT, { important: true });
            weiter();
          }}
          aria-label="Los geht's"
        >
          <IconPlay size={56} />
        </button>
      </div>
    );
  }

  const eule = <Eule text={hint} onRepeat={() => speak(hint, { interrupt: true })} />;
  if (step >= SCHRITT_SCHLOSS) {
    return (
      <div class="puzzle-host">
        {eule}
        <div class="code-after">
          <p class="gh-botschaft">{text}</p>
          {children}
        </div>
      </div>
    );
  }

  const k = Math.floor((step - 1) / 3);
  const art = (step - 1) % 3;
  return (
    <div class="puzzle-host">
      {eule}
      <div class="puzzle-body">
        <div class="pz-steps gh-steps">
          {[...stuecke, '?'].map((_, i) => (
            <span key={i} class={i < k ? 'done' : i === k ? 'now' : ''}>
              {i < ZETTEL ? i + 1 : '★'}
            </span>
          ))}
        </div>
        {step === SCHRITT_ORDNEN ? (
          <Ordnen text={text} stuecke={stuecke} say={say} onDone={weiter} />
        ) : art === 0 ? (
          <div key={step}>{raetsel(tag, k, { say, typ, onDone: weiter })}</div>
        ) : art === 1 ? (
          <ZettelSuche
            key={step}
            tag={tag}
            k={k}
            soll={stuecke[k]}
            text={text}
            place={places[k]}
            say={say}
            onDone={weiter}
          />
        ) : (
          <Entziffern key={step} k={k} soll={stuecke[k]} say={say} onDone={weiter} />
        )}
      </div>
    </div>
  );
}
