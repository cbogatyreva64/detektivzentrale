import { useState } from 'preact/hooks';
import { getDay } from '../lib/days';
import { effectiveCode } from '../lib/codeCheck';
import { isUnlocked } from '../lib/dateLock';
import { sfx } from '../lib/sounds';
import { go } from '../router';
import { solve, updateSetting, useAppState, usePhotos } from '../store';
import { TIMELINE_DAYS } from '../lib/journal';
import { CameraButton, PhotoStrip } from '../components/Photos';
import { CodeLock } from '../components/CodeLock';
import { FundIcon, IconFolder, IconHome } from '../components/Icons';
import { MessagePlayer } from '../components/MessagePlayer';
import { FundReveal, PuzzleHost } from '../components/PuzzleHost';
import { GeheimHost } from '../components/Geheim';
import { TrailReveal } from '../components/FalseTrail';
import { defaultStations } from '../components/Stations';
import { Stamp } from '../components/Stamp';
import { Calendar } from './Calendar';
import { Finale } from './Finale';

/** Experiment-Tage: nach dem Lösen Fotos fürs Forschertagebuch. */
function ResearchSection({ tag }: { tag: number }) {
  const photos = usePhotos(tag);
  return (
    <div class="research">
      <PhotoStrip photos={photos} timeline={TIMELINE_DAYS.has(tag)} camera={<CameraButton tag={tag} />} />
    </div>
  );
}

/** Rätsel geschafft, Code vom Fundort noch nicht eingegeben – hält, solange die App offen ist. */
const puzzleDone = new Set<number>();

export function DayView({ tag }: { tag: number }) {
  const { today, progress, overrides, recordings, settings } = useAppState();
  const day = getDay(tag)!;
  const [flying, setFlying] = useState(false);
  const [showFinale, setShowFinale] = useState(false);
  const [justSolved, setJustSolved] = useState(false);
  const [replay, setReplay] = useState(false);
  const [codeTime, setCodeTime] = useState(() => puzzleDone.has(tag));

  // Tür noch zu (z. B. QR-Code zu früh gescannt) → Kalender, Tür wackelt
  if (!isUnlocked(day, today) && !progress[tag]) return <Calendar nudge={tag} />;

  const solved = !!progress[tag];
  const geheim = !!day.geheim && !settings.geheimAus[tag];
  const trail = !geheim && !!settings.faehrte[tag];
  const hasMessage = !!recordings[tag]?.includes('de');

  async function onSolved() {
    setJustSolved(true);
    setFlying(true);
    window.setTimeout(() => sfx.stamp(), 750);
    window.setTimeout(() => setFlying(false), 1100);
    await solve(tag);
    if (tag === 24 && !settings.finaleSeen) {
      window.setTimeout(() => {
        setShowFinale(true);
        void updateSetting('finaleSeen', true);
      }, 1300);
    }
  }

  return (
    <main class="screen kid day">
      <header class="topbar">
        <button
          class="round-btn"
          onClick={() => {
            sfx.tap();
            go('');
          }}
          aria-label="Zurück zum Kalender"
        >
          <IconHome size={40} />
        </button>
        <div class="day-badge">
          <span>{tag}</span>
        </div>
        <button
          class="round-btn akte-target"
          onClick={() => {
            sfx.tap();
            go('akte');
          }}
          aria-label="Fallakte"
        >
          <IconFolder size={40} />
        </button>
      </header>

      <div class={`day-body ${day.raetsel ? 'has-puzzle' : ''}`}>
        {(!day.raetsel || hasMessage || (solved && !replay)) && (
          <section class="message">
            <div class="message-row">
              {(hasMessage || !day.raetsel) && <MessagePlayer tag={tag} lang={hasMessage ? 'de' : null} />}
              <div class={`fund-icon fund-${day.typ}`} title={day.fund}>
                <FundIcon typ={day.typ} size={56} />
              </div>
            </div>
            <p class="day-title">{day.titel}</p>
          </section>
        )}

        <section class="lock-area">
          {!day.raetsel && <CodeLock code={effectiveCode(day, overrides)} solved={solved} onSolved={onSolved} />}
          {geheim && !solved && !flying && (
            <GeheimHost tag={tag} typ={day.typ} places={settings.stationen[tag] ?? defaultStations(tag)}>
              <CodeLock code={effectiveCode(day, overrides)} solved={false} onSolved={onSolved} />
            </GeheimHost>
          )}
          {day.raetsel && !geheim && !solved && !flying && !codeTime && (
            <PuzzleHost
              raetsel={day.raetsel}
              typ={day.typ}
              thief={trail}
              stations={
                day.stationen && !trail && !settings.stationenAus[tag]
                  ? { tag, places: settings.stationen[tag] ?? defaultStations(tag) }
                  : undefined
              }
              onSolved={() => {
                puzzleDone.add(tag);
                setCodeTime(true);
              }}
            />
          )}
          {day.raetsel && !geheim && !solved && !flying && codeTime && (
            <div class="code-after">
              {trail ? (
                <TrailReveal />
              ) : (
                <FundReveal placeId={settings.fundorte[tag]} typ={day.typ} fund={day.fund} announce withCode />
              )}
              <CodeLock
                code={effectiveCode(day, overrides)}
                solved={false}
                onSolved={() => {
                  puzzleDone.delete(tag);
                  void onSolved();
                }}
              />
            </div>
          )}
          {day.raetsel && replay && (
            <PuzzleHost key="replay" raetsel={day.raetsel} typ={day.typ} onSolved={() => setReplay(false)} />
          )}
          {solved && !flying && !replay && (
            <div class="solved-row">
              <Stamp tag={tag} typ={day.typ} size={110} class="stamp-landed" />
              <button
                class="big-btn"
                onClick={() => {
                  sfx.tap();
                  go('');
                }}
                aria-label="Fertig, zurück zum Kalender"
              >
                <IconHome size={44} />
              </button>
            </div>
          )}
          {solved && !flying && !replay && day.raetsel && (
            <FundReveal
              placeId={settings.fundorte[tag]}
              typ={day.typ}
              fund={day.fund}
              announce={justSolved}
              found={trail || geheim}
              onReplay={() => {
                sfx.tap();
                setReplay(true);
              }}
            />
          )}
          {solved && !flying && !replay && day.tagebuch && <ResearchSection tag={tag} />}
        </section>
      </div>

      {flying && (
        <div class="stamp-flight" aria-hidden="true">
          <Stamp tag={tag} typ={day.typ} size={140} />
        </div>
      )}
      {showFinale && <Finale onClose={() => setShowFinale(false)} />}
    </main>
  );
}
