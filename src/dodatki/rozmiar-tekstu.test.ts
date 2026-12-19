import { describe, expect, it } from 'vitest';
import { ROZMIARY, TEKSTY, cssRozmiaru, odczytaj, przesun } from './rozmiar-tekstu.tsx';

const OSTATNI = ROZMIARY.length - 1;

describe('rozmiar tekstu', () => {
  it('zaczyna od zwykłego rozmiaru i tylko go powiększa', () => {
    expect(ROZMIARY[0]).toBe(1);
    expect([...ROZMIARY]).toEqual([...ROZMIARY].sort((a, b) => a - b));
  });

  it('A+ i A− zmieniają rozmiar o jeden krok', () => {
    expect(przesun(0, 1)).toBe(1);
    expect(przesun(2, -1)).toBe(1);
  });

  it('nie wychodzi poza najmniejszy i największy rozmiar', () => {
    expect(przesun(0, -1)).toBe(0);
    expect(przesun(OSTATNI, 1)).toBe(OSTATNI);
  });

  it('bez zapisu i po uszkodzonym zapisie daje zwykły rozmiar', () => {
    expect(odczytaj(null)).toBe(0);
    expect(odczytaj('')).toBe(0);
    expect(odczytaj('duży')).toBe(0);
    expect(odczytaj('1.5')).toBe(0);
    expect(odczytaj('-1')).toBe(0);
    expect(odczytaj(String(ROZMIARY.length))).toBe(0);
  });

  it('odczytuje zapisany rozmiar', () => {
    expect(odczytaj('2')).toBe(2);
    expect(odczytaj(String(OSTATNI))).toBe(OSTATNI);
  });

  it('zwykły rozmiar nie dodaje żadnego CSS', () => {
    expect(cssRozmiaru(1)).toBe('');
  });

  it('powiększa panele i stronę główną, a mapę i legendę zostawia', () => {
    const css = cssRozmiaru(1.3);
    expect(css).toContain('.panel');
    expect(css).toContain('.sg-srodek');
    expect(css).toContain('zoom: 1.3');
    expect(css).not.toMatch(/maplibre|legenda|gora|aplikacja/);
  });

  it.each(Object.keys(TEKSTY))('język %s ma wszystkie napisy', (jezyk) => {
    expect(Object.keys(TEKSTY[jezyk])).toEqual(Object.keys(TEKSTY.pl));
    expect(TEKSTY[jezyk].rozmiar(115)).toContain('115');
  });
});
