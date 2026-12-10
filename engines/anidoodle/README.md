# AniDoodle do rysowanych przebitek

Wybierz jeden z pięciu wariantów albo jeden z trzech wcześniejszych szablonów. Każdy tworzy osobny projekt z edytowalną sceną TypeScript, ustawieniami JSON i rysunkiem wykonywanym przez natywne pióro AniDoodle. Działa bez kont i kluczy. Eksport ma obraz 1920 × 1080 bez ścieżki dźwiękowej.

| Wariant | Zawartość szablonu | Sekundy |
|---|---|---|
| `mechanizm` | Korba, korbowód, prowadnica, suwak oraz wykres położenia wyliczony z tego samego ruchu | 16 |
| `nauka` | Neuron, kolejne elementy budowy i kierunek sygnału | 16 |
| `historia` | Postać pisząca w pracowni, ruch ręki i rekwizyty | 16 |
| `proces` | Od pytania przez źródła i kontrolę aż po poprawkę i wynik | 16 |
| `foto` | Pełne zdjęcie, powiększenie wybranego fragmentu i schemat załamania światła w kropli | 16 |
| `wahadlo-v1` | Dwa wahadła z różną długością nici | 20 |
| `wahadlo-v2` | Rozwinięcie z pomiarem czasu, podpisami i wykresami | 22 |
| `foto-notatki` | Strzałki, obrys i notatki na dostarczonym zdjęciu | 16 |

## Pierwsza animacja

Poniższe polecenia wykonuj z głównego katalogu repozytorium. Potrzebny jest Node.js 20 lub nowszy i npm. Do podglądu HTML wystarczy esbuild z instalacji. Eksport PNG i MP4 korzysta z Chrome lub Chromium przez Playwright. MP4 wymaga także ffmpeg z libx264 i ffprobe dostępnych w PATH.

```sh
npm ci --ignore-scripts --no-audit --no-fund --prefix engines/anidoodle
node engines/anidoodle/run.mjs list
node engines/anidoodle/run.mjs create mechanizm ../moja-korba --seconds 16 --fps 30
node engines/anidoodle/run.mjs html ../moja-korba
node engines/anidoodle/run.mjs still ../moja-korba --frame 330
node engines/anidoodle/run.mjs render ../moja-korba
```

W razie potrzeby ustaw `CHROME` na pełną ścieżkę do wykonywalnego pliku przeglądarki. Adapter rozpoznaje także systemowe Google Chrome na macOS, Chromium na Linuxie i przeglądarkę z pamięci Playwright. Programy do kodowania mają opcjonalne zmienne `FFMPEG` i `FFPROBE`.

Projekt musi powstać w nowym katalogu. Kolejne wywołania `html`, `still` i `render` przebudowują pliki w jego folderze `out`. Gotowy podgląd `out/preview.html` otwiera się offline, a kliknięcie lub spacja wstrzymuje i wznawia odtwarzanie. Pozostałe wyniki to `out/still.png`, `out/film.mp4` oraz `out/report.json`. Wskazanie `--frame` jest liczone od zera w docelowym klatkażu.

## Dostosowanie do narracji

- Zacznij od krótkiego storyboardu. Ustal, co ma być widoczne, gdy w narracji pada konkretne słowo. Wybierając `auto` na poziomie briefu, agent sam przekłada temat na któryś z wariantów z tabeli.
- W `settings.json` zmień wartości po prawej stronie w `labels`. Klucze to oryginalne napisy. Dłuższe zamienniki są automatycznie zmniejszane do pierwotnej szerokości. Sprawdź czytelność i w razie potrzeby podziel tekst w `scene.ts`. Polskie litery są obsługiwane. Własne znaki można dorysować w `drafting.ts`.
- Zmień `seconds` i `fps`, aby dopasować czas całej sekwencji i klatkaż do projektu. Kolejne klatki są liczone z rysunku. Do precyzyjnego zgrania ze słowami edytuj osobne czasy wejść w `scene.ts`. Nowy temat lub nowa geometria wymagają zmiany samego rysunku w tym module. Wspólne funkcje dla procesu i fotografii są w `studyKit.ts`.
- Podstaw zdjęcie przez `node engines/anidoodle/run.mjs create foto ../optyka --image /sciezka/zdjecie.jpg`. Oba szablony fotograficzne wymagają własnego JPEG, PNG lub WebP. Plik zostaje skopiowany do projektu, a w HTML osadzony w całości. W `focus` wpisz [x,y] z zakresu 0–1, licząc od lewego górnego rogu obrazu. Punkt przesuwa pierwsze wyróżnienie, a w `foto` też okno powiększenia. Przykładowe objaśnienia dotyczą tęczy. Dla innego motywu zmień tekst, współrzędne pozostałych strzałek i schemat w `scene.ts`. Szablony zachowują proporcje zdjęcia. Nie wykonują automatycznego śledzenia ruchu.
- Przed eksportem sprawdź klatki z trudnymi detalami i skrajnymi pozycjami. `render` sprawdza powtarzalność klatki, liczbę klatek, rozdzielczość, H.264, BT.709 i brak audio. Obejrzyj gotowy film, zwłaszcza po zmianie czasu, opisu lub obrazu. Zawartość techniczna i naukowa wymaga weryfikacji przy każdej adaptacji.

## Pochodzenie i zakres

Oryginalny rdzeń rysowania pochodzi z [AniDoodle 0.10.1](https://github.com/alexgreensh/anidoodle/tree/4ae27d2c281fcfd01bce87ab13dc5ad4df81a795/skills/anidoodle/engine/src/canvas-core) Alexa Greenshpuna. Zachowane są [licencja Apache 2.0](native/LICENSE) i [informacja o autorstwie](native/NOTICE). `native/core.ts` jest oryginalnym modułem pióra. W `native/drafting.ts` dodano podmiany napisów, a w `native/film.ts` pozostawiono moduły osi czasu, kontroli i rysowania potrzebne tym scenom. Kopie licencji i informacji o autorstwie trafiają do każdego projektu i podglądu HTML.

Osiem szablonów pochodzi z naszych prób AniDoodle. Warstwa podglądu, adapter CLI i obsługa zdjęć są przystosowane do tego pakietu. Pełne narzędzia 3D, dodatkowe paczki zasobów oraz opcjonalne moduły zewnętrznych usług z repozytorium autora nie są tu potrzebne. Kod projektu i fotografie pozostawiaj w swoim katalogu roboczym poza repozytorium narzędzi.

## Sprawdzone działanie

W czystej kopii instalacja z lockfile bez skryptów npm odtworzyła zależności. Wszystkie osiem szablonów wygenerowało powtarzalne kadry i podglądy HTML. W próbach foto za wejście posłużył rysunek testowy. Skrócony render mechanizmu przeszedł pełne dekodowanie MP4 przy 24 kl./s, 48 klatkach i rozdzielczości 1920 × 1080. Próba odbyła się na macOS arm64. Dla całości nie uruchamiano pełnych testów dostawy z nadrzędnego repozytorium AniDoodle.
