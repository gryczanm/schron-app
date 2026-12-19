// „Kopiuj adres” w panelu punktu schronienia: sam adres trafia do schowka, żeby wkleić go do SMS-a albo innej nawigacji.
// „Udostępnij” obok wysyła adres razem z linkiem do Google Maps, a tu jest sam tekst adresu.
import { useEffect, useState } from 'react';
import type { Dodatek } from '../App.tsx';
import type { Punkt } from '../dane/zbior.ts';
import { t } from '../teksty.ts';

export const TEKSTY: Record<string, string> = {
  pl: 'Kopiuj adres',
  en: 'Copy address',
  de: 'Adresse kopieren',
};
// Dla języka bez tłumaczenia napis polski.
const napis = TEKSTY[t.kod] ?? TEKSTY.pl;

const CZAS_POTWIERDZENIA = 2000; // ms, przez które widać „Skopiowano”

export type NawigatorZeSchowkiem = { clipboard?: { writeText: (tekst: string) => Promise<void> } };

// true, gdy tekst trafił do schowka. Bez schowka (np. strona bez https) albo po odmowie przeglądarki false.
export async function kopiuj(tekst: string, nav: NawigatorZeSchowkiem = navigator): Promise<boolean> {
  if (!nav.clipboard) return false;
  try {
    await nav.clipboard.writeText(tekst);
    return true;
  } catch {
    return false;
  }
}

function KopiujAdres({ punkt }: { punkt: Punkt }) {
  const [skopiowano, setSkopiowano] = useState(false);

  useEffect(() => {
    if (!skopiowano) return;
    const czas = setTimeout(() => setSkopiowano(false), CZAS_POTWIERDZENIA);
    return () => clearTimeout(czas);
  }, [skopiowano]);

  // Bez schowka przycisk nic by nie robił, więc go nie ma.
  if (!navigator.clipboard) return null;

  return (
    // „Skopiowano” jest już w aplikacji we wszystkich jej językach (przycisk „Udostępnij”).
    <button className="przycisk-drugi" aria-live="polite" onClick={async () => setSkopiowano(await kopiuj(punkt.adres))}>
      {skopiowano ? t.przyciski.skopiowano : napis}
    </button>
  );
}

export const dodatek: Dodatek = { panelPunktu: KopiujAdres };
