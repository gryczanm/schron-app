# Samoloty na żywo jako wyłączona domyślnie warstwa, przez mały pośrednik

Zakładka Zasięgi dostaje warstwę **Samoloty na żywo**: maszyny w locie zarejestrowane w krajach sąsiednich, z parametrami, które same nadają. To pierwsza funkcja, która wymaga internetu i czegoś po stronie serwera, więc jest wyjątkiem od ADR-0002. Zasady:

- Dane pochodzą z [adsb.lol](https://www.adsb.lol/docs/open-data/api/) na licencji ODbL 1.0, z linkiem do źródła i licencji. Limit to 500 zapytań na dobę na adres IP, a z darmowym kluczem 1000. Adresy Cloudflare dzielimy z innymi, więc bez klucza limit może się wyczerpać i wtedy samolotów chwilowo nie widać. Zasięg jednego zapytania to 250 mil morskich (ok. 460 km) od środka Polski.
- adsb.lol nie wysyła nagłówków CORS, więc potrzebny jest **pośrednik** (`posrednik/loty.js`, Cloudflare Worker). Zna tylko jeden adres źródła, odpowiada tylko naszej stronie i trzyma odpowiedź 30 s, a po przekroczeniu limitu czeka tyle, ile każe źródło. Niczego nie zapisuje.
- **Punkty schronienia od pośrednika nie zależą.** Bez niego, bez sieci albo bez zmiennej `LOTY_URL` znikają tylko samoloty.
- Kraj to **kraj rejestracji** z adresu ICAO, a nie miejsce startu ani przestrzeń powietrzna. Polskich maszyn nie pokazujemy.
- Warstwa jest **wyłączona domyślnie** i ma stałe zastrzeżenie: wiele samolotów wojskowych nie nadaje pozycji, więc puste niebo na mapie nie oznacza bezpieczeństwa. Nie łączymy jej z alarmami (ADR-0001), nie ma dźwięków ani powiadomień, a podczas Prowadzenia znika.
- Nie pokazujemy właściciela maszyny, bo bywa nim osoba prywatna.

## Considered Options

- **adsb.fi jako źródło**: odrzucone. Było pierwszym wyborem, ale odrzuca zapytania z serwerów Cloudflare (HTTP 403, sprawdzone po wdrożeniu 19.12.2026). Blokady nie obchodzimy.
- **Zapytania prosto z przeglądarki**: odrzucone. adsb.fi i adsb.lol nie wysyłają CORS, OpenSky dopuszcza tylko własną stronę, a airplanes.live wymaga klucza, który w publicznej aplikacji nie byłby tajny (sprawdzone 19.12.2026).
- **Publiczny pośrednik CORS**: odrzucony. Obcy serwer mógłby podmieniać dane.
- **Plik odświeżany przez GitHub Actions**: odrzucony. Najczęściej co 5 minut, a w tym czasie samolot przelatuje ok. 70 km.
- **Trasa „skąd–dokąd” z adsbdb**: odrzucona. Autorzy danych o trasach nie pozwalają ich publikować bez zgody.
