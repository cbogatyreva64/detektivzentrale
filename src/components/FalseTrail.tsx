import { useEffect } from 'preact/hooks';
import { canSpeak, speak } from '../lib/speech';
import { Animal, type AnimalId } from './Animals';
import { IconSpeaker } from './Icons';

/** Der Dieb: Zu ihm gehört die echte Papier-Spur (drei spitze Zehen, wie im Spurenbuch von Tag 21). */
export const CULPRIT: AnimalId = 'tukan';

/**
 * Was die Eule nach dem Rätsel sagt. Verrät absichtlich nicht, wie die echte Spur aussieht –
 * das muss er sich aus dem Dieb selbst erschließen.
 */
export const TRAIL_TEXT =
  'Der Tukan ist also der Dieb! Er hat deinen Fund in der Wohnung versteckt. Aber pass auf: Dort gibt es zwei Fährten, und eine davon ist falsch! Überleg genau, welche Fußspuren zum Dieb gehören, und folge ihnen bis zum Ende. Dort findest du auch den Geheimcode. Tipp ihn hier ins Schloss!';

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

/** Statt des Fundorts: Der Dieb steht fest, die passende Spur muss er selbst erkennen. */
export function TrailReveal() {
  useEffect(() => {
    window.setTimeout(() => speak(TRAIL_TEXT), 300);
  }, []);

  return (
    <div class="trail-reveal">
      <p class="eule-bubble">{TRAIL_TEXT}</p>
      <div class="trail-row">
        <span class="trail-thief">
          <Animal id={CULPRIT} size={120} />
        </span>
        {canSpeak() && (
          <button
            class="round-btn"
            onClick={() => speak(TRAIL_TEXT, { interrupt: true })}
            aria-label="Nochmal vorlesen"
          >
            <IconSpeaker size={36} />
          </button>
        )}
      </div>
    </div>
  );
}
