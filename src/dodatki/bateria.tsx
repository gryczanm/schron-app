// „Bateria” w panelu „i”: poziom naładowania telefonu i podpowiedź, gdy zostaje go mało.
// W punkcie schronienia zwykle nie ma gdzie ładować telefonu, a mapa i latarka mogą być potrzebne przez wiele godzin.
// Przeglądarka bez dostępu do stanu baterii (np. Safari i Firefox) nie pokazuje nic.
import { useEffect, useState } from 'react';
import type { Dodatek } from '../App.tsx';
import { t } from '../teksty.ts';

type Teksty = { bateria: (procent: number) => string; laduje: string; malo: string };

export const TEKSTY: Record<string, Teksty> = {
  pl: {
    bateria: (procent) => `Bateria: ${procent}%`,
    laduje: 'ładuje się',
    malo: 'Mało baterii. Przyciemnij ekran i zamknij inne aplikacje, żeby telefon wytrzymał dłużej.',
  },
  en: {
    bateria: (procent) => `Battery: ${procent}%`,
    laduje: 'charging',
    malo: 'Battery is low. Dim the screen and close other apps so the phone lasts longer.',
  },
  de: {
    bateria: (procent) => `Akku: ${procent} %`,
    laduje: 'wird geladen',
    malo: 'Akku fast leer. Dimmen Sie den Bildschirm und schließen Sie andere Apps, damit das Telefon länger durchhält.',
  },
};
// Dla języka bez tłumaczenia teksty polskie.
const tekst = TEKSTY[t.kod] ?? TEKSTY.pl;

// ---------- Stan baterii ----------

export type Stan = { poziom: number; laduje: boolean }; // poziom od 0 do 1

export const PROG_MALO = 0.2; // od 20% w dół telefony same proponują oszczędzanie baterii

export const procent = (poziom: number) => Math.round(Math.min(Math.max(poziom, 0), 1) * 100);

// Podpowiedź o oszczędzaniu ma sens tylko wtedy, gdy telefon się nie ładuje.
export const maloBaterii = ({ poziom, laduje }: Stan) => !laduje && poziom <= PROG_MALO;

// Battery Status API nie ma typów w TypeScripcie, bo ma je tylko część przeglądarek.
type Bateria = Pick<EventTarget, 'addEventListener' | 'removeEventListener'> & { level: number; charging: boolean };
type NawigatorZBateria = { getBattery?: () => Promise<Bateria> };

const ZMIANY = ['levelchange', 'chargingchange'];

// ---------- Panel „i” ----------

function StanBaterii() {
  const [stan, setStan] = useState<Stan | null>(null);

  useEffect(() => {
    const nav = navigator as Navigator & NawigatorZBateria;
    if (!nav.getBattery) return;
    let bateria: Bateria | null = null;
    let koniec = false;
    const odczytaj = () => bateria && setStan({ poziom: bateria.level, laduje: bateria.charging });
    nav.getBattery().then(
      (b) => {
        if (koniec) return; // panel zamknięto, zanim przeglądarka podała stan baterii
        bateria = b;
        odczytaj();
        for (const zmiana of ZMIANY) b.addEventListener(zmiana, odczytaj);
      },
      () => {}, // odmowa przeglądarki: zostaje panel bez baterii
    );
    return () => {
      koniec = true;
      for (const zmiana of ZMIANY) bateria?.removeEventListener(zmiana, odczytaj);
    };
  }, []);

  if (!stan) return null;
  return (
    <>
      <span className="opis" style={{ margin: 0, padding: '8px 4px' }} role="status">
        🔋 {tekst.bateria(procent(stan.poziom))}
        {stan.laduje && ` · ${tekst.laduje}`}
      </span>
      {maloBaterii(stan) && (
        <p className="stopka" style={{ flexBasis: '100%' }}>
          {tekst.malo}
        </p>
      )}
    </>
  );
}

export const dodatek: Dodatek = { panelInfo: StanBaterii };
