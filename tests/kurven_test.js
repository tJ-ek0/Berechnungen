// Hüllkurven-Viewer mit einer selbst gebauten .curves-Datei. Start: node tests/kurven_test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), assert = require('assert');
const ROOT = path.join(__dirname, '..');
let gut = 0, fehler = 0;
const pruefe = (name, ist, soll) => {
    try { assert.deepStrictEqual(ist, soll); gut++; } catch (e) { fehler++; console.log('FEHLER ' + name + ': ' + JSON.stringify(ist) + ' statt ' + JSON.stringify(soll)); }
};

// ---------- Datei bauen ----------
function zip(teile) {
    const vorn = [], hinten = [];
    let ort = 0;
    Object.entries(teile).forEach(([name, text], i) => {
        const roh = Buffer.from(text), art = i % 2 ? 0 : 8, d = art ? zlib.deflateRawSync(roh) : roh, n = Buffer.from(name), k = Buffer.alloc(30), z = Buffer.alloc(46);
        k.writeUInt32LE(0x04034b50, 0); k.writeUInt16LE(art, 8); k.writeUInt32LE(d.length, 18); k.writeUInt32LE(roh.length, 22); k.writeUInt16LE(n.length, 26);
        z.writeUInt32LE(0x02014b50, 0); z.writeUInt16LE(art, 10); z.writeUInt32LE(d.length, 20); z.writeUInt32LE(roh.length, 24); z.writeUInt16LE(n.length, 28); z.writeUInt32LE(ort, 42);
        vorn.push(k, n, d); hinten.push(z, n); ort += 30 + n.length + d.length;
    });
    const verz = Buffer.concat(hinten), e = Buffer.alloc(22);
    e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(Object.keys(teile).length, 10); e.writeUInt32LE(verz.length, 12); e.writeUInt32LE(ort, 16);
    return Buffer.concat([...vorn, verz, e]);
}
const hex = p => { const b = Buffer.alloc(p.length * 8); p.forEach(([x, y], i) => { b.writeFloatLE(x, 8 * i); b.writeFloatLE(y, 8 * i + 4); }); return b.toString('hex').toUpperCase(); };
const linie = f => Array.from({ length: 41 }, (_, i) => [i / 10 - 1, f(i / 10 - 1)]); // -1 bis 3 m
const spitze = (m, h) => x => Math.max(0, h * (1 - Math.abs(x - m) / 0.3));
const BESCHREIBUNG = '<EnvelopeCurve xmlns="urn:test"><Measurement xUnit="m" yUnit="mV"/><Curve uniqueId="crvRawEcho" kind="smCurve" displayMode="byDefault" label="EnvelopeCurve" description="H"><Markers><Marker uniqueId="mrkLn"/></Markers></Curve><Curve uniqueId="crvMap" kind="smCurve" displayMode="byDefault" label="Map" description="M"/><Curve uniqueId="crvThresholdEndOfProbe" kind="smCurve" displayMode="onDemand" label="ThresholdEOP" description="S"/><Marker uniqueId="mrkLn" kind="x" label="LN" description="LN_TT"/><Marker uniqueId="mrkLevel" kind="xy"/>'
    + '<Localizations>' + [['EnvelopeCurve', 'Hüllkurve'], ['Map', 'Map'], ['ThresholdEOP', 'Schwelle Sondenende'], ['LN', 'LN'], ['LN_TT', 'Sondenlänge']].map(([k, t]) => '<Localization key="' + k + '"><Text locale="en">x</Text><Text locale="de">' + t + '</Text></Localization>').join('') + '</Localizations></EnvelopeCurve>';
const satz = (nr, echo, zusatz = {}) => ({ // zusatz.geraet: anderer Gerätename
    ['Content/SequentialRecords/Record' + nr + '/Record.xml']: '\ufeff<?xml version="1.0" encoding="utf-8"?><Record><Info DeviceName="' + (zusatz.geraet || 'TESTGERÄT') + '" TagName="&lt;img src=x onerror=alert(1)&gt;" SerialNumber="0000" Comment="" RecTime="2024-02-01T08:00:' + String(nr).padStart(2, '0') + '.123+01:00" XUnit="' + (zusatz.einheit || 'm') + '"/>'
        + '<Parameters><Parameter Id="Parameters.SB_FilteredDistance_1" Unit="m" Type="Float4" Quality="Readable" Value="' + echo + '" Label="a|99_DistanceX"/><Parameter Id="Parameters.SB_TankType_1" Unit="" Type="UInt16" Quality="Readable" Value="32816" Enum="b|BypassPipe" Label="c|TankType"/><Parameter Id="Parameters.X" Unit="" Type="Float4" Quality="Invalid" Value="7" Label="d|Hidden"/>' + (zusatz.werte || '') + '</Parameters>'
        + '<Markers><Marker Id="mrkLn" XValue="2.5" YValue="0"/><Marker Id="mrkLevel" XValue="' + echo + '" YValue="200"/><Marker Id="mrkWeit" XValue="9" YValue="0"/></Markers></Record>',
    ['Content/SequentialRecords/Record' + nr + '/Curves.xml']: '<CurveData><Curves><Curve Id="crvRawEcho" Points1="' + (zusatz.hex || hex(linie(spitze(echo, 200)))) + '" Points2=""/><Curve Id="crvThresholdEndOfProbe" Points1="" Points2="' + hex([[1.5, -90], [3, -80]]) + '"/></Curves></CurveData>',
});
const datei = (saetze, version = '1.00.02', beschreibung = BESCHREIBUNG) => zip({
    'Content/GeneralInfo.txt': '\ufeffContentVersion=' + version, 'Content/GlobalInfo.xml': '<GlobalInfo DtmType="Testgerät / HART"/>', 'Content/ECDescription.xml': beschreibung,
    ...Object.assign({}, ...saetze), 'Content/SpecialRecords/crvMap/Record.xml': '<Record><Info/></Record>', 'Content/SpecialRecords/crvMap/Curves.xml': '<CurveData><Curve Id="crvMap" Points1="' + hex([[0, -50], [2, -5]]) + '" Points2=""/></CurveData>',
});
// Record10 muss nach Record2 kommen
const normal = datei([satz(1, 1), satz(10, 2), satz(2, 1.5)]);

// ---------- Seite ----------
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
(async () => {
    const server = http.createServer((q, a) => fs.readFile(path.join(ROOT, path.normalize(q.url.split('?')[0])), (e, d) => { a.writeHead(e ? 404 : 200, { 'Content-Type': TYPEN[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); a.end(d); })).listen(0);
    await new Promise(f => server.once('listening', f));
    const browser = await chromium.launch(), basis = 'http://localhost:' + server.address().port + '/';
    const auf = async (dateien, optionen = {}) => {
        const ctx = await browser.newContext({ locale: 'de-DE', serviceWorkers: 'block', acceptDownloads: true, viewport: { width: 1280, height: 900 }, ...optionen }), p = await ctx.newPage();
        p.setDefaultTimeout(8000);
        p.on('pageerror', e => { fehler++; console.log('FEHLER Seite: ' + e.message); });
        p.on('dialog', d => { fehler++; console.log('FEHLER: Text aus der Datei wurde ausgeführt'); d.dismiss(); });
        await p.goto(basis + 'Huellkurven.html');
        await p.setInputFiles('#fileInput', dateien.map(([name, buffer]) => ({ name, mimeType: 'application/octet-stream', buffer })));
        await p.waitForFunction(() => !document.getElementById('ergebnis').hidden || !document.getElementById('fehler').classList.contains('is-hidden'));
        return p;
    };
    const text = (p, id) => p.$eval('#' + id, x => x.textContent);
    const bereich = p => p.evaluate(() => [chart.scales.x.min, chart.scales.x.max].map(x => +x.toFixed(3)));
    const laden = async (p, knopf) => { const [d] = await Promise.all([p.waitForEvent('download'), p.click(knopf)]); return { name: d.suggestedFilename(), inhalt: fs.readFileSync(await d.path()) }; };

    const pc = async () => {
        const p = await auf([['probe.curves', normal]]);
        pruefe('Kopf ohne HTML', await text(p, 'hkGeraet'), 'TESTGERÄT, <img src=x onerror=alert(1)>');
        pruefe('Reihenfolge', await p.$$eval('#satz option', l => l.map(o => o.textContent)), ['1: 01.02.2024 08:00:01', '2: 01.02.2024 08:00:02', '3: 01.02.2024 08:00:10']);
        pruefe('Kurven', await p.$$eval('#kurven button', l => l.map(b => b.textContent + ' ' + b.getAttribute('aria-pressed'))), ['Hüllkurve true', 'Schwelle Sondenende false', 'Map true']);
        pruefe('Punkte', await p.evaluate(() => { const q = saetze[0].kurven[0].punkte; return [q.length, q[0].x, q[20], +q[21].y.toFixed(2)]; }), [41, -1, { x: 1, y: 200 }, 133.33]); // 0,1 m daneben: 200 · (1 − 0,1/0,3)
        pruefe('Marken', await p.$$eval('#marken tbody tr', l => l.map(r => [...r.cells].map(c => c.textContent))), [['Füllstand', '1,000 m', '200,0 mV'], ['LNSondenlänge', '2,500 m', ''], ['Weitaußerhalb der aufgezeichneten Kurve', '9,000 m', '']]);
        pruefe('Werte', await p.$$eval('#alleWerte tbody tr', l => l.map(r => [...r.cells].map(c => c.textContent))), [['Distance X', '1 m'], ['Tank Type', 'BypassPipe']]);
        pruefe('ganze Kurve', await bereich(p), [-1, 3]);
        await p.click('#messbereich');
        pruefe('Messbereich', await bereich(p), [-0.125, 2.75]); // LN 2,5 m, minus 5 und plus 10 %
        await p.click('#weiter');
        pruefe('Ausschnitt bleibt beim Blättern', [await bereich(p), await p.$eval('#satz', s => s.value)], [[-0.125, 2.75], '1']);
        await p.click('text=Ganze Kurve');
        await p.selectOption('#vergleich', '0');
        pruefe('Vergleich', await p.evaluate(() => chart.data.datasets.map(d => d.label)), ['Hüllkurve', 'Map', 'Vergleich Hüllkurve 01.02.2024 08:00:01']);
        await p.click('#kurven button:has-text("Map")');
        const ort = await p.evaluate(() => ({ x: chart.scales.x.getPixelForValue(1.02), y: chart.chartArea.top + 90 }));
        await p.locator('#bild').hover({ position: ort });
        pruefe('Ablesen', await p.evaluate(() => [chart.tooltip.title[0], ...chart.tooltip.body.map(b => b.lines[0])]), ['1,000 m', ' 0,0 mV  Hüllkurve', ' 200,0 mV  Vergleich Hüllkurve 01.02.2024 08:00:01']);
        await p.click('#abspielen');
        await p.waitForFunction(() => nr === 2 && !uhr);
        pruefe('Abspielen endet', await text(p, 'abspielen'), 'Abspielen');
        const csv = await laden(p, 'text=Messpunkte als CSV');
        pruefe('CSV', [csv.name, ...csv.inhalt.toString().replace('\ufeff', '').split('\r\n').slice(0, 2)], ['probe_3.csv', '"Hüllkurve Distanz (m)";"Hüllkurve (mV)";"Schwelle Sondenende Distanz (m)";"Schwelle Sondenende (mV)";"Map Distanz (m)";"Map (mV)"', '-1;0;1,5;-90;0;-50']);
        await p.uncheck('#mitNamen');
        const pdf = await laden(p, 'text=Als PDF speichern');
        pruefe('PDF ohne Namen', [pdf.name, pdf.inhalt.subarray(0, 4).toString(), /onerror|0000\)|probe/.test(pdf.inhalt.toString('latin1'))], ['Huellkurve_3.pdf', '%PDF', false]);
        await p.click('.file-remove');
        pruefe('geschlossen', await p.evaluate(() => [ergebnis.hidden, saetze.length]), [true, 0]);
        await p.context().close();
    };
    const handy = async () => {
        const p = await auf([['a.curves', normal], ['b.curves', datei([satz(1, 1, { einheit: 'ft' })], '2.0')]], { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
        pruefe('zwei Dateien', [await p.locator('#satz option').count(), await text(p, 'hinweise')], [4, 'b.curves hat die Dateiversion 2.0. Geprüft ist nur 1.00.02. Vergleiche die Kurve mit FieldCare oder DeviceCare.TESTGERÄT: Dieser Viewer ist nur mit Dateien vom Levelflex FMP55 und Micropilot FMR67 geprüft. Vergleiche Kurven und Werte mit FieldCare oder DeviceCare.']);
        await p.selectOption('#vergleich', '3');
        pruefe('verschiedene Einheiten', /verschiedene Einheiten/.test(await text(p, 'hinweise')), true);
        await p.click('.hk-mehr summary');
        pruefe('Handybreite', await p.evaluate(() => document.documentElement.scrollWidth), 390);
        const c = p.locator('#bild'); await c.scrollIntoViewIfNeeded();
        const b = await c.boundingBox(), cdp = await p.context().newCDPSession(p), y = b.y + 200, m = b.x + b.width / 2, an = (typ, d) => cdp.send('Input.dispatchTouchEvent', { type: typ, touchPoints: d ? [{ x: m - d, y, id: 0 }, { x: m + d, y, id: 1 }] : [] });
        await an('touchStart', 40); await an('touchMove', 60); await an('touchMove', 80); await an('touchEnd');
        const [von, bis] = await bereich(p);
        pruefe('Zwei Finger', bis - von > 1.7 && bis - von < 2.3, true); // halber Bereich von 4 m
        await p.context().close();
    };
    const geraete = async () => {
        for (const [g, titel, satzteil, warnung] of [['FMP51', 'Levelflex', /zieht die Map von der Hüllkurve ab/, false], ['FMR51', 'Micropilot', /10 dB Abstand/, true], ['FMR67', 'Micropilot', /10 dB Abstand/, false], ['FMR60B', 'Micropilot', /10 dB Abstand/, true], ['FMU90', 'Prosonic', /nicht abgezogen/, true]]) {
            const p = await auf([['g.curves', datei([satz(1, 1, { geraet: g })])]]);
            const t = await text(p, 'lesen');
            pruefe('Erklärung ' + g, [t.includes('(' + titel + ')'), satzteil.test(t), /nur mit Dateien vom Levelflex/.test(await text(p, 'hinweise'))], [true, true, warnung]);
            await p.context().close();
        }
    };
    // Micropilot: Skala in dB, Echo 26,5 dB über der Bewertungskurve, danach eine Aufzeichnung ohne Echo
    const radar = async () => {
        const w = (id, wert, einheit, text = '') => '<Parameter Id="Parameters.SMR_' + id + '_1" Unit="' + einheit + '" Type="Float4" Quality="Readable" Value="' + wert + '" Enum="' + (text && 'e|' + text) + '" Label="l|' + id + '"/>';
        const werte = (abs, rel, echo, modus) => w('AbsoluteEchoAmplitude', abs, 'dB') + w('RelativeEchoAmplitude', rel, 'dB') + w('AbsoluteEopAmplitude', 0, 'dB') + w('FoundTargets', 1, '', echo) + w('TargetingMode', 2, '', modus);
        const kurve = h => hex(linie(x => spitze(1, h)(x) - 62));
        const p = await auf([['r.curves', datei([satz(1, 1, { geraet: 'FMR67', hex: kurve(40), werte: werte(-22, 26.5, 'LevelX', 'ShortTimeHistory') }), satz(2, 1, { geraet: 'FMR67', hex: kurve(3), werte: werte(0, 0, 'None', 'HistoryOff') })], '1.00.02', BESCHREIBUNG.replace('yUnit="mV"', 'yUnit="dB"'))]]);
        const stand = async () => [await p.$$eval('#werte tbody tr', l => l.map(r => [...r.cells].map(c => c.textContent).join(': '))), await p.$eval('#lesen p', x => x.textContent), await p.$eval('#marken tbody tr td:nth-child(3)', x => x.textContent), await p.evaluate(() => chart.scales.y.min)];
        // tiefster Punkt −62 dB, darunter mindestens 5 dB Luft, auf Zehner gerundet
        pruefe('Radar mit Echo', await stand(), [['Distanz: 1 m', 'Gefundene Echos: Füllstand', 'Absolute Echoamplitude: -22 dB', 'Relative Echoamplitude: 26,5 dB', 'Absolute Amplitude Tankboden: kein Echo', 'Auswertemodus: Kurzzeithistorie'], 'In dieser Aufzeichnung liegt das Echo 26,5 dB über der Bewertungskurve.', '200,0 dB', -70]);
        pruefe('Kurzzeithistorie', /Die Map berücksichtigt es dabei nicht/.test(await text(p, 'lesen')), true);
        await p.click('#weiter');
        const [zeilen, satz1, marke] = await stand();
        await p.click('#kurven button:has-text("Map")'); // die Map der Testdatei reicht bis −5
        pruefe('Skala bleibt beim Blättern', await p.evaluate(() => [chart.scales.y.min, chart.scales.y.max]), [-70, -20]); // stärkste Spitze der ersten Aufzeichnung: 40 − 62 = −22 dB
        pruefe('Radar ohne Echo', [zeilen.slice(1, 4), /kein Echo gefunden/.test(satz1), marke, /unterhalb der Map ignoriert/.test(await text(p, 'lesen'))], [['Gefundene Echos: keine', 'Absolute Echoamplitude: kein Echo', 'Relative Echoamplitude: kein Echo'], true, 'kein Echo', true]);
        await p.context().close();
    };
    // Typische Kurvenbilder: Was die Skizze zeigt, muss zur Aussage passen
    const bilder = async () => {
        const p = await auf([['g.curves', datei([satz(1, 1, { geraet: 'FMU90' })])]], { viewport: { width: 390, height: 844 } });
        pruefe('Bilder folgen der Datei', await p.evaluate(() => document.getElementById('bilder').dataset.art), 'ultraschall');
        await p.click('#bilder [data-art="tdr"]');
        pruefe('Bilder umschalten', await p.evaluate(() => [document.querySelectorAll('.kb-karte').length, document.activeElement.textContent, document.documentElement.scrollWidth, /NaN|undefined/.test(document.getElementById('bilder').innerHTML)]), [6, 'Levelflex', 390, false]);
        const fehlt = await p.evaluate(() => Object.entries(KURVENBILDER).flatMap(([art, g]) => g.bilder.flatMap(({ titel, b: bau }) => Array.from({ length: 200 }, (_, n) => { // n = 0: Standard wie in der Übersicht, sonst Zufallswerte wie im Trainer
            const b = bau((standard, von, bis) => n ? von + Math.round(Math.random() * (bis - von)) : standard);
            const f = Object.fromEntries(b.kurven), signal = f.diff || f.huelle, grenze = x => Math.max(...[f.schwelle, f.bew, f.map].filter((k, i) => k && !(i === 2 && f.diff)).map(k => k(x)).filter(y => y !== null));
            const frei = []; // Stellen, an denen das Signal über Schwelle und Map liegt
            for (let x = 9; x <= 88; x++) if (signal(x) > grenze(x)) frei.push(x);
            const ok = b.misst === undefined ? !frei.length : frei.includes(b.misst) && signal(b.misst) > grenze(b.misst) + 5;
            const richtig = (b.misst === b.echt) === (titel === 'So soll es aussehen') || b.echt === undefined;
            return ok && richtig ? [] : [art + ': ' + titel + ' ' + JSON.stringify([b.echt, b.misst])];
        }).flat())).slice(0, 8));
        pruefe('Skizzen passen zur Aussage', fehlt, []);
        await p.context().close();
    };
    // Trainer: Runden durchspielen, einmal alles richtig, einmal alles falsch
    const trainer = async () => {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE', serviceWorkers: 'block' });
        const p = await ctx.newPage(), js = [];
        p.setDefaultTimeout(5000);
        p.on('pageerror', e => js.push(e.message));
        await p.goto(basis + 'Huellkurven_Trainer.html');
        const runde = (art, treffen) => p.evaluate(([art, treffen]) => {
            const $ = id => document.getElementById(id), probleme = [];
            document.querySelector('#wahl [data-art="' + art + '"]').click();
            let vorher = '';
            for (let i = 0; i < 10; i++) {
                const g = KURVENBILDER[$('bild').dataset.art], knoepfe = [...$('antworten').children], frage = $('bild').innerHTML;
                if (knoepfe.length !== g.bilder.length || new Set(knoepfe.map(k => k.textContent)).size !== knoepfe.length) probleme.push('Antworten');
                if (/>Füllstand<|echtes Ende|NaN|undefined/.test(frage)) probleme.push('Frage verrät die Lösung: ' + i);
                if (!$('nummer').textContent.includes('Frage ' + (i + 1) + ' von 10')) probleme.push($('nummer').textContent);
                const soll = window.__loesung();
                const wahl = treffen ? soll : (soll + 1) % knoepfe.length;
                knoepfe[wahl].click();
                const gruen = [...$('antworten').children].findIndex(k => k.className === 'richtig');
                if (gruen !== soll) probleme.push('Lösung ' + gruen + ' statt ' + soll);
                if (!$('loesungText').textContent.includes(g.bilder[soll].tun)) probleme.push('Abhilfe fehlt');
                if (document.activeElement !== $('weiter')) probleme.push('Fokus');
                if (document.documentElement.scrollWidth > 390) probleme.push('zu breit');
                const jetzt = $('bild').dataset.art + soll;
                if (jetzt === vorher) probleme.push('zweimal hintereinander');
                vorher = jetzt;
                $('weiter').click();
            }
            return [probleme, $('endeTitel').textContent, $('nochmal').hidden, $('frage').hidden];
        }, [art, treffen]);
        // Die Reihenfolge der Bilder über die gezeichnete Skizze merken
        await p.evaluate(() => {
            let letzte;
            Object.values(KURVENBILDER).forEach(g => g.bilder.forEach((bild, i) => { const alt = bild.b; bild.b = z => Object.assign(alt(z), { __nr: i }); }));
            const alt = window.kurvenbildSvg;
            window.kurvenbildSvg = (b, offen) => { letzte = b.__nr; return alt(b, offen); };
            window.__loesung = () => letzte;
        });
        for (const art of ['tdr', 'radar', 'ultraschall', 'alle']) {
            pruefe('Trainer ' + art + ' alles richtig', await runde(art, true), [[], '10 von 10 richtig', true, true]);
            pruefe('Trainer ' + art + ' alles falsch', await runde(art, false), [[], '0 von 10 richtig', false, true]);
        }
        await p.click('#nochmal');
        pruefe('Fehler wiederholen', /Frage 1 von 10/.test(await text(p, 'nummer')), true);
        await p.click('#tipp');
        pruefe('Tipp', (await text(p, 'hinweis')).length > 10, true);
        pruefe('Skizze gestaltet', await p.evaluate(() => getComputedStyle(document.querySelector('#bild .kb-linie')).fill), 'none');
        pruefe('Keine Fehler im Trainer', js, []);
        await ctx.close();
    };
    const kaputt = async () => {
        for (const [name, inhalt, soll] of [
            ['x.crv', Buffer.from('abc'), /\.crv aus dem ToF Tool/], ['x.curves', Buffer.from('nur Text'), /keine \.curves-Datei/], ['x.curves', normal.subarray(0, 900), /unvollständig/],
            ['x.curves', zip({ 'a.txt': 'x' }), /keine Hüllkurven/], ['x.curves', datei([satz(1, 1, { hex: 'ABC' })]), /anders gespeichert/],
            ['x.curves', datei([satz(1, 1, { hex: hex([[2, 1], [1, 1]]) })]), /anders gespeichert/], ['x.curves', Buffer.alloc(0), /keine \.curves-Datei/],
        ]) {
            const p = await auf([[name, inhalt]]);
            const t = await text(p, 'fehler');
            pruefe('Meldung ' + soll, soll.test(t) || t, true);
            await p.context().close();
        }
    };
    await Promise.all([pc, handy, geraete, radar, bilder, trainer, kaputt].map(f => f().catch(e => { fehler++; console.log('FEHLER ' + f.name + ': ' + e.message.split('\n').slice(0, 4).join(' ')); })));
    await browser.close(); server.close();
    console.log(gut + ' Prüfungen bestanden, ' + fehler + ' Fehler');
    process.exit(fehler ? 1 : 0);
})();
