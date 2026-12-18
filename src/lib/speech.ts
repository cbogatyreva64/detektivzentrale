/**
 * Vorlesen mit der eingebauten Stimme des Geräts (offline, keine Daten verlassen das iPad).
 * iOS spricht erst nach einem Fingertipp – deshalb starten Rätsel mit einem „Los“-Knopf.
 */
let volume = 0.7;
let voice: SpeechSynthesisVoice | null | undefined;

export function setSpeechVolume(v: number) {
  volume = Math.max(0, Math.min(1, v));
}

/**
 * Je natürlicher, desto besser: Premium > Erweitert > normale Stimmen.
 * Die Spaß-/Retro-Stimmen von Apple (Eddy, Grandma …, „eloquence“) klingen sehr nach Roboter.
 */
export function voiceScore(v: { name: string; voiceURI: string; lang: string }): number {
  const id = `${v.name} ${v.voiceURI}`.toLowerCase();
  if (!v.lang.toLowerCase().startsWith('de')) return -1;
  let s = 0;
  if (/premium/.test(id)) s += 40;
  else if (/enhanced|erweitert|natural|neural/.test(id)) s += 25;
  if (
    /eloquence|novelty|eddy|flo|grandma|grandpa|oma|opa|reed|rocko|sandy|shelley|bubbles|whisper|zarvox|trinoids|albert|jester|organ|bells|boing|cellos|superstar|wobble|bahh|bad news|good news/.test(
      id,
    )
  )
    s -= 50;
  if (/anna|petra|helena|katja|marlene|vicki/.test(id)) s += 5;
  if (/de-de|deutsch \(deutschland\)/.test(id) || v.lang.toLowerCase() === 'de-de') s += 2;
  return s;
}

function germanVoice(): SpeechSynthesisVoice | null {
  if (voice) return voice;
  const de = window.speechSynthesis
    .getVoices()
    .filter((v) => voiceScore(v) >= 0)
    .sort((a, b) => voiceScore(b) - voiceScore(a));
  voice = de[0] ?? null;
  return voice;
}

/** Name der Stimme, die gerade benutzt wird (für den Elternbereich). */
export function currentVoiceName(): string | null {
  return canSpeak() ? (germanVoice()?.name ?? null) : null;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  // Stimmen kommen oft erst später – dann neu auswählen
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    voice = undefined;
  });
}

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export interface SpeakOptions {
  /** Alles Laufende sofort abbrechen (z. B. Wiederholen-Knopf, Rätselstart) */
  interrupt?: boolean;
  /** Kurze Rückmeldung: darf durch eine neuere Rückmeldung ersetzt werden, solange sie noch nicht dran war */
  droppable?: boolean;
}

interface Item {
  text: string;
  droppable: boolean;
}

/** Lange Texte satzweise sprechen – manche Stimmen brechen lange Texte sonst ab. */
export function sentences(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]*/g) ?? [text]).map((s) => s.trim()).filter(Boolean);
}

/**
 * Warteschlange: Ein angefangener Satz wird immer zu Ende gesprochen
 * (außer bei `interrupt`). Ausgetauscht werden nur noch wartende Rückmeldungen.
 */
export class SpeechQueue {
  private queue: Item[] = [];
  private busy = false;
  private gen = 0;

  constructor(private engine: { say: (text: string, done: () => void) => void; cancel: () => void }) {}

  speak(text: string, opts: SpeakOptions = {}) {
    if (opts.interrupt) this.stop();
    const droppable = !!opts.droppable;
    // noch wartende Rückmeldungen sind jetzt veraltet
    this.queue = this.queue.filter((i) => !i.droppable);
    for (const s of sentences(text)) this.queue.push({ text: s, droppable });
    this.next();
  }

  stop() {
    this.gen++;
    this.queue = [];
    this.busy = false;
    this.engine.cancel();
  }

  pending(): string[] {
    return this.queue.map((i) => i.text);
  }

  private next() {
    if (this.busy) return;
    const item = this.queue.shift();
    if (!item) return;
    this.busy = true;
    const gen = this.gen;
    let finished = false;
    const done = () => {
      if (finished || gen !== this.gen) return;
      finished = true;
      this.busy = false;
      this.next();
    };
    this.engine.say(item.text, done);
  }
}

/** Utterances festhalten: Safari vergisst sie sonst mitten im Satz. */
const alive = new Set<SpeechSynthesisUtterance>();

const queue = new SpeechQueue({
  say(text, done) {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE';
    const v = germanVoice();
    if (v) u.voice = v;
    u.rate = 0.95;
    u.pitch = 1;
    u.volume = volume;
    alive.add(u);
    // Sicherheitsnetz, falls das Ende-Ereignis ausbleibt (kommt bei iOS vor)
    const guard = window.setTimeout(finish, 2500 + text.length * 120);
    function finish() {
      window.clearTimeout(guard);
      alive.delete(u);
      done();
    }
    u.onend = finish;
    u.onerror = finish;
    window.speechSynthesis.speak(u);
  },
  cancel() {
    alive.clear();
    window.speechSynthesis.cancel();
  },
});

export function speak(text: string, opts: SpeakOptions = {}) {
  if (!canSpeak() || volume === 0) return;
  queue.speak(text, opts);
}

export function stopSpeaking() {
  if (canSpeak()) queue.stop();
}
