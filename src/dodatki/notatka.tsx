// „Notatka” w panelu punktu schronienia: własna uwaga do punktu, np. którędy jest wejście albo kto ma klucz.
// Notatki zostają tylko w tej przeglądarce: nic nie jest wysyłane. Działają bez internetu.
import { useState } from 'react';
import type { Dodatek } from '../App.tsx';
import type { Punkt } from '../dane/zbior.ts';
import { t } from '../teksty.ts';

type Teksty = { dodaj: string; edytuj: string; gotowe: string; etykieta: string; podpowiedz: string; zapis: string };

export const TEKSTY: Record<string, Teksty> = {
  pl: {
    dodaj: 'Dodaj notatkę',
    edytuj: 'Edytuj notatkę',
    gotowe: 'Gotowe',
    etykieta: 'Notatka do punktu schronienia',
    podpowiedz: 'Np. wejście od podwórza, klucz u dozorcy',
    zapis: 'Notatka zapisuje się sama i zostaje tylko w tej przeglądarce.',
  },
  en: {
    dodaj: 'Add a note',
    edytuj: 'Edit note',
    gotowe: 'Done',
    etykieta: 'Note for this shelter point',
    podpowiedz: 'E.g. entrance from the courtyard, the caretaker has the key',
    zapis: 'The note saves itself and stays in this browser only.',
  },
  de: {
    dodaj: 'Notiz hinzufügen',
    edytuj: 'Notiz bearbeiten',
    gotowe: 'Fertig',
    etykieta: 'Notiz zum Schutzpunkt',
    podpowiedz: 'Z. B. Eingang vom Hof, Schlüssel beim Hausmeister',
    zapis: 'Die Notiz wird automatisch gespeichert und bleibt nur in diesem Browser.',
  },
};
// Dla języka bez tłumaczenia teksty polskie.
const tekst = TEKSTY[t.kod] ?? TEKSTY.pl;

// ---------- Notatki ----------

export const LIMIT = 300; // znaków: notatka ma się zmieścić w panelu bez przewijania

// Notatki wszystkich punktów: identyfikator punktu (OZO-…) → treść.
export type Notatki = Record<string, string>;

// Uszkodzony zapis daje brak notatek, a wpisy, które nie są tekstem, odpadają.
export function odczytajNotatki(zapis: string | null): Notatki {
  try {
    const dane: unknown = JSON.parse(zapis ?? '{}');
    if (typeof dane !== 'object' || dane === null || Array.isArray(dane)) return {};
    return Object.fromEntries(Object.entries(dane).filter((wpis): wpis is [string, string] => typeof wpis[1] === 'string'));
  } catch {
    return {};
  }
}

// Ustawia notatkę punktu. Pusta notatka (same spacje) usuwa wpis, żeby zapis nie rósł o puste notatki.
export function ustawNotatke(notatki: Notatki, id: string, tresc: string): Notatki {
  const { [id]: _stara, ...reszta } = notatki;
  return tresc.trim() ? { ...reszta, [id]: tresc.slice(0, LIMIT) } : reszta;
}

const KLUCZ = 'notatki';
function zapisane(): Notatki {
  try {
    return odczytajNotatki(localStorage.getItem(KLUCZ));
  } catch {
    return {};
  }
}
function zapisz(notatki: Notatki) {
  try {
    localStorage.setItem(KLUCZ, JSON.stringify(notatki));
  } catch {
    // tryb prywatny: notatka zostaje do zamknięcia panelu
  }
}

// ---------- Panel punktu ----------

function Notatka({ punkt }: { punkt: Punkt }) {
  const [tresc, setTresc] = useState(() => zapisane()[punkt.id] ?? '');
  const [edycja, setEdycja] = useState(false);

  // Zapis przy każdej zmianie: notatka nie ginie, gdy ktoś zamknie panel bez „Gotowe”.
  const zmien = (nowa: string) => {
    setTresc(nowa);
    zapisz(ustawNotatke(zapisane(), punkt.id, nowa));
  };

  const notatka = tresc.trim();
  return (
    <>
      <button className="przycisk-drugi" aria-expanded={edycja} onClick={() => setEdycja(!edycja)}>
        {edycja ? tekst.gotowe : notatka ? tekst.edytuj : tekst.dodaj}
      </button>
      {edycja ? (
        <div style={{ flexBasis: '100%' }}>
          {/* Klasa „szukaj”: gotowe pole tekstowe aplikacji, które ma już ciemny motyw. */}
          <textarea
            className="szukaj"
            style={{ display: 'block', margin: '4px 0 6px', borderRadius: 12, resize: 'vertical' }}
            rows={3}
            maxLength={LIMIT}
            autoFocus
            aria-label={tekst.etykieta}
            placeholder={tekst.podpowiedz}
            value={tresc}
            onChange={(e) => zmien(e.target.value)}
          />
          <p className="stopka">
            {tekst.zapis} {tresc.length}/{LIMIT}
          </p>
        </div>
      ) : (
        notatka && (
          <p className="opis" style={{ flexBasis: '100%', margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            📝 {notatka}
          </p>
        )
      )}
    </>
  );
}

export const dodatek: Dodatek = { panelPunktu: Notatka };
