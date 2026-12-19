import { describe, expect, it, vi } from 'vitest';
import { TEKSTY, kopiuj } from './kopiuj-adres.tsx';

const ADRES = 'ul. Bracka 1, Kraków';

describe('kopiowanie adresu punktu schronienia', () => {
  it('wkłada do schowka sam adres, bez linku', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    expect(await kopiuj(ADRES, { clipboard: { writeText } })).toBe(true);
    expect(writeText).toHaveBeenCalledExactlyOnceWith(ADRES);
  });

  it('bez schowka zgłasza, że nic nie skopiowano', async () => {
    expect(await kopiuj(ADRES, {})).toBe(false);
  });

  it('odmowa przeglądarki nie kończy się błędem', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('NotAllowedError'));
    expect(await kopiuj(ADRES, { clipboard: { writeText } })).toBe(false);
  });

  it('ma napis po polsku, angielsku i niemiecku', () => {
    expect(Object.keys(TEKSTY)).toEqual(['pl', 'en', 'de']);
    for (const napis of Object.values(TEKSTY)) expect(napis).toBeTruthy();
  });
});
