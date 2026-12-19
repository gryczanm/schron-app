import { describe, expect, it } from 'vitest';
import { JEDNOSTKA_MS, SOS, TEKSTY, nadaj } from './sos.tsx';

const blyski = SOS.filter((k) => k.swieci).map((k) => k.ms / JEDNOSTKA_MS);
const przerwy = SOS.filter((k) => !k.swieci).map((k) => k.ms / JEDNOSTKA_MS);

describe('sygnał SOS alfabetem Morse’a', () => {
  it('to trzy krótkie, trzy długie i trzy krótkie błyski', () => {
    expect(blyski).toEqual([1, 1, 1, 3, 3, 3, 1, 1, 1]);
  });

  it('przerwa trwa 1 jednostkę w literze, 3 między literami i 7 przed powtórzeniem', () => {
    expect(przerwy).toEqual([1, 1, 3, 1, 1, 3, 1, 1, 7]);
  });

  it('błysk i przerwa idą na zmianę, a nadanie kończy się przerwą', () => {
    expect(SOS.map((k) => k.swieci)).toEqual(SOS.map((_, i) => i % 2 === 0));
  });

  it('całe nadanie trwa 34 jednostki', () => {
    expect(SOS.reduce((suma, k) => suma + k.ms, 0)).toBe(34 * JEDNOSTKA_MS);
  });

  it('jednostkę da się zmienić bez zmiany rytmu', () => {
    expect(nadaj('SOS', 100).map((k) => k.ms / 100)).toEqual(SOS.map((k) => k.ms / JEDNOSTKA_MS));
  });

  // WCAG 2.3.1: najwyżej trzy błyski w dowolnej sekundzie.
  it('w żadnej sekundzie nie ma więcej niż trzech błysków', () => {
    const poczatki: number[] = [];
    let czas = 0;
    for (const k of [...SOS, ...SOS, ...SOS]) {
      if (k.swieci) poczatki.push(czas);
      czas += k.ms;
    }
    for (const od of poczatki) {
      expect(poczatki.filter((p) => p >= od && p < od + 1000).length).toBeLessThanOrEqual(3);
    }
  });

  it.each(Object.keys(TEKSTY))('język %s ma wszystkie napisy', (jezyk) => {
    expect(Object.keys(TEKSTY[jezyk])).toEqual(Object.keys(TEKSTY.pl));
  });
});
