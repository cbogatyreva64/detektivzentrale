import { useEffect } from 'preact/hooks';
import { Animal } from '../../components/Animals';
import { IconLupe } from '../../components/Icons';
import { PLACES } from '../../components/Places';
import { cardsFor, defaultStations } from '../../components/Stations';
import { DAYS } from '../../lib/days';
import { go } from '../../router';
import { useAppState } from '../../store';

/** Agenten-Karten für die Stationen-Jagd: 6 pro A4-Seite (2 Tage je Seite). */
export function AgentCardSheet() {
  const { settings } = useAppState();

  useEffect(() => {
    document.title = 'Agenten-Karten';
    return () => void (document.title = 'Detektivzentrale');
  }, []);

  const days = DAYS.filter((d) => d.stationen);
  const cards = days.flatMap((d) => {
    const places = settings.stationen[d.tag] ?? defaultStations(d.tag);
    return cardsFor(d.tag).map((card, k) => ({ tag: d.tag, k, card, place: PLACES.find((p) => p.id === places[k]) }));
  });
  const pages = Math.ceil(cards.length / 6);

  return (
    <main class="print-page">
      <div class="print-toolbar no-print">
        <button class="p-btn" onClick={() => go('eltern')}>
          ← Elternbereich
        </button>
        <strong>Agenten-Karten für die Stationen-Jagd</strong>
        <button class="p-btn p-primary" onClick={() => window.print()}>
          Drucken ({pages} {pages === 1 ? 'Seite' : 'Seiten'})
        </button>
        <p class="p-note">
          3 Karten pro Tag. Unten rechts steht klein, wo die Karte hingehört (änderbar im Elternbereich beim Tag).
          Farbig drucken – Hut, Brille und Fliegen-Farbe sind wichtig! Skalierung 100 %.
        </p>
      </div>

      <div class="sheet sheet-cards">
        {cards.map(({ tag, k, card, place }) => (
          <div key={`${tag}-${k}`} class="cell card-cell agent-card">
            <span class="card-badge">
              <IconLupe size="7mm" />
            </span>
            <span class="agent-card-title">Agenten-Karte</span>
            <Animal id={card.animal} outfit={card.outfit} size="64mm" />
            <span class="card-name">
              Tag {tag} · Karte {k + 1} → {place?.name ?? '?'}
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}
