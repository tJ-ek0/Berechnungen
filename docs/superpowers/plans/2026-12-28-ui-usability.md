# UI- und Usability-Paket — Umsetzungsplan

**Spec:** docs/superpowers/specs/2026-12-28-ui-usability-design.md
**Rahmen:** reines HTML/CSS/JS, kein Build; jeder Schritt endet mit `node tests/*.js`.

- [x] 1. Zahlenformat: `formatDE(zahl, stellen)`, `dezimalKomma(text)`, `parseZahlDE(text)` in shared.js; alle Anzeigestellen umstellen; Vergleich aller Seiten alt/neu (Ziffernfolgen identisch).
- [x] 2. Suche: `toolSuche(tools, query)` in shared.js, Test tests/shared_test.js.
- [x] 3. Service Worker: Cache-Schlüssel ohne Query, Version erhöhen.
- [x] 4. Tastenkürzel.
- [x] 5. Startseite.
- [x] 6. Tool-Seiten: Knopfzeile, Infotext, Ergebnisleiste, 16px, Überbreiten.
- [x] 7. Browserprüfung aller Seiten (Handy/Desktop, hell/dunkel), README/TODO.

**Worauf achten:** Tausenderpunkte (12.000) dürfen nicht zu 12,000 werden; negative Zahlen und Exponentialschreibweise; Suche ohne Treffer; gespeicherter alter Zustand (Gruppenansicht); Seiten ohne Infotext oder Ergebnis.
