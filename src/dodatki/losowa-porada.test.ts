import { describe, expect, it } from 'vitest';
import { TEKSTY, nastepna } from './losowa-porada.tsx';

// Wartości, jakie może dać Math.random: od 0 do tuż poniżej 1.
const LOSY = [0, 0.1, 0.25, 0.5, 0.75, 0.999];

describe('losowa porada', () => {
  it('pierwsza porada może być dowolną z listy', () => {
    expect(nastepna(7, null, () => 0)).toBe(0);
    expect(nastepna(7, null, () => 0.999)).toBe(6);
  });

  it('kolejna porada jest zawsze inna niż poprzednia', () => {
    for (let poprzednia = 0; poprzednia < 7; poprzednia++) {
      for (const los of LOSY) expect(nastepna(7, poprzednia, () => los)).not.toBe(poprzednia);
    }
  });

  it('numer porady nie wychodzi poza listę', () => {
    for (let poprzednia = 0; poprzednia < 7; poprzednia++) {
      for (const los of LOSY) {
        const numer = nastepna(7, poprzednia, () => los);
        expect(numer).toBeGreaterThanOrEqual(0);
        expect(numer).toBeLessThan(7);
      }
    }
  });

  it('po poradzie może wypaść każda z pozostałych', () => {
    const mozliwe = new Set([0, 0.2, 0.4, 0.6, 0.8].map((los) => nastepna(6, 2, () => los)));
    expect([...mozliwe].sort()).toEqual([0, 1, 3, 4, 5]);
  });

  it('przy jednej poradzie pokazuje ją za każdym razem', () => {
    expect(nastepna(1, null)).toBe(0);
    expect(nastepna(1, 0)).toBe(0);
  });

  it.each(Object.keys(TEKSTY))('język %s ma wszystkie napisy', (jezyk) => {
    expect(Object.keys(TEKSTY[jezyk])).toEqual(Object.keys(TEKSTY.pl));
  });
});
