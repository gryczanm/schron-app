import { describe, expect, it } from 'vitest';
import { RZECZY, TEKSTY, odczytajSpakowane, przelacz } from './plecak.tsx';

describe('plecak ewakuacyjny', () => {
  it.each(Object.keys(TEKSTY))('język %s ma nazwę każdej rzeczy z listy', (jezyk) => {
    for (const rzecz of RZECZY) expect(TEKSTY[jezyk].rzeczy[rzecz]).toBeTruthy();
  });

  it('bez zapisu i po uszkodzonym zapisie plecak jest pusty', () => {
    expect(odczytajSpakowane(null)).toEqual([]);
    expect(odczytajSpakowane('{"woda":true}')).toEqual([]);
    expect(odczytajSpakowane('to nie jest JSON')).toEqual([]);
  });

  it('z zapisu zostają tylko rzeczy z listy, w jej kolejności', () => {
    expect(odczytajSpakowane('["radio","namiot","woda",7]')).toEqual(['woda', 'radio']);
  });

  it('odhaczenie dodaje rzecz, a drugie odhaczenie ją zdejmuje', () => {
    const zWoda = przelacz([], 'woda');
    expect(zWoda).toEqual(['woda']);
    expect(przelacz(zWoda, 'leki')).toEqual(['woda', 'leki']);
    expect(przelacz(zWoda, 'woda')).toEqual([]);
  });

  it('odhaczenie wszystkich rzeczy daje pełny plecak', () => {
    const pelny = RZECZY.reduce<ReturnType<typeof przelacz>>((spakowane, rzecz) => przelacz(spakowane, rzecz), []);
    expect(pelny).toEqual([...RZECZY]);
    expect(TEKSTY.pl.postep(pelny.length, RZECZY.length)).toBe('Spakowane: 10 z 10');
  });
});
