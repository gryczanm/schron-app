// Układ H: mapa na cały ekran, legenda-filtr i pod nią „i” w lewym górnym rogu, jeden panel (dolny na telefonie, boczny na komputerze).
// Panel pokazuje albo objaśnienia spod „i”, albo wybrany punkt schronienia, nigdy oba naraz.
// Podczas Prowadzenia ciemny pasek u góry i przyciski na dole zastępują legendę i panel.
// Bez #mapa w adresie aplikacja pokazuje stronę główną.
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DOSTEPNOSCI, KOLOR_DOSTEPNOSCI, odczytajZbior, policzWWidoku, przefiltruj, szczegolyPunktu,
  type Dostepnosc, type Prostokat, type Zbior, type ZwartyZbior,
} from './dane/zbior.ts';
import { PrzyciskLatarki } from './Latarka.tsx';
import { Legenda } from './Legenda.tsx';
import { Mapa } from './Mapa.tsx';
import { Panel } from './Panel.tsx';
import { DolProwadzenia, PasekProwadzenia, ProwadzenieNaMapie, useProwadzenie } from './Prowadzenie.tsx';
import { StronaGlowna } from './StronaGlowna.tsx';
import { WyborJezyka } from './WyborJezyka.tsx';
import { t } from './teksty.ts';
import { udostepnijPunkt } from './udostepnianie.ts';

const naMapieWAdresie = () => location.hash === '#mapa';

export function App() {
  const [naMapie, setNaMapie] = useState(naMapieWAdresie);
  const [zbior, setZbior] = useState<Zbior | null>(null);
  const [info, setInfo] = useState(false);
  const [wybranyIndeks, setWybranyIndeks] = useState<number | null>(null);
  const [wlaczone, setWlaczone] = useState<ReadonlySet<Dostepnosc>>(() => new Set(DOSTEPNOSCI));
  const [widok, setWidok] = useState<Prostokat | null>(null);
  const panel = useRef<HTMLElement>(null);
  const wybrany = (zbior && wybranyIndeks != null && zbior.punkty[wybranyIndeks]) || null;
  const prowadzenie = useProwadzenie(wybrany);
  const prowadzi = prowadzenie.aktywne && wybrany != null;

  const zamknij = () => {
    setInfo(false);
    setWybranyIndeks(null);
  };
  const wybierz = (i: number) => {
    setInfo(false);
    setWybranyIndeks(i);
  };

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}dane/punkty.json`)
      .then((odp) => odp.json() as Promise<ZwartyZbior>)
      .then((z) => setZbior(odczytajZbior(z)));
  }, []);

  // Escape podczas Prowadzenia kończy je i wraca do panelu punktu, a poza nim zamyka panel.
  const { zakoncz } = prowadzenie;
  useEffect(() => {
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && (prowadzi ? zakoncz() : zamknij());
    addEventListener('keydown', escape);
    return () => removeEventListener('keydown', escape);
  }, [prowadzi, zakoncz]);

  // Powrót na stronę główną zamyka panel, żeby mapa otwierała się bez niego.
  useEffect(() => {
    const zmianaAdresu = () => {
      const mapa = naMapieWAdresie();
      setNaMapie(mapa);
      if (!mapa) zamknij();
    };
    addEventListener('hashchange', zmianaAdresu);
    return () => removeEventListener('hashchange', zmianaAdresu);
  }, []);

  // Wyłączenie Dostępności wybranego punktu zamyka panel i odznacza punkt.
  const przelacz = (d: Dostepnosc) => {
    const nowe = new Set(wlaczone);
    if (nowe.has(d)) nowe.delete(d);
    else nowe.add(d);
    setWlaczone(nowe);
    if (wybrany && !nowe.has(wybrany.d)) setWybranyIndeks(null);
  };

  const geojson = useMemo(() => (zbior ? przefiltruj(zbior.geojson, wlaczone) : undefined), [zbior, wlaczone]);
  const wWidoku = useMemo(() => (zbior && widok ? policzWWidoku(zbior.punkty, widok) : null), [zbior, widok]);
  const szczegoly = wybrany && szczegolyPunktu(wybrany);

  if (!naMapie) return <StronaGlowna zbior={zbior} />;

  return (
    <div className="aplikacja">
      <Mapa
        geojson={geojson}
        wybrany={wybrany}
        onWybierz={wybierz}
        // Podczas Prowadzenia klik w puste miejsce mapy niczego nie zamyka: kończy je tylko × albo Escape.
        onKlikMapy={prowadzi ? () => {} : zamknij}
        onWskaz={prowadzi && prowadzenie.wskazywanie ? prowadzenie.wskaz : undefined}
        centrujWybrany={!prowadzi}
        onWidok={setWidok}
        panel={panel}
      >
        {prowadzi && <ProwadzenieNaMapie cel={wybrany} p={prowadzenie} />}
      </Mapa>
      {prowadzi && (
        <>
          <PasekProwadzenia cel={wybrany} p={prowadzenie} />
          <DolProwadzenia cel={wybrany} p={prowadzenie} />
        </>
      )}
      <div className="gora" hidden={prowadzi}>
        <Legenda wlaczone={wlaczone} przelacz={przelacz} wWidoku={wWidoku} />
        <button
          className={`przycisk-info${info ? ' aktywny' : ''}`}
          aria-label={t.przyciski.informacje}
          aria-expanded={info}
          onClick={() => (info ? setInfo(false) : (setWybranyIndeks(null), setInfo(true)))}
        >
          i
        </button>
      </div>
      {info && (
        <Panel zamknij={zamknij} elRef={panel}>
          <h1 className="tytul">{t.tytul}</h1>
          {/* Stopka czeka na dane, bo zawiera ich datę stanu. */}
          {zbior && (
            <p className="stopka">
              {zbior.stopka[0]}
              <br />
              {zbior.stopka[1]}
            </p>
          )}
          {/* Gdy w punkcie schronienia nie ma światła: biały ekran zamiast latarki. */}
          <PrzyciskLatarki />
          <a className="link-strona-glowna" href="#">
            {t.przyciski.stronaGlowna}
          </a>
          <WyborJezyka />
        </Panel>
      )}
      {wybrany && szczegoly && !prowadzi && (
        // key: klik w inny punkt podmienia treść i wraca do podglądu.
        <Panel key={wybranyIndeks} zamknij={zamknij} elRef={panel} rozwiniecie={<p className="gmina">{t.gmina(szczegoly.gmina)}</p>}>
          <h2 className="tytul">{szczegoly.adres}</h2>
          <p className="dostepnosc">
            <span className="kropka" style={{ background: KOLOR_DOSTEPNOSCI[wybrany.d] }} />
            <strong>{szczegoly.dostepnosc}</strong>
          </p>
          <p className="opis">{szczegoly.opis}</p>
          <div className="przyciski">
            {/* Zawsze Prowadzenie w aplikacji, z internetem i bez. Trasa po ulicach to Google Maps obok. */}
            <button className="prowadz" onClick={prowadzenie.start}>
              {t.przyciski.prowadz}
            </button>
            <a className="przycisk-drugi" href={szczegoly.trasa} target="_blank" rel="noopener noreferrer">
              {t.przyciski.trasaGoogle}
            </a>
            <PrzyciskUdostepnij adres={szczegoly.adres} link={szczegoly.trasa} />
          </div>
        </Panel>
      )}
    </div>
  );
}

// Udostępnia adres i link Google Maps. Bez Web Share kopiuje do schowka i na chwilę pokazuje „Skopiowano”.
function PrzyciskUdostepnij({ adres, link }: { adres: string; link: string }) {
  const [skopiowano, setSkopiowano] = useState(false);
  useEffect(() => {
    if (!skopiowano) return;
    const czas = setTimeout(() => setSkopiowano(false), 2000);
    return () => clearTimeout(czas);
  }, [skopiowano]);
  const udostepnij = async () => {
    if ((await udostepnijPunkt(adres, link)) === 'skopiowano') setSkopiowano(true);
  };
  return (
    <button className="przycisk-drugi" onClick={udostepnij} aria-live="polite">
      {skopiowano ? t.przyciski.skopiowano : t.przyciski.udostepnij}
    </button>
  );
}
