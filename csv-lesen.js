// Gemeinsames Einlesen für CSV-Umwandler und CSV-Visualisierung:
// Zeichensatz, Trennzeichen, Kopfzeile, Zahlenformat und Zeitangaben erkennen.

// ---------- Datei ----------
function csvText(bytes, wahl) {
    const b = new Uint8Array(bytes);
    let art = wahl && wahl !== 'auto' ? wahl : '';
    if (!art && b[0] === 0xFF && b[1] === 0xFE) art = 'UTF-16LE';
    if (!art && b[0] === 0xFE && b[1] === 0xFF) art = 'UTF-16BE';
    if (!art && b.length > 3 && b[0] && !b[1] && b[2] && !b[3]) art = 'UTF-16LE';
    if (!art) {
        try { return { text: new TextDecoder('utf-8', { fatal: true }).decode(b), zeichensatz: 'UTF-8' }; } catch (e) { art = 'windows-1252'; } // ältere Windows-Programme
    }
    return { text: new TextDecoder(art).decode(b), zeichensatz: art };
}

function csvGroesse(b) {
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return formatDE(b / 1024, 1) + ' KB';
    return formatDE(b / (1024 * 1024), 1) + ' MB';
}

// Ablagefläche: ziehen, klicken oder mit der Tastatur öffnen
function csvDateiwahl(laden) {
    const flaeche = document.getElementById('dropZone'), feld = document.getElementById('fileInput');
    flaeche.tabIndex = 0;
    flaeche.setAttribute('role', 'button');
    flaeche.addEventListener('click', () => feld.click());
    flaeche.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); feld.click(); } });
    feld.addEventListener('click', e => e.stopPropagation());
    flaeche.addEventListener('dragover', e => { e.preventDefault(); flaeche.classList.add('drag-over'); });
    flaeche.addEventListener('dragleave', () => flaeche.classList.remove('drag-over'));
    flaeche.addEventListener('drop', e => {
        e.preventDefault();
        flaeche.classList.remove('drag-over');
        if (e.dataTransfer.files.length) laden(e.dataTransfer.files[0], e.dataTransfer.files);
    });
    feld.addEventListener('change', () => { if (feld.files.length) laden(feld.files[0], feld.files); });
}

// ---------- Diagramm ----------
// Zwei Finger: Die berührten Stellen bleiben unter den Fingern
function zweiFingerZoom(chart, kleinstes, groesstes) {
    const c = chart.canvas;
    let halt = null;
    const orte = e => { const l = c.getBoundingClientRect().left; return [e.touches[0].clientX - l, e.touches[1].clientX - l].sort((a, b) => a - b); };
    c.addEventListener('touchstart', e => { halt = e.touches.length === 2 ? orte(e).map(p => chart.scales.x.getValueForPixel(p)) : null; }, { passive: true });
    c.addEventListener('touchmove', e => {
        if (!halt || e.touches.length !== 2) return;
        e.preventDefault();
        const [a, b] = orte(e), x = chart.scales.x;
        if (b - a < 15) return;
        const jePixel = (halt[1] - halt[0]) / (b - a), von = halt[0] - (a - x.left) * jePixel;
        const min = Math.max(kleinstes, von), max = Math.min(groesstes, von + x.width * jePixel);
        if (max > min) chart.zoomScale('x', { min, max }, 'none');
    }, { passive: false });
    c.addEventListener('touchend', () => { halt = null; });
}

// ---------- Zeilen und Spalten ----------
// Anführungszeichen zählen nur am Feldanfang, damit 5" Rohr heil bleibt. Leere Zeilen fallen weg.
function csvZerlegen(text, zeichen, maxZeilen = Infinity) {
    const zeilen = [];
    let zeile = [], feld = '', inText = false;
    const zeileFertig = () => {
        zeile.push(feld.trim());
        if (zeile.some(x => x !== '')) zeilen.push(zeile);
        zeile = [];
        feld = '';
    };
    for (let i = text.charCodeAt(0) === 0xFEFF ? 1 : 0; i < text.length; i++) {
        const c = text[i];
        if (inText) {
            if (c !== '"') feld += c;
            else if (text[i + 1] === '"') { feld += '"'; i++; } else inText = false;
        } else if (c === '"' && !feld.trim()) { inText = true; feld = ''; }
        else if (c === zeichen) { zeile.push(feld.trim()); feld = ''; }
        else if (c === '\n' || c === '\r') {
            zeileFertig();
            if (zeilen.length >= maxZeilen) return zeilen;
        } else feld += c;
    }
    zeileFertig();
    return zeilen;
}

// Häufigste Spaltenzahl und wie viele der Zeilen sie haben
function csvBreite(zeilen) {
    const zahl = new Map();
    zeilen.slice(0, 300).forEach(z => zahl.set(z.length, (zahl.get(z.length) || 0) + 1));
    let breite = 1, menge = 0;
    zahl.forEach((n, b) => { if (b > 1 && (n > menge || n === menge && b > breite)) { breite = b; menge = n; } });
    return { breite, anteil: menge / Math.max(1, Math.min(300, zeilen.length)) };
}

// Das Trennzeichen, das die gleichmäßigsten Zeilen ergibt. Das Komma kommt zuletzt, weil es auch Dezimalzeichen ist.
function csvTrennzeichen(text) {
    const probe = [';', '\t', '|', ','].map(z => ({ z, anteil: csvBreite(csvZerlegen(text, z, 100)).anteil }));
    const gut = probe.find(p => p.anteil >= 0.8);
    if (gut) return gut.z;
    const beste = probe.reduce((a, b) => b.anteil > a.anteil ? b : a);
    return beste.anteil > 0 ? beste.z : null;
}

const CSV_ZAHL = /^[+-]?(\d[\d.,]*|[.,]\d+)(e[+-]?\d+)?$/i;
const CSV_ZEIT = /^(\d{4}[-\/.]\d{1,2}[-\/.]\d{1,2}|\d{1,2}[-\/.]\d{1,2}[-\/.](\d{4}|\d{2}))([T ,]+\d{1,2}:.*)?$|^\d{1,2}:\d{2}(:\d{2})?([.,]\d+)?(\s*[ap]m)?$/i;
const CSV_LEER = /^(-+|n\/?a|nan|null|\*+)?$/i;
const CSV_EINHEIT = /^[\[(]?(-|%.*|°\s?[CFK]?|K|pH|ppm|ppb|rpm|psi|[nµmcdhkMG]?(bar|Pa|A|V|Wh?|m|g|l|s|t|h|J|S|N|Hz|Ω|min)[²³]?(\/.+)?)[\])]?$/;
const csvArt = x => CSV_LEER.test(x) ? '' : CSV_ZEIT.test(x) ? 't' : CSV_ZAHL.test(x) ? 'z' : 's';

// Trennt Vorspann, Kopfzeile, Einheitenzeile und Daten. kopfwahl: auto, erste oder keine
function csvAufteilen(zeilen, kopfwahl = 'auto') {
    const { breite } = csvBreite(zeilen);
    let start = 0, kopf = null, vorspann = 0;
    if (kopfwahl === 'erste') { kopf = zeilen[0]; start = 1; }
    if (kopfwahl === 'auto') {
        const arten = zeilen.slice(0, 200).map(z => z.map(csvArt));
        const daten = a => a && (a.length > 1 || breite === 1) && a.some(x => x === 'z' || x === 't');
        const passt = (a, b) => a.every((x, i) => !x || !b[i] || x === b[i]);
        const erste = arten.findIndex((a, i) => daten(a) && arten.slice(i + 1, i + 6).every(b => daten(b) && passt(a, b)));
        if (erste < 0) { // nur Text oder sehr gemischt: erste volle Zeile ist der Kopf
            vorspann = Math.max(0, zeilen.findIndex(z => z.length >= breite));
            if (zeilen.length > vorspann + 1) { kopf = zeilen[vorspann]; start = vorspann + 1; } else start = vorspann;
        } else {
            start = erste;
            // Zeilen davor mit einzelnen Fehlwerten gehören trotzdem zu den Daten
            while (start > 0 && daten(arten[start - 1]) && arten[start - 1].length >= breite && arten[start - 1][0] !== 's' && arten[start - 1][0] === arten[erste][0]) start--;
            const voll = i => i >= 0 && zeilen[i].length >= Math.max(1, breite - 1) && (zeilen[i].length > 1 || breite === 1);
            vorspann = start;
            if (voll(start - 1)) {
                kopf = zeilen[start - 1];
                vorspann = start - 1;
                if (voll(start - 2) && kopf.every(x => x === '' || CSV_EINHEIT.test(x))) { // Einheiten stehen in einer eigenen Zeile
                    const einheit = kopf;
                    vorspann = start - 2;
                    kopf = zeilen[start - 2].map((x, i) => x + (einheit[i] && einheit[i] !== '-' ? ' (' + einheit[i].replace(/^[\[(]|[\])]$/g, '') + ')' : ''));
                }
            }
        }
    }
    const daten = zeilen.slice(start);
    let spalten = kopf ? kopf.length : 0;
    daten.forEach(z => { if (z.length > spalten) spalten = z.length; });
    daten.forEach(z => { while (z.length < spalten) z.push(''); });
    return { kopf: Array.from({ length: spalten }, (_, i) => kopf && kopf[i] || 'Spalte ' + (i + 1)), daten, vorspann, mitKopf: !!kopf };
}

// ---------- Zahlen ----------
// Spalten wie 01.02. (Tag und Monat) oder 00123 (Nummer) sind keine Messwerte
function csvKeineZahl(daten, i) {
    let tag = true, nummer = true, null0 = false, n = 0;
    for (const z of daten) {
        const x = z[i];
        if (csvArt(x) === '') continue;
        n++;
        if (/^0\d/.test(x)) null0 = true;
        const m = /^(\d\d)\.(\d\d)\.?$/.exec(x);
        if (!(m && m[1] >= 1 && m[1] <= 31 && m[2] >= 1 && m[2] <= 12)) tag = false;
        if (!/^\d+$/.test(x)) nummer = false;
        if (!tag && !nummer) return false;
    }
    return n > 0 && null0;
}

// Welches Zeichen steht für das Komma? sicher ist falsch, wenn 1,200 auch 1200 heißen kann.
function csvDezimal(daten, zeichen) {
    let komma = 0, punkt = 0, offen = '', beispiel = '';
    const spalten = daten.length ? daten[0].map((_, i) => i).filter(i => !csvKeineZahl(daten, i)) : [];
    const n = Math.min(daten.length, 20000);
    for (let r = 0; r < n; r++) for (const i of spalten) {
        const x = daten[r][i];
        if (!x || !/[.,]/.test(x) || !CSV_ZAHL.test(x)) continue;
        const m = /^[+-]?[1-9]\d{0,2}([.,])\d{3}$/.exec(x);
        if (m) { if (!offen.includes(m[1])) offen += m[1]; beispiel = beispiel || x; }
        else if (/^[+-]?(\d{1,3}(\.\d{3})+,\d+|\d*,\d+|\d{1,3}(\.\d{3}){2,})(e.*)?$/i.test(x)) komma++;
        else if (/^[+-]?(\d{1,3}(,\d{3})+\.\d+|\d*\.\d+|\d{1,3}(,\d{3}){2,})(e.*)?$/i.test(x)) punkt++;
    }
    if (komma && punkt) return { dez: komma >= punkt ? ',' : '.', sicher: false, grund: 'gemischt', beispiel };
    if (komma || punkt) return { dez: komma ? ',' : '.', sicher: true, grund: 'klar', beispiel };
    if (offen) return { dez: offen.length > 1 ? ',' : offen === ',' && zeichen === ',' ? '.' : offen, sicher: false, grund: 'offen', beispiel };
    return { dez: ',', sicher: true, grund: 'ohne', beispiel };
}

// "1.234,5" wird zu "1234.5", keine Zahl zu null
function csvZahlText(text, dez) {
    const t = String(text || '').trim().replace('−', '-').replace(/(\d)[\s\u00a0\u202f'](?=\d{3}(\D|$))/g, '$1');
    if (!CSV_ZAHL.test(t)) return null;
    const tsd = dez === ',' ? '.' : ',';
    const teile = /^([+-]?)([\d.,]+)(.*)$/.exec(t), zahl = teile[2], fertig = x => teile[1] + (x[0] === '.' ? '0' + x : x) + teile[3];
    const gruppen = new RegExp('^\\d{1,3}(\\' + tsd + '\\d{3})+$');
    const [ganz, nach, ...rest] = zahl.split(dez);
    if (rest.length) return gruppen.test('1' + zahl) || new RegExp('^\\d{1,3}(\\' + dez + '\\d{3})+$').test(zahl) ? fertig(zahl.split(dez).join('')) : null;
    if (nach !== undefined) {
        if (nach.includes(tsd) || !(/^\d*$/.test(ganz) || gruppen.test(ganz))) return null;
        return fertig(ganz.split(tsd).join('') + (nach ? '.' + nach : ''));
    }
    if (!zahl.includes(tsd)) return fertig(zahl);
    if (gruppen.test(zahl) && zahl[0] !== '0') return fertig(zahl.split(tsd).join(''));
    return zahl.split(tsd).length === 2 ? fertig(zahl.replace(tsd, '.')) : null; // einzelner Wert mit dem anderen Dezimalzeichen
}
const csvZahl = (text, dez) => { const t = csvZahlText(text, dez); return t === null ? NaN : parseFloat(t); };

function csvZahlHinweis(d, gewaehlt) {
    const name = d.dez === ',' ? 'Komma' : 'Punkt';
    if (gewaehlt) return '';
    if (d.grund === 'gemischt') return 'Die Datei mischt Komma und Punkt als Dezimalzeichen. Angenommen ist: ' + name + '. Bitte die Werte prüfen und oben umstellen, falls es nicht stimmt.';
    if (d.grund === 'offen') return 'Nicht eindeutig: „' + d.beispiel + '“ wird als ' + formatSig(csvZahl(d.beispiel, d.dez), 9) + ' gelesen. Stimmt das nicht, oben das Dezimalzeichen umstellen.';
    return '';
}

// ---------- Zeit ----------
// Liest eine Spalte als Zeit. Gerechnet wird in UTC, damit die Sommerzeit nichts verschiebt.
function csvZeitLeser(werte) {
    const probe = werte.filter(x => csvArt(x) !== '').slice(0, 500);
    if (!probe.length) return null;
    const schraeg = probe.map(x => /^(\d{1,2})\/(\d{1,2})\//.exec(x)).filter(Boolean);
    const amerika = /[ap]m$/i.test(probe[0]);
    const tagVorn = schraeg.some(m => m[1] > 12), monatVorn = !tagVorn && (schraeg.some(m => m[2] > 12) || amerika);
    const uhr = t => {
        const m = /^(\d{1,2}):(\d{2})(?::(\d{2})(?:[.,](\d{1,3})\d*)?)?\s*([ap]m)?\s*(?:Z|[+-]\d\d:?\d\d)?$/i.exec(t);
        if (!m || m[1] > 24 || m[2] > 59 || m[3] > 59) return NaN;
        let h = +m[1];
        if (m[5]) h = h % 12 + (/p/i.test(m[5]) ? 12 : 0);
        return ((h * 60 + +m[2]) * 60 + +(m[3] || 0)) * 1000 + +(m[4] || '').padEnd(3, '0');
    };
    const lies = x => {
        let j, mo, t, m = /^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:[T ,]+(.+))?$/.exec(x);
        if (m) { j = +m[1]; mo = +m[2]; t = +m[3]; } else {
            m = /^(\d{1,2})([-\/.])(\d{1,2})[-\/.](\d{4}|\d{2})(?:[T ,]+(.+))?$/.exec(x);
            if (!m) return uhr(x);
            const vorn = monatVorn && m[2] === '/';
            t = +(vorn ? m[3] : m[1]); mo = +(vorn ? m[1] : m[3]); j = +m[4] + (m[4].length === 2 ? 2000 : 0);
            m = [0, 0, 0, 0, m[5]];
        }
        if (mo < 1 || mo > 12 || t < 1 || t > 31) return NaN;
        return Date.UTC(j, mo - 1, t) + (m[4] ? uhr(m[4]) : 0);
    };
    if (probe.filter(x => !isNaN(lies(x))).length < probe.length * 0.95) return null;
    const mitDatum = /\d[-\/.]\d+[-\/.]\d/.test(probe[0]), mitUhr = /\d:\d\d/.test(probe[0]);
    return { lies, art: mitDatum ? mitUhr ? 'dz' : 'd' : 'z', unklar: schraeg.length > 0 && !tagVorn && !monatVorn };
}

// Sucht die Zeitspalte oder Datum und Uhrzeit in zwei Spalten. ms ist je Zeile die Zeit oder NaN.
function csvZeitachse(daten) {
    if (!daten.length) return null;
    const TAG = 864e5, leser = daten[0].map((_, i) => csvZeitLeser(daten.slice(0, 500).map(z => z[i])));
    const suche = art => leser.findIndex(l => l && l.art === art);
    const [voll, datum, uhr] = ['dz', 'd', 'z'].map(suche);
    const nimm = voll >= 0 ? [voll] : datum >= 0 && uhr >= 0 ? [datum, uhr] : uhr >= 0 ? [uhr] : datum >= 0 ? [datum] : null;
    if (!nimm) return null;
    const l = nimm.map(i => leser[i]);
    let ms = daten.map(z => nimm.reduce((s, i, k) => s + l[k].lies(z[i]), 0));
    const art = nimm.length > 1 ? 'dz' : l[0].art;
    if (art === 'z') { // nur Uhrzeit: nach Mitternacht geht es am nächsten Tag weiter
        let plus = 0, alt = NaN;
        ms = ms.map(t => { if (isNaN(t)) return t; if (t < alt - TAG / 2) plus += TAG; alt = t; return t + plus; });
    }
    if (ms.filter(t => !isNaN(t)).length < ms.length * 0.9) return null;
    return { spalten: nimm, ms, art, unklar: l.some(x => x.unklar) };
}
