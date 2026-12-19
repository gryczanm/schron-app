// Układ H: mapa na cały ekran, legenda-filtr i pod nią „i” w lewym górnym rogu, jeden panel (dolny na telefonie, boczny na komputerze).
// Panel pokazuje albo objaśnienia spod „i”, albo wybrany punkt schronienia, nigdy oba naraz.
// Podczas Prowadzenia ciemny pasek u góry i przyciski na dole zastępują legendę i panel.
// Bez #mapa w adresie aplikacja pokazuje stronę główną.
import { Component, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { nalezy, zbudujObszary, type Obszar } from './dane/obszary.ts';
import type { Samolot } from './dane/loty.ts';
import { policzWZasiegu, SYSTEMY, type Granice, type IdSystemu, type LiniaZasiegu, type WZasiegu } from './dane/zasiegi.ts';
import {
  DOSTEPNOSCI, KOLOR_DOSTEPNOSCI, odczytajZbior, policzWWidoku, przefiltruj, szczegolyPunktu,
  type Dostepnosc, type Prostokat, type Punkt, type Zbior, type ZwartyZbior,
} from './dane/zbior.ts';
import { PrzyciskLatarki } from './Latarka.tsx';
import { Legenda } from './Legenda.tsx';
import { LOTY_DOSTEPNE, SamolotyNaMapie, SekcjaLotow, SzczegolySamolotu, useLoty } from './Loty.tsx';
import { Mapa } from './Mapa.tsx';
import { Obszary } from './Obszary.tsx';
import { Zasiegi } from './Zasiegi.tsx';
import { Panel } from './Panel.tsx';
import { DolProwadzenia, PasekProwadzenia, ProwadzenieNaMapie, useProwadzenie } from './Prowadzenie.tsx';
import { StronaGlowna } from './StronaGlowna.tsx';
import { WyborJezyka } from './WyborJezyka.tsx';
import { t } from './teksty.ts';
import { udostepnijPunkt } from './udostepnianie.ts';

const naMapieWAdresie = () => location.hash === '#mapa';

type DaneZasiegow = Granice & { linie: LiniaZasiegu[] };

// Dodatek to mała funkcja w osobnym pliku src/dodatki/<nazwa>.tsx, który eksportuje `dodatek`.
// App wczytuje wszystkie takie pliki sam, więc dodatek nie zmienia żadnego innego pliku,
// a bez dodatków aplikacja działa tak samo. Opis: src/dodatki/README.md.
export type Dodatek = {
  panelInfo?: ComponentType; // w panelu „i”, w rzędzie przycisków pod Latarką
  panelPunktu?: ComponentType<{ punkt: Punkt }>; // w panelu punktu schronienia, w rzędzie przycisków za „Udostępnij”
};

// Kolejność alfabetyczna nazw plików, żeby nie zależała od kolejności dodawania dodatków.
const DODATKI = Object.entries(
  import.meta.glob<{ dodatek?: Dodatek }>(['./dodatki/*.tsx', '!./dodatki/*.test.tsx'], { eager: true }),
)
  .sort(([a], [b]) => (a < b ? -1 : 1))
  .map(([plik, modul]) => ({ plik, ...modul.dodatek }));
const W_PANELU_INFO = DODATKI.flatMap(({ plik, panelInfo }) => (panelInfo ? [{ plik, Tresc: panelInfo }] : []));
const W_PANELU_PUNKTU = DODATKI.flatMap(({ plik, panelPunktu }) => (panelPunktu ? [{ plik, Tresc: panelPunktu }] : []));

export function App() {
  const [naMapie, setNaMapie] = useState(naMapieWAdresie);
  const [zbior, setZbior] = useState<Zbior | null>(null);
  const [info, setInfo] = useState(false);
  const [wybranyIndeks, setWybranyIndeks] = useState<number | null>(null);
  const [wlaczone, setWlaczone] = useState<ReadonlySet<Dostepnosc>>(() => new Set(DOSTEPNOSCI));
  const [widok, setWidok] = useState<Prostokat | null>(null);
  // Panel „Obszary” i filtr obszaru (#71). Obszary liczą się dopiero przy pierwszym otwarciu panelu.
  const [obszaryOtwarte, setObszaryOtwarte] = useState(false);
  const [obszary, setObszary] = useState<Obszar[] | null>(null);
  const [obszar, setObszar] = useState<Obszar | null>(null);
  const [pokaz, setPokaz] = useState<Prostokat | null>(null);
  // Warstwa edukacyjna Zasięgi (#73, ADR-0003): wyłączona domyślnie, dane wczytywane dopiero przy pierwszym otwarciu.
  const [zasiegiOtwarte, setZasiegiOtwarte] = useState(false);
  const [zasiegiWlaczone, setZasiegiWlaczone] = useState<ReadonlySet<IdSystemu>>(() => new Set());
  const [daneZasiegow, setDaneZasiegow] = useState<DaneZasiegow | null>(null);
  const [wZasiegu, setWZasiegu] = useState<WZasiegu | null>(null);
  // Samoloty na żywo (ADR-0004): wyłączone domyślnie, wybrany samolot trzymamy po adresie ICAO.
  const [lotyWlaczone, setLotyWlaczone] = useState(false);
  const [samolot, setSamolot] = useState<string | null>(null);
  const panel = useRef<HTMLElement>(null);
  const wybrany = (zbior && wybranyIndeks != null && zbior.punkty[wybranyIndeks]) || null;
  const prowadzenie = useProwadzenie(wybrany);
  const prowadzi = prowadzenie.aktywne && wybrany != null;
  // Podczas Prowadzenia i na stronie głównej samolotów nie ma, więc nie pytamy też o dane.
  const loty = useLoty(lotyWlaczone && naMapie && !prowadzi);

  // Panele wykluczają się: naraz widać najwyżej jeden z „i”, Obszarów, Zasięgów, samolotu i punktu schronienia.
  const zamknijPanele = () => {
    setInfo(false);
    setObszaryOtwarte(false);
    setZasiegiOtwarte(false);
    setSamolot(null);
    setWybranyIndeks(null);
  };
  const zamknij = zamknijPanele;
  const wybierz = (i: number) => {
    zamknijPanele();
    setWybranyIndeks(i);
  };
  const wybierzSamolot = (hex: string) => {
    zamknijPanele();
    setSamolot(hex);
  };
  // Z listy mapa przenosi się do samolotu; klik w samolot na mapie jej nie rusza.
  const pokazSamolot = ({ hex, lng, lat }: Samolot) => {
    wybierzSamolot(hex);
    setPokaz({ zachod: lng - 1, wschod: lng + 1, poludnie: lat - 0.6, polnoc: lat + 0.6 });
  };
  const otworzObszary = () => {
    if (!zbior) return;
    if (!obszary) setObszary(zbudujObszary(zbior.punkty));
    zamknijPanele();
    setObszaryOtwarte(true);
  };
  // Pierwsze otwarcie włącza wszystkie zasięgi. Dane (ok. 60 KB) to osobny plik, wczytywany dopiero teraz.
  const otworzZasiegi = () => {
    zamknijPanele();
    setZasiegiOtwarte(true);
    // Z włączonymi samolotami powrót do panelu nie przywraca zasięgów, które użytkownik sam wyłączył.
    if (zasiegiWlaczone.size === 0 && !lotyWlaczone) setZasiegiWlaczone(new Set(SYSTEMY.map((s) => s.id)));
    if (!daneZasiegow) void import('./dane/zasiegi.json').then((m) => setDaneZasiegow(m.default as unknown as DaneZasiegow));
  };
  const przelaczZasieg = (id: IdSystemu) => {
    const nowe = new Set(zasiegiWlaczone);
    if (nowe.has(id)) nowe.delete(id);
    else nowe.add(id);
    setZasiegiWlaczone(nowe);
  };

  // Liczniki w zasięgu raz na sesję, chwilę po otwarciu panelu, żeby panel pokazał się od razu.
  useEffect(() => {
    if (!zbior || !daneZasiegow || wZasiegu) return;
    const czas = setTimeout(() => setWZasiegu(policzWZasiegu(zbior.punkty, daneZasiegow)), 50);
    return () => clearTimeout(czas);
  }, [zbior, daneZasiegow, wZasiegu]);

  const liniaZasiegow = useMemo(() => {
    if (!daneZasiegow || zasiegiWlaczone.size === 0) return null;
    const features = daneZasiegow.linie
      .filter((l) => zasiegiWlaczone.has(l.properties.id))
      .map((l) => ({ ...l, properties: { ...l.properties, etykieta: `${t.zasiegi.naMapie[l.properties.id]} ~${l.properties.km} km` } }));
    return { type: 'FeatureCollection' as const, features };
  }, [daneZasiegow, zasiegiWlaczone]);
  // Wybór obszaru przybliża mapę i filtruje punkty. Na telefonie panel się zamyka, żeby odsłonić mapę.
  const wybierzObszar = (o: Obszar | null) => {
    setObszar(o);
    if (o) setPokaz({ ...o.prostokat });
    if (o && matchMedia('(max-width: 700px)').matches) setObszaryOtwarte(false);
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

  // Filtr obszaru działa jak filtr Dostępności: mapa dostaje tylko punkty schronienia z wybranego obszaru.
  const geojson = useMemo(() => {
    if (!zbior) return undefined;
    const g = przefiltruj(zbior.geojson, wlaczone);
    return obszar ? { ...g, features: g.features.filter((f) => nalezy(zbior.punkty[f.properties.i], obszar)) } : g;
  }, [zbior, wlaczone, obszar]);
  const punktyObszaru = useMemo(
    () => (zbior && obszar ? zbior.punkty.filter((p) => nalezy(p, obszar)) : zbior?.punkty),
    [zbior, obszar],
  );
  const wWidoku = useMemo(() => (punktyObszaru && widok ? policzWWidoku(punktyObszaru, widok) : null), [punktyObszaru, widok]);
  const szczegoly = wybrany && szczegolyPunktu(wybrany);

  if (!naMapie) return <StronaGlowna zbior={zbior} />;

  return (
    <div className="aplikacja">
      <Mapa
        geojson={geojson}
        wybrany={wybrany}
        onWybierz={wybierz}
        onSamolot={wybierzSamolot}
        // Podczas Prowadzenia klik w puste miejsce mapy niczego nie zamyka: kończy je tylko × albo Escape.
        onKlikMapy={prowadzi ? () => {} : zamknij}
        onWskaz={prowadzi && prowadzenie.wskazywanie ? prowadzenie.wskaz : undefined}
        centrujWybrany={!prowadzi}
        onWidok={setWidok}
        pokaz={pokaz}
        zasiegi={liniaZasiegow}
        panel={panel}
      >
        {lotyWlaczone && !prowadzi && <SamolotyNaMapie samoloty={loty.samoloty} wybrany={samolot} />}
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
        <div className="gora-rzad">
          <button
            className={`przycisk-info${info ? ' aktywny' : ''}`}
            aria-label={t.przyciski.informacje}
            aria-expanded={info}
            onClick={() => (info ? setInfo(false) : (zamknijPanele(), setInfo(true)))}
          >
            i
          </button>
          <button
            className={`przycisk-info${obszaryOtwarte ? ' aktywny' : ''}`}
            aria-label={t.przyciski.obszary}
            title={t.przyciski.obszary}
            aria-expanded={obszaryOtwarte}
            disabled={!zbior}
            onClick={() => (obszaryOtwarte ? setObszaryOtwarte(false) : otworzObszary())}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="M15.5 15.5 21 21" />
            </svg>
          </button>
          <button
            className={`przycisk-info${zasiegiOtwarte ? ' aktywny' : ''}`}
            aria-label={t.przyciski.zasiegi}
            title={t.przyciski.zasiegi}
            aria-expanded={zasiegiOtwarte}
            disabled={!zbior}
            onClick={() => (zasiegiOtwarte ? setZasiegiOtwarte(false) : otworzZasiegi())}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9.5" strokeDasharray="3 2.5" />
              <circle cx="12" cy="12" r="5.5" />
              <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
            </svg>
          </button>
          {obszar && (
            <span className="filtr-obszaru">
              <button className="filtr-obszaru-nazwa" onClick={() => setPokaz({ ...obszar.prostokat })}>
                {obszar.nazwa}
              </button>
              <button className="filtr-obszaru-wylacz" aria-label={t.obszary.wylacz(obszar.nazwa)} onClick={() => setObszar(null)}>
                ×
              </button>
            </span>
          )}
          {zasiegiWlaczone.size > 0 && !zasiegiOtwarte && (
            <span className="filtr-obszaru filtr-zasiegow">
              <button className="filtr-obszaru-nazwa" onClick={otworzZasiegi}>
                {t.zasiegi.tytul}
              </button>
              <button className="filtr-obszaru-wylacz" aria-label={t.zasiegi.wylacz} onClick={() => setZasiegiWlaczone(new Set())}>
                ×
              </button>
            </span>
          )}
          {lotyWlaczone && !zasiegiOtwarte && (
            <span className="filtr-obszaru filtr-lotow">
              <button className="filtr-obszaru-nazwa" onClick={otworzZasiegi}>
                {t.loty.etykieta(loty.samoloty.length)}
              </button>
              <button
                className="filtr-obszaru-wylacz"
                aria-label={t.loty.wylacz}
                onClick={() => (setLotyWlaczone(false), setSamolot(null))}
              >
                ×
              </button>
            </span>
          )}
        </div>
      </div>
      {zasiegiOtwarte && (
        <Panel zamknij={zamknij} elRef={panel}>
          <Zasiegi
            wlaczone={zasiegiWlaczone}
            przelacz={przelaczZasieg}
            wylacz={() => setZasiegiWlaczone(new Set())}
            wZasiegu={wZasiegu}
          >
            {LOTY_DOSTEPNE && (
              <SekcjaLotow
                wlaczone={lotyWlaczone}
                przelacz={() => setLotyWlaczone(!lotyWlaczone)}
                stan={loty}
                onWybierz={pokazSamolot}
              />
            )}
          </Zasiegi>
        </Panel>
      )}
      {samolot && !prowadzi && (
        <Panel key={samolot} zamknij={zamknij} elRef={panel}>
          <SzczegolySamolotu samolot={loty.samoloty.find((s) => s.hex === samolot) ?? null} wroc={otworzZasiegi} />
        </Panel>
      )}
      {obszaryOtwarte && obszary && (
        <Panel zamknij={zamknij} elRef={panel}>
          <Obszary obszary={obszary} wybrany={obszar} onWybierz={wybierzObszar} />
        </Panel>
      )}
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
          {/* Bez dodatków tego rzędu nie ma i panel wygląda jak wcześniej. */}
          {W_PANELU_INFO.length > 0 && (
            <div className="przyciski" style={{ margin: '12px 0 0' }}>
              {W_PANELU_INFO.map(({ plik, Tresc }) => (
                <Bezpiecznik key={plik} plik={plik}>
                  <Tresc />
                </Bezpiecznik>
              ))}
            </div>
          )}
          <a className="link-strona-glowna" href="#">
            {t.przyciski.stronaGlowna}
          </a>
          <WyborJezyka />
        </Panel>
      )}
      {wybrany && szczegoly && !prowadzi && (
        // key: klik w inny punkt podmienia treść i wraca do podglądu.
        <Panel key={wybranyIndeks} zamknij={zamknij} elRef={panel} rozwiniecie={
          <p className="gmina">
            {t.gmina(szczegoly.gmina)}
            <br />
            {t.obszary.powiatWoj(wybrany.powiat, wybrany.wojewodztwo)}
          </p>
        }>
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
            {W_PANELU_PUNKTU.map(({ plik, Tresc }) => (
              <Bezpiecznik key={plik} plik={plik}>
                <Tresc punkt={wybrany} />
              </Bezpiecznik>
            ))}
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

// Każdy dodatek ma własny bezpiecznik: błąd w jednym dodatku chowa tylko jego, a mapa i panele działają dalej.
class Bezpiecznik extends Component<{ plik: string; children: ReactNode }, { blad: boolean }> {
  state = { blad: false };
  static getDerivedStateFromError() {
    return { blad: true };
  }
  componentDidCatch(blad: unknown) {
    console.warn(`Dodatek ${this.props.plik} pominięty:`, blad);
  }
  render() {
    return this.state.blad ? null : this.props.children;
  }
}
