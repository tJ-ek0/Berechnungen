// Prüft die Daten und die Suche der Seiten „E+H Fehlercodes“ und „Inbetriebnahme“.
// Sollwerte sind aus den Betriebsanleitungen abgelesen, nicht aus den eigenen Daten.
// Start: node tests/eh_test.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
let gut = 0, schlecht = 0;
const pruefe = (ok, text) => { if (ok) gut++; else { schlecht++; console.log('FEHLER ' + text); } };

const c = vm.createContext({});
['eh-codes.js', 'eh-inbetriebnahme.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), c));
const { geraete, ibn } = vm.runInContext('({ geraete: EH_CODES.map(g => ({ ...g, codes: ehMeldungen(g) })), ibn: EH_IBN })', c);
geraete.forEach(g => {
    pruefe(g.quelle && (g.codes.length || (g.led || []).length), g.key + ': ohne Quelle oder Inhalt');
    g.codes.forEach(m => pruefe(m.titel && m.schritte.length && m.schritte.every(Boolean) && /^[FCSMAWE]$/.test(m.sig), g.key + ' ' + m.nr + ': unvollständig'));
    const doppelt = g.codes.map(m => m.nr + m.sig + m.titel).filter((x, i, a) => a.indexOf(x) !== i);
    pruefe(!doppelt.length, g.key + ': doppelt ' + doppelt[0]);
});
// Gerät, Nummer, Signal, Verhalten ab Werk, Wort im Titel
[['promagP', '962', 'S', 'Warnung', 'leer'], ['fmr60b', '941', 'S', 'Warnung', 'Echo'], ['tmt82', '041', 'F', 'Alarm', ''], ['fmg50', '440', 'F', 'Alarm', 'abgeglichen'], ['tmt82', '104', 'M', 'Warnung', 'Backup']].forEach(([k, nr, sig, verhalten, wort]) => {
    const m = geraete.find(g => g.key === k).codes.find(x => x.nr === nr);
    pruefe(m && m.sig === sig && m.verhalten === verhalten && m.titel.includes(wort), k + ' ' + nr + ': ' + JSON.stringify(m));
});
ibn.forEach(g => {
    const s = g.teile.flatMap(t => t[1]);
    pruefe(g.quelle && s.every(x => x.length === 3 && x[0] && x[1]), 'Checkliste ' + g.key + ': unvollständig');
    pruefe(new Set(s.map(x => x[0])).size === s.length, 'Checkliste ' + g.key + ': Schritt doppelt, Haken wären nicht eindeutig');
});

(async () => {
    // Über HTTP wie auf der Website: Bei file:// vergisst Chromium den Speicher beim Neuladen gelegentlich
    const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
    const server = http.createServer((q, r) => fs.readFile(path.join(ROOT, path.normalize(q.url.split('?')[0])), (e, d) => {
        r.writeHead(e ? 404 : 200, { 'Content-Type': TYPEN[path.extname(q.url.split('?')[0])] || 'application/octet-stream' });
        r.end(d);
    })).listen(0);
    await new Promise(r => server.once('listening', r));
    const basis = 'http://localhost:' + server.address().port + '/';
    const browser = await chromium.launch(), p = await browser.newPage({ serviceWorkers: 'block', viewport: { width: 390, height: 800 } });
    p.on('pageerror', e => pruefe(false, e.message));
    const breite = async n => pruefe(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, n + ': breiter als das Handy');
    await p.goto(basis + 'EH_Fehlercodes.html');
    pruefe(await p.locator('.err-card').count() === 0, 'Ohne Auswahl soll keine Liste erscheinen');
    const suche = async (geraet, text) => {
        await p.selectOption('#dev_filter', geraet);
        await p.fill('#search', text);
        return p.locator('.err-card').allInnerTexts();
    };
    for (const text of ['962', 'S962', 's 962']) pruefe(/leer/i.test((await suche('promagP', text))[0]), 'Suche „' + text + '“');
    pruefe(/641/.test((await suche('fmu90', 'E 01 641'))[0]), 'Suche mit Kanal „E 01 641“');
    pruefe((await suche('', 'Leerrohr')).length > 0, 'Suche nach einem Stichwort');
    pruefe((await suche('promagP', '999')).length === 0 && /Nichts gefunden/.test(await p.innerText('#treffer')), 'Unbekannte Nummer');
    for (const g of geraete) {
        await suche(g.key, '');
        pruefe(g.codes.length || await p.locator('.led').count(), g.key + ': Seite bleibt leer');
        await breite('Fehlercodes ' + g.key);
    }
    await p.goto(basis + 'Inbetriebnahme.html');
    for (const g of ibn) { await p.selectOption('#ibn_geraet', g.key); await breite('Inbetriebnahme ' + g.key); }
    await p.selectOption('#ibn_geraet', 'pmd75b');
    await p.locator('.check-item').nth(2).click();
    await p.reload();
    pruefe(await p.inputValue('#ibn_geraet') === 'pmd75b' && await p.locator('.check-item[aria-checked="true"]').count() === 1, 'Haken und Gerät bleiben nach dem Neuladen');
    await p.locator('button', { hasText: 'Haken entfernen' }).first().click();
    pruefe(await p.locator('.check-item[aria-checked="true"]').count() === 0, 'Haken entfernen');
    // Abhilfen, die sich je Gerät unterscheiden. Sollwerte von Hand aus den Anleitungen.
    const ABHILFE = [
        ['promagP', '437', 'Firmware aktualisieren;Auf Werkseinstellung zurücksetzen'], ['promagW400', '437', 'Gerät neu starten;Bleibt die Meldung: Service rufen'],
        ['promagW10', '938', 'Umgebung auf starke elektrische Störer prüfen;Diagnosemeldung ausschalten'], ['promagW10', '373', 'Service rufen'],
        ['promass', '383', 'Gerät zurücksetzen'], ['promagW400', '383', 'Gerät neu starten;T-DAT über „Gerät zurücksetzen“ löschen;T-DAT ersetzen'],
        ['prowirl', '083', 'Gerät neu starten;Daten wiederherstellen;Sensor tauschen'], ['prowirl', '273', 'Hinweise im Notbetrieb der Anzeige beachten;Hauptelektronik tauschen'],
        ['fmr60b', '273', 'Hauptelektronik oder Gerät ersetzen'], ['fmg50', '270', 'Hauptelektronik ersetzen'],
        ['pmp71b', '273', 'Hauptelektronik ersetzen'], ['pmc71b', '273', 'Daten übertragen oder Gerät zurücksetzen;Bleibt die Meldung: Service rufen'],
        ['pmp71b', '435', 'Datenpunkte und Mindestspanne prüfen'], ['pmd75b', '435', 'Linearisierungstabelle prüfen'],
    ];
    await p.goto(basis + 'EH_Fehlercodes.html');
    for (const [geraet, nr, soll] of ABHILFE) {
        const ist = await p.evaluate(([k, n]) => ehMeldungen(EH_CODES.find(g => g.key === k)).find(m => m.nr === n).schritte.join(';'), [geraet, nr]);
        pruefe(ist === soll, `Abhilfe ${geraet} ${nr}: ${ist}`);
    }
    // Knöpfe zwischen den Seiten: jeder muss mit dem richtigen Gerät ankommen
    const FELD = { EH_Fehlercodes: '#dev_filter', Inbetriebnahme: '#ibn_geraet', Einbaulaengen: '#meterType' };
    const knoepfe = async (seite, geraet) => {
        await p.goto(basis + seite + '.html');
        await p.selectOption(FELD[seite], geraet);
        return p.locator('#eh_knoepfe a').evaluateAll(l => l.map(a => [a.textContent, a.getAttribute('href')]));
    };
    // Von Hand festgelegt: Gerätename im Ziel muss zum Ausgangsgerät passen
    const SOLL = [
        ['EH_Fehlercodes', 'promagP', ['Promag P 300', 'Promag P 300', 'MID']], ['EH_Fehlercodes', 'promagW400', ['W 400', 'W 400', 'MID']], ['EH_Fehlercodes', 'promagW10', ['W 10', 'W 10', 'MID']], ['Inbetriebnahme', 'promagW400', ['Promag W 400', 'W 400', 'MID']], ['Inbetriebnahme', 'promagW10', ['Promag W 10', 'W 10', 'MID']],
        ['EH_Fehlercodes', 'promass', ['Promass', 'Promass', 'Coriolis']], ['EH_Fehlercodes', 'prowirl', ['Prowirl', 'Prowirl', 'Vortex']], ['EH_Fehlercodes', 'tmass', ['t-mass', 't-mass', 'Thermisch']],
        ['EH_Fehlercodes', 'prosonicP500', ['P 500', 'P 500', 'Ultraschall']], ['EH_Fehlercodes', 'prosonicW400', ['W 400', 'Flow W 400', 'Ultraschall']], ['EH_Fehlercodes', '', []],
        ['Inbetriebnahme', 'promag', ['Promag P 300', 'Promag P 300', 'MID']], ['Inbetriebnahme', 'prosonicflow', ['P 500', 'W 400', 'P 500', 'W 400', 'Ultraschall']], 
        ...[['fmr60b', 'FMR60B', 'Radar-Füllstand'], ['fmr5x', 'FMR51', 'Radar-Füllstand'], ['fmr20', 'FMR20', 'Radar-Füllstand'], ['fmp5x', 'FMP51', 'Geführtes'], ['fmu4x', 'FMU4', 'Ultraschall-Füllstand'], ['fmu90', 'FMU90', 'Ultraschall-Füllstand'],
            ['fmi5x', 'FMI51', 'Kapazitiv'], ['fmg50', 'FMG50', 'Radiometr'], ['fmm50', 'FMM50', 'Lot'], ['ftl51b', 'FTL51B', 'Vibronik'], ['ftw31', 'FTW31', 'Konduktiv'], ['pmp71b', 'PMP71B', 'Druckmessung', 'Hydrostat'],
            ['pmd75b', 'PMD75B', 'Druckmessung', 'Hydrostat'], ['cerabarM', 'Cerabar M', 'Druckmessung', 'Hydrostat'], ['tmt82', 'TMT82', 'Temperatur']].flatMap(([k, ...s]) => [['EH_Fehlercodes', k, s], ['Inbetriebnahme', k, s]]),
        ...['EH_Fehlercodes', 'Inbetriebnahme'].map(s => [s, 'pmc71b', ['PMC71B', 'Druckmessung', 'Hydrostat']]), ['EH_Fehlercodes', 'cm44x', ['CM44x', 'pH', 'Leitfähig', 'Sauerstoff', 'Trübung']], ['EH_Fehlercodes', 'memosens', ['CM44x', 'pH', 'Leitfähig', 'Sauerstoff', 'Trübung']],
        ['Inbetriebnahme', 'cm44x', ['CM442', 'Memosens', 'pH', 'Leitfähig', 'Sauerstoff', 'Trübung']],
        ['Einbaulaengen', 'promagW', ['Promag W 400', 'Promag W 10', 'Promag W 400', 'Promag W 10', 'MID']], ['Einbaulaengen', 'tmass', ['t-mass', 't-mass', 'Thermisch']], ['Einbaulaengen', 'orifice', []],
    ];
    geraete.forEach(g => pruefe(SOLL.some(s => s[0] === 'EH_Fehlercodes' && s[1] === g.key), g.key + ': ohne Sollwert für Knöpfe'));
    ibn.forEach(g => pruefe(SOLL.some(s => s[0] === 'Inbetriebnahme' && s[1] === g.key) || /^(promass|prowirl|tmass)$/.test(g.key), g.key + ': ohne Sollwert für Knöpfe'));
    for (const [seite, geraet, soll] of SOLL) {
        const ist = await knoepfe(seite, geraet), wo = seite + ' ' + geraet;
        await breite('Knöpfe ' + wo);
        pruefe(ist.length === soll.length, wo + ': Knöpfe ' + JSON.stringify(ist));
        for (let i = 0; i < Math.min(ist.length, soll.length); i++) {
            await p.goto(basis + ist[i][1]);
            const feld = FELD[ist[i][1].split('.')[0]];
            const text = feld ? await p.locator(feld).evaluate(s => s.options[s.selectedIndex].text) : await p.title();
            pruefe(text.toLowerCase().includes(soll[i].toLowerCase()), wo + ' → ' + ist[i][0] + ': ' + text);
        }
    }
    // Gemerkte Ausführung eines anderen Geräts darf nicht mitkommen
    await p.goto(basis + 'Einbaulaengen.html');
    await p.selectOption('#meterType', 'prosonicP'); await p.selectOption('#variant', 'dc');
    await p.goto(basis + 'EH_Fehlercodes.html?dev_filter=prosonicW400');
    await p.locator('#eh_knoepfe a', { hasText: 'Einlauf' }).click();
    await p.waitForLoadState();
    pruefe(await p.inputValue('#variant') === 'std', 'Knopf öffnet die Standardausführung');
    await browser.close();
    console.log(gut + ' Prüfungen bestanden, ' + schlecht + ' Fehler');
    process.exit(schlecht ? 1 : 0);
})();
