// „Ulubione” punkty schronienia: gwiazdka w panelu punktu i lista zapisanych punktów w panelu „i”.
// Np. punkt koło domu, pracy i szkoły. Lista zostaje w przeglądarce i działa bez internetu.
import { useState } from 'react';
import type { Dodatek } from '../App.tsx';
import type { Punkt } from '../dane/zbior.ts';
import { t } from '../teksty.ts';

type Teksty = {
  dodaj: string;
  dodany: string;
  lista: (ile: number) => string;
  pusto: string;
  usun: string;
};

export const TEKSTY: Record<string, Teksty> = {
  pl: {
    dodaj: '☆ Dodaj do ulubionych',
    dodany: '★ W ulubionych',
    lista: (ile) => `Ulubione (${ile})`,
    pusto: 'Nie masz jeszcze ulubionych punktów. Otwórz punkt na mapie i kliknij „☆ Dodaj do ulubionych”.',
    usun: 'Usuń',
  },
  en: {
    dodaj: '☆ Add to favourites',
    dodany: '★ In favourites',
    lista: (ile) => `Favourites (${ile})`,
    pusto: 'You have no favourite points yet. Open a point on the map and tap “☆ Add to favourites”.',
    usun: 'Remove',
  },
  de: {
    dodaj: '☆ Zu Favoriten hinzufügen',
    dodany: '★ In den Favoriten',
    lista: (ile) => `Favoriten (${ile})`,
    pusto: 'Sie haben noch keine Favoriten. Öffnen Sie einen Punkt auf der Karte und tippen Sie auf „☆ Zu Favoriten hinzufügen“.',
    usun: 'Entfernen',
  },
};
// Dla języka bez tłumaczenia teksty polskie.
const tekst = TEKSTY[t.kod] ?? TEKSTY.pl;

// ---------- Lista ulubionych ----------

// Tyle wystarczy, żeby pokazać punkt na liście i otworzyć do niego trasę bez wczytywania całego zbioru.
export type Ulubiony = Pick<Punkt, 'id' | 'adres' | 'gmina' | 'lat' | 'lng'>;

const jestUlubionym = (u: unknown): u is Ulubiony => {
  const p = u as Ulubiony | null;
  return (
    typeof p?.id === 'string' && typeof p.adres === 'string' && typeof p.gmina === 'string' && Number.isFinite(p.lat) && Number.isFinite(p.lng)
  );
};

// Uszkodzony zapis daje pustą listę, a wpisy bez współrzędnych albo adresu odpadają.
export function odczytajUlubione(zapis: string | null): Ulubiony[] {
  try {
    const dane: unknown = JSON.parse(zapis ?? '[]');
    return Array.isArray(dane) ? dane.filter(jestUlubionym) : [];
  } catch {
    return [];
  }
}

export const jestNaLiscie = (lista: readonly Ulubiony[], id: string) => lista.some((u) => u.id === id);

// Dodaje punkt na koniec listy albo zdejmuje go z niej. Z punktu zostają tylko pola z typu Ulubiony.
export function przelacz(lista: readonly Ulubiony[], { id, adres, gmina, lat, lng }: Ulubiony): Ulubiony[] {
  return jestNaLiscie(lista, id) ? lista.filter((u) => u.id !== id) : [...lista, { id, adres, gmina, lat, lng }];
}

// Ten sam adres co przycisk „Trasa w Google Maps” w panelu punktu: trasa piesza.
export const trasaDo = ({ lat, lng }: Ulubiony) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=walking`;

const KLUCZ = 'ulubione';
function zapisane(): Ulubiony[] {
  try {
    return odczytajUlubione(localStorage.getItem(KLUCZ));
  } catch {
    return [];
  }
}
function zapisz(lista: Ulubiony[]) {
  try {
    localStorage.setItem(KLUCZ, JSON.stringify(lista));
  } catch {
    // tryb prywatny: ulubione działają do zamknięcia karty
  }
}

// ---------- Panel punktu: gwiazdka ----------

function Gwiazdka({ punkt }: { punkt: Punkt }) {
  const [ulubiony, setUlubiony] = useState(() => jestNaLiscie(zapisane(), punkt.id));

  const zmien = () => {
    // Lista czytana na nowo: mogła się zmienić w panelu „i” albo w drugiej karcie.
    const nowa = przelacz(zapisane(), punkt);
    zapisz(nowa);
    setUlubiony(jestNaLiscie(nowa, punkt.id));
  };

  return (
    <button className="przycisk-drugi" aria-pressed={ulubiony} onClick={zmien}>
      {ulubiony ? tekst.dodany : tekst.dodaj}
    </button>
  );
}

// ---------- Panel „i”: lista ----------

function Lista() {
  const [otwarta, setOtwarta] = useState(false);
  const [lista, setLista] = useState(zapisane);

  const usun = (u: Ulubiony) => {
    const nowa = zapisane().filter((x) => x.id !== u.id);
    zapisz(nowa);
    setLista(nowa);
  };

  return (
    <>
      <button className="przycisk-drugi" aria-expanded={otwarta} onClick={() => setOtwarta(!otwarta)}>
        {tekst.lista(lista.length)}
      </button>
      {otwarta && (
        <div style={{ flexBasis: '100%' }}>
          {lista.length === 0 ? (
            <p className="opis" style={{ margin: '4px 0 0' }}>
              {tekst.pusto}
            </p>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {lista.map((u) => (
                <li key={u.id} style={{ padding: '10px 0', borderBottom: '1px solid #cbd5e1' }}>
                  <strong>★ {u.adres}</strong>
                  <p className="stopka" style={{ margin: '2px 0 8px' }}>
                    {t.gmina(u.gmina)}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <a className="przycisk-drugi" href={trasaDo(u)} target="_blank" rel="noopener noreferrer">
                      {t.przyciski.trasaGoogle}
                    </a>
                    <button className="przycisk-drugi" aria-label={`${tekst.usun}: ${u.adres}`} onClick={() => usun(u)}>
                      {tekst.usun}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  );
}

export const dodatek: Dodatek = { panelPunktu: Gwiazdka, panelInfo: Lista };
