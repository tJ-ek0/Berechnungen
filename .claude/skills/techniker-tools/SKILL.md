---
name: techniker-tools
description: Regeln, Abläufe und Prüfskripte für die Website „Techniker Berechnungstools“ in diesem Repository (HTML, CSS und JavaScript ohne Build). Immer verwenden, wenn hier ein Rechner, eine Messprinzip-Seite, eine Animation, Fachtexte, Gerätewerte, DK-Werte, die Startseite oder der Offline-Speicher geändert, neu angelegt, fachlich geprüft, getestet oder für einen Pull Request vorbereitet werden, auch wenn der Skill nicht genannt wird.
---

# Techniker-Tools

Statische Website mit Rechnern und Erklärseiten für Messtechniker. Techniker verlassen sich vor Ort auf die Zahlen, oft am Handy und ohne Netz. Ein falscher Wert ist deshalb schlimmer als ein fehlender.

## Zahlen und Quellen

- Gerätewerte nur aus offiziellen Unterlagen von Endress+Hauser übernehmen, meist TI oder BA. Suchtreffer und Zusammenfassungen genügen nicht: PDF laden, `pdftotext -layout` ausführen und die Stelle im Zusammenhang lesen. Fußnoten und Tabellen ändern oft die Aussage („bis zum 40-Fachen“ gilt nur für den kleinsten Sensor).
- Grenzwerte nicht zusammenfassen, wenn sie voneinander abhängen, etwa Druck und Temperatur. Werte einer Animation sollen zu demselben Gerät passen.
- Findet sich keine Quelle, den Wert auf der Seite als Beispiel, angenommen oder schematisch kennzeichnen und im Abschlussbericht nennen. Allgemeine Faustregeln nicht einem Datenblatt zuschreiben.
- DK-Werte nur aus der offiziellen E+H-Tabelle ergänzen. Die vorhandene Tabelle bleibt vollständig.
- Quellen als reinen Text angeben (Dokumentnummer und Gerät). Keine Links auf E+H-Dokumente, Wikipedia-Links sind in Ordnung.
- Das Repository ist öffentlich: keine internen Unterlagen, Kundendaten oder Angaben zu Personen aufnehmen.

Offene Punkte stehen in `TODO.md` im Hauptordner. Erledigtes dort abhaken.

Welche Unterlage zu welcher Seite gehört und was unbelegt ist, steht in `references/quellen.md`. Vor jeder fachlichen Änderung dort nachsehen.

## Sprache und Gestaltung

- Deutsch, Anrede „du“, kurze Sätze, Fachwort beim ersten Mal erklären. Genau bleiben: vereinfachen ja, verkürzen nein.
- Komma als Dezimalzeichen, Leerzeichen vor der Einheit.
- Ähnlich wirkende Rechner bleiben getrennt, weil sie verschiedene Aufgaben haben.
- Alles muss bei 390 px Breite ohne Überlappung und seitliches Scrollen funktionieren.

## Messprinzip-Seiten

Vor Arbeiten an `Prinzip_*.html` oder `messprinzip*.js` die Datei `references/messprinzip.md` lesen. Elf der Seiten werden aus `scripts/daten.py` gebaut. Wer dort nur das HTML ändert, verliert die Änderung beim nächsten Bau.

## Prüfen

Playwright muss auffindbar sein: `export NODE_PATH="$(npm root -g)"`. Alle Befehle aus dem Hauptordner:

| Zweck | Befehl |
|---|---|
| Alle Tests, vor jedem Pull Request | `python3 .claude/skills/techniker-tools/scripts/alle.py` |
| Texte auf Handybreite | `node .claude/skills/techniker-tools/scripts/handybreite.js Radar Druck` |
| Alle Reglerstellungen, ungültige Zahlen | `node .claude/skills/techniker-tools/scripts/reglerstellungen.js Radar Druck` |
| Bühne zu drei Zeitpunkten als Bild | `node .claude/skills/techniker-tools/scripts/buehne.js bild1 us_fuellstand:h=60` |
| Reiner Text zum Gegenlesen | `python3 .claude/skills/techniker-tools/scripts/text.py Radar` |
| Passen Seiten und `daten.py` zusammen? | `python3 .claude/skills/techniker-tools/scripts/bau.py --pruefen` |

Seitennamen ohne `Prinzip_` und `.html`. Bilder landen im temporären Ordner, der Pfad wird ausgegeben. Animationen immer selbst ansehen, denn die Tests erkennen keine falsche Bewegungsrichtung.

Neue Rechenergebnisse mit einem von Hand gerechneten Sollwert in den Tests absichern, nicht mit dem Ergebnis des eigenen Codes.

## Veröffentlichen

1. Enthält die Änderung neue Dateien, diese in `CORE` in `sw.js` aufnehmen und dort `CACHE` hochzählen. Der Stand muss höher sein als auf `main`, sonst sehen Handys die alte Fassung.
2. Auf einem eigenen Zweig arbeiten. Pull Request nur auf ausdrücklichen Wunsch erstellen, nie selbst zusammenführen.
3. Im Bericht ehrlich trennen: bestätigt, korrigiert, nicht belegt, nicht getestet (zum Beispiel echtes Handy).
