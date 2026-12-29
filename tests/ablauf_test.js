// Abläufe über mehrere Seiten: Übernahme ins Kalibrierprotokoll, Messstellen sichern und einlesen, QR-Etikett.
// Start: node tests/ablauf_test.js   (mit jsqr und pngjs im Suchpfad wird der QR-Code auch zurückgelesen)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
let fehler = 0;
(async () => {
    const server = http.createServer((q, r) => fs.readFile(path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0]))), (e, d) => {
        r.writeHead(e ? 404 : 200, { 'Content-Type': TYPEN[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d);
    })).listen(0);
    await new Promise(r => server.once('listening', r));
    const basis = 'http://localhost:' + server.address().port + '/', browser = await chromium.launch();
    const test = async (name, f) => {
        const ctx = await browser.newContext({ locale: 'de-DE', serviceWorkers: 'block', acceptDownloads: true }), p = await ctx.newPage();
        p.setDefaultTimeout(5000);
        const dialoge = []; let antwort = true;
        p.on('dialog', d => { dialoge.push(d.message()); return antwort ? d.accept() : d.dismiss(); });
        p.on('pageerror', e => { fehler++; console.log('FEHLER ' + name + ': ' + e.message); });
        try { await f(p, dialoge, a => { antwort = a; }); console.log('ok    ' + name); } catch (e) { fehler++; console.log('FEHLER ' + name + ': ' + e.message.split('\n').slice(0, 6).join(' ')); }
        await ctx.close();
    };
    const wert = (p, id) => p.inputValue('#' + id), text = (p, id) => p.textContent('#' + id);
    const speichern = async (p, name) => { await p.click('.stelle-zeile button:has-text("Speichern")'); await p.fill('.stelle-neu input', name); await p.click('.stelle-neu button:has-text("Sichern")'); };

    await test('Protokoll: Füllstand über Druck mit Messstelle', async p => {
        await p.goto(basis + 'Fuellstand_Druck.html');
        await p.selectOption('#aufbau', 'dm');
        await speichern(p, 'LT-101');
        await p.click('.ins-protokoll');
        await p.waitForURL('**/Kalibrierprotokoll.html');
        assert.deepStrictEqual([await wert(p, 'f_tag'), await wert(p, 'f_lrv'), await wert(p, 'f_urv'), await wert(p, 'f_unit'), await wert(p, 'f_out')], ['LT-101', '-376.58', '-82.376', 'mbar', '420']);
        assert.match(await text(p, 'soll_2'), /-229,478/);
        await p.fill('#af_0', '4.01'); await p.reload();
        assert.strictEqual(await wert(p, 'af_0'), '4.01', 'Neuladen verliert Messwerte');
    });
    await test('Protokoll: Stromausgang, Kalibrierpunkte, SPS, Druck', async p => {
        for (const [seite, vor, soll] of [
            ['Stromausgang', () => p.selectOption('#signalbereich', '0-10V'), ['0', '400', 'm³/h', '010', '0.5']],
            ['Kalibrierpunkte', () => p.fill('#grenzwert', '0.2'), ['0', '100', 'm³/h', '420', '0.2']],
            ['SPS_Skalierung', () => p.fill('#mb1', '250'), ['0', '250', 'm³/h', '420', '0.2']],
            ['Druckkalibrierung', () => p.fill('#span_max', '6'), ['0', '6', 'bar', '420', '0.5']]]) {
            await p.goto(basis + seite + '.html'); await vor(); await p.click('.ins-protokoll'); await p.waitForURL('**/Kalibrierprotokoll.html');
            assert.deepStrictEqual([await wert(p, 'f_lrv'), await wert(p, 'f_urv'), await wert(p, 'f_unit'), await wert(p, 'f_out'), await wert(p, 'f_tol')], soll, seite);
        }
    });
    await test('Protokoll: volles Protokoll nur nach Rückfrage überschreiben', async (p, dialoge, antwort) => {
        await p.goto(basis + 'Kalibrierprotokoll.html');
        await p.fill('#f_tag', 'ALT'); await p.fill('#f_kaltyp', 'MC6'); await p.fill('#al_1', '8');
        antwort(false);
        await p.goto(basis + 'Kalibrierprotokoll.html?neu=1&f_tag=NEU&f_lrv=1&f_urv=2');
        assert.deepStrictEqual([dialoge.length, await wert(p, 'f_tag'), await wert(p, 'al_1')], [1, 'ALT', '8']);
        antwort(true);
        await p.goto(basis + 'Kalibrierprotokoll.html?neu=1&f_tag=NEU&f_lrv=1&f_urv=abc&f_out=toString');
        assert.deepStrictEqual([await wert(p, 'f_tag'), await wert(p, 'al_1'), await wert(p, 'f_kaltyp'), await wert(p, 'f_lrv'), await wert(p, 'f_urv'), await wert(p, 'f_out')], ['NEU', '', 'MC6', '1', '100', '420']);
    });
    await test('Teilen: Werte gehen nicht an den Server, alte Links gelten weiter', async p => {
        const anfragen = [];
        p.on('request', r => anfragen.push(r.url()));
        await p.goto(basis + 'Kv_Wert.html'); await p.fill('#q_fl', '33');
        const link = await p.evaluate(() => teilenLink('FV-1'));
        assert.ok(!link.includes('?') && link.includes('#') && link.includes('q_fl=33'), link);
        await p.goto('about:blank'); anfragen.length = 0;
        await p.goto(link); await p.waitForTimeout(200);
        assert.strictEqual(await wert(p, 'q_fl'), '33');
        assert.ok((await p.textContent('.stelle-meldung')).includes('FV-1'));
        // Zweiter Link zur offenen Seite: muss neu laden
        await Promise.all([p.waitForEvent('load'), p.evaluate(l => { location.href = l; }, link.replace('q_fl=33', 'q_fl=44'))]);
        await p.waitForTimeout(200);
        assert.strictEqual(await wert(p, 'q_fl'), '44');
        assert.deepStrictEqual(anfragen.filter(u => /q_fl|FV-1/.test(u.split('#')[0])), []);
        await p.goto('about:blank');
        await p.goto(link.replace('#', '?')); await p.waitForTimeout(200);
        assert.strictEqual(await wert(p, 'q_fl'), '33');
    });
    await test('Sicherung: Datei schreiben und auf neuem Gerät einlesen', async (p, dialoge, antwort) => {
        await p.goto(basis + 'Kv_Wert.html'); await p.fill('#q_fl', '33'); await speichern(p, 'FV-1');
        await p.goto(basis + 'Tankinhalt.html'); await speichern(p, 'Tank Süd');
        await p.goto(basis + 'index.html');
        assert.match(await text(p, 'sicherungText'), /^2 Messstellen/);
        const [d] = await Promise.all([p.waitForEvent('download'), p.click('#sichernBtn')]);
        const datei = await d.path(), inhalt = fs.readFileSync(datei, 'utf8'), lade = s => p.setInputFiles('#sicherungDatei', { name: 'a.json', mimeType: 'application/json', buffer: Buffer.from(s) });
        await p.evaluate(() => localStorage.clear()); await p.reload();
        assert.match(await text(p, 'sicherungText'), /^Noch keine/);
        await lade(inhalt); await p.waitForFunction(() => /^2 Messstellen dazu/.test(sicherungMeldung.textContent));
        const anders = inhalt.replace('"33"', '"44"');
        antwort(false); await lade(anders); await p.waitForFunction(() => /1 unverändert/.test(sicherungMeldung.textContent));
        const q = () => p.evaluate(() => JSON.parse(localStorage.techtools_stellen_kv)['FV-1'].q_fl);
        assert.strictEqual(await q(), '33');
        antwort(true); await lade(anders); await p.waitForFunction(() => /1 ersetzt/.test(sicherungMeldung.textContent));
        assert.strictEqual(await q(), '44');
        for (const müll of ['{', '[]', '{"art":"x"}', '{"art":"techtools-messstellen","stellen":{"kv":{"a":{"x":{"y":1}}},"state":{"a":{"x":"1"}}}}']) {
            await p.evaluate(() => { sicherungMeldung.textContent = ''; }); await lade(müll);
            await p.waitForFunction(() => /keine Messstellen/.test(sicherungMeldung.textContent));
        }
        await p.goto(basis + 'Kv_Wert.html'); await p.selectOption('.stelle-zeile select', 'FV-1');
        assert.strictEqual(await wert(p, 'q_fl'), '44');
    });
    await test('QR-Etikett: zurücklesen, öffnen, drucken', async p => {
        for (const seite of ['Offene_Gerinne', 'Tankinhalt', 'Stromausgang']) {
            await p.goto(basis + seite + '.html'); await speichern(p, 'Zulauf Süd 1');
            await p.click('.stelle-zeile button:has-text("QR-Code")');
            const src = await p.getAttribute('.stelle-qr img', 'src'), soll = await p.evaluate(() => teilenLink('Zulauf Süd 1'));
            let jsqr, PNG; try { jsqr = require('jsqr'); ({ PNG } = require('pngjs')); } catch (e) { console.log('      (jsqr fehlt, Code nicht zurückgelesen)'); }
            if (jsqr) { const b = PNG.sync.read(Buffer.from(src.split(',')[1], 'base64')), c = jsqr(new Uint8ClampedArray(b.data), b.width, b.height); assert.strictEqual(c && c.data, soll, seite); console.log('      ' + seite + ': ' + soll.length + ' Zeichen, QR-Version ' + c.version); }
            await p.evaluate(() => { window.print = () => { window.gedruckt = document.body.className; }; });
            await p.click('text=Etikett drucken'); await p.waitForFunction(() => /druck-etikett/.test(window.gedruckt));
            const pdf = await p.pdf({ format: 'A4', path: process.env.QR_PDF }); assert.strictEqual((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length, 1, 'Etikett druckt mehrere Seiten');
            await p.evaluate(() => localStorage.clear()); await p.goto(soll);
            assert.match(await p.textContent('.stelle-meldung'), /Zulauf Süd 1/);
        }
    });
    await browser.close(); server.close();
    console.log(fehler ? fehler + ' Fehler' : 'Alle Abläufe bestanden, 0 Fehler');
    process.exit(fehler ? 1 : 0);
})();
