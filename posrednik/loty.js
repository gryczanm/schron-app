// Pośrednik dla warstwy „Samoloty na żywo” (ADR-0004), uruchomiony jako Cloudflare Worker.
// adsb.lol nie wysyła nagłówków CORS, więc przeglądarka nie odczyta danych bezpośrednio z GitHub Pages.
// Adres źródła jest stały: pośrednika nie da się użyć do pobierania innych stron.
export const ZRODLO = 'https://api.adsb.lol/v2/point/52.1/19.4/250'; // 250 mil morskich od środka Polski
const DOZWOLONE = ['https://gryczanm.github.io', 'http://localhost:5173'];
// s: wielu użytkowników naraz to i tak jedno pytanie do źródła na 30 s.
// Limit adsb.lol to 500 zapytań na dobę bez klucza i 1000 z darmowym kluczem.
const WAZNOSC = 30;

let ostatnie = null; // { stan, tresc }: stan to chwila odczytu w źródle (ms)
let przerwaDo = 0; // ms: po przekroczeniu limitu nie pytamy, dopóki źródło nie pozwoli

async function odczytaj(klucz) {
  const odp = await fetch(ZRODLO, {
    headers: klucz ? { 'x-api-key': klucz } : {},
    cf: { cacheEverything: true, cacheTtl: WAZNOSC },
    signal: AbortSignal.timeout(7000),
  });
  if (odp.status === 429) przerwaDo = Date.now() + (Number(odp.headers.get('Retry-After')) || 600) * 1000;
  if (!odp.ok) throw new Error(`adsb.lol: HTTP ${odp.status}`);
  const tresc = await odp.text();
  ostatnie = { stan: Number(JSON.parse(tresc).now) || Date.now(), tresc };
}

export default {
  // ADSB_LOL_KLUCZ to opcjonalny sekret Workera: npx wrangler secret put ADSB_LOL_KLUCZ
  async fetch(zadanie, srodowisko) {
    const skad = zadanie.headers.get('Origin');
    if (!DOZWOLONE.includes(skad)) return new Response('Niedozwolone źródło', { status: 403 });
    const naglowki = {
      'Access-Control-Allow-Origin': skad, 'Access-Control-Expose-Headers': 'X-Wiek', Vary: 'Origin', 'Cache-Control': 'no-store',
    };
    if (zadanie.method !== 'GET') return new Response(null, { status: 405, headers: naglowki });

    if (!ostatnie || Date.now() - ostatnie.stan > WAZNOSC * 1000) {
      const przerwa = Math.ceil((przerwaDo - Date.now()) / 1000);
      if (przerwa > 0) return new Response('Dzienny limit zapytań wyczerpany', { status: 503, headers: { ...naglowki, 'Retry-After': String(przerwa) } });
      try {
        await odczytaj(srodowisko?.ADSB_LOL_KLUCZ);
      } catch (blad) {
        return new Response(`Źródło lotów nie odpowiada (${blad.message})`, { status: 502, headers: naglowki });
      }
    }
    // X-Wiek w sekundach: aplikacja przesuwa samoloty o drogę, którą przeleciały od odczytu w źródle.
    const wiek = Math.max(0, Math.round((Date.now() - ostatnie.stan) / 1000));
    return new Response(ostatnie.tresc, { headers: { ...naglowki, 'Content-Type': 'application/json', 'X-Wiek': String(wiek) } });
  },
};
