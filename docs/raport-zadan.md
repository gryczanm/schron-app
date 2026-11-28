# Raport wykonania zadań

Zestawienie zadań projektu schron-app: zadania z podzadaniami, wykonawcy, terminy, commity, dokumentacja i testy. Daty pochodzą z GitHuba (założenie zadania i merge do `main`). Stan na 28.11.2026, po merge’u wszystkich PR-ów sprintu i wdrożeniu na GitHub Pages.

## Zespół

| Login na GitHubie | Imię i nazwisko |
|---|---|
| gryczanm | Mateusz Gryczan |
| Kasia199797 | Katarzyna Milewska |
| marcelplonarepo | marcelplona |
| Damian777-programmer | Damian Przedlacki |
| norbertniemyjski-crypto | Norbert Niemyjski |
| Fmoczydlowski | Filip Moczydłowski |

Norbert Niemyjski i Filip Moczydłowski nie mieli zadań do 22.11.2026. Pierwsze zadania dostali w sprincie 23–29.11.2026.

## Do 22.11.2026

<table>
<thead>
<tr>
<th>Wykonanie zadań</th>
<th>Wykonawca</th>
<th>Raportowanie wykonania zadań</th>
<th>Terminy</th>
<th>Ładowanie wyników pracy do repozytorium</th>
<th>Dokumentacja</th>
<th>Testy</th>
</tr>
</thead>
<tbody>

<tr>
<td>
<a href="https://github.com/gryczanm/schron-app/issues/1">#1</a> <b>Spec: mapa punktów schronienia (PWA)</b>
<ul>
<li><a href="https://github.com/gryczanm/schron-app/issues/2">#2</a> <b>Punkty schronienia z CSV PSP na mapie, GitHub Pages</b></li>
<li><a href="https://github.com/gryczanm/schron-app/issues/3">#3</a> <b>Klastry barwione udziałem punktów Całodobowych</b></li>
<li><a href="https://github.com/gryczanm/schron-app/issues/4">#4</a> <b>Szczegóły punktu w panelu i przycisk „Prowadź”</b></li>
<li><a href="https://github.com/gryczanm/schron-app/issues/5">#5</a> <b>Legenda Dostępności jako filtr z licznikami</b></li>
<li><a href="https://github.com/gryczanm/schron-app/issues/6">#6</a> <b>Offline i instalacja aplikacji (PWA)</b></li>
<li><a href="https://github.com/gryczanm/schron-app/issues/7">#7</a> <b>Polskie etykiety podkładu mapy</b></li>
<li><a href="https://github.com/gryczanm/schron-app/issues/8">#8</a> <b>Układ panelu i mapy na telefonie</b> (prototyp, wchłonięty przez #2, #4, #5)</li>
<li><a href="https://github.com/gryczanm/schron-app/issues/9">#9</a> <b>Symbole Dostępności dla daltonistów</b> (prototyp, decyzja: nie)</li>
</ul>
</td>
<td>gryczanm - Mateusz Gryczan</td>
<td>
Zadania i przeglądy na GitHubie, PR-y:
<a href="https://github.com/gryczanm/schron-app/pull/11">#11</a>,
<a href="https://github.com/gryczanm/schron-app/pull/12">#12</a>,
<a href="https://github.com/gryczanm/schron-app/pull/13">#13</a>,
<a href="https://github.com/gryczanm/schron-app/pull/14">#14</a>,
<a href="https://github.com/gryczanm/schron-app/pull/16">#16</a>
</td>
<td>
<b>25.10.2026</b> – spec i podział na zadania<br>
<b>01.11.2026</b> – merge wszystkich PR-ów, aplikacja na GitHub Pages
</td>
<td>
<a href="https://github.com/gryczanm/schron-app/commit/aa51b0f">aa51b0f</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/d7f35c2">d7f35c2</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/ddfd0b2">ddfd0b2</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/fa727d4">fa727d4</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/5b5b403">5b5b403</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/d8cd400">d8cd400</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/a04fb37">a04fb37</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/d26e9bf">d26e9bf</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/ceadbe5">ceadbe5</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/c271988">c271988</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/87070c3">87070c3</a>
</td>
<td>
<a href="../GLOSSARY.md">Glosariusz</a><br>
<a href="adr/0001-bez-wlasnych-alarmow.md">ADR 0001: bez własnych alarmów</a><br>
<a href="adr/0002-statyczne-dane-bez-backendu.md">ADR 0002: statyczne dane bez backendu</a><br>
<a href="research/dane-o-schronach.md">Research: dane o schronach</a><br>
<a href="research/air-raid-alert-ukraina.md">Research: Air Raid Alert (Ukraina)</a><br>
<a href="research/popyt-i-luki-rynkowe.md">Research: popyt i luki rynkowe</a>
</td>
<td>
<a href="../src/dane/zbior.test.ts">Testy zbioru PSP, szczegółów, filtra i liczników</a><br>
<a href="../src/podklad.test.ts">Testy podkładu offline i polskich etykiet</a>
</td>
</tr>

<tr>
<td>
<a href="https://github.com/gryczanm/schron-app/issues/17">#17</a> <b>Materiały do strony głównej</b>
<ul>
<li><a href="https://github.com/gryczanm/schron-app/issues/18">#18</a> <b>Grafika na stronę główną</b></li>
<li><a href="https://github.com/gryczanm/schron-app/issues/19">#19</a> <b>Plik z poradami na wypadek alarmu</b></li>
</ul>
</td>
<td>Kasia199797 - Katarzyna Milewska</td>
<td>Zadania na GitHubie</td>
<td>
<b>21.11.2026</b> – założenie i wykonanie zadania
</td>
<td>
<a href="https://github.com/gryczanm/schron-app/commit/8248658">8248658</a>
</td>
<td>brak</td>
<td>
<a href="../src/dane/poradnik.test.ts">Test formatu pliku z poradami</a>
</td>
</tr>

<tr>
<td>
<a href="https://github.com/gryczanm/schron-app/issues/20">#20</a> <b>Strona główna aplikacji</b>
<ul>
<li><a href="https://github.com/gryczanm/schron-app/issues/21">#21</a> <b>Strona główna z przyciskiem „Przejdź do mapy”</b></li>
<li><a href="https://github.com/gryczanm/schron-app/issues/22">#22</a> <b>Statystyki punktów schronienia</b></li>
<li><a href="https://github.com/gryczanm/schron-app/issues/23">#23</a> <b>Sekcja „Co robić w razie alarmu”</b></li>
</ul>
</td>
<td>marcelplonarepo - marcelplona</td>
<td>Zadania na GitHubie</td>
<td>
<b>21.11.2026</b> – założenie i wykonanie zadania
</td>
<td>
<a href="https://github.com/gryczanm/schron-app/commit/f6b862e">f6b862e</a>
</td>
<td>brak</td>
<td>
<a href="../src/dane/poradnik.test.ts">Testy poradnika „Co robić w razie alarmu”</a><br>
<a href="../src/dane/zbior.test.ts">Testy statystyk zbioru</a>
</td>
</tr>

<tr>
<td>
<a href="https://github.com/gryczanm/schron-app/issues/24">#24</a> <b>Prowadzenie do punktu schronienia (działa bez internetu)</b>
<ul>
<li><a href="https://github.com/gryczanm/schron-app/issues/25">#25</a> <b>Najbliższy punkt schronienia</b> (otwarte)</li>
<li><a href="https://github.com/gryczanm/schron-app/issues/26">#26</a> <b>Mapa okolicy i trasa po ulicach bez internetu</b> (otwarte)</li>
<li><a href="https://github.com/gryczanm/schron-app/issues/27">#27</a> <b>Ekran nie gaśnie podczas Prowadzenia</b> (przeniesione do sprintu 23–29.11.2026)</li>
<li><a href="https://github.com/gryczanm/schron-app/issues/28">#28</a> <b>Prowadzenie w innych językach</b> (otwarte)</li>
</ul>
</td>
<td>
gryczanm - Mateusz Gryczan (projekt, prototyp)<br>
Damian777-programmer - Damian Przedlacki (implementacja)
</td>
<td>
Zadanie na GitHubie, PR
<a href="https://github.com/gryczanm/schron-app/pull/29">#29</a>
</td>
<td>
<b>22.11.2026</b> – ustalenie zakresu, prototyp trzech wariantów, wybór wariantu C<br>
<b>22.11.2026</b> – merge PR-a, wdrożenie na GitHub Pages
</td>
<td>
<a href="https://github.com/gryczanm/schron-app/commit/2064168">2064168</a> (prototyp, gałąź <code>prototype/prowadzenie</code>)<br>
<a href="https://github.com/gryczanm/schron-app/commit/fafd0b8">fafd0b8</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/68f1e5f">68f1e5f</a>
</td>
<td>
<a href="../GLOSSARY.md">Glosariusz: Prowadzenie</a><br>
<a href="research/popyt-i-luki-rynkowe.md">Research: luka #2</a>
</td>
<td>
<a href="../src/prowadzenie.test.ts">Testy odległości, kierunku, progu „na miejscu” i kompasu</a>
</td>
</tr>

</tbody>
</table>

Poza zakresem MVP, otwarte: <a href="https://github.com/gryczanm/schron-app/issues/10">#10</a> Wyszukiwarka miejscowości i gmin offline.

## Sprint 23–29.11.2026

Epik sprintu: <a href="https://github.com/gryczanm/schron-app/issues/35">#35</a>. Każde zadanie zmienia inne pliki, więc można je robić równolegle. W każdym issue jest opis, po co jest zadanie, i screen „przed”. Po wykonaniu wykonawca dopisał w issue komentarz „Po wykonaniu” ze screenem „po” i linkiem do PR-a. Screeny obok siebie są w sekcji <a href="#przed-i-po">„Przed i po”</a> pod tabelą.

Wszystkie PR-y sprintu (#42–#47) zostały zmergowane 28.11.2026 między 18:40 a 18:41. Ostatnie wdrożenie na GitHub Pages (po merge’u <a href="https://github.com/gryczanm/schron-app/commit/f484984">f484984</a>) <a href="https://github.com/gryczanm/schron-app/actions/runs/46171781517">zakończyło się sukcesem</a> o 18:41 i zawiera zmiany ze wszystkich zadań. Wcześniejsze uruchomienia dla merge’y #42–#45 zostały anulowane, bo zastąpiło je kolejne wdrożenie. Aplikacja: <a href="https://gryczanm.github.io/schron-app/">gryczanm.github.io/schron-app</a>.

<table>
<thead>
<tr>
<th>Wykonanie zadań</th>
<th>Wykonawca</th>
<th>Raportowanie wykonania zadań</th>
<th>Terminy</th>
<th>Ładowanie wyników pracy do repozytorium</th>
<th>Dokumentacja</th>
<th>Testy</th>
</tr>
</thead>
<tbody>

<tr>
<td>
<a href="https://github.com/gryczanm/schron-app/issues/31">#31</a> <b>Dodanie tłumaczeń UI aplikacji</b>
<ul>
<li><a href="https://github.com/gryczanm/schron-app/issues/32">#32</a> <b>Dodanie języka polskiego</b></li>
<li><a href="https://github.com/gryczanm/schron-app/issues/33">#33</a> <b>Dodanie języka angielskiego</b></li>
<li><a href="https://github.com/gryczanm/schron-app/issues/34">#34</a> <b>Dodanie języka niemieckiego</b></li>
</ul>
(poza epikiem #35, zrobione przed jego założeniem)
</td>
<td>Kasia199797 - Katarzyna Milewska</td>
<td>Zadania na GitHubie, commit bezpośrednio na <code>main</code> (bez PR-a)</td>
<td>
<b>28.11.2026</b> – założenie i wykonanie zadania, wdrożenie na GitHub Pages
</td>
<td>
<a href="https://github.com/gryczanm/schron-app/commit/339eb18">339eb18</a>
</td>
<td>brak</td>
<td>
<a href="../src/dane/poradnik.test.ts">Testy poradnika w językach PL/EN/DE</a>
</td>
</tr>

<tr>
<td>
<a href="https://github.com/gryczanm/schron-app/issues/27">#27</a> <b>Ekran nie gaśnie podczas Prowadzenia</b>
</td>
<td>Damian777-programmer - Damian Przedlacki</td>
<td>
Zadanie na GitHubie, PR
<a href="https://github.com/gryczanm/schron-app/pull/42">#42</a>, komentarz „Po wykonaniu” w issue
</td>
<td>
<b>22.11.2026</b> – założenie zadania (w epiku <a href="https://github.com/gryczanm/schron-app/issues/24">#24</a>)<br>
<b>28.11.2026</b> – przeniesienie do sprintu, wykonanie, merge PR-a i wdrożenie na GitHub Pages
</td>
<td>
<a href="https://github.com/gryczanm/schron-app/commit/03223e3">03223e3</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/fad8fa0">fad8fa0</a> (merge PR #42)
</td>
<td>
<a href="screeny/sprint-23-29-11/prowadzenie-przed.png">Screen „przed”</a><br>
<a href="screeny/sprint-23-29-11/prowadzenie-po.png">Screen „po”: blokada ekranu w konsoli i testy</a>
</td>
<td>
<a href="../src/ekran.test.ts">Testy blokady ekranu (Wake Lock)</a>
</td>
</tr>

<tr>
<td>
<a href="https://github.com/gryczanm/schron-app/issues/36">#36</a> <b>Przycisk „Udostępnij” w panelu punktu</b>
</td>
<td>Kasia199797 - Katarzyna Milewska</td>
<td>
Zadanie na GitHubie, PR
<a href="https://github.com/gryczanm/schron-app/pull/43">#43</a>, komentarz „Po wykonaniu” w issue
</td>
<td>
<b>28.11.2026</b> – założenie zadania<br>
<b>28.11.2026</b> – wykonanie, merge PR-a i wdrożenie na GitHub Pages
</td>
<td>
<a href="https://github.com/gryczanm/schron-app/commit/8914c0b">8914c0b</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/6a0f094">6a0f094</a> (merge PR #43)
</td>
<td>
<a href="screeny/sprint-23-29-11/panel-punktu-przed.png">Screen „przed”</a><br>
<a href="screeny/sprint-23-29-11/panel-punktu-udostepnij-po.png">Screen „po”: przycisk Udostępnij</a><br>
<a href="screeny/sprint-23-29-11/panel-punktu-skopiowano-po.png">Screen „po”: stan Skopiowano</a>
</td>
<td>
<a href="../src/udostepnianie.test.ts">Testy udostępniania i schowka</a>
</td>
</tr>

<tr>
<td>
<a href="https://github.com/gryczanm/schron-app/issues/37">#37</a> <b>Pulsujący wybrany punkt na mapie</b>
</td>
<td>norbertniemyjski-crypto - Norbert Niemyjski</td>
<td>
Zadanie na GitHubie, PR
<a href="https://github.com/gryczanm/schron-app/pull/46">#46</a>, komentarz „Po wykonaniu” w issue
</td>
<td>
<b>28.11.2026</b> – założenie zadania<br>
<b>28.11.2026</b> – wykonanie, merge PR-a i wdrożenie na GitHub Pages
</td>
<td>
<a href="https://github.com/gryczanm/schron-app/commit/ba5e15b">ba5e15b</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/1b0f629">1b0f629</a> (merge PR #46)
</td>
<td>
<a href="screeny/sprint-23-29-11/panel-punktu-przed.png">Screen „przed”</a><br>
<a href="screeny/sprint-23-29-11/wybrany-punkt-po.png">Screen „po”: pierścień wokół punktu</a><br>
<a href="screeny/sprint-23-29-11/wybrany-punkt-po.gif">GIF „po”: animacja</a>
</td>
<td>
brak (zmiana wizualna, sprawdzona screenem i GIF-em)
</td>
</tr>

<tr>
<td>
<a href="https://github.com/gryczanm/schron-app/issues/38">#38</a> <b>Ciemny motyw</b>
</td>
<td>Fmoczydlowski - Filip Moczydłowski</td>
<td>
Zadanie na GitHubie, PR
<a href="https://github.com/gryczanm/schron-app/pull/45">#45</a>, komentarz „Po wykonaniu” w issue
</td>
<td>
<b>28.11.2026</b> – założenie zadania<br>
<b>28.11.2026</b> – wykonanie, merge PR-a i wdrożenie na GitHub Pages
</td>
<td>
<a href="https://github.com/gryczanm/schron-app/commit/3a69e30">3a69e30</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/b3a964e">b3a964e</a> (merge PR #45)
</td>
<td>
<a href="screeny/sprint-23-29-11/ciemny-motyw-przed.png">Screen „przed”</a><br>
<a href="screeny/sprint-23-29-11/ciemny-motyw-po.png">Screen „po”: strona główna</a><br>
<a href="screeny/sprint-23-29-11/ciemny-motyw-mapa-po.png">Screen „po”: mapa i panel punktu</a>
</td>
<td>
brak (sam CSS, sprawdzony screenami)
</td>
</tr>

<tr>
<td>
<a href="https://github.com/gryczanm/schron-app/issues/39">#39</a> <b>Animowane statystyki na stronie głównej</b>
</td>
<td>marcelplonarepo - marcelplona</td>
<td>
Zadanie na GitHubie, PR
<a href="https://github.com/gryczanm/schron-app/pull/44">#44</a>, komentarz „Po wykonaniu” w issue
</td>
<td>
<b>28.11.2026</b> – założenie zadania<br>
<b>28.11.2026</b> – wykonanie, merge PR-a i wdrożenie na GitHub Pages
</td>
<td>
<a href="https://github.com/gryczanm/schron-app/commit/ffc7066">ffc7066</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/7243999">7243999</a> (merge PR #44)
</td>
<td>
<a href="screeny/sprint-23-29-11/strona-glowna-przed.png">Screen „przed”</a><br>
<a href="screeny/sprint-23-29-11/strona-glowna-po.png">Screen „po”: pasek udziałów Dostępności</a>
</td>
<td>
<a href="../src/udzialy.test.ts">Testy wyliczania udziałów Dostępności</a>
</td>
</tr>

<tr>
<td>
<a href="https://github.com/gryczanm/schron-app/issues/40">#40</a> <b>Raport wykonania zadań: sprint 23–29.11.2026</b>
</td>
<td>gryczanm - Mateusz Gryczan</td>
<td>
Zadanie na GitHubie, PR
<a href="https://github.com/gryczanm/schron-app/pull/41">#41</a>,
<a href="https://github.com/gryczanm/schron-app/pull/47">#47</a>,
<a href="https://github.com/gryczanm/schron-app/pull/48">#48</a>
</td>
<td>
<b>28.11.2026</b> – sekcja sprintu, wykonawcy z imionami, skład zespołu<br>
<b>28.11.2026</b> – uzupełnienie o PR-y, commity, screeny „po”, testy i daty merge’u<br>
<b>28.11.2026</b> – sprawdzenie z GitHubem, sekcja „Przed i po”, stan wdrożenia
</td>
<td>
<a href="https://github.com/gryczanm/schron-app/commit/c434515">c434515</a> (screeny „przed”)<br>
<a href="https://github.com/gryczanm/schron-app/commit/6aad2b9">6aad2b9</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/ed3600a">ed3600a</a> (merge PR #41)<br>
<a href="https://github.com/gryczanm/schron-app/commit/61071bb">61071bb</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/73a8464">73a8464</a><br>
<a href="https://github.com/gryczanm/schron-app/commit/f484984">f484984</a> (merge PR #47)
</td>
<td><a href="raport-zadan.md">Raport wykonania zadań</a></td>
<td>nie dotyczy</td>
</tr>

</tbody>
</table>

## Przed i po

Zmiany ze sprintu 23–29.11.2026 na screenach. Po lewej stan przed zadaniem, po prawej po merge’u. Opisy pochodzą z komentarzy „Po wykonaniu” w issues.

### #27 Ekran nie gaśnie podczas Prowadzenia

**Wykonawca:** Damian777-programmer - Damian Przedlacki

Podczas Prowadzenia aplikacja trzyma blokadę ekranu (Screen Wake Lock API), więc telefon nie gaśnie w drodze do punktu schronienia i użytkownik nie traci strzałki ani odległości. Po „×” albo Escape blokada jest zwalniana, a bez wsparcia API aplikacja działa jak dotąd.

<table>
<tr><th>Przed</th><th>Po</th></tr>
<tr>
<td><img src="screeny/sprint-23-29-11/prowadzenie-przed.png" width="250"></td>
<td><img src="screeny/sprint-23-29-11/prowadzenie-po.png" width="250"></td>
</tr>
</table>

Na screenie „po” widać konsolę Chrome z aktywną blokadą `'screen'` i przechodzące testy.

### #36 Przycisk „Udostępnij” w panelu punktu

**Wykonawca:** Kasia199797 - Katarzyna Milewska

Panel punktu ma przycisk „Udostępnij”: na telefonie otwiera systemowe okno udostępniania z adresem i linkiem do trasy, a bez Web Share kopiuje je do schowka i pokazuje „Skopiowano”. Adres punktu spotkania da się wysłać rodzinie jednym dotknięciem, bez przepisywania.

<table>
<tr><th>Przed</th><th>Po</th><th>Po (schowek)</th></tr>
<tr>
<td><img src="screeny/sprint-23-29-11/panel-punktu-przed.png" width="250"></td>
<td><img src="screeny/sprint-23-29-11/panel-punktu-udostepnij-po.png" width="250"></td>
<td><img src="screeny/sprint-23-29-11/panel-punktu-skopiowano-po.png" width="250"></td>
</tr>
</table>

### #37 Pulsujący wybrany punkt na mapie

**Wykonawca:** norbertniemyjski-crypto - Norbert Niemyjski

Wybrany punkt ma pierścień w kolorze swojej Dostępności, który co ok. 1,5 s rośnie i znika, więc od razu widać, który punkt jest otwarty, nawet gdy obok leżą inne. Animacja działa tylko wtedy, gdy coś jest wybrane, a przy „ogranicz ruch” pierścień jest statyczny.

<table>
<tr><th>Przed</th><th>Po</th><th>Po (animacja)</th></tr>
<tr>
<td><img src="screeny/sprint-23-29-11/panel-punktu-przed.png" width="250"></td>
<td><img src="screeny/sprint-23-29-11/wybrany-punkt-po.png" width="250"></td>
<td><img src="screeny/sprint-23-29-11/wybrany-punkt-po.gif" width="250"></td>
</tr>
</table>

### #38 Ciemny motyw

**Wykonawca:** Fmoczydlowski - Filip Moczydłowski

Gdy telefon albo komputer jest w trybie ciemnym, strona główna, panele, legenda i przyciski przechodzą na ciemne kolory. Jasny ekran nie oślepia podczas nocnego alarmu, a teksty mają kontrast od 5.5:1 do 14.5:1.

<table>
<tr><th>Przed</th><th>Po</th><th>Po (mapa)</th></tr>
<tr>
<td><img src="screeny/sprint-23-29-11/ciemny-motyw-przed.png" width="250"></td>
<td><img src="screeny/sprint-23-29-11/ciemny-motyw-po.png" width="250"></td>
<td><img src="screeny/sprint-23-29-11/ciemny-motyw-mapa-po.png" width="250"></td>
</tr>
</table>

### #39 Animowane statystyki na stronie głównej

**Wykonawca:** marcelplonarepo - marcelplona

Pod liczbą „Wszystkie” jest pasek proporcji trzech Dostępności (22% / 9% / 69%), więc od razu widać, że większość punktów to „Na żądanie”, czyli zwykle zamknięte. Liczniki po wczytaniu danych narastają od 0 w ok. 1 s, a przy „ogranicz ruch” są od razu końcowe.

<table>
<tr><th>Przed</th><th>Po</th></tr>
<tr>
<td><img src="screeny/sprint-23-29-11/strona-glowna-przed.png" width="250"></td>
<td><img src="screeny/sprint-23-29-11/strona-glowna-po.png" width="250"></td>
</tr>
</table>
