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
    Ultraschall_Durchfluss: [{ v: 5, n: 3 }, ['1370 ns', '424 mm', 'gegenüber']], // 2 · 0,1414 m · 3,536 m/s / 1480²
    Radar: [{ h: 40, med: '80' }, ['20,0 ns', '3,00 m', '2,00 m', '64 %']],
    Gefuehrtes_Radar: [{ h: 40, med: '2.2' }, ['20,0 ns', '2,00 m', '4 %']],
    Ultraschall_Fuellstand: [{ h: 40, T: 0 }, ['331 m/s', '18,1 ms', '1,89 m']], // 6 / 331,3; 5 − 0,018111 · 343,2 / 2
    Kapazitiv: [{ h: 50, med: 'oel' }, ['43,4 pF', '27,7 pF', '1,00 m']], // Reihenschaltung Isolierung + Medium: 13,85 pF/m Luft, 29,52 pF/m Öl
    Vibronik: [{ h: 100, rho: 1000 }, ['73,5 %', '13 mm', '40 mm', 'bedeckt']], // 1/√1,85, S-Faktor aus BA335F; Schaltpunkt laut Datenblatt FTL51B
    Hydrostatik: [{ h: 3, rho: 1000, p: 200 }, ['494 mbar', '294 mbar']], // 1000 · 9,80665 · 3 = 29 420 Pa
    Druck: [{ p: 6, z: 'ker' }, ['13,60 mA', '+22,0 %']], // 1/(1 − 0,18) − 1
    Temperatur: [{ T: 150, s: 'pt' }, ['157,33 Ω', '0,45 °C']], // Tabelle IEC 60751
    pH: [{ p: 4, T: 25 }, ['+177,5 mV', '59,16 mV']],
    Leitfaehigkeit: [{ k: 3, a: 'ind' }, ['1,0 mS/cm', '1,0 kΩ', '2000 mS/cm', 'ja']],
    Sauerstoff: [{ s: 50 }, ['30,0 µs', '4,55 mg/l']], // 60/(1 + 1); 9,09/2
    Truebung: [{ f: 2 }, ['100 FNU', '90°']],
    Radiometrie: [{ h: 0, iso: 'cs' }, ['2500 pro s', '0,1 %']], // 0,5^(1000/102)
    Konduktiv: [{ h: 60, k: 1 }, ['100 kΩ', 'bedeckt']],
    Lot: [{ h: 9 }, ['11,00 m', '220']],
};
// Dasselbe für die kleinen Bühnen im Text
const SCHRITTE = {
    cor_kreis: [{ w: 3, v: 1 }, ['6,0 N']], cor_pendel: [{ a: 60, v: 1 }, ['6,6 N']], // 2 · m · ω · v; 2 · π/3 · π
    mid_ladung: [{ v: 5, B: 5 }, ['4,0 · 10⁻²¹ N', 'nach oben']], mid_gleich: [{ v: 4 }, ['2,00 mV']], mid_umpolen: [{ v: 4, s: 3 }, ['5,00 mV', '1,00 mV', '2,00 mV']], volumen: [{ d: 50, v: 2 }, ['19,6 cm²', '3,9 l', '14,1 m³/h']],
    vor_abstand: [{ v: 5, d: 25 }, ['40,0 Hz', '125 mm', '0,98 l', '1019']], vor_re: [{ v: 1, e: 10 }, ['5.000', 'eingeschränkt']],
    th_teilchen: [{ r: 6, v: 20 }, ['120,0 kg', '100 %']], th_schicht: [{ q: 25 }, ['200 %', '50 %']], th_gas: [{ g: 'ch4' }, ['1,7-fach', '2,8-fach']],
    usd_mitnahme: [{ v: 5 }, ['457 ns']], usd_winkel: [{ a: 45, v: 2 }, ['141,4 mm', '1,41 m/s', '183 ns']], usd_beide: [{ T: 20, v: 2 }, ['1482 m/s', '2,00 m/s']], usd_profil: [{ p: 'l' }, ['1,33 m/s', '0,75']],
    rad_grenze: [{ dk: 80 }, ['64 %', '11 % von c']], rad_fmcw: [{ D: 2.75 }, ['18,3 ns', '36,7 kHz', '2,75 m']], rad_vergleich: [{ D: 6 }, ['40,0 ns', '80,1 kHz', '6,00 m']], rad_strahl: [{ f: '26', d: 80 }, ['11,5 mm', '10°']], gas_tempo: [{ g: '2.1' }, ['10,21 m', '21 cm']],
    tdr_puls: [{ dk: 1 }, ['kein Echo']], tdr_ende: [{ h: 1, dk: 2.2 }, ['5,48 m', '1,00 m']], tdr_trenn: [{ o: 1, h: 1.5 }, ['2,00 m', '3,48 m', '1,00 m']],
    usf_schall: [{ f: 70 }, ['4,9 mm']], usf_grenze: [{ m: 'w' }, ['1,48 Mio.', '99,9 %']], usf_temperatur: [{ T: 20 }, ['343 m/s', '17,5 ms', '3,00 m', '0,0 cm']], usf_block: [{ D: .3 }, ['1,7 ms', 'nicht möglich']],
    kap_platten: [{ d: 2, A: 100 }, ['44,3 pF', '5,0 kV/m']], kap_dielektrikum: [{ dk: 80 }, ['3542 pF']], kap_rund: [{ D: 1, d: 16 }, ['13,5 pF/m']], kap_leitend: [{ k: 3 }, ['523 pF/m', '100 %']], // 2π · ε0 / ln(62,5)
    vib_feder: [{ m: 1, k: 100 }, ['1,59 Hz']], vib_mitschwing: [{ rho: 1000 }, ['73,5 %', '85 %']], vib_schalt: [{ t: 12, rho: 1000 }, ['13,0 mm', 'frei']], vib_stoer: [{ z: 'block' }, ['keine Schwingung']],
    hyd_saeule: [{ h: 5, A: 600 }, ['490 mbar', '2942 N']], hyd_dichte: [{ h: 3, rho: 850 }, ['250 mbar', '2,55 m', '−45 cm']], hyd_kopf: [{ p: 120, m: 'rel' }, ['316 mbar', '3,22 m']], hyd_mittler: [{ h: 2, H: 5 }, ['196 mbar', '471 mbar', '−275 mbar']],
    dru_kraft: [{ p: 4, d: 50 }, ['785 N', '19,6 cm²', '80 kg']], dru_kapazitiv: [{ p: 60, e: 1.1 }, ['18,0 %', '60 %']], dru_bruecke: [{ p: 60, T: 100 }, ['60,0 mV', '1080 Ω']], dru_bezug: [{ p: 1500, a: 'diff' }, ['300 mbar']],
    tmp_gitter: [{ T: 100 }, ['138,51 Ω', '+38,5 %']], tmp_leiter: [{ n: 2, r: 1, d: 0 }, ['105,3 °C', '140,51 Ω']], tmp_seebeck: [{ m: 200, v: 25 }, ['7,14 mV', '175 °C', '200 °C']], tmp_traege: [{ z: 20, e: 80 }, ['20 s', '46 s']], // 8,138 − 1,000 mV; 20 · ln 10
    rdm_abstand: [{ r: 2, iso: 'cs' }, ['23 µSv/h', '0,25-fach']], rdm_schwaech: [{ d: 20.4, iso: 'cs' }, ['25 %', '2,0']], rdm_zaehl: [{ n: 500, t: 20 }, ['± 1,00 %']], rdm_alter: [{ j: 10, iso: 'cs' }, ['79,5 %', '30,2 Jahre']],
    kon_kreis: [{ k: 1, s: 10000 }, ['10,0 kΩ', 'nicht erkannt']], kon_wechsel: [{ a: 'dc' }, ['Gasblasen']], kon_zweipunkt: [{ d: 50, z: 10 }, ['5,0-mal', '6,0 min', '1,0 m³']], kon_ansatz: [{ a: 2, s: 10000 }, ['25,0 kΩ', 'frei, richtig']],
    lot_zug: [{ m: 1.5 }, ['14,7 N']], lot_zaehl: [{ L: 7.32 }, ['146', '7,30 m', '2 cm']], lot_kegel: [{ a: 30, r: 0 }, ['77 cm darüber', '115 cm']], lot_zyklus: [{ i: 30, v: 2 }, ['1,00 m', '48']],
    ph_zahl: [{ p: 5 }, ['10⁻⁵ mol', '100-mal mehr']], ph_membran: [{ p: 3 }, ['+236,6 mV']], ph_bezug: [{ z: 'gift', p: 7 }, ['pH 7,5']], ph_steil: [{ T: 80, p: 10 }, ['−210 mV', '70,1 mV', 'pH 10,6']],
    lf_ionen: [{ k: 3, T: 40 }, ['1,3 mS/cm', '2,1 % je Grad']], lf_zelle: [{ l: 1, A: 4 }, ['0,25 cm⁻¹', '250 Ω']], lf_polar: [{ k: 4.3, a: 2 }, ['20,0 mS/cm', '−13,3 %']], lf_induktiv: [{ k: 4 }, ['10-fach']],
    o2_partial: [{ p: 1015, T: 20 }, ['208 mbar', '9,11 mg/l']], o2_loesch: [{ s: 100 }, ['33 %', '67 %']], o2_abkling: [{ s: 50, a: 30 }, ['30,0 µs']], o2_mgl: [{ T: 0, S: 0 }, ['14,62 mg/l']],
    trb_partikel: [{ d: .85 }, ['0,99-fach']], trb_winkel: [{ f: 100 }, ['85,7 %']], trb_mehrfach: [{ c: 60 }, ['fällt wieder', '135°']], trb_stoer: [{ d: 1, b: 0 }, ['30,0 FNU']],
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
        // Unter Last kommt das nächste Bild später: bis zu 5 s auf eine Änderung warten
        const aendert = async f => { const a = await f(); for (let i = 0; i < 50; i++) { await p.waitForTimeout(100); if (a !== await f()) return true; } return false; };
        ok(await aendert(bild), n + ': bewegt sich nicht');
        await p.click('.mp-pause'); ok(!await bewegt(), n + ': läuft trotz Anhalten');
        const setze = w => p.evaluate(w => { for (const k in w) { const e = document.querySelector(`[data-regler="${k}"]`); e.value = w[k]; e.dispatchEvent(new Event('input')); } return document.querySelector('.mp-werte').innerText; }, w);
        const text = await setze(SOLL[n][0]);
        SOLL[n][1].forEach(s => ok(text.includes(s), n + ': ' + s + ' fehlt in ' + text.replace(/\n+/g, ' ')));
        // Alle Endstellungen
        const enden = await p.evaluate(() => [...document.querySelectorAll('[data-regler]')].map(e => [e.dataset.regler, e.options ? [...e.options].map(o => o.value) : [e.min, e.max]]));
        for (const x of enden[0][1]) for (const y of (enden[1] || [0, ['']])[1]) { const t = await setze({ [enden[0][0]]: x, ...(enden[1] ? { [enden[1][0]]: y } : {}), ...Object.fromEntries(enden.slice(2).map(([k, v]) => [k, v[enden[1][1].indexOf(y) % v.length]])) }); ok(!/NaN|Infinity|undefined/.test(t + await bild()), n + ': kaputt bei ' + x + '/' + y); }
        // Kleine Bühnen im Text (Herleitung der Corioliskraft): bewegen sich, vertragen Endstellungen, rechnen 2 · m · ω · v
        for (const e of await p.$$('.mp-text .mp-buehne')) {
            const name = n + '/' + await e.getAttribute('data-prinzip'), lage = () => e.evaluate(x => x.querySelector('svg').innerHTML);
            await e.scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
            ok(await aendert(lage), name + ': bewegt sich nicht');
            const t = await e.evaluate(x => { let t = ''; const r = [...x.querySelectorAll('[data-regler]')]; for (const a of [0, 1]) for (const b of [0, 1]) { r.forEach((s, i) => { s.value = s.options ? s.options[(i ? b : a) ? s.options.length - 1 : 0].value : (i ? b : a) ? s.max : s.min; s.dispatchEvent(new Event('input')); }); t += x.innerText + x.querySelector('svg').innerHTML; } return t; });
            ok(!/NaN|Infinity|undefined/.test(t), name + ': kaputte Endstellung');
            const soll = SCHRITTE[name.split('/')[1]]; if (!soll) continue;
            const an = await e.evaluate((x, w) => { for (const k in w) { const s = x.querySelector(`[data-regler="${k}"]`); s.value = w[k]; s.dispatchEvent(new Event('input')); } return x.querySelector('.mp-werte').innerText; }, soll[0]);
            soll[1].forEach(s => ok(an.includes(s), name + ': ' + s + ' fehlt in ' + an.replace(/\n+/g, ' ')));
        }
        await p.emulateMedia({ reducedMotion: 'reduce' }); await p.reload(); ok(!await bewegt(), n + ': ignoriert „Bewegung reduzieren“');
        await ctx.close();
    }));
    console.log(gut + ' Prüfungen bestanden, ' + schlecht + ' Fehler');
    await b.close(); process.exit(schlecht ? 1 : 0);
})();
