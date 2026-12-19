// „Sygnał SOS” w panelu „i”: ekran miga alfabetem Morse'a (· · · — — — · · ·), żeby w ciemności wezwać pomoc bez głosu i bez zasięgu.
// Wyłącza go × w rogu albo Escape. Ekran w tym czasie sam nie gaśnie.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Dodatek } from '../App.tsx';
import { useEkranWlaczony } from '../ekran.ts';
import { t } from '../teksty.ts';

type Teksty = { przycisk: string; wylacz: string; bezRuchu: string };

export const TEKSTY: Record<string, Teksty> = {
  pl: {
    przycisk: 'Sygnał SOS',
    wylacz: 'Wyłącz sygnał SOS',
    bezRuchu: 'Urządzenie ma ustawione „ogranicz ruch”, więc ekran świeci bez migania.',
  },
  en: {
    przycisk: 'SOS signal',
    wylacz: 'Turn off the SOS signal',
    bezRuchu: 'The device is set to reduce motion, so the screen stays lit without flashing.',
  },
  de: {
    przycisk: 'SOS-Signal',
    wylacz: 'SOS-Signal ausschalten',
    bezRuchu: 'Auf dem Gerät ist „Bewegung reduzieren“ eingestellt, daher leuchtet der Bildschirm, ohne zu blinken.',
  },
};
// Dla języka bez tłumaczenia teksty polskie.
const tekst = TEKSTY[t.kod] ?? TEKSTY.pl;

// ---------- Alfabet Morse'a ----------

// Kropka świeci 1 jednostkę, kreska 3. Przerwa w literze trwa 1 jednostkę, między literami 3, a przed powtórzeniem słowa 7.
// 250 ms to najwyżej 2 błyski na sekundę: mniej niż próg 3 błysków z WCAG 2.3.1, powyżej którego miganie może wywołać napad padaczki.
export const JEDNOSTKA_MS = 250;
const MORSE: Record<string, string> = { S: '...', O: '---' };

export type Krok = { swieci: boolean; ms: number };

// Kroki jednego nadania słowa, razem z przerwą przed jego powtórzeniem.
export function nadaj(slowo: string, jednostka = JEDNOSTKA_MS): Krok[] {
  const kroki: Krok[] = [];
  [...slowo].forEach((litera, l, litery) => {
    [...MORSE[litera]].forEach((znak, z, znaki) => {
      kroki.push({ swieci: true, ms: (znak === '.' ? 1 : 3) * jednostka });
      const przerwa = z < znaki.length - 1 ? 1 : l < litery.length - 1 ? 3 : 7;
      kroki.push({ swieci: false, ms: przerwa * jednostka });
    });
  });
  return kroki;
}

export const SOS = nadaj('SOS');

const bezRuchu = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Panel „i” i ekran sygnału ----------

function PrzyciskSos() {
  const [wlaczony, setWlaczony] = useState(false);
  // Stała funkcja: inaczej każde odświeżenie aplikacji (np. przesunięcie mapy) zakładałoby obsługę Escape od nowa.
  const wylacz = useCallback(() => setWlaczony(false), []);
  return (
    <>
      <button className="przycisk-drugi" onClick={() => setWlaczony(true)}>
        {tekst.przycisk}
      </button>
      {/* Portal: panel dolny przesuwa się transformem, a wtedy position: fixed nie łapie całego ekranu. */}
      {wlaczony && createPortal(<Sygnal wylacz={wylacz} />, document.body)}
    </>
  );
}

function Sygnal({ wylacz }: { wylacz: () => void }) {
  const przycisk = useRef<HTMLButtonElement>(null);
  const [krok, setKrok] = useState(0);
  const [stoi] = useState(bezRuchu);
  useEkranWlaczony(true);

  // Każdy krok czeka swój czas i przechodzi do następnego, a po ostatnim nadawanie zaczyna się od nowa.
  useEffect(() => {
    if (stoi) return;
    const czas = setTimeout(() => setKrok((krok + 1) % SOS.length), SOS[krok].ms);
    return () => clearTimeout(czas);
  }, [krok, stoi]);

  useEffect(() => {
    przycisk.current?.focus();
    // Faza przechwytywania i stopPropagation: Escape wyłącza tylko sygnał, a nie panel „i” pod nim.
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      wylacz();
    };
    addEventListener('keydown', escape, true);
    return () => removeEventListener('keydown', escape, true);
  }, [wylacz]);

  const swieci = stoi || SOS[krok].swieci;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tekst.przycisk}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: 16, padding: 24, textAlign: 'center', background: swieci ? '#fff' : '#000', color: swieci ? '#000' : '#fff',
      }}
    >
      {/* Klasa przycisku z latarki: szary × w rogu widać i na białym, i na czarnym ekranie. */}
      <button ref={przycisk} className="latarka-zamknij" aria-label={tekst.wylacz} onClick={wylacz}>
        ×
      </button>
      {/* Napis w kolorze odwrotnym do tła: ktoś, kto zobaczy ekran z bliska, wie, co oznacza miganie. */}
      <p aria-hidden="true" style={{ margin: 0, font: '800 72px/1 system-ui, sans-serif', letterSpacing: 12 }}>
        SOS
      </p>
      {stoi && <p style={{ margin: 0, maxWidth: 320 }}>{tekst.bezRuchu}</p>}
    </div>
  );
}

export const dodatek: Dodatek = { panelInfo: PrzyciskSos };
