// Wszystkie teksty UI w jednym miejscu. Kolejny język to kolejny klucz w TEKSTY o tym samym kształcie.
// Język wybiera się przyciskami z kodami języków. Wybór zostaje w przeglądarce, domyślny jest polski.
export const JEZYKI = ['pl', 'en', 'de', 'csb', 'szl'] as const;
export type Jezyk = (typeof JEZYKI)[number];

const pl = {
  kod: 'pl',
  tytul: 'Punkty schronienia',
  wyborJezyka: 'Język',
  dostepnosc: {
    0: 'Całodobowa',
    1: 'Określone godziny',
    2: 'Na żądanie',
  },
  opisDostepnosci: {
    0: 'Dostępny całą dobę (wg PSP).',
    1: 'Dostępny w godzinach pracy obiektu. Godzin nie podano.',
    2: 'Zwykle zamknięty. Zarządca powinien udostępnić go po ogłoszeniu alarmu, w miarę możliwości – dostęp niegwarantowany.',
  },
  legenda: 'Filtr Dostępności',
  skala: (naStopy: boolean) => `Skala mapy. Kliknij, aby przełączyć na ${naStopy ? 'stopy i mile' : 'metry i kilometry'}.`,
  gmina: (nazwa: string) => `Gmina: ${nazwa}`,
  stopka: {
    dane: (stan: string) => `Dane: KG PSP, CC BY 4.0 · stan z ${stan}`,
    zastrzezenie: 'Punkt schronienia nie jest schronem i nie gwarantuje ochrony.',
  },
  prowadzenie: {
    do: (adres: string) => `do: ${adres}`,
    wLiniiProstej: 'w linii prostej',
    gps: (metry: number) => `GPS ±${metry} m`,
    recznie: 'pozycja wskazana ręcznie',
    polnoc: 'N',
    naMiejscu: 'Jesteś na miejscu.',
    naMiejscuOpis: 'Rozejrzyj się za oznakowaniem punktu schronienia.',
    ustalanie: 'Ustalam pozycję…',
    ustalanieOpis: 'Bez internetu może to potrwać do minuty. Możesz też wskazać swoją pozycję na mapie.',
    odmowa: 'Brak zgody na lokalizację',
    odmowaOpis: 'Włącz lokalizację dla tej strony w ustawieniach przeglądarki albo wskaż swoją pozycję na mapie.',
    niedostepna: 'Nie mogę ustalić pozycji',
    niedostepnaOpis: 'Sprawdź, czy lokalizacja w telefonie jest włączona, albo wskaż swoją pozycję na mapie.',
    wskazywanie: 'Dotknij mapy w miejscu, w którym jesteś.',
    kierunek: (stopnie: number) => `Kierunek do celu: ${stopnie}°`,
  },
  przyciski: {
    informacje: 'Informacje',
    obszary: 'Obszary: województwa, powiaty, gminy',
    zasiegi: 'Zasięgi broni (materiał edukacyjny)',
    zamknij: 'Zamknij',
    prowadz: 'Prowadź',
    trasaGoogle: 'Trasa w Google Maps',
    udostepnij: 'Udostępnij',
    skopiowano: 'Skopiowano',
    zakoncz: 'Zakończ Prowadzenie',
    wskaz: 'Wskaż moją pozycję',
    mojaLokalizacja: 'Użyj mojej lokalizacji',
    doMapy: 'Przejdź do mapy',
    stronaGlowna: 'Strona główna',
    latarka: 'Latarka',
    zamknijLatarke: 'Wyłącz latarkę',
  },
  obszary: {
    tytul: 'Obszary',
    szukaj: 'Szukaj gminy, powiatu lub województwa',
    polska: 'Polska',
    brakWynikow: 'Nic nie znaleziono. Wpisz nazwę gminy, powiatu albo województwa.',
    rodzaj: { wojewodztwo: 'województwo', powiat: 'powiat', gmina: 'gmina' },
    calaPolska: 'Pokaż całą Polskę',
    wylacz: (nazwa: string) => `Wyłącz filtr obszaru: ${nazwa}`,
    powiatWoj: (powiat: string, woj: string) => `Powiat: ${powiat} · woj. ${woj}`,
  },
  zasiegi: {
    tytul: 'Zasięgi broni',
    zastrzezenie: 'Materiał edukacyjny. Przybliżone zasięgi z otwartych źródeł, liczone od granicy Białorusi i Obwodu Królewieckiego. To nie jest prognoza ataku ani alarm.',
    wniosek: 'W zasięgu rakiet jest praktycznie cała Polska, więc po alarmie może być mało czasu. Sprawdź zawczasu najbliższy punkt schronienia.',
    systemy: {
      artyleria: 'Artyleria lufowa (np. 2S19 Msta-S)',
      tornado: 'Wyrzutnie rakietowe Tornado-S',
      polonez: 'Wyrzutnie rakietowe Polonez-M',
      iskander: 'Rakiety balistyczne Iskander-M',
    },
    // Podpisy na mapie: tylko znaki z zakresu 0–255, bo tylko takie glify działają offline.
    naMapie: { artyleria: 'Artyleria', tornado: 'Tornado-S', polonez: 'Polonez-M', iskander: 'Iskander-M' },
    zasieg: (km: number) => `ok. ${km} km`,
    odObu: 'od Białorusi i Obwodu Królewieckiego',
    odBialorusi: 'od Białorusi',
    wZasiegu: (razem: string, calodobowe: string) => `W zasięgu: ${razem} punktów schronienia, w tym ${calodobowe} Całodobowych`,
    liczenie: 'Liczę punkty schronienia w zasięgu…',
    zrodlo: 'źródło',
    granice: 'Granice: Natural Earth (domena publiczna). Szczegóły: ADR-0003.',
    wylacz: 'Wyłącz warstwę zasięgów',
  },
  stronaGlowna: {
    wstep: 'Mapa punktów schronienia w Polsce z otwartego zbioru Państwowej Straży Pożarnej. Działa też bez internetu.',
    zbior: 'Punkty schronienia w zbiorze',
    wszystkie: 'Wszystkie',
    wczytywanie: 'Wczytywanie danych…',
    alarm: 'Co robić w razie alarmu',
    wiecej: 'Więcej w oficjalnych materiałach:',
    bezAlarmow: 'Aplikacja nie ogłasza alarmów. Ogłaszają je organy ochrony ludności, m.in. syrenami, w RSO i przez Alert RCB.',
  },
};

export type Teksty = typeof pl;

const en: Teksty = {
  kod: 'en',
  tytul: 'Shelter points',
  wyborJezyka: 'Language',
  dostepnosc: {
    0: 'Open 24/7',
    1: 'Set hours',
    2: 'On request',
  },
  opisDostepnosci: {
    0: 'Open around the clock (according to PSP).',
    1: 'Open during the building’s opening hours. Hours not given.',
    2: 'Usually closed. The manager should open it once an alarm is announced, where possible – access not guaranteed.',
  },
  legenda: 'Availability filter',
  skala: (naStopy: boolean) => `Map scale. Click to switch to ${naStopy ? 'feet and miles' : 'metres and kilometres'}.`,
  gmina: (nazwa: string) => `Municipality: ${nazwa}`,
  stopka: {
    dane: (stan: string) => `Data: KG PSP, CC BY 4.0 · as of ${stan}`,
    zastrzezenie: 'A shelter point is not a bomb shelter and does not guarantee protection.',
  },
  prowadzenie: {
    do: (adres: string) => `to: ${adres}`,
    wLiniiProstej: 'in a straight line',
    gps: (metry: number) => `GPS ±${metry} m`,
    recznie: 'position set by hand',
    polnoc: 'N',
    naMiejscu: 'You have arrived.',
    naMiejscuOpis: 'Look around for the shelter point sign.',
    ustalanie: 'Finding your position…',
    ustalanieOpis: 'Without internet this can take up to a minute. You can also mark your position on the map.',
    odmowa: 'No permission to use location',
    odmowaOpis: 'Allow location for this site in your browser settings or mark your position on the map.',
    niedostepna: 'Cannot find your position',
    niedostepnaOpis: 'Check that location is turned on in your phone or mark your position on the map.',
    wskazywanie: 'Tap the map where you are.',
    kierunek: (stopnie: number) => `Direction to destination: ${stopnie}°`,
  },
  przyciski: {
    informacje: 'Information',
    obszary: 'Areas: voivodeships, counties, municipalities',
    zasiegi: 'Weapon ranges (educational)',
    zamknij: 'Close',
    prowadz: 'Guide me',
    trasaGoogle: 'Route in Google Maps',
    udostepnij: 'Share',
    skopiowano: 'Copied',
    zakoncz: 'End guidance',
    wskaz: 'Mark my position',
    mojaLokalizacja: 'Use my location',
    doMapy: 'Go to the map',
    stronaGlowna: 'Home page',
    latarka: 'Flashlight',
    zamknijLatarke: 'Turn off flashlight',
  },
  obszary: {
    tytul: 'Areas',
    szukaj: 'Search municipality, county or voivodeship',
    polska: 'Poland',
    brakWynikow: 'Nothing found. Type the name of a municipality, county or voivodeship.',
    rodzaj: { wojewodztwo: 'voivodeship', powiat: 'county', gmina: 'municipality' },
    calaPolska: 'Show all of Poland',
    wylacz: (nazwa: string) => `Remove area filter: ${nazwa}`,
    powiatWoj: (powiat: string, woj: string) => `County: ${powiat} · ${woj} voivodeship`,
  },
  zasiegi: {
    tytul: 'Weapon ranges',
    zastrzezenie: 'Educational material. Approximate ranges from open sources, measured from the border of Belarus and the Kaliningrad Oblast. This is not an attack forecast or an alarm.',
    wniosek: 'Practically all of Poland is within missile range, so there may be little time after an alarm. Check your nearest shelter point in advance.',
    systemy: {
      artyleria: 'Tube artillery (e.g. 2S19 Msta-S)',
      tornado: 'Tornado-S rocket launchers',
      polonez: 'Polonez-M rocket launchers',
      iskander: 'Iskander-M ballistic missiles',
    },
    naMapie: { artyleria: 'Artillery', tornado: 'Tornado-S', polonez: 'Polonez-M', iskander: 'Iskander-M' },
    zasieg: (km: number) => `approx. ${km} km`,
    odObu: 'from Belarus and the Kaliningrad Oblast',
    odBialorusi: 'from Belarus',
    wZasiegu: (razem: string, calodobowe: string) => `In range: ${razem} shelter points, ${calodobowe} of them open 24/7`,
    liczenie: 'Counting shelter points in range…',
    zrodlo: 'source',
    granice: 'Borders: Natural Earth (public domain). Details: ADR-0003.',
    wylacz: 'Turn off the range layer',
  },
  stronaGlowna: {
    wstep: 'Map of shelter points in Poland from the open dataset of the State Fire Service (PSP). Also works offline.',
    zbior: 'Shelter points in the dataset',
    wszystkie: 'All',
    wczytywanie: 'Loading data…',
    alarm: 'What to do during an alarm',
    wiecej: 'More in official materials (in Polish):',
    bezAlarmow: 'This app does not announce alarms. Civil protection authorities do, e.g. with sirens, in RSO and through Alert RCB.',
  },
};

const de: Teksty = {
  kod: 'de',
  tytul: 'Schutzpunkte',
  wyborJezyka: 'Sprache',
  dostepnosc: {
    0: 'Rund um die Uhr',
    1: 'Feste Zeiten',
    2: 'Auf Anfrage',
  },
  opisDostepnosci: {
    0: 'Rund um die Uhr zugänglich (laut PSP).',
    1: 'Zugänglich während der Öffnungszeiten des Gebäudes. Zeiten nicht angegeben.',
    2: 'Meist geschlossen. Der Verwalter sollte ihn nach Auslösung eines Alarms nach Möglichkeit öffnen – Zugang nicht garantiert.',
  },
  legenda: 'Filter nach Zugänglichkeit',
  skala: (naStopy: boolean) => `Kartenmaßstab. Klicken, um auf ${naStopy ? 'Fuß und Meilen' : 'Meter und Kilometer'} umzustellen.`,
  gmina: (nazwa: string) => `Gemeinde: ${nazwa}`,
  stopka: {
    dane: (stan: string) => `Daten: KG PSP, CC BY 4.0 · Stand ${stan}`,
    zastrzezenie: 'Ein Schutzpunkt ist kein Schutzraum und garantiert keinen Schutz.',
  },
  prowadzenie: {
    do: (adres: string) => `nach: ${adres}`,
    wLiniiProstej: 'Luftlinie',
    gps: (metry: number) => `GPS ±${metry} m`,
    recznie: 'Position von Hand gesetzt',
    polnoc: 'N',
    naMiejscu: 'Sie sind am Ziel.',
    naMiejscuOpis: 'Halten Sie Ausschau nach der Kennzeichnung des Schutzpunkts.',
    ustalanie: 'Position wird ermittelt…',
    ustalanieOpis: 'Ohne Internet kann das bis zu einer Minute dauern. Sie können Ihre Position auch auf der Karte markieren.',
    odmowa: 'Keine Standortfreigabe',
    odmowaOpis: 'Erlauben Sie den Standort für diese Seite in den Browsereinstellungen oder markieren Sie Ihre Position auf der Karte.',
    niedostepna: 'Position nicht ermittelbar',
    niedostepnaOpis: 'Prüfen Sie, ob der Standort im Telefon eingeschaltet ist, oder markieren Sie Ihre Position auf der Karte.',
    wskazywanie: 'Tippen Sie auf die Karte dort, wo Sie sind.',
    kierunek: (stopnie: number) => `Richtung zum Ziel: ${stopnie}°`,
  },
  przyciski: {
    informacje: 'Informationen',
    obszary: 'Gebiete: Woiwodschaften, Kreise, Gemeinden',
    zasiegi: 'Waffenreichweiten (Lehrmaterial)',
    zamknij: 'Schließen',
    prowadz: 'Navigieren',
    trasaGoogle: 'Route in Google Maps',
    udostepnij: 'Teilen',
    skopiowano: 'Kopiert',
    zakoncz: 'Navigation beenden',
    wskaz: 'Meine Position markieren',
    mojaLokalizacja: 'Meinen Standort verwenden',
    doMapy: 'Zur Karte',
    stronaGlowna: 'Startseite',
    latarka: 'Taschenlampe',
    zamknijLatarke: 'Taschenlampe ausschalten',
  },
  obszary: {
    tytul: 'Gebiete',
    szukaj: 'Gemeinde, Kreis oder Woiwodschaft suchen',
    polska: 'Polen',
    brakWynikow: 'Nichts gefunden. Geben Sie den Namen einer Gemeinde, eines Kreises oder einer Woiwodschaft ein.',
    rodzaj: { wojewodztwo: 'Woiwodschaft', powiat: 'Kreis', gmina: 'Gemeinde' },
    calaPolska: 'Ganz Polen zeigen',
    wylacz: (nazwa: string) => `Gebietsfilter entfernen: ${nazwa}`,
    powiatWoj: (powiat: string, woj: string) => `Kreis: ${powiat} · Woiwodschaft ${woj}`,
  },
  zasiegi: {
    tytul: 'Waffenreichweiten',
    zastrzezenie: 'Lehrmaterial. Ungefähre Reichweiten aus offenen Quellen, gemessen von der Grenze zu Belarus und zum Gebiet Kaliningrad. Dies ist keine Angriffsprognose und kein Alarm.',
    wniosek: 'Praktisch ganz Polen liegt in Raketenreichweite, nach einem Alarm bleibt also womöglich wenig Zeit. Suchen Sie sich den nächsten Schutzpunkt im Voraus.',
    systemy: {
      artyleria: 'Rohrartillerie (z. B. 2S19 Msta-S)',
      tornado: 'Raketenwerfer Tornado-S',
      polonez: 'Raketenwerfer Polonez-M',
      iskander: 'Ballistische Raketen Iskander-M',
    },
    naMapie: { artyleria: 'Artillerie', tornado: 'Tornado-S', polonez: 'Polonez-M', iskander: 'Iskander-M' },
    zasieg: (km: number) => `ca. ${km} km`,
    odObu: 'von Belarus und dem Gebiet Kaliningrad',
    odBialorusi: 'von Belarus',
    wZasiegu: (razem: string, calodobowe: string) => `In Reichweite: ${razem} Schutzpunkte, davon ${calodobowe} rund um die Uhr`,
    liczenie: 'Schutzpunkte in Reichweite werden gezählt…',
    zrodlo: 'Quelle',
    granice: 'Grenzen: Natural Earth (gemeinfrei). Details: ADR-0003.',
    wylacz: 'Reichweitenebene ausschalten',
  },
  stronaGlowna: {
    wstep: 'Karte der Schutzpunkte in Polen aus dem offenen Datensatz der Staatlichen Feuerwehr (PSP). Funktioniert auch offline.',
    zbior: 'Schutzpunkte im Datensatz',
    wszystkie: 'Alle',
    wczytywanie: 'Daten werden geladen…',
    alarm: 'Was tun bei Alarm',
    wiecej: 'Mehr in offiziellen Materialien (auf Polnisch):',
    bezAlarmow: 'Diese App löst keine Alarme aus. Das tun die Behörden des Bevölkerungsschutzes, u. a. mit Sirenen, in RSO und über Alert RCB.',
  },
};

// Kaszubski w pisowni standardowej. Słowa warto sprawdzać w słowniku sloworz.org.
// Tekst, którego tu brakuje, zostaje polski (...pl), więc nowy tekst w aplikacji nie musi od razu mieć wersji kaszubskiej.
const csb: Teksty = {
  ...pl,
  kod: 'csb',
  tytul: 'Pùnktë schronieniô',
  wyborJezyka: 'Jãzëk',
  dostepnosc: {
    0: 'Całą dobã',
    1: 'Òkresloné gòdzënë',
    2: 'Na żądanié',
  },
  opisDostepnosci: {
    0: 'Dostãpny całą dobã (wedle PSP).',
    1: 'Dostãpny w gòdzënach, czej òbiekt je òtemkłi. Gòdzënë nie òstałë pòdóné.',
    2: 'Colemało zamkłi. Zarządca pòwinien gò ùdostãpnic pò ògłoszenim alarmù, jeżlë to mdze mòżlëwé – dostãp nie je gwarantowóny.',
  },
  legenda: 'Filter Dostãpnoscë',
  gmina: (nazwa: string) => `Gmina: ${nazwa}`,
  stopka: {
    ...pl.stopka,
    dane: (stan: string) => `Pòdôwczi: KG PSP, CC BY 4.0 · stón z ${stan}`,
    zastrzezenie: 'Pùnkt schronieniô nie je schrónã i nie gwarantëje òchronë.',
  },
  prowadzenie: {
    ...pl.prowadzenie,
    do: (adres: string) => `do: ${adres}`,
    wLiniiProstej: 'w prosti linie',
    gps: (metry: number) => `GPS ±${metry} m`,
    recznie: 'pòłożenié wskazóné rãczno',
    polnoc: 'N',
    naMiejscu: 'Jes na môlu.',
    naMiejscuOpis: 'Szëkôj òznaczeniô pùnktu schronieniô.',
    ustalanie: 'Szëkóm pòłożeniô…',
    ustalanieOpis: 'Bez internetu mòże to warac do minutë. Mòżesz téż wskazac swòje pòłożenié na kôrce.',
    odmowa: 'Ni ma zgòdë na lokalizacjã',
    odmowaOpis: 'Włãczë lokalizacjã dlô ti starnë w nastôwach przezérnika abò wskażë swòje pòłożenié na kôrce.',
    niedostepna: 'Ni mògã nalezc pòłożeniô',
    niedostepnaOpis: 'Sprôwdzë, czë lokalizacjô w telefónie je włãczonô, abò wskażë swòje pòłożenié na kôrce.',
    wskazywanie: 'Dotkni kôrtë w môlu, w jaczim jes.',
    kierunek: (stopnie: number) => `Czerënk do célu: ${stopnie}°`,
  },
  przyciski: {
    ...pl.przyciski,
    informacje: 'Infòrmacje',
    zamknij: 'Zamkni',
    prowadz: 'Prowadzë',
    trasaGoogle: 'Droga w Google Maps',
    udostepnij: 'Ùprzistãpni',
    skopiowano: 'Skòpiowóné',
    zakoncz: 'Zakùńczë Prowadzenié',
    wskaz: 'Wskażë mòje pòłożenié',
    mojaLokalizacja: 'Ùżij mòji lokalizacji',
    doMapy: 'Biéj do kôrtë',
    stronaGlowna: 'Przédnô starna',
    latarka: 'Lãpka',
    zamknijLatarke: 'Zgasë lãpkã',
  },
  stronaGlowna: {
    ...pl.stronaGlowna,
    wstep: 'Kôrta pùnktów schronieniô w Pòlsce z òtemkłégò zbioru Państwòwi Ògniowi Strażë. Dzałô téż bez internetu.',
    zbior: 'Pùnktë schronieniô w zbiorze',
    wszystkie: 'Wszëtczé',
    wczytywanie: 'Ladowanié pòdôwków…',
    alarm: 'Co robic w razie alarmù',
    wiecej: 'Wicy w òficjalnëch materiałach (pò pòlskù):',
    bezAlarmow: 'Aplikacjô nie ògłôszô alarmów. Ògłôszają je òrganë òchronë lëdztwa, m.jin. syrenama, w RSO i przez Alert RCB.',
  },
};

// Śląski (ślōnsko godka) w zapisie Ślabikorza, jak w ślōnskij Wikipedyji. Tekst bez wersji ślōnskij zostaje polski.
const szl: Teksty = {
  ...pl,
  kod: 'szl',
  tytul: 'Pōnkty schrōniynio',
  wyborJezyka: 'Godka',
  dostepnosc: {
    0: 'Cołodobowo',
    1: 'Ôkryślōne godziny',
    2: 'Na żōndanie',
  },
  opisDostepnosci: {
    0: 'Ôtwarty bez cołko doba (podle PSP).',
    1: 'Ôtwarty we godzinach roboty ôbiektu. Godzin niy podali.',
    2: 'Zwykle zawarty. Zarzōndca winiyn go ôtworzić po ôgłoszyniu alarmu, jak bydzie szło – dostymp niy ma gwarantowany.',
  },
  legenda: 'Filter Dostympności',
  gmina: (nazwa: string) => `Gmina: ${nazwa}`,
  stopka: {
    ...pl.stopka,
    dane: (stan: string) => `Dane: KG PSP, CC BY 4.0 · stan z ${stan}`,
    zastrzezenie: 'Pōnkt schrōniynio to niy ma schrōn i niy dowo gwarancyje ôchrōny.',
  },
  prowadzenie: {
    ...pl.prowadzenie,
    do: (adres: string) => `do: ${adres}`,
    wLiniiProstej: 'w prostyj linii',
    recznie: 'plac pokozany rynczniy',
    naMiejscu: 'Żeś je na placu.',
    naMiejscuOpis: 'Ôbejrzij sie za ôznaczyniym pōnktu schrōniynio.',
    ustalanie: 'Szukōm, kaj żeś je…',
    ustalanieOpis: 'Bez internetu to może trwać aże minuta. Możesz tyż pokozać swōj plac na mapie.',
    odmowa: 'Niy ma zgody na lokalizacyjo',
    odmowaOpis: 'Załōncz lokalizacyjo do tyj zajty w sztelōngach przeglōndarki abo pokoż swōj plac na mapie.',
    niedostepna: 'Niy idzie znojś, kaj żeś je',
    niedostepnaOpis: 'Wejzdrzij, eli lokalizacyjo we telefōnie je załōnczōno, abo pokoż swōj plac na mapie.',
    wskazywanie: 'Tyknij mapy tam, kaj żeś je.',
    kierunek: (stopnie: number) => `Kerunek do cylu: ${stopnie}°`,
  },
  przyciski: {
    ...pl.przyciski,
    informacje: 'Informacyje',
    zamknij: 'Zawrzij',
    prowadz: 'Prowadź',
    trasaGoogle: 'Droga w Google Maps',
    udostepnij: 'Udostympnij',
    skopiowano: 'Skopiowane',
    zakoncz: 'Skōńcz Prowadzynie',
    wskaz: 'Pokoż, kaj żech je',
    mojaLokalizacja: 'Użyj moja lokalizacyjo',
    doMapy: 'Idź do mapy',
    stronaGlowna: 'Przodnio zajta',
    latarka: 'Taszlampa',
    zamknijLatarke: 'Zgaś taszlampa',
  },
  stronaGlowna: {
    ...pl.stronaGlowna,
    wstep: 'Mapa pōnktōw schrōniynio w Polsce z ôtwartego zbioru Państwowyj Strażi Ôgniowyj. Działo tyż bez internetu.',
    zbior: 'Pōnkty schrōniynio we zbiorze',
    wszystkie: 'Wszyjske',
    wczytywanie: 'Wczytuja dane…',
    alarm: 'Co robić, kej je alarm',
    wiecej: 'Wiyncyj w ôficjalnych materyjałach (po polsku):',
    bezAlarmow: 'Aplikacyjo niy ôgłaszo alarmōw. Ôgłaszajōm je ôrgany ôchrōny ludności, m.in. syrynami, w RSO i bez Alert RCB.',
  },
};

const TEKSTY = { pl, en, de, csb, szl } satisfies Record<Jezyk, Teksty>;

const KLUCZ = 'jezyk';

// Bez localStorage (testy, tryb prywatny) zostaje polski.
function zapisanyJezyk(): Jezyk {
  try {
    const j = localStorage.getItem(KLUCZ);
    return JEZYKI.find((x) => x === j) ?? 'pl';
  } catch {
    return 'pl';
  }
}

export const jezyk: Jezyk = zapisanyJezyk();
export const t: Teksty = TEKSTY[jezyk];

// Liczba w zapisie języka aplikacji. Przeglądarki nie znają zapisu kaszubskiego, a jest taki sam jak polski.
export const liczba = (n: number) => n.toLocaleString([t.kod, 'pl']);

// Teksty są czytane przy starcie, także poza komponentami, więc zmiana języka przeładowuje stronę.
export function zmienJezyk(nowy: Jezyk) {
  if (nowy === jezyk) return;
  try {
    localStorage.setItem(KLUCZ, nowy);
  } catch {
    return;
  }
  location.reload();
}
