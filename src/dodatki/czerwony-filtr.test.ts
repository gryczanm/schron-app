import { describe, expect, it } from 'vitest';
import { STYL_FILTRA, TEKSTY, odczytaj } from './czerwony-filtr.tsx';

const Z_INDEX_LATARKI = 1000; // .latarka w src/styl.css

describe('czerwony filtr', () => {
  it('jest wyłączony, dopóki ktoś go nie włączy', () => {
    expect(odczytaj(null)).toBe(false);
    expect(odczytaj('')).toBe(false);
    expect(odczytaj('1')).toBe(true);
  });

  it('nie łapie kliknięć, więc mapa i przyciski działają pod nim jak zwykle', () => {
    expect(STYL_FILTRA.pointerEvents).toBe('none');
  });

  it('zakrywa cały ekran, ale leży pod latarką, która świeci na biało', () => {
    expect(STYL_FILTRA.position).toBe('fixed');
    expect(STYL_FILTRA.inset).toBe('0');
    expect(Number(STYL_FILTRA.zIndex)).toBeLessThan(Z_INDEX_LATARKI);
  });

  it('zostawia z kolorów samą czerwień', () => {
    expect(STYL_FILTRA.background).toBe('#ff0000');
    expect(STYL_FILTRA.mixBlendMode).toBe('multiply');
  });

  it.each(Object.keys(TEKSTY))('język %s ma wszystkie napisy', (jezyk) => {
    expect(Object.keys(TEKSTY[jezyk])).toEqual(Object.keys(TEKSTY.pl));
  });
});
