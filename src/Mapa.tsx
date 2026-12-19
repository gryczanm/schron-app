import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import Map, {
  AttributionControl, GeolocateControl, Layer, NavigationControl, ScaleControl, Source,
  useMap, type MapLayerMouseEvent, type MapRef,
} from 'react-map-gl/maplibre';
import type { ExpressionSpecification, GeoJSONSource, StyleSpecification } from 'maplibre-gl';
import type { FeatureCollection, MultiLineString, Point } from 'geojson';
import { KOLOR_DOSTEPNOSCI, type Prostokat, type Punkt } from './dane/zbior.ts';
import { przekierujGlify, wczytajStyl } from './podklad.ts';
import { przeciwne, zapisaneJednostki, zapiszJednostki, type Jednostki } from './skala.ts';
import { t } from './teksty.ts';

const PRZEKIERUJ_GLIFY = przekierujGlify(import.meta.env.BASE_URL);
const SRODEK_POLSKI = { longitude: 19.4, latitude: 52.1, zoom: 5.6 };

// Kolor klastra mówi, jaka część jego punktów schronienia jest Całodobowa (c0 / point_count).
const UDZIAL_CALODOBOWYCH: ExpressionSpecification = ['/', ['get', 'c0'], ['get', 'point_count']];
const MORSKI = '#0d9488';
const JEST_KLASTREM: ExpressionSpecification = ['has', 'point_count'];
const KOLOR_PUNKTU: ExpressionSpecification = ['match', ['get', 'd'], 0, KOLOR_DOSTEPNOSCI[0], 1, KOLOR_DOSTEPNOSCI[1], KOLOR_DOSTEPNOSCI[2]];
const CIEMNY = '#0f172a';

// Pulsujący pierścień wybranego punktu: promień jako wielokrotność promienia punktu, przezroczystość maleje.
const CYKL_PULSU_MS = 1500;
const OGRANICZ_RUCH = '(prefers-reduced-motion: reduce)';
const promienPulsu = (k: number): ExpressionSpecification => ['interpolate', ['linear'], ['zoom'], 10, 9 * k, 17, 14 * k];
const PULS_STATYCZNY = { skala: 1.8, krycie: 0.35 }; // przy „ogranicz ruch”: pierścień stoi w miejscu

type Wlasciwosci = {
  geojson?: FeatureCollection<Point>;
  wybrany: Punkt | null;
  onWybierz: (i: number) => void; // i to indeks punktu schronienia w zbiorze
  onSamolot: (hex: string) => void; // klik w samolot z warstwy lotów (ADR-0004)
  onKlikMapy: () => void;
  onWskaz?: (miejsce: [number, number]) => void; // tryb wskazywania pozycji: każdy klik w mapę podaje miejsce
  centrujWybrany: boolean; // false podczas Prowadzenia, bo wtedy kamerą steruje Prowadzenie
  onWidok: (widok: Prostokat) => void; // od razu po utworzeniu mapy i po każdym zakończonym ruchu
  pokaz?: Prostokat | null; // obszar do pokazania; nowy obiekt przybliża mapę, także do tego samego obszaru
  zasiegi?: FeatureCollection<MultiLineString, { kolor: string; etykieta: string }> | null; // warstwa edukacyjna (#73)
  panel: RefObject<HTMLElement>; // część ekranu zasłonięta przez panel
  children?: ReactNode; // dodatkowe warstwy mapy (Prowadzenie)
};

export function Mapa({ geojson, wybrany, onWybierz, onSamolot, onKlikMapy, onWskaz, centrujWybrany, onWidok, pokaz, zasiegi, panel, children }: Wlasciwosci) {
  const mapa = useRef<MapRef>(null);
  const zwinieta = useRef(false);
  const [nadObiektem, setNadObiektem] = useState(false);
  const [styl, setStyl] = useState<StyleSpecification | null>(null);

  useEffect(() => void wczytajStyl().then(setStyl), []);

  // Wybrany punkt ląduje na środku części mapy, której panel nie zasłania. Przybliżenie zostaje.
  // offset, nie padding: padding zostaje w mapie i przesuwałby późniejsze przybliżenia klastrów.
  useEffect(() => {
    const m = mapa.current;
    // centrujWybrany celowo poza zależnościami: koniec Prowadzenia nie przesuwa mapy z powrotem na punkt.
    if (!m || !wybrany || !centrujWybrany) return;
    const ramka = panel.current?.getBoundingClientRect();
    const mapaRamka = m.getContainer().getBoundingClientRect();
    let offset: [number, number] = [0, 0];
    if (ramka && ramka.top <= mapaRamka.top) offset = [(ramka.right - mapaRamka.left) / 2, 0]; // panel boczny
    else if (ramka) offset = [0, -(mapaRamka.bottom - ramka.top) / 2]; // panel dolny
    m.easeTo({ center: [wybrany.lng, wybrany.lat], offset });
  }, [wybrany, panel]);

  // Obszar (#71) mieści się w części mapy, której nie zasłaniają panel, legenda i przyciski mapy.
  // cameraForBounds + easeTo, nie fitBounds z padding: padding zostałby w mapie, jak przy centrowaniu wyżej.
  useEffect(() => {
    const m = mapa.current;
    if (!m || !pokaz) return;
    const granice: [[number, number], [number, number]] = [[pokaz.zachod, pokaz.poludnie], [pokaz.wschod, pokaz.polnoc]];
    const ramka = panel.current?.getBoundingClientRect();
    const mapaRamka = m.getContainer().getBoundingClientRect();
    const padding = { top: 130, bottom: 30, left: 30, right: 60 };
    if (ramka && ramka.top <= mapaRamka.top) padding.left += ramka.right - mapaRamka.left; // panel boczny
    else if (ramka) padding.bottom += mapaRamka.bottom - ramka.top; // panel dolny
    const kamera = m.cameraForBounds(granice, { padding, maxZoom: 15 }) ?? m.cameraForBounds(granice, { maxZoom: 15 });
    if (kamera) m.easeTo({ center: kamera.center, zoom: kamera.zoom });
  }, [pokaz, panel]);

  // Zwinięta atrybucja MapLibre 4.7 rozwija się sama, gdy styl dostarczy pierwsze atrybucje.
  // Zwijamy ją raz, gdy kontrolka dostanie klasę maplibregl-compact; potem rozwija się tylko po dotknięciu ⓘ.
  const zwinAtrybucje = () => {
    if (zwinieta.current) return;
    const el = mapa.current?.getContainer().querySelector('.maplibregl-ctrl-attrib.maplibregl-compact');
    if (!el) return;
    el.classList.remove('maplibregl-compact-show');
    zwinieta.current = true;
  };

  const klik = async (e: MapLayerMouseEvent) => {
    if (onWskaz) return onWskaz([e.lngLat.lng, e.lngLat.lat]);
    const m = mapa.current;
    // e.features pochodzi z ostatniego ruchu myszy, a po przybliżeniu klaster pod kursorem już nie istnieje.
    const [obiekt] = m?.getLayer('klaster') ? m.queryRenderedFeatures(e.point, { layers: ['klaster', 'punkt', 'samolot'].filter((id) => m.getLayer(id)) }) : [];
    if (!m || !obiekt) return onKlikMapy();
    if (obiekt.layer.id === 'samolot') return onSamolot(obiekt.properties.hex);
    if (obiekt.layer.id === 'punkt') return onWybierz(obiekt.properties.i);
    const klaster = obiekt;
    try {
      const zoom = await (m.getSource('punkty') as GeoJSONSource).getClusterExpansionZoom(klaster.properties.cluster_id);
      m.easeTo({ center: (klaster.geometry as Point).coordinates as [number, number], zoom });
    } catch {
      // Klaster zniknął w trakcie (np. po podmianie danych): klik po prostu nic nie robi.
    }
  };

  // Mapa powstaje dopiero ze stylem: wczytajStyl offline daje styl zapasowy, więc punkty i tak się narysują.
  if (!styl) return null;

  return (
    <Map
      ref={mapa}
      mapStyle={styl}
      transformRequest={PRZEKIERUJ_GLIFY}
      initialViewState={SRODEK_POLSKI}
      attributionControl={false}
      onStyleData={zwinAtrybucje}
      onSourceData={zwinAtrybucje}
      onClick={klik}
      interactiveLayerIds={geojson ? ['klaster', 'punkt', 'samolot'] : []}
      onMouseEnter={() => setNadObiektem(true)}
      onMouseLeave={() => setNadObiektem(false)}
      cursor={onWskaz ? 'crosshair' : nadObiektem ? 'pointer' : ''}
      style={{ position: 'absolute', inset: 0 }}
    >
      <NavigationControl position="top-right" />
      {/* Lokalizacja zostaje w przeglądarce: GeolocateControl tylko centruje mapę. */}
      <GeolocateControl position="top-right" trackUserLocation positionOptions={{ enableHighAccuracy: true }} />
      <Skala />
      <AttributionControl position="bottom-right" compact />
      <ZglosWidok onWidok={onWidok} />
      {/* Linie zasięgów leżą pod punktami schronienia, żeby nie zasłaniały klastrów. */}
      {zasiegi && (
        <Source id="zasiegi" type="geojson" data={zasiegi}>
          <Layer
            id="zasiegi-linia"
            type="line"
            beforeId={geojson ? 'klaster' : undefined}
            layout={{ 'line-join': 'round' }}
            paint={{ 'line-color': ['get', 'kolor'], 'line-width': 2.5, 'line-opacity': 0.9 }}
          />
          <Layer
            id="zasiegi-podpis"
            type="symbol"
            beforeId={geojson ? 'klaster' : undefined}
            layout={{
              'symbol-placement': 'line', 'symbol-spacing': 350, 'text-field': ['get', 'etykieta'],
              'text-font': ['Noto Sans Bold'], 'text-size': 12, 'text-offset': [0, -0.8],
            }}
            paint={{ 'text-color': ['get', 'kolor'], 'text-halo-color': '#fff', 'text-halo-width': 2 }}
          />
        </Source>
      )}
      {geojson && (
        <Source
          id="punkty"
          type="geojson"
          data={geojson}
          cluster
          clusterMaxZoom={15}
          clusterRadius={60}
          clusterProperties={{ c0: ['+', ['case', ['==', ['get', 'd'], 0], 1, 0]] }}
        >
          <Layer
            id="klaster"
            type="circle"
            filter={JEST_KLASTREM}
            paint={{
              'circle-color': [
                'interpolate', ['linear'], UDZIAL_CALODOBOWYCH,
                0, KOLOR_DOSTEPNOSCI[2], 0.25, MORSKI, 0.5, KOLOR_DOSTEPNOSCI[0],
              ],
              'circle-radius': ['interpolate', ['linear'], ['sqrt', ['get', 'point_count']], 1, 12, 100, 44],
              'circle-opacity': 0.88,
              'circle-stroke-color': '#fff',
              'circle-stroke-width': 3,
            }}
          />
          <Layer
            id="klaster-liczba"
            type="symbol"
            filter={JEST_KLASTREM}
            layout={{ 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 13, 'text-font': ['Noto Sans Bold'] }}
            paint={{ 'text-color': '#fff' }}
          />
          <Layer
            id="punkt"
            type="circle"
            filter={['!', JEST_KLASTREM]}
            paint={{
              'circle-color': KOLOR_PUNKTU,
              'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 5, 17, 10],
              'circle-stroke-color': '#fff',
              'circle-stroke-width': 2,
            }}
          />
        </Source>
      )}
      {/* Osobne źródło bez klastrów: wybrany punkt leży nad klastrami i jest widoczny też po oddaleniu. */}
      {wybrany && (
        <Source id="wybrany" type="geojson" data={{ type: 'Point', coordinates: [wybrany.lng, wybrany.lat] }}>
          {/* Pierścień pod punktem; promień i krycie zmienia Puls. */}
          <Layer
            id="wybrany-puls"
            type="circle"
            paint={{
              'circle-color': KOLOR_DOSTEPNOSCI[wybrany.d],
              'circle-radius': promienPulsu(PULS_STATYCZNY.skala),
              'circle-opacity': PULS_STATYCZNY.krycie,
              'circle-stroke-color': KOLOR_DOSTEPNOSCI[wybrany.d],
              'circle-stroke-width': 2,
              'circle-stroke-opacity': PULS_STATYCZNY.krycie,
            }}
          />
          <Layer
            id="wybrany"
            type="circle"
            paint={{
              'circle-color': KOLOR_DOSTEPNOSCI[wybrany.d],
              'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 9, 17, 14],
              'circle-stroke-color': CIEMNY,
              'circle-stroke-width': 4,
            }}
          />
        </Source>
      )}
      {wybrany && <Puls />}
      {children}
    </Map>
  );
}

// Animuje pierścień wybranego punktu. Montowany tylko, gdy coś jest wybrane, więc bez wyboru pętla nie działa.
function Puls() {
  const { current: m } = useMap();
  const ogranicz = useOgraniczRuch();
  useEffect(() => {
    if (!m) return;
    const ustaw = (skala: number, krycie: number) => {
      const mapa = m.getMap();
      if (!mapa.getLayer('wybrany-puls')) return; // warstwa mogła jeszcze nie powstać albo już zniknąć
      mapa.setPaintProperty('wybrany-puls', 'circle-radius', promienPulsu(skala));
      mapa.setPaintProperty('wybrany-puls', 'circle-opacity', krycie);
      mapa.setPaintProperty('wybrany-puls', 'circle-stroke-opacity', krycie);
    };
    if (ogranicz) return void ustaw(PULS_STATYCZNY.skala, PULS_STATYCZNY.krycie);
    let klatka = 0;
    const krok = (czas: number) => {
      const t = (czas % CYKL_PULSU_MS) / CYKL_PULSU_MS; // 0..1 w obrębie cyklu
      ustaw(1 + 2 * t, 0.6 * (1 - t));
      klatka = requestAnimationFrame(krok);
    };
    klatka = requestAnimationFrame(krok);
    return () => cancelAnimationFrame(klatka);
  }, [m, ogranicz]);
  return null;
}

// Śledzi systemowe „ogranicz ruch”, także gdy użytkownik przełączy je przy otwartej aplikacji.
function useOgraniczRuch() {
  const [ogranicz, setOgranicz] = useState(() => matchMedia(OGRANICZ_RUCH).matches);
  useEffect(() => {
    const zapytanie = matchMedia(OGRANICZ_RUCH);
    const zmiana = () => setOgranicz(zapytanie.matches);
    zapytanie.addEventListener('change', zmiana);
    return () => zapytanie.removeEventListener('change', zmiana);
  }, []);
  return ogranicz;
}

// Skala mapy jak w Google Maps: linia z kreskami na końcach, pod przyciskami mapy, bo dolne rogi
// zasłania panel punktu i przyciski Prowadzenia. Klik albo Enter przełącza metry i stopy.
// Liczy się z przybliżenia i szerokości geograficznej, więc działa bez internetu.
function Skala() {
  const { current: m } = useMap();
  const [jednostki, setJednostki] = useState<Jednostki>(() => zapisaneJednostki());

  // Kontrolka MapLibre nie przyjmuje obsługi kliknięć, więc dopinamy ją do jej elementu.
  useEffect(() => {
    const el = m?.getContainer().querySelector<HTMLElement>('.maplibregl-ctrl-scale');
    if (!el) return;
    const naStopy = jednostki === 'metric';
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    // Nazwą przycisku zostaje bieżąca długość („50 km”), a podpowiedź mówi, co robi klik.
    el.title = t.skala(naStopy);
    const przelacz = () => {
      const nowe = przeciwne(jednostki);
      zapiszJednostki(nowe);
      setJednostki(nowe);
    };
    const klawisz = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      przelacz();
    };
    el.addEventListener('click', przelacz);
    el.addEventListener('keydown', klawisz);
    return () => {
      el.removeEventListener('click', przelacz);
      el.removeEventListener('keydown', klawisz);
    };
  }, [m, jednostki]);

  return <ScaleControl position="top-right" unit={jednostki} maxWidth={80} />;
}

// Zgłasza prostokąt widoku od razu i po każdym zakończonym ruchu mapy. Nie czeka na load,
// bo ten czeka na kafelki podkładu, a liczniki potrzebują tylko prostokąta.
// Osobny komponent, bo dzieci <Map> powstają dopiero, gdy mapa już istnieje.
function ZglosWidok({ onWidok }: { onWidok: (widok: Prostokat) => void }) {
  const { current: m } = useMap();
  useEffect(() => {
    if (!m) return;
    const zglos = () => {
      const b = m.getBounds();
      onWidok({ zachod: b.getWest(), poludnie: b.getSouth(), wschod: b.getEast(), polnoc: b.getNorth() });
    };
    zglos();
    m.on('moveend', zglos);
    return () => void m.off('moveend', zglos);
  }, [m, onWidok]);
  return null;
}
