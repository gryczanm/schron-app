import { describe, expect, it } from 'vitest';
import { TEKSTY, linieAdresu, rozmiarLiter } from './duzy-adres.tsx';

describe('duży adres punktu schronienia', () => {
  it('dzieli adres na linie w miejscach przecinków', () => {
    expect(linieAdresu('ul. Bracka 1, Kraków')).toEqual(['ul. Bracka 1', 'Kraków']);
  });

  it('adres bez przecinka zostaje w jednej linii', () => {
    expect(linieAdresu('Sienna 39')).toEqual(['Sienna 39']);
  });

  it('pomija puste części i zbędne spacje', () => {
    expect(linieAdresu(' ul. Długa 5 ,, Warszawa , ')).toEqual(['ul. Długa 5', 'Warszawa']);
    expect(linieAdresu('')).toEqual([]);
  });

  it('krótszy adres dostaje większe litery niż dłuższy', () => {
    expect(rozmiarLiter(['Rynek 1'])).toBeGreaterThan(rozmiarLiter(['ul. Bracka 1', 'Kraków']));
    expect(rozmiarLiter(['ul. Bracka 1', 'Kraków'])).toBeGreaterThan(rozmiarLiter(['al. Marszałka Józefa Piłsudskiego 12']));
  });

  it('o rozmiarze decyduje najdłuższa linia', () => {
    expect(rozmiarLiter(['ul. Bracka 1', 'Kraków'])).toBe(rozmiarLiter(['ul. Bracka 1']));
  });

  it('litery nie są ani za małe, ani większe niż ekran', () => {
    expect(rozmiarLiter(['A'])).toBe(16);
    expect(rozmiarLiter(['a'.repeat(80)])).toBe(6);
    expect(rozmiarLiter([])).toBe(16);
  });

  it.each(Object.keys(TEKSTY))('język %s ma wszystkie napisy', (jezyk) => {
    expect(Object.keys(TEKSTY[jezyk])).toEqual(Object.keys(TEKSTY.pl));
  });
});
