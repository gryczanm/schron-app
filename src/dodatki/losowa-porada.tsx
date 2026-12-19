// „Losowa porada” w panelu „i”: jedna porada z poradnika „Co robić w razie alarmu”, po każdym kliknięciu inna.
// Porady są te same co na stronie głównej, w języku aplikacji. Poradnik jest w pamięci aplikacji, więc działa bez internetu.
import { useState } from 'react';
import type { Dodatek } from '../App.tsx';
import { odczytajPoradnik, plikPoradnika } from '../dane/poradnik.ts';
import { jezyk, t } from '../teksty.ts';

type Teksty = { przycisk: string; nastepna: string };

export const TEKSTY: Record<string, Teksty> = {
  pl: { przycisk: 'Losowa porada', nastepna: 'Następna porada' },
  en: { przycisk: 'Random tip', nastepna: 'Next tip' },
  de: { przycisk: 'Zufälliger Tipp', nastepna: 'Nächster Tipp' },
};
// Dla języka bez tłumaczenia napisy polskie. Same porady są w każdym języku aplikacji.
const tekst = TEKSTY[t.kod] ?? TEKSTY.pl;

// Numer kolejnej porady: losowy, ale inny niż poprzedni, żeby każde kliknięcie pokazało coś nowego.
export function nastepna(ile: number, poprzednia: number | null, los: () => number = Math.random): number {
  if (ile <= 1) return 0;
  if (poprzednia === null) return Math.floor(los() * ile);
  // Przesunięcie o 1…ile−1 miejsc od poprzedniej nigdy nie wraca na nią samą.
  return (poprzednia + 1 + Math.floor(los() * (ile - 1))) % ile;
}

// Poradnik wczytuje się raz, przy pierwszym kliknięciu.
let porady: Promise<string[]> | null = null;
const wczytaj = () =>
  (porady ??= fetch(`${import.meta.env.BASE_URL}dane/${plikPoradnika(jezyk)}`)
    .then((odpowiedz) => odpowiedz.json())
    .then((dane) => odczytajPoradnik(dane).porady));

function LosowaPorada() {
  const [porada, setPorada] = useState<{ numer: number; tresc: string } | null>(null);

  const losuj = async () => {
    try {
      const lista = await wczytaj();
      const numer = nastepna(lista.length, porada?.numer ?? null);
      setPorada({ numer, tresc: lista[numer] });
    } catch {
      porady = null; // poradnik się nie wczytał: kolejne kliknięcie spróbuje jeszcze raz
    }
  };

  return (
    <>
      <button className="przycisk-drugi" onClick={losuj}>
        {porada ? tekst.nastepna : tekst.przycisk}
      </button>
      {porada && (
        <p className="opis" style={{ flexBasis: '100%', margin: 0 }} role="status">
          💡 {porada.tresc}
        </p>
      )}
    </>
  );
}

export const dodatek: Dodatek = { panelInfo: LosowaPorada };
