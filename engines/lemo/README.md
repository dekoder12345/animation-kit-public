# Lemo Opuscar · 66 stylów

Wybierz identyfikator z `styles.json`. Pole `description` opisuje wygląd, `use` podpowiada, kiedy sięgnąć po dany styl, a `direction` określa kolejność ruchu i sposób prowadzenia widza. Kolejność `number` jest zgodna z galerią. Do integracji używaj stałego `id`.

## Tworzenie planszy

Własny moduł `render.mjs` tworzy animowane plansze 2D w Canvas. Każdy styl ma swoją ilustrację, paletę i ruch. Układ kadru dopasowuje się do poziomu, kwadratu i pionu. Dla formatów przestrzennych powstaje graficzne studium perspektywy, światła albo warstw. Pełne filmy w galerii pokazują rozwiązania zastosowane przez LemoLab w dużych produkcjach.

W katalogu głównym repo można zapisać poniższy przykład jako `plansza.mjs`, a następnie wykonać `node plansza.mjs`. Do utworzenia HTML wystarcza Node. Plik można otworzyć lokalnie bez serwera.

```js
import {writeFileSync} from 'node:fs'
import {makeHTML} from './engines/lemo/render.mjs'

const html = makeHTML('blueprint', {
  title: 'Skąd bierze się ruch?',
  subtitle: 'Obserwuj punkt styku obu kół.',
  width: 1920, height: 1080, duration: 8, accent: '#ff8961'
})
writeFileSync('plansza.html', html)
```

Odtwarzacz uruchamia się automatycznie. Przy systemowym ograniczeniu ruchu pokazuje przykładowy kadr. Wywołanie `window.seek(2.5)` zatrzymuje odtwarzanie i rysuje dokładną klatkę z czasu 2,5 s. Każde kolejne wywołanie ustawia bezwzględny czas w sekundach.

- `title` i `subtitle` określają tekst. Krótkie zdanie lub pytanie daje czytelniejszy wynik niż długi akapit.
- `value` wyróżnia liczbę, jednostkę lub krótkie hasło. Podaj je jako tekst, jeżeli ma zawierać jednostkę.
- `accent` przyjmuje kolor w zapisie `#RRGGBB`.
- W `dataviz` pole `values` tworzy wykres liniowy. W `iso-infographic` wysokości brył odpowiadają wielkościom bezwzględnym. W obu szablonach warto podać tablicę `labels` z krótkimi nazwami.
- W `game-show` cztery warianty odpowiedzi pobierane są z `labels`. Podświetlany jest drugi wariant. Dopasuj kolejność do treści pytania.
- Bez własnych danych grafika prezentuje przykładowe wartości. Przed użyciem w materiale dokumentalnym zastąp je zweryfikowanymi danymi. Tła, dokumenty i mapy w planszach są ilustracjami.

## Tworzenie dłuższej sceny

1. Wybierz styl po `id`. Porównaj pomysł ze wskazówkami `direction` i rozpisz działanie pasujące do własnej narracji.
2. W polu `source` znajdziesz dokładną kartę wizualną tego stylu z przypiętej rewizji. Sprawdź opis techniki, zachowanie kamery i sposób używania koloru. Przy własnych ujęciach lub danych zachowaj ich znaczenie i proporcje.
3. Dostosuj odpowiednią gałąź funkcji `art(t,p)` w kopii projektu. Zmienna `t` oznacza czas w sekundach, `p` postęp od 0 do 1. Obszar ilustracji mierzy 640 × 540 jednostek i jest skalowany do rozdzielczości docelowej. Podpisy umieszczane są w osobnej części kompozycji.
4. Sprawdź klatki przy wejściu, w kulminacji i na końcu. Przed oddaniem sprawdź polskie znaki oraz synchronizację z konkretnymi słowami narracji.

## Pochodzenie i zakres praw

Katalog odnosi się do [LemoLab / Lemo Opuscar](https://github.com/lemomo-ai/lemo-opuscar/tree/9eb7739a0fca4c6990fe966cb8b87b1930f7193a). Kod i dokumentacja biblioteki są na licencji MIT, zachowanej w pliku [LICENSE-LemoLab.txt](LICENSE-LemoLab.txt). Polskie karty i lokalny odtwarzacz zostały przygotowane dla tej paczki. Odtwarzacz rysuje własne ilustracje, nie pobiera oryginalnych filmów ani zasobów.

Każdy rekord podaje oficjalny adres filmu (`demo_url`), tytuł referencyjny, przykładowy czas klatki oraz odsyłacz do podpisów autorów (`credits_url`). [Autor określa licencję filmów i ich kadrów jako CC BY 4.0](https://github.com/lemomo-ai/lemo-opuscar/blob/9eb7739a0fca4c6990fe966cb8b87b1930f7193a/README.md#licence), z osobnymi warunkami dla składników innych autorów. Sześć narracji wyłączono z tej licencji. Są to `chalkboard`, `circuit-board`, `desktop-flythrough`, `isometric-picture-book`, `printed-long-take` i `news-package`. Galeria wykorzystuje wersje obrazu 720p bez ścieżek dźwiękowych. Przy dalszym przekazywaniu referencji zachowaj podpis LemoLab, link do źródła, [licencję](https://creativecommons.org/licenses/by/4.0/), informację o zmianach oraz podpisy odpowiedniego filmu.
