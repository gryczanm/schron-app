import { describe, expect, it } from 'vitest';
import { MOTYWY, cssMotywu } from './motywy.tsx';

// Kontrast według WCAG 2.1.
const luminancja = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const kontrast = (a: string, b: string) => {
  const [x, y] = [luminancja(a), luminancja(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const motywy = Object.entries(MOTYWY).flatMap(([n, m]) => (m ? [[n, m] as const] : []));

describe('motywy kolorów', () => {
  it.each(motywy)('%s: biały napis na obu końcach gradientu przycisków ma kontrast co najmniej 4.5:1', (_, m) => {
    expect(kontrast(m.akcent, '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(m.akcent2, '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });
  it.each(motywy)('%s: linki są czytelne na swoim tle i w ciemnym motywie', (_, m) => {
    expect(kontrast(m.akcent, m.tlo1)).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(m.akcent, m.tlo2)).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(m.jasny, '#1e293b')).toBeGreaterThanOrEqual(4.5);
  });
  it.each(motywy)('%s: ma co najmniej jeden efekt na ekranie', (_, m) => {
    expect(m.efekty.length).toBeGreaterThan(0);
  });
  it('CSS motywu nie rusza kolorów Dostępności', () => {
    const css = cssMotywu(motywy[0][1]);
    expect(css).not.toMatch(/legenda|kropka/);
  });
});
