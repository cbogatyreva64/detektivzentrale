import { useState } from 'preact/hooks';
import { shortDate } from '../../lib/clock';
import { effectiveCode, isValidCode } from '../../lib/codeCheck';
import type { Day } from '../../lib/days';
import { changeCode, markDaySolved, unsolveDay, updateSetting, useAppState } from '../../store';
import { PLACES } from '../../components/Places';
import { GeheimEditor } from './GeheimEditor';
import { PaperPrint } from '../../components/FalseTrail';
import { defaultStations } from '../../components/Stations';
import { stationDigits } from '../../lib/puzzles';
import { RecorderCell } from './RecorderCell';

const RAETSEL_LABEL = {
  schatten: 'Schatten-Rätsel',
  weg: 'Spuren-Rätsel',
  verdaechtige: 'Verdächtige',
  unterschiede: 'Unterschiede finden',
  memory: 'Memory',
  fussspuren: 'Fußspuren',
  finale: 'Finale (3 Rätsel)',
} as const;

const TYP_LABEL = {
  lego: 'Lego',
  experiment: 'Experiment',
  pixi: 'Pixi',
  buch: 'Buch',
  figur: 'Figur',
} as const;

export function DayEditor({ day }: { day: Day }) {
  const { overrides, recordings, progress, settings } = useAppState();
  const fundort = settings.fundorte[day.tag] ?? '';
  const stations = settings.stationen[day.tag] ?? defaultStations(day.tag);
  const geheim = !!day.geheim && !settings.geheimAus[day.tag];
  const trail = !!settings.faehrte[day.tag];
  const [open, setOpen] = useState(false);
  const code = effectiveCode(day, overrides);
  const custom = overrides[day.tag] !== undefined;
  const [draft, setDraft] = useState(String(code));
  const langs = recordings[day.tag] ?? [];
  const n = Number(draft);
  const draftValid = /^\d{1,2}$/.test(draft) && isValidCode(n);

  return (
    <details class="day-edit" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <span class="de-num">{day.tag}</span>
        <span class="de-main">
          <span class="de-title">{day.titel}</span>
          <span class="de-sub">
            {shortDate(day.datum)} · {TYP_LABEL[day.typ]} · {day.fund}
            {day.raetsel && ` · 🧩 ${geheim ? 'Geheimschrift' : RAETSEL_LABEL[day.raetsel]}`}
          </span>
        </span>
        <span class="de-flags">
          <span class={`flag ${langs.includes('de') ? 'on' : ''}`} title="Sprachnachricht">
            ♪
          </span>
          {day.raetsel && (
            <span class={`flag ${fundort ? 'on' : ''}`} title={fundort ? 'Fundort gewählt' : 'Kein Fundort gewählt'}>
              ⌂
            </span>
          )}
          <span class={`flag code ${custom ? 'custom' : ''}`} title={custom ? 'Eigener Code' : 'Standard-Code'}>
            {code}
          </span>
          {progress[day.tag] && (
            <span class="flag on" title="gelöst">
              ✓
            </span>
          )}
        </span>
      </summary>

      {open && (
        <div class="de-body">
          {day.geheim && <GeheimEditor day={day} code={code} />}
          {day.raetsel && !geheim && (
            <>
              <div class="de-code">
                <label>
                  Fundort
                  <select
                    class="p-input"
                    value={fundort}
                    onChange={(e) =>
                      void updateSetting('fundorte', {
                        ...settings.fundorte,
                        [day.tag]: e.currentTarget.value,
                      })
                    }
                  >
                    <option value="">– kein Bild –</option>
                    {PLACES.map((pl) => (
                      <option key={pl.id} value={pl.id}>
                        {pl.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div class="de-stations">
                <label class="p-check">
                  <input
                    type="checkbox"
                    checked={trail}
                    onChange={(e) =>
                      void updateSetting('faehrte', { ...settings.faehrte, [day.tag]: e.currentTarget.checked })
                    }
                  />
                  <strong>Papier-Fußspuren mit falscher Fährte</strong>
                </label>
                {trail && (
                  <>
                    <div class="de-trail">
                      <PaperPrint real size={64} />
                      <span>
                        <strong>Echte Spur (Tukan, der Dieb):</strong> drei spitze Zehen. Führt zum Fund mit Code {code}
                        .
                      </span>
                      <PaperPrint real={false} size={64} />
                      <span>
                        <strong>Falsche Fährte:</strong> runde Spuren. Führt zu einem Zettel „Reingelegt!“.
                      </span>
                    </div>
                    <p class="p-note">
                      Beide Spuren beginnen beim iPad. Das Rätsel verrät nur, dass der Tukan der Dieb ist. Welche Spur
                      zu ihm gehört, muss er selbst herausfinden. Die Stationen-Jagd fällt an diesem Tag weg.
                    </p>
                  </>
                )}
              </div>
              {day.stationen && !trail && (
                <div class="de-stations">
                  <label class="p-check">
                    <input
                      type="checkbox"
                      checked={!settings.stationenAus[day.tag]}
                      onChange={(e) =>
                        void updateSetting('stationenAus', {
                          ...settings.stationenAus,
                          [day.tag]: !e.currentTarget.checked,
                        })
                      }
                    />
                    <strong>Stationen-Jagd (nach dem Rätsel)</strong>
                  </label>
                  {!settings.stationenAus[day.tag] && (
                    <>
                      {stationDigits(day.tag).map((digit, k) => (
                        <label key={k} class="de-station">
                          <span class="de-digit">{digit}</span>
                          Station {k + 1}
                          <select
                            class="p-input"
                            value={stations[k]}
                            onChange={(e) => {
                              const next = [...stations];
                              next[k] = e.currentTarget.value;
                              void updateSetting('stationen', { ...settings.stationen, [day.tag]: next });
                            }}
                          >
                            {PLACES.map((pl) => (
                              <option key={pl.id} value={pl.id}>
                                {pl.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      ))}
                      <p class="p-note">
                        Schreib die große Zahl auf einen Zettel und kleb ihn an den Ort daneben. Die App zeigt nur einen
                        Lupen-Ausschnitt vom Ort; er läuft hin und tippt die Zahl ein.
                      </p>
                    </>
                  )}
                </div>
              )}
              {!trail && (
                <p class="p-note">
                  Rätsel in der App ({RAETSEL_LABEL[day.raetsel]}). Danach zeigt und sagt die App den Fundort. Dort
                  legst du den Fund und den Code-Sticker hin; mit dem Code schließt er den Tag ab.
                </p>
              )}
            </>
          )}
          {
            <>
              <div class="de-code">
                <label>
                  Code
                  <input
                    class="p-input code-input"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={2}
                    value={draft}
                    onInput={(e) => setDraft(e.currentTarget.value.replace(/\D/g, ''))}
                  />
                </label>
                <button
                  class="p-btn p-primary"
                  disabled={!draftValid || n === code}
                  onClick={() => void changeCode(day.tag, n === day.code ? null : n)}
                >
                  Speichern
                </button>
                {custom && (
                  <button
                    class="p-btn"
                    onClick={() => {
                      setDraft(String(day.code));
                      void changeCode(day.tag, null);
                    }}
                  >
                    Standard ({day.code})
                  </button>
                )}
                {!draftValid && <span class="p-error">1–99</span>}
              </div>
              {!day.raetsel && <p class="p-note">Nach einer Code-Änderung den Sticker für diesen Tag neu drucken.</p>}
            </>
          }
          {!progress[day.tag] && (
            <div class="p-row">
              <span>Noch nicht gelöst</span>
              <button
                class="p-btn"
                onClick={() =>
                  confirm(`Tag ${day.tag} als gelöst markieren? Der Stempel erscheint in der Fallakte.`) &&
                  void markDaySolved(day.tag, day.datum)
                }
              >
                Als gelöst markieren
              </button>
            </div>
          )}
          {progress[day.tag] && (
            <div class="p-row">
              <span>
                Gelöst am {shortDate(progress[day.tag].solvedAt)}
                {progress[day.tag].test && ' (Testmodus)'}
              </span>
              <button
                class="p-btn p-danger"
                onClick={() =>
                  confirm(`Tag ${day.tag} wieder auf „ungelöst“ setzen? Der Stempel verschwindet aus der Fallakte.`) &&
                  void unsolveDay(day.tag)
                }
              >
                Fall zurücksetzen
              </button>
            </div>
          )}
          <div class="rec-grid">
            <RecorderCell tag={day.tag} lang="de" present={langs.includes('de')} />
          </div>
        </div>
      )}
    </details>
  );
}
