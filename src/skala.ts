// Jednostki skali mapy: metry i kilometry albo stopy i mile. Klik w skalę przełącza jednostki,
// a wybór zostaje w przeglądarce jak wybór języka.
export type Jednostki = 'metric' | 'imperial';

const KLUCZ = 'jednostki-skali';

export const przeciwne = (j: Jednostki): Jednostki => (j === 'metric' ? 'imperial' : 'metric');

// Bez localStorage (testy, tryb prywatny) i przy nieznanej wartości zostają metry.
export function zapisaneJednostki(magazyn: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): Jednostki {
  try {
    return magazyn?.getItem(KLUCZ) === 'imperial' ? 'imperial' : 'metric';
  } catch {
    return 'metric';
  }
}

export function zapiszJednostki(j: Jednostki, magazyn: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage) {
  try {
    magazyn?.setItem(KLUCZ, j);
  } catch {
    // Pełny albo zablokowany magazyn: przełączenie działa do zamknięcia strony.
  }
}
