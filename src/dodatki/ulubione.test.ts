import { describe, expect, it } from 'vitest';
import type { Punkt } from '../dane/zbior.ts';
import { TEKSTY, jestNaLiscie, odczytajUlubione, przelacz, trasaDo } from './ulubione.tsx';

const SZKOLA: Punkt = {
  id: 'OZO-1', lat: 52.2297, lng: 21.0122, adres: 'ul. Szkolna 1, Warszawa', gmina: 'Warszawa', powiat: 'Warszawa', wojewodztwo: 'mazowieckie', d: 0,
};
const URZAD: Punkt = { ...SZKOLA, id: 'OZO-2', adres: 'ul. Długa 5, Warszawa', d: 2 };

describe('ulubione punkty schronienia', () => {
  it('gwiazdka dodaje punkt do listy, a druga gwiazdka go zdejmuje', () => {
    const lista = przelacz([], SZKOLA);
    expect(jestNaLiscie(lista, SZKOLA.id)).toBe(true);
    expect(jestNaLiscie(lista, URZAD.id)).toBe(false);
    expect(przelacz(lista, SZKOLA)).toEqual([]);
  });

  it('nowy punkt trafia na koniec listy', () => {
    const lista = przelacz(przelacz([], SZKOLA), URZAD);
    expect(lista.map((u) => u.id)).toEqual(['OZO-1', 'OZO-2']);
  });

  it('zapisuje tylko to, czego potrzebuje lista: adres, gminę i współrzędne', () => {
    expect(przelacz([], SZKOLA)).toEqual([{ id: 'OZO-1', adres: 'ul. Szkolna 1, Warszawa', gmina: 'Warszawa', lat: 52.2297, lng: 21.0122 }]);
  });

  it('zapis i odczyt dają tę samą listę', () => {
    const lista = przelacz(przelacz([], SZKOLA), URZAD);
    expect(odczytajUlubione(JSON.stringify(lista))).toEqual(lista);
  });

  it('uszkodzony zapis daje pustą listę, a niepełne wpisy odpadają', () => {
    expect(odczytajUlubione(null)).toEqual([]);
    expect(odczytajUlubione('to nie jest JSON')).toEqual([]);
    expect(odczytajUlubione('{"id":"OZO-1"}')).toEqual([]);
    const dobry = przelacz([], SZKOLA)[0];
    expect(odczytajUlubione(JSON.stringify([{ id: 'OZO-9' }, null, dobry, { ...dobry, lat: 'x' }]))).toEqual([dobry]);
  });

  it('trasa prowadzi pieszo do współrzędnych punktu', () => {
    expect(trasaDo(SZKOLA)).toBe('https://www.google.com/maps/dir/?api=1&destination=52.2297,21.0122&travelmode=walking');
  });

  it.each(Object.keys(TEKSTY))('język %s ma wszystkie napisy', (jezyk) => {
    expect(Object.keys(TEKSTY[jezyk])).toEqual(Object.keys(TEKSTY.pl));
    expect(TEKSTY[jezyk].lista(3)).toContain('3');
  });
});
