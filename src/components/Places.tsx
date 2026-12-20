import { createContext, type ComponentChildren } from 'preact';
import { useContext } from 'preact/hooks';

/**
 * Bildkarten für Schnitzeljagden: einfache Bilder von Orten in der Wohnung.
 * Schwarze Umrisse mit hellen Flächen, damit sie auch schwarz-weiß gedruckt erkennbar sind.
 * Alle im Raster 0–100.
 */

const INK = '#1b1b1b';
const C = {
  metal: '#dfe6ee',
  wood: '#c8925e',
  woodDark: '#7a4b2e',
  blue: '#7fb2e5',
  blueLight: '#d6e8f8',
  red: '#e25a4f',
  green: '#5fa36a',
  yellow: '#f2c94c',
  white: '#ffffff',
  grey: '#b9c0c8',
};

/** Ausschnitt (für die Lupe in der Stationen-Jagd); Standard: ganzes Bild */
const View = createContext({ viewBox: '0 0 100 100', cls: 'place-pic' });

/** Ein Ortsbild, nur ein Ausschnitt davon (viewBox im Raster 0–100). */
export function PlaceView({ id, viewBox, class: cls = 'place-pic' }: { id: string; viewBox: string; class?: string }) {
  const place = PLACES.find((p) => p.id === id);
  if (!place) return null;
  return <View.Provider value={{ viewBox, cls }}>{place.pic()}</View.Provider>;
}

function Pic({ children }: { children: ComponentChildren }) {
  const v = useContext(View);
  return (
    <svg
      viewBox={v.viewBox}
      class={v.cls}
      fill="none"
      stroke={INK}
      stroke-width="3"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export interface Place {
  id: string;
  name: string;
  pic: () => preact.JSX.Element;
}

export const PLACES: Place[] = [
  {
    id: 'kuehlschrank',
    name: 'Kühlschrank',
    pic: () => (
      <Pic>
        <rect x="28" y="8" width="44" height="84" rx="6" fill={C.metal} />
        <path d="M28 38h44" />
        <path d="M62 18v12M62 48v18" stroke-width="4" />
        <path d="M34 92v4M66 92v4" />
        <circle cx="40" cy="22" r="3" fill={C.red} />
        <rect x="36" y="50" width="12" height="9" rx="1.5" fill={C.yellow} />
      </Pic>
    ),
  },
  {
    id: 'klavier',
    name: 'Klavier',
    pic: () => (
      <Pic>
        <rect x="12" y="24" width="76" height="8" rx="2" fill={C.woodDark} />
        <rect x="14" y="32" width="72" height="50" fill={C.wood} />
        <rect x="16" y="50" width="68" height="13" fill={C.white} />
        <path d="M24.5 50v13M33 50v13M41.5 50v13M50 50v13M58.5 50v13M67 50v13M75.5 50v13" stroke-width="1.5" />
        <g fill={INK} stroke="none">
          <rect x="22" y="50" width="5" height="8" />
          <rect x="30.5" y="50" width="5" height="8" />
          <rect x="47.5" y="50" width="5" height="8" />
          <rect x="56" y="50" width="5" height="8" />
          <rect x="64.5" y="50" width="5" height="8" />
        </g>
        <rect x="38" y="36" width="24" height="10" rx="1.5" fill={C.white} />
        <path d="M18 82v10M82 82v10" stroke-width="4" />
      </Pic>
    ),
  },
  {
    id: 'bett',
    name: 'Bett',
    pic: () => (
      <Pic>
        <rect x="8" y="30" width="12" height="56" rx="3" fill={C.wood} />
        <rect x="20" y="58" width="72" height="14" rx="2" fill={C.white} />
        <ellipse cx="32" cy="52" rx="11" ry="7" fill={C.white} />
        <path d="M44 46h42a6 6 0 0 1 6 6v20H44z" fill={C.blue} />
        <path d="M92 72v14M20 72v14" stroke-width="4" />
      </Pic>
    ),
  },
  {
    id: 'sofa',
    name: 'Sofa',
    pic: () => (
      <Pic>
        <rect x="18" y="30" width="64" height="30" rx="8" fill={C.red} />
        <rect x="14" y="56" width="72" height="16" rx="4" fill={C.red} />
        <rect x="6" y="46" width="16" height="30" rx="6" fill={C.red} />
        <rect x="78" y="46" width="16" height="30" rx="6" fill={C.red} />
        <path d="M50 58v14" stroke-width="2" />
        <path d="M14 76v8M86 76v8" stroke-width="4" />
      </Pic>
    ),
  },
  {
    id: 'badewanne',
    name: 'Badewanne',
    pic: () => (
      <Pic>
        <path d="M8 50h84v8a20 20 0 0 1-20 20H28A20 20 0 0 1 8 58z" fill={C.white} />
        <path d="M14 50V22a8 8 0 0 1 16 0v4" />
        <path d="M30 30v6" stroke-width="2" />
        <circle cx="30" cy="40" r="1.5" fill={C.blue} stroke="none" />
        <path d="M22 78l-4 10M78 78l4 10" stroke-width="4" />
        <g fill={C.blueLight}>
          <circle cx="50" cy="42" r="6" />
          <circle cx="62" cy="38" r="5" />
          <circle cx="72" cy="44" r="4" />
        </g>
      </Pic>
    ),
  },
  {
    id: 'waschmaschine',
    name: 'Waschmaschine',
    pic: () => (
      <Pic>
        <rect x="18" y="10" width="64" height="82" rx="5" fill={C.white} />
        <path d="M18 28h64" />
        <circle cx="70" cy="19" r="4" fill={C.grey} />
        <rect x="26" y="16" width="20" height="6" rx="1.5" fill={C.grey} />
        <circle cx="50" cy="60" r="22" fill={C.grey} />
        <circle cx="50" cy="60" r="15" fill={C.blue} />
        <path d="M40 62q5-5 10 0t10 0" stroke={C.white} stroke-width="2.5" />
      </Pic>
    ),
  },
  {
    id: 'garderobe',
    name: 'Garderobe',
    pic: () => (
      <Pic>
        <rect x="8" y="14" width="84" height="8" rx="2" fill={C.wood} />
        <path d="M24 22v6M50 22v6M76 22v6" stroke-width="4" />
        <path d="M50 28c-6 0-14 4-16 10l-4 46h40l-4-46c-2-6-10-10-16-10z" fill={C.blue} />
        <path d="M50 30v54M44 36l6 8 6-8" />
        <path d="M18 28h12l2 10H16z" fill={C.red} />
        <path d="M76 28c-5 2-6 10-6 16 0 4 12 4 12 0 0-6-1-14-6-16z" fill={C.yellow} />
      </Pic>
    ),
  },
  {
    id: 'buecherregal',
    name: 'Bücherregal',
    pic: () => (
      <Pic>
        <rect x="14" y="8" width="72" height="84" fill={C.wood} />
        <path d="M14 36h72M14 64h72" />
        <g>
          <rect x="20" y="14" width="7" height="22" fill={C.red} />
          <rect x="27" y="17" width="7" height="19" fill={C.blue} />
          <rect x="34" y="14" width="6" height="22" fill={C.yellow} />
          <path d="M44 36l6-20 6 2-6 18z" fill={C.green} />
          <rect x="62" y="18" width="7" height="18" fill={C.white} />
          <rect x="69" y="14" width="8" height="22" fill={C.red} />
          <rect x="20" y="44" width="8" height="20" fill={C.green} />
          <rect x="28" y="42" width="6" height="22" fill={C.white} />
          <rect x="34" y="46" width="8" height="18" fill={C.blue} />
          <rect x="58" y="42" width="7" height="22" fill={C.yellow} />
          <rect x="65" y="45" width="7" height="19" fill={C.red} />
          <rect x="72" y="42" width="7" height="22" fill={C.blue} />
          <rect x="22" y="72" width="22" height="20" fill={C.white} />
          <rect x="50" y="70" width="8" height="22" fill={C.red} />
          <rect x="58" y="74" width="8" height="18" fill={C.yellow} />
        </g>
      </Pic>
    ),
  },
  {
    id: 'tisch',
    name: 'Tisch',
    pic: () => (
      <Pic>
        <rect x="6" y="44" width="88" height="8" rx="2" fill={C.wood} />
        <path d="M16 52v38M84 52v38" stroke-width="5" />
        <path d="M24 52l-6 12M76 52l6 12" stroke-width="2" />
        <path d="M58 44v-12h12v12" fill={C.red} />
        <path d="M70 35a4 4 0 0 1 0 6" />
        <path d="M30 44c0-8 4-12 8-12s8 4 8 12" fill={C.yellow} />
      </Pic>
    ),
  },
  {
    id: 'fenster',
    name: 'Fenster',
    pic: () => (
      <Pic>
        <rect x="18" y="10" width="64" height="74" fill={C.blueLight} />
        <path d="M50 10v74M18 46h64" />
        <rect x="12" y="84" width="76" height="6" rx="2" fill={C.wood} />
        <path d="M18 10c8 14 8 50 0 74" fill={C.red} />
        <path d="M82 10c-8 14-8 50 0 74" fill={C.red} />
        <circle cx="64" cy="26" r="6" fill={C.yellow} stroke="none" />
      </Pic>
    ),
  },
  {
    id: 'tuer',
    name: 'Tür',
    pic: () => (
      <Pic>
        <rect x="26" y="6" width="48" height="88" rx="2" fill={C.wood} />
        <rect x="33" y="14" width="34" height="30" rx="2" />
        <rect x="33" y="52" width="34" height="34" rx="2" />
        <circle cx="66" cy="50" r="3.5" fill={C.yellow} />
        <path d="M18 94h64" />
      </Pic>
    ),
  },
  {
    id: 'spielzeugkiste',
    name: 'Spielzeugkiste',
    pic: () => (
      <Pic>
        <circle cx="36" cy="40" r="10" fill={C.red} />
        <path d="M26 40h20M36 30v20" stroke-width="2" />
        <path d="M58 26l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill={C.yellow} />
        <rect x="70" y="30" width="12" height="18" rx="2" fill={C.green} />
        <rect x="12" y="46" width="76" height="42" rx="3" fill={C.blue} />
        <path d="M12 60h76" />
        <path d="M44 72h12" stroke-width="5" />
      </Pic>
    ),
  },
  {
    id: 'zahnputzbecher',
    name: 'Zahnputzbecher',
    pic: () => (
      <Pic>
        <path d="M38 12l4 40M58 10l-2 42" stroke-width="5" stroke={C.blue} />
        <rect x="36" y="6" width="8" height="12" rx="2" fill={C.white} transform="rotate(-6 40 12)" />
        <rect x="54" y="4" width="8" height="12" rx="2" fill={C.white} transform="rotate(4 58 10)" />
        <path d="M28 40h44l-6 50H34z" fill={C.yellow} />
        <path d="M30 52h40" stroke-width="2" />
      </Pic>
    ),
  },
  {
    id: 'herd',
    name: 'Herd',
    pic: () => (
      <Pic>
        <rect x="16" y="14" width="68" height="78" rx="4" fill={C.white} />
        <path d="M16 28h68" />
        <circle cx="28" cy="21" r="3" fill={C.grey} />
        <circle cx="40" cy="21" r="3" fill={C.grey} />
        <circle cx="60" cy="21" r="3" fill={C.grey} />
        <circle cx="72" cy="21" r="3" fill={C.grey} />
        <rect x="24" y="38" width="52" height="44" rx="3" fill={C.grey} />
        <rect x="30" y="46" width="40" height="26" rx="2" fill={C.yellow} />
        <path d="M30 36h40" stroke-width="4" />
      </Pic>
    ),
  },
  {
    id: 'toilette',
    name: 'Toilette',
    pic: () => (
      <Pic>
        <rect x="26" y="8" width="48" height="26" rx="4" fill={C.white} />
        <path d="M62 14h6" stroke-width="4" />
        <path d="M18 40h64v6a32 32 0 0 1-22 30v14H40V76a32 32 0 0 1-22-30z" fill={C.white} />
        <ellipse cx="50" cy="40" rx="32" ry="6" fill={C.blueLight} />
      </Pic>
    ),
  },
  {
    id: 'schrank',
    name: 'Schrank',
    pic: () => (
      <Pic>
        <rect x="16" y="6" width="68" height="84" rx="3" fill={C.wood} />
        <path d="M50 6v84" />
        <path d="M45 42v12M55 42v12" stroke-width="4" />
        <path d="M22 90v6M78 90v6" stroke-width="4" />
      </Pic>
    ),
  },
  {
    id: 'weihnachtsbaum',
    name: 'Weihnachtsbaum',
    pic: () => (
      <Pic>
        <path d="M50 14L30 40h10L24 60h12L18 82h64L64 60h12L60 40h10z" fill={C.green} />
        <rect x="44" y="82" width="12" height="10" fill={C.woodDark} />
        <path d="M50 4l2.5 5.5 6 .6-4.5 4 1.3 6L50 17l-5.3 3.1 1.3-6-4.5-4 6-.6z" fill={C.yellow} />
        <circle cx="44" cy="36" r="3" fill={C.red} />
        <circle cx="58" cy="52" r="3" fill={C.red} />
        <circle cx="38" cy="68" r="3" fill={C.yellow} />
        <circle cx="62" cy="74" r="3" fill={C.red} />
        <circle cx="50" cy="62" r="3" fill={C.blue} />
      </Pic>
    ),
  },
  {
    id: 'stiefel',
    name: 'Stiefel',
    pic: () => (
      <Pic>
        <path d="M18 14h22v50l20 8c8 3 10 8 10 14v4H18z" fill={C.red} />
        <path d="M18 80h52" />
        <path d="M18 14h22v10H18z" fill={C.white} />
        <path d="M54 22h22v40l12 6c4 2 6 6 6 10v12H54z" fill={C.blue} transform="translate(-4 0)" />
        <path d="M50 22h22v10H50z" fill={C.white} />
      </Pic>
    ),
  },
];

/** Wo der Fund liegt – zum Vorlesen nach einem Rätsel. */
export const PLACE_WO: Record<string, string> = {
  kuehlschrank: 'beim Kühlschrank',
  klavier: 'beim Klavier',
  bett: 'im Bett',
  sofa: 'auf dem Sofa',
  badewanne: 'in der Badewanne',
  waschmaschine: 'bei der Waschmaschine',
  garderobe: 'an der Garderobe',
  buecherregal: 'im Bücherregal',
  tisch: 'unter dem Tisch',
  fenster: 'am Fenster',
  tuer: 'an der Tür',
  spielzeugkiste: 'in der Spielzeugkiste',
  zahnputzbecher: 'beim Zahnputzbecher',
  herd: 'in der Küche beim Herd',
  toilette: 'im Klo',
  schrank: 'im Schrank',
  weihnachtsbaum: 'unter dem Weihnachtsbaum',
  stiefel: 'in den Stiefeln',
};
