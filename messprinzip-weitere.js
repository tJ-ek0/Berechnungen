/* Weitere Messprinzipien: Vibronik, Hydrostatik, Druck, Temperatur, Radiometrie, Konduktiv, Lot.
   Aufbau wie in messprinzip.js: { regler, bau(svg) → (dt, w) => Anzeigen }. Zahlen sind gerechnet, Bewegungen schematisch. */
const mpKlemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mpBruch = x => x - Math.floor(x), mpZufall = i => mpBruch(Math.sin(mpBruch(Math.sin(i * 12.9898 + 4.1414) * 43758.5453) * 78.233 + i) * 24634.6345);
const mpZeig = (e, an) => { e.style.display = an ? '' : 'none'; };
// Diagramm mit Kurve und Punkt: zeichne(f, u) mit f: 0…1 → 0…1
const mpDiagramm = (svg, x, y, b, h, oben, unten, farbe = MP.gelb) => {
    mpAchse(svg, x, y, b, h); mpTitel(svg, x, y - h - 12, oben, farbe); mpText(svg, x + b, y + 26, unten, { 'text-anchor': 'end', class: 'leise' });
    const K = mpKurve(svg, farbe), P = mpPunkt(svg, 8, MP.hell), Y = v => y - 3 - (h - 6) * mpKlemm(v);
    return (f, u, n = 90) => { K.setAttribute('d', mpLinie(mpReihe(n + 1, i => [x + b * i / n, Y(f(i / n))]))); mpZeig(P, u != null); if (u != null) mpSetz(P, { cx: x + b * mpKlemm(u), cy: Y(f(u)) }); return Y; };
};
// Teilchen, die in einem Kasten umherfliegen
const mpSchwarm = (g, n, x, y, b, h, r, farbe) => {
    const teile = mpReihe(n, i => ({ x: x + b * ((i + 1) * .7549 % 1), y: y + h * ((i + 1) * .5698 % 1), a: 6.283 * mpZufall(i + 500), e: mpPunkt(g, r, farbe) }));
    return { teile, lauf(dt, tempo, k = [x, y, b, h]) {
        teile.forEach(p => {
            p.x += Math.cos(p.a) * tempo * dt; p.y += Math.sin(p.a) * tempo * dt;
            if (p.x < k[0]) { p.x = k[0]; p.a = Math.PI - p.a; } else if (p.x > k[0] + k[2]) { p.x = k[0] + k[2]; p.a = Math.PI - p.a; }
            if (p.y < k[1]) { p.y = k[1]; p.a = -p.a; } else if (p.y > k[1] + k[3]) { p.y = k[1] + k[3]; p.a = -p.a; }
            mpSetz(p.e, { cx: p.x, cy: p.y });
        });
    } };
};
const mpLampe = (svg, x, y, name) => { const l = mpPunkt(svg, 12, MP.dunkel); mpSetz(l, { cx: x, cy: y, stroke: MP.wand, 'stroke-width': 2 }); mpTitel(svg, x + 22, y + 7, name); return an => mpSetz(l, { fill: an ? MP.gelb : MP.dunkel }); };
const logRegler = (id, name, min, max, wert, zeig) => ({ id, name, min, max, step: .1, wert, zeig: v => zeig(10 ** v) });
const mpKappa = x => x < 1000 ? mpDe(x, x < 1 ? 2 : x < 100 ? 1 : 0) + ' µS/cm' : mpDe(x / 1000, x < 1e5 ? 1 : 0) + ' mS/cm';
const mpOhm = r => r >= 1e6 ? mpDe(r / 1e6, 1) + ' MΩ' : r >= 1000 ? mpDe(r / 1000, r < 1e5 ? 1 : 0) + ' kΩ' : mpDe(r, r < 10 ? 1 : 0) + ' Ω';
const GN = 9.80665;

/* Schwinggabel, vereinfachtes Modell: Zinken 40 mm, voll bedeckt mit Wasser kommen 85 % der schwingenden Masse dazu.
   Das ist die Dichteempfindlichkeit S aus zwei Abgleichprotokollen in BA335F (0,8128 und 0,8852 cm³/g): f = f0 / √(1 + S·ρ).
   Der Schaltpunkt in mm über der Spitze folgt dem Diagramm „Schaltpunktabweichung über Dichte“ für den Liquiphant FTL51B aus 316L,
   Einstellung über 0,7 g/cm³: abgelesen 0,7 → +4 mm, 1,0 → 13 mm, 1,5 → −2,4 mm, 2,0 → −3,3 mm. Näherung 7,9 + 5,1 / ρ^1,5.
   Unter 9,7 mm (2 g/cm³) gibt das Diagramm nichts her, der Verlauf dort ist geschätzt.
   Daraus ergibt sich, wie stark das Medium bei welcher Eintauchtiefe mitschwingt (Wasser am Schaltpunkt = 1). */
const GABEL = { punkt: rho => 7.9 + 5.1 / (rho / 1000) ** 1.5, last: t => t <= 9.7 ? .5 * (Math.max(0, t) / 9.7) ** 3.6 : ((t - 7.9) / 5.1) ** (2 / 3), anteil: c => GABEL.last(40 * mpKlemm(c)) / GABEL.last(40), f: (rho, c) => 1 / Math.sqrt(1 + .85 * rho / 1000 * GABEL.anteil(c)) };
GABEL.grenze = GABEL.f(1000, 13 / 40);
const mpGabel = (svg, x, y, L, halb = 24) => {
    const z = [-1, 1].map(() => mpNeu(svg, 'path', { fill: 'none', stroke: MP.hell, 'stroke-width': 17, 'stroke-linecap': 'round' }));
    mpKasten(svg, x - halb - 14, y - 22, 2 * halb + 28, 26, MP.hell, { rx: 6 }); mpKasten(svg, x - 13, 50, 26, Math.max(0, y - 68), MP.wand);
    return (aus, dicke = 17, kurz = 0) => z.forEach((e, i) => { const s = i ? 1 : -1, X = x + s * halb; mpSetz(e, { d: `M${X} ${y}Q${X} ${y + L * .5} ${(X + s * aus).toFixed(2)} ${y + L - kurz}`, 'stroke-width': dicke }); });
};
const rhoRegler = (min, max, wert = 1000) => ({ id: 'rho', name: 'Dichte des Mediums', min, max, step: 10, wert, einheit: 'kg/m³' });

// Pt100 nach IEC 60751 und Thermoelement Typ K nach IEC 60584, wie im Rechner Temperatursensor
const PT = { r: T => 100 * (1 + 3.9083e-3 * T - 5.775e-7 * T * T - (T < 0 ? 4.183e-12 * (T - 100) * T ** 3 : 0)), t: R => (-3.9083e-3 + Math.sqrt(3.9083e-3 ** 2 + 4 * 5.775e-7 * (1 - R / 100))) / (-2 * 5.775e-7) };
const TK = { u: T => [-1.7600413686e-2, 3.8921204975e-2, 1.8558770032e-5, -9.9457592874e-8, 3.1840945719e-10, -5.6072844889e-13, 5.6075059059e-16, -3.2020720003e-19, 9.7151147152e-23, -1.2104721275e-26].reduce((s, c, i) => s + c * T ** i, 0) + .1185976 * Math.exp(-1.183432e-4 * (T - 126.9686) ** 2),
    t: U => { if (U < 0) return U / .0394; let a = 0, b = 600; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; TK.u(m) < U ? a = m : b = m; } return a; } };
const mpFarbe = u => { const v = mpKlemm(u); return `rgb(${[[43, 138, 206], [111, 78, 84], [143, 140, 62]].map(([a, m, b]) => Math.round(v < .5 ? a + (m - a) * v * 2 : m + (b - m) * (v * 2 - 1))).join(' ')})`; }; // blau = kalt, rot = heiß

Object.assign(PRINZIPIEN, {
    /* ---------- Vibronik ---------- */
    vibronik: {
        regler: [{ id: 'h', name: 'Füllstand', max: 100, wert: 45, einheit: '%' }, rhoRegler(600, 2000)],
        bau(svg) {
            const tank = mpTank(svg), G = mpGabel(svg, 190, 172, 100); mpTitel(svg, 400, 40, 'Schwingung');
            const K = mpKurve(svg, MP.hell, 3); mpTitel(svg, 400, 176, 'Frequenz', MP.gelb);
            mpKasten(svg, 400, 196, 210, 16, MP.dunkel, { rx: 8 }); const bal = mpKasten(svg, 400, 196, 0, 16, MP.gelb, { rx: 8 }), gr = mpStrich(svg, MP.rot, '4 4'), X = f => 400 + 210 * (f - .6) / .4; mpSetz(gr, { x1: X(GABEL.grenze), x2: X(GABEL.grenze), y1: 188, y2: 222 });
            mpText(svg, X(GABEL.grenze), 244, 'Schaltgrenze', { style: 'fill:' + MP.rot }); const L = mpLampe(svg, 412, 300, 'meldet: bedeckt'); let ph = 0;
            return (dt, w) => {
                const y = tank.setze(dt, w.h / 100), c = mpKlemm((272 - y) / 100), f = GABEL.f(w.rho, c), an = f <= GABEL.grenze + 1e-9; ph += dt * 17 * f;
                G(9 * Math.sin(ph)); K.setAttribute('d', mpLinie(mpReihe(106, i => [400 + 2 * i, 100 - 34 * Math.sin(ph - (105 - i) * .3 * f)]))); mpSetz(bal, { width: Math.max(0, X(f) - 400) }); L(an);
                return [['Frequenz', mpDe(f * 100, 1) + ' % von Luft'], ['Gabel bedeckt', mpDe(c * 40, 0) + ' mm'], ['Schaltpunkt', mpDe(GABEL.punkt(w.rho), 0) + ' mm'], ['Zustand', an ? 'bedeckt' : c ? 'noch frei' : 'frei']];
            };
        }
    },
    vib_feder: {
        regler: [{ id: 'm', name: 'Masse', min: .5, max: 4, step: .1, n: 1, wert: 1, einheit: 'kg' }, { id: 'k', name: 'Härte der Feder', min: 50, max: 400, step: 10, wert: 100, einheit: 'N/m' }],
        bau(svg) {
            mpKasten(svg, 60, 30, 180, 10, MP.wand); const F = mpKurve(svg, MP.hell, 4), M = mpKasten(svg, 0, 0, 0, 0, MP.gelb, { rx: 6 }), K = mpKurve(svg, MP.gelb), v = mpStrich(svg); mpSetz(v, { x1: 290, x2: 620, y1: 210, y2: 210 }); mpTitel(svg, 290, 60, 'Weg über der Zeit', MP.gelb); mpText(svg, 620, 340, '3 Sekunden', { 'text-anchor': 'end', class: 'leise' }); let ph = 0;
            return (dt, w) => {
                const f = Math.sqrt(w.k / w.m) / 6.283185; ph += dt * 6.283185 * f; const y = 210 + 50 * Math.sin(ph), s = 34 + 26 * Math.cbrt(w.m);
                F.setAttribute('d', mpLinie([[150, 40], ...mpReihe(15, i => [150 + (i % 2 ? 1 : -1) * 20, 52 + (y - s / 2 - 64) * i / 14]), [150, y - s / 2]])); mpSetz(M, { x: 150 - s / 2, y: y - s / 2, width: s, height: s });
                K.setAttribute('d', mpLinie(mpReihe(166, i => [290 + 2 * i, 210 + 50 * Math.sin(ph - (165 - i) / 55 * 6.283185 * f)])));
                return [['Eigenfrequenz', mpDe(f, 2) + ' Hz'], ['Eine Schwingung', mpDe(1 / f, 2) + ' s'], ['Vierfache Masse', 'halbe Frequenz'], ['Vierfache Härte', 'doppelte Frequenz']];
            };
        }
    },
    vib_mitschwing: {
        regler: [rhoRegler(0, 1800)],
        bau(svg) {
            const feld = mpGitter(40, 44, 13, 10, 28, 31).map(([x, y]) => ({ x, y, e: mpPunkt(svg, 3.5, MP.blau) })), ring = mpNeu(svg, 'ellipse', { cy: 184, rx: 52, ry: 62, fill: MP.blau }), Z = mpKasten(svg, 0, 146, 34, 76, MP.hell, { rx: 7 });
            mpTitel(svg, 440, 40, 'Es schwingt:'); mpNeu(svg, 'line', { x1: 440, x2: 610, y1: 300, y2: 300, stroke: MP.wand, 'stroke-width': 2 }); mpKasten(svg, 480, 216, 80, 84, MP.hell); mpText(svg, 520, 264, 'Gabel', { style: 'fill:#10302f' }); const med = mpKasten(svg, 480, 0, 80, 0, MP.blau), mt = mpText(svg, 520, 0, 'Medium', { style: 'fill:' + MP.blau }); let ph = 0;
            return (dt, w) => {
                const f = GABEL.f(w.rho, 1); ph += dt * 5 * f; const a = 22 * Math.sin(ph), mx = 208 + a; mpSetz(Z, { x: mx - 17 }); mpSetz(ring, { cx: mx, opacity: .32 * w.rho / 1800 });
                // Potentialströmung um einen quer bewegten Zylinder: vorn und hinten wird Medium mitgeschoben, an den Seiten strömt es zurück
                feld.forEach(p => { const dx = p.x - 208, dy = p.y - 184, q = dx * dx + dy * dy, k = 1700 / Math.max(q, 1700), c = q ? (dx * dx - dy * dy) / q : 1, s = q ? 2 * dx * dy / q : 0; mpSetz(p.e, { cx: p.x + a * k * c, cy: p.y + a * k * s, opacity: w.rho ? .25 + .5 * w.rho / 1800 : .06 }); });
                const h = 84 * .85 * w.rho / 1000; mpSetz(med, { y: 216 - h, height: h }); mpSetz(mt, { y: 206 - h }); mpZeig(mt, w.rho > 0);
                return [['Zusätzliche Masse', mpDe(w.rho * .085, 0) + ' %'], ['Frequenz', mpDe(f * 100, 1) + ' % von Luft'], ['Medium', w.rho ? 'schwingt mit' : 'Luft, kaum Wirkung'], ['Gerechnet mit', 'voll bedeckter Gabel']];
            };
        }
    },
    vib_schalt: {
        regler: [{ id: 't', name: 'Eintauchtiefe', max: 40, step: .5, n: 1, wert: 10, einheit: 'mm' }, rhoRegler(600, 2000)],
        bau(svg) {
            const med = mpKasten(svg, 20, 0, 180, 0, MP.wasser, { opacity: .75 }), G = mpGabel(svg, 110, 130, 150), D = mpDiagramm(svg, 270, 300, 340, 220, 'Frequenz', 'Eintauchtiefe'), gr = mpStrich(svg, MP.rot), sp = mpStrich(svg, MP.hell); mpText(svg, 610, 60, 'Schaltgrenze', { 'text-anchor': 'end', style: 'fill:' + MP.rot }); let ph = 0;
            return (dt, w) => {
                const f = GABEL.f(w.rho, w.t / 40), v = x => (x - .58) / .44, s = GABEL.punkt(w.rho); ph += dt * 17 * f; G(10 * Math.sin(ph));
                const y = 280 - 150 * w.t / 40 + 1.5 * Math.sin(ph * .13); mpSetz(med, { y, height: 340 - y }); const Y = D(u => v(GABEL.f(w.rho, u)), w.t / 40), g = Y(v(GABEL.grenze)); mpSetz(gr, { x1: 270, x2: 610, y1: g, y2: g });
                mpSetz(sp, { x1: 270 + 340 * s / 40, x2: 270 + 340 * s / 40, y1: g, y2: 300 });
                return [['Frequenz', mpDe(f * 100, 1) + ' % von Luft'], ['Schaltpunkt', mpDe(s, 1) + ' mm'], ['Meldung', f <= GABEL.grenze + 1e-9 ? 'bedeckt' : 'frei'], ['Einstellung', w.rho < 700 ? 'zu leicht, umstellen' : 'über 0,7 g/cm³']];
            };
        }
    },
    vib_stoer: {
        regler: [{ id: 'z', name: 'Zustand der Gabel', wahl: [['ansatz', 'Ansatz an den Zinken'], ['ok', 'sauber'], ['korr', 'Korrosion an den Spitzen'], ['block', 'Fremdkörper eingeklemmt']] }],
        bau(svg) {
            const G = mpGabel(svg, 130, 130, 160, 34), an = [-1, 1].map(s => mpNeu(svg, 'ellipse', { rx: 20, ry: 42, fill: '#9c7a4a', opacity: .9 })), st = mpNeu(svg, 'path', { d: 'M106 250l18-16 26 6 6 24-20 14-26-8z', fill: '#9c7a4a' });
            mpTitel(svg, 270, 60, 'Frequenz der freien Gabel'); const X = f => 270 + 340 * (f - .8) / .3;
            [[.8, GABEL.grenze, MP.blau, 'bedeckt'], [GABEL.grenze, .97, MP.dunkel, ''], [.97, 1.03, '#4fa87f', 'gut'], [1.03, 1.1, MP.rot, 'zu hoch']].forEach(([a, b, c, n]) => { mpKasten(svg, X(a), 150, X(b) - X(a) - 2, 34, c, { opacity: .75 }); mpText(svg, (X(a) + X(b)) / 2, 214, n); });
            const z = mpNeu(svg, 'path', { fill: MP.gelb }), K = mpKurve(svg, MP.gelb, 3); let ph = 0;
            return (dt, w) => {
                const f = { ok: 1, ansatz: .955, korr: 1.05, block: 0 }[w.z]; ph += dt * 17 * (f || 1); const a = f ? 11 * Math.sin(ph) : .6 * Math.sin(ph); G(a, w.z === 'korr' ? 13 : 17, w.z === 'korr' ? 26 : 0);
                an.forEach((e, i) => { mpZeig(e, w.z === 'ansatz'); mpSetz(e, { cx: 130 + (i ? 1 : -1) * (34 + a * .8), cy: 262 }); }); mpZeig(st, w.z === 'block'); mpZeig(z, f > 0); if (f) mpSetz(z, { d: `M${X(f)} 146l-11 -22h22z` });
                K.setAttribute('d', mpLinie(mpReihe(171, i => [270 + 2 * i, 295 - (f ? 30 : 1.5) * Math.sin(ph - (170 - i) * .25 * (f || 1))])));
                return [['Frequenz', f ? mpDe(f * 100, 0) + ' % von Luft' : 'keine Schwingung'], ['Ursache', { ok: 'alles in Ordnung', ansatz: 'mehr Masse', korr: 'weniger Masse', block: 'Zinken klemmen' }[w.z]], ['Folge', { ok: 'keine', ansatz: 'näher an der Grenze', korr: 'schaltet später', block: 'Störung' }[w.z]], ['Maßnahme', { ok: 'keine', ansatz: 'reinigen', korr: 'Gerät tauschen', block: 'freimachen' }[w.z]]];
            };
        }
    },

    /* ---------- Hydrostatik ---------- */
    hydro: {
        regler: [{ id: 'h', name: 'Füllstand', max: 5, step: .1, n: 1, wert: 3, einheit: 'm' }, rhoRegler(700, 1400), { id: 'p', name: 'Überdruck im Behälter', max: 300, step: 10, wert: 0, einheit: 'mbar' }],
        bau(svg) {
            const tank = mpTank(svg), deckel = mpNeu(svg, 'line', { x1: 50, x2: 330, y1: 62, y2: 62, stroke: MP.wand, 'stroke-width': 6 }), gas = mpSchwarm(svg, 26, 60, 70, 260, 20, 2.5, MP.hell), P = mpReihe(12, () => mpPfeil(svg, MP.gelb, 3.5));
            mpKasten(svg, 333, 300, 22, 30, MP.hell, { rx: 4 }); const oben = mpKasten(svg, 333, 72, 22, 26, MP.hell, { rx: 4 });
            mpTitel(svg, 410, 40, 'Druck in der Tiefe', MP.gelb); mpAchse(svg, 410, 330, 200, 268); const K = mpKurve(svg, MP.gelb), F = mpNeu(svg, 'path', { fill: MP.gelb, opacity: .18 });
            return (dt, w) => {
                const y = tank.setze(dt, w.h / 5), ph = w.rho * GN * w.h / 100, X = p => 410 + 195 * p / 1000; mpZeig(deckel, w.p > 0); mpZeig(oben, w.p > 0);
                gas.lauf(dt, 60, [60, 70, 260, Math.max(1, y - 80)]); gas.teile.forEach((t, i) => mpZeig(t.e, y > 84 && i < 4 + w.p / 13));
                P.forEach((e, i) => { const yy = 74 + i * 22, p = w.p + Math.max(0, yy - y) / 265 * 5 * w.rho * GN / 100; e(322 - p * .22, yy, p * .22, 0); });
                const d = mpLinie([[X(w.p), 62], [X(w.p), y], [X(w.p + ph), 327]]); K.setAttribute('d', d); F.setAttribute('d', d + 'L410 327L410 62Z');
                return [['Druck am Boden', mpDe(w.p + ph, 0) + ' mbar'], ['davon Flüssigkeit', mpDe(ph, 0) + ' mbar'], ['davon Überdruck', mpDe(w.p, 0) + ' mbar'], ['Füllstand', mpDe(w.h, 2) + ' m']];
            };
        }
    },
    hyd_saeule: {
        regler: [{ id: 'h', name: 'Höhe der Säule', min: .5, max: 10, step: .5, n: 1, wert: 5, einheit: 'm' }, { id: 'A', name: 'Grundfläche rechts', min: 100, max: 1000, step: 10, wert: 600, einheit: 'cm²' }],
        bau(svg) {
            const S = [170, 450].map(x => ({ x, f: mpNeu(svg, 'path', { fill: MP.wasser }), w: mpKurve(svg, MP.wand, 5), p: mpPfeil(svg, MP.gelb, 6), m: mpText(svg, x, 0, ''), d: mpText(svg, x, 346, '', { style: 'fill:' + MP.gelb }) })); mpNeu(svg, 'line', { x1: 40, x2: 600, y1: 262, y2: 262, stroke: MP.wand, 'stroke-width': 3 }); let t = 0;
            return (dt, w) => {
                t += dt; const y = 258 - w.h * 20, mb = 1000 * GN * w.h / 100;
                S.forEach((s, i) => { const A = i ? w.A : 100, b = 3.2 * Math.sqrt(A) * 1.35 / 2 + 18, m = A * 1e-4 * w.h * 1000; s.f.setAttribute('d', mpLinie([...mpReihe(21, j => [s.x - b + b * j / 10, y + 1.6 * Math.sin(j * .7 + t * 2)]), [s.x + b, 260], [s.x - b, 260]]) + 'Z'); s.w.setAttribute('d', `M${s.x - b} 48V262M${s.x + b} 48V262`); s.p(s.x, 268, 0, 10 + w.h * 4); s.m.textContent = mpDe(m, 0) + ' kg'; mpSetz(s.m, { y: Math.min(250, y + 34) }); s.d.textContent = mpDe(mb, 0) + ' mbar'; });
                const F = w.A * 1e-4 * w.h * 1000 * GN;
                return [['Gewichtskraft rechts', mpDe(F, 0) + ' N'], ['verteilt auf', mpDe(w.A, 0) + ' cm²'], ['Druck links', mpDe(mb, 0) + ' mbar'], ['Druck rechts', mpDe(mb, 0) + ' mbar']];
            };
        }
    },
    hyd_dichte: {
        regler: [{ id: 'h', name: 'Wahrer Füllstand', max: 5, step: .1, n: 1, wert: 3, einheit: 'm' }, rhoRegler(700, 1300, 850)],
        bau(svg) {
            const tank = mpTank(svg), a = mpStrich(svg, MP.rot, '8 6'), P = mpPfeil(svg, MP.gelb, 6); mpSetz(a, { x1: 40, x2: 420, 'stroke-width': 4 }); const at = mpTitel(svg, 426, 0, 'Anzeige', MP.rot), wt = mpTitel(svg, 426, 0, 'wahr', MP.blau), ws = mpStrich(svg, MP.blau); mpKasten(svg, 333, 300, 24, 30, MP.hell, { rx: 4 }); mpTitel(svg, 390, 322, 'Drucksensor');
            return (dt, w) => {
                const z = w.h * w.rho / 1000, y = tank.setze(dt, w.h / 5), ya = Math.max(30, 327 - z / 5 * 265); mpSetz(a, { y1: ya, y2: ya }); mpSetz(ws, { x1: 330, x2: 420, y1: y, y2: y }); let u = [ya, y], m = mpKlemm((ya + y) / 2, 40, 270); if (Math.abs(ya - y) < 28) u = ya > y ? [m + 14, m - 14] : [m - 14, m + 14]; mpSetz(at, { y: u[0] + 7 }); mpSetz(wt, { y: u[1] + 7 }); P(190, 316 - w.h * w.rho / 90 - 8, 0, w.h * w.rho / 90);
                return [['Druck', mpDe(w.rho * GN * w.h / 100, 0) + ' mbar'], ['Anzeige', mpDe(z, 2) + ' m'], ['Fehler', (z >= w.h ? '+' : '−') + mpDe(Math.abs(z - w.h) * 100, 0) + ' cm'], ['Abgeglichen auf', '1000 kg/m³']];
            };
        }
    },
    hyd_kopf: {
        regler: [{ id: 'p', name: 'Überdruck im Behälter', max: 250, step: 5, wert: 120, einheit: 'mbar' }, { id: 'm', name: 'Messung', wahl: [['rel', 'ein Drucksensor unten'], ['dp', 'Differenzdruck oben und unten']] }],
        bau(svg) {
            const tank = mpTank(svg); mpNeu(svg, 'line', { x1: 50, x2: 330, y1: 62, y2: 62, stroke: MP.wand, 'stroke-width': 6 }); const gas = mpSchwarm(svg, 60, 60, 72, 260, 140, 3, MP.hell), leit = mpKurve(svg, MP.wand, 7); leit.setAttribute('d', 'M333 86H440V262'); const g1 = mpKurve(svg, MP.wand, 7); g1.setAttribute('d', 'M333 312H440V290'); const dose = mpNeu(svg, 'circle', { cx: 440, cy: 276, r: 26, fill: MP.hell }), mb = mpNeu(svg, 'path', { fill: 'none', stroke: '#10302f', 'stroke-width': 4 }), a = mpStrich(svg, MP.rot, '8 6'), at = mpTitel(svg, 352, 0, 'Anzeige', MP.rot); mpSetz(a, { x1: 40, x2: 345, 'stroke-width': 4 }); const v = mpTitel(svg, 480, 284, '', MP.hell);
            return (dt, w) => {
                const y = tank.setze(dt, 2 / 5), dp = w.m === 'dp', z = dp ? 2 : 2 + w.p / (GN * 10), ya = 327 - Math.min(z, 5) / 5 * 265; gas.lauf(dt, 70, [60, 72, 260, y - 84]); gas.teile.forEach((t, i) => mpZeig(t.e, i < 6 + w.p / 4.7));
                mpZeig(leit, dp); const s = (dp ? 196 : 196 + w.p) / 40; mpSetz(mb, { d: `M417 276Q440 ${276 - s * 2} 463 276` }); mpSetz(a, { y1: ya, y2: ya }); mpSetz(at, { y: ya + (ya < 110 ? 34 : -10) }); v.textContent = mpDe(dp ? 196 : 196 + w.p, 0) + ' mbar';
                return [['Unten', mpDe(196 + w.p, 0) + ' mbar'], ['Oben', dp ? mpDe(w.p, 0) + ' mbar' : 'nicht gemessen'], ['Anzeige', mpDe(z, 2) + ' m'], ['Wahrer Füllstand', '2,00 m']];
            };
        }
    },
    hyd_mittler: {
        regler: [{ id: 'h', name: 'Füllstand über unterem Anschluss', max: 4, step: .1, n: 1, wert: 2, einheit: 'm' }, { id: 'H', name: 'Abstand der Anschlüsse', min: 4, max: 6, step: .1, n: 1, wert: 5, einheit: 'm' }],
        bau(svg) {
            const med = mpNeu(svg, 'path', { fill: MP.wasser, opacity: .75 }); mpNeu(svg, 'rect', { x: 40, y: 30, width: 200, height: 304, fill: 'none', stroke: MP.wand, 'stroke-width': 6, rx: 14 }); const o = mpKasten(svg, 243, 0, 14, 40, MP.hell), kap = mpKurve(svg, MP.gelb, 7), kap2 = mpKurve(svg, MP.gelb, 7); mpKasten(svg, 243, 278, 14, 40, MP.hell); mpNeu(svg, 'circle', { cx: 390, cy: 270, r: 26, fill: MP.hell }); kap2.setAttribute('d', 'M258 298H390V296');
            mpTitel(svg, 430, 150, 'Öl in der', MP.gelb); mpTitel(svg, 430, 176, 'Kapillare', MP.gelb); mpTitel(svg, 430, 278, 'Messgerät'); const Pf = mpPfeil(svg, MP.gelb, 5), Pm = mpPfeil(svg, MP.blau, 5); let t = 0;
            return (dt, w) => {
                t += dt; const y0 = 298, m = 40, yo = y0 - w.H * m, y = y0 - w.h * m; med.setAttribute('d', mpLinie([...mpReihe(20, i => [44 + i * 10.1, y + 1.6 * Math.sin(i * .7 + t * 2)]), [236, 330], [44, 330]]) + 'Z'); mpSetz(o, { y: yo - 20 }); kap.setAttribute('d', `M258 ${yo}H390V244`); Pf(370, yo + 24, 0, (240 - yo) * .6); Pm(140, y + 8, 0, Math.max(0, (y0 - y) * .8));
                const a = 1000 * GN * w.h / 100, b = 960 * GN * w.H / 100, v = x => (x < 0 ? '−' : '') + mpDe(Math.abs(x), 0) + ' mbar';
                return [['Flüssigkeit unten', v(a)], ['Ölsäule oben', v(b)], ['Differenzdruck', v(a - b)], ['Bei leerem Behälter', v(-b)]];
            };
        }
    },

    /* ---------- Druck ---------- */
    druck: {
        regler: [{ id: 'p', name: 'Prozessdruck', max: 10, step: .1, n: 1, wert: 6, einheit: 'bar' }, { id: 'z', name: 'Messzelle', wahl: [['ker', 'Keramik, kapazitiv'], ['met', 'Metall, piezoresistiv']] }],
        bau(svg) {
            const med = mpNeu(svg, 'path', { fill: MP.wasser, opacity: .5 }), T = mpSchwarm(svg, 40, 50, 285, 280, 44, 4, MP.blau), P = mpReihe(7, () => mpPfeil(svg, MP.gelb, 4)), A = mpNeu(svg, 'g'), B = mpNeu(svg, 'g');
            mpKasten(svg, 24, 70, 18, 264, MP.wand); mpKasten(svg, 338, 70, 18, 264, MP.wand);
            // Keramikzelle: Träger mit Elektroden, Spalt, Membrane
            mpKasten(A, 42, 80, 296, 100, '#dfe9e2'); mpText(A, 190, 136, 'Keramikträger', { style: 'fill:#10302f' }); mpKasten(A, 130, 180, 120, 6, MP.gelb); [[52, 54], [274, 54]].forEach(([x, b]) => mpKasten(A, x, 180, b, 6, MP.gelb)); const feld = mpReihe(9, () => mpNeu(A, 'line', { stroke: MP.gelb, 'stroke-width': 2 })), ma = mpNeu(A, 'path', { fill: 'none', stroke: '#dfe9e2', 'stroke-width': 14 }), el = mpNeu(A, 'path', { fill: 'none', stroke: MP.gelb, 'stroke-width': 4 });
            // Metallzelle: Membrane, Ölkanal, Siliziumchip mit Widerständen
            const oel = mpNeu(B, 'path', { fill: '#b9923a', opacity: .55 }); mpNeu(B, 'path', { d: 'M42 80H338V215H215V120H165V215H42Z', fill: '#6f8f86' }); mpText(B, 104, 190, 'Ölkanal', { style: 'fill:#10302f' }); const chip = mpKurve(B, MP.hell, 9), wid = mpReihe(4, () => mpKurve(B, MP.rot, 5)), mm = mpKurve(B, MP.hell, 6); mpText(B, 268, 112, 'Chip', { style: 'fill:#10302f' });
            const D = mpDiagramm(svg, 410, 300, 200, 200, 'Signal', 'Druck'), bogen = (y, a, x0 = 42, x1 = 338) => `M${x0} ${y}C${x0 + (x1 - x0) * .3} ${y} ${x0 + (x1 - x0) * .3} ${y - a * 1.333} ${(x0 + x1) / 2} ${y - a * 1.333 * .985}S${x1 - (x1 - x0) * .3} ${y} ${x1} ${y}`;
            return (dt, w) => {
                const u = w.p / 10, ker = w.z === 'ker'; mpZeig(A, ker); mpZeig(B, !ker); T.lauf(dt, 60 + 60 * u); T.teile.forEach((t, i) => mpZeig(t.e, i < 6 + 34 * u)); P.forEach((e, i) => e(70 + i * 40, 280 + 22 * u, 0, -26 * u));
                med.setAttribute('d', bogen(ker ? 245 : 249, (ker ? 22 : 15) * u) + 'V334H42Z'); if (ker) { const a = 22 * u; ma.setAttribute('d', bogen(238, a)); el.setAttribute('d', bogen(229, a, 60, 320)); feld.forEach((e, i) => { const x = 136 + i * 13.5; mpSetz(e, { x1: x, x2: x, y1: 187, y2: 227 - a * mpGlocke(x, 190, 90), opacity: .35 + .6 * u }); }); }
                else { const a = 15 * u; mm.setAttribute('d', bogen(246, a)); oel.setAttribute('d', bogen(246, a) + 'V215H215V120H165V215H42Z'); const b = 9 * u; chip.setAttribute('d', `M160 118Q190 ${118 - 2 * b} 220 118`); wid.forEach((e, i) => { const x = 166 + i * 14, y = 110 - 2 * b * (.5 - Math.abs(x + 3 - 190) / 60); e.setAttribute('d', `M${x} ${y}h7`); }); }
                D(x => x, u);
                return [['Druck', mpDe(w.p, 1) + ' bar'], ['Stromausgang', mpDe(4 + 16 * u, 2) + ' mA'], ker ? ['Kapazität', '+' + mpDe((1 / (1 - .3 * u) - 1) * 100, 1) + ' %'] : ['Brückenspannung', mpDe(100 * u, 0) + ' mV'], ['Druckübertragung', ker ? 'direkt, ohne Öl' : 'über Füllöl']];
            };
        }
    },
    dru_kraft: {
        regler: [{ id: 'p', name: 'Druck', min: .5, max: 10, step: .5, n: 1, wert: 4, einheit: 'bar' }, { id: 'd', name: 'Durchmesser der Membrane', min: 10, max: 80, step: 1, wert: 50, einheit: 'mm' }],
        bau(svg) {
            mpKasten(svg, 40, 40, 330, 284, MP.wasser, { opacity: .4 }); const T = mpSchwarm(svg, 90, 48, 48, 306, 268, 4, MP.blau); mpKasten(svg, 366, 30, 12, 304, MP.wand); const M = mpKasten(svg, 366, 0, 12, 0, MP.hell), P = mpReihe(9, () => mpPfeil(svg, MP.gelb, 3.5)), F = mpPfeil(svg, MP.rot, 9), bl = mpReihe(9, () => mpPunkt(svg, 5, MP.gelb)); mpTitel(svg, 420, 90, 'Gesamtkraft', MP.rot); let t = 0;
            return (dt, w) => {
                t += dt; const H = w.d * 3.2, y = 182 - H / 2, n = Math.max(1, Math.floor(H / 27)); T.lauf(dt, 110); T.teile.forEach((e, i) => mpZeig(e.e, i < 9 + 8 * w.p)); mpSetz(M, { y, height: H });
                P.forEach((e, i) => { const l = 14 + 5 * w.p, yy = y + H * (i + .5) / n; e(360 - l, yy, i < n ? l : 0, 0); mpZeig(bl[i], i < n); mpSetz(bl[i], { cx: 360, cy: yy, opacity: Math.max(0, Math.sin(t * 9 + i * 2.3)) }); }); const N = w.p * 1e5 * Math.PI / 4 * (w.d / 1000) ** 2; F(388, 182, 18 + 44 * Math.log10(1 + N / 10), 0);
                return [['Fläche', mpDe(Math.PI / 4 * (w.d / 10) ** 2, 1) + ' cm²'], ['Kraft', mpDe(N, 0) + ' N'], ['so viel wie', mpDe(N / GN, 0) + ' kg'], ['1 bar', '10 N auf 1 cm²']];
            };
        }
    },
    dru_kapazitiv: {
        regler: [{ id: 'p', name: 'Druck', max: 100, wert: 60, einheit: '%' }, { id: 'e', name: 'Störung im Spalt (DK-Wert)', min: 1, max: 1.1, step: .01, n: 2, wert: 1, einheit: '' }],
        bau(svg) {
            mpKasten(svg, 30, 40, 340, 90, '#dfe9e2'); mpKasten(svg, 130, 130, 140, 8, MP.gelb); mpKasten(svg, 40, 130, 56, 8, MP.blau); mpKasten(svg, 304, 130, 56, 8, MP.blau); mpText(svg, 200, 100, 'Messelektrode', { style: 'fill:#10302f' }); const F = mpReihe(9, i => ({ x: 140 + i * 15, e: mpNeu(svg, 'line', { stroke: MP.gelb }) })), R = mpReihe(8, i => ({ x: (i < 4 ? 46 : 310) + (i % 4) * 14, e: mpNeu(svg, 'line', { stroke: MP.blau }) })), M = mpNeu(svg, 'path', { fill: 'none', stroke: '#dfe9e2', 'stroke-width': 20 }); mpText(svg, 200, 330, 'Druck'); const P = mpReihe(5, () => mpPfeil(svg, MP.gelb, 5));
            const saeule = [[430, 'Mess', MP.gelb], [510, 'Referenz', MP.blau]].map(([x, n, f]) => { mpText(svg, x + 14, 322, n, { style: 'fill:' + f }); return mpKasten(svg, x, 0, 44, 0, f); }); mpNeu(svg, 'line', { x1: 410, x2: 610, y1: 296, y2: 296, stroke: MP.wand, 'stroke-width': 2 }); let t = 0;
            return (dt, w) => {
                t += dt; const u = w.p / 100, a = 26 * u, y = x => 226 - a * Math.max(0, Math.cos((x - 200) / 160 * Math.PI / 2)) ** 2, Cm = 20 * w.e / (1 - .3 * u), Cr = 20 * w.e, z = .6 + .4 * Math.abs(Math.cos(t * 2)); M.setAttribute('d', mpLinie(mpReihe(35, i => [30 + 10 * i, y(30 + 10 * i) + 10])));
                F.forEach(l => mpSetz(l.e, { x1: l.x, x2: l.x, y1: 139, y2: y(l.x), 'stroke-width': 1.5 + 3 * u, opacity: z })); R.forEach(l => mpSetz(l.e, { x1: l.x, x2: l.x, y1: 139, y2: y(l.x), 'stroke-width': 1.5, opacity: z })); P.forEach((e, i) => e(80 + i * 60, 300, 0, -44 * u));
                [Cm, Cr].forEach((c, i) => mpSetz(saeule[i], { y: 295 - c * 7, height: c * 7 }));
                return [['Messkapazität', mpDe(Cm * 5, 0) + ' %'], ['Referenz', mpDe(Cr * 5, 0) + ' %'], ['(Mess − Ref) / Mess', mpDe((1 - Cr / Cm) * 100, 1) + ' %'], ['Angezeigter Druck', mpDe((1 - Cr / Cm) / .3 * 100, 0) + ' %']];
            };
        }
    },
    dru_bruecke: {
        regler: [{ id: 'p', name: 'Druck', max: 100, wert: 60, einheit: '%' }, { id: 'T', name: 'Temperatur', min: -20, max: 100, wert: 20, einheit: '°C' }],
        bau(svg) {
            const E = [[210, 40], [340, 180], [210, 320], [80, 180]], L = mpKurve(svg, MP.wand, 3); L.setAttribute('d', mpLinie([...E, E[0]])); const R = [[0, 1, 1], [1, 2, -1], [2, 3, 1], [3, 0, -1]].map(([a, b, s], i) => { const x = (E[a][0] + E[b][0]) / 2, y = (E[a][1] + E[b][1]) / 2, w = i % 2 ? -47 : 47; return { s, e: mpNeu(svg, 'rect', { x: x - 34, y: y - 15, width: 68, height: 30, rx: 4, transform: `rotate(${w} ${x} ${y})` }), t: mpText(svg, x + (x > 210 ? 52 : -46), y + (y < 180 ? -22 : 36), '') }; });
            const Q = mpReihe(16, () => mpPunkt(svg, 4, MP.gelb)); mpText(svg, 250, 32, '5 V', { 'text-anchor': 'start' }); mpText(svg, 250, 344, '0 V', { 'text-anchor': 'start' }); const V = mpNeu(svg, 'circle', { cx: 210, cy: 180, r: 36, fill: MP.dunkel, stroke: MP.gelb, 'stroke-width': 3 }); mpKurve(svg, MP.gelb, 2).setAttribute('d', 'M80 180H174M246 180H340'); const vt = mpText(svg, 210, 187, ''), D = mpDiagramm(svg, 450, 290, 160, 190, 'Spannung', 'Druck'); let t = 0;
            return (dt, w) => {
                t = (t + dt * .25) % 1; const u = w.p / 100, R0 = 1000 * (1 + .001 * (w.T - 20)), k = .02 * u; R.forEach(r => { const v = R0 * (1 + r.s * -k); r.t.textContent = mpDe(v, 0) + ' Ω'; mpSetz(r.e, { fill: r.s > 0 ? MP.blau : MP.rot, opacity: .45 + .55 * u }); });
                Q.forEach((q, i) => { const s = (t + (i >> 1) / 8) % 1, li = i % 2, m = E[li ? 3 : 1], [a, b, z] = s < .5 ? [E[0], m, s * 2] : [m, E[2], s * 2 - 1]; mpSetz(q, { cx: a[0] + (b[0] - a[0]) * z, cy: a[1] + (b[1] - a[1]) * z }); }); vt.textContent = mpDe(5000 * k, 0); D(x => x, u);
                return [['Brückenspannung', mpDe(5000 * k, 1) + ' mV'], ['Widerstände', '± ' + mpDe(k * 100, 2) + ' %'], ['Grundwiderstand', mpDe(R0, 0) + ' Ω'], ['Einfluss der Temperatur', 'hebt sich hier auf']];
            };
        }
    },
    dru_bezug: {
        regler: [{ id: 'p', name: 'Absoluter Druck im Prozess', max: 3000, step: 50, wert: 1500, einheit: 'mbar' }, { id: 'l', name: 'Luftdruck', min: 950, max: 1050, step: 5, wert: 1013, zeig: v => mpDe(v, 0) + ' mbar' }, { id: 'a', name: 'Bauart', wahl: [['rel', 'Relativdruck'], ['abs', 'Absolutdruck'], ['diff', 'Differenzdruck, zweite Seite 1200 mbar']] }],
        bau(svg) {
            mpNeu(svg, 'rect', { x: 60, y: 70, width: 520, height: 220, rx: 14, fill: MP.dunkel, stroke: MP.wand, 'stroke-width': 6 }); const A = mpSchwarm(svg, 90, 70, 80, 230, 200, 4, MP.gelb), B = mpSchwarm(svg, 60, 340, 80, 230, 200, 4, MP.blau), M = mpKurve(svg, MP.hell, 8), PA = mpPfeil(svg, MP.gelb, 8), PB = mpPfeil(svg, MP.blau, 8); mpText(svg, 180, 52, 'Prozess', { style: 'fill:' + MP.gelb }); const n = mpText(svg, 460, 52, '', { style: 'fill:' + MP.blau }), nt = [mpText(svg, 180, 326, ''), mpText(svg, 460, 326, '')];
            return (dt, w) => {
                const b = { rel: w.l, abs: 0, diff: 1200 }[w.a], d = w.p - b, a = mpKlemm(d / 3000 * 60, -30, 60); A.lauf(dt, 90); B.lauf(dt, 90); A.teile.forEach((t, i) => mpZeig(t.e, i < w.p / 33)); B.teile.forEach((t, i) => mpZeig(t.e, i < b / 33)); M.setAttribute('d', `M320 73Q${320 + 2 * a} 180 320 287`); PA(290 + a - w.p * .03, 180, w.p * .03, 0); PB(350 + a + b * .03, 180, -b * .03, 0);
                n.textContent = { rel: 'Umgebungsluft', abs: 'Vakuum', diff: 'zweite Seite' }[w.a]; nt[0].textContent = mpDe(w.p, 0) + ' mbar'; nt[1].textContent = mpDe(b, 0) + ' mbar';
                return [['Anzeige', (d < 0 ? '−' : '') + mpDe(Math.abs(d), 0) + ' mbar'], ['Bezug', { rel: 'Luftdruck', abs: 'Vakuum', diff: 'zweiter Anschluss' }[w.a]], ['Wetter ändert', w.a === 'rel' ? 'den Bezug' : 'nichts'], ['Typisch für', { rel: 'offene Behälter', abs: 'Vakuum, Dampf', diff: 'Durchfluss, Filter' }[w.a]]];
            };
        }
    },

    /* ---------- Temperatur ---------- */
    temperatur: {
        regler: [{ id: 'T', name: 'Temperatur', max: 400, wert: 150, einheit: '°C' }, { id: 's', name: 'Sensor', wahl: [['pt', 'Pt100'], ['k', 'Thermoelement Typ K']] }],
        bau(svg) {
            const rohr = mpKasten(svg, 0, 140, 370, 170, MP.wasser, { opacity: .8 }), T = mpTeilchen(svg, 34, 152, 298, 3.5, MP.hell, 370); [140, 310].forEach(y => mpNeu(svg, 'line', { x1: 0, x2: 370, y1: y, y2: y, stroke: MP.wand, 'stroke-width': 7 }));
            mpKasten(svg, 160, 60, 50, 90, MP.wand); mpNeu(svg, 'path', { d: 'M167 120V240Q185 262 203 240V120Z', fill: '#5f8a80' }); mpKasten(svg, 140, 22, 90, 42, MP.hell, { rx: 10 }); const a = mpKurve(svg, MP.hell, 3), sp = mpNeu(svg, 'g'), pt = mpKasten(sp, 177, 214, 16, 30, MP.gelb, { rx: 3 }), k = mpPunkt(sp, 9, MP.rot); mpSetz(k, { cx: 185, cy: 238 }); a.setAttribute('d', 'M180 64V216M190 64V216');
            const D = mpDiagramm(svg, 420, 300, 190, 200, 'Signal', 'Temperatur');
            return (dt, w) => {
                const p = w.s === 'pt', R = PT.r(w.T), U = TK.u(w.T), u = w.T / 400; rohr.style.fill = mpFarbe(u); mpZeig(pt, p); mpZeig(k, !p); mpLauf(T, dt * 60); T.forEach(e => mpSetz(e.e, { cx: e.x, cy: e.y }));
                D(x => p ? PT.r(x * 400) / 260 : TK.u(x * 400) / 17.5, u);
                return p ? [['Widerstand', mpDe(R, 2) + ' Ω'], ['Bei 0 °C', '100,00 Ω'], ['Je Grad etwa', mpDe(PT.r(w.T + .5) - PT.r(w.T - .5), 3) + ' Ω'], ['Toleranz Klasse A', w.T > 300 ? 'nur Drahtwicklung' : '± ' + mpDe(.15 + .002 * w.T, 2) + ' °C']] : [['Spannung', mpDe(U, 2) + ' mV'], ['Vergleichsstelle', '0 °C'], ['Je Grad etwa', mpDe((TK.u(w.T + .5) - TK.u(w.T - .5)) * 1000, 0) + ' µV'], ['Grundlage', 'Seebeck-Effekt']];
            };
        }
    },
    tmp_gitter: {
        regler: [{ id: 'T', name: 'Temperatur', min: -100, max: 600, step: 10, wert: 20, einheit: '°C' }],
        bau(svg) {
            mpNeu(svg, 'rect', { x: 20, y: 50, width: 600, height: 240, rx: 12, fill: MP.dunkel, stroke: MP.wand, 'stroke-width': 4 }); const I = mpGitter(70, 90, 9, 4, 62, 54).map(([x, y], i) => ({ x, y, p: i * 2.4, e: mpPunkt(svg, 14, MP.gelb) })), Q = mpReihe(26, i => ({ x: 600 * mpZufall(i), y: 65 + 210 * mpZufall(i + 40), v: 0, e: mpPunkt(svg, 5, MP.blau) })); mpTitel(svg, 20, 32, 'Platin-Atome', MP.gelb); mpTitel(svg, 220, 32, 'Elektronen', MP.blau); let t = 0;
            return (dt, w) => {
                t += dt; const K = w.T + 273.15, a = .52 * Math.sqrt(K), R = PT.r(w.T); I.forEach(i => { i.X = i.x + a * Math.sin(t * 13 + i.p); i.Y = i.y + a * Math.cos(t * 11 + i.p * 1.7); mpSetz(i.e, { cx: i.X, cy: i.Y }); });
                // Je stärker die Atome schwingen, desto öfter werden Elektronen abgelenkt und desto langsamer kommen sie voran
                Q.forEach(q => { q.x += dt * 95 * 100 / R; if (q.x > 600) q.x = 0; I.forEach(i => { const dx = 26 + q.x - i.X, dy = q.y - i.Y, r = Math.hypot(dx, dy); if (r < 20) { q.y += (dy >= 0 ? 1 : -1) * (20 - r) * .6; q.x -= dt * 60; } }); q.y = mpKlemm(q.y, 60, 280); mpSetz(q.e, { cx: 26 + q.x, cy: q.y }); });
                return [['Widerstand', mpDe(R, 2) + ' Ω'], ['Gegenüber 0 °C', (R >= 100 ? '+' : '−') + mpDe(Math.abs(R - 100), 1) + ' %'], ['Atome', w.T < 0 ? 'schwingen wenig' : w.T < 300 ? 'schwingen' : 'schwingen stark'], ['Elektronen', w.T > 300 ? 'stark gebremst' : w.T < 0 ? 'kommen leicht durch' : 'werden gebremst']];
            };
        }
    },
    tmp_leiter: {
        regler: [{ id: 'n', name: 'Anschluss', wahl: [['2', '2-Leiter'], ['3', '3-Leiter'], ['4', '4-Leiter']] }, { id: 'r', name: 'Widerstand je Ader', max: 5, step: .1, n: 1, wert: 1, einheit: 'Ω' }, { id: 'd', name: 'Eine Ader hat mehr', max: 1, step: .1, n: 1, wert: 0, einheit: 'Ω' }],
        bau(svg) {
            mpKasten(svg, 30, 110, 36, 140, MP.gelb, { rx: 5 }); mpText(svg, 48, 92, 'Pt100', { style: 'fill:' + MP.gelb }); mpKasten(svg, 500, 60, 110, 240, MP.dunkel, { rx: 10, stroke: MP.wand, 'stroke-width': 3 }); mpText(svg, 555, 185, 'Messgerät', { 'font-size': 18 }); const A = [100, 140, 220, 260].map(y => ({ y, l: mpKurve(svg, MP.wand, 4), k: mpNeu(svg, 'rect', { x: 250, y: y - 11, width: 74, height: 22, rx: 3, fill: '#a86a4e' }), q: mpReihe(7, () => mpPunkt(svg, 4.5, MP.gelb)) })); mpText(svg, 287, 330, 'Widerstand der Adern', { style: 'fill:#dd9777' }); let t = 0;
            return (dt, w) => {
                t = (t + dt * .22) % 1; const n = +w.n, an = { 2: [0, 1, 1, 0], 3: [0, 1, 1, 1], 4: [1, 1, 1, 1] }[n], strom = { 2: [0, 1, 1, 0], 3: [0, 1, 0, 1], 4: [1, 0, 0, 1] }[n];
                A.forEach((a, i) => { mpZeig(a.l, an[i]); mpZeig(a.k, an[i] && w.r + (i === 1 ? w.d : 0) > 0); mpSetz(a.k, { opacity: strom[i] ? 1 : .4 }); const o = i < 2 ? 130 : 230; a.l.setAttribute('d', `M66 ${o}H110L130 ${a.y}H500`); a.q.forEach((q, j) => { const s = (t + j / 7) % 1, x = i < 2 ? 500 - 370 * s : 130 + 370 * s; mpZeig(q, an[i] && strom[i]); mpSetz(q, { cx: x, cy: a.y }); }); });
                const R = PT.r(100), f = n === 2 ? 2 * w.r + w.d : n === 3 ? w.d : 0, T = PT.t(R + f);
                return [['Wahre Temperatur', '100,0 °C'], ['Anzeige', mpDe(T, 1) + ' °C'], ['Gemessen', mpDe(R + f, 2) + ' Ω'], ['Fehler', (f > .001 ? '+' : '') + mpDe(T - 100, 1) + ' °C']];
            };
        }
    },
    tmp_seebeck: {
        regler: [{ id: 'm', name: 'Temperatur an der Messstelle', max: 400, step: 5, wert: 200, einheit: '°C' }, { id: 'v', name: 'Temperatur der Klemmen', max: 60, wert: 25, einheit: '°C' }],
        bau(svg) {
            const id = 'mpg' + Math.random().toString(36).slice(2, 8), g = mpNeu(mpNeu(svg, 'defs'), 'linearGradient', { id }), s = [0, 1].map(i => mpNeu(g, 'stop', { offset: i })); [90, 200].forEach((y, i) => { const e = mpNeu(svg, 'path', { d: `M80 145L120 ${y}H470`, fill: 'none', stroke: `url(#${id})`, 'stroke-width': 18, 'stroke-linejoin': 'round' }); }); mpText(svg, 300, 70, 'Nickel-Chrom'); mpText(svg, 300, 236, 'Nickel'); const p = mpPunkt(svg, 18, MP.rot); mpSetz(p, { cx: 80, cy: 145 });
            const Q = mpReihe(34, i => ({ s: mpZufall(i), z: i % 2, o: (mpZufall(i + 70) - .5) * 10, e: mpPunkt(svg, 3.6, MP.hell) })); mpNeu(svg, 'circle', { cx: 520, cy: 145, r: 46, fill: MP.dunkel, stroke: MP.wand, 'stroke-width': 3 }); mpKurve(svg, MP.wand, 4).setAttribute('d', 'M470 90H520V99M470 200H520V191'); const vt = mpText(svg, 520, 152, ''); mpText(svg, 494, 82, '+'); mpText(svg, 494, 226, '−'); mpTitel(svg, 40, 316, 'Messstelle', MP.rot); mpText(svg, 480, 316, 'Klemmen', { style: 'fill:' + MP.blau }); let t = 0;
            return (dt, w) => {
                t += dt; s[0].setAttribute('stop-color', mpFarbe(w.m / 400)); s[1].setAttribute('stop-color', mpFarbe(w.v / 400)); p.style.fill = mpFarbe(w.m / 400); const U = TK.u(w.m) - TK.u(w.v), k = mpKlemm((w.m - w.v) / 400, -.2, 1);
                Q.forEach((q, i) => { const h = 1.6 * Math.max(0, k), e = q.s ** (q.z ? 1 / (1 + h) : 1 + h), // Nickel: Elektronen zum kalten Ende, Nickel-Chrom: umgekehrt
                     hz = 2 + 6 * (1 - e) * w.m / 400; mpSetz(q.e, { cx: 124 + 336 * e + hz * Math.sin(t * 9 + i * 3), cy: (q.z ? 200 : 90) + q.o + hz * .3 * Math.cos(t * 8 + i) }); });
                vt.textContent = (U < 0 ? '−' : '') + mpDe(Math.abs(U), 2); const f = TK.t(U);
                return [['Spannung', (U < 0 ? '−' : '') + mpDe(Math.abs(U), 2) + ' mV'], ['Entspricht für sich', mpDe(f, 0) + ' °C'], ['Dazu Klemmen', mpDe(TK.u(w.v), 2) + ' mV'], ['Mit Ausgleich', mpDe(TK.t(U + TK.u(w.v)), 0) + ' °C']];
            };
        }
    },
    tmp_traege: {
        regler: [{ id: 'z', name: 'Trägheit t63', min: 2, max: 60, wert: 20, einheit: 's' }, { id: 'e', name: 'Neue Temperatur', min: 40, max: 150, step: 5, wert: 80, einheit: '°C' }],
        bau(svg) {
            const bad = mpKasten(svg, 20, 90, 180, 240, MP.wasser, { rx: 10 }); mpNeu(svg, 'path', { d: 'M86 30V240Q110 268 134 240V30Z', fill: '#6f8f86' }); const kern = mpKasten(svg, 98, 150, 24, 92, MP.hell, { rx: 5 }), H = mpReihe(6, () => mpPfeil(svg, MP.gelb, 4)); mpAchse(svg, 270, 300, 340, 230); mpTitel(svg, 270, 48, 'Temperatur', MP.gelb); mpText(svg, 610, 328, '2 Minuten', { 'text-anchor': 'end', class: 'leise' }); const S = mpKurve(svg, MP.blau, 3), K = mpKurve(svg, MP.gelb), g = mpStrich(svg, MP.rot), gt = mpText(svg, 0, 294, '63 %', { style: 'fill:' + MP.rot, 'text-anchor': 'start' }); let t = 0;
            return (dt, w) => {
                t = (t + dt * 20) % 150; const T = s => s < 0 ? 20 : 20 + (w.e - 20) * (1 - Math.exp(-s / w.z)), Y = v => 298 - 215 * (v - 10) / 145, X = s => 270 + 340 * (s + 10) / 130, s = Math.min(t, 130) - 10, jetzt = T(s); bad.style.fill = mpFarbe(s < 0 ? .05 : (w.e - 20) / 130); kern.style.fill = mpFarbe((jetzt - 20) / 130);
                S.setAttribute('d', mpLinie(s < 0 ? [[270, Y(20)], [X(s), Y(20)]] : [[270, Y(20)], [X(0), Y(20)], [X(0), Y(w.e)], [X(s), Y(w.e)]])); K.setAttribute('d', mpLinie(mpReihe(81, i => { const z = -10 + (s + 10) * i / 80; return [X(z), Y(T(z))]; }))); mpSetz(g, { x1: X(w.z), x2: X(w.z), y1: Y(T(w.z)), y2: 300 }); mpSetz(gt, { x: X(w.z) + 8 });
                H.forEach((e, i) => { const d = s < 0 ? 0 : (w.e - jetzt) / 130 * 60, li = i % 2, y = 150 + (i >> 1) * 40; e(li ? 192 : 28, y, li ? -Math.min(46, d) : Math.min(46, d), 0); });
                return [['Fühler zeigt', mpDe(jetzt, 1) + ' °C'], ['Medium hat', mpDe(s < 0 ? 20 : w.e, 0) + ' °C'], ['63 % nach', mpDe(w.z, 0) + ' s'], ['90 % nach', mpDe(w.z * 2.303, 0) + ' s']];
            };
        }
    },
});

/* Halbwertschichten für breite Strahlenbündel in Wasser und Dosiskonstanten wie in isotope.js (mm, mSv·m²/(h·GBq), Halbwertszeit in Jahren).
   Impulsraten bei leerem Behälter: Auslegungswerte aus dem Datenblatt FMG50 */
const QUELLEN = { cs: { hvl: 102, gamma: .0925, T: 30.17, rate: 2500 }, co: { hvl: 132, gamma: .354, T: 5.271, rate: 5000 } };
const isoRegler = { id: 'iso', name: 'Strahler', wahl: [['cs', 'Cäsium-137'], ['co', 'Cobalt-60']] };
const mpRad = (svg, x, y, r = 17) => { mpNeu(svg, 'circle', { cx: x, cy: y, r, fill: MP.gelb }); mpReihe(3, i => { const a = (i * 120 - 90 - 30) * Math.PI / 180, b = a + Math.PI / 3, q = r * .82; mpNeu(svg, 'path', { d: `M${x} ${y}L${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}A${q} ${q} 0 0 1 ${(x + q * Math.cos(b)).toFixed(1)} ${(y + q * Math.sin(b)).toFixed(1)}Z`, fill: '#10302f' }); }); mpPunkt(svg, r * .2, MP.gelb).setAttribute('transform', `translate(${x} ${y})`); };
const jahrRegler = { id: 'j', name: 'Zeit seit dem Abgleich', max: 30, wert: 10, einheit: 'Jahre' };

// Konduktiv: Sonde mit Zellkonstante 1/cm angenommen, damit passen 10 µS/cm genau zur Stufe 100 kΩ aus dem Datenblatt FTW31
const kappaRegler = (min, max, wert) => logRegler('k', 'Leitfähigkeit', min, max, wert, mpKappa);
const stufeRegler = { id: 's', name: 'Empfindlichkeit', wahl: [['100000', '100 kΩ (Werkseinstellung)'], ['10000', '10 kΩ'], ['1000', '1 kΩ'], ['100', '100 Ω']] };

Object.assign(PRINZIPIEN, {
    /* ---------- Radiometrie ---------- */
    radiometrie: {
        regler: [{ id: 'h', name: 'Füllstand', max: 100, wert: 45, einheit: '%' }, isoRegler],
        bau(svg) {
            const fl = mpNeu(svg, 'path', { fill: MP.wasser, opacity: .8 }), strahl = mpReihe(13, () => mpNeu(svg, 'line', { stroke: MP.gelb, 'stroke-width': 1.5 })), Q = mpReihe(40, i => ({ s: mpZufall(i), k: i % 13, e: mpPunkt(svg, 4, MP.gelb) })); mpNeu(svg, 'path', { d: 'M180 50H410V330H180Z', fill: 'none', stroke: MP.wand, 'stroke-width': 9 }); mpKasten(svg, 60, 44, 64, 56, '#5b6f6a', { rx: 6 }); mpRad(svg, 92, 72); mpText(svg, 92, 128, 'Strahler');
            const det = mpKasten(svg, 470, 60, 26, 264, MP.hell, { rx: 8 }), blitz = mpReihe(8, () => mpPunkt(svg, 6, MP.blau)); mpText(svg, 500, 40, 'Detektor'); mpKasten(svg, 540, 60, 22, 264, MP.dunkel); const b = mpKasten(svg, 540, 60, 22, 0, MP.gelb); mpText(svg, 552, 350, 'Impulse', { style: 'fill:' + MP.gelb }); let t = 0;
            return (dt, w) => {
                t += dt; const q = QUELLEN[w.iso], y = 326 - w.h / 100 * 270; fl.setAttribute('d', mpLinie([...mpReihe(23, i => [184 + i * 10.1, y + 1.5 * Math.sin(i * .7 + t * 2)]), [406, 326], [184, 326]]) + 'Z');
                // Strahl von (92, 72) zum Detektor in Höhe Y: Anteil des Wegs durch das Medium. Behälter innen 1 m breit, Wasser
                const anteil = Y => { const yy = x => 72 + (Y - 72) * (x - 92) / 378, a = yy(184), e = yy(406); return e <= y ? 0 : a >= y ? 1 : (e - y) / (e - a); }, durch = Y => .5 ** (anteil(Y) * 1000 / q.hvl);
                strahl.forEach((e, i) => { const Y = 64 + i * 21.3; e.d = durch(Y); mpSetz(e, { x1: 124, y1: 72 + (Y - 72) * 32 / 378, x2: 470, y2: Y, opacity: .08 + .3 * e.d }); });
                Q.forEach((p, i) => { p.s += dt * .7; if (p.s > 1) { p.s -= 1; p.k = Math.floor(mpZufall(i + t) * 13); } const Y = 64 + p.k * 21.3, x = 124 + 346 * p.s, yy = 72 + (Y - 72) * (x - 92) / 378, tief = yy > y && x > 184 ? 1 : 0; p.o = p.s < .06 ? 1 : tief ? (p.o ?? 1) * Math.exp(-dt * 7) : p.o ?? 1; mpSetz(p.e, { cx: x, cy: yy, opacity: p.o }); });
                blitz.forEach((e, i) => { const z = t * 2.3 + i * .37, Y = 68 + 248 * mpZufall(Math.floor(z) + i * 13), f = z % 1; mpSetz(e, { cx: 483, cy: Y, opacity: f < .35 ? (1 - f / .35) * durch(Y) : 0 }); });
                const I = mpReihe(60, i => durch(60 + i * 4.47)).reduce((a, c) => a + c, 0) / 60; mpSetz(b, { y: 324 - 264 * I, height: 264 * I });
                return [['Impulsrate', mpDe(q.rate * I, 0) + ' pro s'], ['Bei leerem Behälter', mpDe(q.rate, 0) + ' pro s'], ['Durch 1 m Wasser', mpDe(100 * .5 ** (1000 / q.hvl), 1) + ' %'], ['Füllstand', mpDe(w.h, 0) + ' %']];
            };
        }
    },
    rdm_abstand: {
        regler: [{ id: 'r', name: 'Abstand', min: .5, max: 4, step: .1, n: 1, wert: 2, einheit: 'm' }, isoRegler],
        bau(svg) {
            [1, 2, 3, 4].forEach(m => { mpNeu(svg, 'circle', { cx: 60, cy: 182, r: m * 135, fill: 'none', stroke: MP.wand, 'stroke-width': 1.5, opacity: .35 }); mpText(svg, 60 + m * 135 - (m > 3 ? 14 : 0), 346, m + ' m', { class: 'leise' }); }); const Q = mpReihe(70, i => ({ a: (i * .618 % 1 * 150 - 75) * Math.PI / 180, s: mpZufall(i), e: mpPunkt(svg, 4, MP.gelb) })), D = mpKasten(svg, 0, 142, 14, 80, MP.hell, { rx: 4 }); mpRad(svg, 60, 182, 24);
            return (dt, w) => {
                const x = 60 + w.r * 135, q = QUELLEN[w.iso], H = 1000 * q.gamma / w.r ** 2; mpSetz(D, { x }); Q.forEach(p => { p.s = (p.s + dt * .28) % 1; const r = 24 + p.s * 640, X = 60 + r * Math.cos(p.a), Y = 182 + r * Math.sin(p.a), trifft = Math.abs((x - 60) * Math.tan(p.a)) < 40; mpSetz(p.e, { cx: X, cy: Y, fill: trifft ? MP.rot : MP.gelb, opacity: trifft && X > x ? 0 : 1 }); });
                return [['Dosisleistung', mpDe(H, 0) + ' µSv/h'], ['In 1 m Abstand', mpDe(1000 * q.gamma, 0) + ' µSv/h'], ['Gegenüber 1 m', mpDe(1 / w.r ** 2, 2) + '-fach'], ['Aktivität', '1 GBq, ohne Abschirmung']];
            };
        }
    },
    rdm_schwaech: {
        regler: [{ id: 'd', name: 'Schichtdicke Wasser', max: 100, step: .2, n: 1, wert: 20.4, einheit: 'cm' }, isoRegler],
        bau(svg) {
            const M = mpKasten(svg, 110, 50, 0, 200, MP.wasser, { opacity: .8 }), hs = mpReihe(10, () => mpStrich(svg, MP.hell, '4 4')), Q = mpReihe(44, i => ({ u: mpZufall(i), y: 60 + 180 * mpZufall(i + 60), s: mpZufall(i + 9), e: mpPunkt(svg, 4.5, MP.gelb) })); mpRad(svg, 50, 150, 24); mpKasten(svg, 590, 50, 18, 200, MP.hell, { rx: 6 }); const bal = mpKasten(svg, 110, 300, 0, 22, MP.gelb, { rx: 4 }); mpKasten(svg, 110, 300, 480, 22, 'none', { rx: 4, stroke: MP.wand }); mpTitel(svg, 110, 288, 'kommt durch', MP.gelb); let t = 0;
            return (dt, w) => {
                t += dt; const h = QUELLEN[w.iso].hvl / 10, I = .5 ** (w.d / h), br = w.d * 4.4; mpSetz(M, { width: br }); hs.forEach((e, i) => { const x = 110 + (i + 1) * h * 4.4; mpZeig(e, x <= 110 + br + .1); mpSetz(e, { x1: x, x2: x, y1: 50, y2: 250 }); });
                Q.forEach((p, i) => { p.s += dt * .4; if (p.s > 1) { p.s -= 1; p.u = mpZufall(i + t); p.y = 60 + 180 * mpZufall(i + 3 * t); } const stopp = -Math.log2(Math.max(1e-9, p.u)) * h * 4.4, x = 74 + p.s * 512, drin = x - 110, weg = drin > stopp && stopp < br; mpSetz(p.e, { cx: x, cy: 150 + (p.y - 150) * Math.min(1, (x - 50) / 120), opacity: weg ? 0 : 1 }); }); mpSetz(bal, { width: 480 * I });
                return [['Kommt durch', mpDe(I * 100, I < .1 ? 1 : 0) + ' %'], ['Halbwertschicht', mpDe(h, 1) + ' cm'], ['Anzahl Schichten', mpDe(w.d / h, 1)], ['Stahl statt Wasser', { cs: '16 mm', co: '21 mm' }[w.iso] + ' je Halbierung']];
            };
        }
    },
    rdm_zaehl: {
        regler: [{ id: 'n', name: 'Impulsrate', min: 100, max: 5000, step: 100, wert: 500, einheit: 'pro s' }, { id: 't', name: 'Zeit für den Mittelwert', min: 1, max: 60, wert: 4, einheit: 's' }],
        bau(svg) {
            mpKasten(svg, 30, 50, 60, 200, MP.hell, { rx: 10, opacity: .35 }); mpText(svg, 60, 280, 'Lichtblitze'); const B = mpReihe(22, () => mpPunkt(svg, 6, MP.blau)); mpAchse(svg, 170, 300, 440, 240); mpTitel(svg, 170, 44, 'Messwert schwankt', MP.gelb); mpText(svg, 610, 328, 'Zeit', { 'text-anchor': 'end', class: 'leise' }); const Z = mpKasten(svg, 170, 0, 440, 0, MP.gelb, { opacity: .16 }), m = mpStrich(svg), K = mpKurve(svg, MP.gelb, 3), V = []; let t = 0; mpSetz(m, { x1: 170, x2: 610, y1: 180, y2: 180 });
            const rausch = i => (mpZufall(i) + mpZufall(i + .3) + mpZufall(i + .6) - 1.5) * 2; // ungefähr normalverteilt, Streuung 1
            return (dt, w) => {
                t += dt; const N = w.n * w.t, s = 1 / Math.sqrt(N), p = 3500; mpSetz(Z, { y: Math.max(62, 180 - s * p), height: Math.min(2 * s * p, 236) }); const o = t * 6;
                K.setAttribute('d', mpLinie(mpReihe(89, i => { const a = Math.floor(i + o), f = i + o - a, g = 1 - f; return [170 + i * 5, mpKlemm(180 - p * s * (rausch(a) * g + rausch(a + 1) * f), 62, 298)]; })));
                B.forEach((e, i) => { const z = t * (1.2 + w.n / 1500) + i * .618, f = z % 1; mpSetz(e, { cx: 38 + 44 * mpZufall(Math.floor(z) + i * 7), cy: 58 + 184 * mpZufall(Math.floor(z) + i * 31), opacity: i < 2 + w.n / 250 ? Math.max(0, 1 - f * 3) : 0 }); });
                return [['Gezählte Impulse', mpDe(N, 0)], ['Schwankung', '± ' + mpDe(s * 100, 2) + ' %'], ['Halbe Schwankung', '4-fache Zeit'], ['Anzeige folgt nach', 'etwa ' + mpDe(w.t, 0) + ' s']];
            };
        }
    },
    rdm_alter: {
        regler: [jahrRegler, isoRegler],
        bau(svg) {
            const D = mpDiagramm(svg, 70, 290, 330, 220, 'Aktivität', '30 Jahre'), hal = mpStrich(svg, MP.rot), tank = mpNeu(svg, 'g'); mpText(svg, 535, 50, 'Behälter leer'); const f = mpKasten(tank, 470, 0, 130, 0, MP.rot, { opacity: .45 }); mpKasten(tank, 470, 70, 130, 220, 'none', { stroke: MP.wand, 'stroke-width': 6 }); mpText(svg, 535, 322, 'Anzeige ohne', { style: 'fill:' + MP.rot }); mpText(svg, 535, 346, 'Ausgleich', { style: 'fill:' + MP.rot }); const Q = mpReihe(16, i => ({ a: i * .3927, s: mpZufall(i), e: mpPunkt(svg, 3.5, MP.gelb) })); mpRad(svg, 330, 110, 16);
            return (dt, w) => {
                const T = QUELLEN[w.iso].T, a = j => .5 ** (j / T), A = a(w.j), Y = D(u => a(u * 30), w.j / 30), y = Y(.5); mpSetz(hal, { x1: 70, x2: 70 + 330 * Math.min(1, T / 30), y1: y, y2: y }); mpSetz(f, { y: 290 - 220 * (1 - A), height: 220 * (1 - A) }); Q.forEach((q, i) => { q.s = (q.s + dt * .8) % 1; const r = 18 + 34 * q.s; mpSetz(q.e, { cx: 330 + r * Math.cos(q.a), cy: 110 + r * Math.sin(q.a), opacity: i / 16 < A ? 1 - q.s : 0 }); });
                return [['Noch vorhanden', mpDe(A * 100, 1) + ' %'], ['Halbwertszeit', mpDe(T, 1) + ' Jahre'], ['Anzeige ohne Ausgleich', mpDe((1 - A) * 100, 0) + ' % voll'], ['Mit Ausgleich', '0 % voll']];
            };
        }
    },

    /* ---------- Konduktiv ---------- */
    konduktiv: {
        regler: [{ id: 'h', name: 'Füllstand', max: 100, wert: 60, einheit: '%' }, kappaRegler(0, 5, 3)],
        bau(svg) {
            const tank = mpTank(svg); [['Masse', 110, 306], ['MIN', 190, 250], ['MAX', 270, 130]].forEach(([n, x, e]) => { mpNeu(svg, 'line', { x1: x, x2: x, y1: 36, y2: e, stroke: MP.hell, 'stroke-width': 9, 'stroke-linecap': 'round' }); mpNeu(svg, 'line', { x1: x, x2: x, y1: 60, y2: e - 26, stroke: '#5b7f76', 'stroke-width': 13 }); mpText(svg, x, 24, n); }); const Q = [[190, 250], [270, 130]].map(([x, e]) => mpReihe(14, i => ({ s: (i + .5) / 14, v: (i % 5 - 2) * 9, x, e, k: mpPunkt(svg, 4.5, MP.gelb) }))), L = [mpLampe(svg, 412, 120, 'MIN bedeckt'), mpLampe(svg, 412, 170, 'MAX bedeckt')]; mpTitel(svg, 400, 240, 'Strom fließt', MP.gelb); mpTitel(svg, 400, 268, 'durch das Medium', MP.gelb); let t = 0;
            return (dt, w) => {
                t += dt; const y = tank.setze(dt, w.h / 100), R = 1e6 / 10 ** w.k, da = [250, 130].map(e => y < e - 3), an = da.map(d => d && R <= 1e5 * 1.0001);
                Q.forEach((r, j) => r.forEach(q => { const a = da[j] ? mpKlemm((5.6 - Math.log10(R)) / 3.4, 0, 1) : 0, s = mpKlemm(q.s + .16 * Math.sin(t * 5)), yy = Math.max(y + 8, q.e - 6 + (300 - q.e) * (1 - s) * .9 + q.v * Math.sin(s * 3.14)); mpSetz(q.k, { cx: 114 + (q.x - 118) * s, cy: yy, opacity: a }); })); L.forEach((l, i) => l(an[i]));
                return [['Widerstand', da[0] ? mpOhm(R) : 'offen'], ['Schaltet unter', '100 kΩ'], ['Sonde MIN', an[0] ? 'bedeckt' : 'frei'], ['Sonde MAX', an[1] ? 'bedeckt' : da[1] ? 'bedeckt, nicht erkannt' : 'frei']];
            };
        }
    },
    kon_kreis: {
        regler: [kappaRegler(0, 5, 3), stufeRegler],
        bau(svg) {
            const M = mpKasten(svg, 40, 0, 230, 0, MP.wasser, { opacity: .8 }); mpKurve(svg, MP.wand, 4).setAttribute('d', 'M110 60V40H480V150M200 60V80H420V150M480 230V260H420V230'); [110, 200].forEach(x => mpNeu(svg, 'line', { x1: x, x2: x, y1: 60, y2: 280, stroke: MP.hell, 'stroke-width': 11, 'stroke-linecap': 'round' })); mpNeu(svg, 'rect', { x: 395, y: 150, width: 110, height: 80, rx: 8, fill: MP.dunkel, stroke: MP.wand, 'stroke-width': 3 }); mpText(svg, 450, 197, 'Gerät'); const L = mpLampe(svg, 405, 312, 'geschaltet'), I = mpReihe(18, i => ({ x: 118 + 74 * mpZufall(i), y: 215 + 80 * mpZufall(i + 5), z: i % 2 ? 1 : -1, e: mpPunkt(svg, 6, i % 2 ? MP.rot : MP.blau) })); let t = 0;
            return (dt, w) => {
                t += dt; const y = 215 + 95 * Math.cos(t * .8), nass = y < 276, R = 1e6 / 10 ** w.k, an = nass && R <= +w.s * 1.0001, st = mpKlemm(w.k / 5, .04); mpSetz(M, { y, height: 330 - y }); I.forEach((q, i) => { const o = q.y > y + 6 && i < 3 + 15 * st ? 1 : 0; mpSetz(q.e, { cx: q.x + q.z * 11 * Math.sin(t * 7), cy: Math.min(q.y, 320), opacity: o }); }); L(an);
                return [['Widerstand', nass ? mpOhm(R) : 'offen'], ['Schaltet unter', mpOhm(+w.s)], ['Sonde', nass ? 'berührt das Medium' : 'in der Luft'], ['Ergebnis', R <= +w.s * 1.0001 ? 'Medium wird erkannt' : 'nicht erkannt']];
            };
        }
    },
    kon_wechsel: {
        regler: [{ id: 'a', name: 'Spannung an den Stäben', wahl: [['dc', 'Gleichspannung'], ['ac', 'Wechselspannung']] }],
        bau(svg) {
            mpKasten(svg, 40, 90, 560, 220, MP.wasser, { opacity: .7 }); [190, 450].forEach(x => mpKasten(svg, x - 9, 40, 18, 230, MP.hell, { rx: 7 })); const Z = [mpText(svg, 190, 28, ''), mpText(svg, 450, 28, '')], I = mpReihe(30, i => ({ x: 210 + 220 * mpZufall(i), y: 115 + 150 * mpZufall(i + 40), z: i % 2 ? 1 : -1, e: mpPunkt(svg, 7, i % 2 ? MP.rot : MP.blau) })), B = mpReihe(20, i => ({ x: (i % 2 ? 1 : 0), s: mpZufall(i + 7), o: (mpZufall(i + 3) - .5) * 40, e: mpNeu(svg, 'circle', { r: 5, fill: 'none', stroke: MP.hell, 'stroke-width': 2 }) })); mpTitel(svg, 70, 344, 'rot: positive Ionen', MP.rot); mpTitel(svg, 340, 344, 'blau: negative Ionen', MP.blau); let t = 0;
            return (dt, w) => {
                t += dt; const dc = w.a === 'dc', u = dc ? 1 : Math.sin(t * 5); Z[0].textContent = u >= 0 ? '+' : '−'; Z[1].textContent = u >= 0 ? '−' : '+';
                I.forEach(i => { i.x += i.z * u * dt * (dc ? 38 : 90); if (dc && i.x > 432) i.x = 210; if (dc && i.x < 208) i.x = 430; i.x = mpKlemm(i.x, 208, 432); mpSetz(i.e, { cx: i.x, cy: i.y }); }); B.forEach(b => { b.s = (b.s + dt * .35) % 1; mpSetz(b.e, { cx: (b.x ? 450 : 190) + b.o * (.5 + .5 * b.s), cy: 262 - 165 * b.s, opacity: dc ? .9 : 0 }); });
                return [['Ionen wandern', dc ? 'immer in eine Richtung' : 'hin und her'], ['An den Stäben', dc ? 'Gasblasen, Abtrag' : 'fast keine Reaktion'], ['Medium', dc ? 'wird zersetzt' : 'bleibt unverändert'], ['Im Gerät', dc ? 'nicht verwendet' : 'verwendet']];
            };
        }
    },
    kon_zweipunkt: {
        regler: [{ id: 'd', name: 'Abstand MIN bis MAX', min: 5, max: 100, step: 5, wert: 50, einheit: 'cm' }, { id: 'z', name: 'Zulauf', min: 2, max: 18, wert: 10, einheit: 'm³/h' }],
        bau(svg) {
            const M = mpKasten(svg, 43, 0, 134, 0, MP.wasser, { opacity: .8 }); mpNeu(svg, 'path', { d: 'M40 60V320H180V60', fill: 'none', stroke: MP.wand, 'stroke-width': 6 }); const st = [80, 145].map(x => mpNeu(svg, 'line', { x1: x, x2: x, y1: 40, stroke: MP.hell, 'stroke-width': 7, 'stroke-linecap': 'round' })); mpText(svg, 80, 28, 'MIN'); mpText(svg, 145, 28, 'MAX'); mpAchse(svg, 230, 320, 380, 250); mpTitel(svg, 230, 46, 'Füllstand', MP.gelb); mpText(svg, 610, 346, '1 Stunde', { 'text-anchor': 'end', class: 'leise' }); const K = mpKurve(svg, MP.gelb), g = [0, 1].map(() => mpStrich(svg)), P = mpLampe(svg, 420, 38, 'Pumpe läuft'); let t = 0;
            return (dt, w) => {
                // Behälter mit 2 m² Grundfläche, Pumpe 20 m³/h
                const V = 2 * w.d / 100, auf = V / w.z, ab = V / (20 - w.z), T = auf + ab, lage = h => { const x = ((h % T) + T) % T; return x < auf ? x / auf : 1 - (x - auf) / ab; }; t += dt / 12; const yU = 270, yO = yU - 20 - w.d * 1.6, Y = v => yU + (yO - yU) * v, v = lage(t), y = Y(v);
                mpSetz(M, { y, height: 318 - y }); mpSetz(st[0], { y2: yU }); mpSetz(st[1], { y2: yO }); g.forEach((e, i) => mpSetz(e, { x1: 230, x2: 610, y1: i ? yO : yU, y2: i ? yO : yU })); K.setAttribute('d', mpLinie(mpReihe(381, i => [230 + i, Y(lage(t - 1 + i / 380))]))); P(((t % T) + T) % T >= auf);
                return [['Pumpe startet', mpDe(1 / T, 1) + '-mal je Stunde'], ['Füllen dauert', mpDe(auf * 60, 1) + ' min'], ['Leeren dauert', mpDe(ab * 60, 1) + ' min'], ['Nutzvolumen', mpDe(V, 1) + ' m³']];
            };
        }
    },
    kon_ansatz: {
        regler: [{ id: 'a', name: 'Dicke des Ansatzes', max: 5, step: .1, n: 1, wert: 2, einheit: 'mm' }, stufeRegler],
        bau(svg) {
            mpKasten(svg, 60, 40, 280, 50, '#5b7f76', { rx: 6 }); mpText(svg, 200, 72, 'Isolierung', { style: 'fill:#10302f' }); const A = mpNeu(svg, 'path', { fill: '#9c7a4a' }); [120, 280].forEach(x => { mpKasten(svg, x - 9, 88, 18, 200, MP.hell, { rx: 6 }); }); const Q = mpReihe(16, i => ({ s: i / 16, e: mpPunkt(svg, 4.5, MP.gelb) })), L = mpLampe(svg, 412, 120, 'meldet bedeckt'); mpKasten(svg, 60, 316, 280, 16, MP.wasser); mpTitel(svg, 400, 220, 'Medium steht'); mpTitel(svg, 400, 248, 'weit darunter'); let t = 0;
            return (dt, w) => {
                t += dt; const h = w.a * 9, R = w.a ? 5e4 / w.a : Infinity, an = R <= +w.s * 1.0001; A.setAttribute('d', w.a ? `M100 88H300V${88 + h}Q200 ${88 + h * .7} 100 ${88 + h}Z` : 'M0 0'); Q.forEach(q => { const s = mpKlemm(q.s + .1 * Math.sin(t * 5)); mpSetz(q.e, { cx: 128 + 144 * s, cy: 88 + h * .45, opacity: w.a ? mpKlemm(w.a / 2.5, .2) : 0 }); }); L(an);
                return [['Widerstand', w.a ? mpOhm(R) : 'offen'], ['Schaltet unter', mpOhm(+w.s)], ['Meldung', an ? 'bedeckt, falsch' : 'frei, richtig'], ['Abhilfe', an ? 'reinigen oder umstellen' : 'keine nötig']];
            };
        }
    },

    /* ---------- Elektromechanisches Lot ---------- */
    lot: {
        regler: [{ id: 'h', name: 'Füllstand', max: 18, step: .5, n: 1, wert: 9, einheit: 'm' }],
        bau(svg) {
            const G = mpNeu(svg, 'path', { fill: '#b08d57' }); mpNeu(svg, 'path', { d: 'M70 70V270L180 336H220L330 270V70Z', fill: 'none', stroke: MP.wand, 'stroke-width': 6, 'stroke-linejoin': 'round' }); mpKasten(svg, 160, 20, 80, 46, MP.hell, { rx: 8 }); const rad = mpNeu(svg, 'g'); mpNeu(rad, 'circle', { r: 16, fill: '#10302f' }); mpNeu(rad, 'path', { d: 'M-16 0H16M0 -16V16', stroke: MP.gelb, 'stroke-width': 4 }); const band = mpNeu(svg, 'line', { x1: 200, x2: 200, y1: 60, stroke: MP.hell, 'stroke-width': 4 }), g = mpNeu(svg, 'path', { fill: MP.gelb }); mpTitel(svg, 390, 70, 'Band ausgefahren', MP.gelb); const z = mpText(svg, 390, 120, '', { 'text-anchor': 'start', 'font-weight': 700 }), ph = mpTitel(svg, 390, 200, '', MP.hell); let s = .3, r = 1, halt = 0;
            return (dt, w) => {
                // Silo 20 m hoch, 13 Einheiten = 1 m. Oberfläche als flacher Kegel, das Lot trifft in der Mitte
                const L = 20 - w.h, y = m => 70 + m * 10.6, yo = y(L); G.setAttribute('d', `M73 ${Math.min(268, yo + 14)}L200 ${yo}L327 ${Math.min(268, yo + 14)}V268L219 333H181L73 268Z`);
                if (halt > 0) { halt -= dt; if (halt <= 0) r = -r; } else { s += r * dt * 3.2; if (s >= L) { s = L; halt = .9; } else if (s <= .3) { s = .3; if (r < 0) halt = 1.2; else r = 1; } } s = Math.min(s, L); const Y = y(s);
                mpSetz(band, { y2: Y - 26 }); g.setAttribute('d', `M193 ${Y - 28}h14l5 20l-12 8l-12 -8z`); mpSetz(rad, { transform: `translate(200 44) rotate(${(s * 180).toFixed(1)})` }); z.textContent = mpDe(s, 1) + ' m'; ph.textContent = halt > 0 ? (s > .5 ? 'trifft auf' : 'wartet oben') : r > 0 ? 'fährt ab' : 'fährt auf';
                return [['Bandlänge', mpDe(L, 2) + ' m'], ['Zählimpulse', mpDe(Math.floor(L / .05 + 1e-6), 0)], ['Füllstand', mpDe(w.h, 2) + ' m'], ['Behälterhöhe', '20,00 m']];
            };
        }
    },
    lot_zug: {
        regler: [{ id: 'm', name: 'Fühlgewicht', min: 1, max: 4, step: .1, n: 1, wert: 1.5, einheit: 'kg' }],
        bau(svg) {
            mpKasten(svg, 20, 300, 260, 40, '#b08d57'); const M = mpNeu(svg, 'g'); mpKasten(M, -60, -20, 60, 40, MP.wand, { rx: 6 }); mpText(M, -30, 7, 'Motor', { style: 'fill:#10302f' }); mpNeu(M, 'line', { x1: 0, x2: 50, y1: 0, y2: 0, stroke: MP.hell, 'stroke-width': 8 }); mpPunkt(M, 14, MP.gelb).setAttribute('cx', 50); mpNeu(svg, 'path', { d: 'M118 98l14 -26l14 26z', fill: MP.wand }); const b = mpNeu(svg, 'line', { stroke: MP.hell, 'stroke-width': 4 }), g = mpNeu(svg, 'path', { fill: MP.gelb }), P = mpPfeil(svg, MP.rot, 6); mpAchse(svg, 350, 300, 260, 220); mpTitel(svg, 350, 60, 'Zugkraft am Band', MP.rot); mpText(svg, 610, 328, 'Zeit', { 'text-anchor': 'end', class: 'leise' }); const K = mpKurve(svg, MP.rot); let t = 0;
            return (dt, w) => {
                t = (t + dt) % 6; const F = s => s < 3 ? 1 : s < 3.25 ? 1 - (s - 3) * 4 : s < 4.6 ? 0 : s < 4.85 ? (s - 4.6) * 4 : 1, f = F(t), y = t < 3 ? 160 + t * 47 : t < 4.6 ? 300 : 300 - (t - 4.6) * 90, kipp = -16 * (1 - f), a = kipp * Math.PI / 180, X = 132 + 64 * Math.cos(a), Yr = 72 + 50 * Math.sin(a);
                mpSetz(M, { transform: `translate(132 72) rotate(${kipp.toFixed(1)})` }); mpSetz(b, { x1: X, y1: Yr, x2: X, y2: y - 34 }); g.setAttribute('d', `M${X - 9} ${y - 36}h18l6 26l-15 10l-15 -10z`); P(X + 34, y - 26, 0, f * (18 + w.m * 11)); K.setAttribute('d', mpLinie(mpReihe(121, i => { const s = t * i / 120; return [350 + 260 * s / 6, 297 - F(s) * w.m * 48]; })));
                return [['Gewichtskraft', mpDe(w.m * GN, 1) + ' N'], ['Am Band jetzt', mpDe(w.m * GN * f, 1) + ' N'], ['Motor', f > .5 ? 'in Arbeitslage' : 'kippt zurück'], ['Erkannt wird', 'das Fehlen der Kraft']];
            };
        }
    },
    lot_zaehl: {
        regler: [{ id: 'L', name: 'Wahrer Abstand', min: .5, max: 20, step: .01, n: 2, wert: 7.32, einheit: 'm' }],
        bau(svg) {
            const R = mpNeu(svg, 'g'); mpNeu(R, 'circle', { r: 92, fill: MP.dunkel, stroke: MP.hell, 'stroke-width': 8 }); mpReihe(4, i => mpPunkt(R, 11, MP.gelb)).forEach((e, i) => mpSetz(e, { cx: 66 * Math.cos(i * 1.5708), cy: 66 * Math.sin(i * 1.5708) })); mpKasten(svg, 126, 62, 28, 28, MP.rot, { rx: 4 }); mpText(svg, 140, 48, 'Impulsgeber', { style: 'fill:' + MP.rot }); mpNeu(svg, 'line', { x1: 236, x2: 236, y1: 170, y2: 340, stroke: MP.hell, 'stroke-width': 5 }); const T = mpReihe(8, () => mpNeu(svg, 'line', { stroke: MP.gelb, 'stroke-width': 4 })); mpTitel(svg, 254, 330, '5 cm je Impuls', MP.gelb); mpAchse(svg, 330, 230, 280, 130); mpTitel(svg, 330, 76, 'Zählimpulse', MP.rot); const K = mpKurve(svg, MP.rot, 3); let s = 0;
            return (dt, w) => {
                s += dt * 1.6; mpSetz(R, { transform: `translate(140 170) rotate(${(s * 90).toFixed(1)})` }); T.forEach((e, i) => { const y = 170 + ((i + s % 1) * 37) % 170; mpSetz(e, { x1: 226, x2: 246, y1: y, y2: y, opacity: i < 5 ? 1 : 0 }); });
                K.setAttribute('d', mpLinie(mpReihe(281, i => { const z = s - (280 - i) / 46 + .25; return [330 + i, ((z % 1) + 1) % 1 < .25 ? 120 : 226]; }))); const n = Math.floor(w.L / .05 + 1e-6);
                return [['Zählimpulse', mpDe(n, 0)], ['Gemessen', mpDe(n * .05, 2) + ' m'], ['Abweichung', mpDe((w.L - n * .05) * 100, 0) + ' cm'], ['Genauigkeit', '± 5 cm']];
            };
        }
    },
    lot_kegel: {
        regler: [{ id: 'a', name: 'Schüttwinkel', min: 15, max: 45, wert: 30, einheit: '°' }, { id: 'r', name: 'Lot neben der Mitte', max: 2, step: .1, n: 1, wert: 0, einheit: 'm' }],
        bau(svg) {
            const G = mpNeu(svg, 'path', { fill: '#b08d57' }), m = mpStrich(svg, MP.blau, '8 6'), K = mpReihe(26, i => ({ s: mpZufall(i), z: i % 2 ? 1 : -1, e: mpPunkt(svg, 3.5, '#e0c08a') })); mpNeu(svg, 'path', { d: 'M60 40V330H420V40', fill: 'none', stroke: MP.wand, 'stroke-width': 6 }); const b = mpNeu(svg, 'line', { y1: 40, stroke: MP.hell, 'stroke-width': 4 }), g = mpNeu(svg, 'path', { fill: MP.gelb }); mpTitel(svg, 440, 0, 'im Mittel', MP.blau).setAttribute('y', 226); mpTitel(svg, 440, 252, 'gleich voll', MP.blau); let t = 0;
            return (dt, w) => {
                // Silo 4 m Durchmesser, 90 Einheiten = 1 m. Kegel: mittlere Höhe liegt dort, wo r = 2/3 R
                t += dt; const k = Math.tan(w.a * Math.PI / 180), Y = r => 220 - 90 * k * (4 / 3 - r); G.setAttribute('d', `M63 ${Y(2)}L240 ${Y(0)}L417 ${Y(2)}V327H63Z`); mpSetz(m, { x1: 60, x2: 432, y1: 220, y2: 220 }); K.forEach(q => { q.s = (q.s + dt * .5) % 1; const f = q.s, oben = Y(0); f < .4 ? mpSetz(q.e, { cx: 240 + q.z * 3, cy: 40 + (oben - 40) * f / .4 }) : mpSetz(q.e, { cx: 240 + q.z * 172 * (f - .4) / .6, cy: Y(2 * .97 * (f - .4) / .6) - 4 }); });
                const x = 240 + w.r * 84, y = Y(w.r) - 2; mpSetz(b, { x1: x, x2: x, y2: y - 26 }); g.setAttribute('d', `M${x - 7} ${y - 28}h14l5 18l-12 10l-12 -10z`); const f = k * (4 / 3 - w.r) * 100;
                return [['Lot trifft', (f >= 0 ? mpDe(f, 0) + ' cm darüber' : mpDe(-f, 0) + ' cm darunter')], ['Höhe des Kegels', mpDe(k * 200, 0) + ' cm'], ['Günstige Stelle', '1,33 m neben der Mitte'], ['Silo', '4 m Durchmesser']];
            };
        }
    },
    lot_zyklus: {
        regler: [{ id: 'i', name: 'Messung alle', min: 5, max: 120, step: 5, wert: 30, einheit: 'min' }, { id: 'v', name: 'Füllen mit', min: .5, max: 5, step: .5, n: 1, wert: 2, einheit: 'm/h' }],
        bau(svg) {
            mpAchse(svg, 50, 300, 560, 240); mpTitel(svg, 50, 34, 'wirklicher Füllstand', MP.blau); mpTitel(svg, 300, 34, 'letzte Messung', MP.gelb); mpText(svg, 610, 328, '8 Stunden', { 'text-anchor': 'end', class: 'leise' }); const W = mpKurve(svg, MP.blau, 3), K = mpKurve(svg, MP.gelb), P = mpReihe(97, () => mpPunkt(svg, 4, MP.gelb)); let t = 0;
            return (dt, w) => {
                t += dt * .35; const T = 5, h = s => { const x = ((s % T) + T) % T, m = Math.min(1, w.v * .35); return x < 2.5 ? m * x / 2.5 : m * (1 - (x - 2.5) / 2.5); }, n = w.i / 60, Y = v => 297 - 230 * v, X = s => 50 + 560 * s / 8; W.setAttribute('d', mpLinie(mpReihe(161, i => [X(i / 20), Y(h(t + i / 20))]))); const erst = Math.ceil(t / n) * n, pts = []; let a = h(erst - n); let d = [[50, Y(a)]];
                for (let s = erst; s <= t + 8; s += n) { d.push([X(s - t), Y(a)]); a = h(s); d.push([X(s - t), Y(a)]); pts.push([X(s - t), Y(a)]); } d.push([610, Y(a)]); K.setAttribute('d', mpLinie(d)); P.forEach((e, i) => { mpZeig(e, i < pts.length); if (i < pts.length) mpSetz(e, { cx: pts[i][0], cy: pts[i][1] }); });
                return [['Änderung dazwischen', 'bis ' + mpDe(w.v * n, 2) + ' m'], ['Messungen am Tag', mpDe(1440 / w.i, 0)], ['Zwischen den Messungen', 'bleibt der alte Wert'], ['Geeignet für', w.v * n <= 1 ? 'diese Füllung' : 'langsamere Füllung']];
            };
        }
    },
});
