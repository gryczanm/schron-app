import { describe, expect, it } from 'vitest';
import { MAKS, TEKSTY, odczytajOceny, ustawOcene } from './ocena.tsx';

describe('moja ocena punktu schronienia', () => {
  it('zapisuje ocenę pod identyfikatorem punktu', () => {
    expect(ustawOcene({}, 'OZO-1', 4)).toEqual({ 'OZO-1': 4 });
  });

  it('nowa ocena zastępuje starą i nie rusza innych punktów', () => {
    expect(ustawOcene({ 'OZO-1': 4, 'OZO-2': 2 }, 'OZO-1', 5)).toEqual({ 'OZO-1': 5, 'OZO-2': 2 });
  });

  it('ta sama ocena kliknięta drugi raz usuwa ocenę', () => {
    expect(ustawOcene({ 'OZO-1': 4, 'OZO-2': 2 }, 'OZO-1', 4)).toEqual({ 'OZO-2': 2 });
  });

  it('nie przyjmuje ocen spoza zakresu 1–5 ani ułamków', () => {
    const oceny = { 'OZO-1': 4 };
    for (const zla of [0, MAKS + 1, -1, 2.5, Number.NaN]) expect(ustawOcene(oceny, 'OZO-1', zla)).toBe(oceny);
  });

  it('nie zmienia przekazanych ocen', () => {
    const oceny = { 'OZO-1': 4 };
    ustawOcene(oceny, 'OZO-1', 1);
    ustawOcene(oceny, 'OZO-1', 4);
    expect(oceny).toEqual({ 'OZO-1': 4 });
  });

  it('zapis i odczyt dają te same oceny', () => {
    const oceny = ustawOcene(ustawOcene({}, 'OZO-1', 4), 'OZO-2', 1);
    expect(odczytajOceny(JSON.stringify(oceny))).toEqual(oceny);
  });

  it('uszkodzony zapis daje brak ocen, a złe wpisy odpadają', () => {
    expect(odczytajOceny(null)).toEqual({});
    expect(odczytajOceny('to nie jest JSON')).toEqual({});
    expect(odczytajOceny('[4]')).toEqual({});
    expect(odczytajOceny('{"OZO-1":4,"OZO-2":9,"OZO-3":"5","OZO-4":0,"OZO-5":3.5}')).toEqual({ 'OZO-1': 4 });
  });

  it.each(Object.keys(TEKSTY))('język %s ma wszystkie napisy', (jezyk) => {
    expect(Object.keys(TEKSTY[jezyk])).toEqual(Object.keys(TEKSTY.pl));
    expect(TEKSTY[jezyk].ocen(4, MAKS)).toMatch(/4.*5/);
  });
});
