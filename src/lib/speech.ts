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

export function speak(text: string, queue = false) {
  if (!canSpeak() || volume === 0) return;
  const s = window.speechSynthesis;
  if (!queue) s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'de-DE';
  const v = germanVoice();
  if (v) u.voice = v;
  u.rate = 0.95;
  u.pitch = 1;
  u.volume = volume;
  s.speak(u);
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
}
