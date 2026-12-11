# Dodatki

Dodatek to mała funkcja aplikacji w jednym pliku `src/dodatki/<nazwa>.tsx`. Aplikacja sama wczytuje każdy taki plik, więc nowy dodatek nie zmienia żadnego innego pliku. Dodatki nie zależą od siebie: można je dodawać i usuwać w dowolnej kolejności, a bez nich aplikacja działa tak samo.

## Jak wygląda dodatek

Plik eksportuje `dodatek` i podaje w nim, co ma się pokazać w którym gnieździe:

```tsx
// src/dodatki/przyklad.tsx
import type { Dodatek } from '../App.tsx';
import type { Punkt } from '../dane/zbior.ts';
import { t } from '../teksty.ts';

const TEKSTY: Record<string, string> = {
  pl: 'Pokaż gminę',
  en: 'Show municipality',
  de: 'Gemeinde anzeigen',
};
// Dla języka bez tłumaczenia napis polski.
const napis = TEKSTY[t.kod] ?? TEKSTY.pl;

function Przyklad({ punkt }: { punkt: Punkt }) {
  return (
    <button className="przycisk-drugi" onClick={() => alert(punkt.gmina)}>
      {napis}
    </button>
  );
}

export const dodatek: Dodatek = { panelPunktu: Przyklad };
```

## Gniazda

| Gniazdo | Gdzie się pokazuje | Co dostaje |
|---|---|---|
| `panelInfo` | panel „i”, rząd przycisków pod Latarką | nic |
| `panelPunktu` | panel punktu schronienia, rząd przycisków za „Udostępnij” | `punkt`: wybrany punkt schronienia (`id`, `lat`, `lng`, `adres`, `gmina`, `d`) |

Jeden dodatek może zająć oba gniazda. W gnieździe dodatki stoją w kolejności alfabetycznej nazw plików.

## Zasady

- **Jeden plik.** Dodatek nie zmienia `src/App.tsx`, `src/teksty.ts` ani `src/styl.css`. Nazwa pliku małymi literami, bez polskich znaków i spacji, np. `moj-dodatek.tsx`.
- **Teksty w pliku dodatku**, po polsku, angielsku i niemiecku, wybierane po `t.kod`. Dla każdego innego języka aplikacji dodatek pokazuje tekst polski, tak jak w przykładzie. Gotowe teksty z `src/teksty.ts` można czytać przez `t`.
- **Wygląd z istniejących klas**, bo mają już ciemny motyw: `przycisk-drugi` (przycisk albo link), `opis` (zwykły tekst), `stopka` (drobny tekst). Tekst pod przyciskiem dostaje `style={{ flexBasis: '100%' }}`, żeby zajął cały rząd.
- **Błąd przy wyświetlaniu dodatku chowa tylko ten dodatek.** Mapa i panele działają dalej, a błąd trafia do konsoli przeglądarki. Błąd składni albo typów zatrzymuje `npm run build`, a z nim wdrożenie aplikacji, więc przed wysłaniem pliku warto go uruchomić.
- **Testy** w pliku `<nazwa>.test.ts` obok dodatku. Pliki `*.test.tsx` nie są wczytywane jako dodatki.
