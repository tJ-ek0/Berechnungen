// Tankinhalt: Volumen gegen die gezeichnete Kontur integrieren (zufällige Maße, alle Bodenformen).
// Rechnung und Zeichnung müssen dieselbe Form beschreiben. Start: node tests/tank_test.js
const { chromium } = require('playwright'), path = require('path');
(async () => {
    const b = await chromium.launch(), p = await b.newPage();
    await p.goto('file://' + path.join(__dirname, '..', 'Tankinhalt.html'));
    const r = await p.evaluate(() => {
        let s = 7; const z = (a, b) => { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647; };
        const setze = (id, v) => { document.getElementById(id).value = v; };
        const form = f => document.querySelector(`.shape-btn[onclick*="'${f}'"]`).click();
        const fehler = []; let n = 0;
        const pruefe = (name, flaeche) => {
            const k = tankKontur(), T = getVolumeAtLevel(k.H).total;
            for (const anteil of [0.02, 0.07, 0.15, 0.5, 0.9, 0.97, 1]) {
                const h = k.H * anteil, N = 3000; let v = 0;
                for (let i = 0; i < N; i++) { const y = h * (i + 0.5) / N, w = schnitt(k.punkte, 'y', y); v += flaeche(w[1] - w[0], y, k) * h / N; }
                n++;
                if (Math.abs(v - getVolumeAtLevel(h).fill) > T * 0.003) fehler.push(name + ' bei ' + anteil + ': ' + v.toFixed(4) + ' / ' + getVolumeAtLevel(h).fill.toFixed(4));
            }
            if (Math.abs(getVolumeAtLevel(k.H).fill - T) > T * 1e-9) fehler.push(name + ': voll ist nicht Gesamtvolumen');
        };
        const opt = id => [...document.getElementById(id).options].map(o => o.value), kreis = w => Math.PI * w * w / 4;
        form('vCyl');
        for (const bot of opt('vCyl_botHead')) for (const top of opt('vCyl_topHead')) {
            const Da = z(800, 4000);
            Object.entries({ vCyl_Da: Da, vCyl_S: z(3, 20), vCyl_L: z(500, 6000), vCyl_botHead: bot, vCyl_topHead: top, vCyl_h1_bot: z(0, 80), vCyl_h1_top: z(0, 80), vCyl_R_bot: Da * z(0.6, 2), vCyl_R_top: Da * z(0.6, 2),
                vCyl_da_bot: Da * z(0.1, 0.5), vCyl_da_top: Da * z(0.1, 0.5), vCyl_H_bot: z(200, 1500), vCyl_H_top: z(200, 1500) }).forEach(([id, v]) => setze(id, v));
            // Schräger Boden: Querschnitt ist ein Kreissegment mit der gezeichneten Breite
            pruefe(bot + '/' + top, (w, y, k) => bot === 'schraegBoden' && y < k.boden ? circleSegArea(getGeom().d / 2, w) : kreis(w));
        }
        form('cone'); for (let i = 0; i < 4; i++) { setze('cone_d1', z(0, 3)); setze('cone_d2', z(0.5, 3)); setze('cone_h', z(1, 5)); pruefe('Konus', kreis); }
        form('sphere'); setze('sph_d', 2.7); pruefe('Kugel', kreis);
        form('rect');
        for (const bot of opt('rect_botType')) for (const top of opt('rect_topType')) {
            Object.entries({ rect_B: z(500, 3000), rect_T: z(500, 3000), rect_L: z(500, 4000), rect_S: 5, rect_botType: bot, rect_topType: top, rect_Hbot: z(100, 900), rect_Htop: z(100, 900) }).forEach(([id, v]) => setze(id, v));
            const g = getGeom(), B = (g.B - 10) / 1000, Ti = (g.T - 10) / 1000;
            pruefe('Rechteck ' + bot + '/' + top, (w, y, k) => bot === 'sloped' && y < k.boden ? w * Ti : w * w / B * Ti);
        }
        // Liegend: Länge der Kontur auf Achshöhe und Gesamtvolumen halb voll
        form('hCyl');
        for (const typ of opt('hCyl_headType')) { setze('hCyl_headType', typ); const k = tankKontur(), g = getGeom(), v = getVolumeAtLevel(g.d / 2); n++;
            if (Math.abs(v.fill * 2 - v.total) > v.total * 0.002) fehler.push('liegend ' + typ + ': halb voll ist nicht die Hälfte'); }
        // Einbauprüfung: Endet der Sperrbereich im Stutzen, wird nur gewarnt, wenn URV bis an die Decke reicht. Bodenabstand je Sonde.
        form('vCyl'); setze('vCyl_Da', 2000); setze('vCyl_L', 4000); setze('vCyl_botHead', 'flat'); setze('vCyl_topHead', 'flat'); setze('cfg_lrv', 200);
        const waehle = (id, v) => { setze(id, v); document.getElementById(id).dispatchEvent(new Event('change')); };
        const einbau = (name, text, soll) => { n++; if (evalInstallation().some(c => c.sev !== 'ok' && c.text.includes(text)) !== soll) fehler.push('Einbau ' + name); };
        const decke = getTotalHeight() * 1000;
        waehle('device_sel', 'fmp51'); waehle('probe_type', 'koax');
        setze('cfg_urv', decke - 100); einbau('Koax, URV unter der Decke', 'Sperrbereich', false);
        setze('cfg_urv', decke - 5); einbau('Koax, URV an der Decke', 'Sperrbereich endet im Stutzen', true);
        setze('probe_length', getSensorHeight() - 100); einbau('Koax 100 mm über Boden', 'über dem Boden', false);
        waehle('probe_type', 'seil'); einbau('Seil 100 mm über Boden', 'mehr als 150 mm', true);
        waehle('device_sel', 'fmp55'); waehle('probe_type', 'seil'); einbau('FMP55 Seil 100 mm über Boden', 'über dem Boden', false);
        return { n, fehler };
    });
    r.fehler.forEach(f => console.log('FEHLER ' + f));
    console.log(r.n - r.fehler.length + ' Vergleiche bestanden, ' + r.fehler.length + ' Fehler');
    await b.close(); process.exit(r.fehler.length ? 1 : 0);
})();
