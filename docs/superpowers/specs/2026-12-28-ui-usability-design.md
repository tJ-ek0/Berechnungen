# UI- und Usability-Paket — Design

**Ziel:** Servicetechniker kommen vor Ort, oft am Handy, schnell zum richtigen Wert.
**Freigabe:** vom Nutzer im Chat freigegeben („Paket umsetzen“).

## Fehler
1. Ergebnisse durchgehend mit Dezimalkomma. Formatiert wird an der Quelle, nicht nachträglich.
2. Suche: Wortreihenfolge egal, ae/ä und ss/ß gleichwertig, Fachbegriffe (Pegel, psi, PT100) als Stichwörter. Startseite und Strg+K nutzen dieselbe Suche.
3. Links mit Werten funktionieren offline.
4. Kein Tool ist am Handy breiter als der Bildschirm.
5. Eingabefelder am Handy 16px (kein Zoom auf iPhones).
6. Strg+C kopiert markierten Text; Esc fragt vor dem Zurücksetzen.

## Startseite
Suche oben, dann Favoriten und zuletzt benutzt, dann alle Tools je genau einer Kategorie in kompakten Zeilen. Beim Suchen eine nach Relevanz sortierte Trefferliste. Kategorien als Filter.

## Tool-Seiten
Kompakte Knopfzeile, Infotext eingeklappt, am Handy eine Ergebnisleiste unter dem Kopf, solange das passende Ergebnis nicht zu sehen ist.

## Bleibt gleich
Formeln, Farben, Hell/Dunkel, gespeicherte Favoriten und Reihenfolge, bestehende Links, CSV-Exportformat.

## Ansätze
- **Gewählt:** gezielter Umbau in shared.js/style.css/index.html.
- Nur Fehler beheben: weniger Aufwand, Startseite bleibt lang.
- Neuentwurf: hohes Risiko, wenig Nutzen.
