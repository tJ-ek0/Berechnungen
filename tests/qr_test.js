// QR-Code-Generator: Codes zurücklesen, drucken, nichts speichern. Start: node tests/qr_test.js
// Mit jsqr und pngjs im Suchpfad werden die Bilder wirklich gelesen, sonst nur die Inhalte geprüft.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
let jsqr, PNG; try { jsqr = require('jsqr'); ({ PNG } = require('pngjs')); } catch (e) { console.log('(jsqr fehlt, Codes nicht zurückgelesen)'); }
const lesen = b => { const g = PNG.sync.read(b), c = jsqr(new Uint8ClampedArray(g.data), g.width, g.height); return c && Buffer.from(c.binaryData).toString('utf8'); };
let gut = 0, fehler = 0;
const pruefe = (name, ist, soll) => { try { assert.deepStrictEqual(ist, soll); gut++; } catch (e) { fehler++; console.log('FEHLER ' + name + ': ' + JSON.stringify(ist) + ' statt ' + JSON.stringify(soll)); } };
const seiten = pdf => (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;

(async () => {
    const server = http.createServer((q, r) => fs.readFile(path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0]))), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPEN[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); })).listen(0);
    await new Promise(r => server.once('listening', r));
    const browser = await chromium.launch({ env: { ...process.env, LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8' } }), ctx = await browser.newContext({ deviceScaleFactor: 3, viewport: { width: 390, height: 844 }, locale: 'de-DE', serviceWorkers: 'block' });
    const p = await ctx.newPage(), js = [], anfragen = [];
    p.setDefaultTimeout(5000);
    p.on('pageerror', e => js.push(e.message));
    p.on('dialog', d => d.dismiss());
    await p.goto('http://localhost:' + server.address().port + '/QR_Code.html');
    p.on('request', r => { if (!/^(data|blob):/.test(r.url())) anfragen.push(r.url()); });
    pruefe('Leer: keine Knöpfe', await p.isVisible('#drucken'), false);
    const art = a => p.click('#art [data-art="' + a + '"]');
    const bild = async () => { const [d] = await Promise.all([p.waitForEvent('download'), p.click('#bild')]); return [fs.readFileSync(await d.path()), d.suggestedFilename()]; };
    const meldung = () => p.evaluate(() => document.getElementById('meldung').hidden ? '' : document.getElementById('meldung').textContent);
    // Sollwerte von Hand geschrieben
    const faelle = [
        ['text', { t_text: 'Prüfung 5 µS/cm, 20 °C, €' }, 'Prüfung 5 µS/cm, 20 °C, €', 'QR Code.png'],
        ['geraet', { g_stelle: 'LT-101', g_geraet: 'Füllstand Süd', g_sn: 'A1', g_letzte: '2026-12-29', g_naechste: '2027-12-29' }, 'Messstelle: LT-101\nGerät: Füllstand Süd\nSeriennummer: A1\nLetzte Kalibrierung: 29.12.2026\nNächste Kalibrierung: 29.12.2027', 'QR LT-101.png'],
        ['wlan', { w_name: 'Halle;2', w_pass: 'a:b,c"d\\e1' }, 'WIFI:T:WPA;S:Halle\\;2;P:a\\:b\\,c\\"d\\\\e1;;', 'QR WLAN Halle_2.png'],
        ['kontakt', { k_vor: 'Eva', k_nach: 'Müller', k_firma: 'Test, GmbH', k_tel: '+49 1', k_mail: 'a@b.de' }, 'BEGIN:VCARD\r\nVERSION:3.0\r\nN:Müller;Eva;;;\r\nFN:Eva Müller\r\nORG:Test\\, GmbH\r\nTEL:+49 1\r\nEMAIL:a@b.de\r\nEND:VCARD', 'QR Eva Müller.png'],
    ];
    for (const [a, werte, soll, datei] of faelle) {
        await art(a);
        for (const [id, w] of Object.entries(werte)) await p.fill('#' + id, w);
        for (const robust of [false, true]) {
            await p.setChecked('#robust', robust);
            const [b, name] = await bild();
            pruefe(a + ' Dateiname', name, datei);
            if (jsqr) {
                pruefe(a + ' Bild lesen', lesen(b), soll);
                pruefe(a + ' Vorschau lesen', lesen(await p.locator('#vorschau .qr-etikett').screenshot({ scale: 'device' })), soll);
            } else pruefe(a + ' Inhalt', (await p.textContent('#codeText')).replace(/\r?\n/g, '|'), soll.replace(/\r?\n/g, '|'));
        }
        await p.setChecked('#robust', false);
        pruefe(a + ' keine Warnung', await meldung(), '');
        pruefe(a + ' Breite', await p.evaluate(() => document.documentElement.scrollWidth), 390);
    }
    const liste = async text => { await p.fill('#l_liste', text); await p.waitForTimeout(400); };
    // Warnungen
    await art('wlan'); await p.fill('#w_pass', 'kurz'); pruefe('Passwort zu kurz', /8 bis 63/.test(await meldung()), true);
    await p.selectOption('#w_art', 'nopass'); await p.check('#w_versteckt');
    pruefe('Offenes WLAN', [await p.textContent('#codeText'), await meldung()], ['WIFI:T:nopass;S:Halle\\;2;H:true;;', '']);
    await art('geraet'); await p.fill('#g_naechste', '2026-01-01'); pruefe('Datum verdreht', /nicht nach der letzten/.test(await meldung()), true);
    await art('text'); await p.fill('#t_text', 'www.example.com'); pruefe('Ohne https', /https/.test(await meldung()), true);
    await p.fill('#t_text', 'a'.repeat(300)); await p.selectOption('#breite', '25'); pruefe('Kästchen zu klein', /Kästchen/.test(await meldung()), true);
    await p.fill('#t_text', 'ä'.repeat(1166)); pruefe('2332 Byte sind zu viel', [/zu lang/.test(await meldung()), await p.isVisible('#drucken')], [true, false]);
    await p.fill('#t_text', 'ä'.repeat(1165)); pruefe('2330 Byte passen', [/zu lang/.test(await meldung()), await p.isVisible('#drucken')], [false, true]);
    await p.fill('#t_text', 'x'); await p.fill('#titel', '<img src=x onerror=alert(1)>');
    pruefe('Überschrift bleibt Text', await p.evaluate(() => [document.querySelectorAll('#vorschau img').length, document.querySelector('#vorschau .qr-etikett div').textContent]), [0, '<img src=x onerror=alert(1)>']);
    // Drucken
    await p.evaluate(() => { window.print = () => { window.gedruckt = document.querySelectorAll('#qrBogen .qr-etikett').length; }; });
    const drucken = async () => { await p.click('#drucken'); const n = await p.evaluate(() => window.gedruckt); const pdf = await p.pdf({ format: 'A4', path: process.env.QR_PDF }); await p.emulateMedia({ media: 'print' }); const mm = await p.evaluate(() => document.querySelector('#qrBogen .qr-etikett').getBoundingClientRect().width / 96 * 25.4); await p.emulateMedia({ media: null }); await p.evaluate(() => dispatchEvent(new Event('pointerdown'))); return [n, seiten(pdf), Math.round(mm * 10) / 10]; };
    await p.selectOption('#breite', '50');
    pruefe('Ein Etikett', await drucken(), [1, 1, 50]);
    await p.fill('#titel', ''); await p.selectOption('#anzahl', '12'); pruefe('12 Stück auf einem Blatt', await drucken(), [12, 1, 50]);
    await art('liste'); await liste('LT-1; https://a.de/x;y\n\nPT-2\tDruck; Vorlauf\nTT-3');
    pruefe('Liste', await p.evaluate(() => qrListe(document.getElementById('l_liste').value)), [{ titel: 'LT-1', inhalt: 'https://a.de/x;y' }, { titel: 'PT-2', inhalt: 'Druck; Vorlauf' }, { titel: 'TT-3', inhalt: 'TT-3' }]);
    await liste(Array.from({ length: 30 }, (_, i) => 'LT-' + (100 + i) + '; https://example.com/' + i).join('\n'));
    // A4 minus 2 × 10 mm Rand: 190 × 277 mm. 50 mm breit: 3 je Reihe, 4 Reihen, also 12 je Blatt
    pruefe('30 Etiketten', [await p.textContent('#drucken'), await drucken()], ['30 Etiketten drucken', [30, 3, 50]]);
    if (jsqr) pruefe('Etikett 7 lesen', lesen(await (await p.evaluateHandle(() => { const e = document.querySelectorAll('#vorschau .qr-etikett')[6]; e.scrollIntoView({ block: 'center', behavior: 'instant' }); return e; })).screenshot({ scale: 'device' })), 'https://example.com/6');
    // 5 Reihen: 4 auf dem ersten Blatt, 1 auf dem zweiten
    await liste(Array.from({ length: 13 }, (_, i) => 'A' + i).join('\n'));
    pruefe('Umbruch nach 4 Reihen', await p.evaluate(() => { const r = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } }).filter(r => r.media).flatMap(r => [...r.cssRules]); return r.some(x => /#qrBogen/.test(x.selectorText) && x.style.widows === '1'); }), true);
    await liste('x\n'.repeat(301)); pruefe('Grenze der Liste', /übrigen 1 fehlen/.test(await meldung()), true);
    await p.waitForTimeout(2500); // der Verlauf anderer Tools speichert verzögert
    pruefe('Nichts gespeichert, nichts übertragen', await p.evaluate(() => /Halle|a:b|Müller|LT-10/.test(JSON.stringify({ ...localStorage, ...sessionStorage }))) || anfragen.filter(u => !/^http:\/\/localhost:\d+\/[\w./-]+$/.test(u)), []);
    await p.click('.pruef-melden'); await p.waitForURL('**/Kontakt.html*');
    pruefe('Fehler melden ohne Eingaben', /Halle|Müller/.test(await p.inputValue('#contactMsg')), false);
    pruefe('Keine Skriptfehler', js, []);
    await browser.close(); server.close();
    console.log(gut + ' Prüfungen bestanden, ' + fehler + ' Fehler');
    process.exit(fehler ? 1 : 0);
})().catch(e => { console.log('FEHLER ' + e.message.split('\n').slice(0, 5).join(' ')); process.exit(1); });
