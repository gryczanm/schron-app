// Latarka: cały ekran biały, żeby w ciemnym punkcie schronienia świecić telefonem bez aplikacji latarki.
// Włącza się przyciskiem w panelu „i”, zamyka małym × w rogu albo Escape. Ekran wtedy sam nie gaśnie.
// Strona nie może podkręcić jasności ekranu, więc jaśniej już się nie da.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useEkranWlaczony } from './ekran.ts';
import { t } from './teksty.ts';

export function PrzyciskLatarki() {
  const [wlaczona, setWlaczona] = useState(false);
  // Stała funkcja: inaczej każde odświeżenie App (np. przesunięcie mapy) wychodziłoby z pełnego ekranu i wchodziło ponownie.
  const zamknij = useCallback(() => setWlaczona(false), []);
  return (
    <>
      <button className="przycisk-drugi przycisk-latarki" onClick={() => setWlaczona(true)}>
        {t.przyciski.latarka}
      </button>
      {/* Portal: panel dolny przesuwa się transformem, a wtedy position: fixed nie łapie całego ekranu. */}
      {wlaczona && createPortal(<Latarka zamknij={zamknij} />, document.body)}
    </>
  );
}

function Latarka({ zamknij }: { zamknij: () => void }) {
  const przycisk = useRef<HTMLButtonElement>(null);
  useEkranWlaczony(true);

  useEffect(() => {
    przycisk.current?.focus();
    // Faza przechwytywania i stopPropagation: Escape zamyka tylko latarkę, a nie panel „i” pod nią.
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      zamknij();
    };
    addEventListener('keydown', escape, true);
    return () => removeEventListener('keydown', escape, true);
  }, [zamknij]);

  // Pełny ekran chowa paski przeglądarki, gdzie się da. Wyjście z niego (np. gestem) zamyka latarkę.
  // Jeśli strona była już w pełnym ekranie, latarka go po sobie zostawia.
  useEffect(() => {
    const el = document.documentElement;
    if (!el.requestFullscreen) return;
    const zastany = document.fullscreenElement != null;
    let weszla = zastany;
    const zmiana = () => {
      if (document.fullscreenElement) weszla = true;
      else if (weszla) zamknij();
    };
    document.addEventListener('fullscreenchange', zmiana);
    if (!zastany) el.requestFullscreen().catch(() => {}); // np. iPhone: zostaje sama biała strona
    return () => {
      document.removeEventListener('fullscreenchange', zmiana);
      if (!zastany && document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, [zamknij]);

  return (
    <div className="latarka" role="dialog" aria-modal="true" aria-label={t.przyciski.latarka}>
      <button ref={przycisk} className="latarka-zamknij" aria-label={t.przyciski.zamknijLatarke} onClick={zamknij}>
        ×
      </button>
    </div>
  );
}
