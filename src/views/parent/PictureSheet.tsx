import { useEffect, useState } from 'preact/hooks';
import { go } from '../../router';
import { IconLupe } from '../../components/Icons';
import { PLACES } from '../../components/Places';

/** Bildkarten für Schnitzeljagden: 6 große Karten pro A4-Seite, Auswahl vor dem Drucken. */
export function PictureSheet() {
  const [chosen, setChosen] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    document.title = 'Bildkarten';
    return () => void (document.title = 'Detektivzentrale');
  }, []);

  function toggle(id: string) {
    setChosen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  // Nichts ausgewählt → alle zeigen
  const shown = chosen.size ? PLACES.filter((p) => chosen.has(p.id)) : PLACES;
  const pages = Math.ceil(shown.length / 6);

  return (
    <main class="print-page">
      <div class="print-toolbar no-print">
        <button class="p-btn" onClick={() => go('eltern')}>
          ← Elternbereich
        </button>
        <strong>Bildkarten für Schnitzeljagden</strong>
        <button class="p-btn p-primary" onClick={() => window.print()}>
          Drucken ({pages} {pages === 1 ? 'Seite' : 'Seiten'})
        </button>
        <p class="p-note">
          Tippe die Orte an, die du brauchst. Ohne Auswahl werden alle gedruckt. 6 Karten pro A4-Seite, Skalierung 100 %.
          Die Lupe in der Ecke zeigt deinem Kind: Das ist ein Hinweis!
        </p>
        <div class="place-chips">
          {PLACES.map((p) => (
            <button key={p.id} class={`place-chip ${chosen.has(p.id) ? 'is-on' : ''}`} onClick={() => toggle(p.id)} aria-pressed={chosen.has(p.id)}>
              {p.name}
            </button>
          ))}
          {chosen.size > 0 && (
            <button class="place-chip is-clear" onClick={() => setChosen(new Set())}>
              Auswahl löschen
            </button>
          )}
        </div>
      </div>

      <div class="sheet sheet-cards">
        {shown.map((p) => (
          <div key={p.id} class="cell card-cell">
            <span class="card-badge">
              <IconLupe size="7mm" />
            </span>
            <p.pic />
            <span class="card-name">{p.name}</span>
          </div>
        ))}
      </div>
    </main>
  );
}
