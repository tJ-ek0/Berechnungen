// Prüft in jedem Rechner: Messstelle speichern und laden, Link teilen, Prüfstand und „Fehler melden“.
// Nach dem Laden müssen Eingaben und Ergebnisse genau so aussehen wie vorher.
// Start: node tests/funktionen_test.js [Seite ...]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const wahl = process.argv.slice(2);
const seiten = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && /data-tool-id/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))).map(f => f.slice(0, -5)).filter(s => !wahl.length || wahl.includes(s));
let gut = 0, schlecht = 0;
const pruefe = (ok, text) => { if (ok) gut++; else { schlecht++; console.log('FEHLER ' + text); } };

(async () => {
    const server = http.createServer((q, r) => fs.readFile(path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0]))), (e, d) => {
        r.writeHead(e ? 404 : 200, { 'Content-Type': TYPEN[path.extname(q.url.split('?')[0])] || 'application/octet-stream' });
        r.end(d);
    })).listen(0);
    await new Promise(r => server.once('listening', r));
    const basis = 'http://localhost:' + server.address().port + '/';
    const browser = await chromium.launch();

    // Sichtbare Eingaben und Ergebnisse
    const stand = () => Array.from(document.querySelectorAll('.container :is(input, select, textarea)')).filter(e => e.offsetParent && !e.closest('.messstellen') && !e.matches('[data-nicht-merken], [type=file]'))
        .map(e => (e.id || '·') + '=' + (e.type === 'checkbox' ? e.checked : e.value))
        .concat(Array.from(document.querySelectorAll('.result-card-value, .status-bar span')).filter(e => e.offsetParent).map(e => e.id + ':' + e.textContent)).join('\n');
    // Umschalter, Auswahlfelder, Zahlen und Zeilen verändern
    const veraendern = () => {
        const u = Array.from(document.querySelectorAll('.container button:is([aria-pressed], .shape-btn, .limit-btn)')).filter(b => b.offsetParent);
        if (u.length) u[u.length - 1].click();
        document.querySelectorAll('.container button[onclick^="add"]').forEach(b => b.click());
        const f = Array.from(document.querySelectorAll('.container :is(input, select)')).filter(e => e.offsetParent && !e.closest('.messstellen') && !e.matches('[data-nicht-merken], [type=file], [type=search]'));
        f.filter(e => e.tagName === 'SELECT').forEach(e => { e.selectedIndex = Math.min(1, e.options.length - 1); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
        f.filter(e => e.type === 'number' && e.offsetParent).forEach((e, i) => { e.value = +(((parseFloat(e.value) || 2) * 1.1) + i * 0.01).toFixed(3); e.dispatchEvent(new Event('input', { bubbles: true })); });
    };

    async function seite(name) {
        const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, locale: 'de-DE', serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] });
        const p = await ctx.newPage();
        p.setDefaultTimeout(5000);
        p.on('pageerror', e => pruefe(false, name + ': ' + e.message));
        p.on('dialog', d => d.accept());
        await p.goto(basis + name + '.html');
        await p.waitForTimeout(60);
        pruefe(await p.locator('.pruefstand').count() === 1, name + ': Prüfstand fehlt');

        if (await p.locator('.messstellen').count()) {
            const start = await p.evaluate(stand);
            await p.evaluate(veraendern);
            await p.waitForTimeout(150);
            const soll = await p.evaluate(stand);
            pruefe(soll !== start, name + ': Test hat nichts verändert');
            await p.click('.stelle-zeile button:has-text("Speichern")');
            await p.fill('.stelle-neu input', 'LT-101');
            await p.click('.stelle-neu button:has-text("Sichern")');
            const link = await p.evaluate(() => { let u = ''; window.prompt = (a, b) => { u = b; }; const alt = navigator.clipboard.writeText; navigator.clipboard.writeText = t => { u = t; return Promise.resolve(); }; generateShareLink(); navigator.clipboard.writeText = alt; return u; });
            const vergleiche = async (was) => {
                await p.waitForTimeout(250);
                const ist = await p.evaluate(stand), a = soll.split('\n'), b = ist.split('\n'), i = a.findIndex((z, k) => z !== b[k]);
                pruefe(ist === soll, name + ' ' + was + ': ' + a[i] + ' / ' + b[i] + ' (' + a.length + '/' + b.length + ')');
            };
            await p.evaluate(() => Object.keys(localStorage).filter(k => !k.startsWith('techtools_stellen_')).forEach(k => localStorage.removeItem(k)));
            await p.goto(basis + name + '.html');
            await p.waitForTimeout(60);
            await p.selectOption('.stelle-zeile select', 'LT-101');
            await vergleiche('Messstelle');
            if (name !== 'Kalibrierprotokoll') {
                await p.evaluate(() => localStorage.clear());
                await p.goto('about:blank'); // wie auf einem anderen Gerät
                await p.goto(link);
                await vergleiche('Link');
            }
        }
        await p.click('.pruef-melden');
        await p.waitForURL('**/Kontakt.html*');
        const m = await p.evaluate(() => [document.getElementById('contactTool').value, document.getElementById('contactType').value, document.getElementById('contactMsg').value]);
        pruefe(m[0] && m[1] === 'Fehler' && m[2].startsWith('Was stimmt nicht?') && !/undefined|\[object/.test(m[2]), name + ': Meldung unvollständig ' + JSON.stringify(m).slice(0, 200));
        await ctx.close();
    }
    const liste = [...seiten];
    await Promise.all(Array.from({ length: 4 }, async () => { for (let s; (s = liste.shift());) await seite(s).catch(e => pruefe(false, s + ': ' + e.message.split('\n')[0])); }));
    await browser.close();
    server.close();
    console.log(gut + ' Prüfungen bestanden, ' + schlecht + ' Fehler, ' + seiten.length + ' Seiten');
    process.exit(schlecht ? 1 : 0);
})();
