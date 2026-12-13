import { describe, expect, it } from 'vitest';
import {
  SYSTEMY, liniaZasiegu, linieZasiegow, odczytajPole, odlegloscOdGranicy, poleOdleglosci, policzWZasiegu,
  type Granice, type Pierscien, type Siatka,
} from './zasiegi.ts';
import zapisane from './zasiegi.json';
import type { Dostepnosc, Punkt } from './zbior.ts';

// Kwadrat 1° × 1° na szerokości Polski.
const KWADRAT: Pierscien = [[20, 52], [21, 52], [21, 53], [20, 53], [20, 52]];
const KM_SZER = 110.574;
const kmDl = (lat: number) => 111.32 * Math.cos((lat * Math.PI) / 180);
const MALA: Siatka = { zachod: 19, poludnie: 51, krok: 0.02, nx: 151, ny: 151 }; // 19–22° E, 51–54° N

const punkt = (lng: number, lat: number, d: Dostepnosc = 0): Punkt => ({
  id: 'OZO', lat, lng, adres: '', gmina: '', powiat: '', wojewodztwo: '', d,
});

describe('odległość od granicy', () => {
  it('wewnątrz państwa wynosi 0', () => {
    expect(odlegloscOdGranicy(20.5, 52.5, KWADRAT)).toBe(0);
  });

  it('na północ i na zachód od granicy liczy km w linii prostej', () => {
    expect(odlegloscOdGranicy(20.5, 53 + 10 / KM_SZER, KWADRAT)).toBeCloseTo(10, 5);
    expect(odlegloscOdGranicy(20 - 10 / kmDl(52.5), 52.5, KWADRAT)).toBeCloseTo(10, 5);
  });

  it('przy narożniku liczy odległość do narożnika', () => {
    const lat = 53 + 3 / KM_SZER;
    expect(odlegloscOdGranicy(21 + 4 / kmDl(lat), lat, KWADRAT)).toBeCloseTo(5, 1);
  });
});

describe('pole odległości na siatce', () => {
  const pole = poleOdleglosci(KWADRAT, MALA);

  it('między węzłami interpoluje z dokładnością do ok. 1 km', () => {
    const lng = 20.5, lat = 53 + 25.3 / KM_SZER;
    expect(odczytajPole(pole, lng, lat, MALA)).toBeCloseTo(25.3, 0);
  });

  it('poza siatką daje Infinity', () => {
    expect(odczytajPole(pole, 25, 52, MALA)).toBe(Infinity);
  });

  it('linia zasięgu wokół państwa jest jedną zamkniętą pętlą w zadanej odległości', () => {
    const linie = liniaZasiegu(pole, 50, MALA);
    expect(linie).toHaveLength(1);
    const [linia] = linie;
    expect(linia[0]).toEqual(linia[linia.length - 1]);
    for (const [lng, lat] of linia) expect(Math.abs(odlegloscOdGranicy(lng, lat, KWADRAT) - 50)).toBeLessThan(1);
  });
});

describe('punkty schronienia w zasięgu', () => {
  // Oba „państwa” to ten sam kwadrat, więc system z jednego i z obu państw ma ten sam obszar.
  const granice: Granice = { bialorus: KWADRAT, krolewiec: KWADRAT };

  it('liczy punkty i Całodobowe w zasięgu każdego systemu', () => {
    const naPolnoc = (km: number, d: Dostepnosc) => punkt(20.5, 53 + km / KM_SZER, d);
    const punkty = [naPolnoc(10, 0), naPolnoc(100, 2), naPolnoc(200, 0), naPolnoc(400, 1)];
    const wynik = policzWZasiegu(punkty, granice, { zachod: 14, poludnie: 47, krok: 0.05, nx: 261, ny: 241 });
    expect(wynik).toEqual({
      artyleria: { razem: 1, calodobowe: 1 },
      tornado: { razem: 2, calodobowe: 1 },
      polonez: { razem: 3, calodobowe: 2 },
      iskander: { razem: 4, calodobowe: 2 },
    });
  });
});

describe('zapisane zasięgi (npm run granice)', () => {
  const granice = zapisane as unknown as Granice;

  it('mają linię dla każdego systemu, w kolejności SYSTEMY', () => {
    expect(zapisane.linie.map((l) => l.properties.id)).toEqual(SYSTEMY.map((s) => s.id));
  });

  it('pokazują osobne pierścienie artylerii wokół Białorusi i Obwodu Królewieckiego (przesmyk suwalski)', () => {
    expect(zapisane.linie[0].geometry.coordinates).toHaveLength(2);
  });

  it('dają sensowne odległości od granic dla znanych miast', () => {
    expect(odlegloscOdGranicy(23.16, 53.13, granice.bialorus)).toBeLessThan(60); // Białystok
    expect(odlegloscOdGranicy(18.65, 54.35, granice.krolewiec)).toBeLessThan(80); // Gdańsk
    expect(odlegloscOdGranicy(14.55, 53.43, granice.bialorus)).toBeGreaterThan(500); // Szczecin
  });

  it('zgadzają się z linią liczoną od nowa z tych samych granic', () => {
    expect(linieZasiegow(granice)[2].geometry.coordinates).toEqual(zapisane.linie[2].geometry.coordinates);
  });
});
