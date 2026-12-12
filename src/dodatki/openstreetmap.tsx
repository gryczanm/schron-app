// Link „Otwórz w OpenStreetMap” w panelu punktu schronienia: druga mapa obok Google Maps.
// Otwiera openstreetmap.org w nowej karcie, ze znacznikiem w miejscu punktu.
import type { Dodatek } from '../App.tsx';
import type { Punkt } from '../dane/zbior.ts';
import { t } from '../teksty.ts';

const TEKSTY: Record<string, string> = {
  pl: 'Otwórz w OpenStreetMap',
  en: 'Open in OpenStreetMap',
  de: 'In OpenStreetMap öffnen',
};
// Dla języka bez tłumaczenia napis polski.
const napis = TEKSTY[t.kod] ?? TEKSTY.pl;

const PRZYBLIZENIE = 17; // widać budynki i nazwy ulic

function OpenStreetMap({ punkt }: { punkt: Punkt }) {
  const { lat, lng } = punkt;
  return (
    <a
      className="przycisk-drugi"
      href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${PRZYBLIZENIE}/${lat}/${lng}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {napis}
    </a>
  );
}

export const dodatek: Dodatek = { panelPunktu: OpenStreetMap };
