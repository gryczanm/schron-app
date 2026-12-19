# Samoloty na żywo jako wyłączona domyślnie warstwa, przez mały pośrednik

Zakładka Zasięgi dostaje warstwę **Samoloty na żywo**: maszyny w locie zarejestrowane w krajach sąsiednich, z parametrami, które same nadają. To pierwsza funkcja, która wymaga internetu i czegoś po stronie serwera, więc jest wyjątkiem od ADR-0002. Zasady:

- Dane pochodzą z [adsb.fi](https://github.com/adsbfi/opendata): bez klucza, najwyżej 1 zapytanie na sekundę, tylko użytek osobisty i niekomercyjny, z linkiem do źródła. Zasięg jednego zapytania to 250 mil morskich (ok. 460 km) od środka Polski.
- adsb.fi nie wysyła nagłówków CORS, więc potrzebny jest **pośrednik** (`posrednik/loty.js`, Cloudflare Worker). Zna tylko jeden adres źródła, odpowiada tylko naszej stronie i trzyma odpowiedź 8 s. Niczego nie zapisuje.
- **Punkty schronienia od pośrednika nie zależą.** Bez niego, bez sieci albo bez zmiennej `LOTY_URL` znikają tylko samoloty.
- Kraj to **kraj rejestracji** z adresu ICAO, a nie miejsce startu ani przestrzeń powietrzna. Polskich maszyn nie pokazujemy.
- Warstwa jest **wyłączona domyślnie** i ma stałe zastrzeżenie: wiele samolotów wojskowych nie nadaje pozycji, więc puste niebo na mapie nie oznacza bezpieczeństwa. Nie łączymy jej z alarmami (ADR-0001), nie ma dźwięków ani powiadomień, a podczas Prowadzenia znika.
- Nie pokazujemy właściciela maszyny, bo bywa nim osoba prywatna.

## Considered Options

- **Zapytania prosto z przeglądarki**: odrzucone. adsb.fi i adsb.lol nie wysyłają CORS, OpenSky dopuszcza tylko własną stronę, a airplanes.live wymaga klucza, który w publicznej aplikacji nie byłby tajny (sprawdzone 19.12.2026).
- **Publiczny pośrednik CORS**: odrzucony. Obcy serwer mógłby podmieniać dane.
- **Plik odświeżany przez GitHub Actions**: odrzucony. Najczęściej co 5 minut, a w tym czasie samolot przelatuje ok. 70 km.
- **Trasa „skąd–dokąd” z adsbdb**: odrzucona. Autorzy danych o trasach nie pozwalają ich publikować bez zgody.
