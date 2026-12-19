// „Powiększ adres” w panelu punktu schronienia: adres na cały ekran, dużymi literami.
// Można go pokazać z daleka komuś, kogo pyta się o drogę, bez dyktowania i bez dawania telefonu do ręki.
// Zamyka go × w rogu albo Escape. Ekran w tym czasie sam nie gaśnie, a po obróceniu telefonu litery są jeszcze większe.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Dodatek } from '../App.tsx';
import type { Punkt } from '../dane/zbior.ts';
import { useEkranWlaczony } from '../ekran.ts';
import { t } from '../teksty.ts';

type Teksty = { przycisk: string; zamknij: string };

export const TEKSTY: Record<string, Teksty> = {
  pl: { przycisk: 'Powiększ adres', zamknij: 'Zamknij duży adres' },
  en: { przycisk: 'Enlarge address', zamknij: 'Close the large address' },
  de: { przycisk: 'Adresse vergrößern', zamknij: 'Große Adresse schließen' },
};
// Dla języka bez tłumaczenia teksty polskie.
const tekst = TEKSTY[t.kod] ?? TEKSTY.pl;

// Każda część adresu po przecinku w osobnej linii: ulica z numerem osobno, miejscowość osobno.
export const linieAdresu = (adres: string) =>
  adres
    .split(',')
    .map((czesc) => czesc.trim())
    .filter(Boolean);

// Rozmiar liter w procentach szerokości ekranu: im dłuższa linia, tym mniejsze litery, żeby zmieściła się w poprzek telefonu.
// Litera pogrubionego kroju zajmuje ok. 0,6 swojej wysokości, stąd 140 / liczba znaków. Bardzo długa linia łamie się przy 6.
export function rozmiarLiter(linie: readonly string[]): number {
  const najdluzsza = Math.max(1, ...linie.map((linia) => linia.length));
  return Math.min(16, Math.max(6, Math.floor(140 / najdluzsza)));
}

// Obrót telefonu zamienia panel dolny na boczny, a aplikacja buduje wtedy jego zawartość od nowa.
// Żeby duży adres przy tym nie znikał, moduł pamięta, dla którego punktu jest właśnie na ekranie.
let otwartyDla: string | null = null;

function PrzyciskDuzegoAdresu({ punkt }: { punkt: Punkt }) {
  // Nowy panel powstaje, zanim stary zniknie, więc przy przebudowie zastaje tu jeszcze swój punkt.
  const [otwarty, setOtwarty] = useState(() => otwartyDla === punkt.id);
  // Stała funkcja: inaczej każde odświeżenie aplikacji (np. przesunięcie mapy) zakładałoby obsługę Escape od nowa.
  const zamknij = useCallback(() => setOtwarty(false), []);

  useEffect(() => {
    if (!otwarty) return;
    otwartyDla = punkt.id;
    return () => {
      otwartyDla = null;
    };
  }, [otwarty, punkt.id]);

  return (
    <>
      <button className="przycisk-drugi" onClick={() => setOtwarty(true)}>
        {tekst.przycisk}
      </button>
      {/* Portal: panel dolny przesuwa się transformem, a wtedy position: fixed nie łapie całego ekranu. */}
      {otwarty && createPortal(<DuzyAdres adres={punkt.adres} zamknij={zamknij} />, document.body)}
    </>
  );
}

function DuzyAdres({ adres, zamknij }: { adres: string; zamknij: () => void }) {
  const przycisk = useRef<HTMLButtonElement>(null);
  useEkranWlaczony(true);

  useEffect(() => {
    przycisk.current?.focus();
    // Faza przechwytywania i stopPropagation: Escape zamyka tylko duży adres, a nie panel punktu pod nim.
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      zamknij();
    };
    addEventListener('keydown', escape, true);
    return () => removeEventListener('keydown', escape, true);
  }, [zamknij]);

  const linie = linieAdresu(adres);
  return (
    // Czarne litery na białym tle także w ciemnym motywie: największy kontrast, jak na tabliczce z adresem.
    <div
      role="dialog"
      aria-modal="true"
      aria-label={adres}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: '0.3em', padding: 16, background: '#fff', color: '#000', textAlign: 'center',
        // Na szerokim ekranie litery ogranicza wysokość, żeby kilka linii zmieściło się bez przewijania.
        font: `800 min(${rozmiarLiter(linie)}vw, 16vh)/1.1 system-ui, sans-serif`,
      }}
    >
      {/* Klasa przycisku z latarki: szary × w rogu białego ekranu. */}
      <button ref={przycisk} className="latarka-zamknij" aria-label={tekst.zamknij} onClick={zamknij}>
        ×
      </button>
      {linie.map((linia, i) => (
        <p key={i} style={{ margin: 0, maxWidth: '100%', overflowWrap: 'anywhere' }}>
          {linia}
        </p>
      ))}
    </div>
  );
}

export const dodatek: Dodatek = { panelPunktu: PrzyciskDuzegoAdresu };
