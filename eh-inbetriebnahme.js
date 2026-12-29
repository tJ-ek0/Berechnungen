// Checklisten für die Inbetriebnahme von Geräten von Endress+Hauser.
// Schritte und Zahlen stammen aus der genannten Unterlage, die Texte sind eigene Kurzfassungen.
// Schritt: [Titel, Erklärung, Menüweg oder '', Tabelle { kopf, zeilen, unter } falls nötig]
'use strict';

const IBN_VERDRAHTUNG = [
    ['Versorgung mit dem Typenschild vergleichen', 'Spannung und Gleich- oder Wechselstrom müssen passen. Bei Ex-Geräten gelten die Grenzwerte der Ex-Unterlagen.', ''],
    ['Anschluss kontrollieren', 'Klemmenbelegung richtig, Kabel unbeschädigt und zugentlastet, Verschraubungen fest und dicht. Das Kabel hängt vor der Verschraubung nach unten durch, damit Wasser abtropft.', ''],
    ['Potenzialausgleich und Deckel', 'Erdung anschließen, Gehäusedeckel fest schließen.', ''],
];
const IBN_ENDE = [
    ['Ausgang prüfen', 'Strom an der Steuerung mit dem Messwert am Gerät vergleichen. Praxistipp: 4, 12 und 20 mA simulieren und die Simulation danach wieder ausschalten.', ''],
    ['Diagnose prüfen und dokumentieren', 'Es darf keine Meldung anstehen. Einstellungen sichern und bei Bedarf das Gerät gegen Verstellen sperren.', ''],
];
const IBN_EINBAU = ['Gerät und Messstelle vergleichen', 'Gerät unbeschädigt? Passen Prozesstemperatur, Prozessdruck, Umgebungstemperatur und Messbereich laut Typenschild? Vor Regen und direkter Sonne geschützt?', ''];
const IBN_ROHR = [IBN_EINBAU, ['Pfeil in Fließrichtung', 'Der Pfeil auf dem Gerät muss in die Richtung zeigen, in die der Messstoff fließt.', '']];

const IBN_MID_LAGE = ['Lage des Geräts wählen', 'In senkrechter Leitung arbeitet auch die Leerrohrüberwachung gut. In waagerechter Leitung soll die Achse der Messelektroden waagerecht liegen, sonst stören Luftblasen. Der Messumformer kommt dann nach oben, nicht zur Seite. Bei großer Hitze gehört er nach unten, dann ist die Leerrohrüberwachung nicht verlässlich.', ''];
const IBN_MID_ERDUNG = ['Messstoff erden', 'Messstoff, Sensor und Messumformer müssen auf gleichem elektrischem Potenzial liegen, sonst ist die Messung unzuverlässig und das Gerät kann ausfallen. Bei Kunststoffrohr oder isolierender Auskleidung braucht es Erdungsscheiben. Erdungskabel mit mindestens 6 mm² verwenden.', ''];
const IBN_MID_DICHTUNG = ['Dichtungen und Schrauben', 'Die Dichtung darf nicht in das Rohr ragen. Keine leitende Dichtmasse wie Graphit verwenden, sie kann das Messsignal kurzschließen. Anziehdrehmomente aus der Anleitung einhalten.', ''];
const IBN_MID_ORT = ['Rohr bleibt voll', 'Am besten in eine Steigleitung einbauen, nicht am höchsten Punkt und nicht vor einem freien Auslauf nach unten. Bei Fallleitungen ab 5 m Länge braucht es dahinter einen Siphon mit Belüftungsventil, bei teilgefüllten Rohren mit Gefälle einen Düker.', ''];
const IBN_MID_PUMPE = ['Hinter die Pumpe, nicht davor', 'Unterdruck auf der Saugseite kann die Auskleidung beschädigen. Bei Kolben-, Membran- und Schlauchpumpen zusätzlich einen Pulsationsdämpfer einsetzen.', ''];
const IBN_MID_HALT = ['Ventile und Halterung', 'Vor dem Regelventil einbauen. Bei starken Schwingungen das Rohr abstützen und den Messumformer getrennt montieren. Ab DN 350 das Gerät abstützen, aber nur an den Flanschen der Rohrleitung.', ''];
const IBN_MID_GETRENNT = ['Getrennte Ausführung: Seriennummern vergleichen', 'Sensor und Messumformer gehören zusammen und müssen dieselbe Seriennummer tragen.', ''];

const EH_IBN = [
    { key: 'promag', name: 'Promag P 300', gruppe: 'Durchfluss', quelle: 'BA01393D, Promag P 300', teile: [
        ['Einbau', [...IBN_ROHR,
            ['Rohr bleibt voll', 'Am besten in eine Steigleitung einbauen. Bei Fallleitungen ab 5 m Länge braucht es dahinter einen Siphon mit Belüftungsventil, bei teilgefüllten Rohren mit Gefälle einen Düker.', ''],
            IBN_MID_LAGE, IBN_MID_PUMPE, IBN_MID_DICHTUNG,
            ['Gerade Strecken einhalten', 'Mindestens 5 × DN davor und 2 × DN dahinter. Das Tool „Einlaufstrecken“ rechnet das in Meter um.', ''],
            ['Leitfähigkeit prüfen', 'Der Messstoff braucht mindestens 5 µS/cm. Öl und vollentsalztes Wasser liegen meist darunter, dann misst das Gerät nicht.', '']]],
        ['Anschluss', [...IBN_VERDRAHTUNG, IBN_MID_ERDUNG]],
        ['Einstellen', [
            ['Sprache, Messstelle und Einheiten', 'Zuerst die Sprache, dann Messstellenbezeichnung und Einheiten für Durchfluss und Volumen einstellen.', 'Setup'],
            ['Ausgänge einstellen', 'Messgröße, Werte für 4 und 20 mA, Impulswertigkeit und Verhalten bei Fehler.', 'Setup'],
            ['Schleichmenge einstellen', 'Unter diesem Wert zeigt das Gerät null an. Das verhindert falsche Mengen bei Stillstand.', 'Setup'],
            ['Leerrohrüberwachung einschalten und abgleichen', 'Ab Werk ist sie aus. Nacheinander Leerrohrabgleich bei leerem und Vollrohrabgleich bei vollem Rohr ausführen und auf „Ok“ warten.', 'Setup → Leerrohrüberwachung'],
            ['Einbaurichtung anpassen', 'Nur nötig, wenn das Gerät gegen die Pfeilrichtung eingebaut werden musste.', 'Setup → Erweitertes Setup → Sensorabgleich']]],
        ['Prüfen', [['Kein Nullpunktabgleich nötig', 'Die Anleitung nennt keinen. Praxistipp: Prüfe nur, ob bei stehendem, vollem Rohr null angezeigt wird.', ''], ...IBN_ENDE]]] },

    { key: 'promagW400', name: 'Promag W 400', gruppe: 'Durchfluss', quelle: 'BA01063D, Promag W 400', teile: [
        ['Einbau', [...IBN_ROHR, IBN_MID_ORT, IBN_MID_LAGE, IBN_MID_PUMPE, IBN_MID_HALT,
            ['Gerade Strecken einhalten', 'Üblich sind mindestens 5 × DN davor und 2 × DN dahinter. Das Tool „Einlaufstrecken“ kennt auch die Bauarten, die weniger brauchen.', ''],
            IBN_MID_DICHTUNG,
            ['Leitfähigkeit prüfen', 'Der Messstoff braucht mindestens 5 µS/cm. Bei getrennter Ausführung hängt die erlaubte Kabellänge von der Leitfähigkeit ab.', ''],
            ['Einbau unter Wasser oder im Erdreich', 'Nur die getrennte Ausführung in IP68, die dafür bestellt wurde. Auch Wassertiefe und Einsatzdauer sind begrenzt.', '']]],
        ['Anschluss', [...IBN_VERDRAHTUNG, IBN_MID_ERDUNG, IBN_MID_GETRENNT]],
        ['Einstellen', [
            ['Sprache, Messstelle und Einheiten', 'Zuerst die Sprache, dann Messstellenbezeichnung und Einheiten für Durchfluss und Volumen einstellen.', 'Setup'],
            ['Ausgänge einstellen', 'Messgröße, Werte für 4 und 20 mA, Impulswertigkeit und Verhalten bei Fehler.', 'Setup'],
            ['Schleichmenge einstellen', 'Unter diesem Wert zeigt das Gerät null an. Der Ausschaltpunkt wird in Prozent vom Einschaltpunkt eingetragen, ab Werk 50 %.', 'Setup → Schleichmengenunterdrückung'],
            ['Leerrohrüberwachung einschalten', 'Ab Werk ist sie aus, aber schon mit Wasser von etwa 500 µS/cm abgeglichen.', 'Setup → Leerrohrüberwachung'],
            ['Leerrohrüberwachung bei Bedarf neu abgleichen', 'Vollrohrabgleich bei vollem Rohr, wenn die Leitfähigkeit niedriger ist. Leerrohrabgleich bei leerem Rohr, wenn das Kabel länger als 50 m ist. Der Fortschritt muss danach „Ok“ zeigen.', 'Setup → Leerrohrüberwachung → Neuer Abgleich'],
            ['Einbaurichtung anpassen', 'Nur nötig, wenn das Gerät gegen die Pfeilrichtung eingebaut werden musste.', 'Setup → Erweitertes Setup → Sensorabgleich']]],
        ['Prüfen', [['Anzeige bei Stillstand prüfen', 'Praxistipp: Rohr voll, Ventile zu: Das Gerät soll null anzeigen.', ''], ...IBN_ENDE]]] },

    { key: 'promagW10', name: 'Promag W 10', gruppe: 'Durchfluss', quelle: 'BA02070D, Promag W 10', teile: [
        ['Einbau', [...IBN_ROHR, IBN_MID_ORT, IBN_MID_LAGE, IBN_MID_PUMPE, IBN_MID_HALT,
            ['Gerade Strecken einhalten', 'Üblich sind mindestens 5 × DN davor und 2 × DN dahinter. Das Tool „Einlaufstrecken“ kennt auch die Bauarten, die weniger brauchen.', ''],
            IBN_MID_DICHTUNG,
            ['Leitfähigkeit prüfen', 'Der Messstoff braucht mindestens 5 µS/cm, vollentsalztes Wasser 20 µS/cm. Bei getrennter Ausführung hängt der Wert auch von der Kabellänge ab.', '']]],
        ['Anschluss', [...IBN_VERDRAHTUNG, IBN_MID_ERDUNG, IBN_MID_GETRENNT]],
        ['Einstellen', [
            ['Sprache wählen', 'Direkt an der Anzeige oder in der App SmartBlue.', ''],
            ['Falls mit SmartBlue: anmelden', 'Bluetooth am Handy einschalten und das Gerät auswählen. Benutzername „admin“, das erste Passwort ist die Seriennummer auf dem Typenschild des Messumformers.', ''],
            ['Assistent durchgehen', 'Er führt durch alle Werte, die für die Inbetriebnahme nötig sind.', 'Benutzerführung → Inbetriebnahme'],
            ['Eigene Passwörter setzen', 'Freigabecode (ab Werk 0000) und Bluetooth-Passwort bei der Inbetriebnahme neu festlegen und sicher aufbewahren.', 'Bluetooth: System → Konnektivität → Bluetooth Konfiguration']]],
        ['Prüfen', [['Anzeige bei Stillstand prüfen', 'Praxistipp: Rohr voll, Ventile zu: Das Gerät soll null anzeigen.', ''], ...IBN_ENDE,
            ['Schreibschutz bei Bedarf einschalten', 'Der Schalter sitzt auf der Rückseite des Anzeigemoduls. Danach lassen sich Werte nur noch lesen.', '']]]] },

    { key: 'promass', name: 'Promass F 300', gruppe: 'Durchfluss', quelle: 'BA01485D, Promass F 300', teile: [
        ['Einbau', [...IBN_ROHR,
            ['Einbauort prüfen', 'Nicht am höchsten Punkt der Leitung (Gas sammelt sich) und nicht direkt vor einem freien Auslauf nach unten.', ''],
            ['Kavitation ausschließen', 'Der Druck muss so hoch sein, dass keine Dampfblasen entstehen. Gerade Ein- und Auslaufstrecken sind dann nicht nötig.', '']]],
        ['Anschluss', IBN_VERDRAHTUNG],
        ['Einstellen', [
            ['Sprache, Messstelle und Einheiten', 'Einheiten für Masse, Volumen und Dichte wählen.', 'Setup'],
            ['Messstoff wählen', 'Flüssigkeit oder Gas auswählen. Bei Gas auch die Gasart.', 'Setup'],
            ['Ausgänge und Schleichmenge einstellen', 'Messgröße, Bereich und Impulswertigkeit eintragen, danach die Schleichmenge.', 'Setup'],
            ['Überwachung auf teilgefülltes Rohr', 'Die Grenzen für die Dichte so setzen, dass ein leeres oder teilgefülltes Rohr auffällt.', 'Setup → Überwachung teilgefülltes Rohr']]],
        ['Nullpunkt', [
            ['Prüfen, ob ein Nullpunktabgleich überhaupt nötig ist', 'Grundsätzlich nicht. Sinnvoll ist er nur bei höchsten Ansprüchen und kleinen Mengen, bei extremer Temperatur oder Zähigkeit und bei Gas mit niedrigem Druck.', ''],
            ['Falls ja: Bedingungen herstellen', 'Rohr voll, kein Durchfluss, Ventile dicht, keine Gasblasen, Temperatur und Druck wie im Betrieb und ruhig.', ''],
            ['Falls ja: Nullpunkt prüfen, dann justieren', 'Zuerst die Verifizierung ausführen. Nur wenn sie eine Abweichung zeigt, justieren.', 'Setup → Erweitertes Setup → Sensorabgleich']]],
        ['Prüfen', [['Dichte auf Plausibilität prüfen', 'Praxistipp: Weicht die angezeigte Dichte stark vom Stoffwert ab, sind oft Gasblasen oder Ansatz im Rohr.', ''], ...IBN_ENDE]]] },

    { key: 'prowirl', name: 'Prowirl F 200', gruppe: 'Durchfluss', quelle: 'BA01686D, Prowirl F 200', teile: [
        ['Einbau', [...IBN_ROHR,
            ['Gerade Strecken einhalten', 'Je nach Störung 15 bis 50 × DN davor und 5 × DN dahinter. Das Tool „Einlaufstrecken“ rechnet das aus.', ''],
            ['Isolierung nicht zu hoch', 'Der Hals des Geräts muss frei bleiben, damit die Elektronik nicht zu heiß wird. Die zulässige Höhe steht in der Anleitung.', ''],
            ['Bei Nassdampfmessung', 'Mit diesem Anwendungspaket gehört das Gerät kopfüber in eine waagerechte Leitung.', '']]],
        ['Anschluss', IBN_VERDRAHTUNG],
        ['Einstellen', [
            ['Sprache, Messstelle und Einheiten', 'Praxistipp: Für Dampf meist Massefluss wählen.', 'Setup'],
            ['Messstoff wählen', 'Gas, Flüssigkeit oder Dampf. Bei Dampf auch die Dampfqualität. Fehlt ein Drucksensor, den festen Prozessdruck als Absolutdruck eintragen.', 'Setup → Messstoffwahl'],
            ['Ausgänge und Schleichmenge einstellen', 'Messgröße und Bereich eintragen. Die Schleichmenge unterdrückt Anzeigen bei Stillstand.', 'Setup'],
            ['Einlauf eintragen', 'Einlaufkonfiguration, Einlaufstrecke und Innendurchmesser des Anschlussrohrs. Beim Durchmesser heißt 0: Korrektur aus.', 'Setup → Erweitertes Setup → Sensorabgleich']]],
        ['Prüfen', [['Messwert bei Durchfluss prüfen', 'Bei zu wenig Durchfluss entstehen keine sauberen Wirbel und das Gerät zeigt null. Auf Vibrationen der Leitung achten.', ''], ...IBN_ENDE]]] },

    { key: 'tmass', name: 't-mass I 300', gruppe: 'Durchfluss', quelle: 'BA01993D, t-mass I 300', teile: [
        ['Einbau', [IBN_EINBAU,
            ['Schutzkappe ab, Leitung sauber', 'Die Kappe vom Messfühler nehmen. In der Leitung dürfen keine Schweißreste oder Späne liegen.', ''],
            ['Einstecktiefe berechnen', 'Einstecktiefe = 0,3 × A + B + C1 + C2, mindestens 100 mm. A ist der Innendurchmesser, B die Wandstärke, C1 ist das Montageset und C2 die Rohrverschraubung des Messaufnehmers. Vor dem Festziehen genau nachmessen: Metallische Klemmringe legen die Tiefe beim ersten Mal endgültig fest.', ''],
            ['Fühler zur Strömung ausrichten', 'Der Pfeil zeigt in Strömungsrichtung. Bei Geräten für beide Richtungen auf 3° genau ausrichten.', ''],
            ['Bei feuchtem Gas schräg einbauen', 'Etwa 135° geneigt, damit keine Tropfen am Fühler hängen bleiben.', ''],
            ['Gerade Strecken einhalten', '20 bis 50 × DN davor, bei Helium und Wasserstoff das Doppelte. Dahinter 5 × DN.', '']]],
        ['Anschluss', IBN_VERDRAHTUNG],
        ['Einstellen', [
            ['Sprache, Messstelle und Einheiten', 'Masse- oder Normvolumenfluss wählen. Bei Normvolumen die Bezugswerte prüfen.', 'Setup'],
            ['Gas genau auswählen', 'Das Messprinzip hängt stark vom Gas ab. Bei Gemischen die Anteile eintragen.', 'Setup → Messmodus'],
            ['Rohr eintragen', 'Rundes oder rechteckiges Rohr, dazu Innendurchmesser oder Höhe und Breite. Ein falscher Wert verfälscht den Durchfluss direkt.', 'Setup → Sensorabgleich'],
            ['Einbaurichtung und Installationsfaktor', 'Nur ändern, wenn der Einbau davon abweicht.', 'Setup → Sensorabgleich'],
            ['Ausgänge und Schleichmenge einstellen', 'Messgröße und Bereich eintragen, dann die Schleichmenge.', 'Setup']]],
        ['Prüfen', [['Bei schlechtem Einlauf vor Ort abgleichen', 'Reichen die Strecken nicht, kann ein Abgleich mit einer Vergleichsmessung helfen. In der Anleitung heißt er Vor-Ort-Justierung.', 'Experte → Sensor → Vor-Ort-Justierung'], ...IBN_ENDE]]] },

    { key: 'prosonicflow', name: 'Prosonic Flow P 500 und W 400', gruppe: 'Durchfluss', quelle: 'BA02025D und BA02086D, Prosonic Flow P 500 und W 400', teile: [
        ['Einbau', [IBN_EINBAU,
            ['Messstelle wählen', 'Nicht am höchsten Punkt und nicht vor einem freien Auslauf nach unten. Am besten eine Steigleitung.', ''],
            ['Bei waagerechter Leitung seitlich messen', 'Oben sammelt sich Gas, unten Schmutz. Deshalb oben und unten je einen Bereich von 60° meiden, also 30° links und rechts der Senkrechten.', ''],
            ['Gerade Strecken einhalten', '10 bis 20 × DN davor und 3 × DN dahinter, mit FlowDC und zwei Sensorsätzen teils 2 und 2.', '']]],
        ['Anschluss', [...IBN_VERDRAHTUNG, ['Sensoren nicht vertauschen', 'Der Sensor „upstream“ sitzt dort, wo der Messstoff herkommt. „Downstream“ sitzt dahinter.', '']]],
        ['Einstellen, dann Sensoren montieren', [
            ['Messstelle eintragen', 'Messstoff, Temperatur, Rohrmaterial, Außendurchmesser, Wandstärke und bei Bedarf die Auskleidung.', 'Setup → Messstelle'],
            ['Sensorabstand ablesen', 'Das Gerät berechnet aus den Angaben Abstand oder Schnurlänge. Sensoren genau danach montieren.', 'Setup → Messstelle'],
            ['Rohr reinigen, Koppelmittel auftragen', 'Losen Lack und Rost entfernen. Zwischen Sensor und Rohr darf keine Luft bleiben.', ''],
            ['Ausgänge und Schleichmenge einstellen', 'Messgröße und Bereich eintragen, dann die Schleichmenge.', 'Setup']]],
        ['Prüfen', [
            ['Installationsstatus ansehen', 'Er soll „Gut“ zeigen, „Akzeptabel“ geht auch. Schlecht sind eine Signalstärke unter 10 dB, ein Rauschabstand unter 20 dB und eine Schallgeschwindigkeit, die mehr als 2 % vom erwarteten Wert abweicht.', 'Setup → Installationsstatus'],
            ['Bei „Schlecht“ verbessern', 'In dieser Reihenfolge prüfen: Sensorabstand, Ausrichtung, Koppelmittel, eingetragene Rohrdaten. Hilft das nicht, die Anzahl der Traversen ändern, zum Beispiel von 2 auf 1.', ''], ...IBN_ENDE]]] },

    { key: 'fmr60b', name: 'Micropilot FMR60B', gruppe: 'Füllstand', quelle: 'BA02247F, Micropilot FMR60B', teile: [
        ['Einbau', [IBN_EINBAU,
            ['Strahl freihalten', 'Keine Leiter, kein Rührwerk und kein Befüllstrom im Strahlkegel. Das Tool „Radar-Einbau“ berechnet den Kegel.', ''],
            ['Antenne senkrecht zur Oberfläche', 'Schief montiert geht ein Teil des Echos verloren.', ''],
            ['Stutzenhöhe prüfen', 'Gemeint ist die Länge des Stutzens. Die zulässige Höhe hängt von Antenne und Stutzendurchmesser ab. Ist der Stutzen höher als in der Tabelle, misst das Gerät schlechter. Dann vorher beim Hersteller nachfragen. Das Stutzenende muss glatt und ohne Grat sein.', '',
                { kopf: ['Durchmesser', 'PVDF 40 mm', 'PTFE 50 mm', 'PEEK 20 mm', 'PEEK 40 mm'], unter: 'Größte Stutzenhöhe in mm je Antenne. PVDF: gekapselt, PTFE: Drip-off, PEEK: integriert. Ein Strich heißt: In der Anleitung steht dafür kein Wert.',
                    zeilen: [['40–50 mm', '–', '–', '200', '400'], ['50–80 mm', '600', '750', '300', '550'], ['80–100 mm', '1000', '1150', '450', '850'], ['100–150 mm', '1250', '1450', '550', '1050'], ['ab 150 mm', '1850', '2200', '850', '1600']] }],
            ['Drehmoment beachten', 'Am Sechskant drehen, nie am Gehäuse. Diese Werte nicht überschreiten.', '',
                { kopf: ['Antenne', 'Höchstens', 'Schlüssel'], zeilen: [['PVDF 40 mm, gekapselt', '30 Nm', '50 mm'], ['PTFE 50 mm, Drip-off', '50 Nm', '55 mm'], ['PEEK 20 mm, integriert', '50 Nm', '36 mm'], ['PEEK 40 mm, integriert', '50 Nm', '55 mm']] }]]],
        ['Anschluss', IBN_VERDRAHTUNG],
        ['Einstellen', [
            ['Assistent starten', 'Ihn ganz bis zum Ende durchgehen. Nach einem Abbruch sind die Einstellungen unklar, dann auf Werkseinstellung zurücksetzen.', 'Benutzerführung → Inbetriebnahme'],
            ['Leer- und Vollabgleich', 'Leer ist die Distanz vom Bezugspunkt am Prozessanschluss bis 0 %, voll die Höhe von 0 bis 100 %.', 'Benutzerführung → Inbetriebnahme'],
            ['Bei DK unter 2 den Nullpunkt anheben', '50 bis 80 mm über dem Behälterboden. Sonst kann das Echo des Bodens den Füllstand überdecken.', ''],
            ['Distanz bestätigen', 'Angezeigte Distanz mit einer Handmessung vergleichen. Dann nimmt das Gerät die Ausblendung fester Störechos auf.', 'Benutzerführung → Inbetriebnahme'],
            ['Stromausgang prüfen', 'Wer die ausgegebene Größe ändert, muss auch die Werte für 4 und 20 mA neu setzen.', '']]],
        ['Prüfen', [['Echokurve als Referenz sichern', 'Die Option „Kundenreferenzkurve“ wählen. So lässt sich später vergleichen, was sich verändert hat, zum Beispiel durch Ansatz.', 'Diagnose → Echokurve → Sicherung Referenzkurve'], ...IBN_ENDE]]] },

    { key: 'fmr5x', name: 'Micropilot FMR51 und FMR52', gruppe: 'Füllstand', quelle: 'BA01049F, Micropilot FMR51 und FMR52', teile: [
        ['Einbau', [IBN_EINBAU, ['Strahl freihalten', 'Keine Einbauten und kein Befüllstrom im Strahlkegel. Antenne senkrecht zur Oberfläche.', ''],
            ['Abstand zur Wand', 'Etwa ein Sechstel des Behälterdurchmessers, gemessen von der Wand bis zur Außenkante des Stutzens. Nie näher als 15 cm. Nicht in die Mitte einbauen, dort können sich Echos gegenseitig auslöschen.', ''],
            ['Markierung ausrichten', 'Am Flansch, am Gewinde oder an der Durchführung sitzt ein Kreis oder zwei parallele Striche. Frei im Behälter zeigt die Markierung so genau wie möglich zur Tankwand.', ''],
            ['Stutzenhöhe prüfen', 'Am besten ragt die Antenne aus dem Stutzen. Das gelingt bis zu dieser Höhe. Reflektiert der Stoff gut, dürfen Stutzen beim FMR51 auch höher sein. Dann muss das Stutzenende glatt und ohne Grat sein, und die Störechoausblendung ist Pflicht.', '',
                { kopf: ['Antenne', 'Höchstens'], unter: 'Größte Stutzenhöhe. Beim FMR52 ist die Antenne frontbündig.',
                    zeilen: [['FMR51, Horn 40 mm', '86 mm'], ['FMR51, Horn 50 mm', '115 mm'], ['FMR51, Horn 80 mm', '211 mm'], ['FMR51, Horn 100 mm', '282 mm'], ['FMR52, Horn 50 oder 80 mm', '500 mm']] }],
            ['Nur bei Schwallrohr', 'Das Rohr ist aus Metall und überall gleich weit. Die Hornantenne füllt es möglichst ganz aus. Schlitze liegen sich genau gegenüber und sind höchstens ein Zehntel des Rohrdurchmessers breit, das gilt auch für Bohrungen. Markierung der Hornantenne auf die Schlitze ausrichten.', ''],
            ['Nur bei Bypass', 'Rohr aus Metall ohne Auskleidung und überall gleich weit. Die Markierung steht im 90°-Winkel zu den Verbindungsrohren zum Tank. Etwa 20 cm über und unter diesen Rohren misst das Gerät ungenauer.', '']]],
        ['Anschluss', IBN_VERDRAHTUNG],
        ['Einstellen', [
            ['Messstelle und Längeneinheit', 'Zuerst die Bezeichnung, dann die Einheit für alle Längen.', 'Setup'],
            ['Tanktyp wählen', 'Er bestimmt auch, wie schnell das Gerät reagiert. Bei Bypass oder Schwallrohr zusätzlich den Rohrdurchmesser eintragen.', 'Setup → Tanktyp'],
            ['Mediengruppe wählen', '„Wässrig“ ab DK 4, sonst „Sonstiges“. Den Wert findest du im Tool „DK-Werte“.', 'Setup → Mediengruppe'],
            ['Abgleich Leer (E)', 'Distanz vom Referenzpunkt bis zur 0-%-Marke. Wird nur der obere Teil des Tanks gemessen, zusätzlich die Tankhöhe eintragen.', 'Setup → Abgleich Leer'],
            ['Abgleich Voll (F)', 'Strecke von der 0-%-Marke bis zur 100-%-Marke.', 'Setup → Abgleich Voll'],
            ['Distanz bestätigen', 'Angezeigte Distanz mit der wirklichen vergleichen. Danach nimmt das Gerät die Ausblendung auf.', 'Setup → Ausblendung → Bestätigung Distanz']]],
        ['Prüfen', [['Füllstand und Signalqualität ansehen', 'Beide stehen direkt im Setup-Menü. Eine schwache Qualität deutet auf Ansatz, Schaum oder schlechte Ausrichtung hin.', 'Setup → Signalqualität'], ...IBN_ENDE]]] },

    { key: 'fmr20', name: 'Micropilot FMR20', gruppe: 'Füllstand', quelle: 'BA01578F, Micropilot FMR20', teile: [
        ['Einbau', [IBN_EINBAU, ['Strahl freihalten', 'Keine Einbauten und kein Befüllstrom im Strahlkegel. Sensor senkrecht zur Oberfläche.', '']]],
        ['Anschluss', [...IBN_VERDRAHTUNG, ['Spannung am Gerät berechnen', 'Anzeiger und HART-Widerstand kosten Spannung. Am Gerät muss danach noch genug übrig sein. Das Tool „Bürdenrechner“ hilft.', '']]],
        ['Einstellen', [
            ['Mit SmartBlue verbinden', 'Geht nur bei Geräten mit Bluetooth. Benutzername „admin“, beim ersten Mal ist die Seriennummer das Passwort. Danach ein eigenes Passwort vergeben.', ''],
            ['Leer- und Vollabgleich', 'Leer ist die Distanz bis 0 %, voll die Strecke von 0 bis 100 %.', 'SmartBlue oder Anzeiger RIA15: UNIT, EMPTY, FULL'],
            ['Distanz bestätigen und Ausblendung aufnehmen', 'Angezeigte Distanz mit der wirklichen vergleichen.', 'SmartBlue oder Anzeiger RIA15: DIST, MAP']]],
        ['Prüfen', IBN_ENDE]] },

    { key: 'fmp5x', name: 'Levelflex FMP51, FMP52 und FMP54', gruppe: 'Füllstand', quelle: 'BA01001F, Levelflex FMP51, FMP52 und FMP54', teile: [
        ['Einbau', [IBN_EINBAU,
            ['Einbauort wählen', 'Nicht im Befüllstrom. In Metallbehältern möglichst nicht in der Mitte, sonst gibt es mehr Störechos. Geht es nicht anders, danach unbedingt die Störechoausblendung aufnehmen.', ''],
            ['Abstände einhalten', 'Bei Koaxsonden ist der Abstand zu Wand und Einbauten beliebig, der Bodenabstand gilt auch für sie.', '',
                { kopf: ['Von der Sonde bis', 'Mehr als'], zeilen: [['Wand, glattes Metall', '50 mm'], ['Metallteile außerhalb, bei Kunststoffwand', '300 mm'], ['Wand aus Beton', '500 mm'], ['Einbauten (Stabsonde)', '300 mm'], ['Boden, Stab oder Koax', '10 mm'], ['Boden, Seil', '150 mm']] }],
            ['Stutzen prüfen', 'Höchstens 150 mm Durchmesser und 150 mm Höhe. Ist er größer, misst das Gerät im Nahbereich schlechter. Er soll bündig mit der Tankdecke abschließen. Bei wärmeisolierten Behältern auch den Stutzen isolieren, damit sich kein Kondensat bildet.', ''],
            ['Nur bei Behältern ohne Metall', 'Das Gerät braucht eine Metallfläche am Prozessanschluss: einen Metallflansch ab DN 50 oder eine Metallplatte mit mindestens 200 mm Durchmesser. Bei Koaxsonden ist das nicht nötig.', ''],
            ['Nur bei Bypass oder Schwallrohr', 'Für Stabsonden muss das Rohr mehr als 40 mm und höchstens 150 mm Durchmesser haben, ohne Stufen. Die Sonde muss 100 mm länger sein als der untere Abgang und darf die Rohrwand im Messbereich nicht berühren.', ''],
            ['Sonde hängt frei', 'Die Sonde soll weder Wand noch Einbauten berühren. Kann ein Seil zeitweise anstoßen, das Ende befestigen, entweder sicher geerdet oder sicher isoliert. Bei geerdetem Ende den EOP-Suchmodus auf „Positives EOP“ stellen, sonst kann das Gerät die Sondenlänge nicht selbst korrigieren. Das Seil dabei nicht spannen: Es muss mindestens 10 mm je Meter durchhängen, sonst kann es reißen.', 'Experte → Sensor → EOP-Auswertung → EOP-Suchmodus'],
            ['Stabsonde bei Strömung abstützen', 'Bei seitlicher Strömung, etwa durch ein Rührwerk, oder starken Schwingungen befestigen, nur direkt am Sondenende.', ''],
            ['Sondenlänge notieren', 'Wurde die Sonde gekürzt, muss die neue Länge ins Gerät.', '']]],
        ['Anschluss', IBN_VERDRAHTUNG],
        ['Einstellen', [
            ['Messstelle, Betriebsart und Längeneinheit', 'Bei der Betriebsart zwischen Füllstand und Trennschicht wählen, falls dein Gerät beides kann.', 'Setup'],
            ['Tanktyp wählen', 'Bei Bypass oder Schwallrohr zusätzlich den Rohrdurchmesser eintragen.', 'Setup → Tanktyp'],
            ['Mediengruppe wählen', '„Wässrig“ ab DK 4, sonst „Sonstiges“.', 'Setup → Mediengruppe'],
            ['Abgleich Leer (E)', 'Distanz vom Referenzpunkt bis 0 %. Bei Seilsonden und DK unter 7 höchstens Sondenlänge minus 250 mm, weil im Bereich des Gewichts keine Messung möglich ist.', 'Setup → Abgleich Leer'],
            ['Abgleich Voll (F)', 'Strecke von 0 bis 100 %.', 'Setup → Abgleich Voll'],
            ['Distanz bestätigen', 'Angezeigte Distanz mit der wirklichen vergleichen, danach die Ausblendung aufnehmen.', 'Setup → Ausblendung → Bestätigung Distanz'],
            ['FMP54 mit Gasphasenkompensation', 'Die Referenzdistanz im drucklosen Zustand prüfen. In diesem Fall keine Ausblendung aufnehmen.', 'Experte → Sensor → Gasphasenkompensation']]],
        ['Prüfen', [['Füllstand und Signalqualität ansehen', 'Beide stehen direkt im Setup-Menü.', 'Setup → Signalqualität'], ...IBN_ENDE]]] },

    { key: 'fmu4x', name: 'Prosonic M FMU40 bis FMU44', gruppe: 'Füllstand', quelle: 'BA00237F, Prosonic M FMU40 bis FMU44', teile: [
        ['Einbau', [IBN_EINBAU,
            ['Einbauort prüfen', 'Nicht in der Tankmitte, sondern etwa ein Sechstel des Durchmessers von der Wand weg. Nicht durch den Befüllstrom messen.', ''],
            ['Nur ein Ultraschallgerät je Tank', 'Zwei Geräte stören sich gegenseitig.', ''],
            ['Blockdistanz beachten', 'Der höchste Füllstand muss unter der Blockdistanz bleiben. Sie hängt vom Sensor ab.', '']]],
        ['Anschluss', IBN_VERDRAHTUNG],
        ['Einstellen', [
            ['Sprache und Längeneinheit', 'Vor dem Grundabgleich einstellen.', ''],
            ['Tank, Medium und Messbedingungen', 'Tankgeometrie, Medium Eigenschaften und Messbedingungen wählen, zum Beispiel „Oberfl. ruhig“ oder „zus. Rührwerk“.', 'Grundabgleich, Funktionen 002, 003 und 004'],
            ['Abgleich leer und voll', 'Leer ist die Distanz von der Sensormembran bis 0 %, voll die Höhe von 0 bis 100 %.', 'Grundabgleich, Funktionen 005 und 006'],
            ['Distanz prüfen', 'Angezeigte Distanz mit der wirklichen vergleichen.', 'Funktionen 008 und 051'],
            ['Störechos ausblenden', 'Der Bereich endet 0,5 m vor dem Echo des Füllstands. Dann die Aufnahme starten.', 'Funktionen 052 und 053']]],
        ['Prüfen', IBN_ENDE]] },

    { key: 'fmu90', name: 'Prosonic S FMU90', gruppe: 'Füllstand', quelle: 'BA00288F, Prosonic S FMU90', teile: [
        ['Einbau', [IBN_EINBAU,
            ['Blockdistanz beachten', 'Der höchste Füllstand muss unter der Blockdistanz des Sensors bleiben.', ''],
            ['Sensor FDU90 mit Überflutungsschutzhülse', 'Einen Sicherheitsabstand von 40 mm einstellen.', 'Sicherheitseinst. → Sicherheitsabst.']]],
        ['Anschluss', [...IBN_VERDRAHTUNG,
            ['Schirm des Sensorkabels anschließen', 'Die schwarze Ader ist der Schirm und kommt an die Klemme „BK“. Beim Verlängerungskabel den Schirm verdrillen und auch an „BK“ anschließen. Ist der Schirm unterbrochen, gibt es Funktionsstörungen.', ''],
            ['Sensorkabel richtig verlegen', 'Nicht parallel zu Hochspannungs- oder Starkstromkabeln und nicht nahe an Frequenzumrichtern.', ''],
            ['Verlängerungskabel prüfen', 'Mit Sensorkabel zusammen höchstens 300 m und höchstens 8 Ω je Ader. Die gelbe und die rote Ader brauchen je ein eigenes Schirmgeflecht, ein Folienschirm reicht nicht.', ''],
            ['Sensoren mit grün-gelbem Leiter erden', 'Bei FDU91F, FDU93, FDU95 und FDU96 sowie FDU83 bis FDU86 diesen Leiter nach höchstens 30 m an den örtlichen Potenzialausgleich anschließen.', ''],
            ['Im Ex-Bereich: Sensor prüfen', 'Sensoren FDU83, FDU84, FDU85 und FDU86 mit ATEX-, FM- oder CSA-Zertifikat dürfen nicht an den FMU90.', ''],
            ['Mehrere Messumformer synchronisieren', 'Nötig, wenn ihre Sensorkabel parallel liegen. Sonst empfängt ein Gerät, während ein anderes sendet. Bis zu 20 Geräte lassen sich über die Klemmen 39 und 40 verbinden.', '']]],
        ['Einstellen', [
            ['Gebrauchtes Gerät zurücksetzen', 'Code 333 eingeben. Vorher alte Einstellungen notieren, sie gehen verloren. Achtung: Ein werksseitiger Feinabgleich des Sensors (zero distance) geht dabei auch verloren und muss vom Service neu eingestellt werden.', 'Gerätekonfig → Passwort/Rücksetzen → Rücksetzen'],
            ['Sprache, Einheiten und Betriebsart', 'Bei der Betriebsart Füllstand, Durchfluss oder beides wählen.', ''],
            ['Sensor wählen', 'FDU9x erkennt das Gerät selbst. Dafür „automatisch“ wählen. Ältere Sensoren FDU8x mit „manuell“ selbst eintragen.', 'Füllstand → Grundabgleich'],
            ['Tank, Medium und Messbedingungen', 'Passende Auswahl treffen, sie bestimmt die Filterung.', 'Füllstand → Grundabgleich'],
            ['Leer- und Vollabgleich', 'Der Vollwert darf nicht in die Blockdistanz reichen.', 'Füllstand → Grundabgleich'],
            ['Linearisierung bei Bedarf', 'Höchstens 32 Punkte, durchgehend steigend oder durchgehend fallend. Danach den Status auf aktiv stellen.', 'Füllstand → Grundabgleich'],
            ['Distanz prüfen und ausblenden', 'Am besten bei möglichst leerem Behälter, dann erfasst die Ausblendung alle Einbauten.', 'Füllstand → Grundabgleich']]],
        ['Prüfen', [['Relais und Steuerung prüfen', 'Praxistipp: Jeden Schaltpunkt einmal simulieren und beobachten, ob Pumpe oder Alarm richtig reagiert.', ''], ...IBN_ENDE]]] },

    { key: 'fmi5x', name: 'Liquicap M FMI51 und FMI52', gruppe: 'Füllstand', quelle: 'BA00298F, Liquicap M FMI51 und FMI52', teile: [
        ['Einbau', [IBN_EINBAU,
            ['Prüfen, ob ein Neuabgleich nötig ist', 'Ab Werk ist die Sonde für Flüssigkeiten ab 100 µS/cm abgeglichen. Neu abgleichen musst du bei anderen Punkten für 0 und 100 %, bei weniger als 250 mm Wandabstand oder bei nicht leitenden Stoffen.', '']]],
        ['Anschluss', [...IBN_VERDRAHTUNG, ['Grüne LED ansehen', 'Sie zeigt durch Blinken, dass das Gerät arbeitet.', '']]],
        ['Abgleich mit Schalter und Tasten', [
            ['Messbereich nur nach Tausch der Elektronik wählen', 'Ab Werk passt er zur bestellten Sonde. Sitzt der Elektronikeinsatz in einer anderen Sonde: Taste − für 2000 pF bei Sonden unter 6 m, Taste + für 4000 pF bei Sonden über 6 m.', 'Schalterstellung 5'],
            ['Ansatz einstellen', 'Taste + („Anhaftend“) bei leitfähigen Stoffen, die Ansatz bilden. Taste − („Nicht anhaftend“) bei allen anderen, so steht es ab Werk. Immer vor dem Leer- und Vollabgleich einstellen.', 'Schalterstellung 4'],
            ['Leerabgleich', 'Behälter leer. Tasten − und + zusammen etwa 2 Sekunden drücken.', 'Schalterstellung 2'],
            ['Vollabgleich', 'Behälter voll. Tasten − und + zusammen etwa 2 Sekunden drücken.', 'Schalterstellung 3'],
            ['Falls der Behälter nicht ganz leer oder voll wird', 'Mit den Tasten den Strom zum bekannten Füllstand einstellen, 0,16 mA je Prozent. Leer sollte unter 30 % liegen, voll über 70 %.', ''],
            ['Schalter zurück auf Betrieb', 'Sonst misst das Gerät nicht normal.', 'Schalterstellung 1']]],
        ['Prüfen', [['Selbsttest', 'Er läuft etwa 40 Sekunden und fährt den Strom von 4 auf 22 mA. Zum Starten Tasten − und + zusammen drücken. Vorher die Steuerung absichern. Danach geht das Gerät von selbst zurück in den Messbetrieb. Vor und nach dem Test prüfen, ob der angezeigte Füllstand stimmt. Den Test gibt es ab Firmware 01.03.00.', 'Schalterstellung 6'], ...IBN_ENDE]]] },

    { key: 'fmg50', name: 'Gammapilot FMG50', gruppe: 'Füllstand', quelle: 'BA01966F, Gammapilot FMG50', teile: [
        ['Strahlenschutz und Einbau', [
            ['Strahlenschutz einbeziehen', 'Pflicht, unabhängig von der Anleitung: Nur nach Anweisung des Strahlenschutzbeauftragten deines Betriebs arbeiten und den Strahler erst einschalten, wenn die Freigabe da ist. Laut Anleitung zählen drei Dinge: gut abschirmen, kurz bleiben, Abstand halten. Der Zugang zum Strahl muss abgesperrt sein.', ''],
            IBN_EINBAU, ['Detektor zum Strahl ausrichten', 'Die Markierung für den Messbereich muss dem Strahlengang gegenüberliegen.', '']]],
        ['Anschluss', IBN_VERDRAHTUNG],
        ['Abgleich mit dem Assistenten', [
            ['Messaufgabe, Datum und Strahler eintragen', 'Betriebsart, Datum, Isotop und Strahlungsart. Datum und Isotop braucht das Gerät, um den Zerfall des Strahlers auszugleichen. Achtung: Isotop und Strahlungsart lassen sich nur einmal einstellen, danach hilft nur ein Rücksetzen auf Werkseinstellung.', 'Assistent Inbetriebnahme'],
            ['Hintergrundabgleich', 'Strahlung aus oder Behälter voll. Das Gerät lernt die natürliche Strahlung am Ort. Strahlt der Messstoff selbst, möglichst ohne Messstoff abgleichen.', 'Assistent Inbetriebnahme'],
            ['Leerabgleich', 'Strahlung an, Strahlengang frei. Das ergibt die höchste Impulsrate.', 'Assistent Inbetriebnahme'],
            ['Vollabgleich', 'Strahlung an, Strahlengang ganz bedeckt. Geht das nicht, ersatzweise bei ausgeschalteter Strahlung.', 'Assistent Inbetriebnahme'],
            ['Linearisierung', 'Höchstens 32 Wertepaare, die Impulsrate muss mit steigendem Füllstand durchgehend fallen.', 'Assistent Inbetriebnahme']]],
        ['Prüfen', [['Meldung 440 ist am Anfang normal', 'Sie heißt „nicht abgeglichen“ und verschwindet nach dem Abgleich. Bis dahin gibt das Gerät 3,6 mA aus.', ''], ...IBN_ENDE]]] },

    { key: 'fmm50', name: 'Silopilot FMM50', gruppe: 'Füllstand', quelle: 'BA00286F, Silopilot FMM50', teile: [
        ['Einbau', [IBN_EINBAU,
            ['Weg für das Fühlgewicht frei', 'Unter dem Gerät dürfen keine Streben sein. Neigung höchstens 2°. Nicht im Befüllstrom einbauen, sonst wird das Gewicht verschüttet.', ''],
            ['Transportsicherung entfernen', 'Erst nach der Montage abnehmen, nicht schon beim Transport zur Messstelle.', '']]],
        ['Anschluss', IBN_VERDRAHTUNG],
        ['Einstellen', [
            ['Sprache und Längeneinheit', 'Das Gerät fragt beides beim ersten Einschalten ab.', 'Funktionen 060 und 083'],
            ['Abgleich leer', 'Distanz vom Gerät bis zum tiefsten Punkt.', 'Funktion 001'],
            ['Blockdistanz', 'Ab Werk 0,8 m. Das ist der Abstand vom Flansch bis zum Ende des Gewichts, wenn es ganz oben ist.', 'Funktion 002'],
            ['Abgleich voll', 'Höhe von leer bis voll.', 'Funktion 003'],
            ['Messart wählen', 'Einzelmessung, regelmäßig nach Zeit oder Handbetrieb.', 'Funktion 020']]],
        ['Prüfen', [['Eine Messung auslösen und zusehen', 'Erst danach gilt der angezeigte Wert. Praxistipp: Fährt das Gewicht ruhig ab und ganz wieder hoch?', ''], ...IBN_ENDE]]] },

    { key: 'ftl51b', name: 'Liquiphant FTL51B', gruppe: 'Grenzstand', quelle: 'BA01894F, Liquiphant FTL51B', teile: [
        ['Einbau', [IBN_EINBAU,
            ['Schwinggabel nicht verbiegen', 'Nie an der Gabel tragen oder drehen, nur am Sechskant.', ''],
            ['Abstand zur Wand', 'Die Gabelspitzen brauchen mindestens 10 mm Abstand.', ''],
            ['Einbau in Stutzen', 'Bei dünnflüssigen Stoffen unter 2000 mPa·s darf die Gabel im Stutzen sitzen. Bei zähen Stoffen bis 10 000 mPa·s muss sie frei im Behälter sein.', '']]],
        ['Anschluss und Einstellen', [...IBN_VERDRAHTUNG,
            ['Sicherheitsschaltung wählen', 'MAX für Überfüllschutz, MIN für Trockenlaufschutz. So fällt der Ausgang auch bei einer Störung in die sichere Richtung.', 'Schalter am Elektronikeinsatz'],
            ['Dichtebereich wählen', 'Ab Werk steht der Schalter auf > 0,7 g/cm³. Für leichtere Flüssigkeiten auf > 0,5 g/cm³ stellen.', 'Schalter am Elektronikeinsatz']]],
        ['Prüfen', [
            ['Funktionstest auslösen', 'Taster T im Gut-Zustand mindestens 1 Sekunde drücken. Der Ausgang wechselt dann für mindestens 10 Sekunden. Gut-Zustand heißt: Gabel frei bei MAX, Gabel bedeckt bei MIN. Vorher die Steuerung absichern.', ''],
            ['Schaltpunkt prüfen', 'In Wasser schaltet das Gerät etwa 13 mm von der Gabelspitze entfernt, wenn es senkrecht von oben eingebaut ist.', ''],
            ['Leitsystem prüfen', 'Praxistipp: Kommt das Signal richtig an und schaltet Pumpe oder Ventil in die sichere Richtung?', '']]]] },

    { key: 'ftw31', name: 'Liquipoint T FTW31', gruppe: 'Grenzstand', quelle: 'TI00375F, Liquipoint T FTW31', teile: [
        ['Einbau', [IBN_EINBAU,
            ['Stäbe frei', 'Die Stäbe dürfen den Behälter nicht berühren.', ''],
            ['Seitlicher Einbau nur eingeschränkt', 'Nur Sonden mit zwei Stäben und höchstens 200 mm Länge.', ''],
            ['Länge an den Schaltpunkt anpassen', 'Das Stabende legt fest, wo die Sonde schaltet.', '']]],
        ['Anschluss und Einstellen', [...IBN_VERDRAHTUNG,
            ['Sicherheitsschaltung wählen', 'MAX für Überfüllschutz: Der Ausgang fällt ab, wenn die Sonde bedeckt ist. MIN für Trockenlaufschutz: Er fällt ab, wenn sie frei wird.', ''],
            ['Empfindlichkeit einstellen', 'Ein Abgleich mit dem Medium ist nicht nötig. Blinkt bei bedeckter Sonde dauernd die rote LED, ist die Empfindlichkeit zu hoch eingestellt. Ab Werk steht das Gerät auf der höchsten Stufe, 100 kΩ.', 'Schalter SENS']]],
        ['Prüfen', [['Schaltpunkt mit dem echten Medium prüfen', 'Praxistipp: Einmal bedecken und wieder freigeben. Der Ausgang muss beide Male richtig schalten.', ''], ['Sicherheitsrichtung prüfen', 'Praxistipp: Bei Kabelbruch oder Stromausfall muss die Anlage in den sicheren Zustand gehen.', '']]]] },

    { key: 'pmp71b', name: 'Cerabar PMP71B', gruppe: 'Druck', quelle: 'BA02012P, Cerabar PMP71B', teile: [
        ['Einbau', [IBN_EINBAU,
            ['Montageort je Messstoff', 'Bei Gas über dem Entnahmestutzen, damit Kondensat zurückläuft. Bei Dampf mit Wassersackrohr, das du vorher mit Flüssigkeit füllst. Bei Flüssigkeiten auf gleicher Höhe oder darunter.', ''],
            ['Druckausgleich sauber halten', 'Die Öffnung zur Umgebungsluft muss frei und trocken bleiben.', ''],
            ['Membran schützen', 'Nicht mit spitzen oder harten Gegenständen eindrücken oder reinigen. Den Schutz erst kurz vor dem Einbau abnehmen. Eine Flanschdichtung darf die Membran nicht berühren.', '']]],
        ['Anschluss', IBN_VERDRAHTUNG],
        ['Einstellen', [
            ['Lageabgleich drucklos', 'Das eingebaute Gerät zeigt durch seine Lage oft einen kleinen Druck an. Drucklos machen, dann die Tasten Zero und Span zusammen mindestens 3 Sekunden drücken. Praxistipp: Ein Gerät für Absolutdruck zeigt offen den Luftdruck an, etwa 1 bar. Das ist kein Lagefehler, also dort nicht einfach auf null setzen.', 'Tasten Zero und Span'],
            ['Assistent durchgehen', 'Einheit, Messanfang und Messende eintragen.', 'Benutzerführung → Inbetriebnahme'],
            ['Oder mit anliegendem Druck', 'Messanfang anlegen und Zero mindestens 3 Sekunden drücken. Messende anlegen und Span mindestens 3 Sekunden drücken.', 'Tasten Zero und Span'],
            ['Ausgegebene Größe prüfen', 'Zum Beispiel Druck oder skalierter Wert.', '']]],
        ['Prüfen', IBN_ENDE]] },

    { key: 'pmc71b', name: 'Cerabar PMC71B', gruppe: 'Druck', quelle: 'BA02010P, Cerabar PMC71B', teile: [
        ['Einbau', [IBN_EINBAU,
            ['Montageort je Messstoff', 'Bei Gas über dem Entnahmestutzen, damit Kondensat zurückläuft. Bei Dampf mit Wassersackrohr, das du vorher mit Flüssigkeit füllst. Bei Flüssigkeiten auf gleicher Höhe oder darunter.', ''],
            ['Bei Füllstand', 'Unter den tiefsten Messpunkt setzen. Nicht in den Füllstrom, den Auslauf, den Saugbereich einer Pumpe oder den Druckbereich eines Rührwerks. Eine Absperrarmatur davor macht spätere Prüfungen leichter.', ''],
            ['Keramikmembran schützen', 'Nicht mit spitzen oder harten Gegenständen eindrücken oder reinigen. Den Schutz erst kurz vor dem Einbau abnehmen.', ''],
            ['Dichtung und Gewinde', 'Eine Flanschdichtung darf die Membran nicht berühren, sonst misst das Gerät falsch. Bei G 1 ½ eine Flachdichtung statt Hanf verwenden. Nur am Sechskant drehen, nie am Gehäuse.', ''],
            ['Gewinde aus PVDF (Kunststoff)', 'Nur mit dem mitgelieferten Montagehalter einbauen und regelmäßig auf Dichtheit prüfen.', ''],
            ['Druckausgleich sauber halten', 'Die Öffnung zur Umgebungsluft muss frei bleiben. Kühlt ein heißes Gerät schnell ab, etwa durch kaltes Wasser, kann es dort Feuchtigkeit ansaugen. Die Anleitung zeigt die passende Einbaulage.', ''],
            ['Bei Sauerstoff', 'Alle Teile müssen dafür gereinigt sein, Öl und Fett können explosiv reagieren. Es gelten eigene Grenzen für Druck und Temperatur.', '']]],
        ['Anschluss', IBN_VERDRAHTUNG],
        ['Einstellen', [
            ['Lageabgleich drucklos', 'Das eingebaute Gerät zeigt durch seine Lage oft einen kleinen Druck an. Drucklos machen, dann die Tasten Zero und Span zusammen mindestens 3 Sekunden drücken. Praxistipp: Ein Gerät für Absolutdruck zeigt offen den Luftdruck an, etwa 1 bar. Das ist kein Lagefehler, also dort nicht einfach auf null setzen. Die LED leuchtet kurz auf.', 'Tasten Zero und Span'],
            ['Assistent durchgehen', 'Einheit, Messanfang und Messende eintragen. Ganz bis zum Ende gehen, nach einem Abbruch sind die Einstellungen unklar.', 'Benutzerführung → Inbetriebnahme'],
            ['Oder mit anliegendem Druck', 'Messanfang anlegen und Zero mindestens 3 Sekunden drücken. Messende anlegen und Span mindestens 3 Sekunden drücken. Leuchtet die LED nicht auf, wurde der Wert nicht übernommen.', 'Tasten Zero und Span'],
            ['Ausgegebene Größe prüfen', 'Zum Beispiel Druck oder skalierter Wert. Wer sie ändert, muss Messanfang und Messende neu prüfen.', 'Applikation → HART-Ausgang → Zuordnung PV']]],
        ['Prüfen', IBN_ENDE]] },

    { key: 'pmd75b', name: 'Deltabar PMD75B', gruppe: 'Druck', quelle: 'BA02014P, Deltabar PMD75B', teile: [
        ['Einbau', [IBN_EINBAU,
            ['Montageort je Messstoff', 'Bei Durchfluss von Gas über der Messstelle, damit Kondensat zurückläuft. Bei Durchfluss von Flüssigkeit und Dampf darunter, damit die Leitungen gefüllt bleiben. Bei Füllstand unter dem unteren Messanschluss.', ''],
            ['Impulsleitungen verlegen', 'Durchgehend mindestens 10 % Gefälle. Bei Gas so, dass Kondensat abläuft, bei Flüssigkeit so, dass Luft entweicht. Bei Frostgefahr beheizen.', ''],
            ['Plus und Minus richtig anschließen', 'Bei Durchfluss sitzt der höhere Druck vor der Blende. Bei Füllstand gehört der Anschluss am Boden auf die Plusseite.', '']]],
        ['Anschluss', IBN_VERDRAHTUNG],
        ['Befüllen mit Dreifach-Ventilblock', [
            ['Ausgleichsventil schließen', 'Es verbindet Plus- und Minusseite. Die Anleitung lässt es zum Füllen geschlossen.', 'Ventil 3'],
            ['Messstoff einlassen', 'Zuerst die beiden Absperrventile an der Leitung (A und B), dann die beiden Einlassventile am Block langsam öffnen.', 'Ventile A, B, 2 und 4'],
            ['Gerät entlüften', 'Entlüftungsventile am Gerät öffnen, bis bei Flüssigkeit keine Luft mehr kommt und bei Gas kein Kondensat. Dann wieder schließen.', 'Ventile 6 und 7'],
            ['Abgleich prüfen', 'Stimmt der Nullpunkt nicht, den Lageabgleich neu ausführen.', ''],
            ['Bei Füllstand und Dampf andere Reihenfolge', 'Offener Behälter, geschlossener Behälter und Dampf haben in der Anleitung je einen eigenen Ablauf. Bei Dampf müssen zuerst die Kondensatgefäße gefüllt sein.', '']]],
        ['Einstellen', [
            ['Assistent durchgehen', 'Druck, Durchfluss oder Füllstand wählen, dann Messanfang und Messende eintragen.', 'Benutzerführung → Inbetriebnahme'],
            ['Radizierung nur an einer Stelle', 'Das Wurzelziehen für den Durchfluss gehört entweder ins Gerät oder in die Steuerung. Sonst stimmt der Durchfluss nur bei 0 und 100 %.', '']]],
        ['Prüfen', IBN_ENDE]] },

    { key: 'cerabarM', name: 'Cerabar M, Deltabar M und Deltapilot M', gruppe: 'Druck', quelle: 'BA00382P, Cerabar M, Deltabar M und Deltapilot M', teile: [
        ['Einbau', [IBN_EINBAU, ['Membran und Druckausgleich', 'Membran nicht mit spitzen oder harten Gegenständen eindrücken oder reinigen. Die Öffnung zur Umgebungsluft frei und trocken halten.', '']]],
        ['Anschluss', IBN_VERDRAHTUNG],
        ['Einstellen', [
            ['Sprache, Betriebsart und Einheit', 'Druck, Füllstand oder bei Deltabar auch Durchfluss wählen. Wer die Betriebsart später ändert, muss Messanfang und Messende neu prüfen.', 'Setup'],
            ['Lagekorrektur bei Relativ- und Differenzdruck', 'Gerät drucklos machen und die Lagekorrektur übernehmen.', 'Setup → Lagekorrektur (007)'],
            ['Lagekorrektur bei Absolutdruck', 'Hier musst du den wirklichen Druck kennen. Trage die Differenz zwischen Anzeige und wirklichem Druck ein.', 'Setup → Lageoffset (192 oder 008)'],
            ['Messanfang und Messende', 'Werte für 4 und 20 mA eintragen oder mit anliegendem Druck übernehmen.', 'Setup → Erweitert. Setup → Stromausgang'],
            ['Druck nach Lagekorrektur ablesen', 'Drucklos muss hier null stehen.', 'Setup → Druck n. Lagekorr. (172)']]],
        ['Prüfen', IBN_ENDE]] },

    { key: 'tmt82', name: 'iTEMP TMT82', gruppe: 'Temperatur', quelle: 'BA01028T, iTEMP TMT82', teile: [
        ['Einbau', [IBN_EINBAU, ['Schrauben mit Gefühl', 'Kopftransmitter mit höchstens 1 Nm befestigen, Schraubklemmen mit höchstens 0,35 Nm.', '']]],
        ['Anschluss', [
            ['Versorgung prüfen', 'Kopftransmitter 11 bis 42 V, Hutschienengerät 12 bis 42 V, im SIL-Betrieb höchstens 32 V. Für Ex gelten eigene Werte.', ''],
            ['Sensor richtig anklemmen', 'Zwei-, Drei- oder Vierleiter nach Anschlussbild. Bei Thermoelementen auf Plus und Minus achten.', ''],
            IBN_VERDRAHTUNG[1], IBN_VERDRAHTUNG[2]]],
        ['Einstellen', [
            ['Etwa 30 Sekunden warten', 'So lange braucht das Gerät nach dem Einschalten bis zum normalen Messbetrieb.', ''],
            ['Schreibschutz ausschalten', 'Falls gesetzt, lassen sich sonst keine Werte ändern.', ''],
            ['Sensortyp und Anschlussart', 'Zum Beispiel Pt100 mit vier Leitern. Beide müssen zum Fühler passen, sonst ist der Wert falsch oder es kommt Meldung 041.', 'Setup'],
            ['Messanfang und Messende', 'Temperatur bei 4 und bei 20 mA eintragen.', 'Setup'],
            ['Bei zwei Fühlern', 'Backup- oder Driftüberwachung einstellen.', 'Setup → Erweitertes Setup → Sensorik']]],
        ['Prüfen', [['Mit einer Vergleichsmessung prüfen', 'Praxistipp: Angezeigte Temperatur mit einem geprüften Thermometer oder einem Simulator vergleichen.', ''], ...IBN_ENDE]]] },

    { key: 'cm44x', name: 'Liquiline CM44x mit Memosens', gruppe: 'Analyse', quelle: 'BA00444C und BA01245C, Liquiline CM442, CM444 und CM448', teile: [
        ['Einbau', [IBN_EINBAU,
            ['Sensor richtig einbauen', 'Der Sensor muss im Medium sein. Ein Sensor an Luft liefert falsche Werte und Meldungen.', '']]],
        ['Anschluss', IBN_VERDRAHTUNG],
        ['Vor dem Einschalten', [
            ['Angeschlossene Pumpen und Ventile absichern', 'Beim Einschalten haben Relais und Stromausgänge für wenige Sekunden keinen festgelegten Zustand. Sie können ungewollt schalten.', '']]],
        ['Einstellen', [
            ['Sprache einstellen', 'Sie steht ganz oben im Menü.', 'Menü'],
            ['Datum und Uhrzeit', 'Das Gerät braucht sie für Logbuch und Kalibrierabstände.', 'Setup → Basic setup'],
            ['Gerät benennen', 'Bezeichnung mit höchstens 32 Zeichen eintragen, dann die Messgröße je Kanal prüfen.', 'Setup → Basic setup'],
            ['Ausgänge und Relais', 'Messgröße, Bereich und Grenzwerte zuordnen.', 'Setup → Ausgänge'],
            ['Hold einstellen', 'Hold hält die Ausgänge fest, während du kalibrierst oder reinigst. Je Ausgang legst du fest, ob der letzte Wert bleibt, ein fester Wert kommt oder Hold ignoriert wird.', 'Setup → Allgemeine Einstellungen → Hold Einstellungen']]],
        ['Sensor', [
            ['Kalibrierung prüfen', 'Memosens-Sensoren kommen fertig kalibriert. Beim ersten Einsatz ist deshalb meist keine weitere Kalibrierung nötig.', ''],
            ['Kalibrierabstand festlegen', 'Er hängt vom Prozess ab. Am Anfang öfter prüfen und den Abstand aus der Abweichung ableiten.', '']]],
        ['Prüfen', [['Messwert mit einer Probe vergleichen', 'Praxistipp: Probe entnehmen und gleich vor Ort oder im Labor messen.', ''], ...IBN_ENDE]]] },
];
