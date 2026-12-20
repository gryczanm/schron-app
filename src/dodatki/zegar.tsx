// „Zegar” w panelu „i”: aktualna godzina z sekundami.
// W pełnym ekranie nie widać paska telefonu z godziną, a po alarmie liczy się czas: alarm i jego odwołanie trwają po 3 minuty.
import { useEffect, useState } from 'react';
import type { Dodatek } from '../App.tsx';
import { t } from '../teksty.ts';

export const TEKSTY: Record<string, string> = {
  pl: 'Aktualna godzina',
  en: 'Current time',
  de: 'Aktuelle Uhrzeit',
};
// Dla języka bez tłumaczenia napis polski.
const napis = TEKSTY[t.kod] ?? TEKSTY.pl;

// Godzina w zapisie języka aplikacji, a dla języka, którego przeglądarka nie zna, w zapisie polskim.
// Strefa czasowa domyślnie z urządzenia.
export function godzina(chwila: Date, kod: string, strefa?: string): string {
  return chwila.toLocaleTimeString([kod, 'pl'], { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: strefa });
}

// Ile milisekund zostało do pełnej sekundy: zegar zmienia się równo z zegarem telefonu i nie gubi sekund.
export const doPelnejSekundy = (ms: number) => 1000 - (ms % 1000);

function Zegar() {
  const [teraz, setTeraz] = useState(() => new Date());

  useEffect(() => {
    const czas = setTimeout(() => setTeraz(new Date()), doPelnejSekundy(teraz.getTime()));
    return () => clearTimeout(czas);
  }, [teraz]);

  return (
    // Cyfry tej samej szerokości, żeby napis nie drgał co sekundę. role="timer": czytnik ekranu nie czyta każdej zmiany.
    <span className="opis" style={{ margin: 0, padding: '8px 4px', fontVariantNumeric: 'tabular-nums' }} role="timer" aria-label={napis} title={napis}>
      🕒 {godzina(teraz, t.kod)}
    </span>
  );
}

export const dodatek: Dodatek = { panelInfo: Zegar };
