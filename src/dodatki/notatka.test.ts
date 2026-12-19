import { describe, expect, it } from 'vitest';
import { LIMIT, TEKSTY, odczytajNotatki, ustawNotatke } from './notatka.tsx';

describe('notatka do punktu schronienia', () => {
  it('zapisuje notatkę pod identyfikatorem punktu', () => {
    expect(ustawNotatke({}, 'OZO-1', 'Wejście od podwórza')).toEqual({ 'OZO-1': 'Wejście od podwórza' });
  });

  it('notatki różnych punktów nie wpływają na siebie', () => {
    const notatki = ustawNotatke({ 'OZO-1': 'Wejście od podwórza' }, 'OZO-2', 'Klucz u dozorcy');
    expect(notatki).toEqual({ 'OZO-1': 'Wejście od podwórza', 'OZO-2': 'Klucz u dozorcy' });
    expect(ustawNotatke(notatki, 'OZO-1', 'Wejście od ulicy')['OZO-2']).toBe('Klucz u dozorcy');
  });

  it('pusta notatka i same spacje usuwają wpis', () => {
    const notatki = { 'OZO-1': 'Wejście od podwórza', 'OZO-2': 'Klucz u dozorcy' };
    expect(ustawNotatke(notatki, 'OZO-1', '')).toEqual({ 'OZO-2': 'Klucz u dozorcy' });
    expect(ustawNotatke(notatki, 'OZO-2', '  \n ')).toEqual({ 'OZO-1': 'Wejście od podwórza' });
  });

  it('nie zmienia przekazanych notatek', () => {
    const notatki = { 'OZO-1': 'Wejście od podwórza' };
    ustawNotatke(notatki, 'OZO-1', 'Wejście od ulicy');
    expect(notatki).toEqual({ 'OZO-1': 'Wejście od podwórza' });
  });

  it(`obcina notatkę do ${LIMIT} znaków`, () => {
    expect(ustawNotatke({}, 'OZO-1', 'a'.repeat(LIMIT + 50))['OZO-1']).toHaveLength(LIMIT);
  });

  it('zapis i odczyt dają te same notatki', () => {
    const notatki = ustawNotatke({}, 'OZO-1', 'Wejście od podwórza,\ndrugie drzwi');
    expect(odczytajNotatki(JSON.stringify(notatki))).toEqual(notatki);
  });

  it('uszkodzony zapis daje brak notatek, a wpisy inne niż tekst odpadają', () => {
    expect(odczytajNotatki(null)).toEqual({});
    expect(odczytajNotatki('to nie jest JSON')).toEqual({});
    expect(odczytajNotatki('["OZO-1"]')).toEqual({});
    expect(odczytajNotatki('{"OZO-1":"Klucz u dozorcy","OZO-2":5,"OZO-3":null}')).toEqual({ 'OZO-1': 'Klucz u dozorcy' });
  });

  it.each(Object.keys(TEKSTY))('język %s ma wszystkie napisy', (jezyk) => {
    expect(Object.keys(TEKSTY[jezyk])).toEqual(Object.keys(TEKSTY.pl));
  });
});
