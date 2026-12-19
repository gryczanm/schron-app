// Pośrednik dla warstwy „Samoloty na żywo” (ADR-0004), do uruchomienia jako Cloudflare Worker.
// adsb.fi nie wysyła nagłówków CORS, więc przeglądarka nie odczyta danych bezpośrednio z GitHub Pages.
// Adres źródła jest stały: pośrednika nie da się użyć do pobierania innych stron.
export const ZRODLO = 'https://opendata.adsb.fi/api/v3/lat/52.1/lon/19.4/dist/250'; // 250 mil morskich od środka Polski
const DOZWOLONE = ['https://gryczanm.github.io', 'http://localhost:5173'];
const WAZNOSC = 8; // s: wielu użytkowników naraz to i tak najwyżej jedno pytanie do adsb.fi co 8 s (limit: 1 na sekundę)

let ostatnie = null; // { czas, tresc } w pamięci Workera

export default {
  async fetch(zadanie) {
    const skad = zadanie.headers.get('Origin');
    if (!DOZWOLONE.includes(skad)) return new Response('Niedozwolone źródło', { status: 403 });
    const naglowki = { 'Access-Control-Allow-Origin': skad, Vary: 'Origin', 'Cache-Control': 'no-store' };
    if (zadanie.method !== 'GET') return new Response(null, { status: 405, headers: naglowki });

    if (!ostatnie || Date.now() - ostatnie.czas > WAZNOSC * 1000) {
      try {
        const odp = await fetch(ZRODLO, { cf: { cacheEverything: true, cacheTtl: WAZNOSC }, signal: AbortSignal.timeout(7000) });
        if (!odp.ok) throw new Error(`adsb.fi: HTTP ${odp.status}`);
        ostatnie = { czas: Date.now(), tresc: await odp.text() };
      } catch {
        return new Response('Źródło lotów nie odpowiada', { status: 502, headers: naglowki });
      }
    }
    return new Response(ostatnie.tresc, { headers: { ...naglowki, 'Content-Type': 'application/json' } });
  },
};
