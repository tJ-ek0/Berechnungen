// Prüft jede Seite im echten Browser: lädt ohne Fehler, verträgt unsinnige Eingaben,
// lässt sich zurücksetzen, läuft auf dem Handy nicht über und rechnet Referenzwerte richtig.
// Start: node tests/tools_test.js [Seite ...]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const FALLS = require('./referenzwerte.js');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const KAPUTT = /\bNaN\b|Infinity|undefined|\[object|∞/;

const wahl = process.argv.slice(2);
const seiten = fs.readdirSync(ROOT).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5)).filter(s => !wahl.length || wahl.includes(s));
let gut = 0;
const fehler = [];
const pruefe = (ok, text) => { if (ok) gut++; else { fehler.push(text); console.log('FEHLER ' + text); } };

// Setzt Felder und löst dieselben Ereignisse aus wie eine Eingabe
const setzen = felder => {
    for (const [id, wert] of Object.entries(felder)) {
        const el = document.getElementById(id);
        if (!el) throw new Error('Feld fehlt: ' + id);
        if (el.type === 'checkbox') el.checked = wert; else el.value = wert;
        if (el.tagName === 'SELECT' && el.value !== String(wert)) throw new Error('Auswahl fehlt: ' + id + ' = ' + wert);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
    }
};
const zahl = t => { // "1.234,5 kg" und "2,19 · 10⁻⁴" lesen
    const m = t.replace(/−/g, '-').match(/([+-]?[\d.]*\d(?:,\d+)?)(?:\s*·\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/);
    if (!m) return NaN;
    const hoch = m[2] ? +[...m[2]].map(c => c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('') : 0;
    return parseFloat(m[1].replace(/\./g, '').replace(',', '.')) * 10 ** hoch;
};

(async () => {
    const server = http.createServer((q, r) => {
        const datei = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
        if (!datei.startsWith(ROOT) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { r.writeHead(404); return r.end(); }
        r.writeHead(200, { 'Content-Type': TYPEN[path.extname(datei)] || 'application/octet-stream' });
        fs.createReadStream(datei).pipe(r);
    }).listen(0);
    await new Promise(r => server.once('listening', r));
    const basis = 'http://localhost:' + server.address().port + '/';
    const browser = await chromium.launch();

    async function seite(name) {
        const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, locale: 'de-DE', serviceWorkers: 'block' });
        const p = await ctx.newPage();
        p.setDefaultTimeout(5000);
        const js = [];
        p.on('pageerror', e => js.push(e.message));
        p.on('dialog', d => d.accept());
        await p.goto(basis + name + '.html');
        await p.waitForTimeout(80);
        const text = () => p.evaluate(() => document.body.innerText);

        pruefe(!js.length, name + ': Fehler beim Laden: ' + js[0]);
        pruefe(!KAPUTT.test(await text()), name + ': kaputter Text nach dem Laden');

        // Unsinnige Eingaben in jedes Zahlenfeld
        const stand = () => p.evaluate(() => Array.from(document.querySelectorAll('.container input, .container select')).filter(e => e.offsetParent).map(e => e.id + '=' + (e.type === 'checkbox' ? e.checked : e.value)).join('\n') +
            '\n' + Array.from(document.querySelectorAll('.result-card, .status-bar')).filter(e => e.offsetParent).map(e => e.innerText).join('\n'));
        const start = await stand();
        const schlecht = await p.evaluate(muster => {
            const re = new RegExp(muster), raus = [];
            const felder = Array.from(document.querySelectorAll('.container input[type=number]'));
            felder.forEach((el, i) => {
                const alt = el.value;
                for (const w of ['', '0', '-5', '1000000000']) {
                    el.value = w;
                    el.dispatchEvent(new Event('input', { bubbles: true }));
                    el.dispatchEvent(new Event('change', { bubbles: true }));
                    const m = document.body.innerText.match(re);
                    if (m) raus.push((el.id || i) + ' = "' + w + '" zeigt ' + m[0]);
                }
                el.value = alt;
                el.dispatchEvent(new Event('input', { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
            });
            return raus;
        }, KAPUTT.source);
        pruefe(!schlecht.length, name + ': ' + schlecht.slice(0, 3).join('; '));

        const reset = p.locator('.action-bar button', { hasText: 'Zurücksetzen' }).first();
        if (await reset.count() && await reset.isVisible()) {
            await p.evaluate(() => document.querySelectorAll('.container input[type=number], .container select').forEach(el => {
                if (el.tagName === 'SELECT') el.selectedIndex = el.options.length - 1; else el.value = 7;
                el.dispatchEvent(new Event('input', { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
            }));
            pruefe(!KAPUTT.test(await text()), name + ': kaputter Text nach Umschalten aller Auswahlfelder');
            await reset.click();
            await p.waitForTimeout(30);
            const nach = await stand(), a = start.split('\n'), b = nach.split('\n');
            const i = a.findIndex((z, k) => z !== b[k]);
            pruefe(nach === start, name + ': Zurücksetzen stellt den Start nicht her (' + a[i] + ' / ' + b[i] + ')');
        }
        pruefe(!js.length, name + ': Fehler bei Eingaben: ' + js[0]);

        for (const [b, h] of [[360, 760], [1200, 900]]) {
            await p.setViewportSize({ width: b, height: h });
            await p.reload();
            await p.waitForTimeout(80);
            const zuBreit = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
            pruefe(zuBreit <= 0, name + ': läuft bei ' + b + ' px um ' + zuBreit + ' px über');
        }

        // Referenzwerte
        for (const [felder, soll, vorher] of FALLS[name] || []) {
            await p.evaluate(() => localStorage.clear()); // gemerkte Einheiten der letzten Prüfung
            const was = name + ' ' + JSON.stringify(felder);
            await p.goto(basis + name + '.html');
            await p.waitForTimeout(60);
            try {
                if (vorher) await p.evaluate(vorher);
                await p.evaluate(setzen, felder);
            } catch (e) { pruefe(false, was + ': ' + e.message.split('\n')[0]); continue; }
            for (const [id, [wert, tol]] of Object.entries(soll)) {
                const roh = await p.evaluate(i => { const e = document.getElementById(i); return e && e.offsetParent ? e.textContent : null; }, id);
                if (typeof wert === 'string') pruefe((roh || '').includes(wert), was + ': ' + id + ' ist "' + roh + '", soll "' + wert + '"');
                else pruefe(roh !== null && Math.abs(zahl(roh) - wert) <= tol, was + ': ' + id + ' ist "' + roh + '", soll ' + wert + ' ± ' + tol);
            }
        }
        await ctx.close();
    }

    const liste = [...seiten];
    await Promise.all(Array.from({ length: 4 }, async () => {
        for (let s; (s = liste.shift());) await seite(s).catch(e => pruefe(false, s + ': ' + e.message.split('\n')[0]));
    }));
    await browser.close();
    server.close();
    console.log(gut + ' Prüfungen bestanden, ' + fehler.length + ' Fehler, ' + seiten.length + ' Seiten');
    process.exit(fehler.length ? 1 : 0);
})();
