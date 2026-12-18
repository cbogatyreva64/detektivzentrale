import { useEffect, useState } from 'preact/hooks';
import type { FundTyp } from '../lib/days';
import type { RaetselTyp } from '../lib/puzzles';
import { sfx } from '../lib/sounds';
import { canSpeak, speak, stopSpeaking } from '../lib/speech';
import { Animal } from './Animals';
import { FundIcon, IconPlay, IconSpeaker } from './Icons';
import { PLACES, PLACE_WO } from './Places';
import { Memory, Schatten, Spuren, Unterschiede, Verdaechtige, type PuzzleProps } from './Puzzles';

/** Was Kommissarin Eule zu Beginn sagt. */
export const INTRO: Record<RaetselTyp, string> = {
  schatten:
    'Hallo Detektiv! Hier ist Kommissarin Eule von der Tier-Agentur. Im Dschungel ist es dunkel geworden, und Tiere verstecken sich. Man sieht nur ihre Schatten. Tippe auf das Tier, das zum Schatten passt!',
  weg: 'Hallo Detektiv! Hier ist Kommissarin Eule von der Tier-Agentur. Agentin Flink und Agent Brummel haben die Spuren ganz verknotet! Fahr jede Spur mit dem Finger nach. Welches Tier kommt beim Fund an? Tippe es an!',
  verdaechtige:
    'Hallo Detektiv! Hier ist Kommissarin Eule von der Tier-Agentur. Auf unserer Dschungel-Insel ist ein Dieb unterwegs! Die Hinweise siehst du oben. Grüner Haken heißt: hat er. Rotes Kreuz heißt: hat er nicht. Tippe auf den Dieb!',
  unterschiede:
    'Hallo Detektiv! Hier ist Kommissarin Eule von der Tier-Agentur. Jemand hat auf unserer Dschungel-Insel heimlich Sachen verändert! Die zwei Bilder sehen fast gleich aus. Finde die fünf Unterschiede und tippe sie an!',
  memory:
    'Hallo Detektiv! Hier ist Kommissarin Eule von der Tier-Agentur. Die Tiere von der Dschungel-Insel haben sich unter den Karten versteckt. Deck immer zwei Karten auf und finde alle Paare!',
  finale:
    'Hallo Detektiv! Heute ist dein letzter Fall. Agentin Flink, Agent Brummel und ich brauchen deine Hilfe! Löse drei Aufgaben, dann bist du ein echter Meisterdetektiv!',
};

/** Am letzten Tag: drei kurze Aufgaben hintereinander. */
const FINALE_STEPS: {
  typ: RaetselTyp;
  text: string;
  el: (p: PuzzleProps) => preact.JSX.Element;
}[] = [
  {
    typ: 'schatten',
    text: 'Aufgabe eins: Wer versteckt sich im Schatten?',
    el: (p) => <Schatten {...p} rounds={2} />,
  },
  {
    typ: 'weg',
    text: 'Aufgabe zwei: Welches Tier findet den Weg zum Fund?',
    el: (p) => <Spuren {...p} rounds={1} />,
  },
  {
    typ: 'verdaechtige',
    text: 'Letzte Aufgabe: Schnapp den Dieb!',
    el: (p) => <Verdaechtige {...p} rounds={1} />,
  },
];

function single(typ: RaetselTyp, p: PuzzleProps) {
  switch (typ) {
    case 'schatten':
      return <Schatten {...p} />;
    case 'weg':
      return <Spuren {...p} />;
    case 'verdaechtige':
      return <Verdaechtige {...p} />;
    case 'unterschiede':
      return <Unterschiede {...p} />;
    case 'memory':
      return <Memory {...p} />;
    default:
      return null;
  }
}

function Finale3({ say, onDone, typ }: PuzzleProps) {
  const [step, setStep] = useState(0);
  const s = FINALE_STEPS[step];
  useEffect(() => {
    say(s.text, step === 0);
  }, [step]);
  return (
    <div class="finale3">
      <div class="pz-steps">
        {FINALE_STEPS.map((_, k) => (
          <span key={k} class={k < step ? 'done' : k === step ? 'now' : ''}>
            {k + 1}
          </span>
        ))}
      </div>
      {s.el({
        say,
        typ,
        onDone: () => {
          if (step + 1 < FINALE_STEPS.length) {
            sfx.success();
            setStep(step + 1);
          } else onDone();
        },
      } as PuzzleProps)}
    </div>
  );
}

/** Eule mit Sprechblase und Wiederholen-Knopf. */
function Eule({ text, onRepeat }: { text: string; onRepeat: () => void }) {
  return (
    <div class="eule-bar">
      <Animal id="eule" outfit={{ hat: true }} size={84} class="eule-pic" />
      <p class="eule-bubble">{text}</p>
      {canSpeak() && (
        <button class="round-btn eule-say" onClick={onRepeat} aria-label="Nochmal vorlesen">
          <IconSpeaker size={36} />
        </button>
      )}
    </div>
  );
}

/** Rätsel statt Zahlenschloss. Ruft onSolved auf, sobald alles geschafft ist. */
export function PuzzleHost({ raetsel, typ, onSolved }: { raetsel: RaetselTyp; typ: FundTyp; onSolved: () => void }) {
  const [phase, setPhase] = useState<'intro' | 'play' | 'won'>('intro');
  const [hint, setHint] = useState(INTRO[raetsel]);

  useEffect(() => () => stopSpeaking(), []);

  function say(text: string, queue = false) {
    setHint(queue ? (h) => `${h} ${text}` : text);
    speak(text, queue);
  }

  function start() {
    sfx.tap();
    setPhase('play');
    say(INTRO[raetsel]);
  }

  function done() {
    setPhase('won');
    sfx.success();
    say('Super gemacht, Detektiv! Fall gelöst!');
    window.setTimeout(onSolved, 1400);
  }

  if (phase === 'intro') {
    return (
      <div class="puzzle-host intro">
        <Animal id="eule" outfit={{ hat: true }} size={150} class="eule-big" />
        <p class="eule-bubble big">{INTRO[raetsel]}</p>
        <button class="big-btn go-btn" onClick={start} aria-label="Los geht's">
          <IconPlay size={56} />
        </button>
      </div>
    );
  }

  const p: PuzzleProps = { say, onDone: done, typ };
  return (
    <div class={`puzzle-host ${phase}`}>
      <Eule text={hint} onRepeat={() => speak(hint)} />
      <div class="puzzle-body">{raetsel === 'finale' ? <Finale3 {...p} /> : single(raetsel, p)}</div>
    </div>
  );
}

/** Nach dem Rätsel: Wo ist der Fund versteckt? */
export function FundReveal({
  placeId,
  typ,
  fund,
  announce,
  onReplay,
}: {
  placeId: string | undefined;
  typ: FundTyp;
  fund: string;
  announce: boolean;
  onReplay: () => void;
}) {
  const place = PLACES.find((pl) => pl.id === placeId);
  const text = place
    ? `Dein Fund ist versteckt ${PLACE_WO[place.id] ?? `beim ${place.name}`}. Lauf schnell hin!`
    : 'Super! Frag Mama oder Papa, wo dein Fund versteckt ist!';

  useEffect(() => {
    if (announce) window.setTimeout(() => speak(text, true), 300);
  }, []);

  return (
    <div class="fund-reveal">
      <div class="fund-where">
        {place ? (
          <div class="fund-place">
            {place.pic()}
            <span class="fund-place-name">{place.name}</span>
          </div>
        ) : (
          <div class={`fund-icon big fund-${typ}`} title={fund}>
            <FundIcon typ={typ} size={90} />
          </div>
        )}
        {canSpeak() && (
          <button class="round-btn" onClick={() => speak(text)} aria-label="Vorlesen, wo der Fund ist">
            <IconSpeaker size={36} />
          </button>
        )}
      </div>
      <button class="text-btn replay-btn" onClick={onReplay}>
        Nochmal spielen
      </button>
    </div>
  );
}
