// Samoloty na żywo w zakładce „Zasięgi broni” (ADR-0004): maszyny zarejestrowane w krajach sąsiednich.
// Warstwa jest wyłączona domyślnie i pyta o dane tylko, gdy jest włączona i widoczna.
import { useEffect, useState, type ReactNode } from 'react';
import { Layer, Source, useMap } from 'react-map-gl/maplibre';
import { kmh, metry, miejsceWChwili, ms, odczytajLoty, policzKraje, type Samolot } from './dane/loty.ts';
import { liczba, t } from './teksty.ts';

// Adres pośrednika (posrednik/loty.js). W `npm run dev` pośrednikiem jest serwer Vite.
// Bez adresu sekcji z samolotami nie ma, a reszta zakładki działa jak wcześniej.
const ADRES: string = import.meta.env.VITE_LOTY_URL || (import.meta.env.DEV ? `${import.meta.env.BASE_URL}loty` : '');
export const LOTY_DOSTEPNE = ADRES !== '';

const ODSTEP = 15_000; // ms między odczytami; pośrednik ma nowe dane co 30 s
const NAJDLUZSZY_ODSTEP = 60_000; // po kolejnych błędach pytamy coraz rzadziej
const WAZNOSC = 90_000; // ms: starszych pozycji nie pokazujemy, gdy źródło milczy

export type StanLotow = { samoloty: Samolot[]; odebrano: number | null; blad: boolean };
const PUSTY: StanLotow = { samoloty: [], odebrano: null, blad: false };

export function useLoty(wlaczone: boolean): StanLotow {
  const [stan, setStan] = useState(PUSTY);
  useEffect(() => {
    if (!wlaczone || !LOTY_DOSTEPNE) return setStan(PUSTY);
    let koniec = false;
    let trwa = false;
    let odstep = ODSTEP;
    let czas: ReturnType<typeof setTimeout>;
    const pobierz = async () => {
      clearTimeout(czas);
      if (koniec || trwa || document.hidden) return; // w tle nie pyta; wznawia visibilitychange
      trwa = true;
      try {
        const odp = await fetch(ADRES, { signal: AbortSignal.timeout(9000) });
        if (!odp.ok) throw new Error(`HTTP ${odp.status}`);
        // X-Wiek: ile sekund dane czekały w pośredniku.
        const odebrano = Date.now() - (Number(odp.headers.get('X-Wiek')) || 0) * 1000;
        const samoloty = odczytajLoty(await odp.json(), odebrano);
        odstep = ODSTEP;
        if (!koniec) setStan({ samoloty, odebrano, blad: false });
      } catch {
        odstep = Math.min(odstep * 2, NAJDLUZSZY_ODSTEP);
        if (!koniec) {
          setStan((s) => ({ ...s, blad: true, samoloty: s.samoloty.filter((x) => Date.now() - x.czas < WAZNOSC) }));
        }
      }
      trwa = false;
      if (!koniec) czas = setTimeout(pobierz, odstep);
    };
    const wznow = () => void pobierz();
    document.addEventListener('visibilitychange', wznow);
    addEventListener('online', wznow);
    wznow();
    return () => {
      koniec = true;
      clearTimeout(czas);
      document.removeEventListener('visibilitychange', wznow);
      removeEventListener('online', wznow);
    };
  }, [wlaczone]);
  return stan;
}

// ---------- Mapa ----------

const IKONA = 'samolot';
const IKONA_WYBRANA = 'samolot-wybrany';

// Sylwetka z dziobem na północ, rysowana w przeglądarce: bez dodatkowego pliku i bez sieci.
function narysuj(kolor: string): ImageData | null {
  const bok = 64;
  const plotno = document.createElement('canvas');
  plotno.width = plotno.height = bok;
  const c = plotno.getContext('2d');
  if (!c) return null;
  const sylwetka = new Path2D('M32 5 C35 5 36.5 10 36.5 15 L36.5 25 L58 39 L58 44 L36.5 37.5 L36 50 L43 56 L43 59.5 L32 56.5 L21 59.5 L21 56 L28 50 L27.5 37.5 L6 44 L6 39 L27.5 25 L27.5 15 C27.5 10 29 5 32 5 Z');
  c.lineJoin = 'round';
  c.lineWidth = 6;
  c.strokeStyle = '#fff';
  c.stroke(sylwetka);
  c.fillStyle = kolor;
  c.fill(sylwetka);
  return c.getImageData(0, 0, bok, bok);
}

export function SamolotyNaMapie({ samoloty, wybrany }: { samoloty: readonly Samolot[]; wybrany: string | null }) {
  const { current: m } = useMap();
  const [gotowe, setGotowe] = useState(false);
  const [teraz, setTeraz] = useState(Date.now);

  useEffect(() => {
    const mapa = m?.getMap();
    if (!mapa) return;
    for (const [nazwa, kolor] of [[IKONA, '#0369a1'], [IKONA_WYBRANA, '#0f172a']] as const) {
      const obraz = narysuj(kolor);
      if (obraz && !mapa.hasImage(nazwa)) mapa.addImage(nazwa, obraz, { pixelRatio: 2 });
    }
    setGotowe(true);
  }, [m]);

  // Co sekundę samoloty przesuwają się z ostatnią prędkością, a nowy odczyt poprawia ich miejsce.
  useEffect(() => {
    setTeraz(Date.now());
    const zegar = setInterval(() => setTeraz(Date.now()), 1000);
    return () => clearInterval(zegar);
  }, [samoloty]);

  if (!gotowe) return null;
  return (
    <Source
      id="samoloty"
      type="geojson"
      data={{
        type: 'FeatureCollection',
        features: samoloty.map((s) => ({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: miejsceWChwili(s, teraz) },
          properties: {
            hex: s.hex, nazwa: s.znak ?? s.rejestracja ?? s.hex.toUpperCase(), kurs: s.kurs ?? s.dziob ?? 0,
            ikona: s.hex === wybrany ? IKONA_WYBRANA : IKONA,
          },
        })),
      }}
    >
      <Layer
        id="samolot"
        type="symbol"
        layout={{
          'icon-image': ['get', 'ikona'], 'icon-rotate': ['get', 'kurs'], 'icon-rotation-alignment': 'map',
          'icon-allow-overlap': true, 'icon-ignore-placement': true,
          'text-field': ['get', 'nazwa'], 'text-font': ['Noto Sans Bold'], 'text-size': 11, 'text-offset': [0, 1.6],
          'text-anchor': 'top', 'text-optional': true,
        }}
        paint={{ 'text-color': '#0f172a', 'text-halo-color': '#fff', 'text-halo-width': 2 }}
      />
    </Source>
  );
}

// ---------- Panel „Zasięgi broni”: sekcja z samolotami ----------

const nazwaSamolotu = (s: Samolot) => s.znak ?? s.rejestracja ?? s.hex.toUpperCase();
const godzina = (chwila: number) => new Date(chwila).toLocaleTimeString([t.kod, 'pl']);

type WlasciwosciSekcji = { wlaczone: boolean; przelacz: () => void; stan: StanLotow; onWybierz: (s: Samolot) => void };

export function SekcjaLotow({ wlaczone, przelacz, stan, onWybierz }: WlasciwosciSekcji) {
  const { samoloty, odebrano, blad } = stan;
  const kraje = policzKraje(samoloty).map((k) => `${t.loty.kraje[k.kraj]}: ${k.ile}`).join(' · ');
  return (
    <section className="loty" aria-labelledby="loty-tytul">
      <label className="zasieg">
        <input type="checkbox" checked={wlaczone} onChange={przelacz} />
        <span className="loty-ikona" aria-hidden>
          ✈
        </span>
        <span>
          <strong id="loty-tytul">{t.loty.tytul}</strong>
          <small>{t.loty.opis}</small>
        </span>
      </label>
      {wlaczone && (
        <>
          <p className="zastrzezenie loty-zastrzezenie">{t.loty.zastrzezenie}</p>
          <p className="opis" role="status">
            {blad ? t.loty.blad : odebrano === null ? t.loty.wczytywanie : samoloty.length === 0 ? t.loty.brak : kraje}
          </p>
          {samoloty.length > 0 && (
            <ul className="loty-lista">
              {[...samoloty].sort((a, b) => nazwaSamolotu(a).localeCompare(nazwaSamolotu(b))).map((s) => (
                <li key={s.hex}>
                  <button onClick={() => onWybierz(s)}>
                    <strong>{nazwaSamolotu(s)}</strong>
                    <small>
                      {[t.loty.kraje[s.kraj], s.opisTypu ?? s.typ, s.wysokosc !== undefined && `${liczba(metry(s.wysokosc))} m`]
                        .filter(Boolean)
                        .join(' · ')}
                    </small>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="stopka">
            {t.loty.dane}{' '}
            <a href="https://www.adsb.lol" target="_blank" rel="noopener noreferrer">
              adsb.lol
            </a>
            ,{' '}
            <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">
              ODbL 1.0
            </a>
            {odebrano !== null && ` · ${t.loty.odczyt(godzina(odebrano))}`}
          </p>
        </>
      )}
    </section>
  );
}

// ---------- Panel samolotu ----------

const dokladnie = (n: number, miejsca: number) => n.toLocaleString([t.kod, 'pl'], { maximumFractionDigits: miejsca });
const wysokosc = (stopy?: number) => stopy !== undefined && `${liczba(metry(stopy))} m (${liczba(stopy)} ft)`;
const predkosc = (wezly?: number) => wezly !== undefined && `${liczba(kmh(wezly))} km/h (${dokladnie(wezly, 0)} kt)`;
const stopnie = (n?: number) => n !== undefined && `${dokladnie(n, 0)}°`;

type Wiersz = [nazwa: string, wartosc: ReactNode];
// Wszystko, co samolot nadaje. Wiersze bez wartości znikają, bo nie każda maszyna nadaje każde pole.
function wiersze(s: Samolot): { naglowek: string; wiersze: Wiersz[] }[] {
  const p = t.loty.pola;
  const grupy: { naglowek: string; wiersze: Wiersz[] }[] = [
    {
      naglowek: t.loty.grupy.maszyna,
      wiersze: [
        [p.kraj, t.loty.kraje[s.kraj]],
        [p.rejestracja, s.rejestracja],
        [p.typ, s.opisTypu && s.typ ? `${s.opisTypu} (${s.typ})` : (s.opisTypu ?? s.typ)],
        [p.kategoria, s.kategoria && (t.loty.kategorie[s.kategoria] ?? s.kategoria)],
        [p.wojskowy, s.wojskowy && t.loty.tak],
        [p.icao, s.hex.toUpperCase()],
      ],
    },
    {
      naglowek: t.loty.grupy.lot,
      wiersze: [
        [p.wysokosc, wysokosc(s.wysokosc)],
        [p.wysokoscGps, wysokosc(s.wysokoscGps)],
        [p.pionowa, s.pionowa !== undefined && `${dokladnie(ms(s.pionowa), 1)} m/s (${liczba(s.pionowa)} ft/min)`],
        [p.predkosc, predkosc(s.predkosc)],
        [p.tas, predkosc(s.tas)],
        [p.ias, predkosc(s.ias)],
        [p.mach, s.mach !== undefined && dokladnie(s.mach, 2)],
        [p.kurs, stopnie(s.kurs)],
        [p.dziob, stopnie(s.dziob)],
        [p.przechylenie, stopnie(s.przechylenie)],
      ],
    },
    {
      naglowek: t.loty.grupy.autopilot,
      wiersze: [
        [p.zadanaWysokosc, wysokosc(s.zadanaWysokosc)],
        [p.zadanyKurs, stopnie(s.zadanyKurs)],
        [p.tryby, s.tryby?.join(', ')],
        [p.qnh, s.qnh !== undefined && `${dokladnie(s.qnh, 1)} hPa`],
      ],
    },
    {
      naglowek: t.loty.grupy.pogoda,
      wiersze: [
        [p.wiatr, s.wiatr !== undefined && `${liczba(kmh(s.wiatr))} km/h${s.wiatrZ !== undefined ? ` (${t.loty.zKierunku(s.wiatrZ)})` : ''}`],
        [p.temperatura, s.temperatura !== undefined && `${s.temperatura} °C`],
      ],
    },
    {
      naglowek: t.loty.grupy.sygnal,
      wiersze: [
        [p.squawk, s.squawk && (t.loty.kody[s.squawk] ? `${s.squawk} – ${t.loty.kody[s.squawk]}` : s.squawk)],
        [p.awaria, s.awaria],
        [p.pozycja, `${dokladnie(s.lat, 4)}° N, ${dokladnie(s.lng, 4)}° E`],
        [p.czas, godzina(s.czas)],
        [p.zrodlo, s.zrodlo.startsWith('adsb') ? 'ADS-B' : s.zrodlo.toUpperCase()],
        [p.moc, s.sygnal !== undefined && `${dokladnie(s.sygnal, 1)} dBFS`],
      ],
    },
  ];
  return grupy
    .map((g) => ({ ...g, wiersze: g.wiersze.filter(([, wartosc]) => wartosc !== undefined && wartosc !== false && wartosc !== '') }))
    .filter((g) => g.wiersze.length > 0);
}

export function SzczegolySamolotu({ samolot, wroc }: { samolot: Samolot | null; wroc: () => void }) {
  return (
    <>
      <h2 className="tytul tytul-samolotu">✈ {samolot ? nazwaSamolotu(samolot) : t.loty.zniknal}</h2>
      <div className="przyciski">
        <button className="przycisk-drugi" onClick={wroc}>
          {t.loty.wroc}
        </button>
        {samolot && (
          <a className="przycisk-drugi" href={`https://globe.adsb.fi/?icao=${samolot.hex}`} target="_blank" rel="noopener noreferrer">
            {t.loty.sledz}
          </a>
        )}
      </div>
      {samolot ? (
        wiersze(samolot).map((g) => (
          <section key={g.naglowek}>
            <h3 className="loty-grupa">{g.naglowek}</h3>
            <dl className="loty-pola">
              {g.wiersze.map(([nazwa, wartosc]) => (
                <div key={nazwa}>
                  <dt>{nazwa}</dt>
                  <dd>{wartosc}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))
      ) : (
        <p className="opis">{t.loty.zniknalOpis}</p>
      )}
      <p className="stopka loty-stopka">{t.loty.zastrzezenie}</p>
    </>
  );
}
