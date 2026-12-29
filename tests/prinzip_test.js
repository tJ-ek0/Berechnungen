// Erklärseiten: Animation läuft, lässt sich anhalten, startet bei „Bewegung reduzieren“ angehalten,
// verträgt alle Reglerstellungen und zeigt richtige Beispielzahlen. Start: node tests/prinzip_test.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
// Von Hand gerechnet: Reglerstellung → erwartete Anzeigen
const SOLL = {
    Coriolis: [{ q: 0, rho: 1000 }, ['keiner', '300 Hz', '0,0°']],
    MID: [{ v: 2, med: 'ja' }, ['1,00 mV', '57 m³/h']], // 5 mT · 0,1 m · 2 m/s; π/4 · 0,1² · 2 · 3600
    Vortex: [{ v: 5 }, ['40 Hz']], // 0,2 · 5 / 0,025
    Thermisch: [{ q: 100 }, ['100 %']],
    Ultraschall_Durchfluss: [{ v: 5 }, ['457 ns']], // 2 · 0,1414 m · 3,536 m/s / 1480²
    Radar: [{ h: 40, med: '80' }, ['20,0 ns', '3,00 m', '2,00 m', '64 %']],
    Gefuehrtes_Radar: [{ h: 40, med: '2.2' }, ['20,0 ns', '2,00 m', '4 %']],
    Ultraschall_Fuellstand: [{ h: 40, T: 0 }, ['331 m/s', '18,1 ms', '1,89 m']], // 6 / 331,3; 5 − 0,018111 · 343,2 / 2
    Kapazitiv: [{ h: 50, med: 'oel' }, ['43,4 pF', '27,7 pF', '1,00 m']], // Reihenschaltung Isolierung + Medium: 13,85 pF/m Luft, 29,52 pF/m Öl
};
(async () => {
    const b = await chromium.launch(); let gut = 0, schlecht = 0;
    const ok = (x, t) => { if (x) gut++; else { schlecht++; console.log('FEHLER ' + t); } };
    const seiten = fs.readdirSync(ROOT).filter(f => f.startsWith('Prinzip_')).map(f => f.slice(8, -5));
    ok(seiten.length === Object.keys(SOLL).length, 'Seitenzahl ' + seiten.length);
    await Promise.all(seiten.map(async n => {
        const ctx = await b.newContext({ viewport: { width: 1100, height: 800 }, locale: 'de-DE' }), p = await ctx.newPage(), url = 'file://' + path.join(ROOT, 'Prinzip_' + n + '.html');
        p.on('pageerror', e => ok(false, n + ': ' + e.message));
        await p.goto(url);
        const bild = () => p.evaluate(() => document.querySelector('.mp-buehne > svg').innerHTML);
        const bewegt = async () => { const a = await bild(); await p.waitForTimeout(400); return a !== await bild(); };
        ok(await bewegt(), n + ': bewegt sich nicht');
        await p.click('.mp-pause'); ok(!await bewegt(), n + ': läuft trotz Anhalten');
        const setze = w => p.evaluate(w => { for (const k in w) { const e = document.querySelector(`[data-regler="${k}"]`); e.value = w[k]; e.dispatchEvent(new Event('input')); } return document.querySelector('.mp-werte').innerText; }, w);
        const text = await setze(SOLL[n][0]);
        SOLL[n][1].forEach(s => ok(text.includes(s), n + ': ' + s + ' fehlt in ' + text.replace(/\n+/g, ' ')));
        // Alle Endstellungen
        const enden = await p.evaluate(() => [...document.querySelectorAll('[data-regler]')].map(e => [e.dataset.regler, e.options ? [...e.options].map(o => o.value) : [e.min, e.max]]));
        for (const x of enden[0][1]) for (const y of (enden[1] || [0, ['']])[1]) { const t = await setze({ [enden[0][0]]: x, ...(enden[1] ? { [enden[1][0]]: y } : {}) }); ok(!/NaN|Infinity|undefined/.test(t + await bild()), n + ': kaputt bei ' + x + '/' + y); }
        // Kleine Bühnen im Text (Herleitung der Corioliskraft): bewegen sich, vertragen Endstellungen, rechnen 2 · m · ω · v
        for (const e of await p.$$('.mp-text .mp-buehne')) {
            const name = n + '/' + await e.getAttribute('data-prinzip'), lage = () => e.evaluate(x => x.querySelector('svg').innerHTML);
            await e.scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
            const vorher = await lage(); await p.waitForTimeout(400); ok(vorher !== await lage(), name + ': bewegt sich nicht');
            const t = await e.evaluate(x => { let t = ''; const r = [...x.querySelectorAll('[data-regler]')]; for (const a of [0, 1]) for (const b of [0, 1]) { r.forEach((s, i) => { s.value = (i ? b : a) ? s.max : s.min; s.dispatchEvent(new Event('input')); }); t += x.innerText + x.querySelector('svg').innerHTML; } return t; });
            ok(!/NaN|Infinity|undefined/.test(t), name + ': kaputte Endstellung');
            if (name.endsWith('cor_kreis')) ok(t.includes('6,0 N'), name + ': 2 · 1 kg · 3 rad/s · 1 m/s = 6 N fehlt');
            if (name.endsWith('cor_pendel')) ok(t.includes('6,6 N'), name + ': größte Kraft 2 · (π/3) · π · 1 = 6,6 N fehlt');
        }
        await p.emulateMedia({ reducedMotion: 'reduce' }); await p.reload(); ok(!await bewegt(), n + ': ignoriert „Bewegung reduzieren“');
        await ctx.close();
    }));
    console.log(gut + ' Prüfungen bestanden, ' + schlecht + ' Fehler');
    await b.close(); process.exit(schlecht ? 1 : 0);
})();
