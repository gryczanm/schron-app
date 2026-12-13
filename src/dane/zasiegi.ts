// Zasięgi (#73, ADR-0003): edukacyjna warstwa przybliżonych zasięgów broni od granicy Białorusi
// i Obwodu Królewieckiego. Same obliczenia, bez UI i bez sieci: granice są dołączone do aplikacji.
import type { Feature, MultiLineString } from 'geojson';
import type { Punkt } from './zbior.ts';

export type Skad = 'bialorus' | 'krolewiec';
export type Pierscien = [number, number][]; // [lng, lat], obrys zamknięty
export type Granice = Record<Skad, Pierscien>;

export type IdSystemu = 'artyleria' | 'tornado' | 'polonez' | 'iskander';
export type System = {
  id: IdSystemu;
  km: number; // przybliżony zasięg z otwartych źródeł
  skad: Skad[];
  kolor: string;
  zrodlo: string;
};

// Od najkrótszego zasięgu. Wartości i źródła: issue #73.
export const SYSTEMY: readonly System[] = [
  { id: 'artyleria', km: 30, skad: ['bialorus', 'krolewiec'], kolor: '#b91c1c', zrodlo: 'https://en.wikipedia.org/wiki/2S19_Msta-S' },
  {
    id: 'tornado', km: 120, skad: ['bialorus', 'krolewiec'], kolor: '#db2777',
    zrodlo: 'https://armyrecognition.com/military-products/army/artillery-vehicles-and-weapons/multiple-launch-rocket-systems/tornado-s-9k515-mlrs',
  },
  { id: 'polonez', km: 300, skad: ['bialorus'], kolor: '#7c3aed', zrodlo: 'https://en.wikipedia.org/wiki/Polonez_(multiple_rocket_launcher)' },
  { id: 'iskander', km: 500, skad: ['bialorus', 'krolewiec'], kolor: '#1e3a8a', zrodlo: 'https://missilethreat.csis.org/missile/ss-26-2/' },
];

const KM_NA_STOPIEN_SZER = 110.574;
const KM_NA_STOPIEN_DL = 111.32; // na równiku, mnożone przez cos(szerokości)

// Odległość w km od punktu do granicy państwa; 0 wewnątrz. Rzut płaski wokół punktu:
// przy odległościach do 500 km błąd to ok. 1%, mniej niż dokładność samych zasięgów.
export function odlegloscOdGranicy(lng: number, lat: number, obrys: Pierscien): number {
  if (wewnatrz(lng, lat, obrys)) return 0;
  const kx = KM_NA_STOPIEN_DL * Math.cos((lat * Math.PI) / 180);
  let najmniej = Infinity; // kwadrat odległości, pierwiastek na końcu
  for (let i = 0; i < obrys.length - 1; i++) {
    const ax = (obrys[i][0] - lng) * kx, ay = (obrys[i][1] - lat) * KM_NA_STOPIEN_SZER;
    const bx = (obrys[i + 1][0] - lng) * kx, by = (obrys[i + 1][1] - lat) * KM_NA_STOPIEN_SZER;
    const dx = bx - ax, dy = by - ay;
    const dl2 = dx * dx + dy * dy;
    // Najbliższy punkt odcinka AB do początku układu (czyli do punktu).
    const t = dl2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / dl2));
    const x = ax + t * dx, y = ay + t * dy;
    if (x * x + y * y < najmniej) najmniej = x * x + y * y;
  }
  return Math.sqrt(najmniej);
}

// Promień w poziomie (ray casting).
function wewnatrz(lng: number, lat: number, obrys: Pierscien): boolean {
  let w = false;
  for (let i = 0, j = obrys.length - 1; i < obrys.length; j = i++) {
    const [xi, yi] = obrys[i], [xj, yj] = obrys[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) w = !w;
  }
  return w;
}

export type Siatka = { zachod: number; poludnie: number; krok: number; nx: number; ny: number };
// Obszar siatek z zapasem: linia 500 km od Obwodu Królewieckiego sięga za zachodnią granicę Polski. Do 33° E i 60° N.
// Linie: krok 0,05°, liczone raz w skrypcie `npm run granice` (ok. 0,7 s), bo przy rzadszej siatce
// pierścienie 30 km wokół Obwodu Królewieckiego i Białorusi zlewają się w przesmyku suwalskim.
export const SIATKA: Siatka = { zachod: 9, poludnie: 45, krok: 0.05, nx: 481, ny: 301 };
// Liczniki: krok 0,1° w przeglądarce (ok. 0,2 s). Interpolacja traci najwyżej ok. 1 km, liczby różnią się o ok. 1%.
export const SIATKA_LICZNIKOW: Siatka = { zachod: 9, poludnie: 45, krok: 0.1, nx: 241, ny: 151 };

// Odległość od granicy w każdym węźle siatki, liczona raz dla każdego państwa.
export function poleOdleglosci(obrys: Pierscien, siatka: Siatka = SIATKA): Float32Array {
  const pole = new Float32Array(siatka.nx * siatka.ny);
  for (let j = 0; j < siatka.ny; j++) {
    for (let i = 0; i < siatka.nx; i++) {
      pole[j * siatka.nx + i] = odlegloscOdGranicy(siatka.zachod + i * siatka.krok, siatka.poludnie + j * siatka.krok, obrys);
    }
  }
  return pole;
}

// Wartość pola w dowolnym miejscu: interpolacja dwuliniowa między czterema węzłami; poza siatką Infinity.
export function odczytajPole(pole: ArrayLike<number>, lng: number, lat: number, siatka: Siatka = SIATKA): number {
  const x = (lng - siatka.zachod) / siatka.krok, y = (lat - siatka.poludnie) / siatka.krok;
  if (x < 0 || y < 0 || x > siatka.nx - 1 || y > siatka.ny - 1) return Infinity;
  const i = Math.min(Math.floor(x), siatka.nx - 2), j = Math.min(Math.floor(y), siatka.ny - 2);
  const fx = x - i, fy = y - j;
  const w = (a: number, b: number) => pole[b * siatka.nx + a];
  return (w(i, j) * (1 - fx) + w(i + 1, j) * fx) * (1 - fy) + (w(i, j + 1) * (1 - fx) + w(i + 1, j + 1) * fx) * fy;
}

// Linia zasięgu: izolinia pola odległości na poziomie km (marching squares). Odcinki
// sąsiednich komórek łączą się po identyfikatorze wspólnej krawędzi, więc linie są ciągłe.
export function liniaZasiegu(pole: ArrayLike<number>, km: number, siatka: Siatka = SIATKA): [number, number][][] {
  const { nx, ny, zachod, poludnie, krok } = siatka;
  const v = (i: number, j: number) => pole[j * nx + i] - km;
  // Punkt przecięcia na krawędzi: pozioma h(i,j) łączy węzły (i,j)–(i+1,j), pionowa w(i,j): (i,j)–(i,j+1).
  const punkt = (krawedz: string): [number, number] => {
    const [rodzaj, si, sj] = krawedz.split(':');
    const i = Number(si), j = Number(sj);
    const a = v(i, j), b = rodzaj === 'h' ? v(i + 1, j) : v(i, j + 1);
    const t = a / (a - b);
    const x = rodzaj === 'h' ? i + t : i, y = rodzaj === 'h' ? j : j + t;
    return [Number((zachod + x * krok).toFixed(4)), Number((poludnie + y * krok).toFixed(4))];
  };

  const sasiedzi = new Map<string, string[]>();
  const polacz = (a: string, b: string) => {
    sasiedzi.set(a, [...(sasiedzi.get(a) ?? []), b]);
    sasiedzi.set(b, [...(sasiedzi.get(b) ?? []), a]);
  };
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const lg = v(i, j) < 0, pg = v(i + 1, j) < 0, pd = v(i + 1, j + 1) < 0, ld = v(i, j + 1) < 0;
      const dol = lg !== pg ? `h:${i}:${j}` : null;
      const prawo = pg !== pd ? `w:${i + 1}:${j}` : null;
      const gora = ld !== pd ? `h:${i}:${j + 1}` : null;
      const lewo = lg !== ld ? `w:${i}:${j}` : null;
      const krawedzie = [dol, prawo, gora, lewo].filter((k): k is string => k != null);
      if (krawedzie.length === 2) polacz(krawedzie[0], krawedzie[1]);
      else if (krawedzie.length === 4) {
        // Siodło: środek komórki rozstrzyga, które rogi są połączone.
        const srodek = (v(i, j) + v(i + 1, j) + v(i + 1, j + 1) + v(i, j + 1)) / 4 < 0;
        if (srodek === lg) (polacz(dol!, prawo!), polacz(gora!, lewo!));
        else (polacz(dol!, lewo!), polacz(prawo!, gora!));
      }
    }
  }

  const odwiedzone = new Set<string>();
  const idz = (od: string, z: string | null) => {
    const droga = [od];
    odwiedzone.add(od);
    let poprzedni = z, biezacy = od;
    for (;;) {
      const dalej = (sasiedzi.get(biezacy) ?? []).find((s) => s !== poprzedni && !odwiedzone.has(s));
      if (!dalej) break;
      droga.push(dalej);
      odwiedzone.add(dalej);
      [poprzedni, biezacy] = [biezacy, dalej];
    }
    return droga;
  };
  const linie: [number, number][][] = [];
  // Najpierw linie otwarte (od końca na brzegu siatki), potem zamknięte pętle.
  const poczatki = [...sasiedzi.keys()].sort((a, b) => sasiedzi.get(a)!.length - sasiedzi.get(b)!.length);
  for (const start of poczatki) {
    if (odwiedzone.has(start)) continue;
    const droga = idz(start, null);
    const pierwszy = sasiedzi.get(start)!;
    if (pierwszy.length === 2 && pierwszy.includes(droga[droga.length - 1])) droga.push(start); // domknięcie pętli
    linie.push(droga.map(punkt));
  }
  return linie;
}

export type WZasiegu = Record<IdSystemu, { razem: number; calodobowe: number }>;
export type LiniaZasiegu = Feature<MultiLineString, { id: IdSystemu; km: number; kolor: string }>;

const polaPanstw = (granice: Granice, siatka: Siatka): Record<Skad, Float32Array> => ({
  bialorus: poleOdleglosci(granice.bialorus, siatka),
  krolewiec: poleOdleglosci(granice.krolewiec, siatka),
});

// Linie zasięgów dla mapy. Pole systemu z kilku państw to minimum ich pól.
export function linieZasiegow(granice: Granice, siatka: Siatka = SIATKA): LiniaZasiegu[] {
  const pola = polaPanstw(granice, siatka);
  return SYSTEMY.map((s) => {
    const pole = s.skad.length === 1 ? pola[s.skad[0]] : pola.bialorus.map((d, k) => Math.min(d, pola.krolewiec[k]));
    return {
      type: 'Feature',
      geometry: { type: 'MultiLineString', coordinates: liniaZasiegu(pole, s.km, siatka) },
      properties: { id: s.id, km: s.km, kolor: s.kolor },
    };
  });
}

// Ile punktów schronienia (i ilu Całodobowych) leży w zasięgu każdego systemu.
export function policzWZasiegu(punkty: Punkt[], granice: Granice, siatka: Siatka = SIATKA_LICZNIKOW): WZasiegu {
  const pola = polaPanstw(granice, siatka);
  const wynik = Object.fromEntries(SYSTEMY.map((s) => [s.id, { razem: 0, calodobowe: 0 }])) as WZasiegu;
  for (const p of punkty) {
    const odl: Record<Skad, number> = {
      bialorus: odczytajPole(pola.bialorus, p.lng, p.lat, siatka),
      krolewiec: odczytajPole(pola.krolewiec, p.lng, p.lat, siatka),
    };
    for (const s of SYSTEMY) {
      if (Math.min(...s.skad.map((z) => odl[z])) > s.km) continue;
      wynik[s.id].razem++;
      if (p.d === 0) wynik[s.id].calodobowe++;
    }
  }
  return wynik;
}
