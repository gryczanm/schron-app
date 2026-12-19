// „Rozmiar tekstu” w panelu „i”: przyciski A− i A+ powiększają napisy w panelach i na stronie głównej.
// Wybór zostaje w przeglądarce i działa od startu aplikacji.
import { useState } from 'react';
import type { Dodatek } from '../App.tsx';
import { t } from '../teksty.ts';

type Teksty = { mniejszy: string; wiekszy: string; rozmiar: (procent: number) => string };

export const TEKSTY: Record<string, Teksty> = {
  pl: { mniejszy: 'Zmniejsz tekst', wiekszy: 'Powiększ tekst', rozmiar: (procent) => `Rozmiar tekstu: ${procent}%` },
  en: { mniejszy: 'Smaller text', wiekszy: 'Larger text', rozmiar: (procent) => `Text size: ${procent}%` },
  de: { mniejszy: 'Text verkleinern', wiekszy: 'Text vergrößern', rozmiar: (procent) => `Textgröße: ${procent} %` },
};
// Dla języka bez tłumaczenia teksty polskie.
const tekst = TEKSTY[t.kod] ?? TEKSTY.pl;

// ---------- Rozmiary ----------

// Od zwykłego rozmiaru w górę. 150% to największy rozmiar, przy którym panel mieści się na wąskim telefonie.
export const ROZMIARY = [1, 1.15, 1.3, 1.5] as const;

// Krok o jeden rozmiar w górę albo w dół, bez wychodzenia poza listę.
export const przesun = (numer: number, krok: -1 | 1) => Math.min(Math.max(numer + krok, 0), ROZMIARY.length - 1);

// Z zapisu zostaje tylko numer rozmiaru z listy: stary albo uszkodzony zapis daje zwykły rozmiar.
export function odczytaj(zapis: string | null): number {
  const numer = Number(zapis);
  return zapis !== null && zapis !== '' && Number.isInteger(numer) && numer >= 0 && numer < ROZMIARY.length ? numer : 0;
}

// Aplikacja ma rozmiary napisów w pikselach, więc powiększa się całe panele i stronę główną razem z odstępami.
// Mapa z legendą zostaje bez zmian: powiększony podkład rozjeżdża kliknięcia z punktami schronienia.
export const cssRozmiaru = (skala: number) => (skala === 1 ? '' : `.panel, .sg-srodek { zoom: ${skala}; }`);

const ID = 'rozmiar-tekstu';
function ustawRozmiar(numer: number) {
  document.getElementById(ID)?.remove();
  const css = cssRozmiaru(ROZMIARY[numer]);
  if (!css) return;
  const styl = document.createElement('style');
  styl.id = ID;
  styl.textContent = css;
  document.head.appendChild(styl);
}

// ---------- Zapis wyboru ----------

const KLUCZ = 'rozmiar-tekstu';
function zapisany(): number {
  try {
    return odczytaj(localStorage.getItem(KLUCZ));
  } catch {
    return 0;
  }
}
function zapisz(numer: number) {
  try {
    localStorage.setItem(KLUCZ, String(numer));
  } catch {
    // tryb prywatny: rozmiar działa do zamknięcia karty
  }
}

// Zapisany rozmiar działa od razu, jeszcze przed otwarciem panelu „i”.
let rozmiar = zapisany();
if (typeof document !== 'undefined') ustawRozmiar(rozmiar);

// ---------- Panel „i” ----------

function RozmiarTekstu() {
  const [wybrany, setWybrany] = useState(rozmiar);

  const zmien = (krok: -1 | 1) => {
    rozmiar = przesun(wybrany, krok);
    zapisz(rozmiar);
    ustawRozmiar(rozmiar);
    setWybrany(rozmiar);
  };

  const procent = Math.round(ROZMIARY[wybrany] * 100);
  const najmniejszy = wybrany === 0;
  const najwiekszy = wybrany === ROZMIARY.length - 1;
  return (
    <span role="group" aria-label={tekst.rozmiar(procent)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <button className="przycisk-drugi" style={{ opacity: najmniejszy ? 0.4 : 1 }} aria-label={tekst.mniejszy} disabled={najmniejszy} onClick={() => zmien(-1)}>
        A−
      </button>
      <span className="opis" style={{ margin: 0, minWidth: 44, textAlign: 'center' }} role="status">
        {procent}%
      </span>
      {/* Większa litera na przycisku „powiększ”, jak w czytnikach e-booków. */}
      <button className="przycisk-drugi" style={{ opacity: najwiekszy ? 0.4 : 1, fontSize: 17, lineHeight: 1 }} aria-label={tekst.wiekszy} disabled={najwiekszy} onClick={() => zmien(1)}>
        A+
      </button>
    </span>
  );
}

export const dodatek: Dodatek = { panelInfo: RozmiarTekstu };
