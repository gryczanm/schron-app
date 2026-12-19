import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const STRONA = 'https://gryczanm.github.io';
const zadanie = (origin, method = 'GET') => new Request('https://loty.example/', { method, headers: origin ? { Origin: origin } : {} });
let posrednik;

beforeEach(async () => {
  vi.resetModules(); // czysta pamięć pośrednika w każdym teście
  posrednik = (await import('./loty.js')).default;
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ac: [], now: Date.now() - 5000 }))));
});
afterEach(() => vi.unstubAllGlobals());

it('oddaje dane aplikacji z nagłówkiem CORS', async () => {
  const odp = await posrednik.fetch(zadanie(STRONA));
  expect(odp.status).toBe(200);
  expect(odp.headers.get('Access-Control-Allow-Origin')).toBe(STRONA);
  expect(odp.headers.get('X-Wiek')).toBe('5');
  expect((await odp.json()).ac).toEqual([]);
});

it('odmawia innym stronom i nie pyta wtedy źródła', async () => {
  expect((await posrednik.fetch(zadanie('https://example.com'))).status).toBe(403);
  expect((await posrednik.fetch(zadanie(null))).status).toBe(403);
  expect(fetch).not.toHaveBeenCalled();
});

it('kolejne zapytanie w ciągu 30 s bierze z pamięci', async () => {
  await posrednik.fetch(zadanie(STRONA));
  await posrednik.fetch(zadanie(STRONA));
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('błąd źródła to 502, a nie puste niebo', async () => {
  fetch.mockImplementation(async () => new Response('awaria', { status: 500 }));
  expect((await posrednik.fetch(zadanie(STRONA))).status).toBe(502);
});

it('po przekroczeniu limitu czeka tyle, ile każe źródło', async () => {
  fetch.mockImplementation(async () => new Response('limit', { status: 429, headers: { 'Retry-After': '3600' } }));
  await posrednik.fetch(zadanie(STRONA));
  const odp = await posrednik.fetch(zadanie(STRONA));
  expect(odp.status).toBe(503);
  expect(Number(odp.headers.get('Retry-After'))).toBeGreaterThan(3500);
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('wysyła klucz, gdy jest ustawiony', async () => {
  await posrednik.fetch(zadanie(STRONA), { ADSB_LOL_KLUCZ: 'klucz-testowy' });
  expect(fetch.mock.calls[0][1].headers).toEqual({ 'x-api-key': 'klucz-testowy' });
});
