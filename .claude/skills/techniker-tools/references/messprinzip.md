# Messprinzip-Seiten

## Aufbau einer Seite

1. Hauptanimation mit Hinweis, was vereinfacht, vergrößert oder angenommen ist
2. Kernsatz, danach vier bis fünf Schritte mit je einer kleinen Animation, vom Alltagsbild zum Messsignal
3. Ablauf der Messung, Formel mit Rechenbeispiel, „Genauer betrachtet“
4. Stärken, Grenzen, Tipps für die Anlage, Quellen

## Woher die Seiten kommen

- **Aus `scripts/daten.py` gebaut:** Vibronik, Hydrostatik, Druck, Temperatur, pH, Leitfaehigkeit, Sauerstoff, Truebung, Radiometrie, Konduktiv, Lot. Text in `daten.py` ändern, dann `bau.py` starten.
- **Direkt im HTML gepflegt:** Coriolis, MID, Vortex, Thermisch, Ultraschall_Durchfluss, Radar, Gefuehrtes_Radar, Ultraschall_Fuellstand, Kapazitiv. `Prinzip_Kapazitiv.html` liefert Kopf und Fuß der gebauten Seiten. Nach Änderungen daran ebenfalls `bau.py` starten.

Vor dem Bauen `bau.py --pruefen` ausführen. Weicht eine Seite schon vorher ab, wurde sie von Hand geändert: Änderung erst nach `daten.py` übernehmen.

## Neue Seite

1. Eintrag `s(...)` in `daten.py` nach dem Muster der vorhandenen. Reihenfolge der Angaben: Kopfzeile der Funktion `s`.
2. Bühnen zeichnen, siehe unten. Heißt die Hauptbühne anders als die Seiten-ID, in `HAUPT` in `bau.py` eintragen. Bühnen aus `messprinzip-analyse.js` brauchen die ID in `ANA`.
3. `bau.py` starten. Es meldet die Seite in Startseite, Suche, Prüfstand-Hinweis, Offline-Liste und README an.
4. `CACHE` in `sw.js` hochzählen und Sollwerte in `SOLL` und `SCHRITTE` in `tests/prinzip_test.js` ergänzen.
5. Quelle in `quellen.md` eintragen.

## Bühnen

| Datei | Inhalt |
|---|---|
| `messprinzip.js` | Grundfunktionen, Hauptbühnen der neun älteren Seiten |
| `messprinzip-schritte.js` | deren Schritt-Bühnen |
| `messprinzip-weitere.js` | Vibronik, Hydrostatik, Druck, Temperatur, Radiometrie, Konduktiv, Lot |
| `messprinzip-analyse.js` | pH, Leitfähigkeit, Sauerstoff, Trübung |

Eine Bühne ist ein Eintrag in `PRINZIPIEN`: `regler` (Schieber oder Auswahl) und `bau(svg)`. `bau` zeichnet einmal und gibt eine Funktion `(dt, w)` zurück, die pro Bild bewegt und die Anzeigen als `[[Name, Wert], …]` liefert. `dt` ist 0, wenn nur ein Regler bewegt wurde. Die Zeichenfläche ist 640 × 364. Farben aus `MP` nehmen, Zahlen mit `mpDe` ausgeben und vorhandene Helfer (`mpText`, `mpTank`, `mpDiagramm` …) nutzen.

Bei Animationen gilt:

- Bewegungsrichtung, Vorzeichen und Reihenfolge müssen physikalisch stimmen, auch bei Übertreibung. Übertreibung im Hinweis nennen.
- Coriolis: gebogene Rohre, rund und sauber gezeichnet, nicht eckig.
- MID: positive und negative Ladungen kommen gemischt an und trennen sich deutlich sichtbar, ruhig übertrieben.
- Vortex: Das Paddel bewegt sich seitlich hin und her, es dreht sich nicht.
- Ultraschall-Durchfluss: Zahl der Traversen bleibt einstellbar.
- Radar: Der Vergleich von FMCW und Laufzeit bleibt erhalten.

`reglerstellungen.js` sucht nach Wörtern wie „null“. Meldet es eine Bühne, erst prüfen, ob das Wort nur im Text steht.
