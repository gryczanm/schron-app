import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const STRONA = 'https://gryczanm.github.io';
const zadanie = (origin, method = 'GET') => new Request('https://loty.example/', { method, headers: origin ? { Origin: origin } : {} });
let posrednik;

beforeEach(async () => {
  vi.resetModules(); // czysta pamięć pośrednika w każdym teście
  posrednik = (await import('./loty.js')).default;
  vi.stubGlobal('fetch', vi.fn(async () => new Response('{"ac":[]}')));
});
afterEach(() => vi.unstubAllGlobals());

it('oddaje dane aplikacji z nagłówkiem CORS', async () => {
  const odp = await posrednik.fetch(zadanie(STRONA));
  expect(odp.status).toBe(200);
  expect(odp.headers.get('Access-Control-Allow-Origin')).toBe(STRONA);
  expect(await odp.json()).toEqual({ ac: [] });
});

it('odmawia innym stronom i nie pyta wtedy adsb.fi', async () => {
  expect((await posrednik.fetch(zadanie('https://example.com'))).status).toBe(403);
  expect((await posrednik.fetch(zadanie(null))).status).toBe(403);
  expect(fetch).not.toHaveBeenCalled();
});

it('kolejne zapytanie w ciągu kilku sekund bierze z pamięci', async () => {
  await posrednik.fetch(zadanie(STRONA));
  await posrednik.fetch(zadanie(STRONA));
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('błąd źródła to 502, a nie puste niebo', async () => {
  fetch.mockImplementation(async () => new Response('limit', { status: 429 }));
  expect((await posrednik.fetch(zadanie(STRONA))).status).toBe(502);
});
