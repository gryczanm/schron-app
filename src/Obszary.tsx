// Panel „Obszary” (#71): lista województw → powiatów → gmin z liczbą punktów schronienia i wyszukiwarka offline.
// Wybór obszaru przybliża mapę i zostawia na niej tylko jego punkty schronienia.
import { useEffect, useMemo, useRef, useState } from 'react';
import { dzieci, razem, szukaj, type Obszar } from './dane/obszary.ts';
import { DOSTEPNOSCI, KOLOR_DOSTEPNOSCI } from './dane/zbior.ts';
import { liczba, t } from './teksty.ts';
import { udzialy } from './udzialy.ts';

type Wlasciwosci = {
  obszary: Obszar[];
  wybrany: Obszar | null;
  onWybierz: (o: Obszar | null) => void;
};

export function Obszary({ obszary, wybrany, onWybierz }: Wlasciwosci) {
  const [fraza, setFraza] = useState('');
  // Po ponownym otwarciu lista zaczyna się tam, gdzie skończył się wybór: pod wybranym województwem albo powiatem.
  const [przegladany, setPrzegladany] = useState<string | null>(() =>
    wybrany ? (wybrany.rodzaj === 'gmina' ? wybrany.rodzic : wybrany.klucz) : null,
  );
  const poKluczu = useMemo(() => new Map(obszary.map((o) => [o.klucz, o])), [obszary]);
  // Po przejściu poziom niżej lista zaczyna się od góry, a nie w miejscu, w którym kliknięto.
  const tytul = useRef<HTMLHeadingElement>(null);
  useEffect(() => void tytul.current?.closest('.panel-boczny, .tresc')?.scrollTo({ top: 0 }), [przegladany]);
  const wyniki = useMemo(() => szukaj(obszary, fraza), [obszary, fraza]);
  const lista = useMemo(() => dzieci(obszary, przegladany), [obszary, przegladany]);

  const sciezka: Obszar[] = [];
  for (let o = przegladany ? poKluczu.get(przegladany) : undefined; o; o = o.rodzic ? poKluczu.get(o.rodzic) : undefined) {
    sciezka.unshift(o);
  }

  const wybierz = (o: Obszar) => {
    if (o.rodzaj !== 'gmina') setPrzegladany(o.klucz);
    else setPrzegladany(o.rodzic);
    setFraza('');
    onWybierz(o);
  };

  return (
    <>
      <h2 className="tytul" ref={tytul}>{t.obszary.tytul}</h2>
      <input
        className="szukaj"
        type="search"
        value={fraza}
        onChange={(e) => setFraza(e.target.value)}
        placeholder={t.obszary.szukaj}
        aria-label={t.obszary.szukaj}
        autoComplete="off"
        enterKeyHint="search"
      />
      {wybrany && (
        <button className="przycisk-drugi cala-polska" onClick={() => (setPrzegladany(null), onWybierz(null))}>
          {t.obszary.calaPolska}
        </button>
      )}
      {fraza.trim() ? (
        wyniki.length > 0 ? (
          <ul className="obszary">
            {wyniki.map((o) => (
              <Wiersz key={o.klucz} o={o} wybrany={wybrany?.klucz === o.klucz} onWybierz={wybierz} zRodzajem />
            ))}
          </ul>
        ) : (
          fraza.trim().length >= 2 && <p className="opis">{t.obszary.brakWynikow}</p>
        )
      ) : (
        <>
          <nav className="sciezka" aria-label={t.obszary.tytul}>
            <button onClick={() => setPrzegladany(null)} aria-current={sciezka.length === 0 ? 'location' : undefined}>
              {t.obszary.polska}
            </button>
            {sciezka.map((o, i) => (
              <span key={o.klucz}>
                {' › '}
                <button onClick={() => setPrzegladany(o.klucz)} aria-current={i === sciezka.length - 1 ? 'location' : undefined}>
                  {o.nazwa}
                </button>
              </span>
            ))}
          </nav>
          <ul className="obszary">
            {lista.map((o) => (
              <Wiersz key={o.klucz} o={o} wybrany={wybrany?.klucz === o.klucz} onWybierz={wybierz} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}

// Wiersz listy: nazwa, (w wynikach wyszukiwania) rodzaj i obszary wyżej, liczba punktów i pasek udziałów Dostępności.
function Wiersz({ o, wybrany, onWybierz, zRodzajem }: { o: Obszar; wybrany: boolean; onWybierz: (o: Obszar) => void; zRodzajem?: boolean }) {
  const procenty = udzialy(DOSTEPNOSCI.map((d) => o.liczniki[d]));
  return (
    <li>
      <button className="obszar" aria-current={wybrany || undefined} onClick={() => onWybierz(o)}>
        <span className="obszar-nazwa">
          {o.nazwa}
          {zRodzajem && (
            <small>{[t.obszary.rodzaj[o.rodzaj], ...[...o.nadrzedne].reverse()].join(' · ')}</small>
          )}
        </span>
        <span className="obszar-liczba">{liczba(razem(o))}</span>
        <span className="obszar-pasek" aria-hidden>
          {DOSTEPNOSCI.map((d) => (
            <span key={d} style={{ width: `${procenty[d]}%`, background: KOLOR_DOSTEPNOSCI[d] }} />
          ))}
        </span>
      </button>
    </li>
  );
}
