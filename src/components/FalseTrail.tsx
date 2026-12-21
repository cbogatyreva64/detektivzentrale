import { useEffect, useState } from 'preact/hooks';
import { sfx } from '../lib/sounds';
import { canSpeak, speak } from '../lib/speech';
import { IconLupe, IconSpeaker } from './Icons';

/** Papier-Fußspuren in der Wohnung: was die Eule nach dem Rätsel sagt. */
export const TRAIL_TEXT =
  'Achtung, Detektiv! In der Wohnung sind zwei Fährten, und eine davon ist falsch! Der Täter will dich reinlegen. Die echte Spur hat drei spitze Zehen. Folge ihr bis zum Ende! Dort findest du deinen Fund und den Geheimcode. Tipp ihn hier ins Schloss!';

/** Einfache Formen, die sich leicht aus Papier schneiden lassen. */
export function PaperPrint({ real, size = 90 }: { real: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} class="paper-print" aria-hidden="true">
      {real ? (
        <path d="M40 95 L38 68 L6 32 L36 46 L50 4 L64 46 L94 32 L62 68 L60 95 Z" />
      ) : (
        <ellipse cx="50" cy="50" rx="38" ry="44" />
      )}
    </svg>
  );
}

/** Statt des Fundorts: Hinweis auf die echte Fährte. Das Bild gibt es erst auf Tipp. */
export function TrailReveal() {
  const [tip, setTip] = useState(false);

  useEffect(() => {
    window.setTimeout(() => speak(TRAIL_TEXT), 300);
  }, []);

  return (
    <div class="trail-reveal">
      <p class="eule-bubble">{TRAIL_TEXT}</p>
      <div class="trail-row">
        {canSpeak() && (
          <button
            class="round-btn"
            onClick={() => speak(TRAIL_TEXT, { interrupt: true })}
            aria-label="Hinweis nochmal vorlesen"
          >
            <IconSpeaker size={36} />
          </button>
        )}
        {tip ? (
          <>
            <span class="trail-print is-real">
              <PaperPrint real />
              <b>✓</b>
            </span>
            <span class="trail-print is-false">
              <PaperPrint real={false} />
              <b>✗</b>
            </span>
          </>
        ) : (
          <button
            class="round-btn"
            onClick={() => {
              sfx.tap();
              setTip(true);
            }}
            aria-label="Tipp: Spuren zeigen"
          >
            <IconLupe size={36} />
          </button>
        )}
      </div>
    </div>
  );
}
