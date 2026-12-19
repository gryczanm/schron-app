// „Plecak ewakuacyjny” w panelu „i”: lista rzeczy do spakowania na wypadek ewakuacji, z odhaczaniem i paskiem postępu.
// Odhaczone rzeczy zostają w przeglądarce, więc plecak można pakować na raty. Działa bez internetu.
import { useState } from 'react';
import type { Dodatek } from '../App.tsx';
import { t } from '../teksty.ts';

// Kolejność na liście: od rzeczy, bez których najtrudniej wytrzymać dobę poza domem.
export const RZECZY = ['woda', 'jedzenie', 'leki', 'dokumenty', 'gotowka', 'latarka', 'powerbank', 'radio', 'odziez', 'higiena'] as const;
export type Rzecz = (typeof RZECZY)[number];

type Teksty = { przycisk: string; postep: (ile: number, z: number) => string; rzeczy: Record<Rzecz, string> };

export const TEKSTY: Record<string, Teksty> = {
  pl: {
    przycisk: 'Plecak ewakuacyjny',
    postep: (ile, z) => `Spakowane: ${ile} z ${z}`,
    rzeczy: {
      woda: 'Woda do picia',
      jedzenie: 'Jedzenie, które się nie psuje',
      leki: 'Apteczka i leki przyjmowane na stałe',
      dokumenty: 'Dokumenty albo ich kopie',
      gotowka: 'Gotówka',
      latarka: 'Latarka i zapasowe baterie',
      powerbank: 'Naładowany powerbank i kabel do telefonu',
      radio: 'Radio na baterie',
      odziez: 'Ciepłe ubranie i koc',
      higiena: 'Środki higieny',
    },
  },
  en: {
    przycisk: 'Emergency backpack',
    postep: (ile, z) => `Packed: ${ile} of ${z}`,
    rzeczy: {
      woda: 'Drinking water',
      jedzenie: 'Non-perishable food',
      leki: 'First aid kit and regular medication',
      dokumenty: 'Documents or copies of them',
      gotowka: 'Cash',
      latarka: 'Flashlight and spare batteries',
      powerbank: 'Charged power bank and phone cable',
      radio: 'Battery-powered radio',
      odziez: 'Warm clothes and a blanket',
      higiena: 'Hygiene items',
    },
  },
  de: {
    przycisk: 'Notfallrucksack',
    postep: (ile, z) => `Gepackt: ${ile} von ${z}`,
    rzeczy: {
      woda: 'Trinkwasser',
      jedzenie: 'Haltbare Lebensmittel',
      leki: 'Erste-Hilfe-Set und regelmäßig eingenommene Medikamente',
      dokumenty: 'Dokumente oder Kopien davon',
      gotowka: 'Bargeld',
      latarka: 'Taschenlampe und Ersatzbatterien',
      powerbank: 'Geladene Powerbank und Handykabel',
      radio: 'Batteriebetriebenes Radio',
      odziez: 'Warme Kleidung und eine Decke',
      higiena: 'Hygieneartikel',
    },
  },
};
// Dla języka bez tłumaczenia teksty polskie.
const tekst = TEKSTY[t.kod] ?? TEKSTY.pl;

// ---------- Zapis ----------

// Z zapisu zostają tylko rzeczy z listy, w jej kolejności: stary albo uszkodzony zapis nie psuje licznika.
export function odczytajSpakowane(zapis: string | null): Rzecz[] {
  try {
    const dane: unknown = JSON.parse(zapis ?? '[]');
    return Array.isArray(dane) ? RZECZY.filter((r) => dane.includes(r)) : [];
  } catch {
    return [];
  }
}

// Odhacza rzecz albo cofa odhaczenie.
export function przelacz(spakowane: readonly Rzecz[], rzecz: Rzecz): Rzecz[] {
  return RZECZY.filter((r) => (r === rzecz ? !spakowane.includes(r) : spakowane.includes(r)));
}

const KLUCZ = 'plecak';
function zapisane(): Rzecz[] {
  try {
    return odczytajSpakowane(localStorage.getItem(KLUCZ));
  } catch {
    return [];
  }
}
function zapisz(spakowane: Rzecz[]) {
  try {
    localStorage.setItem(KLUCZ, JSON.stringify(spakowane));
  } catch {
    // tryb prywatny: lista działa do zamknięcia karty
  }
}

// ---------- Panel „i” ----------

// Niebieski jak przyciski aplikacji, a nie zielony: zieleń oznacza już Dostępność „Całodobowa”.
const KOLOR = '#1d4ed8';

function Plecak() {
  const [otwarty, setOtwarty] = useState(false);
  const [spakowane, setSpakowane] = useState(zapisane);

  const odhacz = (rzecz: Rzecz) => {
    const nowe = przelacz(spakowane, rzecz);
    setSpakowane(nowe);
    zapisz(nowe);
  };

  const ile = spakowane.length;
  return (
    <>
      {/* Licznik na przycisku: postęp widać bez rozwijania listy. */}
      <button className="przycisk-drugi" aria-expanded={otwarty} onClick={() => setOtwarty(!otwarty)}>
        {tekst.przycisk} {ile}/{RZECZY.length}
        {ile === RZECZY.length && ' ✓'}
      </button>
      {otwarty && (
        <div style={{ flexBasis: '100%' }}>
          <p className="opis" style={{ margin: '4px 0 6px' }} role="status">
            {tekst.postep(ile, RZECZY.length)}
          </p>
          <div aria-hidden="true" style={{ height: 8, marginBottom: 12, borderRadius: 99, background: '#cbd5e1', overflow: 'hidden' }}>
            <div style={{ width: `${(ile / RZECZY.length) * 100}%`, height: '100%', background: KOLOR, transition: 'width 0.2s' }} />
          </div>
          {RZECZY.map((rzecz) => {
            const spakowana = spakowane.includes(rzecz);
            return (
              <label key={rzecz} className="opis" style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '0 0 10px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={spakowana}
                  onChange={() => odhacz(rzecz)}
                  style={{ flex: 'none', width: 20, height: 20, margin: 0, accentColor: KOLOR }}
                />
                <span style={spakowana ? { textDecoration: 'line-through', opacity: 0.6 } : undefined}>{tekst.rzeczy[rzecz]}</span>
              </label>
            );
          })}
        </div>
      )}
    </>
  );
}

export const dodatek: Dodatek = { panelInfo: Plecak };
