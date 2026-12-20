import { describe, expect, it } from 'vitest';
import { TEKSTY, doPelnejSekundy, godzina } from './zegar.tsx';

const WIECZOR = new Date('2026-12-14T19:05:09Z'); // 20:05:09 w Polsce
const WARSZAWA = 'Europe/Warsaw';

describe('zegar', () => {
  it('pokazuje godzinę, minuty i sekundy w zapisie 24-godzinnym po polsku i niemiecku', () => {
    expect(godzina(WIECZOR, 'pl', WARSZAWA)).toBe('20:05:09');
    expect(godzina(WIECZOR, 'de', WARSZAWA)).toBe('20:05:09');
  });

  it('po angielsku używa zapisu 12-godzinnego', () => {
    expect(godzina(WIECZOR, 'en', WARSZAWA)).toMatch(/^0?8:05:09\sPM$/);
  });

  it('liczy godzinę w podanej strefie czasowej', () => {
    expect(godzina(WIECZOR, 'pl', 'UTC')).toBe('19:05:09');
  });

  it('dopełnia zerami godziny i minuty po północy', () => {
    expect(godzina(new Date('2026-12-14T23:03:07Z'), 'pl', WARSZAWA)).toBe('00:03:07');
  });

  it('czeka do pełnej sekundy, a równo o pełnej całą sekundę', () => {
    expect(doPelnejSekundy(12_250)).toBe(750);
    expect(doPelnejSekundy(12_999)).toBe(1);
    expect(doPelnejSekundy(12_000)).toBe(1000);
  });

  it('ma opis po polsku, angielsku i niemiecku', () => {
    expect(Object.keys(TEKSTY)).toEqual(['pl', 'en', 'de']);
    for (const napis of Object.values(TEKSTY)) expect(napis).toBeTruthy();
  });
});
