// „Motyw i efekty” w panelu „i”: kolor przycisków i linków oraz efekt na ekranie (śnieg, fajerwerki i inne).
// Wybór zostaje w przeglądarce i działa od startu aplikacji, także na stronie głównej.
// Kolory Dostępności (zielony, pomarańczowy, szary) zostają bez zmian, bo niosą znaczenie.
// Efekt leży nad całym ekranem, ale nie łapie kliknięć. Przy „ogranicz ruch” efektów nie ma.
import { useState } from 'react';
import type { Dodatek } from '../App.tsx';
import { t } from '../teksty.ts';

// ---------- Teksty ----------

type Teksty = {
  przycisk: string;
  kolory: string;
  efekty: string;
  bezRuchu: string;
  motyw: Record<NazwaMotywu, string>;
  efekt: Record<NazwaEfektu, string>;
};

const TEKSTY: Record<string, Teksty> = {
  pl: {
    przycisk: 'Motyw i efekty',
    kolory: 'Kolory',
    efekty: 'Efekty na ekranie',
    bezRuchu: 'Efekty są wyłączone, bo urządzenie ma ustawione „ogranicz ruch”.',
    motyw: { domyslny: 'Domyślny', zimowy: 'Zimowy', lesny: 'Leśny', zachod: 'Zachód słońca', nocny: 'Fioletowy', swiateczny: 'Świąteczny' },
    efekt: { brak: 'Brak', snieg: 'Śnieg', fajerwerki: 'Fajerwerki', gwiazdy: 'Spadające gwiazdy', konfetti: 'Konfetti', liscie: 'Liście', banki: 'Bańki' },
  },
  en: {
    przycisk: 'Theme and effects',
    kolory: 'Colours',
    efekty: 'Screen effects',
    bezRuchu: 'Effects are off because the device is set to reduce motion.',
    motyw: { domyslny: 'Default', zimowy: 'Winter', lesny: 'Forest', zachod: 'Sunset', nocny: 'Violet', swiateczny: 'Festive' },
    efekt: { brak: 'None', snieg: 'Snow', fajerwerki: 'Fireworks', gwiazdy: 'Shooting stars', konfetti: 'Confetti', liscie: 'Leaves', banki: 'Bubbles' },
  },
  de: {
    przycisk: 'Design und Effekte',
    kolory: 'Farben',
    efekty: 'Bildschirmeffekte',
    bezRuchu: 'Effekte sind aus, weil auf dem Gerät „Bewegung reduzieren“ eingestellt ist.',
    motyw: { domyslny: 'Standard', zimowy: 'Winter', lesny: 'Wald', zachod: 'Sonnenuntergang', nocny: 'Violett', swiateczny: 'Festlich' },
    efekt: { brak: 'Keine', snieg: 'Schnee', fajerwerki: 'Feuerwerk', gwiazdy: 'Sternschnuppen', konfetti: 'Konfetti', liscie: 'Blätter', banki: 'Seifenblasen' },
  },
};
// Dla języka bez tłumaczenia teksty polskie.
const tekst = TEKSTY[t.kod] ?? TEKSTY.pl;

// ---------- Motywy kolorów ----------

// akcent: tło przycisków z białym napisem i kolor linków na jasnym tle (kontrast z bielą co najmniej 4.5:1).
// cta: „Przejdź do mapy” i wybrany język. jasny: linki i napisy w ciemnym motywie. tlo: tło strony głównej.
export type Motyw = { akcent: string; cta: string; jasny: string; tlo: string; tloAkcentu: string };

export const MOTYWY = {
  domyslny: null,
  zimowy: { akcent: '#0369a1', cta: '#0e7490', jasny: '#7dd3fc', tlo: '#f0f9ff', tloAkcentu: '#e0f2fe' },
  lesny: { akcent: '#15803d', cta: '#166534', jasny: '#86efac', tlo: '#f0fdf4', tloAkcentu: '#dcfce7' },
  zachod: { akcent: '#c2410c', cta: '#be123c', jasny: '#fdba74', tlo: '#fff7ed', tloAkcentu: '#ffedd5' },
  nocny: { akcent: '#6d28d9', cta: '#7c3aed', jasny: '#c4b5fd', tlo: '#f5f3ff', tloAkcentu: '#ede9fe' },
  swiateczny: { akcent: '#b91c1c', cta: '#15803d', jasny: '#fca5a5', tlo: '#fef2f2', tloAkcentu: '#fee2e2' },
} satisfies Record<string, Motyw | null>;
type NazwaMotywu = keyof typeof MOTYWY;

// Nadpisuje kolory z styl.css i ciemny.css. Prefiks html[data-motyw] wygrywa z ich selektorami.
export function cssMotywu(m: Motyw): string {
  const h = 'html[data-motyw]';
  return `
${h} .prowadz, ${h} .filtr-obszaru, ${h} .przycisk-drugi[aria-pressed='true'] { background: ${m.akcent}; border-color: ${m.akcent}; }
${h} .przycisk-drugi, ${h} .zasieg a, ${h} .sciezka button, ${h} .prowadzenie-podpowiedz, ${h} .sg-linki a, ${h} .link-strona-glowna { color: ${m.akcent}; }
${h} .przycisk-drugi[aria-pressed='true'] { color: #fff; }
${h} .szukaj:focus { border-color: ${m.akcent}; }
${h} .obszar[aria-current] { box-shadow: inset 3px 0 ${m.akcent}; background: ${m.tloAkcentu}; }
${h} .sg-do-mapy, ${h} .wybor-jezyka button[aria-pressed='true'] { background: ${m.cta}; border-color: ${m.cta}; }
${h} .strona-glowna { background: ${m.tlo}; }
@media (prefers-color-scheme: dark) {
  ${h} .przycisk-drugi, ${h} .zasieg a, ${h} .sciezka button, ${h} .prowadzenie-podpowiedz, ${h} .sg-linki a, ${h} .link-strona-glowna { color: ${m.jasny}; }
  ${h} .przycisk-drugi[aria-pressed='true'] { color: #fff; }
  ${h} .szukaj:focus { border-color: ${m.jasny}; }
  ${h} .obszar[aria-current] { box-shadow: inset 3px 0 ${m.jasny}; background: transparent; }
  ${h} .strona-glowna { background: #0f172a; }
}`;
}

// ---------- Zapis wyboru ----------

const EFEKTY = ['brak', 'snieg', 'fajerwerki', 'gwiazdy', 'konfetti', 'liscie', 'banki'] as const;
type NazwaEfektu = (typeof EFEKTY)[number];

function odczytaj<T extends string>(klucz: string, dozwolone: readonly T[], domyslna: T): T {
  try {
    const v = localStorage.getItem(klucz);
    return dozwolone.find((x) => x === v) ?? domyslna;
  } catch {
    return domyslna;
  }
}
function zapisz(klucz: string, wartosc: string) {
  try {
    localStorage.setItem(klucz, wartosc);
  } catch {
    // tryb prywatny: wybór działa do zamknięcia karty
  }
}

const NAZWY_MOTYWOW = Object.keys(MOTYWY) as NazwaMotywu[];
const bezRuchu = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Zastosowanie motywu ----------

function ustawMotyw(nazwa: NazwaMotywu) {
  let styl = document.getElementById('motyw-kolorow');
  const m = MOTYWY[nazwa];
  if (!m) {
    styl?.remove();
    delete document.documentElement.dataset.motyw;
    return;
  }
  if (!styl) {
    styl = document.createElement('style');
    styl.id = 'motyw-kolorow';
    document.head.appendChild(styl);
  }
  styl.textContent = cssMotywu(m);
  document.documentElement.dataset.motyw = nazwa;
}

// ---------- Efekty na ekranie ----------

type Czastka = {
  x: number; y: number; vx: number; vy: number;
  r: number; kat: number; obrot: number; faza: number;
  kolor: string; zycie: number; rodzaj?: 'rakieta' | 'iskra';
};

type Silnik = {
  start: (w: number, h: number) => Czastka[];
  krok: (c: Czastka[], w: number, h: number, dt: number) => Czastka[];
  rysuj: (ctx: CanvasRenderingContext2D, c: Czastka, w: number, h: number) => void;
};

const los = (a: number, b: number) => a + Math.random() * (b - a);
const wybierz = <T,>(z: readonly T[]) => z[Math.floor(Math.random() * z.length)];
const KONFETTI = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'];
const LISCIE = ['#b45309', '#d97706', '#c2410c', '#a16207', '#dc2626'];
const OGNIE = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#c084fc', '#f472b6', '#fde68a'];

// Ile cząstek na ekranie: mniej na małym telefonie, żeby nie zjadać baterii.
const ile = (w: number, h: number, gestosc: number) => Math.min(Math.round((w * h) / gestosc), 160);

// Cząstki, które spadają (albo wznoszą się) i po wyjściu poza ekran wracają z drugiej strony.
function spadajace(
  gestosc: number,
  nowa: (w: number, h: number, gdziekolwiek: boolean) => Czastka,
  ruch: (c: Czastka, dt: number) => void,
  rysuj: Silnik['rysuj'],
  wGore = false,
): Silnik {
  return {
    start: (w, h) => Array.from({ length: ile(w, h, gestosc) }, () => nowa(w, h, true)),
    krok: (cz, w, h, dt) =>
      cz.map((c) => {
        ruch(c, dt);
        const poza = wGore ? c.y < -30 : c.y > h + 30;
        return poza || c.x < -60 || c.x > w + 60 ? nowa(w, h, false) : c;
      }),
    rysuj,
  };
}

const GRAWITACJA_RAKIETY = 300; // px/s²
const rakieta = (w: number, h: number): Czastka => ({
  x: los(w * 0.15, w * 0.85), y: h + 10, vx: los(-30, 30), vy: -Math.sqrt(2 * GRAWITACJA_RAKIETY * los(h * 0.45, h * 0.75)), // szczyt na 1/4–1/2 wysokości ekranu
  r: 2, kat: 0, obrot: 0, faza: 0, kolor: wybierz(OGNIE), zycie: 3, rodzaj: 'rakieta',
});

const SILNIKI: Record<Exclude<NazwaEfektu, 'brak'>, Silnik> = {
  snieg: spadajace(
    9000,
    (w, h, g) => ({ x: los(0, w), y: g ? los(0, h) : -10, vx: 0, vy: los(20, 60), r: los(1.2, 3.6), kat: 0, obrot: 0, faza: los(0, 6.28), kolor: '#fff', zycie: 0 }),
    (c, dt) => {
      c.faza += dt * 1.2;
      c.x += Math.sin(c.faza) * 18 * dt;
      c.y += c.vy * dt * (c.r / 2.4);
    },
    (ctx, c) => {
      // Cień odróżnia płatki od białych paneli.
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = c.kolor;
      ctx.shadowColor = 'rgba(30,64,175,0.55)';
      ctx.shadowBlur = 3;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    },
  ),

  konfetti: spadajace(
    14000,
    (w, h, g) => ({ x: los(0, w), y: g ? los(-h, h) : -20, vx: los(-20, 20), vy: los(60, 120), r: los(4, 8), kat: los(0, 6.28), obrot: los(-6, 6), faza: los(0, 6.28), kolor: wybierz(KONFETTI), zycie: 0 }),
    (c, dt) => {
      c.faza += dt * 3;
      c.kat += c.obrot * dt;
      c.x += (c.vx + Math.sin(c.faza) * 30) * dt;
      c.y += c.vy * dt;
    },
    (ctx, c) => {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = c.kolor;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.kat);
      // Spłaszczenie w rytm fazy udaje obracanie się papierka w powietrzu.
      ctx.fillRect(-c.r / 2, (-c.r / 4) * Math.abs(Math.cos(c.faza)), c.r, (c.r / 2) * Math.abs(Math.cos(c.faza)) + 0.5);
    },
  ),

  liscie: spadajace(
    26000,
    (w, h, g) => ({ x: los(0, w), y: g ? los(-h, h) : -20, vx: los(10, 35), vy: los(35, 70), r: los(6, 11), kat: los(0, 6.28), obrot: los(-2, 2), faza: los(0, 6.28), kolor: wybierz(LISCIE), zycie: 0 }),
    (c, dt) => {
      c.faza += dt * 1.6;
      c.kat += c.obrot * dt;
      c.x += (c.vx + Math.sin(c.faza) * 40) * dt;
      c.y += c.vy * dt;
    },
    (ctx, c) => {
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = c.kolor;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.kat);
      ctx.beginPath();
      ctx.ellipse(0, 0, c.r, c.r / 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-c.r, 0);
      ctx.lineTo(c.r, 0);
      ctx.stroke();
    },
  ),

  banki: spadajace(
    30000,
    (w, h, g) => ({ x: los(0, w), y: g ? los(0, h) : h + 20, vx: 0, vy: los(25, 55), r: los(5, 16), kat: 0, obrot: 0, faza: los(0, 6.28), kolor: '', zycie: 0 }),
    (c, dt) => {
      c.faza += dt * 1.4;
      c.x += Math.sin(c.faza) * 14 * dt;
      c.y -= c.vy * dt;
    },
    (ctx, c) => {
      const g = ctx.createRadialGradient(c.x - c.r / 3, c.y - c.r / 3, c.r / 6, c.x, c.y, c.r);
      g.addColorStop(0, 'rgba(255,255,255,0.75)');
      g.addColorStop(0.6, `hsla(${(c.faza * 40) % 360},80%,75%,0.18)`);
      g.addColorStop(1, 'rgba(148,163,184,0.45)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    },
    true,
  ),

  // Rzadkie smugi przez ekran z góry po skosie.
  gwiazdy: {
    start: () => [],
    krok: (cz, w, h, dt) => {
      const zywe = cz.filter((c) => (c.zycie -= dt) > 0 && c.y < h + 50);
      if (zywe.length < 3 && Math.random() < dt * 0.9) {
        const v = los(500, 800);
        zywe.push({ x: los(w * 0.1, w * 1.1), y: los(-40, h * 0.3), vx: -v * 0.8, vy: v * 0.55, r: los(1.2, 2.2), kat: 0, obrot: 0, faza: 0, kolor: '#fff', zycie: los(0.7, 1.3) });
      }
      for (const c of zywe) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
      }
      return zywe;
    },
    rysuj: (ctx, c) => {
      const ogon = 0.12;
      const g = ctx.createLinearGradient(c.x, c.y, c.x - c.vx * ogon, c.y - c.vy * ogon);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = Math.min(1, c.zycie * 2);
      ctx.strokeStyle = g;
      ctx.lineWidth = c.r;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#bfdbfe';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x - c.vx * ogon, c.y - c.vy * ogon);
      ctx.stroke();
    },
  },

  // Rakiety lecą z dołu ekranu i na szczycie rozpadają się na iskry, które opadają i gasną.
  fajerwerki: {
    start: (w, h) => [rakieta(w, h)],
    krok: (cz, w, h, dt) => {
      const nowe: Czastka[] = [];
      for (const c of cz) {
        c.zycie -= dt;
        if (c.rodzaj === 'rakieta') {
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.vy += GRAWITACJA_RAKIETY * dt;
          if (c.vy > -60 || c.zycie <= 0) {
            const n = Math.round(los(28, 44));
            for (let i = 0; i < n; i++) {
              const kat = (i / n) * Math.PI * 2 + los(-0.1, 0.1);
              const v = los(70, 170);
              nowe.push({ x: c.x, y: c.y, vx: Math.cos(kat) * v, vy: Math.sin(kat) * v, r: los(1.4, 2.4), kat: 0, obrot: 0, faza: 0, kolor: c.kolor, zycie: los(1.1, 1.8), rodzaj: 'iskra' });
            }
            continue;
          }
        } else {
          c.vx *= 1 - 1.2 * dt;
          c.vy = c.vy * (1 - 1.2 * dt) + 60 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          if (c.zycie <= 0) continue;
        }
        nowe.push(c);
      }
      const rakiet = nowe.filter((c) => c.rodzaj === 'rakieta').length;
      if (rakiet < 3 && Math.random() < dt * 1.8) nowe.push(rakieta(w, h));
      return nowe;
    },
    rysuj: (ctx, c) => {
      ctx.fillStyle = c.kolor;
      ctx.shadowColor = c.kolor;
      ctx.shadowBlur = 6;
      if (c.rodzaj === 'rakieta') {
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = 'rgba(253,230,138,0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x - c.vx * 0.05, c.y - c.vy * 0.05);
        ctx.stroke();
      } else {
        ctx.globalAlpha = Math.max(0, Math.min(1, c.zycie));
      }
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    },
  },
};

let zatrzymajEfekt: (() => void) | null = null;

function ustawEfekt(nazwa: NazwaEfektu) {
  zatrzymajEfekt?.();
  zatrzymajEfekt = null;
  if (nazwa === 'brak' || bezRuchu()) return;
  const silnik = SILNIKI[nazwa];

  const plotno = document.createElement('canvas');
  plotno.setAttribute('aria-hidden', 'true');
  // Nad całą aplikacją, ale pod latarką (z-index 1000). Kliknięcia przechodzą przez efekt.
  Object.assign(plotno.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '999' });
  document.body.appendChild(plotno);
  const ctx = plotno.getContext('2d');
  if (!ctx) return plotno.remove();

  let w = 0;
  let h = 0;
  const rozmiar = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    plotno.width = Math.round(w * dpr);
    plotno.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  rozmiar();
  let czastki = silnik.start(w, h);
  let klatka = 0;
  let poprzednia = performance.now();

  const krok = (teraz: number) => {
    // Po powrocie do karty bez skoku: najwyżej 50 ms ruchu na klatkę.
    const dt = Math.min((teraz - poprzednia) / 1000, 0.05);
    poprzednia = teraz;
    czastki = silnik.krok(czastki, w, h, dt);
    ctx.clearRect(0, 0, w, h);
    for (const c of czastki) {
      ctx.save();
      silnik.rysuj(ctx, c, w, h);
      ctx.restore();
    }
    klatka = requestAnimationFrame(krok);
  };
  klatka = requestAnimationFrame(krok);

  // W ukrytej karcie przeglądarka i tak wstrzymuje klatki; po powrocie liczymy czas od nowa.
  const widocznosc = () => (poprzednia = performance.now());
  addEventListener('resize', rozmiar);
  document.addEventListener('visibilitychange', widocznosc);

  zatrzymajEfekt = () => {
    cancelAnimationFrame(klatka);
    removeEventListener('resize', rozmiar);
    document.removeEventListener('visibilitychange', widocznosc);
    plotno.remove();
  };
}

// ---------- Start: zapisany wybór działa od razu, jeszcze przed otwarciem panelu „i” ----------

const KLUCZ_MOTYWU = 'motyw';
const KLUCZ_EFEKTU = 'efekt';
let motyw = odczytaj(KLUCZ_MOTYWU, NAZWY_MOTYWOW, 'domyslny');
let efekt = odczytaj(KLUCZ_EFEKTU, EFEKTY, 'brak');
if (typeof document !== 'undefined') {
  ustawMotyw(motyw);
  ustawEfekt(efekt);
}

// ---------- Panel „i” ----------

function MotywyIEfekty() {
  const [otwarte, setOtwarte] = useState(false);
  const [wybranyMotyw, setWybranyMotyw] = useState(motyw);
  const [wybranyEfekt, setWybranyEfekt] = useState(efekt);

  const zmienMotyw = (m: NazwaMotywu) => {
    motyw = m;
    zapisz(KLUCZ_MOTYWU, m);
    ustawMotyw(m);
    setWybranyMotyw(m);
  };
  const zmienEfekt = (e: NazwaEfektu) => {
    efekt = e;
    zapisz(KLUCZ_EFEKTU, e);
    ustawEfekt(e);
    setWybranyEfekt(e);
  };

  const grupa = { display: 'flex', flexWrap: 'wrap', gap: 8, margin: '4px 0 12px' } as const;
  const naglowek = { margin: '4px 0', fontWeight: 700 } as const;

  return (
    <>
      <button className="przycisk-drugi" aria-expanded={otwarte} onClick={() => setOtwarte(!otwarte)}>
        {tekst.przycisk}
      </button>
      {otwarte && (
        <div style={{ flexBasis: '100%' }}>
          <p className="opis" style={naglowek}>
            {tekst.kolory}
          </p>
          <div style={grupa} role="group" aria-label={tekst.kolory}>
            {NAZWY_MOTYWOW.map((m) => (
              <button key={m} className="przycisk-drugi" aria-pressed={m === wybranyMotyw} onClick={() => zmienMotyw(m)}>
                <span
                  aria-hidden="true"
                  style={{
                    display: 'inline-block', width: 12, height: 12, borderRadius: 99, marginRight: 6, verticalAlign: '-1px',
                    background: MOTYWY[m]?.akcent ?? '#1d4ed8', boxShadow: '0 0 0 2px #fff',
                  }}
                />
                {tekst.motyw[m]}
              </button>
            ))}
          </div>
          <p className="opis" style={naglowek}>
            {tekst.efekty}
          </p>
          {bezRuchu() ? (
            <p className="stopka">{tekst.bezRuchu}</p>
          ) : (
            <div style={grupa} role="group" aria-label={tekst.efekty}>
              {EFEKTY.map((e) => (
                <button key={e} className="przycisk-drugi" aria-pressed={e === wybranyEfekt} onClick={() => zmienEfekt(e)}>
                  {tekst.efekt[e]}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

export const dodatek: Dodatek = { panelInfo: MotywyIEfekty };
