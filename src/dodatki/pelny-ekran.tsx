// Przycisk „Pełny ekran” w panelu „i”: chowa paski przeglądarki, żeby mapa zajęła cały ekran telefonu.
// W przeglądarce bez pełnego ekranu (np. iPhone) przycisku nie ma.
import { useEffect, useState } from 'react';
import type { Dodatek } from '../App.tsx';
import { t } from '../teksty.ts';

const TEKSTY: Record<string, { wlacz: string; wylacz: string }> = {
  pl: { wlacz: 'Pełny ekran', wylacz: 'Zamknij pełny ekran' },
  en: { wlacz: 'Full screen', wylacz: 'Exit full screen' },
  de: { wlacz: 'Vollbild', wylacz: 'Vollbild beenden' },
};
// Dla języka bez tłumaczenia teksty polskie.
const tekst = TEKSTY[t.kod] ?? TEKSTY.pl;

const jestPelny = () => document.fullscreenElement != null;

function PelnyEkran() {
  const [pelny, setPelny] = useState(jestPelny);

  // Napis idzie za stanem przeglądarki, więc zmienia się też po wyjściu klawiszem Escape albo gestem.
  useEffect(() => {
    const zmiana = () => setPelny(jestPelny());
    document.addEventListener('fullscreenchange', zmiana);
    return () => document.removeEventListener('fullscreenchange', zmiana);
  }, []);

  if (!document.fullscreenEnabled) return null;

  const przelacz = () => {
    const prosba = pelny ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    void prosba.catch(() => {}); // odmowa przeglądarki: zostaje zwykły widok
  };

  return (
    <button className="przycisk-drugi" onClick={przelacz}>
      {pelny ? tekst.wylacz : tekst.wlacz}
    </button>
  );
}

export const dodatek: Dodatek = { panelInfo: PelnyEkran };
