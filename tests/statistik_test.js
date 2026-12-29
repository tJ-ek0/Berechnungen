// Statistik-Seite: Zahlen, Ortszeit, Löschen, Handybreite. Start: node tests/statistik_test.js
const { chromium } = require('playwright');
const path = require('path'), assert = require('assert');
const seite = n => 'file://' + path.join(__dirname, '..', n + '.html');
let gut = 0, fehler = 0;
const pruefe = (name, ist, soll) => { try { assert.deepStrictEqual(ist, soll); gut++; } catch (e) { fehler++; console.log('FEHLER ' + name + ': ' + JSON.stringify(ist) + ' statt ' + JSON.stringify(soll)); } };
(async () => {
    const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
    const p = await ctx.newPage();
    p.setDefaultTimeout(5000);
    p.on('pageerror', e => pruefe('Skriptfehler', e.message, ''));
    p.on('dialog', d => d.accept());
    const text = id => p.textContent('#' + id), stand = () => p.evaluate(() => JSON.parse(localStorage.getItem('techtools_state') || '{}'));
    await p.clock.install({ time: new Date('2026-12-30T00:30:00+01:00') }); // in UTC noch der 29.12.
    await p.goto(seite('Statistiken'));
    pruefe('Leer', [/Noch keine Zahlen/.test(await text('satz')), await p.isVisible('#daten'), await p.isVisible('#loeschen')], [true, false, false]);
    // Alter Stand mit früheren Zählern, ein Eintrag älter als 90 Tage, ein nicht mehr vorhandenes Tool
    await p.evaluate(() => localStorage.setItem('techtools_state', JSON.stringify({ favorites: ['ph'], stats: { totalVisits: 99, totalCalculations: 7, calculations: { ph: 7 }, visits: { 'PHWert.html': { '2026-08-01': 5, '2026-12-28': 2 }, 'index.html': { '2026-12-28': 9 } } }, lastUsed: { ph: { count: 3, timestamp: Date.parse('2026-12-28T10:00:00+01:00') }, gibtsnicht: { count: 50, timestamp: 1 } } })));
    await p.goto(seite('Stromausgang'));
    await p.goto(seite('Statistiken'));
    const anzahl = await p.evaluate(() => Object.keys(_TOOL_META).length);
    pruefe('Satz', await text('satz'), 'Du hast 2 von ' + anzahl + ' Tools benutzt und zusammen 4\u00a0Mal geöffnet, gezählt seit 01.08.2026.');
    pruefe('Liste', await p.$$eval('#liste a', a => a.map(x => [x.getAttribute('href'), ...[...x.children].map(k => k.textContent)])), [['PHWert.html', 'pH Steilheit', '3\u00a0Mal', '', 'zuletzt am 28.12.2026'], ['Stromausgang.html', 'Stromausgangsberechnung', '1\u00a0Mal', '', 'zuletzt heute']]);
    pruefe('Tage nach Ortszeit', await p.$$eval('#tage li', l => l.slice(-3).map(x => x.innerText.replace(/\s+/g, ' ').trim())), ['2 28.12.', '', '1 heute']);
    pruefe('Startseite zählt nicht als Tool', await p.$$eval('#tage li b', l => l.map(x => x.textContent)), ['2', '1']);
    pruefe('Nicht ausprobiert', await text('neuTitel'), 'Noch nicht ausprobiert (' + (anzahl - 2) + ')');
    const s = await stand();
    pruefe('Alte Zähler weg', [Object.keys(s.stats).sort(), s.stats.visits['PHWert.html'], s.favorites], [['seit', 'visits'], { '2026-12-28': 2 }, ['ph']]);
    await p.evaluate(() => { const s = getGlobalState(); Object.keys(_TOOL_META).forEach((id, i) => { s.lastUsed[id] = { count: 1000 + i, timestamp: Date.now() }; }); saveGlobalState(s); });
    await p.reload();
    pruefe('Kurze Liste', [await p.locator('#liste li').count(), await text('alle'), await p.isVisible('#neuBox')], [10, 'Alle ' + anzahl + ' zeigen', false]);
    await p.click('#alle');
    pruefe('Ganze Liste', [await p.locator('#liste li').count(), await p.evaluate(() => document.documentElement.scrollWidth)], [anzahl, 390]);
    await p.click('#loeschen');
    const leer = await stand();
    pruefe('Gelöscht', [leer.stats, leer.lastUsed, leer.favorites, await p.isVisible('#daten'), await text('meldung')], [{}, {}, ['ph'], false, 'Statistik gelöscht.']);
    await browser.close();
    console.log(gut + ' Prüfungen bestanden, ' + fehler + ' Fehler');
    process.exit(fehler ? 1 : 0);
})().catch(e => { console.log('FEHLER ' + e.message.split('\n').slice(0, 5).join(' ')); process.exit(1); });
