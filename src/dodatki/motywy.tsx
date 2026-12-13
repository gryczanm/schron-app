// „Motyw” w panelu „i”: jeden wybór zmienia od razu kolory, animacje i efekt na ekranie (śnieg, fajerwerki, rakiety…).
// Wybór zostaje w przeglądarce i działa od startu aplikacji, także na stronie głównej.
// Kolory Dostępności (zielony, pomarańczowy, szary) zostają bez zmian, bo niosą znaczenie.
// Efekty leżą nad całym ekranem, ale nie łapią kliknięć. Przy „ogranicz ruch” zostają same kolory, bez ruchu.
import { useState } from 'react';
import type { Dodatek } from '../App.tsx';
import { t } from '../teksty.ts';

// ---------- Motywy ----------

// akcent i akcent2: dwa końce gradientu na przyciskach z białym napisem (kontrast z bielą co najmniej 4.5:1).
// jasny: linki i napisy w ciemnym trybie. tlo1/tlo2: falujące tło strony głównej. blask: poświata ramki i paneli.
export type Motyw = { akcent: string; akcent2: string; jasny: string; tlo1: string; tlo2: string; blask: string; efekty: NazwaEfektu[] };

export const MOTYWY = {
  brak: null,
  zima: { akcent: '#0369a1', akcent2: '#4338ca', jasny: '#7dd3fc', tlo1: '#e0f2fe', tlo2: '#eef2ff', blask: '#38bdf8', efekty: ['zadymka', 'mroz'] },
  sylwester: { akcent: '#7e22ce', akcent2: '#b91c1c', jasny: '#fcd34d', tlo1: '#fef3c7', tlo2: '#f3e8ff', blask: '#f59e0b', efekty: ['noc', 'fajerwerki'] },
  kosmos: { akcent: '#4c1d95', akcent2: '#1e3a8a', jasny: '#c4b5fd', tlo1: '#ede9fe', tlo2: '#dbeafe', blask: '#a78bfa', efekty: ['noc', 'gwiazdy', 'rakiety'] },
  jesien: { akcent: '#c2410c', akcent2: '#9a3412', jasny: '#fdba74', tlo1: '#ffedd5', tlo2: '#fef9c3', blask: '#f97316', efekty: ['liscie'] },
  impreza: { akcent: '#be185d', akcent2: '#6d28d9', jasny: '#f9a8d4', tlo1: '#fce7f3', tlo2: '#e0f2fe', blask: '#ec4899', efekty: ['konfetti'] },
  ocean: { akcent: '#115e59', akcent2: '#1d4ed8', jasny: '#5eead4', tlo1: '#ccfbf1', tlo2: '#dbeafe', blask: '#14b8a6', efekty: ['banki', 'fale'] },
} satisfies Record<string, Motyw | null>;
type NazwaMotywu = keyof typeof MOTYWY;
const NAZWY_MOTYWOW = Object.keys(MOTYWY) as NazwaMotywu[];

// ---------- Teksty ----------

type Teksty = { przycisk: string; bezRuchu: string; motyw: Record<NazwaMotywu, string> };

const TEKSTY: Record<string, Teksty> = {
  pl: {
    przycisk: 'Motyw',
    bezRuchu: 'Urządzenie ma ustawione „ogranicz ruch”, więc motyw zmienia tylko kolory, bez animacji.',
    motyw: { brak: 'Zwykły', zima: '❄️ Zima', sylwester: '🎆 Sylwester', kosmos: '🚀 Kosmos', jesien: '🍂 Jesień', impreza: '🎉 Impreza', ocean: '🫧 Ocean' },
  },
  en: {
    przycisk: 'Theme',
    bezRuchu: 'The device is set to reduce motion, so the theme only changes colours, without animation.',
    motyw: { brak: 'Plain', zima: '❄️ Winter', sylwester: '🎆 New Year’s Eve', kosmos: '🚀 Space', jesien: '🍂 Autumn', impreza: '🎉 Party', ocean: '🫧 Ocean' },
  },
  de: {
    przycisk: 'Design',
    bezRuchu: 'Auf dem Gerät ist „Bewegung reduzieren“ eingestellt, daher ändert das Design nur die Farben, ohne Animation.',
    motyw: { brak: 'Schlicht', zima: '❄️ Winter', sylwester: '🎆 Silvester', kosmos: '🚀 Weltall', jesien: '🍂 Herbst', impreza: '🎉 Party', ocean: '🫧 Ozean' },
  },
};
// Dla języka bez tłumaczenia teksty polskie.
const tekst = TEKSTY[t.kod] ?? TEKSTY.pl;

// ---------- Kolory i animacje interfejsu ----------

// Nadpisuje kolory z styl.css i ciemny.css. Prefiks html[data-motyw] wygrywa z ich selektorami.
// Animacje są w osobnym bloku, który znika przy „ogranicz ruch”.
export function cssMotywu(m: Motyw): string {
  const h = 'html[data-motyw]';
  const gradient = `linear-gradient(110deg, ${m.akcent}, ${m.akcent2}, ${m.akcent})`;
  const pelne = `${h} .prowadz, ${h} .filtr-obszaru, ${h} .sg-do-mapy, ${h} .przycisk-drugi[aria-pressed='true'], ${h} .wybor-jezyka button[aria-pressed='true']`;
  const linki = `${h} .przycisk-drugi, ${h} .zasieg a, ${h} .sciezka button, ${h} .prowadzenie-podpowiedz, ${h} .sg-linki a, ${h} .link-strona-glowna`;
  return `
${pelne} {
  background: ${gradient}; background-size: 200% 100%; border-color: transparent; color: #fff;
  box-shadow: 0 0 0 2px ${m.blask}55, 0 4px 18px ${m.blask}88;
}
${linki} { color: ${m.akcent}; }
${h} .przycisk-drugi { border-color: ${m.blask}; box-shadow: 0 0 10px ${m.blask}55; }
${h} .przycisk-drugi[aria-pressed='true'] { color: #fff; }
${h} .szukaj:focus { border-color: ${m.akcent}; }
${h} .obszar[aria-current] { box-shadow: inset 3px 0 ${m.akcent}; background: ${m.tlo1}; }
${h} .panel { box-shadow: 0 0 0 2px ${m.blask}, 0 0 34px ${m.blask}aa; }
${h} .przycisk-info { box-shadow: 0 0 0 3px ${m.blask}, 0 0 16px ${m.blask}; }
${h} .strona-glowna { background: linear-gradient(160deg, ${m.tlo1}, ${m.tlo2}, ${m.tlo1}); background-size: 100% 300%; }
${h} .sg-karta { box-shadow: 0 0 0 2px ${m.blask}66, 0 8px 28px ${m.blask}44; }
${h} .sg-tytul { text-shadow: 0 0 18px ${m.blask}aa; }
#motyw-ramka { position: fixed; inset: 0; pointer-events: none; z-index: 998; box-shadow: inset 0 0 50px 8px ${m.blask}99; }
@media (prefers-color-scheme: dark) {
  ${linki} { color: ${m.jasny}; }
  ${h} .przycisk-drugi[aria-pressed='true'] { color: #fff; }
  ${h} .szukaj:focus { border-color: ${m.jasny}; }
  ${h} .obszar[aria-current] { box-shadow: inset 3px 0 ${m.jasny}; background: transparent; }
  ${h} .strona-glowna { background: #0f172a; }
}
@media (prefers-reduced-motion: no-preference) {
  ${pelne} { animation: motyw-gradient 3s linear infinite; }
  ${h} .panel, ${h} .przycisk-info, ${h} .sg-karta { animation: motyw-puls 2.4s ease-in-out infinite; }
  ${h} .strona-glowna { animation: motyw-tlo 12s ease-in-out infinite; }
  ${h} .sg-tytul { animation: motyw-tytul 3s ease-in-out infinite; }
  #motyw-ramka { animation: motyw-ramka 2.4s ease-in-out infinite; }
}
@keyframes motyw-gradient { to { background-position: -200% 0; } }
@keyframes motyw-puls { 50% { box-shadow: 0 0 0 3px ${m.blask}, 0 0 48px ${m.blask}; } }
@keyframes motyw-tlo { 50% { background-position: 0 100%; } }
@keyframes motyw-tytul { 50% { text-shadow: 0 0 30px ${m.blask}; transform: scale(1.03); } }
@keyframes motyw-ramka { 50% { box-shadow: inset 0 0 90px 18px ${m.blask}cc; } }`;
}

// ---------- Zapis wyboru ----------

const KLUCZ = 'motyw';
function odczytaj(): NazwaMotywu {
  try {
    const v = localStorage.getItem(KLUCZ);
    return NAZWY_MOTYWOW.find((x) => x === v) ?? 'brak';
  } catch {
    return 'brak';
  }
}
function zapisz(m: NazwaMotywu) {
  try {
    localStorage.setItem(KLUCZ, m);
  } catch {
    // tryb prywatny: motyw działa do zamknięcia karty
  }
}
const bezRuchu = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Efekty na ekranie ----------

type Czastka = {
  x: number; y: number; vx: number; vy: number;
  r: number; kat: number; obrot: number; faza: number;
  kolor: string; zycie: number; rodzaj?: string;
};

type Silnik = {
  start: (w: number, h: number) => Czastka[];
  krok: (c: Czastka[], w: number, h: number, dt: number, czas: number) => Czastka[];
  rysuj: (ctx: CanvasRenderingContext2D, c: Czastka, w: number, h: number) => void;
  tlo?: (ctx: CanvasRenderingContext2D, w: number, h: number, czas: number) => void; // rysowane pod cząstkami
};

const los = (a: number, b: number) => a + Math.random() * (b - a);
const wybierz = <T,>(z: readonly T[]) => z[Math.floor(Math.random() * z.length)];
const KONFETTI = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#facc15', '#14b8a6'];
const LISCIE = ['#b45309', '#d97706', '#c2410c', '#a16207', '#dc2626', '#ca8a04'];
const OGNIE = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#c084fc', '#f472b6', '#fde68a', '#ffffff'];
const ile = (w: number, h: number, gestosc: number, max = 220) => Math.min(Math.round((w * h) / gestosc), max);
const czastka = (p: Partial<Czastka>): Czastka => ({ x: 0, y: 0, vx: 0, vy: 0, r: 2, kat: 0, obrot: 0, faza: 0, kolor: '#fff', zycie: 1, ...p });

// Cząstki, które spadają (albo wznoszą się) i po wyjściu poza ekran wracają z drugiej strony.
function strumien(
  gestosc: number,
  nowa: (w: number, h: number, gdziekolwiek: boolean) => Czastka,
  ruch: (c: Czastka, dt: number, czas: number) => void,
  rysuj: Silnik['rysuj'],
): Silnik {
  return {
    start: (w, h) => Array.from({ length: ile(w, h, gestosc) }, () => nowa(w, h, true)),
    krok: (cz, w, h, dt, czas) =>
      cz.map((c) => {
        ruch(c, dt, czas);
        return c.y > h + 40 || c.x < -80 || c.x > w + 80 ? nowa(w, h, false) : c;
      }),
    rysuj,
  };
}

// Wiatr, który co kilka sekund zrywa się mocniej: płatki i liście lecą wtedy na ukos.
const wiatr = (czas: number) => Math.sin(czas * 0.35) * 60 + Math.sin(czas * 1.3) * 25;

// Pole tła rysowane pod cząstkami, bez własnych cząstek.
const samoTlo = (tlo: NonNullable<Silnik['tlo']>): Silnik => ({ start: () => [], krok: (c) => c, rysuj: () => {}, tlo });

function wybuch(x: number, y: number, kolor: string, n: number, moc: number): Czastka[] {
  const drugi = wybierz(OGNIE);
  return Array.from({ length: n }, (_, i) => {
    const kat = (i / n) * Math.PI * 2 + los(-0.08, 0.08);
    const v = los(moc * 0.5, moc);
    return czastka({ x, y, vx: Math.cos(kat) * v, vy: Math.sin(kat) * v, r: los(2.2, 3.8), kolor: i % 3 ? kolor : drugi, zycie: los(1.3, 2.2), rodzaj: 'iskra' });
  });
}

const GRAWITACJA_RAKIETY = 300; // px/s²
const rakietaOgnia = (w: number, h: number): Czastka =>
  czastka({ x: los(w * 0.1, w * 0.9), y: h + 10, vx: los(-40, 40), vy: -Math.sqrt(2 * GRAWITACJA_RAKIETY * los(h * 0.4, h * 0.8)), r: 3.5, kolor: wybierz(OGNIE), zycie: 4, rodzaj: 'rakieta' });

// Rakieta kosmiczna wlatuje z boku ekranu i leci w górę po łuku. Na starcie efektu może być już w środku ekranu.
function rakietaKosmiczna(w: number, h: number, gdziekolwiek: boolean): Czastka {
  const zLewej = Math.random() < 0.5;
  const kat = zLewej ? -los(0.5, 1.1) : Math.PI + los(0.5, 1.1);
  const v = los(150, 250);
  return czastka({
    x: gdziekolwiek ? los(w * 0.2, w * 0.8) : zLewej ? -40 : w + 40,
    y: gdziekolwiek ? los(h * 0.4, h * 0.9) : los(h * 0.55, h + 20),
    vx: Math.cos(kat) * v, vy: Math.sin(kat) * v, r: los(36, 56), kat, obrot: (zLewej ? 1 : -1) * los(0.05, 0.25), rodzaj: 'rakieta',
  });
}
const papierek = (w: number, gdziekolwiek: boolean, h: number): Czastka =>
  czastka({ x: los(0, w), y: gdziekolwiek ? los(-h, h) : -20, vx: los(-30, 30), vy: los(80, 150), r: los(6, 12), kat: los(0, 6.28), obrot: los(-8, 8), faza: los(0, 6.28), kolor: wybierz(KONFETTI) });
const banka = (w: number, h: number, gdziekolwiek: boolean): Czastka =>
  czastka({ x: los(0, w), y: gdziekolwiek ? los(0, h) : h + 30, vy: los(30, 75), r: los(8, 26), faza: los(0, 6.28) });

const SILNIKI = {
  // Gęsta zadymka: duże i małe płatki, wiatr na zmianę w obie strony.
  zadymka: strumien(
    4200,
    (w, h, g) => czastka({ x: los(-40, w + 40), y: g ? los(0, h) : -12, vy: los(40, 110), r: los(1.5, 5.5), faza: los(0, 6.28) }),
    (c, dt, czas) => {
      c.faza += dt * 1.5;
      c.x += (Math.sin(c.faza) * 25 + wiatr(czas) * (c.r / 4)) * dt;
      c.y += c.vy * dt * (0.5 + c.r / 5);
    },
    (ctx, c) => {
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(30,64,175,0.55)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    },
  ),

  // Szron w rogach ekranu i zaspa śniegu, która faluje przy dolnej krawędzi.
  mroz: samoTlo((ctx, w, h, czas) => {
    for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, Math.min(w, h) * 0.45);
      g.addColorStop(0, 'rgba(224,242,254,0.75)');
      g.addColorStop(1, 'rgba(224,242,254,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.strokeStyle = 'rgba(56,189,248,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) ctx.lineTo(x, h - 12 - Math.sin(x / 45 + czas * 0.8) * 5 - Math.sin(x / 17) * 3);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }),

  // Przyciemnienie nocnego nieba, na którym lepiej widać ogień i gwiazdy.
  noc: samoTlo((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(15,10,50,0.42)');
    g.addColorStop(1, 'rgba(15,10,50,0.12)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }),

  // Dużo rakiet naraz, wielkie wybuchy i błysk całego nieba przy każdym.
  fajerwerki: {
    start: (w, h) => [rakietaOgnia(w, h), rakietaOgnia(w, h), czastka({ rodzaj: 'blysk', zycie: 0 })],
    krok: (cz, w, h, dt) => {
      const nowe: Czastka[] = [];
      const blysk = cz.find((c) => c.rodzaj === 'blysk');
      for (const c of cz) {
        c.zycie -= dt;
        if (c.rodzaj === 'blysk') nowe.push(c);
        else if (c.rodzaj === 'rakieta') {
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.vy += GRAWITACJA_RAKIETY * dt;
          nowe.push(czastka({ x: c.x, y: c.y, vx: los(-15, 15), vy: los(10, 40), r: los(1, 2), kolor: '#fde68a', zycie: 0.4, rodzaj: 'dym' }));
          if (c.vy > -40 || c.zycie <= 0) {
            nowe.push(...wybuch(c.x, c.y, c.kolor, Math.round(los(90, 130)), los(240, 360)));
            if (blysk) {
              blysk.zycie = 0.25;
              blysk.kolor = c.kolor;
            }
          } else nowe.push(c);
        } else {
          c.vx *= 1 - 1.1 * dt;
          c.vy = c.vy * (1 - 1.1 * dt) + 70 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          if (c.zycie > 0) nowe.push(c);
        }
      }
      if (nowe.filter((c) => c.rodzaj === 'rakieta').length < 5 && Math.random() < dt * 3) nowe.push(rakietaOgnia(w, h));
      return nowe;
    },
    rysuj: (ctx, c, w, h) => {
      if (c.rodzaj === 'blysk') {
        if (c.zycie <= 0) return;
        ctx.globalAlpha = c.zycie * 0.5;
        ctx.fillStyle = c.kolor;
        ctx.fillRect(0, 0, w, h);
        return;
      }
      ctx.fillStyle = c.kolor;
      ctx.globalAlpha = c.rodzaj === 'iskra' ? Math.max(0, Math.min(1, c.zycie)) : c.rodzaj === 'dym' ? Math.max(0, c.zycie * 2) : 1;
      if (c.rodzaj !== 'dym') {
        ctx.shadowColor = c.kolor;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    },
  },

  // Migające gwiazdy na stałych miejscach i co chwilę spadająca gwiazda przez cały ekran.
  gwiazdy: {
    start: (w, h) => Array.from({ length: ile(w, h, 3500, 140) }, () => czastka({ x: los(0, w), y: los(0, h), r: los(0.8, 2.6), faza: los(0, 6.28), rodzaj: 'stala' })),
    krok: (cz, w, h, dt) => {
      const zywe = cz.filter((c) => c.rodzaj === 'stala' || ((c.zycie -= dt) > 0 && c.y < h + 60));
      for (const c of zywe) {
        if (c.rodzaj === 'stala') c.faza += dt * 3;
        else {
          c.x += c.vx * dt;
          c.y += c.vy * dt;
        }
      }
      if (zywe.filter((c) => c.rodzaj === 'spada').length < 3 && Math.random() < dt * 1.5) {
        const v = los(600, 900);
        zywe.push(czastka({ x: los(w * 0.2, w * 1.2), y: los(-40, h * 0.4), vx: -v * 0.8, vy: v * 0.55, r: los(2, 3.2), zycie: los(0.8, 1.4), rodzaj: 'spada' }));
      }
      return zywe;
    },
    rysuj: (ctx, c) => {
      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#c4b5fd';
      ctx.shadowBlur = 8;
      if (c.rodzaj === 'stala') {
        const blask = Math.abs(Math.sin(c.faza));
        ctx.globalAlpha = 0.35 + 0.65 * blask;
        // Gwiazdka z czterema promieniami.
        const r = c.r * (1 + blask * 0.6);
        ctx.beginPath();
        ctx.moveTo(c.x, c.y - r * 2.2);
        ctx.lineTo(c.x + r * 0.5, c.y - r * 0.5);
        ctx.lineTo(c.x + r * 2.2, c.y);
        ctx.lineTo(c.x + r * 0.5, c.y + r * 0.5);
        ctx.lineTo(c.x, c.y + r * 2.2);
        ctx.lineTo(c.x - r * 0.5, c.y + r * 0.5);
        ctx.lineTo(c.x - r * 2.2, c.y);
        ctx.lineTo(c.x - r * 0.5, c.y - r * 0.5);
        ctx.closePath();
        ctx.fill();
        return;
      }
      const ogon = 0.15;
      const g = ctx.createLinearGradient(c.x, c.y, c.x - c.vx * ogon, c.y - c.vy * ogon);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(1, 'rgba(196,181,253,0)');
      ctx.globalAlpha = Math.min(1, c.zycie * 2);
      ctx.strokeStyle = g;
      ctx.lineWidth = c.r;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x - c.vx * ogon, c.y - c.vy * ogon);
      ctx.stroke();
    },
  },

  // Rakiety kosmiczne lecą po łuku przez ekran, z migoczącym płomieniem i smugą dymu.
  rakiety: {
    start: (w, h) => [rakietaKosmiczna(w, h, true), rakietaKosmiczna(w, h, true)],
    krok: (cz, w, h, dt) => {
      const nowe: Czastka[] = [];
      for (const c of cz) {
        if (c.rodzaj === 'dym') {
          c.zycie -= dt;
          c.r += dt * 10;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          if (c.zycie > 0) nowe.push(c);
          continue;
        }
        c.faza += dt * 20;
        c.kat += c.obrot * dt;
        const v = Math.hypot(c.vx, c.vy);
        c.vx = Math.cos(c.kat) * v;
        c.vy = Math.sin(c.kat) * v;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        const tyl = c.r * 0.9;
        nowe.push(czastka({ x: c.x - Math.cos(c.kat) * tyl, y: c.y - Math.sin(c.kat) * tyl, vx: los(-10, 10), vy: los(-10, 10), r: los(3, 6), kolor: wybierz(['#fde68a', '#fb923c', '#e5e7eb']), zycie: los(0.6, 1.1), rodzaj: 'dym' }));
        if (c.x > -120 && c.x < w + 120 && c.y > -120 && c.y < h + 120) nowe.push(c);
      }
      if (nowe.filter((c) => c.rodzaj === 'rakieta').length < 3 && Math.random() < dt * 0.8) nowe.push(rakietaKosmiczna(w, h, false));
      return nowe;
    },
    rysuj: (ctx, c) => {
      if (c.rodzaj === 'dym') {
        ctx.globalAlpha = Math.max(0, c.zycie) * 0.6;
        ctx.fillStyle = c.kolor;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      const s = c.r; // długość rakiety
      ctx.translate(c.x, c.y);
      ctx.rotate(c.kat);
      // Płomień migocze.
      const plomien = s * (0.7 + 0.3 * Math.sin(c.faza));
      const g = ctx.createLinearGradient(-s * 0.5, 0, -s * 0.5 - plomien, 0);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.5, '#f97316');
      g.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-s * 0.45, -s * 0.16);
      ctx.lineTo(-s * 0.5 - plomien, 0);
      ctx.lineTo(-s * 0.45, s * 0.16);
      ctx.fill();
      // Stateczniki.
      ctx.fillStyle = '#dc2626';
      for (const z of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-s * 0.2, z * s * 0.15);
        ctx.lineTo(-s * 0.5, z * s * 0.38);
        ctx.lineTo(-s * 0.45, z * s * 0.12);
        ctx.fill();
      }
      // Kadłub i nos.
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.5, s * 0.17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(s * 0.3, -s * 0.13);
      ctx.quadraticCurveTo(s * 0.62, 0, s * 0.3, s * 0.13);
      ctx.fill();
      // Okienko.
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(s * 0.05, 0, s * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    },
  },

  // Duże liście w porywach wiatru, wirujące wokół własnej osi.
  liscie: strumien(
    11000,
    (w, h, g) => czastka({ x: los(-60, w), y: g ? los(-h, h) : -30, vx: los(15, 50), vy: los(45, 95), r: los(9, 17), kat: los(0, 6.28), obrot: los(-3, 3), faza: los(0, 6.28), kolor: wybierz(LISCIE) }),
    (c, dt, czas) => {
      c.faza += dt * 1.8;
      c.kat += c.obrot * dt;
      c.x += (c.vx + Math.sin(c.faza) * 60 + wiatr(czas)) * dt;
      c.y += c.vy * dt;
    },
    (ctx, c) => {
      ctx.globalAlpha = 0.95;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.kat);
      ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(c.faza))); // liść obraca się w powietrzu
      ctx.fillStyle = c.kolor;
      ctx.beginPath();
      ctx.moveTo(-c.r, 0);
      ctx.quadraticCurveTo(-c.r * 0.2, -c.r * 0.75, c.r, 0);
      ctx.quadraticCurveTo(-c.r * 0.2, c.r * 0.75, -c.r, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(69,26,3,0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-c.r * 1.3, 0);
      ctx.lineTo(c.r * 0.9, 0);
      ctx.stroke();
    },
  ),

  // Konfetti z wystrzałami: co kilka sekund z dołu ekranu strzela fontanna kolorowych papierków.
  konfetti: {
    start: (w, h) => Array.from({ length: ile(w, h, 5000) }, () => papierek(w, true, h)),
    krok: (cz, w, h, dt) => {
      const nowe = cz.filter((c) => {
        c.faza += dt * 4;
        c.kat += c.obrot * dt;
        if (c.rodzaj === 'strzal') {
          c.vx *= 1 - 0.8 * dt;
          c.vy += 420 * dt;
          if (c.vy > 90) c.rodzaj = undefined;
        }
        c.x += (c.vx + Math.sin(c.faza) * 35) * dt;
        c.y += (c.rodzaj === 'strzal' ? c.vy : Math.max(c.vy, 70)) * dt;
        return c.y < h + 30 && c.x > -60 && c.x < w + 60;
      });
      const zwykle = nowe.filter((c) => c.rodzaj !== 'strzal').length;
      for (let i = zwykle; i < ile(w, h, 5000); i++) nowe.push(papierek(w, false, h));
      if (Math.random() < dt * 0.4) {
        const x = wybierz([w * 0.1, w * 0.5, w * 0.9]);
        for (let i = 0; i < 70; i++) nowe.push({ ...papierek(w, false, h), x, y: h + 10, vx: los(-220, 220), vy: -los(500, 900), rodzaj: 'strzal' });
      }
      return nowe;
    },
    rysuj: (ctx, c) => {
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = c.kolor;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.kat);
      ctx.scale(1, Math.abs(Math.cos(c.faza)) + 0.1);
      if (c.r > 10) {
        ctx.beginPath();
        ctx.arc(0, 0, c.r / 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else ctx.fillRect(-c.r / 2, -c.r / 4, c.r, c.r / 2);
    },
  },

  // Duże mieniące się bańki płyną do góry i co jakiś czas pękają.
  banki: {
    start: (w, h) => Array.from({ length: ile(w, h, 9000, 90) }, () => banka(w, h, true)),
    krok: (cz, w, h, dt) => {
      const nowe: Czastka[] = [];
      for (const c of cz) {
        if (c.rodzaj === 'kropla') {
          c.vy += 300 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          if ((c.zycie -= dt) > 0) nowe.push(c);
          continue;
        }
        c.faza += dt * 1.4;
        c.x += Math.sin(c.faza) * 22 * dt;
        c.y -= c.vy * dt;
        if (c.y < -40) nowe.push(banka(w, h, false));
        else if (Math.random() < dt * 0.06) {
          for (let i = 0; i < 10; i++) {
            const k = (i / 10) * Math.PI * 2;
            nowe.push(czastka({ x: c.x + Math.cos(k) * c.r, y: c.y + Math.sin(k) * c.r, vx: Math.cos(k) * 90, vy: Math.sin(k) * 90, r: 1.8, kolor: '#e0f2fe', zycie: 0.5, rodzaj: 'kropla' }));
          }
          nowe.push(banka(w, h, false));
        } else nowe.push(c);
      }
      return nowe;
    },
    rysuj: (ctx, c) => {
      if (c.rodzaj === 'kropla') {
        ctx.globalAlpha = c.zycie * 2;
        ctx.fillStyle = c.kolor;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      const g = ctx.createRadialGradient(c.x - c.r / 3, c.y - c.r / 3, c.r / 8, c.x, c.y, c.r);
      g.addColorStop(0, 'rgba(255,255,255,0.9)');
      g.addColorStop(0.55, `hsla(${(c.faza * 60) % 360},90%,70%,0.25)`);
      g.addColorStop(0.9, `hsla(${(c.faza * 60 + 120) % 360},90%,60%,0.45)`);
      g.addColorStop(1, 'rgba(14,116,144,0.6)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    },
  },

  // Dwie fale morskie przy dolnej krawędzi ekranu.
  fale: samoTlo((ctx, w, h, czas) => {
    const fale = [
      ['rgba(14,165,233,0.45)', 46, 1.2],
      ['rgba(13,148,136,0.55)', 30, -0.9],
    ] as const;
    fale.forEach(([kolor, wys, szybk], n) => {
      ctx.fillStyle = kolor;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 6) ctx.lineTo(x, h - wys - Math.sin(x / 38 + czas * szybk + n) * 10 - Math.sin(x / 90 - czas * 0.5) * 6);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    });
  }),
} satisfies Record<string, Silnik>;
type NazwaEfektu = keyof typeof SILNIKI;

function uruchomEfekty(nazwy: readonly NazwaEfektu[]): (() => void) | null {
  const silniki: Silnik[] = nazwy.map((n) => SILNIKI[n]);
  const plotno = document.createElement('canvas');
  plotno.setAttribute('aria-hidden', 'true');
  // Nad całą aplikacją, ale pod latarką (z-index 1000). Kliknięcia przechodzą przez efekty.
  Object.assign(plotno.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '999' });
  document.body.appendChild(plotno);
  const ctx = plotno.getContext('2d');
  if (!ctx) {
    plotno.remove();
    return null;
  }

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
  let stany = silniki.map((s) => s.start(w, h));
  let klatka = 0;
  let poprzednia = performance.now();
  let czas = 0;

  const krok = (teraz: number) => {
    // Po powrocie do karty bez skoku: najwyżej 50 ms ruchu na klatkę.
    const dt = Math.min((teraz - poprzednia) / 1000, 0.05);
    poprzednia = teraz;
    czas += dt;
    stany = stany.map((c, i) => silniki[i].krok(c, w, h, dt, czas));
    ctx.clearRect(0, 0, w, h);
    silniki.forEach((s, i) => {
      if (s.tlo) {
        ctx.save();
        s.tlo(ctx, w, h, czas);
        ctx.restore();
      }
      for (const c of stany[i]) {
        ctx.save();
        s.rysuj(ctx, c, w, h);
        ctx.restore();
      }
    });
    klatka = requestAnimationFrame(krok);
  };
  klatka = requestAnimationFrame(krok);

  // W ukrytej karcie przeglądarka wstrzymuje klatki; po powrocie liczymy czas od nowa.
  const widocznosc = () => (poprzednia = performance.now());
  addEventListener('resize', rozmiar);
  document.addEventListener('visibilitychange', widocznosc);
  return () => {
    cancelAnimationFrame(klatka);
    removeEventListener('resize', rozmiar);
    document.removeEventListener('visibilitychange', widocznosc);
    plotno.remove();
  };
}

// ---------- Zastosowanie motywu ----------

let zatrzymaj: (() => void) | null = null;

function ustawMotyw(nazwa: NazwaMotywu) {
  zatrzymaj?.();
  zatrzymaj = null;
  document.getElementById('motyw-styl')?.remove();
  document.getElementById('motyw-ramka')?.remove();
  delete document.documentElement.dataset.motyw;
  const m: Motyw | null = MOTYWY[nazwa];
  if (!m) return;

  const styl = document.createElement('style');
  styl.id = 'motyw-styl';
  styl.textContent = cssMotywu(m);
  document.head.appendChild(styl);
  document.documentElement.dataset.motyw = nazwa;
  if (bezRuchu()) return;

  const ramka = document.createElement('div');
  ramka.id = 'motyw-ramka';
  ramka.setAttribute('aria-hidden', 'true');
  document.body.appendChild(ramka);
  zatrzymaj = uruchomEfekty(m.efekty);
}

// Zapisany motyw działa od razu, jeszcze przed otwarciem panelu „i”.
let motyw = odczytaj();
if (typeof document !== 'undefined') ustawMotyw(motyw);

// ---------- Panel „i” ----------

function Motywy() {
  const [otwarte, setOtwarte] = useState(false);
  const [wybrany, setWybrany] = useState(motyw);

  const zmien = (m: NazwaMotywu) => {
    motyw = m;
    zapisz(m);
    ustawMotyw(m);
    setWybrany(m);
  };

  return (
    <>
      <button className="przycisk-drugi" aria-expanded={otwarte} onClick={() => setOtwarte(!otwarte)}>
        {tekst.przycisk}
      </button>
      {otwarte && (
        <div style={{ flexBasis: '100%' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '4px 0 8px' }} role="group" aria-label={tekst.przycisk}>
            {NAZWY_MOTYWOW.map((n) => {
              const m: Motyw | null = MOTYWY[n];
              return (
                <button key={n} className="przycisk-drugi" aria-pressed={n === wybrany} onClick={() => zmien(n)}>
                  <span
                    aria-hidden="true"
                    style={{
                      display: 'inline-block', width: 14, height: 14, borderRadius: 99, marginRight: 6, verticalAlign: '-2px',
                      background: m ? `linear-gradient(135deg, ${m.akcent}, ${m.akcent2})` : '#1d4ed8', boxShadow: '0 0 0 2px #fff',
                    }}
                  />
                  {tekst.motyw[n]}
                </button>
              );
            })}
          </div>
          {bezRuchu() && <p className="stopka">{tekst.bezRuchu}</p>}
        </div>
      )}
    </>
  );
}

export const dodatek: Dodatek = { panelInfo: Motywy };
