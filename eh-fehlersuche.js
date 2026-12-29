// Fehlersuche nach Symptom für Durchfluss- und Füllstandgeräte von Endress+Hauser.
// Schritt: [mögliche Ursache, was du tust, Herkunft]
// Herkunft: ohne Angabe = Tabelle zur Störungsbehebung der Anleitung, 'k' = anderes Kapitel derselben Anleitung,
// 'p' = Praxistipp, steht nicht in der Anleitung. Die Texte sind eigene Kurzfassungen.
'use strict';

// ---------- Durchfluss, gemeinsame Schritte ----------
const FS_ALARM = ['Es ist der Fehlerstrom', 'Bei einem Alarm geht der Ausgang absichtlich auf einen festen Fehlerwert. Steht eine Meldung an, schlage zuerst den Code nach.', 'p'];
const FS_PARAM = ['Einstellungen stimmen nicht', 'Einheit, Messbereich und die Angaben zu Rohr und Messstoff mit den Sollwerten vergleichen.'];
const FS_GRENZEN = ['Gerät arbeitet außerhalb seiner Grenzen', 'Durchfluss, Temperatur und Druck mit den technischen Daten vergleichen.'];
const FS_DAEMPFUNG = ['Dämpfung sehr klein eingestellt', 'Wenn der Prozess wirklich unruhig ist: Dämpfung für Anzeige und Ausgang erhöhen. Beide werden getrennt eingestellt. Der Messwert reagiert dann langsamer.', 'k'];
const FS_UNTERDRUECKT = ['Messwertunterdrückung aktiv (C453)', 'Sie setzt den Messwert absichtlich auf null. Ausschalten und klären, wer sie eingeschaltet hat.', 'k'];
const FS_UNTERDRUECKT_EIN = ['Messwertunterdrückung aktiv (C453)', 'Sie setzt den Messwert absichtlich auf null. Auch ein Signal am Statuseingang kann sie einschalten, wenn er dafür eingestellt ist.', 'k'];
const FS_SCHLEICH_NULL = ['Durchfluss liegt unter der Schleichmenge', 'Unter diesem eingestellten Wert zeigt das Gerät null. Wert mit dem wirklichen Durchfluss vergleichen.', 'k'];
const FS_SCHLEICH_STILL = ['Schleichmenge nicht oder zu klein eingestellt', 'Sie unterdrückt kleine Anzeigen bei Stillstand. Zuerst die anderen Ursachen ausschließen, sonst verdeckst du einen Fehler.', 'k'];
const FS_VENTIL_ZU = ['Es fließt wirklich nichts', 'Pumpe, Ventile und Fließweg prüfen.', 'p'];
const FS_VENTIL_UNDICHT = ['Es fließt doch etwas', 'Ventile auf Dichtheit und die Leitung auf Rückfluss prüfen.', 'p'];
const FS_EINLAUF = ['Gerade Strecken zu kurz', 'Vor und hinter dem Gerät nachmessen. Den Sollwert nennt das Tool „Einlaufstrecken“.', 'k'];

const fsAnzeige = o => [
    ['Anzeige dunkel, auch kein Ausgangssignal', [
        ['Versorgung passt nicht', 'Spannung direkt an den Klemmen messen und mit dem Typenschild vergleichen.'],
        ...(o.polung === false ? [] : [['Versorgung verpolt', 'Plus und Minus tauschen.']]),
        ['Kabel ohne Kontakt', 'Adern an den Klemmen prüfen und neu anschließen.'],
        ['Klemmenblock sitzt nicht richtig', 'Kontrollieren, ob die Klemmen fest auf der Elektronik stecken.'],
        ...(o.verbindung || []),
        ['Elektronik defekt', 'Erst wenn alles andere ausgeschlossen ist: Ersatzteil bestellen.']]],
    ['Anzeige dunkel, Ausgang arbeitet normal', [
        ['Kontrast verstellt', o.app ? 'Kontrast der Anzeige an die Umgebung anpassen.' : 'Anzeige heller oder dunkler stellen. Die Tastenkombination steht in der Anleitung.'],
        ...(o.stecker === false ? [] : [['Stecker der Anzeige locker', 'Stecker an Elektronik und Anzeige richtig einstecken. Vorher spannungsfrei schalten. Bei Ex-Geräten gelten die Ex-Unterlagen.']]),
        ['Anzeige defekt', 'Ersatzteil bestellen.']]],
    o.app ? ['Anzeige wechselt zu einer Fehlermeldung', [['Es steht ein Ereignis an', 'Code ablesen und unter „Fehlercodes“ nachschlagen.']]]
        : ['Anzeige leuchtet rot', [['Es steht ein Alarm an', 'Code ablesen und unter „Fehlercodes“ nachschlagen.']]],
    ['Anzeige in fremder Sprache', [['Andere Sprache eingestellt', o.app ? 'Sprache der Anzeige umstellen.' : 'Plus und Minus zusammen 2 Sekunden drücken, dann Enter. Im Parameter „Display language“ die Sprache wählen.']]],
    ...(o.app ? [] : [['Anzeige meldet „Communication Error“ oder „Check Electronics“', [
        ['Verbindung zwischen Anzeige und Elektronik unterbrochen', 'Kabel und Stecker zwischen beiden prüfen.'],
        ['Teil defekt', 'Bleibt die Meldung, Ersatzteil bestellen.']]]]),
];
const fsAusgang = (strom, zusatz = []) => [
    ['Anzeige stimmt, aber der Ausgang ist falsch', [
        ['Ausgang falsch eingestellt', 'Zugeordnete Messgröße, Werte für 4 und 20 mA und Einheit prüfen.'],
        ['Steuerung rechnet anders um', 'Messbereich im Gerät und in der Steuerung vergleichen. Das Tool „SPS-Skalierung“ hilft dabei.', 'p']]],
    ['Strom ' + strom, [FS_ALARM, ['Elektronik defekt', 'Steht keine Meldung an, nennt die Anleitung eine defekte Elektronik als Ursache. Ersatzteil bestellen.']]],
    ...zusatz,
];
const FS_SIMULATION = ['Messwert bewegt sich gar nicht', [
    ['Simulation noch eingeschaltet (C484, C485, C491)', 'Im Diagnosemenü ausschalten. Das wird nach Tests oft vergessen.', 'k'],
    FS_UNTERDRUECKT,
    ['Dämpfung sehr groß', 'Dämpfung prüfen. Bei einem sehr hohen Wert ändert sich die Anzeige kaum noch.', 'k'],
    ['Wert der Steuerung steht, Gerät misst aber', 'Anzeige am Gerät und Wert in der Steuerung vergleichen. So siehst du, auf welcher Seite der Fehler liegt.', 'p']]];
const FS_HART = ['HART-Verbindung klappt nicht', [
    ['Widerstand fehlt oder sitzt falsch', 'In der Schleife müssen 250 Ω sein. Die zulässige Bürde dabei nicht überschreiten.'],
    ['Commubox falsch angeschlossen oder eingestellt', 'Die Commubox ist der HART-Adapter für den PC. Anschluss, Treiber und gewählte USB-Schnittstelle prüfen.']]];
const FS_SCHREIB = ['Werte lassen sich nicht ändern', [
    ['Schreibschutzschalter ist an', 'Schalter auf der Hauptelektronik auf OFF stellen. Vorher klären, warum er gesetzt war.'],
    ['Falsche Anwenderrolle', 'Rolle prüfen und den richtigen Freigabecode eingeben.']]];
const FS_WEB = ['Webserver nicht erreichbar', [
    ['Webserver ausgeschaltet', 'Mit FieldCare oder DeviceCare prüfen und einschalten.'],
    ['Netzwerk am PC falsch eingestellt', 'IP-Einstellungen des PCs mit der Anleitung vergleichen, bei Bedarf mit der IT.']]];

// ---------- je Messprinzip ----------
const FS_MID_LUFT = ['Luftblasen an den Elektroden', 'In waagerechter Leitung muss die Achse der Messelektroden waagerecht liegen. Das Gerät nicht am höchsten Punkt einbauen.', 'k'];
const FS_MID_ERDE = ['Erdung des Messstoffs fehlt', 'Messstoff, Sensor und Messumformer müssen auf gleichem Potenzial liegen. Bei Kunststoffrohr Erdungsscheiben prüfen.', 'k'];
const fsMid = (lf, einFn) => [
    ['Messwert springt oder schwankt', [FS_MID_LUFT, FS_MID_ERDE,
        ['Rohr nicht ganz voll', 'Leerrohrüberwachung einschalten. Sie meldet S962, wenn das Rohr leer oder nur teilweise gefüllt ist.', 'k'],
        ['Leitfähigkeit zu niedrig', lf, 'k'],
        ['Kolben-, Membran- oder Schlauchpumpe', 'Sie fördern stoßweise. Pulsationsdämpfer einsetzen.', 'k'], FS_DAEMPFUNG]],
    ['Zeigt null, obwohl etwas fließt', [einFn, FS_SCHLEICH_NULL,
        ['Leerrohr erkannt (S962)', 'Ist das Rohr wirklich voll? Dann den Vollrohrabgleich neu machen, danach den Leerrohrabgleich.', 'k'],
        ['Leitfähigkeit zu niedrig', lf, 'k'], FS_VENTIL_ZU]],
    ['Zeigt Durchfluss, obwohl nichts fließt', [
        ['Rohr leer oder halb leer', 'Leerrohrüberwachung prüfen. Ab Werk ist sie aus.', 'k'], FS_MID_ERDE, FS_VENTIL_UNDICHT, FS_SCHLEICH_STILL]],
    FS_SIMULATION,
    ['Messwert ist falsch', [FS_PARAM, FS_GRENZEN,
        ['Vorzeichen verkehrt', 'Pfeil auf dem Gerät mit der Fließrichtung vergleichen. Stimmt er nicht, die Einbaurichtung im Gerät umstellen.', 'k'], FS_EINLAUF]],
];
const FS_CORIOLIS = [
    ['Messwert springt oder schwankt', [
        ['Gasblasen in der Flüssigkeit', 'Nicht am höchsten Punkt und nicht vor einem freien Auslauf nach unten einbauen. Der „Gas Fraction Handler“ im Gerät beruhigt den Wert, entfernt aber das Gas nicht.', 'k'],
        ['Druck zu niedrig', 'Dann entstehen Dampfblasen oder gelöstes Gas tritt aus, vor allem auf der Saugseite einer Pumpe. Für genug Druck sorgen.', 'k'],
        FS_DAEMPFUNG,
        ['Vibration der Anlage ist selten schuld', 'Laut Anleitung stört sie nicht, weil die Rohre mit hoher Frequenz schwingen. Suche zuerst nach Gas.', 'k']]],
    ['Zeigt null, obwohl etwas fließt', [FS_UNTERDRUECKT_EIN, FS_SCHLEICH_NULL,
        ['Rohr nur teilweise gefüllt (S862)', 'Prüfen, ob Gas im Rohr ist. Danach die Grenzwerte der Überwachung prüfen. Sie arbeitet mit der Dichte.', 'k'], FS_VENTIL_ZU]],
    ['Zeigt Durchfluss, obwohl nichts fließt', [
        ['Ventil undicht', 'Schon wenig Leckage zeigt das Gerät an. Ventile auf beiden Seiten prüfen.', 'k'],
        ['Gas im Messrohr', 'Leitung mit dem Messstoff durchspülen, bei Bedarf mehrmals.', 'k'],
        ['Umlauf durch Temperaturunterschied', 'Sind Einlauf und Auslauf verschieden warm, kann der Messstoff trotz geschlossener Ventile im Gerät umlaufen.', 'k'],
        ['Nullpunkt verschoben', 'Erst wenn alles andere passt: Nullpunkt verifizieren, dann bei Bedarf justieren. Meist ist das nicht nötig.', 'k'], FS_SCHLEICH_STILL]],
    FS_SIMULATION,
    ['Messwert ist falsch', [FS_PARAM, FS_GRENZEN,
        ['Gas in der Flüssigkeit', 'Es verfälscht Durchfluss und Dichte. Angezeigte Dichte mit dem Stoffwert vergleichen.', 'k'],
        ['Gerät ist verspannt', 'Bei sehr kleinen Durchflüssen müssen die Rohre spannungsfrei angeschlossen sein.', 'k']]],
];
const FS_VORTEX = [
    ['Messwert springt oder schwankt', [
        ['Vibration (S946, S947)', 'Einbau prüfen. Praxistipp: Leitung vor und hinter dem Gerät abstützen.', 'k'],
        ['Nasses Gas oder Pulsation (S948)', 'Prozess prüfen. Bei Dampf auf Kondensat achten.', 'k'], FS_EINLAUF, FS_DAEMPFUNG]],
    ['Zeigt null, obwohl etwas fließt', [
        ['Zu wenig Durchfluss für das Prinzip', 'Unter einer Reynoldszahl von 5000 lösen sich keine regelmäßigen Wirbel ab. Die Reynoldszahl beschreibt, ob eine Strömung ruhig oder verwirbelt ist. Dann ist die Nennweite für diesen Durchfluss zu groß.', 'k'],
        ['Signal zu schwach', 'Bei niedriger Dichte braucht es mehr Geschwindigkeit. Der Parameter „Empfindlichkeit“ (1 bis 9, ab Werk 5) senkt mit höherem Wert die Untergrenze.', 'k'],
        FS_SCHLEICH_NULL, FS_UNTERDRUECKT, FS_VENTIL_ZU]],
    ['Zeigt Durchfluss, obwohl nichts fließt', [
        ['Vibration der Leitung', 'Steht S946 oder S947 an? Dann den Einbau prüfen. Hilft das nicht, die „Empfindlichkeit“ verringern. Kleine Durchflüsse misst das Gerät dann nicht mehr.', 'k'],
        FS_VENTIL_UNDICHT, FS_SCHLEICH_STILL]],
    FS_SIMULATION,
    ['Messwert ist falsch', [FS_PARAM, FS_GRENZEN,
        ['Falscher Messstoff oder Druck eingetragen', 'Messstoffwahl prüfen. Bei Dampf ohne Drucksensor muss der feste Prozessdruck als Absolutdruck eingetragen sein.', 'k'],
        FS_EINLAUF, ['Innendurchmesser des Rohrs passt nicht', 'Innendurchmesser des Anschlussrohrs messen und eintragen. Bei 0 ist die Korrektur aus.', 'k']]],
];
const FS_TMASS = [
    ['Messwert springt oder schwankt', [
        ['Druckstöße vom Verdichter oder Druckminderer', 'Gerät hinter Filter, Trockner und Speicher einbauen, nicht direkt hinter den Verdichter.', 'k'],
        ['Kondensat am Fühler', 'Bei feuchtem Gas schräg einbauen, etwa 135°, und Kondensat vor dem Gerät abscheiden.', 'k'], FS_EINLAUF, FS_DAEMPFUNG]],
    ['Zeigt null, obwohl etwas fließt', [FS_UNTERDRUECKT_EIN, FS_SCHLEICH_NULL,
        ['Fühler steht falsch herum', 'Der Pfeil muss in Strömungsrichtung zeigen.', 'k'], FS_VENTIL_ZU]],
    ['Zeigt Durchfluss, obwohl nichts fließt', [FS_VENTIL_UNDICHT, FS_SCHLEICH_STILL,
        ['Nullpunkt verschoben', 'Ein Abgleich ist grundsätzlich nicht nötig. Er hilft nur in besonderen Fällen, zum Beispiel bei Helium, Wasserstoff oder sehr hoher Temperatur.', 'k']]],
    FS_SIMULATION,
    ['Messwert ist falsch', [FS_PARAM, FS_GRENZEN,
        ['Falsches Gas gewählt', 'Das Messprinzip hängt stark vom Gas ab. Gasart und bei Gemischen die Anteile prüfen.', 'k'],
        ['Falscher Innendurchmesser', 'Rohrmaße im Gerät mit dem wirklichen Rohr vergleichen.', 'k'],
        ['Einstecktiefe stimmt nicht', 'Mit der Formel aus der Anleitung nachrechnen, sie steht auch in unserer Checkliste. Danach die Ausrichtung prüfen.', 'k'], FS_EINLAUF,
        ['Fühler verschmutzt', 'Ausbauen und vorsichtig reinigen. Vorher die Leitung drucklos machen, sonst kann das Gerät herausschießen. Den Fühler nirgends anstoßen.', 'k']]],
];
const FS_US_SIGNAL = ['Signal zu schwach', 'Installationsstatus ansehen. Schlecht sind eine Signalstärke unter 10 dB oder ein Signalrauschabstand unter 20 dB.', 'k'];
const FS_US_SITZ = ['Sensoren sitzen falsch', 'Abstand und Ausrichtung mit den Werten im Gerät vergleichen.', 'k'];
const fsSchall = o => [
    ['Messwert springt oder schwankt', [FS_US_SIGNAL, FS_US_SITZ, ...o.kopplung,
        ['Gasblasen oder Ablagerungen', 'Nicht am höchsten Punkt messen. In waagerechter Leitung seitlich messen, nicht oben und nicht unten.', 'k'], FS_EINLAUF, FS_DAEMPFUNG]],
    ['Zeigt null, obwohl etwas fließt', [FS_UNTERDRUECKT_EIN, FS_SCHLEICH_NULL, FS_US_SIGNAL, FS_VENTIL_ZU]],
    ['Zeigt Durchfluss, obwohl nichts fließt', [FS_VENTIL_UNDICHT, FS_SCHLEICH_STILL]],
    FS_SIMULATION,
    ['Messwert ist falsch', [FS_PARAM, FS_GRENZEN,
        ['Rohrdaten falsch', 'Außendurchmesser, Wandstärke, Material und Auskleidung prüfen. Die Wandstärke am besten messen.', 'k'],
        ['Schallgeschwindigkeit passt nicht', 'Weicht sie mehr als 2 % vom erwarteten Wert ab, stimmen meist Messstoff, Temperatur oder Rohrdaten nicht.', 'k'],
        FS_US_SITZ, FS_EINLAUF, ['Strömung zu langsam', o.re, 'k']]],
];
const FS_KOPPEL = ['Koppelmittel fehlt oder ist trocken', 'Koppelpad oder Koppelgel zwischen Sensor und Rohr prüfen und bei Bedarf erneuern.', 'k'];

// ---------- Radar ----------
const FS_TOT = polung => ['Gerät reagiert nicht', [
    ['Versorgung passt nicht', 'Spannung an den Klemmen messen und mit dem Typenschild vergleichen.'],
    ['Versorgung verpolt', 'Plus und Minus tauschen.'],
    ['Kabel ohne Kontakt', 'Adern an den Klemmen prüfen und neu anschließen.'],
    ...(polung ? [['Bürde zu hoch', 'Zu viel Widerstand in der Schleife. Das Tool „Bürdenrechner“ zeigt, ob am Gerät genug Spannung ankommt.']] : [])]];
const fsDisplay = kontrast => [
    ['Anzeige bleibt leer', [['Kontrast verstellt', kontrast], ['Stecker der Anzeige locker', 'Stecker richtig einstecken.'], ['Anzeige defekt', 'Anzeige tauschen.']]],
    ['Anzeige meldet „Kommunikationsfehler“', [['Elektrische Störungen', 'Erdung des Geräts prüfen.'], ['Kabel, Stecker oder Anzeige defekt', 'Anzeige tauschen.']]]];
const FS_STROM_KLEIN = ['Strom unter 3,6 mA', [['Signalleitung falsch verdrahtet', 'Verdrahtung prüfen.'], ['Elektronik defekt', 'Elektronik tauschen.']]];
const FS_HART_RADAR = ['HART-Verbindung klappt nicht', [
    ['Widerstand fehlt oder sitzt falsch', 'In der Schleife müssen 250 Ω sein.'],
    ['Commubox falsch angeschlossen oder eingestellt', 'Die Commubox ist der HART-Adapter für den PC. Anschluss prüfen und den Wahlschalter auf „HART“ stellen.']]];
const fsBluetooth = (erstes, zusatz = []) => ['Gerät erscheint nicht in SmartBlue oder verbindet nicht', [
    ['Bluetooth ist aus', 'An Handy und Gerät einschalten. Nicht jedes Gerät hat Bluetooth.'],
    ['Android: Standort nicht erlaubt', 'Standort am Handy einschalten und für die App freigeben.'],
    ['Schon mit einem anderen Handy verbunden', 'Es geht immer nur eine Verbindung. Das andere Handy trennen.'],
    ['Zugang falsch', 'Benutzername „admin“, erstes Passwort ist ' + erstes + '. Groß- und Kleinschreibung beachten. Passwort vergessen: Service rufen.'], ...zusatz]];
const FS_CDI = ['PC-Verbindung über CDI klappt nicht', [['Falsche COM-Schnittstelle', 'COM-Schnittstelle am PC prüfen. CDI ist der Serviceanschluss am Gerät.']]];
const FS_DISTANZ = 'Vergleiche zuerst die angezeigte Distanz mit einer Handmessung.';
const FS_ABGLEICH = [
    ['Distanz stimmt, Füllstand nicht: Abgleich falsch', FS_DISTANZ + ' Stimmt sie, dann „Abgleich Leer“, „Abgleich Voll“ und die Linearisierung prüfen.'],
    ['Distanz stimmt nicht: Störecho', 'Störechoausblendung aufnehmen, über „Bestätigung Distanz“.']];
const FS_LEER_TYP = ['Füllstand steigt zu steil oder zu flach', [['Tanktyp falsch', 'Parameter „Tanktyp“ richtig einstellen.']]];
const FS_NUTZECHO = ['Nutzecho mit ausgeblendet', 'Ausblendung löschen und bei Bedarf neu aufnehmen. Das passiert, wenn bei falscher Distanz ausgeblendet wurde.'];

const FS_LISTEN = {
    promagP: [...fsMid('Der Messstoff braucht mindestens 5 µS/cm. Öl misst das Gerät nicht.', FS_UNTERDRUECKT_EIN), ...fsAusgang('unter 3,6 mA oder über 22 mA'), ...fsAnzeige({}), FS_SCHREIB, FS_HART, FS_WEB],
    promagW400: [...fsMid('Der Messstoff braucht mindestens 5 µS/cm. Bei getrennter Ausführung hängt der Wert auch von der Kabellänge ab.', FS_UNTERDRUECKT_EIN), ...fsAusgang('außerhalb des gültigen Bereichs'),
        ...fsAnzeige({ polung: false, stecker: false, verbindung: [['Stecker zwischen Elektronik und Anzeige locker', 'Stecker prüfen und richtig einstecken.'], ['Getrennte Ausführung: Verbindungskabel', 'Stecker von Elektrodenkabel und Spulenstromkabel prüfen.']] }), FS_SCHREIB, FS_HART, FS_WEB],
    promagW10: [...fsMid('Der Messstoff braucht mindestens 5 µS/cm, vollentsalztes Wasser 20 µS/cm. Bei getrennter Ausführung zählt auch die Kabellänge.', FS_UNTERDRUECKT),
        ...fsAusgang('unter 3,5 mA oder über 23 mA', [['Kein Signal am Frequenzausgang', [['Ausgang ist passiv', 'Ein passiver Ausgang braucht eine Spannung von außen. Beschaltung mit der Anleitung vergleichen.']]]]),
        ...fsAnzeige({ app: true }),
        ['Getrennte Ausführung: Anzeige zeigt Fehler, kein Ausgangssignal', [['Stecker der Anzeige locker', 'Stecker zwischen Elektronik und Anzeige richtig einstecken.'], ['Kabel zum Sensor locker', 'Elektrodenkabel und Spulenstromkabel richtig einstecken.']]],
        ['Werte lassen sich nicht ändern', [['Schreibschutz ist an', 'Schalter an der Anzeige auf „Off“ stellen. Vorher klären, warum er gesetzt war.'], ['Falsche Anwenderrolle', 'Rolle prüfen und den richtigen Freigabecode eingeben.']]], FS_HART,
        ['Gerät erscheint nicht in SmartBlue oder verbindet nicht', [['Bluetooth ist aus', 'Am Gerät (Symbol in der Anzeige) und am Handy einschalten.'], ['Schon mit einem anderen Handy verbunden', 'Das andere Handy trennen.'], ['Passwort falsch', 'Beim ersten Mal gilt die Seriennummer. Passwort vergessen: Service rufen.']]]],
    promass: [...FS_CORIOLIS, ...fsAusgang('unter 3,6 mA oder über 22 mA'), ...fsAnzeige({}), FS_SCHREIB, FS_HART, FS_WEB],
    prowirl: [...FS_VORTEX, ...fsAusgang('unter 3,6 mA oder über 22 mA'), ...fsAnzeige({}),
        ['Anzeige dunkel, Ausgang auf Fehlerstrom', [['Kurzschluss im Sensor oder in der Elektronik', 'Service rufen.']]], FS_SCHREIB, FS_HART,
        ['Verbindung über die Serviceschnittstelle klappt nicht', [['Commubox FXA291 falsch eingerichtet', 'Treiber und USB-Schnittstelle am PC prüfen.']]]],
    tmass: [...FS_TMASS, ...fsAusgang('unter 3,6 mA oder über 22 mA'), ...fsAnzeige({}), FS_SCHREIB, FS_HART, FS_WEB],
    prosonicP500: [...fsSchall({ kopplung: [FS_KOPPEL, ['Signal hat sich verändert (M124)', 'Prozess prüfen, danach die Sensoren reinigen oder ersetzen.', 'k']], re: 'Unter 0,3 m/s oder unter einer Reynoldszahl von 10 000 wird die Messung ungenauer.' }),
        ...fsAusgang('unter 3,6 mA oder über 22 mA'), ...fsAnzeige({ verbindung: [['Stecker zwischen Elektronik und Anzeige locker', 'Stecker prüfen und richtig einstecken.']] }), FS_SCHREIB, FS_HART, FS_WEB],
    prosonicW400: [...fsSchall({ kopplung: [FS_KOPPEL, ['Schallweg zu lang', 'Anzahl der Traversen ändern, zum Beispiel von 2 auf 1. Eine Traverse ist ein Weg des Schalls quer durch das Rohr. Danach die Sensoren neu setzen.', 'k']], re: 'Unter einer Reynoldszahl von 10 000 wird die Messung ungenauer.' }),
        ...fsAusgang('außerhalb des gültigen Bereichs'),
        ...fsAnzeige({ polung: false, stecker: false, verbindung: [['Stecker zwischen Elektronik und Anzeige locker', 'Stecker prüfen und richtig einstecken.'], ['Verbindungskabel locker', 'Stecker der Kabel zu den Sensoren prüfen.']] }), FS_SCHREIB, FS_HART, FS_WEB],
    fmr60b: [
        ['Messwert ist falsch', [['Einstellungen stimmen nicht', 'Einheit, Messbereich, Leer- und Vollabgleich und die Linearisierung mit den Sollwerten vergleichen.'],
            ['Abgleich passt nicht zum Behälter', FS_DISTANZ + ' Stimmt sie, liegt der Fehler beim Leer- oder Vollabgleich.', 'k'],
            ['Störecho', 'Stimmt die Distanz nicht: Einbauten im Strahl suchen und die Ausblendung über „Bestätigung Distanz“ neu aufnehmen.', 'k'],
            ['Stutzen zu hoch oder mit Grat', 'Stutzenhöhe mit der Tabelle in unserer Checkliste vergleichen.', 'k']]],
        ['Messwert springt oder Echo geht verloren (S941)', [
            ['Antenne steht schief', 'Antenne senkrecht zur Oberfläche ausrichten. Sonst sinkt die Reichweite und es kommen Störsignale dazu.', 'k'],
            ['Einbauten im Strahl', 'Streben, Fühler oder Heizschlangen im Strahlkegel vermeiden oder ausblenden.', 'k'],
            ['Ansatz oder Schaum (M168, S952)', 'Prozess prüfen. Praxistipp: Antenne ansehen und bei Bedarf reinigen. Mit einer gespeicherten Referenzkurve siehst du, was sich verändert hat.', 'k']]],
        ['Messwert bewegt sich gar nicht', [['Simulation noch eingeschaltet (C484, C485, C491)', 'Im Diagnosemenü ausschalten. Das wird nach Tests oft vergessen.', 'k'], ['Störecho wird statt des Füllstands gemessen', 'Angezeigte Distanz mit einer Handmessung vergleichen. Danach Ausblendung prüfen.', 'p']]],
        FS_TOT(true), ...fsDisplay('Kontrast einstellen unter System → Anzeige → Kontrast Anzeige.'), FS_CDI,
        fsBluetooth('die Seriennummer', [['Zu weit weg', 'Näher herangehen. Zum Bedienen gelten bei Sichtkontakt 10 m.'], ['Rolle „Bediener“ darf nichts ändern', 'Unter System → Benutzerverwaltung zu „Instandhalter“ wechseln.']])],
    fmr5x: [
        ['Messwert ist falsch', [...FS_ABGLEICH, ['Bypass oder Schwallrohr falsch eingestellt', 'Tanktyp „Bypass/Schwallrohr“ wählen und den richtigen Rohrdurchmesser eintragen.'], ['Füllstandkorrektur falsch', 'Wert im Parameter „Füllstandkorrektur“ prüfen.']]],
        ['Messwert bewegt sich beim Befüllen nicht', [['Störecho von Einbauten, Stutzen oder Ansatz', 'Der Reihe nach: Störechoausblendung aufnehmen, Antenne reinigen, bessere Einbauposition suchen.'], ['Simulation noch eingeschaltet (C484, C485, C491)', 'Im Diagnosemenü ausschalten.', 'k']]],
        ['Messwert springt auf höhere Füllstände', [['Unruhige Oberfläche schwächt das Signal', 'Der Reihe nach: Ausblendung aufnehmen, Tanktyp „Behälter mit Rührwerk“ wählen, Integrationszeit erhöhen, Antenne ausrichten, bessere Position oder größere Antenne.']]],
        ['Messwert springt beim Befüllen oder Entleeren nach unten', [['Mehrfachechos', 'Tanktyp prüfen. Wenn möglich nicht in der Mitte einbauen. Sonst hilft oft ein Schwallrohr.']]],
        ['Echo verloren (Meldung 941)', [['Echo zu schwach', 'Mediengruppe prüfen, Antenne ausrichten, bessere Position oder größere Antenne wählen.'], FS_NUTZECHO]],
        ['Zeigt Füllstand, obwohl der Tank leer ist', [['Störecho', 'Bei leerem Tank über den ganzen Messbereich ausblenden.']]],
        FS_LEER_TYP, FS_STROM_KLEIN, FS_TOT(false), ...fsDisplay('Anzeige heller oder dunkler stellen. Die Tastenkombination steht in der Anleitung.'), FS_HART_RADAR, FS_CDI,
        fsBluetooth('die Nummer (ID) des Bluetooth-Moduls', [['Bluetooth-Modul nicht angeschlossen', 'Modul anschließen.']])],
    fmr20: [
        ['Messwert ist falsch', [['Einstellungen stimmen nicht', FS_DISTANZ + ' Stimmt sie, Leer- und Vollabgleich prüfen.'], ['Störecho', 'Ausblendung aufnehmen.'],
            ['Einbauort ungünstig', 'Nicht in der Mitte, nicht im Befüllstrom, mindestens 15 cm von der Wand. Empfohlen ist ein Sechstel des Behälterdurchmessers.', 'k'],
            ['Kondensat oder Störung direkt am Sensor', 'Blockdistanz prüfen. In diesem Bereich wertet das Gerät nichts aus. Der höchste Füllstand muss darunter bleiben.', 'k']]],
        ['Linearisierter Wert ist unlogisch', [['Fehler in der Linearisierung', 'Tabelle und gewählte Behälterform prüfen.'], ['SmartBlue und FieldCare gleichzeitig verbunden', 'Eines von beiden trennen. SmartBlue hat Vorrang.']]],
        FS_TOT(false),
        ['HART-Verbindung klappt nicht', [['Widerstand fehlt oder sitzt falsch', 'In der Schleife müssen 250 Ω sein.'], ['Commubox falsch angeschlossen', 'Anschluss prüfen. Auch den eingebauten Widerstand der Commubox beachten, er lässt sich ein- und ausschalten.']]],
        ['Anzeiger RIA15 bleibt dunkel', [['Verpolt', 'Plus und Minus tauschen.'], ['Kabel ohne Kontakt', 'Klemmen prüfen.'], ['RIA15 defekt', 'Anzeiger tauschen.']]],
        ['Anzeiger RIA15 startet immer wieder neu', [['Spannung zu niedrig', 'Versorgungsspannung erhöhen oder die Hintergrundbeleuchtung ausschalten.']]],
        fsBluetooth('die Seriennummer', [['Sensor ist wärmer als 60 °C', 'Dann kann Bluetooth abgeschaltet sein. Gerät beschatten oder kühlen.']]),
        ['Name in SmartBlue und HART verschieden', [['Kein Fehler', 'Bluetooth kann nur 29 Zeichen zeigen, HART 32. Lange Namen werden in der Mitte gekürzt.']]]],
    fmp5x: [
        ['Messwert ist falsch', FS_ABGLEICH],
        ['Messwert bewegt sich beim Befüllen nicht', [['Störecho', 'Störechoausblendung aufnehmen, über „Bestätigung Distanz“.'], ['Ansatz an der Sonde', 'Sonde reinigen.'], ['Echoverfolgung hängt fest', 'Auswertemodus auf „Keine Historie“ stellen: Experte → Sensor → Echoverfolgung.'], ['Simulation noch eingeschaltet (C484, C485, C491)', 'Im Diagnosemenü ausschalten.', 'k']]],
        ['Nach dem Einschalten: Echo verloren', [['Echo unter der Schwelle', 'Mediengruppe prüfen, bei Bedarf „Mediumseigenschaft“ feiner einstellen.'], FS_NUTZECHO]],
        ['Zeigt Füllstand, obwohl der Tank leer ist', [['Sondenlänge falsch', 'Sondenlängenkorrektur ausführen, über „Bestätigung Sondenlänge“.'], ['Störecho', 'Bei leerem Tank über die ganze Sondenlänge ausblenden.']]],
        FS_LEER_TYP,
        ['Trennschicht: Wert springt', [['Emulsion zwischen den Stoffen', 'Eine gemischte Schicht stört die Messung. Das lässt sich nicht wegstellen.'], ['Obere Schicht dünner als 60 mm', 'Dann springt der Gesamtfüllstand auf die Trennschicht. Darunter ist keine Messung möglich.']]],
        ['Trennschicht: Wert steigt beim Entleeren', [['Einstellung „Geflutet“ passt nicht', 'Der Gesamtfüllstand wird außerhalb der oberen Blockdistanz erkannt. Blockdistanz vergrößern oder Befüllgrad auf „Teilbefüllt“ stellen.']]],
        ['Trennschicht: Gesamtfüllstand fällt beim Befüllen', [['Füllstand läuft in die obere Blockdistanz', 'Bei der Einstellung „Teilbefüllt“ die Blockdistanz verkleinern.']]],
        ['Trennschicht: falsche Steigung oder beide Werte gleich', [['DK-Wert des oberen Stoffs falsch', 'Richtigen Wert eintragen. Das Tool „DK-Werte“ hilft beim Suchen.']]],
        FS_STROM_KLEIN, FS_TOT(false), ...fsDisplay('Anzeige heller oder dunkler stellen. Die Tastenkombination steht in der Anleitung.'), FS_HART_RADAR, FS_CDI,
        fsBluetooth('die Nummer (ID) des Bluetooth-Moduls', [['Bluetooth-Modul nicht angeschlossen', 'Modul anschließen.']])],
    fmu4x: [
        ['Messwert ist falsch', [
            ['Distanz stimmt, Füllstand nicht', FS_DISTANZ + ' Sie steht in Funktion 008. Stimmt sie, „Abgleich leer“ (005) und „Abgleich voll“ (006) prüfen.'],
            ['Linearisierung falsch', 'Funktionen 040, 046 und 047 und die Tabelle prüfen.'],
            ['Distanz stimmt auch nicht', 'Bei Bypass oder Schallführungsrohr die Tankgeometrie (002) passend wählen. Danach Störechos ausblenden.']]],
        ['Messwert bewegt sich beim Befüllen nicht', [['Störecho oder Ansatz am Sensor', 'Der Reihe nach: Störechos ausblenden, Sensor reinigen, bessere Einbauposition suchen.'], ['Sehr breites Störecho', 'Funktion „Fensterung“ (0A7) auf „aus“ stellen.']]],
        ['Messwert springt auf höhere Füllstände', [['Unruhige Oberfläche', 'Der Reihe nach: Störechos ausblenden, Messbedingungen (004) auf „unruhig“ oder „zus. Rührwerk“ stellen, Integrationszeit (058) erhöhen, andere Position oder größeren Sensor wählen.']]],
        ['Messwert springt beim Befüllen oder Entleeren nach unten', [['Mehrfachechos', 'Tankgeometrie (002) auf „Klöpperdeckel“ oder „zyl. liegend“ prüfen. Wenn möglich nicht in der Mitte einbauen. Sonst ein Schwallrohr einsetzen.']]],
        ['Echo verloren (E641)', [['Einstellungen passen nicht', 'Funktionen 002, 003 und 004 prüfen.'], ['Echo zu schwach', 'Sensor parallel zur Oberfläche ausrichten, bessere Position oder größeren Sensor wählen.']]]],
    fmu90: [
        ['Messwert ist falsch', [
            ['Distanz stimmt, Füllstand nicht', FS_DISTANZ + ' Stimmt sie, „Leer E“, „Voll F“ und die Linearisierung prüfen.'],
            ['Distanz stimmt auch nicht', 'Bei Bypass oder Schallführungsrohr die passende Option bei den Anwendungsparametern wählen. Danach Störechos ausblenden.']]],
        ['Messwert bewegt sich beim Befüllen nicht', [['Störecho oder Ansatz am Sensor', 'Der Reihe nach: Störechos ausblenden, Sensor reinigen, bessere Einbauposition suchen.']]],
        ['Messwert springt auf höhere Füllstände', [['Unruhige Oberfläche', 'Der Reihe nach: Störechos ausblenden, Messbedingungen auf „Oberfl. unruhig“ oder „zus. Rührwerk“ stellen, andere Position oder größeren Sensor wählen.']]],
        ['Messwert springt beim Befüllen oder Entleeren nach unten', [['Mehrfachechos', 'Tankgeometrie auf „Klöpperdeckel“ oder „zyl. liegend“ prüfen. Nicht in der Mitte einbauen. Sonst ein Schwallrohr einsetzen.']]],
        ['Echo verloren (641)', [['Einstellungen passen nicht', 'Alle Anwendungsparameter prüfen.'], ['Echo zu schwach', 'Sensor parallel zur Oberfläche ausrichten, vor allem bei Schüttgut. Sonst bessere Position oder größeren Sensor wählen.']]],
        ['Du bist unsicher, ob ein Störecho stört', [['Hüllkurve ansehen', 'Sie zeigt alle Echos über der Entfernung. Du siehst, welches Echo gewertet wird und ob die Ausblendung die Störechos ganz unterdrückt. Weg: Diagnose/Info → Hüllkurve.']]]],
};
// Gerätename, Messprinzip und Unterlage kommen aus eh-codes.js, damit sie nur einmal gepflegt werden
const EH_SUCHE = EH_CODES.filter(g => FS_LISTEN[g.key]).map(g => ({ key: g.key, name: g.name, prinzip: g.prinzip, quelle: g.quelle, liste: FS_LISTEN[g.key].map(([symptom, schritte]) => ({ symptom, schritte })) }));
