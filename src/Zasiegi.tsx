// Panel „Zasięgi broni” (#73, ADR-0003): materiał edukacyjny, wyłączony domyślnie.
// Zastrzeżenie stoi na górze, a każdy system ma swój przełącznik, liczbę punktów w zasięgu i źródło.
import type { ReactNode } from 'react';
import { SYSTEMY, type IdSystemu, type WZasiegu } from './dane/zasiegi.ts';
import { liczba, t } from './teksty.ts';

type Wlasciwosci = {
  wlaczone: ReadonlySet<IdSystemu>;
  przelacz: (id: IdSystemu) => void;
  wylacz: () => void;
  wZasiegu: WZasiegu | null; // null, dopóki trwa liczenie
  children?: ReactNode; // sekcja z samolotami na żywo (ADR-0004)
};

export function Zasiegi({ wlaczone, przelacz, wylacz, wZasiegu, children }: Wlasciwosci) {
  return (
    <>
      <h2 className="tytul">{t.zasiegi.tytul}</h2>
      <p className="zastrzezenie">{t.zasiegi.zastrzezenie}</p>
      <ul className="zasiegi">
        {SYSTEMY.map((s) => {
          const w = wZasiegu?.[s.id];
          return (
            <li key={s.id}>
              <label className="zasieg">
                <input type="checkbox" checked={wlaczone.has(s.id)} onChange={() => przelacz(s.id)} />
                <span className="zasieg-linia" style={{ background: s.kolor }} aria-hidden />
                <span>
                  <strong>{t.zasiegi.systemy[s.id]}</strong>
                  <small>
                    {t.zasiegi.zasieg(s.km)} {s.skad.length > 1 ? t.zasiegi.odObu : t.zasiegi.odBialorusi}
                    {' · '}
                    <a href={s.zrodlo} target="_blank" rel="noopener noreferrer">
                      {t.zasiegi.zrodlo}
                    </a>
                  </small>
                  <small>{w ? t.zasiegi.wZasiegu(liczba(w.razem), liczba(w.calodobowe)) : t.zasiegi.liczenie}</small>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <p className="opis">{t.zasiegi.wniosek}</p>
      {wlaczone.size > 0 && (
        <div className="przyciski">
          <button className="przycisk-drugi" onClick={wylacz}>
            {t.zasiegi.wylacz}
          </button>
        </div>
      )}
      <p className="stopka">{t.zasiegi.granice}</p>
      {children}
    </>
  );
}
