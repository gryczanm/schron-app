// Obszary: województwa, powiaty i gminy ze zbioru PSP, z liczbą punktów schronienia i prostokątem do przybliżenia mapy.
// Wszystko liczone w przeglądarce z punkty.json, więc działa bez internetu i bez zewnętrznego geokodera (issue #71).
import type { Dostepnosc, Prostokat, Punkt } from './zbior.ts';

export type Rodzaj = 'wojewodztwo' | 'powiat' | 'gmina';

export type Obszar = {
  klucz: string; // np. „opolskie|pow. nyski|Otmuchów”; nazwy powtarzają się w różnych województwach
  rodzaj: Rodzaj;
  nazwa: string; // tak, jak w zbiorze PSP
  nadrzedne: string[]; // nazwy obszarów wyżej: [] dla województwa, [województwo] dla powiatu, [województwo, powiat] dla gminy
  rodzic: string | null; // klucz obszaru wyżej
  liczniki: Record<Dostepnosc, number>;
  prostokat: Prostokat;
};

// Gmina „Nieznana” (ok. 7,4 tys. punktów, głównie Warszawa) nie jest obszarem: jej punkty są dostępne przez powiat.
const NIEZNANA = 'Nieznana';
// Od tylu punktów prostokąt liczymy z percentyli, żeby punkty z błędnym województwem
// i rekordy zastępcze ze środka Polski nie oddalały mapy (docs/research/dane-o-schronach.md).
const PERCENTYLE_OD = 50;
const PERCENTYL = 0.02;
const KOLEJNOSC: Record<Rodzaj, number> = { wojewodztwo: 0, powiat: 1, gmina: 2 };

const kluczPowiatu = (p: Punkt) => `${p.wojewodztwo}|${p.powiat}`;
const kluczGminy = (p: Punkt) => `${p.wojewodztwo}|${p.powiat}|${p.gmina}`;

// Czy punkt schronienia leży w obszarze według pól zbioru PSP (nie według współrzędnych).
export function nalezy(p: Punkt, o: Obszar): boolean {
  if (o.rodzaj === 'wojewodztwo') return p.wojewodztwo === o.nazwa;
  if (o.rodzaj === 'powiat') return kluczPowiatu(p) === o.klucz;
  return kluczGminy(p) === o.klucz;
}

export function zbudujObszary(punkty: Punkt[]): Obszar[] {
  type Grupa = { rodzaj: Rodzaj; nazwa: string; nadrzedne: string[]; rodzic: string | null; lat: number[]; lng: number[]; liczniki: Record<Dostepnosc, number> };
  const grupy = new Map<string, Grupa>();
  const dodaj = (klucz: string, rodzaj: Rodzaj, nazwa: string, nadrzedne: string[], rodzic: string | null, p: Punkt) => {
    let g = grupy.get(klucz);
    if (!g) grupy.set(klucz, (g = { rodzaj, nazwa, nadrzedne, rodzic, lat: [], lng: [], liczniki: [0, 0, 0] }));
    g.lat.push(p.lat);
    g.lng.push(p.lng);
    g.liczniki[p.d]++;
  };
  for (const p of punkty) {
    dodaj(p.wojewodztwo, 'wojewodztwo', p.wojewodztwo, [], null, p);
    dodaj(kluczPowiatu(p), 'powiat', p.powiat, [p.wojewodztwo], p.wojewodztwo, p);
    if (p.gmina !== NIEZNANA) dodaj(kluczGminy(p), 'gmina', p.gmina, [p.wojewodztwo, p.powiat], kluczPowiatu(p), p);
  }
  return [...grupy].map(([klucz, g]) => ({
    klucz, rodzaj: g.rodzaj, nazwa: g.nazwa, nadrzedne: g.nadrzedne, rodzic: g.rodzic, liczniki: g.liczniki,
    prostokat: prostokat(g.lat, g.lng),
  }));
}

// Prostokąt obejmujący punkty. Przy wielu punktach odcina po 2% skrajnych z każdej strony.
export function prostokat(lat: number[], lng: number[]): Prostokat {
  const [poludnie, polnoc] = zakres(lat);
  const [zachod, wschod] = zakres(lng);
  return { zachod, poludnie, wschod, polnoc };
}

function zakres(liczby: number[]): [number, number] {
  const posortowane = [...liczby].sort((a, b) => a - b);
  const odciete = posortowane.length >= PERCENTYLE_OD ? Math.floor(posortowane.length * PERCENTYL) : 0;
  return [posortowane[odciete], posortowane[posortowane.length - 1 - odciete]];
}

export const razem = (o: Obszar) => o.liczniki[0] + o.liczniki[1] + o.liczniki[2];

const porownajNazwy = (a: Obszar, b: Obszar) => a.nazwa.localeCompare(b.nazwa, 'pl');

// Obszary jeden poziom niżej: województwa dla null, powiaty województwa, gminy powiatu. Alfabetycznie.
export function dzieci(obszary: Obszar[], rodzic: string | null): Obszar[] {
  return obszary.filter((o) => o.rodzic === rodzic).sort(porownajNazwy);
}

// Do porównań: małe litery bez polskich znaków i bez przedrostka „pow.”, więc „lodz” znajdzie „Łódź”.
export function normalizuj(tekst: string): string {
  return tekst
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/^pow\.\s*/, '')
    .trim();
}

// Wyniki wyszukiwania: najpierw cała nazwa, potem nazwy zaczynające się od frazy, potem słowa w nazwie, potem dowolny fragment.
// W tej samej grupie województwa przed powiatami i gminami, a większe obszary przed mniejszymi.
export function szukaj(obszary: Obszar[], fraza: string, limit = 20): Obszar[] {
  const szukane = normalizuj(fraza);
  if (szukane.length < 2) return [];
  const trafienia: { o: Obszar; ocena: number }[] = [];
  for (const o of obszary) {
    const nazwa = normalizuj(o.nazwa);
    const ocena = nazwa === szukane ? 0
      : nazwa.startsWith(szukane) ? 1
      : nazwa.split(/[\s-]+/).some((slowo) => slowo.startsWith(szukane)) ? 2
      : nazwa.includes(szukane) ? 3
      : -1;
    // Gmina miejska o tej samej nazwie i liczbie punktów co jej powiat (np. Kraków) powtarzałaby wynik.
    if (ocena < 0 || powtarzaPowiat(o, obszary)) continue;
    trafienia.push({ o, ocena });
  }
  return trafienia
    .sort((a, b) => a.ocena - b.ocena || KOLEJNOSC[a.o.rodzaj] - KOLEJNOSC[b.o.rodzaj] || razem(b.o) - razem(a.o))
    .slice(0, limit)
    .map((t) => t.o);
}

function powtarzaPowiat(o: Obszar, obszary: Obszar[]): boolean {
  if (o.rodzaj !== 'gmina' || normalizuj(o.nazwa) !== normalizuj(o.nadrzedne[1])) return false;
  const powiat = obszary.find((x) => x.klucz === o.rodzic);
  return powiat != null && razem(powiat) === razem(o);
}
