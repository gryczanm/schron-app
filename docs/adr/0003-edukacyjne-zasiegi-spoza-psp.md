# Zasięgi broni jako wyłączona domyślnie warstwa edukacyjna, z danymi spoza PSP

Wiedza o schronieniu jest niska: tylko 17% dorosłych sprawdziło, gdzie w pobliżu może się schronić (`docs/research/popyt-i-luki-rynkowe.md`). Mapa przybliżonych zasięgów broni z Białorusi i Obwodu Królewieckiego pokazuje, że w zasięgu jest praktycznie cała Polska, więc warto zawczasu znać najbliższy punkt schronienia. Dlatego aplikacja dostaje warstwę **Zasięgi** (#73). To pierwsze dane spoza zbioru PSP, więc ustalamy zasady:

- Warstwa jest **wyłączona domyślnie** i ma stałe zastrzeżenie: materiał edukacyjny, przybliżone zasięgi z otwartych źródeł, nie prognoza ataku. Nie ma animacji, syren ani symulacji ataku, a zasięgów nie łączymy z alarmami (ADR-0001).
- Każdy zasięg ma **link do źródła** (CSIS Missile Threat, Wikipedia, Army Recognition). Podajemy wartości przybliżone („ok. 300 km”) i liczymy je od granicy państwa, czyli najbliższego możliwego miejsca startu, a nie od znanych miejsc rozmieszczenia.
- Granice pochodzą z Natural Earth 1:50m (domena publiczna). Plik powstaje skryptem `npm run granice` i jest dołączony do aplikacji, więc warstwa działa offline (ADR-0002).
- Dane PSP zostają bez zmian. Zasięgi to osobna warstwa i nie wpływają na punkty schronienia ani na Prowadzenie.

## Considered Options

- **„Tryb wojenny” z symulacją ataku**: odrzucony. Łatwo go pomylić z komunikatem władz, straszy i nie pomaga wybrać punktu schronienia (luka #7 w researchu: ryzyko fałszywych alarmów i odpowiedzialności).
- **Zasięgi od znanych miejsc rozmieszczenia**: odrzucone. Takie dane są niepewne i szybko się zmieniają, a granica daje prosty, sprawdzalny najgorszy przypadek.
