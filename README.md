# Impostor

Imprezowa gra na jeden telefon (Android). Wszyscy dostają to samo tajne słowo, oprócz impostora. Gracze po kolei mówią skojarzenia, dyskutują i głosują, kto nie zna słowa.

## Pobierz na telefon

**[⬇ Pobierz Impostor.apk](https://github.com/zerozgrania/impostor/releases/latest/download/Impostor.apk)**

Otwórz link na telefonie, pobierz plik i zainstaluj (Android zapyta o zgodę na instalację z nieznanego źródła). Gra sama sprawdza przy starcie, czy jest nowa wersja, i pozwala ją zainstalować jednym przyciskiem.

Wszystkie wersje i listy zmian: [Wydania](https://github.com/zerozgrania/impostor/releases).

## Struktura

- `www/`: cała gra (HTML, CSS, JS).
  - `js/words.js`: baza słów. Format: `'Słowo|Podpowiedź dla impostora'`.
  - `js/app.js`: logika gry i sprawdzanie aktualizacji.
  - `css/style.css`: wygląd.
- `android/`: projekt Androida (Capacitor). `UpdaterPlugin.java` pobiera i instaluje aktualizacje.
- `version.json`: numer wersji i lista zmian kolejnego wydania.
- `release.ps1`: buduje podpisane APK i publikuje wydanie na GitHubie.
- `tools/make_icons.py`: generuje ikonę i ekran startowy.
- `keys/`: klucz podpisu (poza repozytorium). **Zrób kopię zapasową!** Bez niego telefony nie przyjmą kolejnych aktualizacji.

## Podgląd w przeglądarce

```powershell
npm run serve
```

Potem otwórz http://localhost:5173.

## Wydanie nowej wersji

1. W `version.json` podbij `version` (np. `1.1.0`) i `code` (o 1), a w `notes` wpisz listę zmian.
2. Uruchom:

```powershell
powershell -ExecutionPolicy Bypass -File .\release.ps1
```
