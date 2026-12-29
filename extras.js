/* Prüfstand, „Fehler melden“, Messstellen und Teilen-Knopf für alle Tool-Seiten.
   Nach shared.js und design.js laden. */

// Wie belastbar sind die Werte? Neues Tool: hier eintragen, sonst fehlt die Zeile.
// g = nachgerechnet, t = teilweise geprüft, r = Richtwerte
const PRUEFSTAND = {
    mp_coriolis: ['g', 'Formeln und Beispielzahlen nachgerechnet, Kennwerte aus den Datenblättern unten. Die Animation ist schematisch.'],
    mp_mid: ['g', 'Formeln und Beispielzahlen nachgerechnet, Kennwerte aus den Datenblättern unten. Die Animation ist schematisch.'],
    mp_vortex: ['g', 'Formeln und Beispielzahlen nachgerechnet, Kennwerte aus den Datenblättern unten. Die Animation ist schematisch.'],
    mp_thermisch: ['g', 'Formeln und Beispielzahlen nachgerechnet, Kennwerte aus den Datenblättern unten. Die Animation ist schematisch.'],
    mp_us_durchfluss: ['g', 'Formeln und Beispielzahlen nachgerechnet, Kennwerte aus den Datenblättern unten. Die Animation ist schematisch.'],
    mp_radar: ['g', 'Formeln und Beispielzahlen nachgerechnet, Kennwerte aus den Datenblättern unten. Die Animation ist schematisch.'],
    mp_gef_radar: ['g', 'Formeln und Beispielzahlen nachgerechnet, Kennwerte aus den Datenblättern unten. Die Animation ist schematisch.'],
    mp_us_fuellstand: ['g', 'Formeln und Beispielzahlen nachgerechnet, Kennwerte aus den Datenblättern unten. Die Animation ist schematisch.'],
    mp_kapazitiv: ['g', 'Formeln und Beispielzahlen nachgerechnet, Kennwerte aus den Datenblättern unten. Die Animation ist schematisch.'],
    mp_vibronik: ['g', 'Formeln und Beispielzahlen nachgerechnet, Gerätewerte mit den Datenblättern unten verglichen. Animation schematisch, angenommene Werte sind im Text genannt.'],
    mp_hydrostatik: ['g', 'Formeln und Beispielzahlen nachgerechnet, Gerätewerte mit den Datenblättern unten verglichen. Animation schematisch, angenommene Werte sind im Text genannt.'],
    mp_druck: ['g', 'Formeln und Beispielzahlen nachgerechnet, Gerätewerte mit den Datenblättern unten verglichen. Animation schematisch, angenommene Werte sind im Text genannt.'],
    mp_temperatur: ['g', 'Formeln und Beispielzahlen nachgerechnet, Gerätewerte mit den Datenblättern unten verglichen. Animation schematisch, angenommene Werte sind im Text genannt.'],
    mp_ph: ['g', 'Formeln und Beispielzahlen nachgerechnet, Gerätewerte mit den Datenblättern unten verglichen. Animation schematisch, angenommene Werte sind im Text genannt.'],
    mp_leitfaehigkeit: ['g', 'Formeln und Beispielzahlen nachgerechnet, Gerätewerte mit den Datenblättern unten verglichen. Animation schematisch, angenommene Werte sind im Text genannt.'],
    mp_sauerstoff: ['g', 'Formeln und Beispielzahlen nachgerechnet, Gerätewerte mit den Datenblättern unten verglichen. Animation schematisch, angenommene Werte sind im Text genannt.'],
    mp_truebung: ['g', 'Formeln und Beispielzahlen nachgerechnet, Gerätewerte mit den Datenblättern unten verglichen. Animation schematisch, angenommene Werte sind im Text genannt.'],
    mp_radiometrie: ['g', 'Formeln und Beispielzahlen nachgerechnet, Gerätewerte mit den Datenblättern unten verglichen. Animation schematisch, angenommene Werte sind im Text genannt.'],
    mp_konduktiv: ['g', 'Formeln und Beispielzahlen nachgerechnet, Gerätewerte mit den Datenblättern unten verglichen. Animation schematisch, angenommene Werte sind im Text genannt.'],
    mp_lot: ['g', 'Formeln und Beispielzahlen nachgerechnet, Gerätewerte mit den Datenblättern unten verglichen. Animation schematisch, angenommene Werte sind im Text genannt.'],
    unsicherheit: ['g', 'Nach GUM von Hand nachgerechnet. Einbaufehler sind nicht enthalten.'],
    radar: ['g', 'Strahldurchmesser und Regeln mit einem Datenblatt von Endress+Hauser verglichen. Für dein Gerät gilt dessen Datenblatt.'],
    mischen: ['g', 'Mengen von Hand nachgerechnet. Die Dichten musst du für deinen Stoff eintragen.'],
    hydrostatik: ['g', 'Alle fünf Aufbauten von Hand nachgerechnet. Gewicht der Gassäule vernachlässigt.'],
    sps: ['g', 'Umrechnung von Hand nachgerechnet. Die Fehlersuche nennt mögliche Ursachen, keine Gewissheit.'],
    modbus: ['g', 'Umwandlung mit bekannten Float-Werten geprüft.'],
    exi: ['t', 'Mit Fachunterlagen und einem fertig gerechneten Beispiel abgeglichen, aber nicht von einer befähigten Person geprüft. Es gilt EN 60079-14.'],
    kv: ['t', 'Mit den üblichen vereinfachten Formeln nachgerechnet. Endgültige Auslegung beim Hersteller.'],
    gerinne: ['t', 'Mit Angaben von Endress+Hauser und USBR verglichen, Rechteckwehre nur nach Formel. Es zählt die Kurve des Herstellers.'],
    stromausgang: ['g', 'Umrechnung von Hand nachgerechnet, Grenzen nach NAMUR NE 43.'],
    kalibrier: ['g', 'Prüfpunkte und Toleranz von Hand nachgerechnet.'],
    abweichung: ['g', 'Abweichung und Statistik von Hand nachgerechnet.'],
    burden: ['g', 'Spannungsbilanz nachgerechnet. Die Mindestspannung steht im Datenblatt des Transmitters.'],
    druck: ['g', 'Umrechnung und hydrostatischer Druck nachgerechnet.'],
    ph: ['g', 'Steilheit nach Nernst nachgerechnet. Pufferwerte stehen auf der Flasche.'],
    leitfaehigkeit: ['g', 'Formeln nachgerechnet. Der Temperaturkoeffizient hängt vom Medium ab.'],
    sauerstoff: ['g', 'Sättigung nach Benson & Krause nachgerechnet.'],
    tempsensor: ['g', 'Mit Tabellenwerten nach IEC 60751 und ITS-90 verglichen.'],
    impuls: ['g', 'Impulse und Mengen von Hand nachgerechnet, Gerätegrenzen aus den Betriebsanleitungen.'],
    fliess: ['g', 'Geschwindigkeit nachgerechnet. Empfohlene Bereiche sind Richtwerte.'],
    einbau: ['r', 'Werte aus den genannten Betriebsanleitungen. Für andere Geräte gilt deren eigene Anleitung.'],
    blende: ['t', 'Formel nachgerechnet, aber mit festem Durchflusskoeffizienten. Ersetzt keine Auslegung nach ISO 5167.'],
    volmasse: ['g', 'Umrechnung von Hand nachgerechnet.'],
    dichte: ['g', 'Dichte und Statistik von Hand nachgerechnet.'],
    dichtetab: ['t', 'Auf Ausreißer geprüft, nicht Zeile für Zeile. Für Abrechnungen das Datenblatt des Stoffs nehmen.'],
    viskositaet: ['t', 'Umrechnung nachgerechnet. Die Stoffwerte sind Richtwerte.'],
    einheiten: ['g', 'Umrechnungsfaktoren nachgerechnet.'],
    tank: ['g', 'Alle Formen nachgerechnet und mit der Zeichnung verglichen. Einbauten und Stutzen zählen nicht zum Volumen.'],
    dampf: ['g', 'Mit Werten nach IAPWS-IF97 verglichen.'],
    flansch: ['t', 'Maße nach EN 1092-1 überarbeitet. Vor einer Bestellung mit der Norm vergleichen.'],
    dkwerte: ['t', 'Zeile für Zeile mit dem DK-Kompendium von Endress+Hauser verglichen. Einzelne Temperaturen sind dort vermutlich °F.'],
    schutzart: ['t', 'Kurzfassung aus den Normen. Für die Auslegung gilt der Normtext.'],
    abstandsquadrat: ['g', 'Abstandsgesetz nachgerechnet, Bereichsgrenzen nach § 52 StrlSchV. Ersetzt keine Messung.'],
    zerfall: ['g', 'Zerfallsgesetz nachgerechnet.'],
    dosisleistung: ['t', 'Formel nachgerechnet. Die Werte seltener Strahler sind teils geschätzt („ca.“). Ersetzt keine Messung.'],
    abschirmung: ['t', 'Formel nachgerechnet. Halbwertschichten seltener Strahler sind teils geschätzt. Ersetzt keine Messung.'],
    aufenthaltszeit: ['g', 'Aufenthaltszeit von Hand nachgerechnet. Ersetzt keine Freigabe durch den Strahlenschutz.'],
    isotopdaten: ['t', 'Häufige Strahler sind belegt, mit „ca.“ markierte Werte teils geschätzt.'],
    whg_gefaehrdung: ['g', 'Stufen nach § 39 AwSV nachgerechnet. Die Einstufung legt der Betreiber fest.'],
    whg_rohrleitung: ['g', 'Volumen geometrisch nachgerechnet.'],
    whg_auffangwanne: ['t', 'Volumen nachgerechnet. Die Regeln sind vereinfacht, es gilt § 18 AwSV.'],
    whg_wgk: ['t', 'Mit der Liste des Umweltbundesamts abgeglichen. Einstufungen können sich ändern.'],
    elektro: ['g', 'Grundformeln von Hand nachgerechnet.'],
    kabel: ['r', 'Spannungsfall nachgerechnet. Die Strombelastbarkeit vor der Ausführung mit VDE 0298-4 vergleichen.'],
    waerme: ['t', 'Formeln nachgerechnet. Die Stoffwerte sind Richtwerte.'],
    normdurchfluss: ['g', 'Umrechnung nachgerechnet. Bei hohem Druck den Faktor Z eintragen, sonst wird mit idealem Gas gerechnet.'],
    taupunkt: ['g', 'Magnus-Formel nachgerechnet.'],
    rohrklassen: ['t', 'Maße nach ASME B36.10 überarbeitet. Vor einer Bestellung mit der Norm vergleichen.'],
    dp_durchfluss: ['g', 'Skalierung mit und ohne Radizierung nachgerechnet.'],
    konzentration: ['t', 'Aus Dichtetabellen berechnet, an einzelnen Punkten geprüft.'],
    mid_lf: ['r', 'Übliche Leitfähigkeiten. Die Mindestleitfähigkeit steht im Datenblatt des Geräts.'],
    schallgeschwindigkeit: ['g', 'Für Wasser und Luft nachgerechnet.'],
    loop_diagnose: ['r', 'Grenzen nach NAMUR NE 43. Die Ursachen sind Erfahrungswerte.'],
    sil_pfd: ['t', 'Vereinfachte Formel für ein einzelnes Gerät nachgerechnet. Kein SIL-Nachweis.'],
    prozessanschluesse: ['r', 'Übersicht üblicher Anschlüsse. Vor einer Bestellung das Datenblatt prüfen.'],
    eh_fehlercodes: ['r', 'Mit den Betriebsanleitungen abgeglichen, nicht am Gerät geprüft.'],
    eh_fehlersuche: ['r', 'Mit den Betriebsanleitungen abgeglichen, nicht am Gerät geprüft.'],
    inbetriebnahme: ['r', 'Mit den Betriebsanleitungen abgeglichen, nicht am Gerät geprüft.'],
    kalibrierprotokoll: ['g', 'Abweichung und Urteil nachgerechnet. Kein DAkkS-Kalibrierschein.'],
    csv: ['t', 'Mit selbst erstellten Dateien getestet, auch mit Umlauten, Vorspann und 200.000 Zeilen.'],
    qr: ['t', 'Codes am PC zurückgelesen und mit der Eingabe verglichen, noch nicht mit einem echten Handy gescannt.'],
    csvvisu: ['t', 'Statistik mit Beispieldateien nachgerechnet. Die feste Spaltenzuordnung für den MultiRecorder ist nicht belegt.'],
    hk_trainer: ['r', 'Ursachen und Abhilfen nach den Betriebsanleitungen. Die Kurven sind vereinfachte Skizzen, keine Messungen.'],
    huellkurve: ['t', 'Mit echten Dateien vom Levelflex FMP55 und Micropilot FMR67 geprüft. Der Prosonic ist noch nicht getestet. Die typischen Kurvenbilder sind Skizzen nach den Anleitungen.'],
};
const PRUEF_NAMEN = { g: 'Nachgerechnet', t: 'Teilweise geprüft', r: 'Richtwerte' };

const _neu = (tag, props = {}, ...kinder) => { const e = Object.assign(document.createElement(tag), props); e.append(...kinder); return e; };

function initPruefstand(id) {
    const [stufe, text] = PRUEFSTAND[id] || [];
    const container = document.querySelector('.container');
    if (!stufe || !container) return;
    const melden = _neu('a', { href: 'Kontakt.html?tool=' + id, className: 'pruef-melden', textContent: 'Fehler melden' });
    melden.addEventListener('click', () => {
        try { sessionStorage.setItem('techtools_meldung', JSON.stringify({ id, text: meldeText(id) })); } catch (e) {}
    });
    const zeile = _neu('div', { className: 'pruefstand pruef-' + stufe },
        _neu('p', {}, _neu('strong', { textContent: PRUEF_NAMEN[stufe] }), ' ' + text), melden);
    const nach = container.querySelector('.messstellen') || container.querySelector('.desc-wrap, .description') || container.querySelector('.action-bar');
    if (nach) nach.after(zeile); else container.prepend(zeile);
}

// Eingaben und Ergebnisse, damit sich ein gemeldeter Fehler nachstellen lässt
function meldeText(id) {
    const zeilen = [];
    if (id !== 'kalibrierprotokoll') { // dort stehen Namen und Gerätedaten
        const umschalter = _umschalter().filter(b => _gedrueckt(b) && b.offsetParent).map(b => b.textContent.trim());
        if (umschalter.length) zeilen.push('Auswahl: ' + umschalter.join(', '));
        document.querySelectorAll(_FELDER).forEach(el => {
            if (!el.offsetParent || el.value === '') return;
            const zelle = el.closest('tr')?.cells[0];
            const name = (el.getAttribute('aria-label') || (zelle && !zelle.contains(el) && zelle.textContent) || el.id || 'Feld').replace(/\s+/g, ' ').trim();
            zeilen.push(name + ': ' + (el.tagName === 'SELECT' ? el.selectedOptions[0]?.text : el.type === 'checkbox' ? (el.checked ? 'ja' : 'nein') : el.value));
        });
    }
    const ergebnisse = visibleResults().map(readResult).filter(Boolean).map(r => (r.label ? r.label + ': ' : '') + r.value);
    return 'Was stimmt nicht?\n\n\nWelches Ergebnis hast du erwartet?\n\n' +
        (zeilen.length ? '\n--- Eingaben ---\n' + zeilen.slice(0, 40).join('\n') + '\n' : '') +
        (ergebnisse.length ? '\n--- Ergebnis ---\n' + ergebnisse.slice(0, 20).join('\n') : '');
}

// Rechner erkennt man an Zahlenfeldern; reine Tabellen haben nichts zu speichern
const istRechner = () => document.querySelectorAll('.container input[type="number"]').length > 0;

function initTeilen(id) {
    const leiste = document.querySelector('.container .action-bar');
    if (!leiste || id === 'kalibrierprotokoll' || document.getElementById('shareBtn')) return;
    const b = _neu('button', { className: 'action-btn', id: 'shareBtn', type: 'button', title: 'Link mit deinen Werten' });
    b.innerHTML = '<svg viewBox="0 0 16 16"><path d="m7.775 3.275 1.25-1.25a3.5 3.5 0 1 1 4.95 4.95l-2.5 2.5a3.5 3.5 0 0 1-4.95 0 .751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018 1.998 1.998 0 0 0 2.83 0l2.5-2.5a2.002 2.002 0 0 0-2.83-2.83l-1.25 1.25a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042Zm-4.69 9.64a1.998 1.998 0 0 0 2.83 0l1.25-1.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042l-1.25 1.25a3.5 3.5 0 1 1-4.95-4.95l2.5-2.5a3.5 3.5 0 0 1 4.95 0 .751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018 1.998 1.998 0 0 0-2.83 0l-2.5 2.5a1.998 1.998 0 0 0 0 2.83Z"/></svg> Teilen';
    b.addEventListener('click', generateShareLink);
    leiste.appendChild(b);
}

// ---- Messbereich ins Kalibrierprotokoll übernehmen ----
// Liefert die Felder des Protokolls; dort werden sie noch einmal geprüft.
const _w = id => document.getElementById(id).value;
const _AUSGANG = { '4-20mA': '420', '0-20mA': '020', '0-10V': '010' };
const INS_PROTOKOLL = {
    stromausgang: () => ({ f_lrv: _w('messbereich_min'), f_urv: _w('messbereich_max'), f_unit: _w('messbereich_einheit'), f_out: _AUSGANG[_w('signalbereich')] }),
    kalibrier: () => ({ f_lrv: _w('messbereich_min'), f_urv: _w('messbereich_max'), f_unit: _w('messbereich_einheit'), f_out: _AUSGANG[_w('signalbereich')], f_tol: _w('grenzwert') }),
    hydrostatik: () => fuerProtokoll,
    sps: () => ({ f_lrv: _w('mb0'), f_urv: _w('mb1'), f_unit: _w('einheit') }),
    druck: () => ({ f_lrv: _w('span_min'), f_urv: _w('span_max'), f_unit: _w('span_unit'), f_tol: _w('span_tol') }),
};

// ---- Messstellen: Eingaben unter einem Namen ablegen (nur auf diesem Gerät) ----
function initMessstellen(id) {
    const leiste = document.querySelector('.container .action-bar');
    if (!leiste) return;
    const KEY = 'techtools_stellen_' + id;
    const laden = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
    const wahl = _neu('select', { className: 'input-field', ariaLabel: 'Gespeicherte Messstelle' });
    wahl.dataset.nichtMerken = '';
    const speichern = _neu('button', { type: 'button', className: 'action-btn', textContent: 'Speichern' });
    const loeschen = _neu('button', { type: 'button', className: 'action-btn', textContent: 'Löschen' });
    const name = _neu('input', { type: 'text', className: 'input-field', placeholder: 'Name, z. B. LT-101', maxLength: 40, ariaLabel: 'Name der Messstelle' });
    name.dataset.nichtMerken = '';
    const ok = _neu('button', { type: 'submit', className: 'action-btn', textContent: 'Sichern' });
    const abbruch = _neu('button', { type: 'button', className: 'action-btn', textContent: 'Abbrechen' });
    const form = _neu('form', { className: 'stelle-neu', hidden: true }, name, ok, abbruch);
    const meldung = _neu('p', { className: 'stelle-meldung' });
    meldung.setAttribute('role', 'status');
    const qrKnopf = _neu('button', { type: 'button', className: 'action-btn', textContent: 'QR-Code' });
    const qrFeld = _neu('div', { className: 'stelle-qr', hidden: true });
    const zeile = _neu('div', { className: 'stelle-zeile' }, wahl, speichern, qrKnopf, loeschen);
    const feld = _neu('div', { className: 'messstellen' }, zeile, form, meldung, qrFeld);
    const ausLink = (linkWerte().get('_n') || '').slice(0, 40);
    if (ausLink) meldung.textContent = 'Werte für „' + ausLink + '“ aus dem Link geladen.';

    const zeigen = (aktiv = '') => {
        const namen = Object.keys(laden()).sort((a, b) => a.localeCompare(b, 'de', { numeric: true }));
        wahl.replaceChildren(new Option(namen.length ? 'Messstelle laden' : 'Keine gespeichert', ''), ...namen.map(n => new Option(n, n)));
        wahl.value = aktiv;
        wahl.disabled = !namen.length;
        knoepfe(!!aktiv);
    };
    const knoepfe = an => { loeschen.hidden = !an; qrKnopf.hidden = !an || id === 'kalibrierprotokoll'; qrFeld.hidden = true; };
    const ablegen = (stellen) => {
        try { localStorage.setItem(KEY, JSON.stringify(stellen)); return true; }
        catch (e) { meldung.textContent = 'Speichern nicht möglich: Der Browser lässt hier keine Daten zu.'; return false; }
    };
    const offen = (an) => { form.hidden = !an; zeile.hidden = an; if (an) { name.value = wahl.value || ausLink; qrFeld.hidden = true; name.focus(); name.select(); } };

    // Eigene Bedienung: nicht als Eingabe des Rechners zählen
    ['input', 'change'].forEach(t => feld.addEventListener(t, e => e.stopPropagation()));
    wahl.addEventListener('change', () => {
        const daten = laden()[wahl.value];
        knoepfe(!!daten);
        meldung.textContent = '';
        if (!daten) return;
        eingabenSetzen(daten);
        meldung.textContent = '„' + wahl.value + '“ geladen.';
    });
    speichern.addEventListener('click', () => { meldung.textContent = ''; offen(true); });
    abbruch.addEventListener('click', () => { offen(false); speichern.focus(); });
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const n = name.value.trim();
        if (!n) { name.focus(); return; }
        const stellen = laden();
        if (Object.hasOwn(stellen, n) && n !== wahl.value && !confirm('„' + n + '“ gibt es schon. Überschreiben?')) return;
        if (!ablegen(Object.fromEntries([...Object.entries(stellen).filter(([k]) => k !== n), [n, eingabenLesen()]]))) return;
        zeigen(n);
        offen(false);
        meldung.textContent = '„' + n + '“ gespeichert, nur auf diesem Gerät. Sichern kannst du auf der Startseite ganz unten.';
    });
    loeschen.addEventListener('click', () => {
        const n = wahl.value;
        if (!n || !confirm('Messstelle „' + n + '“ löschen?')) return;
        ablegen(Object.fromEntries(Object.entries(laden()).filter(([k]) => k !== n)));
        zeigen();
        meldung.textContent = '„' + n + '“ gelöscht.';
    });
    qrKnopf.addEventListener('click', async () => {
        meldung.textContent = '';
        if (!qrFeld.hidden) { qrFeld.hidden = true; return; }
        const n = wahl.value;
        try { qrFeld.replaceChildren(...await qrEtikett(n, laden()[n])); qrFeld.hidden = false; }
        catch (e) { meldung.textContent = 'Der QR-Code lässt sich nicht erstellen: zu viele Eingaben oder keine Verbindung.'; }
    });
    if (INS_PROTOKOLL[id]) {
        const k = _neu('button', { type: 'button', className: 'action-btn ins-protokoll', textContent: 'Ins Kalibrierprotokoll übernehmen' });
        k.addEventListener('click', () => {
            const w = INS_PROTOKOLL[id]();
            if (!w || w.f_lrv === '' || w.f_urv === '' || +w.f_lrv === +w.f_urv) { meldung.textContent = 'Erst einen gültigen Messbereich eingeben.'; return; }
            location.href = 'Kalibrierprotokoll.html#' + new URLSearchParams({ neu: 1, f_tag: wahl.value, ...w });
        });
        meldung.before(k);
    }
    zeigen();
    leiste.after(feld);
}

// Etikett mit QR-Code: öffnet dieses Tool mit den gespeicherten Werten
async function qrEtikett(name, daten) {
    if (!window.qrcode) {
        const s = _neu('script', { src: 'lib/qrcode.js' });
        await new Promise((ok, nein) => { s.onload = ok; s.onerror = nein; document.head.append(s); });
    }
    eingabenSetzen(daten); // gespeicherter Stand, nicht was gerade verändert wurde
    const qr = qrcode(0, 'M');
    qr.addData(teilenLink(name));
    qr.make();
    const n = qr.getModuleCount(), p = Math.max(4, Math.floor(720 / (n + 8))), breite = p * (n + 8);
    const c = _neu('canvas', { width: breite, height: breite + 130 }), s = c.getContext('2d');
    s.fillStyle = '#fff'; s.fillRect(0, 0, c.width, c.height);
    s.fillStyle = '#000';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) s.fillRect((x + 4) * p, (y + 4) * p, p, p);
    s.textAlign = 'center';
    const titel = _TOOL_META[document.body.dataset.toolId]?.title || '';
    [[name, 600, 58, 45], [titel, 400, 34, 100]].forEach(([t, dicke, px, y]) => { s.font = dicke + ' ' + px + 'px sans-serif'; s.fillText(t, breite / 2, breite + y, breite - 40); });
    const daten64 = c.toDataURL('image/png'), bild = _neu('img', { src: daten64, alt: 'QR-Code für ' + name });
    const drucken = _neu('button', { type: 'button', className: 'action-btn', textContent: 'Etikett drucken' });
    drucken.addEventListener('click', async () => {
        const blatt = _neu('img', { src: daten64, className: 'etikett', alt: '' });
        document.body.append(blatt);
        document.body.classList.add('druck-etikett');
        addEventListener('afterprint', () => { blatt.remove(); document.body.classList.remove('druck-etikett'); }, { once: true });
        await blatt.decode();
        print();
    });
    const sichern = _neu('a', { className: 'action-btn', href: daten64, download: 'QR ' + name.replace(/[^\p{L}\p{N} ._-]/gu, '_') + '.png', textContent: 'Bild speichern' });
    return [bild, _neu('div', {}, _neu('p', { textContent: 'Scannen öffnet dieses Tool mit den Werten von „' + name + '“. Änderst du die Werte, brauchst du ein neues Etikett.' }), drucken, sichern)];
}

document.addEventListener('DOMContentLoaded', () => {
    const id = document.body.dataset.toolId;
    if (!id) return;
    if (istRechner()) { initTeilen(id); initMessstellen(id); }
    initPruefstand(id);
    // Mehrere Rechner auf einer Seite: Beiwerk nach unten, damit das erste Ergebnis oben steht
    const letzter = [...document.querySelectorAll('.container .a-block')].pop();
    if (letzter) letzter.after(...document.querySelectorAll('.container > :is(.messstellen, .desc-wrap, .description, .pruefstand)'));
});
