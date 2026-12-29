// Update auf dem Handy: Wer die alte Fassung gespeichert hat, muss nach einer Veröffentlichung die neue sehen,
// auch wenn der Browser Dateien wie bei GitHub Pages 10 Minuten zwischenspeichert. Danach muss alles offline gehen.
// Start: node tests/update_test.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), ART = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' };
let neu = false, online = true;
const server = http.createServer((q, a) => {
    if (!online) return q.socket.destroy();
    const name = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html', datei = path.join(ROOT, name);
    if (!datei.startsWith(ROOT) || !fs.existsSync(datei)) { a.writeHead(404); return a.end(); }
    let t = fs.readFileSync(datei);
    if (!neu && name === 'sw.js') t = String(t).replace(/techtools-v\d+/, 'techtools-alt');
    if (!neu && name === 'Prinzip_MID.html') t = String(t).replace(/<div class="mp-buehne" data-prinzip="mid_[\s\S]*?<\/div>/g, '').replace(/.*messprinzip-schritte.js.*/, '');
    if (!neu && name === 'messprinzip.js') t = '/* alt */' + t;
    a.writeHead(200, { 'Content-Type': ART[name.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'max-age=600' }); a.end(t);
});
server.listen(0, async () => {
    const url = `http://localhost:${server.address().port}/Prinzip_MID.html`, b = await chromium.launch(), p = await (await b.newContext()).newPage();
    let fehler = 0; const ok = (x, t) => { console.log((x ? 'PASS ' : 'FAIL ') + t); if (!x) fehler++; };
    const stand = () => p.evaluate(async () => ({ svg: document.querySelectorAll('.mp-text .mp-buehne > svg').length, alt: (await (await fetch('messprinzip.js')).text()).startsWith('/* alt') }));
    const bereit = () => p.evaluate(async () => { await navigator.serviceWorker.ready; for (let i = 0; i < 100 && !navigator.serviceWorker.controller; i++) await new Promise(r => setTimeout(r, 50)); });
    await p.goto(url); await bereit(); await p.reload();
    ok((await stand()).svg < 4, 'Ausgangslage: alte Fassung gespeichert');
    neu = true;
    await p.goto(url); await p.waitForTimeout(500); let s = await stand();
    ok(s.svg === 4, 'Neue Animationen beim ersten Aufruf (' + s.svg + ' von 4)'); ok(!s.alt, 'Skript beim ersten Aufruf aktuell');
    await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); for (let i = 0; i < 200 && (r.installing || r.waiting); i++) await new Promise(f => setTimeout(f, 50)); });
    const t0 = Date.now(); while (Date.now() - t0 < 15000 && await p.evaluate(async () => (await caches.keys()).join() === 'techtools-alt' || (await caches.keys()).length > 1)) await p.waitForTimeout(200);
    const speicher = await p.evaluate(async () => { const n = await caches.keys(), c = await caches.open(n.find(x => x !== 'techtools-alt') || n[0]); const m = await c.match('messprinzip.js'); return { n, alt: !m || (await m.text()).startsWith('/* alt') }; });
    ok(speicher.n.length === 1 && speicher.n[0] !== 'techtools-alt' && !speicher.alt, 'Offline-Speicher enthält die neue Fassung ' + speicher.n);
    online = false; server.closeAllConnections();
    await p.goto(url); await p.waitForTimeout(500); s = await stand(); ok(s.svg === 4, 'Offline: Animationen laufen (' + s.svg + ' von 4)');
    await p.goto(url.replace('Prinzip_MID', 'Prinzip_Radar')); await p.waitForTimeout(500); s = await stand(); const soll = await p.locator('.mp-text .mp-buehne').count(); ok(soll > 0 && s.svg === soll, 'Offline: nie besuchte Seite läuft (' + s.svg + ' von ' + soll + ')');
    await b.close(); server.close(); process.exit(fehler ? 1 : 0);
});
