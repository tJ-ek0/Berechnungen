// CSV-Einlesen (csv-lesen.js) und beide CSV-Seiten mit schwierigen Dateien. Start: node tests/csv_test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const ROOT = path.join(__dirname, '..');
let gut = 0, fehler = 0;
const pruefe = (name, ist, soll) => {
    try { assert.deepStrictEqual(JSON.parse(JSON.stringify(ist)), soll); gut++; } catch (e) { fehler++; console.log('FEHLER ' + name + ': ' + JSON.stringify(ist) + ' statt ' + JSON.stringify(soll)); }
};

// ---------- Teil 1: Einlesen ohne Browser ----------
const k = vm.createContext({ TextDecoder, formatDE: (x, n) => x.toFixed(n).replace('.', ','), formatSig: x => String(x).replace('.', ',') });
vm.runInContext(fs.readFileSync(path.join(ROOT, 'csv-lesen.js'), 'utf8'), k);
const js = a => vm.runInContext(a, k);
const zahl = (t, d) => { k._t = t; k._d = d; const v = js('csvZahl(_t, _d)'); return Number.isNaN(v) ? 'NaN' : v; };
[['1.234,5', ',', 1234.5], ['1,234.5', '.', 1234.5], ['1,200', '.', 1200], ['1,200', ',', 1.2], ['1.200', ',', 1200], ['0.123', ',', 0.123], ['0,123', '.', 0.123],
    ['1.234.567', ',', 1234567], ['1 234,5', ',', 1234.5], ['-0,5', ',', -0.5], ['−3,2', ',', -3.2], ['+7', ',', 7], [',5', ',', 0.5], ['1,5E3', ',', 1500], ['12.5', ',', 12.5],
    ['12,34,5', ',', 'NaN'], ['1.23,4', ',', 'NaN'], ['01.02.2024', ',', 'NaN'], ['---', ',', 'NaN'], ['', ',', 'NaN'], ['12 bar', ',', 'NaN']]
    .forEach(([t, d, soll]) => pruefe('Zahl ' + t + ' mit ' + d, zahl(t, d), soll));

const lies = (text, kopf) => { k._x = text; k._k = kopf || 'auto'; return js('(() => { const z = csvTrennzeichen(_x), t = csvAufteilen(csvZerlegen(_x, z), _k), d = csvDezimal(t.daten, z), a = csvZeitachse(t.daten); return { z, kopf: t.kopf, n: t.daten.length, erste: t.daten[0], vorspann: t.vorspann, dez: d.dez, sicher: d.sicher, zeit: a && { sp: a.spalten, art: a.art, ms: a.ms, unklar: a.unklar } }; })()'); };
let r = lies('1,00;2,00;3,00\n2,00;3,00;4,00\n');
pruefe('Dezimalkommas ohne Kopf', [r.z, r.kopf, r.n, r.dez], [';', ['Spalte 1', 'Spalte 2', 'Spalte 3'], 2, ',']);
r = lies('Gerät: Logger\nSeriennummer;4711\n\nZeit;Druck;Temp\n;bar;°C\n01.02.2024 08:00;1,5;20\n01.02.2024 08:01;1,6;21\n');
pruefe('Vorspann und Einheitenzeile', [r.kopf, r.n, r.vorspann], [['Zeit', 'Druck (bar)', 'Temp (°C)'], 2, 2]);
r = lies('Zeit;Wert\n01.02.2024 08:00;---\n01.02.2024 08:01;Fehler\n01.02.2024 08:02;1,5\n01.02.2024 08:03;1,6\n');
pruefe('Fehlwerte am Anfang bleiben Daten', [r.kopf, r.n, r.vorspann], [['Zeit', 'Wert'], 4, 0]);
r = lies('Name;Ort\nPumpe;Halle 1\nVentil;Halle 2\n');
pruefe('nur Text', [r.kopf, r.n, r.zeit], [['Name', 'Ort'], 2, null]);
r = lies('Rohr;Länge\n5" Rohr;1,5\n"3"" Rohr; kurz";2,5\n');
pruefe('Zollzeichen und Anführungszeichen', [r.n, r.erste[0]], [2, '5" Rohr']);
r = lies('Time,Flow,Total\n2024-02-01 08:00:00,1.0,"1,200"\n2024-02-01 08:01:00,1.1,"1,201"\n');
pruefe('englisch', [r.z, r.dez, r.sicher], [',', '.', true]);
r = lies('A;B\n1,200;5\n1,300;6\n'); pruefe('1,200 allein ist unklar', [r.dez, r.sicher], [',', false]);
r = lies('Tag;Wert\n01.02;1,5\n02.02;2,5\n'); pruefe('Tag.Monat zählt nicht als Dezimalpunkt', [r.dez, r.sicher], [',', true]);
r = lies('A;B\n1;2\n3;4\n', 'keine'); pruefe('keine Kopfzeile', [r.n, r.erste], [3, ['A', 'B']]);

const utc = Date.UTC(2024, 1, 1, 8);
r = lies('Datum;Uhrzeit;P\n01.02.2024;08:00:00;1\n01.02.2024;08:01:00;2\n'); pruefe('Datum und Uhrzeit getrennt', r.zeit, { sp: [0, 1], art: 'dz', ms: [utc, utc + 6e4], unklar: false });
r = lies('Zeit;P\n23:59:00;1\n00:01:00;2\n'); pruefe('über Mitternacht', r.zeit.ms[1] - r.zeit.ms[0], 12e4);
r = lies('Zeit;P\n31.03.2024 01:30;1\n31.03.2024 03:30;2\n'); pruefe('Sommerzeit verschiebt nichts', r.zeit.ms[1] - r.zeit.ms[0], 72e5);
r = lies('Time,P\n02/13/2024 1:00:00 PM,1\n02/13/2024 1:00:10 PM,2\n'); pruefe('US-Datum', r.zeit.ms[0], Date.UTC(2024, 1, 13, 13));
r = lies('Zeit;P\n01/02/2024 08:00;1\n02/02/2024 08:00;2\n'); pruefe('Schrägstrich ist unklar, Tag zuerst', [r.zeit.ms[0], r.zeit.unklar], [utc, true]);
const kod = (t, e) => { k._b = Uint8Array.from(Buffer.from(t, e)).buffer; return js('csvText(_b)').text.replace(/^\uFEFF/, ''); };
pruefe('Zeichensätze', [kod('Füllhöhe', 'utf8'), kod('Füllhöhe', 'latin1'), kod('\uFEFFFüllhöhe', 'utf16le')], ['Füllhöhe', 'Füllhöhe', 'Füllhöhe']);

// ---------- Teil 2: beide Seiten im Browser ----------
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
(async () => {
    const server = http.createServer((q, a) => fs.readFile(path.join(ROOT, path.normalize(q.url.split('?')[0])), (e, d) => { a.writeHead(e ? 404 : 200, { 'Content-Type': TYPEN[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); a.end(d); })).listen(0);
    await new Promise(f => server.once('listening', f));
    const browser = await chromium.launch(), basis = 'http://localhost:' + server.address().port + '/';
    const uhr = i => '01.02.2024 ' + [8 + Math.floor(i / 60), i % 60, 0].map(x => String(x).padStart(2, '0')).join(':');
    const de = x => x.toFixed(2).replace('.', ',');
    const normal = 'Zeit;Füllhöhe (m);Nr\n' + Array.from({ length: 60 }, (_, i) => uhr(i < 30 ? i : i + 300) + ';' + de(i / 10) + ';00' + (100 + i)).join('\n') + '\n';
    const auf = async (seite, inhalt, optionen = {}) => {
        const ctx = await browser.newContext({ locale: 'de-DE', serviceWorkers: 'block', acceptDownloads: true, viewport: { width: 390, height: 800 }, ...optionen }), p = await ctx.newPage();
        p.setDefaultTimeout(8000);
        p.on('pageerror', e => { fehler++; console.log('FEHLER ' + seite + ': ' + e.message); });
        await p.goto(basis + seite + '.html');
        await p.setInputFiles('#fileInput', { name: 'test.csv', mimeType: 'text/csv', buffer: Buffer.isBuffer(inhalt) ? inhalt : Buffer.from(inhalt) });
        await p.waitForFunction(() => document.querySelector('#previewBody tr, .chart-wrap canvas') || !document.getElementById('fehler').classList.contains('is-hidden'));
        return p;
    };
    const laden = async (p, knopf) => { const [d] = await Promise.all([p.waitForEvent('download'), p.click(knopf)]); return fs.readFileSync(await d.path()); };
    const text = (p, id) => p.textContent('#' + id);

    const umwandler = async () => {
        const p = await auf('csv', Buffer.from(normal, 'latin1'));
        pruefe('Kopf', await p.$$eval('#previewHead th', l => l.map(x => x.textContent)), ['Zeit', 'Füllhöhe (m)', 'Nr']);
        // Kopf und Werte stehen wirklich als Tabelle da: gleiche Zeile, gleiche Spaltenkante
        pruefe('Tabelle ist eine Tabelle', await p.evaluate(() => {
            const o = s => [...document.querySelectorAll(s)].map(x => x.getBoundingClientRect()), a = o('#previewHead th'), b = o('#previewBody tr:first-child td');
            return [a.every(x => x.top === a[0].top), b.every(x => x.top === b[0].top), a.every((x, i) => Math.abs(x.left - b[i].left) < 1), document.documentElement.scrollWidth];
        }), [true, true, true, 390]);
        await p.click('.col-toggle >> nth=0');
        await p.selectOption('#decimalAction', 'comma_to_dot');
        pruefe('Vorschau zeigt die Umwandlung', await p.$$eval('#previewBody tr:nth-child(16) td', l => l.map(x => x.textContent)), ['1.50', '00115']);
        await p.selectOption('#kopfzeile', 'erste');
        pruefe('Ausgeblendete Spalte bleibt aus', await p.$$eval('#previewHead th', l => l.map(x => x.textContent)), ['Füllhöhe (m)', 'Nr']);
        pruefe('gespeicherte CSV', (await laden(p, '#exportBar button:has-text("Komma")')).toString().split('\r\n').slice(0, 2), ['\uFEFFFüllhöhe (m),Nr', '0.00,00100']);
        pruefe('PDF', (await laden(p, '#exportBar button:has-text("PDF")')).subarray(0, 4).toString(), '%PDF');
        await p.context().close();
    };
    const englisch = async () => {
        const p = await auf('csv', 'Time,Total\n2024-02-01,"1,200"\n2024-02-02,"1,201"\n2024-02-03,1.5\n');
        await p.selectOption('#decimalAction', 'dot_to_comma');
        pruefe('Tausenderkomma', await p.$$eval('#previewBody tr', l => l.map(x => x.cells[1].textContent)), ['1200', '1201', '1,5']);
        await p.context().close();
        const u = await auf('csv', 'A;B\n1,200;1\n1,300;2\n');
        pruefe('Hinweis bei 1,200', /Nicht eindeutig/.test(await text(u, 'hinweise')), true);
        await u.selectOption('#decimalAction', 'dot_to_comma');
        await u.selectOption('#dezimal', '.');
        pruefe('umgestellt', [await u.$eval('#previewBody td', x => x.textContent), await text(u, 'hinweise')], ['1200', '']);
        await u.context().close();
        const l = await auf('csv', '');
        pruefe('leere Datei', await text(l, 'fehler'), 'Die Datei ist leer.');
        await l.context().close();
    };
    const gross = async () => {
        const p = await auf('csv', 'Zeit;A;B\n' + '01.02.2024 08:00;1,5;2,5\n'.repeat(200000));
        pruefe('200.000 Zeilen', [await text(p, 'statRows'), await p.locator('#previewBody tr').count()], ['200.000', 501]);
        await p.context().close();
    };
    const diagramm = async () => {
        const p = await auf('csvauswertung', normal, { viewport: { width: 1280, height: 700 } });
        pruefe('Spalten ohne Nummern', await p.$$eval('#spalten button', l => l.map(x => x.textContent)), ['Füllhöhe (m)']);
        pruefe('Lücke', await text(p, 'hinweise'), 'Eine Lücke in der Aufzeichnung: 5,02 Stunden von 08:29:00 bis 13:30:00.');
        pruefe('Linie unterbrochen', await p.evaluate(() => diagramme[0].data.datasets[0].data.filter(x => x.y === null).length), 1);
        pruefe('Mittelwert', await p.$eval('.stat-row:nth-child(6) .stat-value', x => x.textContent), '2,95'); // 0 bis 5,9 in 0,1
        pruefe('Achse mit Komma', await p.evaluate(() => diagramme[0].scales.y.ticks.every(t => !t.label.includes('.'))), true);
        pruefe('runde Uhrzeiten', await p.evaluate(() => diagramme[0].scales.x.ticks.slice(0, 2).map(t => t.label)), ['08:00', '08:30']);
        const breite = () => p.evaluate(() => diagramme[0].scales.x.max - diagramme[0].scales.x.min), voll = await breite();
        const c = p.locator('canvas').first();
        await p.evaluate(() => window.scrollTo(0, 100)); await c.hover();
        const y = await p.evaluate(() => scrollY);
        await p.mouse.wheel(0, 100); await p.waitForTimeout(300);
        pruefe('Mausrad scrollt die Seite', [await p.evaluate(() => scrollY) > y, await breite() === voll], [true, true]);
        await c.hover(); await p.keyboard.down('Control'); await p.mouse.wheel(0, -200); await p.waitForTimeout(300); await p.keyboard.up('Control');
        pruefe('Strg und Mausrad zoomt', await breite() < voll, true);
        await p.click('.reset-btn'); pruefe('Zoom zurück', await breite(), voll);
        pruefe('PDF', (await laden(p, '#pdfBtn')).subarray(0, 4).toString(), '%PDF');
        await p.context().close();
    };
    const finger = async () => {
        const p = await auf('csvauswertung', normal, { hasTouch: true, isMobile: true });
        const c = p.locator('canvas').first(); await c.scrollIntoViewIfNeeded();
        const b = await c.boundingBox(), cdp = await p.context().newCDPSession(p), y = b.y + 80, m = b.x + b.width / 2;
        const breite = () => p.evaluate(() => diagramme[0].scales.x.max - diagramme[0].scales.x.min), voll = await breite();
        const an = (typ, d) => cdp.send('Input.dispatchTouchEvent', { type: typ, touchPoints: d ? [{ x: m - d, y, id: 0 }, { x: m + d, y, id: 1 }] : [] });
        await an('touchStart', 40); await an('touchMove', 60); await an('touchMove', 80); await an('touchEnd');
        const rest = await breite() / voll * 100; // etwa die Hälfte, die y-Achse wird beim Zoomen etwas breiter
        pruefe('Zwei Finger halbieren den Bereich', rest > 45 && rest < 55, true);
        pruefe('Handybreite', await p.evaluate(() => document.documentElement.scrollWidth), 390);
        await p.context().close();
    };
    await Promise.all([umwandler, englisch, gross, diagramm, finger].map(f => f().catch(e => { fehler++; console.log('FEHLER ' + f.name + ': ' + e.message.split('\n').slice(0, 4).join(' ')); })));
    await browser.close(); server.close();
    console.log(gut + ' Prüfungen bestanden, ' + fehler + ' Fehler');
    process.exit(fehler ? 1 : 0);
})();
