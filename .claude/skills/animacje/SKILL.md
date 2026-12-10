---
name: animacje
description: Dobieraj i generuj rysowane animacje, plansze i infografiki z 92 stylów Animation Kit. Użyj przy wskazaniu kodu z galerii, prośbie o animację AniDoodle lub montaż kilku scen.
argument-hint: "[kod lub opis] [czas, format i dane]"
---

Pracuj z folderu głównego Animation Kit. Wczytaj AGENTS.md i README.md. Zlecenie użytkownika to `$ARGUMENTS`.

1. Znajdź styl przez `node cli.mjs list` i `node cli.mjs show KOD`. Jeżeli klient udostępnia narzędzia MCP, użyj `list_styles` oraz `show_style`.
2. Dopasuj temat, ruch, etykiety, moment wejścia i długość do narracji. Skorzystaj z opisu właściwego silnika w `engines`. Dla zdjęć wybierz AD05 lub AD08, dla nakładek BR01a albo BR04a. Nie zostawiaj demonstracyjnych danych w produkcji.
3. Zapisz własny scenariusz JSON z `style` albo `scenes`. Utwórz podgląd w nowym katalogu przez `node cli.mjs render plik.json ../nowa-wersja --html` lub `generate_animation`. Dostosuj rysunek do tematu w kopii projektu. Zachowaj wcześniejsze wersje.
4. Sprawdź obraz, napisy i prawdziwość danych. Wyrenderuj MP4, a w trybie z alfą MOV. Zweryfikuj liczbę klatek, początek i finał. Oddaj link lub ścieżkę oraz projekt do dalszej edycji.
