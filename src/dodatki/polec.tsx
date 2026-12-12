// Przycisk „Poleć aplikację” w panelu „i”: systemowe okno udostępniania z adresem aplikacji,
// a w przeglądarce bez niego adres trafia do schowka i przycisk na chwilę pokazuje „Skopiowano”.
import { useEffect, useState } from 'react';
import type { Dodatek } from '../App.tsx';
import { t } from '../teksty.ts';

const TEKSTY: Record<string, string> = {
  pl: 'Poleć aplikację',
  en: 'Recommend the app',
  de: 'App empfehlen',
};
// Dla języka bez tłumaczenia napis polski.
const napis = TEKSTY[t.kod] ?? TEKSTY.pl;

const CZAS_POTWIERDZENIA = 2000; // ms, przez które widać „Skopiowano”

// Strona główna aplikacji, bez #mapa.
const adresAplikacji = () => new URL(import.meta.env.BASE_URL, location.origin).href;

// true, gdy adres trafił do schowka i warto to potwierdzić. Okno udostępniania potwierdza się samo.
async function polec(): Promise<boolean> {
  const adres = adresAplikacji();
  if (navigator.share) {
    try {
      await navigator.share({ title: t.tytul, text: t.stronaGlowna.wstep, url: adres });
      return false;
    } catch (blad) {
      // Użytkownik zamknął okno udostępniania: nic więcej nie robimy.
      if (blad instanceof Error && blad.name === 'AbortError') return false;
      // Inny błąd (np. brak uprawnień): próbujemy schowka.
    }
  }
  try {
    await navigator.clipboard.writeText(adres);
    return true;
  } catch {
    return false; // bez schowka (np. strona bez https) przycisk nic nie zmienia
  }
}

function Polec() {
  const [skopiowano, setSkopiowano] = useState(false);

  useEffect(() => {
    if (!skopiowano) return;
    const czas = setTimeout(() => setSkopiowano(false), CZAS_POTWIERDZENIA);
    return () => clearTimeout(czas);
  }, [skopiowano]);

  return (
    <button className="przycisk-drugi" aria-live="polite" onClick={async () => setSkopiowano(await polec())}>
      {skopiowano ? t.przyciski.skopiowano : napis}
    </button>
  );
}

export const dodatek: Dodatek = { panelInfo: Polec };
