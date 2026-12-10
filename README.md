# Animation Kit

**92 style animacji · 100 klipów · 5 rodzin narzędzi**

Wybierz kadr w galerii, skopiuj kod i użyj go w poleceniu dla agenta, w scenariuszu JSON albo w terminalu. Kod `AD02` otwiera rysunek neuronu, `CA01` animuje własne dane, a `LO38` tworzy planszę w konwencji rysunku technicznego.

[**Pobierz kompletny ZIP z klipami**](https://github.com/dekoder12345/animation-kit-public/releases/download/v1.0.0/animation-kit-1.0.0.zip) · [Katalog 92 stylów](KATALOG.md) · [Galeria z miniaturami](https://github.com/dekoder12345/animation-kit-public/releases/download/v1.0.0/gallery.html) · [Indeks do importu](catalog/index.csv)

![Atlas animacji. Widok galerii z filtrowaniem i kopiowaniem kodów](catalog/atlas.jpg)

## Pierwsze użycie

1. Rozpakuj pełny ZIP i otwórz `gallery.html` w przeglądarce. W trybie lokalnym filmy otwierają się z sąsiedniego folderu `clips`. Wersja z `git clone` zawiera kod, miniatury oraz linki do wszystkich filmów w wydaniu na GitHubie. Pełne wideo jest w załączniku do wydania.
2. Do generowania potrzebujesz Node.js 20 lub nowszego i npm. Dla PNG i wideo zainstaluj Chrome lub Chromium. Do MP4 i MOV potrzebne są także `ffmpeg` i `ffprobe` z obsługą H.264 i ProRes.
3. W katalogu pakietu wykonaj poniższe polecenia. Pierwsze uruchomienie pobiera przypięte zależności z npm. Render odbywa się lokalnie bez kluczy usług.

```sh
npm ci --ignore-scripts --no-audit --no-fund
node cli.mjs list wykres
node cli.mjs show AD02
node cli.mjs render AD02 ../neuron-v1 --html
node cli.mjs render examples/wykres.json ../wykres-v1
node cli.mjs render examples/montaz.json ../montaz-v1
```

Każde polecenie tworzy nowy folder. W nim znajdziesz specyfikację i `result.json` ze ścieżkami wyniku. Dodaj `--still` dla kontrolnego PNG lub `--html` dla interaktywnego podglądu pojedynczej sceny. Sceny łączone dają jeden MP4 oraz osobne projekty. Materiał przygotowano bez dźwięku do ułożenia pod własną narrację.

## Jak poprosić agenta o animację

> Użyj Animation Kit. Zrób 20 sekund w 16:9, 25 kl./s. Zacznij od LO38 z pytaniem „Jak obrót zmienia się w ruch liniowy?”. W AD01 pokaż dokładnie jeden cykl korby i zaznacz moment zmiany kierunku suwaka. Na końcu użyj BR04 z hasłami „Korba”, „Korbowód”, „Suwak”. Sprawdź geometrię, polskie litery oraz klatki na cięciach. Oddaj edytowalny projekt i jeden MP4.

[Przykład z trzema scenami](examples/montaz.json) pokazuje strukturę montażu. Zmiana tematu ilustracji, liczby obrotów lub geometrii wymaga dostosowania rysunku przez agenta. Edycja tytułu zmienia napis w przygotowanej scenie.

| Rodzina | Style | Klipy | Co można generować |
|---|---:|---:|---|
| [AniDoodle](engines/anidoodle/README.md) | 5 | 8 | Natywne rysowanie mechanizmów, nauki, historii, procesów i objaśnień na zdjęciu |
| [Animate](engines/studio/README.md) | 7 | 8 | Wycinanka, kreskowanie, riso, szkicownik, matematyka, piksele, izometria |
| [Claude Animation Skills](engines/studio/README.md) | 6 | 6 | Wykres, trasa, rozłożenie obiektu, minimalistyczna grafika i dwie sceny objaśniające |
| [Brolle](engines/studio/README.md) | 8 | 12 | Liczniki, wykres, mapa, hasła, cena, porównanie i tekst kinetyczny |
| [Lemo Opuscar](engines/lemo/README.md) | 66 | 66 | Plansze od kroniki i rysunku technicznego po akwarelę, pixel RPG i animację interfejsu |

AniDoodle zawiera rdzeń pióra i osiem edytowalnych scen TypeScript. Pozostałe 87 szablonów to nowe interpretacje w Canvas 2D. Pokazują technikę, ruch i sposób użycia. Pełne filmy wzorcowe mogą mieć inne ilustracje, długość, symulacje lub ujęcia 3D. Kod `AN08` wybiera technikę wycinanki z dłuższego filmu. Dla `BR01b` i `BR04b` nagranie w tle pokazuje przykład montażu. Kod z końcówką `a` daje samą nakładkę ProRes 4444 z alfą.

## Podłączenie do Claude lub innego narzędzia

- **Agent pracujący w folderze** ma instrukcję w [AGENTS.md](AGENTS.md), [CLAUDE.md](CLAUDE.md) i lokalny skill [animacje](.claude/skills/animacje/SKILL.md).
- **Klient MCP** może uruchomić `node cli.mjs config`. Wynik zawiera ścieżki dla bieżącego komputera. Scal wpis `mcpServers.animacje` z konfiguracją klienta. Polecenie niczego nie nadpisuje. Po przeprowadzce do innego folderu wygeneruj konfigurację ponownie.
- **Aplikacja bez MCP** może zaimportować [styles.json](catalog/styles.json) i [clips.json](catalog/clips.json) lub wywołać `node cli.mjs list --json`. Moduły ESM eksportują `search`, `resolveStyle` i `generate`, jak w [przykładzie](examples/integracja.mjs).

Serwer stdio udostępnia `list_styles` z opcjonalnym `query`, `show_style` z parametrem `style` i `generate_animation` z obiektem `spec` oraz trybem `mode`. Podgląd HTML jest domyślny dla jednej sceny. Dane poniżej są argumentami ostatniego narzędzia.

```json
{
  "mode": "mp4",
  "spec": {
    "style": "CA01", "duration": 6, "fps": 25, "width": 1080, "height": 1920,
    "title": "Produkcja energii", "subtitle": "Dane przykładowe",
    "labels": ["Styczeń", "Luty", "Marzec"], "values": [12, 15, 32], "unit": "MWh"
  }
}
```

Wyniki MCP trafiają do `~/Movies/Animation Kit/<id>`, opcjonalnie pod `ANIMATION_OUTPUT`. Zdjęcie do AD05 lub AD08 umieść w podkatalogu `inputs` tego katalogu bazowego i podaj samo `"image": "kadr.jpg"`. W CLI ścieżki względne do zdjęć są liczone od bieżącego katalogu. `focus` to para [x,y] w zakresie 0–1. W AniDoodle `labels` jest mapą oryginalnych i nowych napisów, w scenach Canvas tablicą podpisów.

AniDoodle renderuje w 1920 × 1080. W sekwencji polecenie dopasowuje obraz z zachowaniem proporcji i ewentualnymi pasami. W pionowych produkcjach sprawdź wielkość napisów. Parametry `CHROME`, `FFMPEG` i `FFPROBE` mogą wskazać pełne ścieżki programów. Jest to przydatne zwłaszcza w aplikacjach uruchamianych z Docka.

Obsługa MCP opiera się na specyfikacji [transportu stdio](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports), [inicjalizacji](https://modelcontextprotocol.io/specification/2025-06-18/basic/lifecycle) oraz [wywołania narzędzi](https://modelcontextprotocol.io/specification/2025-06-18/server/tools).

## Sprawdzenie instalacji

`npm test` sprawdza spójność katalogu, generowanie HTML, warianty, wywołania MCP oraz ochronę gotowych projektów. `npm run check` uruchamia Chrome, porównuje klatki 87 szablonów, testuje 8 scen AniDoodle i eksportuje krótki MP4 oraz MOV z alfą. Po zmianie danych opisowych uruchom `npm run catalog`. Własne filmy obejrzyj od początku do końca, a dane i twierdzenia naukowe zweryfikuj przed publikacją.

## Autorzy i materiały

- Oryginalny [AniDoodle](https://github.com/alexgreensh/anidoodle) stworzył Alex Greenshpun. Szczegóły zmian, Apache 2.0 i NOTICE są w [module AniDoodle](engines/anidoodle/README.md).
- 34 klipy z rodzin AD, AN, CA i BR pochodzą z wcześniejszych prób montażowych. Wersje fotograficzne w nowej produkcji wymagają własnego zdjęcia. Źródłowe prywatne fotografie pozostają poza kodem.
- 66 filmów LO oraz kadry z tych filmów © LemoLab, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Zastosowano polskie nazwy i wersje 720p bez dźwięku. [Oryginały](https://github.com/lemomo-ai/lemo-opuscar), [podpisy i warunki dodatkowych materiałów](catalog/CREDITS-LemoLab.txt) oraz [licencja MIT wytycznych](engines/lemo/LICENSE-LemoLab.txt). Dołącz właściwe uznanie autorstwa przy ponownym udostępnianiu. Prawa do poszczególnych materiałów źródłowych pozostają przy ich autorach.
- W publicznej galerii filmy są pobierane bezpośrednio z wydania na GitHubie. Przy pierwszym uruchomieniu wybierz „Pliki lokalne”, jeśli masz rozpakowaną pełną paczkę.
