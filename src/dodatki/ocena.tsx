// „Moja ocena” w panelu punktu schronienia: od 1 do 5 gwiazdek, np. po obejrzeniu punktu na miejscu.
// Ocena zostaje tylko w tej przeglądarce: nic nie jest wysyłane i nikt inny jej nie widzi.
import { useState } from 'react';
import type { Dodatek } from '../App.tsx';
import type { Punkt } from '../dane/zbior.ts';
import { t } from '../teksty.ts';

type Teksty = { etykieta: string; ocen: (gwiazdki: number, z: number) => string };

export const TEKSTY: Record<string, Teksty> = {
  pl: { etykieta: 'Moja ocena', ocen: (gwiazdki, z) => `Oceń na ${gwiazdki} z ${z}` },
  en: { etykieta: 'My rating', ocen: (gwiazdki, z) => `Rate ${gwiazdki} out of ${z}` },
  de: { etykieta: 'Meine Bewertung', ocen: (gwiazdki, z) => `Mit ${gwiazdki} von ${z} bewerten` },
};
// Dla języka bez tłumaczenia teksty polskie.
const tekst = TEKSTY[t.kod] ?? TEKSTY.pl;

// ---------- Oceny ----------

export const MAKS = 5;

// Oceny wszystkich punktów: identyfikator punktu (OZO-…) → liczba gwiazdek.
export type Oceny = Record<string, number>;

const jestOcena = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 1 && (x as number) <= MAKS;

// Uszkodzony zapis daje brak ocen, a wpisy spoza zakresu 1–5 odpadają.
export function odczytajOceny(zapis: string | null): Oceny {
  try {
    const dane: unknown = JSON.parse(zapis ?? '{}');
    if (typeof dane !== 'object' || dane === null || Array.isArray(dane)) return {};
    return Object.fromEntries(Object.entries(dane).filter((wpis): wpis is [string, number] => jestOcena(wpis[1])));
  } catch {
    return {};
  }
}

// Ustawia ocenę punktu. Ta sama ocena kliknięta drugi raz usuwa ją: tak cofa się przypadkowe kliknięcie.
export function ustawOcene(oceny: Oceny, id: string, gwiazdki: number): Oceny {
  if (!jestOcena(gwiazdki)) return oceny;
  const { [id]: stara, ...reszta } = oceny;
  return stara === gwiazdki ? reszta : { ...reszta, [id]: gwiazdki };
}

const KLUCZ = 'oceny';
function zapisane(): Oceny {
  try {
    return odczytajOceny(localStorage.getItem(KLUCZ));
  } catch {
    return {};
  }
}
function zapisz(oceny: Oceny) {
  try {
    localStorage.setItem(KLUCZ, JSON.stringify(oceny));
  } catch {
    // tryb prywatny: ocena zostaje do zamknięcia panelu
  }
}

// ---------- Panel punktu ----------

// Ciemny bursztyn i szary: oba widać na białym i na ciemnym panelu (kontrast z tłem co najmniej 3:1).
const KOLOR_PELNEJ = '#d97706';
const KOLOR_PUSTEJ = '#64748b';

function Ocena({ punkt }: { punkt: Punkt }) {
  const [gwiazdki, setGwiazdki] = useState(() => zapisane()[punkt.id] ?? 0);

  const ocen = (n: number) => {
    const nowe = ustawOcene(zapisane(), punkt.id, n);
    zapisz(nowe);
    setGwiazdki(nowe[punkt.id] ?? 0);
  };

  return (
    <span role="group" aria-label={tekst.etykieta} style={{ display: 'inline-flex', alignItems: 'center' }}>
      <span className="opis" style={{ margin: '0 6px 0 4px' }}>
        {tekst.etykieta}:
      </span>
      {Array.from({ length: MAKS }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          aria-label={tekst.ocen(n, MAKS)}
          aria-pressed={n === gwiazdki}
          onClick={() => ocen(n)}
          style={{
            padding: '2px 3px', border: 0, background: 'none', font: 'inherit', fontSize: 26, lineHeight: 1, cursor: 'pointer',
            color: n <= gwiazdki ? KOLOR_PELNEJ : KOLOR_PUSTEJ,
          }}
        >
          {n <= gwiazdki ? '★' : '☆'}
        </button>
      ))}
    </span>
  );
}

export const dodatek: Dodatek = { panelPunktu: Ocena };
