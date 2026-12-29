# Quellen der Messprinzip-Seiten

Zuletzt abgeglichen im Dezember 2026. Die Unterlagen liegen auf dem Dokumentenserver von Endress+Hauser und sind über die Dokumentnummer zu finden. Vor einer Änderung die neueste Ausgabe nehmen.

| Seite | Unterlagen |
|---|---|
| Coriolis | TI102D, Promass 80M/83M |
| Druck | TI00436P, Cerabar M PMC51 und PMP51 |
| Gefuehrtes_Radar | TI01001F, Levelflex FMP51/52/54 |
| Hydrostatik | TI00436P, Cerabar M |
| Kapazitiv | TI00401F, Liquicap M |
| Konduktiv | TI00375F, Liquipoint T FTW31 und FTW32 |
| Leitfaehigkeit | TI00085C, Condumax CLS21D, TI00182C, Indumax CLS50D, BA00401C, Smartec CLD134, BA01245C, Memosens-Eingänge, CP01313C sowie IMEKO World Congress 2015, Beitrag TC13-267 |
| Lot | TI00395F, Silopilot FMM50 |
| MID | TI048D, Promag 50H/53H |
| pH | TI00028C, Orbisint CPS11D |
| Radar | TI01683F, Micropilot FMR60B, und TI01001F, Levelflex |
| Radiometrie | TI01462F und BA01966F, Gammapilot FMG50 |
| Sauerstoff | BA00460C, Oxymax COS61D |
| Temperatur | TI01411T, iTHERM TS211, und TI01446T, iTHERM TM101 |
| Thermisch | TI01501D, t-mass I 300 |
| Truebung | BA01275C, Turbimax CUS52D, BA00461C, Turbimax CUS51D, und Analytik Jena, Applikationsschrift zu DIN EN ISO 7027-1 |
| Ultraschall_Durchfluss | TI00105D, Prosonic Flow 91W |
| Ultraschall_Fuellstand | TI00365F, Prosonic M |
| Vibronik | TI01403F, Liquiphant FTL51B, BA335F, Dichterechner FML621 mit Liquiphant M Dichte, und Texas Instruments SLAAE63 |
| Vortex | TI01333D, Prowirl F 200 |

## Fehlercodes, Inbetriebnahme und Einlaufstrecken

Die Unterlage je Gerät steht in den Daten selbst: `eh-codes.js` (Feld `quelle`), `eh-inbetriebnahme.js` (Feld `quelle`) und `Einbaulaengen.html` (Objekt `GERAETE`).

Codes des Promag P 300: Stand ist die deutsche Ausgabe BA01393D/06/DE/05.22. Die ältere Ausgabe 04.19 weicht bei 143, 302 und 599 ab.

Welche Einträge der drei Seiten zum selben Gerät gehören, steht in `eh-geraete.js`. Daraus entstehen die Knöpfe zwischen den Seiten.

- Dieselbe Diagnosenummer bedeutet je Gerät etwas anderes. Texte deshalb nur innerhalb einer Gerätefamilie teilen.
- Einlaufstrecken: „kein Wert“ bleibt `null`. Nie von einem anderen Gerät übernehmen.
- Prowirl: Bei der Erweiterung kommt 8 × h dazu, h ist die Stufe an der Rohrwand.
- t-mass: Der zusätzliche Messfehler ist aus einem Diagramm abgelesen und nur ein Anhaltswert.
- Deltabar PMD75B: Beim Befüllen bleibt das Ausgleichsventil laut Anleitung geschlossen.
- Liquicap M: Stand ist die deutsche Ausgabe BA00298F/00/DE/14.17.
- Deutsche Ausgaben, mit denen Checklisten und Menünamen geprüft sind: BA00237F 13.12, BA00382P 21.22, BA01001F 22.20, BA01393D 05.22, BA01894F 05.23, BA01993D 03.23, BA02247F 06.25. Beim Levelflex gibt es englisch schon 25.24, die Codes sind gleich.
- Neueste deutsche Ausgaben finden: Produktseite auf www.de.endress.com, dort stehen die Dateinamen (zum Beispiel BA02247FDE_0625-00). Die Websuche kennt sie oft nicht.
- Abhilfen: Mit den Anleitungen verglichen sind alle Geräte mit Nummern. Gleiche Nummer heißt nicht gleiche Abhilfe, Unterschiede stehen in `EH_AUSNAHMEN`.
- Eigene Hinweise, weil die Anleitung nur die Meldung nennt: Prosonic S FMU90 A100, A117, A511, W521, E661, W692 und W693.
- Widersprüche der Anleitungen: Liquicap 420 und 430 sind deutsch A und W, englisch umgekehrt. A1682 steht nur in der englischen Ausgabe. Promass 842 heißt „unterschritten“, die Abhilfe sagt „reduzieren“. Cerabar M M515 verlangt deutsch einen Reset, englisch einen Neustart.
- Prosonic M: Die deutsche Ausgabe schreibt E281 und E661, die englische A281 und A661. Beide sind eingetragen.
- Bei Widerspruch gilt die neuere Ausgabe. Beispiel FMR60B: PVDF-Antenne 40 mm früher 50 Nm, seit 05.24 nur noch 30 Nm. Die Vor-Ort-Justierung beim t-mass steht erst in 03.23.
- FMR60B: Es gibt zwei Antennen mit 40 mm (PVDF und PEEK) mit verschiedenen Stutzenhöhen und Drehmomenten.
- Deltatop: Tabelle der Einlaufstrecken auch mit BA368P/00/de/07.08 verglichen, alle Werte gleich.
- Levelflex: Ein befestigtes Seil muss mindestens 10 mm je Meter durchhängen, nie „straff“ schreiben.
- Checklisten, nicht aus den Anleitungen und deshalb mit „Praxistipp“ gekennzeichnet, unter anderem: Strom mit 4, 12 und 20 mA simulieren, Anzeige bei Stillstand prüfen, Strahlenschutzbeauftragter beim FMG50 (dort als Pflicht statt als Praxistipp gekennzeichnet) und der Hinweis zum Luftdruck bei Absolutdruckgeräten.
- FTW31: „Rote LED blinkt bei bedeckter Sonde, Empfindlichkeit zu hoch“ steht in TI00375F.
- FMR60B, Stutzenhöhen und Schlüsselweiten: BA02247F 06.25, Kapitel 5.3. Dort steht einmal „1000 mm (24 in)“, die Zollangabe ist ein Druckfehler.

## Behälterzeichnung (`Tankinhalt.html`)

- Levelflex, Sperrbereich oben ab Werk: Koax 0 mm, Stab und Seil bis 8 m 200 mm, darüber 0,025 × Sondenlänge. TI01001F (FMP51/52/54), TI01003F 28.24 (FMP55), TI01004F 23.20 (FMP56/57).
- Sperrbereich unten: nur beim Seil belegt, 250 mm bei DK unter 7. Die Seite nimmt beim Seil immer 250 mm, das ist die sichere Seite. Bei Stab und Koax nennt das Datenblatt nur einen größeren Messfehler am Sondenende.
- Widerspruch: BA01001F nennt für den FMP55 und für das Anwendungspaket Trennschicht 100 mm, TI01003F nennt für den FMP55 200 mm. Die Seite folgt dem Datenblatt des Geräts.
- Bodenabstand: Seil über 150 mm, Stab und Koax über 10 mm (BA01001F, TI01004F). Beim FMP55 gelten 10 mm für alle Sonden (TI01003F).
- Einsatz: FMP55 Trennschicht, FMP56 Schüttgut (nur Seil). „Beheizbar“ beim FMP54 war nicht belegt und ist entfernt.

## Fehlersuche nach Symptom

- Daten in `eh-fehlersuche.js`, Unterlage je Gerät wie bei den Fehlercodes. Ohne Kennzeichen: Tabelle zur Störungsbehebung. `k`: anderes Kapitel derselben Anleitung, Zuordnung zum Symptom ist von uns. `p`: Praxistipp.
- Bei Durchflussgeräten kennt die Tabelle nur „Gerät misst falsch“. „Springt“, „zeigt null“ und „zeigt Durchfluss bei Stillstand“ sind deshalb eigene Zuordnungen.
- Prosonic Flow W 400: Die Tabelle nennt Elektroden- und Spulenkabel, vermutlich vom Promag übernommen. Bei uns steht „Kabel zu den Sensoren“.
- Noch ohne Symptomliste: Druck, Temperatur, Analyse, Liquicap, Gammapilot, Silopilot und die Grenzschalter.

## Impulsausgang

- Impulsbreite ab Werk 100 ms: BA01393D, BA01063D, Promass F 300, BA01686D und Prosonic Flow P 500. Bei t-mass und Prosonic Flow W 400 nennt die Anleitung keinen Wert, der Doppelimpulsausgang steht auf 0,5 ms.
- Höchste Impulsrate: 10 000 pro Sekunde, beim Prowirl nur 100 (BA01686D) und mindestens 5 ms Impulsbreite.
- Pause so lang wie der Impuls ist unsere Annahme. Sie passt zu den Grenzen der Anleitungen (0,05 ms und 10 000, 5 ms und 100).
- Werte für den SPS-Eingang (100, 0,5 und 0,05 ms) sind Beispiele ohne Quelle, auf der Seite so genannt.

## pH-Steilheit

- Nernst-Steigung −59,16 mV/pH bei 25 °C, Warngrenzen ab Werk 35,16 mV/pH sowie pH 6,00 und 8,00, Ursachen bei fehlender Steilheit: BA01245C.
- Nicht belegt: Bewertung 95 bis 105 % und 85 % sowie ±15 und ±30 mV (Richtwerte), Warnung bei weniger als 1 pH Abstand (eigene Grenze).
- Ob der Messumformer die Steilheit immer auf 25 °C bezieht, steht dort nicht eindeutig. Deshalb bleibt die Temperatur einstellbar.

## CSV-Tools

- Einlesen für beide Seiten in `csv-lesen.js`, Prüfungen in `tests/csv_test.js`.
- Nicht belegt: feste Spalten beim MultiRecorder (5 Massendurchfluss kg/s, 6 Dichte g/l, 11 Temperatur °C). Auf der Seite als angenommen gekennzeichnet, eine echte Datei fehlt.
- Eigene Festlegung: Lücke ab dem 5-Fachen des üblichen Abstands.

## Hüllkurven-Viewer

- Format .curves aus einer echten Datei vom Levelflex FMP55 abgeleitet (Dateiversion 1.00.02, Beschreibung 1.3). Die Datei gehört dem Nutzer und bleibt aus dem Repository, Tests bauen eine eigene.
- Aufbau: ZIP mit `Content/SequentialRecords/RecordN/Record.xml` (Marken, Werte) und `Curves.xml` (Punkte als Hex, je 4 Byte Float Little Endian, Distanz und Amplitude), dazu `ECDescription.xml` mit deutschen Namen.
- Belegt an der Datei: Differenzkurve = Hüllkurve − Map (Abweichung höchstens 2 mV), Anfang und Ende stimmen mit XMin und XMax überein.
- Auswertung je Messprinzip nicht vermischen: Abziehen der Map ist nur beim Levelflex belegt (Datei). Ultraschall: nur Echos über der Ausblendungskurve zählen, FAC und Echoqualität nach der BA zum Prosonic S FMU90. Radar: Echo mindestens 10 oder 5 dB über der Echoschwelle nach den BA zu FMR51 und FMR20.
- Micropilot FMR67 (echte Datei, Firmware 01.00.zz): gleicher Aufbau, Amplitude in dB, Werte heißen `SMR_…` statt `SB_…`. Es gibt keine Differenzkurve.
- Am FMR67 nachgerechnet: relative Echoamplitude = absolute Echoamplitude − Bewertungskurve an der Echospitze (2 Aufzeichnungen, Abweichung unter 0,1 dB). Schwelle Tankboden = Bewertungskurve + 3 dB. Die zweite Erstechokurve liegt um den Erstechofaktor tiefer (dort 5 dB).
- Rolle der Map beim FMR6x nach GP01101F 01.17, Abschnitte 3.3.10 und 3.3.12: „Keine Historie“ (`HistoryOff`) ignoriert Echos unter der Map, „Kurzzeithistorie“ (`ShortTimeHistory`) berücksichtigt die Map nicht, „Echo track.“ berücksichtigt sie. Der Dateiname für „Echo track.“ ist nicht bekannt.
- Findet das Gerät kein Echo (`FoundTargets` = `None`), stehen beide Amplituden auf genau 0 dB. Der Viewer schreibt dann „kein Echo“.
- Die Stufen 10 dB und 5 dB stehen nicht in den Unterlagen zum FMR6x, nur in denen zu FMR51 und FMR20.
- Nicht belegt: ob Dateien vom Prosonic und von anderen Micropilot-Reihen gleich aufgebaut sind.
- Typische Kurvenbilder (`kurvenbilder.js`): Ursachen, Anzeige und Abhilfe nach den Tabellen zur Störungsbehebung in BA01001F (Levelflex), BA01049F und BA01620F (Micropilot), BA00237F und BA00288F (Prosonic). Signalstärke beim Levelflex 10 und 5 mV nach BA01001F. Die Kurven sind eigene Skizzen.
- Hüllkurven-Trainer (`kurven-trainer.js`): nutzt Texte und Skizzen aus `kurvenbilder.js`, keine eigenen Fachangaben. Echolagen sind zufällig und frei gewählt.
- Eigene Schlüsse aus dem Messprinzip: Form der Kurven bei Nahbereich, Ansatz und Sondenlänge, Mehrfachecho in doppelter Entfernung.
- EOP-Formel: Füllstand = Verschiebung / (√εr − 1). Die 1 steht nicht unter der Wurzel.
- Annahme: Steht nur `Points2` da, ist das die Kurve. Unterscheiden sich `Points1` und `Points2`, werden beide gezeigt.
- Nicht getestet: andere Geräte, .crv aus dem ToF Tool (BA224F nennt nur den CSV-Export).

## Ex-i-Nachweis

- Rechenweg, 1-%-Schwelle, Halbierung und Obergrenze 600 nF oder 1 µF: Schulungsunterlage der thuba AG zu EN IEC 60079-14 (dort Abschnitt 6.14.3.3) und Broschüre „Intrinsic Safety“ von Pepperl+Fuchs. Die Norm selbst lag nicht vor.
- Beide schreiben „größer als 1 %“, das Tool halbiert schon ab genau 1 %, also auf der sicheren Seite.
- Laut Pepperl+Fuchs stand die Obergrenze früher nur in Teil 25, laut thuba jetzt auch in Teil 14.
- Echte Werte im Test: RN221N nach XA02242K.

## Nicht nach Endress+Hauser

- Turbinenzähler: keine Unterlage von Endress+Hauser, deshalb nicht enthalten.

## Nicht belegt, auf den Seiten so gekennzeichnet

- Vibronik: Verlauf der Frequenz zwischen frei und bedeckt, Höhe der Schaltgrenze, Zahlen zu Ansatz und Korrosion
- Druck: Größe der Kapazitätsänderung und Brückenspannung
- Trübung: Form der Streukeule, Lage der Höchstwerte, Zahlen zu Wand und Luftblasen
- Konduktiv: Widerstand von Ansatz
- Radar: 2 GHz Frequenzanstieg, Höhe des Bodenechos
- Geführtes Radar: Stärke des Endechos
- Ultraschall Füllstand: Verlauf des Ausschwingens

## Fachwissen ohne Fundstelle in den Unterlagen

- pH: Lagerung in KCl-Lösung
- MID: Abstand zur Dosierung von Chemikalien
- Temperatur: Eintauchtiefe vom Zehnfachen des Schutzrohrdurchmessers (das Datenblatt TM101 verlangt mindestens die Rohrmitte)
- Konduktiv: Abstandshalter bei langen Stäben

## Stolperstellen

- Cerabar M: Überlast hängt vom Sensor ab, siehe Tabelle „Messbereich“, nicht die Vorteilsliste.
- Liquicap M: Höchstdruck und Höchsttemperatur gelten nicht zusammen, siehe Diagramm.
- Prosonic M: Blockdistanz und Abstrahlwinkel gehören je Sensor zusammen, die Animation folgt dem FMU42.
- Prosonic Flow 91W: Zum prozentualen Fehler kommt ein fester Anteil in mm/s.
- Liquipoint T: misst zwischen eigenen Stäben, nicht gegen die Behälterwand.
- Gammapilot FMG50: Das Verhalten bei Gammagraphie steht in der Betriebsanleitung, nicht im Datenblatt.
- Dampf: Micropilot und Levelflex nennen für Sattdampf bei 1 bar verschiedene Werte, bei 10 bar dieselben.
