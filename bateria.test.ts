import { describe, expect, it } from 'vitest';
import { PROG_MALO, TEKSTY, maloBaterii, procent } from './bateria.tsx';

describe('stan baterii', () => {
  it('pokazuje poziom w całych procentach', () => {
    expect(procent(0.734)).toBe(73);
    expect(procent(0.735)).toBe(74);
    expect(procent(1)).toBe(100);
    expect(procent(0)).toBe(0);
  });

  it('nie wychodzi poza 0–100%, gdy przeglądarka poda dziwną wartość', () => {
    expect(procent(1.2)).toBe(100);
    expect(procent(-0.1)).toBe(0);
  });

  it('podpowiada oszczędzanie od progu w dół', () => {
    expect(maloBaterii({ poziom: PROG_MALO, laduje: false })).toBe(true);
    expect(maloBaterii({ poziom: 0.05, laduje: false })).toBe(true);
    expect(maloBaterii({ poziom: PROG_MALO + 0.01, laduje: false })).toBe(false);
  });

  it('nie podpowiada oszczędzania, gdy telefon się ładuje', () => {
    expect(maloBaterii({ poziom: 0.05, laduje: true })).toBe(false);
  });

  it.each(Object.keys(TEKSTY))('język %s ma wszystkie napisy z poziomem baterii', (jezyk) => {
    expect(Object.keys(TEKSTY[jezyk])).toEqual(Object.keys(TEKSTY.pl));
    expect(TEKSTY[jezyk].bateria(73)).toContain('73');
  });
});
