import { SCHRITT_SCHLOSS, geheimText } from '../../components/Geheim';
import { PLACES } from '../../components/Places';
import { defaultStations } from '../../components/Stations';
import { Zeichen } from '../../components/Zeichen';
import { VERSTECKE, zettel } from '../../lib/geheim';
import type { Day } from '../../lib/days';
import { updateSetting, useAppState } from '../../store';

/** Vorlage zum Abmalen: welche Zeichen auf welchen Zettel gehören und wohin er kommt. */
export function GeheimEditor({ day, code }: { day: Day; code: number }) {
  const { settings } = useAppState();
  const tag = day.tag;
  const an = !settings.geheimAus[tag];
  const text = geheimText(tag, settings.geheimwort);
  const places = settings.stationen[tag] ?? defaultStations(tag);
  const stand = settings.geheimStand[tag] ?? 0;
  const setStand = (n: number) => void updateSetting('geheimStand', { ...settings.geheimStand, [tag]: n });

  return (
    <div class="de-stations">
      <label class="p-check">
        <input
          type="checkbox"
          checked={an}
          onChange={(e) => void updateSetting('geheimAus', { ...settings.geheimAus, [tag]: !e.currentTarget.checked })}
        />
        <strong>Geheimschrift-Fall</strong>
      </label>
      {an && (
        <>
          <label class="de-station">
            Versteck vom Fund
            <select
              class="p-input"
              value={text}
              onChange={(e) =>
                void updateSetting('geheimwort', { ...settings.geheimwort, [tag]: e.currentTarget.value })
              }
            >
              {VERSTECKE[tag].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <strong>Diese Zeichen von links nach rechts auf Zettel malen:</strong>
          {zettel(tag, text).map((t, k) => (
            <div key={k} class="de-zettel">
              <span>Zettel {k + 1}</span>
              <span class="de-zeichen">
                {[...t].map((l, i) => (
                  <Zeichen key={i} id={l} size={36} />
                ))}
              </span>
              <select
                class="p-input"
                aria-label={`Ort von Zettel ${k + 1}`}
                value={places[k]}
                onChange={(e) => {
                  const next = [...places];
                  next[k] = e.currentTarget.value;
                  void updateSetting('stationen', { ...settings.stationen, [tag]: next });
                }}
              >
                {PLACES.map((pl) => (
                  <option key={pl.id} value={pl.id}>
                    {pl.name}
                  </option>
                ))}
              </select>
            </div>
          ))}
          {tag === 24 && (
            <div class="de-zettel">
              <span>Falscher Zettel</span>
              <span class="de-zeichen">
                {['S', '?', 'A', 'K'].map((l) => (
                  <Zeichen key={l} id={l} size={36} />
                ))}
              </span>
              <span>zu Zettel 3 dazulegen</span>
            </div>
          )}
          <p class="p-note">
            Schreib keine Nummern und Buchstaben auf die Zettel. Der Fund mit dem Code {code} kommt ins Versteck; dort
            sollte kein Zettel liegen. Wenn du das Versteck änderst, ändern sich die Zeichen.
          </p>
          {stand > 0 && stand < SCHRITT_SCHLOSS && (
            <div class="p-row">
              <span>
                Schritt {stand} von {SCHRITT_SCHLOSS}
              </span>
              <button class="p-btn" onClick={() => setStand(stand + 1)}>
                Schritt überspringen
              </button>
              <button class="p-btn" onClick={() => setStand(0)}>
                Von vorn beginnen
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
