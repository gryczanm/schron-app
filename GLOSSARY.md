# schron-app

Prosta, niekomercyjna aplikacja z mapą punktów schronienia w Polsce, zbudowana wyłącznie na otwartym zbiorze PSP „Punkty schronienia w Polsce”.

## Język

**Punkt schronienia**:
Miejsce ze zbioru PSP „Punkty schronienia w Polsce”, w którym można się schronić. Chroni najwyżej przed pogodą i odłamkami, nie gwarantuje żadnego poziomu ochrony.
_Avoid_: schron, bunkier, ukrycie, obiekt zbiorowej ochrony

**Obiekt zbiorowej ochrony**:
Prawna kategoria schronów i ukryć, oddzielna od punktów schronienia. Aplikacja jej nie pokazuje, a termin służy tylko do odróżniania jej od punktu schronienia.
_Avoid_: schron (jako synonim punktu schronienia)

**Dostępność**:
Określenie ze zbioru PSP, kiedy punkt schronienia jest otwarty. Ma jedną z trzech wartości: Całodobowa, Określone godziny albo Na żądanie.
_Avoid_: dostęp, status, godziny otwarcia

**Całodobowa**:
Dostępność punktu schronienia otwartego całą dobę według PSP.

**Określone godziny**:
Dostępność punktu schronienia otwartego tylko w godzinach pracy obiektu. Zbiór nie podaje samych godzin.

**Na żądanie**:
Dostępność punktu schronienia, który jest zwykle zamknięty. Zarządca powinien go udostępnić po ogłoszeniu alarmu, ale tylko w miarę możliwości, więc dostęp nie jest gwarantowany.
_Avoid_: otwarty na żądanie, dostępny na żądanie

**Prowadzenie**:
Wskazywanie w aplikacji kierunku i odległości w linii prostej od bieżącej pozycji użytkownika do wybranego punktu schronienia. Działa bez internetu i nie wyznacza trasy po ulicach.
_Avoid_: nawigacja, trasa (trasa po ulicach to Google Maps)

**Latarka**:
Tryb aplikacji, w którym cały ekran jest biały i świeci jak latarka, np. w punkcie schronienia bez światła. Włącza się w panelu „i”, zamyka małym × w rogu.
_Avoid_: tryb nocny, oświetlenie

**Obszar**:
Województwo, powiat albo gmina według pól zbioru PSP, a nie według granic na mapie. Wybrany obszar przybliża mapę i zostawia na niej tylko swoje punkty schronienia. Gmina „Nieznana” nie jest obszarem.
_Avoid_: region, rejon, strefa

**Zasięg**:
Przybliżony zasięg systemu uzbrojenia z otwartych źródeł, liczony od granicy Białorusi albo Obwodu Królewieckiego. Aplikacja pokazuje zasięgi tylko jako materiał edukacyjny w warstwie wyłączonej domyślnie, nigdy jako prognozę ataku ani alarm (ADR-0003).
_Avoid_: strefa rażenia, zagrożenie, tryb wojenny

**Samoloty na żywo**:
Warstwa w zakładce Zasięgi z maszynami w locie, które są zarejestrowane w krajach sąsiednich i same nadają swoją pozycję (ADS-B). Wyłączona domyślnie, wymaga internetu. Nie jest ostrzeżeniem ani pełnym obrazem nieba (ADR-0004).
_Avoid_: radar, zagrożenie z powietrza, śledzenie samolotów wroga
