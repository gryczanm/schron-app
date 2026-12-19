import { describe, expect, it } from 'vitest';
import { kmh, krajZAdresu, metry, miejsceWChwili, ms, odczytajLoty, policzKraje, type Samolot } from './loty.ts';

const TERAZ = 1_000_000;
// Skrócony rekord adsb.lol.
const rekord = (zmiany: Record<string, unknown> = {}) => ({
  hex: '3c6664', type: 'adsb_icao', flight: 'DLH6AL  ', r: 'D-AISD', t: 'A321', desc: 'AIRBUS A-321', alt_baro: 33975,
  gs: 450, track: 90, squawk: '1000', emergency: 'none', category: 'A3', lat: 52, lon: 19, seen_pos: 2, ...zmiany,
});
const odczytaj = (...rekordy: unknown[]) => odczytajLoty({ ac: rekordy }, TERAZ);

describe('kraj z adresu ICAO', () => {
  it.each([
    ['3c6664', 'de'], ['49d563', 'cz'], ['505c01', 'sk'], ['5084d1', 'ua'], ['510001', 'by'], ['503f63', 'lt'], ['151d3b', 'ru'],
  ])('%s to %s', (hex, kraj) => expect(krajZAdresu(hex)).toBe(kraj));

  it('Polska i dalsze kraje nie są sąsiadami', () => {
    expect(krajZAdresu('48af03')).toBeNull(); // Polska
    expect(krajZAdresu('4d2145')).toBeNull(); // Malta
  });

  it('adres spoza ICAO albo uszkodzony nie ma kraju', () => {
    expect(krajZAdresu('~3c6664')).toBeNull();
    expect(krajZAdresu('')).toBeNull();
  });

  it('granice bloków należą do kraju', () => {
    expect(krajZAdresu('3c0000')).toBe('de');
    expect(krajZAdresu('3fffff')).toBe('de');
    expect(krajZAdresu('400000')).toBeNull();
  });
});

describe('odczyt lotów', () => {
  it('czyta pola i obcina spacje w znaku', () => {
    expect(odczytaj(rekord())[0]).toMatchObject({
      hex: '3c6664', kraj: 'de', znak: 'DLH6AL', rejestracja: 'D-AISD', wysokosc: 33975, lng: 19, lat: 52, czas: TERAZ - 2000, wojskowy: false,
    });
  });

  it('pomija inne kraje, maszyny na ziemi, pojazdy lotniskowe i stare pozycje', () => {
    expect(
      odczytaj(
        rekord({ hex: '48af03' }), rekord({ alt_baro: 'ground' }), rekord({ category: 'C2' }), rekord({ seen_pos: 61 }), rekord({ lat: undefined }), null,
      ),
    ).toEqual([]);
  });

  it('brak pola to brak wartości, a „none” to brak awarii', () => {
    const [s] = odczytaj(rekord({ r: undefined, flight: '   ' }));
    expect(s.rejestracja).toBeUndefined();
    expect(s.znak).toBeUndefined();
    expect(s.awaria).toBeUndefined();
    expect(odczytaj(rekord({ emergency: 'general' }))[0].awaria).toBe('general');
  });

  it('rozpoznaje samolot wojskowy po pierwszym bicie dbFlags', () => {
    expect(odczytaj(rekord({ dbFlags: 1 }))[0].wojskowy).toBe(true);
    expect(odczytaj(rekord({ dbFlags: 8 }))[0].wojskowy).toBe(false);
  });

  it('nieznany format to błąd, a nie pusta lista', () => {
    expect(() => odczytajLoty({ message: 'limit' }, TERAZ)).toThrow();
    expect(() => odczytajLoty(null, TERAZ)).toThrow();
  });
});

describe('ruch między odczytami', () => {
  const samolot = (zmiany: Partial<Samolot> = {}): Samolot => ({ ...odczytaj(rekord({ seen_pos: 0 }))[0], ...zmiany });

  it('leci dalej z ostatnią prędkością i kursem', () => {
    // 360 węzłów to 1,852 km w 10 s.
    const [lng, lat] = miejsceWChwili(samolot({ predkosc: 360, kurs: 0 }), TERAZ + 10_000);
    expect(lng).toBeCloseTo(19, 6);
    expect((lat - 52) * 111.2).toBeCloseTo(1.852, 3);
  });

  it('po 60 s bez nowej pozycji stoi w miejscu', () => {
    const s = samolot();
    expect(miejsceWChwili(s, TERAZ + 120_000)).toEqual(miejsceWChwili(s, TERAZ + 60_000));
  });

  it('bez prędkości albo kursu zostaje w ostatnim miejscu', () => {
    expect(miejsceWChwili(samolot({ kurs: undefined }), TERAZ + 10_000)).toEqual([19, 52]);
  });
});

it('przelicza jednostki lotnicze', () => {
  expect(metry(33975)).toBe(10356);
  expect(kmh(450)).toBe(833);
  expect(ms(-1024)).toBe(-5.2);
});

it('liczy samoloty krajami, od najliczniejszych', () => {
  const lista = odczytaj(rekord(), rekord({ hex: '49d563' }), rekord({ hex: '49d3d6' }));
  expect(policzKraje(lista)).toEqual([{ kraj: 'cz', ile: 2 }, { kraj: 'de', ile: 1 }]);
});
