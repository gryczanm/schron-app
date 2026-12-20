// „Czerwony filtr” w panelu „i”: cały ekran świeci na czerwono, jak latarka z czerwonym światłem.
// Czerwień mniej razi oczy przyzwyczajone do ciemności i mniej przeszkadza innym w punkcie schronienia.
// Wybór zostaje w przeglądarce i działa od startu aplikacji, także na stronie głównej.
import { useState } from 'react';
import type { Dodatek } from '../App.tsx';
import { t } from '../teksty.ts';

type Teksty = { przycisk: string; opis: string };

export const TEKSTY: Record<string, Teksty> = {
  pl: { przycisk: 'Czerwony filtr', opis: 'Czerwone światło mniej razi w ciemności. Latarka nadal świeci na biało.' },
  en: { przycisk: 'Red filter', opis: 'Red light is easier on the eyes in the dark. The flashlight still shines white.' },
  de: { przycisk: 'Rotfilter', opis: 'Rotes Licht blendet im Dunkeln weniger. Die Taschenlampe leuchtet weiterhin weiß.' },
};
// Dla języka bez tłumaczenia teksty polskie.
const tekst = TEKSTY[t.kod] ?? TEKSTY.pl;

// ---------- Filtr ----------

// Mnożenie kolorów: z każdego koloru zostaje tylko czerwień, a czerń zostaje czarna, więc mapę i napisy dalej da się czytać.
// Filtr leży nad całą aplikacją, ale pod latarką (z-index 1000), która ma świecić na biało. Kliknięcia przechodzą przez niego.
export const STYL_FILTRA = {
  position: 'fixed', inset: '0', zIndex: '999', background: '#ff0000', mixBlendMode: 'multiply', pointerEvents: 'none',
} as const;

const ID = 'czerwony-filtr';
function ustawFiltr(wlaczony: boolean) {
  document.getElementById(ID)?.remove();
  if (!wlaczony) return;
  const filtr = document.createElement('div');
  filtr.id = ID;
  filtr.setAttribute('aria-hidden', 'true');
  Object.assign(filtr.style, STYL_FILTRA);
  document.body.appendChild(filtr);
}

// ---------- Zapis wyboru ----------

const KLUCZ = 'czerwony-filtr';
export const odczytaj = (zapis: string | null) => zapis === '1';

function zapisany(): boolean {
  try {
    return odczytaj(localStorage.getItem(KLUCZ));
  } catch {
    return false;
  }
}
function zapisz(wlaczony: boolean) {
  try {
    if (wlaczony) localStorage.setItem(KLUCZ, '1');
    else localStorage.removeItem(KLUCZ);
  } catch {
    // tryb prywatny: filtr działa do zamknięcia karty
  }
}

// Zapisany filtr działa od razu, jeszcze przed otwarciem panelu „i”.
let filtr = zapisany();
if (typeof document !== 'undefined') ustawFiltr(filtr);

// ---------- Panel „i” ----------

function CzerwonyFiltr() {
  const [wlaczony, setWlaczony] = useState(filtr);

  const przelacz = () => {
    filtr = !wlaczony;
    zapisz(filtr);
    ustawFiltr(filtr);
    setWlaczony(filtr);
  };

  return (
    <>
      <button className="przycisk-drugi" aria-pressed={wlaczony} onClick={przelacz}>
        {tekst.przycisk}
      </button>
      {wlaczony && (
        <p className="stopka" style={{ flexBasis: '100%' }}>
          {tekst.opis}
        </p>
      )}
    </>
  );
}

export const dodatek: Dodatek = { panelInfo: CzerwonyFiltr };
