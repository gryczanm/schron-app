// Link „Zobacz w Street View” w panelu punktu schronienia: zdjęcie z ulicy pomaga rozpoznać budynek i wejście.
// Otwiera Google Street View w nowej karcie. Google pokazuje zdjęcie zrobione najbliżej punktu.
import type { Dodatek } from '../App.tsx';
import type { Punkt } from '../dane/zbior.ts';
import { t } from '../teksty.ts';

const TEKSTY: Record<string, string> = {
  pl: 'Zobacz w Street View',
  en: 'View in Street View',
  de: 'In Street View ansehen',
};
// Dla języka bez tłumaczenia napis polski.
const napis = TEKSTY[t.kod] ?? TEKSTY.pl;

function StreetView({ punkt }: { punkt: Punkt }) {
  return (
    <a
      className="przycisk-drugi"
      href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${punkt.lat},${punkt.lng}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {napis}
    </a>
  );
}

export const dodatek: Dodatek = { panelPunktu: StreetView };
