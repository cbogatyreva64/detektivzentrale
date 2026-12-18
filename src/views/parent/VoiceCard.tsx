import { useEffect, useState } from 'preact/hooks';
import { canSpeak, currentVoiceName, speak } from '../../lib/speech';

/** Welche Stimme liest die Rätsel vor – und wie bekommt man eine schönere? */
export function VoiceCard() {
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    if (!canSpeak()) return;
    const update = () => setName(currentVoiceName());
    update();
    window.speechSynthesis.addEventListener?.('voiceschanged', update);
    const t = window.setTimeout(update, 800);
    return () => {
      window.clearTimeout(t);
      window.speechSynthesis.removeEventListener?.('voiceschanged', update);
    };
  }, []);

  if (!canSpeak()) return null;
  const good = !!name && /premium|erweitert|enhanced/i.test(name);

  return (
    <section class="p-card">
      <h2>Vorlesestimme (Kommissarin Eule)</h2>
      <div class="p-row">
        <span>
          Stimme: <strong>{name ?? 'Standard'}</strong> {good ? '✓' : ''}
        </span>
        <button
          class="p-btn"
          onClick={() => {
            setName(currentVoiceName());
            speak('Hallo Detektiv! Hier ist Kommissarin Eule von der Tier-Agentur.', { interrupt: true });
          }}
        >
          Probe hören
        </button>
      </div>
      {!good && (
        <p class="p-note">
          Für eine viel natürlichere Stimme am iPad einmalig laden:{' '}
          <strong>Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch</strong> → z. B.{' '}
          <strong>„Anna (Premium)“</strong> oder „Anna (Erweitert)“ antippen und laden (WLAN). Danach die App ganz
          schließen und neu öffnen – sie nimmt automatisch die beste Stimme.
        </p>
      )}
    </section>
  );
}
