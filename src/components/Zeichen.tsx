/** Geheimzeichen: einfache Formen, die man schnell von Hand auf einen Zettel malen kann. */
const FORM: Record<string, string> = {
  A: 'M20 6 A14 14 0 1 0 20 34 A14 14 0 1 0 20 6',
  B: 'M20 6 L35 33 L5 33 Z',
  C: 'M8 8 L32 32 M32 8 L8 32',
  D: 'M7 7 H33 V33 H7 Z',
  E: 'M20 4 L24.5 15 L36 16 L27 23.5 L30 35 L20 28.5 L10 35 L13 23.5 L4 16 L15.5 15 Z',
  F: 'M25 5 A15.5 15.5 0 1 0 25 35 A19 19 0 0 1 25 5 Z',
  H: 'M20 34 C-4 18 8 2 20 13 C32 2 44 18 20 34 Z',
  I: 'M20 35 V6 M9 17 L20 6 L31 17',
  K: 'M24 4 L10 22 H20 L15 36 L31 16 H21 Z',
  L: 'M20 20 C22 16 27 20 24 25 C20 31 10 27 11 18 C12 8 27 5 32 15 C36 24 31 33 22 35',
  M: 'M4 14 Q10 5 16 14 T28 14 T37 12 M4 28 Q10 19 16 28 T28 28 T37 26',
  N: 'M20 6 V34 M6 20 H34',
  O: 'M20 4 C28 16 32 20 32 25 A12 11 0 0 1 8 25 C8 20 12 16 20 4 Z',
  R: 'M4 20 Q20 4 36 20 Q20 36 4 20 Z M20 16.5 A3.5 3.5 0 1 0 20 23.5 A3.5 3.5 0 1 0 20 16.5',
  S: 'M20 13 A7 7 0 1 0 20 27 A7 7 0 1 0 20 13 M20 3 V8 M20 32 V37 M3 20 H8 M32 20 H37 M8 8 L11.5 11.5 M28.5 28.5 L32 32 M32 8 L28.5 11.5 M11.5 28.5 L8 32',
  T: 'M10 36 V5 L33 13 L10 21',
  U: 'M13 5 V35 M27 5 V35 M5 13 H35 M5 27 H35',
  V: 'M4 9 H36 V32 H4 Z L20 23 L36 9',
  /** kommt in keinem Schlüssel vor – nur auf dem falschen Zettel */
  '?': 'M6 19 L20 6 L34 19 M10 16 V34 H30 V16 M17 34 V25 H23 V34',
};

export function Zeichen({ id, size = 40 }: { id: string; size?: number | string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      class="zeichen"
      fill="none"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d={FORM[id]} />
    </svg>
  );
}
