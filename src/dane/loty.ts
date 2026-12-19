// Samoloty na żywo (ADR-0004): odczyt danych adsb.lol i wybór maszyn zarejestrowanych w krajach sąsiednich.
// Same obliczenia, bez UI i bez sieci.

// Kraj rejestracji wynika z adresu ICAO: każde państwo ma własny blok 24-bitowych adresów (ICAO, Annex 10).
export const KRAJE = [
  { kraj: 'de', od: 0x3c0000, do: 0x3fffff },
  { kraj: 'cz', od: 0x498000, do: 0x49ffff },
  { kraj: 'sk', od: 0x505c00, do: 0x505fff },
  { kraj: 'ua', od: 0x508000, do: 0x50ffff },
  { kraj: 'by', od: 0x510000, do: 0x5103ff },
  { kraj: 'lt', od: 0x503c00, do: 0x503fff },
  { kraj: 'ru', od: 0x100000, do: 0x1fffff },
] as const;
export type Kraj = (typeof KRAJE)[number]['kraj'];

// Adres z „~” nie jest adresem ICAO (np. TIS-B), więc kraju nie da się ustalić.
export function krajZAdresu(hex: string): Kraj | null {
  if (!/^[0-9a-f]{6}$/i.test(hex)) return null;
  const adres = parseInt(hex, 16);
  return KRAJE.find((k) => adres >= k.od && adres <= k.do)?.kraj ?? null;
}

// Jednostki jak w źródle: stopy, węzły, stopy na minutę, stopnie. Brak pola = samolot go nie nadaje.
export type Samolot = {
  hex: string;
  kraj: Kraj;
  lng: number;
  lat: number;
  czas: number; // ms: kiedy samolot był w tym miejscu
  znak?: string; // znak wywoławczy, np. DLH6AL
  rejestracja?: string;
  typ?: string; // kod typu, np. A321
  opisTypu?: string;
  kategoria?: string; // A1–B7 wg ADS-B
  wojskowy: boolean;
  wysokosc?: number; // barometryczna
  wysokoscGps?: number;
  predkosc?: number; // względem ziemi
  ias?: number;
  tas?: number;
  mach?: number;
  kurs?: number; // kierunek ruchu względem ziemi
  dziob?: number; // kierunek dziobu
  pionowa?: number;
  przechylenie?: number;
  zadanaWysokosc?: number; // ustawiona w autopilocie
  zadanyKurs?: number;
  tryby?: string[];
  qnh?: number;
  wiatrZ?: number;
  wiatr?: number;
  temperatura?: number;
  squawk?: string;
  awaria?: string; // stan awaryjny nadany przez załogę
  zrodlo: string; // np. adsb_icao, mlat
  sygnal?: number; // dBFS
};

const NAJSTARSZA_POZYCJA = 60; // s: starszej pozycji nie pokazujemy

const liczbaZ = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : undefined);
const tekstZ = (x: unknown) => (typeof x === 'string' && x.trim() ? x.trim() : undefined);

// Z odpowiedzi adsb.lol zostają maszyny z krajów sąsiednich, które lecą. Na ziemi i pojazdy lotniskowe odpadają.
export function odczytajLoty(dane: unknown, odebrano: number): Samolot[] {
  const lista = (dane as { ac?: unknown } | null)?.ac;
  if (!Array.isArray(lista)) throw new Error('Nieznany format danych o lotach');
  return lista.flatMap((a: Record<string, unknown> | null): Samolot[] => {
    const hex = tekstZ(a?.hex);
    const kraj = hex && krajZAdresu(hex);
    if (!a || !hex || !kraj) return [];
    const lat = liczbaZ(a.lat), lng = liczbaZ(a.lon), wiek = liczbaZ(a.seen_pos) ?? 0;
    const kategoria = tekstZ(a.category);
    if (lat === undefined || lng === undefined || wiek > NAJSTARSZA_POZYCJA) return [];
    if (a.alt_baro === 'ground' || kategoria?.startsWith('C')) return [];
    const awaria = tekstZ(a.emergency);
    return [{
      hex, kraj, lng, lat, czas: odebrano - wiek * 1000,
      znak: tekstZ(a.flight), rejestracja: tekstZ(a.r), typ: tekstZ(a.t), opisTypu: tekstZ(a.desc), kategoria,
      wojskowy: ((liczbaZ(a.dbFlags) ?? 0) & 1) === 1,
      wysokosc: liczbaZ(a.alt_baro), wysokoscGps: liczbaZ(a.alt_geom),
      predkosc: liczbaZ(a.gs), ias: liczbaZ(a.ias), tas: liczbaZ(a.tas), mach: liczbaZ(a.mach),
      kurs: liczbaZ(a.track), dziob: liczbaZ(a.true_heading),
      pionowa: liczbaZ(a.baro_rate) ?? liczbaZ(a.geom_rate), przechylenie: liczbaZ(a.roll),
      zadanaWysokosc: liczbaZ(a.nav_altitude_mcp) ?? liczbaZ(a.nav_altitude_fms), zadanyKurs: liczbaZ(a.nav_heading),
      tryby: Array.isArray(a.nav_modes) ? a.nav_modes.filter((m) => typeof m === 'string') : undefined,
      qnh: liczbaZ(a.nav_qnh), wiatrZ: liczbaZ(a.wd), wiatr: liczbaZ(a.ws), temperatura: liczbaZ(a.oat),
      squawk: tekstZ(a.squawk), awaria: awaria === 'none' ? undefined : awaria,
      zrodlo: tekstZ(a.type) ?? '', sygnal: liczbaZ(a.rssi),
    }];
  });
}

const NAJDLUZSZE_PRZESUNIECIE = 60; // s: dalej samolot mógł już skręcić, więc stoi w miejscu
const KM_NA_WEZEL = 1.852;
const KM_NA_STOPIEN = 111.2;

// Miejsce samolotu w danej chwili: między odczytami leci dalej z ostatnią prędkością i kursem.
export function miejsceWChwili(s: Samolot, teraz: number): [number, number] {
  if (s.predkosc === undefined || s.kurs === undefined) return [s.lng, s.lat];
  const sekundy = Math.min(Math.max((teraz - s.czas) / 1000, 0), NAJDLUZSZE_PRZESUNIECIE);
  const km = (s.predkosc * KM_NA_WEZEL * sekundy) / 3600;
  const kat = (s.kurs * Math.PI) / 180;
  return [
    s.lng + (km * Math.sin(kat)) / (KM_NA_STOPIEN * Math.cos((s.lat * Math.PI) / 180)),
    s.lat + (km * Math.cos(kat)) / KM_NA_STOPIEN,
  ];
}

export const metry = (stopy: number) => Math.round(stopy * 0.3048);
export const kmh = (wezly: number) => Math.round(wezly * KM_NA_WEZEL);
export const ms = (stopyNaMinute: number) => Math.round(stopyNaMinute * 0.00508 * 10) / 10;

// Ile maszyn z każdego kraju, od najliczniejszych. Krajów bez samolotów nie ma na liście.
export function policzKraje(samoloty: readonly Samolot[]): { kraj: Kraj; ile: number }[] {
  return KRAJE.map(({ kraj }) => ({ kraj, ile: samoloty.filter((s) => s.kraj === kraj).length }))
    .filter((k) => k.ile > 0)
    .sort((a, b) => b.ile - a.ile);
}
