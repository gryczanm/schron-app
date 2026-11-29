import { describe, expect, it } from 'vitest';
import { przeciwne, zapisaneJednostki, zapiszJednostki } from './skala.ts';

const magazyn = (start: Record<string, string> = {}) => {
  const dane = { ...start };
  return { getItem: (k: string) => dane[k] ?? null, setItem: (k: string, v: string) => void (dane[k] = v), dane };
};

describe('jednostki skali mapy', () => {
  it('klik przełącza metry na stopy i z powrotem', () => {
    expect(przeciwne('metric')).toBe('imperial');
    expect(przeciwne('imperial')).toBe('metric');
  });

  it('domyślnie są metry', () => {
    expect(zapisaneJednostki(magazyn())).toBe('metric');
    expect(zapisaneJednostki(undefined)).toBe('metric');
  });

  it('pamięta wybrane stopy', () => {
    const m = magazyn();
    zapiszJednostki('imperial', m);
    expect(zapisaneJednostki(m)).toBe('imperial');
  });

  it('nieznana wartość w magazynie daje metry', () => {
    expect(zapisaneJednostki(magazyn({ 'jednostki-skali': 'nautical' }))).toBe('metric');
  });

  it('zablokowany magazyn nie psuje aplikacji', () => {
    const zablokowany = {
      getItem: () => { throw new Error('SecurityError'); },
      setItem: () => { throw new Error('QuotaExceededError'); },
    };
    expect(zapisaneJednostki(zablokowany)).toBe('metric');
    expect(() => zapiszJednostki('imperial', zablokowany)).not.toThrow();
  });
});
