/**
 * Vorlesen mit der eingebauten Stimme des Geräts (offline, keine Daten verlassen das iPad).
 * iOS spricht erst nach einem Fingertipp – deshalb starten Rätsel mit einem „Los“-Knopf.
 */
let volume = 0.7;
let voice: SpeechSynthesisVoice | null | undefined;

export function setSpeechVolume(v: number) {
  volume = Math.max(0, Math.min(1, v));
}

function germanVoice(): SpeechSynthesisVoice | null {
  if (voice !== undefined && voice !== null) return voice;
  const all = window.speechSynthesis.getVoices();
  const de = all.filter((v) => v.lang.toLowerCase().startsWith('de'));
  voice = de.find((v) => /anna|petra|helena|katja/i.test(v.name)) ?? de[0] ?? null;
  return voice;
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
  u.pitch = 1.05;
  u.volume = volume;
  s.speak(u);
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
}
