// Przycisk „Pokaż moją pozycję” w panelu „i”: współrzędne i dokładność, które można podać służbom przez telefon.
// O lokalizację pyta dopiero po kliknięciu. Odczyt zostaje w przeglądarce: nic nie jest wysyłane ani zapisywane.
import { useState } from 'react';
import type { Dodatek } from '../App.tsx';
import { t } from '../teksty.ts';

const TEKSTY: Record<string, string> = {
  pl: 'Pokaż moją pozycję',
  en: 'Show my position',
  de: 'Meine Position anzeigen',
};
// Dla języka bez tłumaczenia napis polski.
const napis = TEKSTY[t.kod] ?? TEKSTY.pl;

const LIMIT_MS = 60_000; // bez internetu ustalenie pozycji potrafi trwać do minuty

type Pozycja = { lat: number; lng: number; dokladnosc: number };
type Stan = 'brak' | 'ustalanie' | 'odmowa' | 'niedostepna' | Pozycja;

// Np. „52.2297° N, 21.0122° E”. Zapis z kropką jest taki sam w każdym języku, bo taki przyjmują mapy:
// skopiowany tekst można wkleić do Google Maps. Cztery miejsca po kropce to ok. 10 m, czyli tyle, ile daje GPS w telefonie.
const stopnie = (wartosc: number, plus: string, minus: string) => `${Math.abs(wartosc).toFixed(4)}° ${wartosc >= 0 ? plus : minus}`;
const wspolrzedne = ({ lat, lng }: Pozycja) => `${stopnie(lat, 'N', 'S')}, ${stopnie(lng, 'E', 'W')}`;

function MojaPozycja() {
  const [stan, setStan] = useState<Stan>('brak');

  const pokaz = () => {
    if (!('geolocation' in navigator)) return setStan('niedostepna');
    setStan('ustalanie');
    navigator.geolocation.getCurrentPosition(
      (p) => setStan({ lat: p.coords.latitude, lng: p.coords.longitude, dokladnosc: p.coords.accuracy }),
      (blad) => setStan(blad.code === blad.PERMISSION_DENIED ? 'odmowa' : 'niedostepna'),
      { enableHighAccuracy: true, timeout: LIMIT_MS },
    );
  };

  return (
    <>
      <button className="przycisk-drugi" onClick={pokaz}>
        {napis}
      </button>
      {/* Cały rząd pod przyciskiem. role="status": czytnik ekranu odczyta wynik, gdy się pojawi. */}
      {stan !== 'brak' && (
        <div style={{ flexBasis: '100%' }} role="status">
          {typeof stan === 'object' ? (
            <>
              {/* Dokładność w osobnej linii, żeby dało się zaznaczyć i skopiować same współrzędne. */}
              <p className="opis" style={{ margin: 0 }}>
                {wspolrzedne(stan)}
              </p>
              <p className="stopka">{t.prowadzenie.gps(Math.round(stan.dokladnosc))}</p>
            </>
          ) : (
            // Komunikaty o pozycji są już w aplikacji we wszystkich jej językach (Prowadzenie).
            <p className="opis" style={{ margin: 0 }}>
              {t.prowadzenie[stan]}
            </p>
          )}
        </div>
      )}
    </>
  );
}

export const dodatek: Dodatek = { panelInfo: MojaPozycja };
