import { describe, expect, it } from 'vitest';
import { dzieci, nalezy, normalizuj, prostokat, razem, szukaj, zbudujObszary } from './obszary.ts';
import type { Dostepnosc, Punkt } from './zbior.ts';

const punkt = (wojewodztwo: string, powiat: string, gmina: string, d: Dostepnosc = 0, lat = 50, lng = 17): Punkt => ({
  id: 'OZO', lat, lng, adres: '', gmina, powiat, wojewodztwo, d,
});

const PUNKTY = [
  punkt('łódzkie', 'Łódź', 'Łódź', 0, 51.7, 19.4),
  punkt('łódzkie', 'Łódź', 'Łódź', 2, 51.8, 19.5),
  punkt('łódzkie', 'pow. łódzki wschodni', 'Koluszki', 1, 51.7, 19.8),
  punkt('śląskie', 'pow. bielski', 'Szczyrk', 2, 49.7, 19.0),
  punkt('podlaskie', 'pow. bielski', 'Bielsk Podlaski', 0, 52.7, 23.2),
  punkt('mazowieckie', 'Warszawa', 'Nieznana', 0, 52.2, 21.0),
];
const OBSZARY = zbudujObszary(PUNKTY);
const znajdz = (klucz: string) => OBSZARY.find((o) => o.klucz === klucz)!;

describe('obszary ze zbioru', () => {
  it('liczy punkty schronienia każdej Dostępności w województwie, powiecie i gminie', () => {
    expect(znajdz('łódzkie').liczniki).toEqual([1, 1, 1]);
    expect(znajdz('łódzkie|Łódź').liczniki).toEqual([1, 0, 1]);
    expect(znajdz('łódzkie|pow. łódzki wschodni|Koluszki').liczniki).toEqual([0, 1, 0]);
  });

  it('rozróżnia powiaty o tej samej nazwie w różnych województwach', () => {
    expect(razem(znajdz('śląskie|pow. bielski'))).toBe(1);
    expect(razem(znajdz('podlaskie|pow. bielski'))).toBe(1);
  });

  it('pomija gminę „Nieznana”, ale jej punkty liczą się w powiecie i województwie', () => {
    expect(OBSZARY.some((o) => o.nazwa === 'Nieznana')).toBe(false);
    expect(razem(znajdz('mazowieckie|Warszawa'))).toBe(1);
  });

  it('podaje obszary jeden poziom niżej, alfabetycznie po polsku', () => {
    expect(dzieci(OBSZARY, null).map((o) => o.nazwa)).toEqual(['łódzkie', 'mazowieckie', 'podlaskie', 'śląskie']);
    expect(dzieci(OBSZARY, 'łódzkie').map((o) => o.nazwa)).toEqual(['Łódź', 'pow. łódzki wschodni']);
    expect(dzieci(OBSZARY, 'łódzkie|Łódź').map((o) => o.nazwa)).toEqual(['Łódź']);
  });

  it('sprawdza przynależność punktu po polach zbioru', () => {
    const [lodz, , koluszki, szczyrk, bielsk] = PUNKTY;
    expect(nalezy(lodz, znajdz('łódzkie'))).toBe(true);
    expect(nalezy(koluszki, znajdz('łódzkie|Łódź'))).toBe(false);
    expect(nalezy(bielsk, znajdz('śląskie|pow. bielski'))).toBe(false);
    expect(nalezy(szczyrk, znajdz('śląskie|pow. bielski|Szczyrk'))).toBe(true);
  });
});

describe('prostokąt obszaru', () => {
  it('przy kilku punktach obejmuje wszystkie', () => {
    expect(prostokat([50, 51, 52], [17, 18, 16])).toEqual({ zachod: 16, poludnie: 50, wschod: 18, polnoc: 52 });
  });

  it('przy wielu punktach pomija skrajne 2%, np. rekordy zastępcze ze środka Polski', () => {
    const lat = [...Array(98).fill(50), 52.2, 52.2];
    const lng = [...Array(98).fill(17), 19.1, 19.1];
    expect(prostokat(lat, lng)).toEqual({ zachod: 17, poludnie: 50, wschod: 17, polnoc: 50 });
  });
});

describe('wyszukiwanie obszarów', () => {
  it('pomija wielkość liter, polskie znaki i przedrostek „pow.”', () => {
    expect(normalizuj('Łódź')).toBe('lodz');
    expect(normalizuj('pow. Bielski')).toBe('bielski');
    expect(normalizuj('ŚLĄSKIE')).toBe('slaskie');
  });

  it('znajduje „lodz” bez polskich znaków: najpierw cała nazwa, potem województwo przed powiatem', () => {
    expect(szukaj(OBSZARY, 'lodz').map((o) => o.klucz)).toEqual(['łódzkie|Łódź', 'łódzkie', 'łódzkie|pow. łódzki wschodni']);
  });

  it('pomija gminę miejską, która powtarza powiat o tej samej nazwie', () => {
    expect(szukaj(OBSZARY, 'łódź').some((o) => o.rodzaj === 'gmina')).toBe(false);
  });

  it('znajduje słowo w środku nazwy i fragment nazwy', () => {
    expect(szukaj(OBSZARY, 'podlaski').map((o) => o.nazwa)).toEqual(['podlaskie', 'Bielsk Podlaski']);
    expect(szukaj(OBSZARY, 'ielsk').map((o) => o.nazwa)).toContain('Bielsk Podlaski');
  });

  it('nie szuka po jednej literze', () => {
    expect(szukaj(OBSZARY, 'ł')).toEqual([]);
  });
});
