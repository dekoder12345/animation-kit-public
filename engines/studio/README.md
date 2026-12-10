# Szablony Canvas do przebitek

W `styles.json` jest 21 identyfikatorów powiązanych z galerią. `render.mjs` tworzy z nich samodzielne strony HTML. Korzystają wyłącznie z przeglądarkowego Canvas 2D. Po otwarciu strona odtwarza zapętloną animację. Pierwsze wywołanie `window.seek(sekundy)` wstrzymuje zegar i rysuje określoną klatkę. Funkcja zwraca element canvas. Do eksportu kolejnych klatek wywołuj ją z czasem `numerKlatki / fps`, licząc od zera.

## Przykład integracji z Node.js

```js
import {writeFileSync} from 'node:fs';
import {makeHTML, styles} from './engines/studio/render.mjs';

console.log(styles.map(style => style.id));
const html = makeHTML('A06', {
  title: 'Dokąd trafia 100 zł?',
  subtitle: 'Przykładowy podział budżetu',
  labels: ['Materiały', 'Praca', 'Transport', 'Opakowanie'],
  values: [50, 32, 11, 7],
  width: 1920, height: 1080, duration: 8, accent: '#cd4426'
});
writeFileSync('budzet.html', html);
```

Wymiary podaje się w pikselach, czas w sekundach. `accent` to kolor CSS. Pola są opcjonalne. Brakujące dane zastępują liczby i opisy demonstracyjne. Przed użyciem w odcinku podmień je na sprawdzone dane. Używaj krótkich tytułów i etykiet. Tekst jest rysowany na płótnie i może być dopasowany do szerokości kadru.

## Pola zależne od sceny

| ID | Co można zmieniać poza tytułem i opisem |
|---|---|
| `cut-paper`, `crosshatch`, `pixel`, `isometric` | Kolor akcentu, proporcje i czas. Obiekty definiują odpowiednio funkcje `garden`, `etching`, `pixel` i `city`. |
| `sketchbook`, `riso` | `labels[0]` opisuje wskazany liść lub zawartość kosza. |
| `math` | `value` ustala kąt końcowy w stopniach. Rzuty i wartości liczbowe wynikają z tego samego kąta. |
| `graph`, `A02` | `values` z co najmniej dwoma punktami, `labels` w odpowiadającej im kolejności, `unit` do bieżącej wartości. |
| `map-route` | Dwa napisy w `labels` dla początku i celu. Ulice są ilustracyjne. |
| `breakdown` | Sześć etykiet od szkła po obudowę. Model przedstawia schemat telefonu. |
| `minimalistic-graphics` | Do pięciu krótkich podpisów stopni w `labels`. |
| `stick-figure`, `zach-d-films` | Sceny grupowego skoku i tunelu przez planetę są zapisane w funkcjach `jump` i `earth`. Do innego tematu zmień ruch i obiekty w tych funkcjach. |
| `A01`, `A05` | `value` i `unit` ustalają wartość i jednostkę. |
| `A03` | `values: [długość1, szerokość1, długość2, szerokość2]` w stopniach geograficznych i dwie etykiety w `labels`. Mapa ma uproszczone kontury. |
| `A04` | Maksymalnie pięć haseł w `labels`. Ujemny element w `values` odwraca kierunek odpowiadającej strzałki. |
| `A06` | Od jednej do ośmiu liczb nieujemnych o dodatniej sumie i ich etykiety. Udziały są obliczane automatycznie. |
| `A07` | Dwie nieujemne wartości, `labels` i wspólna `unit`. Pole figur odpowiada proporcjom wartości. |
| `A08` | Do pięciu fraz w `labels`. Ostatnia zostaje wyróżniona markerem. |

Sceny A01 i A04 przyjmują `transparent: true`. W tym trybie płótno ma kanał alfa. Jego zachowanie w pliku wymaga właściwego formatu wyjściowego, na przykład sekwencji PNG z kanałem alfa.

## Jak powstał ten moduł

To nowe, napisane na potrzeby tej paczki sceny inspirowane przygotowanymi wcześniej przykładami Animate, claude-animation-skills i Brolle. Identyfikatory łączą wzorzec ze sceną generowaną lokalnie. Zmiana tekstu lub danych podmienia napisy i parametry w istniejącym rysunku. Dla nowej ilustracji agent może edytować funkcję sceny. Efekty przestrzenne są rysowane w Canvas 2D. Film referencyjny i nowa scena mogą różnić się geometrią, obiektami, krojem pisma i tempem.

Sam generator działa bez pakietów zewnętrznych. Opcjonalny `node engines/studio/check.mjs` wymaga Playwright i dostępnego Chromium. Zmienna `CHROME` może wskazywać lokalną przeglądarkę. Test otwiera wszystkie sceny w pionie i w poziomie, sprawdza ruch oraz powtarzalność klatki po przewinięciu. Zapisuje próbki PNG w osobnym katalogu tymczasowym.
