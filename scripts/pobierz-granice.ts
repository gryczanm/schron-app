// Ręczne odświeżenie granic do warstwy Zasięgi (#73): `npm run granice`.
// Pobiera kontury państw Natural Earth 1:50m (domena publiczna) i zapisuje tylko Białoruś
// i Obwód Królewiecki, z których warstwa liczy odległość. Dokładność granic: rzędu kilku km.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { linieZasiegow } from '../src/dane/zasiegi.ts';

const ZRODLO = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson';
const CEL = fileURLToPath(new URL('../src/dane/zasiegi.json', import.meta.url));

type Pierscien = [number, number][];
type Panstwo = { properties: { ADMIN: string }; geometry: { type: 'Polygon' | 'MultiPolygon'; coordinates: unknown } };

console.log('Pobieram', ZRODLO);
const odp = await fetch(ZRODLO);
if (!odp.ok) throw new Error(`Natural Earth odpowiedziało HTTP ${odp.status}`);
const { features } = (await odp.json()) as { features: Panstwo[] };

const wielokaty = (nazwa: string): Pierscien[] => {
  const p = features.find((f) => f.properties.ADMIN === nazwa);
  if (!p) throw new Error(`Brak państwa „${nazwa}” w Natural Earth`);
  const g = p.geometry;
  const lista = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates) as Pierscien[][];
  return lista.map((w) => w[0]); // tylko obrys zewnętrzny
};

const [bialorus] = wielokaty('Belarus');
// Obwód Królewiecki to jedyny wielokąt Rosji między 19° a 23° E (Czukotka też ma długości < 23°, ale ujemne).
const krolewiec = wielokaty('Russia').find((w) => w.every(([lng, lat]) => lng > 19 && lng < 23 && lat > 54));
if (!krolewiec) throw new Error('Nie znalazłem Obwodu Królewieckiego w konturach Rosji');

const zaokraglij = (w: Pierscien): Pierscien => w.map(([lng, lat]) => [Number(lng.toFixed(4)), Number(lat.toFixed(4))]);
const granice = { bialorus: zaokraglij(bialorus), krolewiec: zaokraglij(krolewiec) };
// Linie zasięgów liczymy tu, a nie w przeglądarce: na gęstej siatce trwa to ok. 0,7 s.
const linie = linieZasiegow(granice);
writeFileSync(CEL, JSON.stringify({ zrodlo: 'Natural Earth 1:50m, Admin 0 – Countries (domena publiczna)', ...granice, linie }) + '\n');
console.log(`Zapisano granice: Białoruś ${bialorus.length} pkt, Obwód Królewiecki ${krolewiec.length} pkt, linie ${linie.length} systemów → ${CEL}`);
