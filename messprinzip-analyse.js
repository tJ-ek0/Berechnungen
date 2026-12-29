/* Messprinzipien der Flüssigkeitsanalyse: pH, Leitfähigkeit, Sauerstoff, Trübung.
   Nach messprinzip.js, messprinzip-schritte.js und messprinzip-weitere.js laden. */
const PH = { s: T => .19842 * (T + 273.15), u: (pH, T) => -.19842 * (T + 273.15) * (pH - 7) }; // Nernst, mV
const mpVz = (v, n) => (v < -.5 * 10 ** -n ? '−' : v > .5 * 10 ** -n ? '+' : '') + mpDe(Math.abs(v), n);
const phRegler = (min, max, wert) => ({ id: 'p', name: 'pH-Wert', min, max, step: .1, n: 1, wert, einheit: '' });
const tRegler = (min, max, wert) => ({ id: 'T', name: 'Temperatur', min, max, wert, einheit: '°C' });
const mpHoch = n => String(n).replace(/[-\d]/g, c => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]);

// Optischer Sauerstoff nach Stern-Volmer: 60 µs ohne Sauerstoff, 20 µs an Luft (Betriebsanleitung COS61D)
const O2 = { tau: s => 60 / (1 + 2 * s / 100), wasser: T => 1013.25 * Math.exp(11.8571 - 3840.7 / (T + 273.15) - 216961 / (T + 273.15) ** 2),
    // Benson & Krause, wie im Rechner Sauerstoff; p in mbar
    satt: (T, S = 0, p = 1013.25) => { const K = T + 273.15, c = Math.exp(-139.34411 + 1.575701e5 / K - 6.642308e7 / K ** 2 + 1.2438e10 / K ** 3 - 8.621949e11 / K ** 4 - S * (1.7674e-2 - 10.754 / K + 2140.7 / K ** 2)), P = p / 1013.25, w = O2.wasser(T) / 1013.25, t = .000975 - 1.426e-5 * T + 6.436e-8 * T * T; return c * (P - w) * (1 - t * P) / ((1 - w) * (1 - t)); } };
const o2Regler = { id: 's', name: 'Sauerstoff, 100 % = an Luft', max: 200, step: 5, wert: 100, einheit: '%' };
const mpO2 = g => { const e = mpNeu(g, 'g'); mpSetz(mpPunkt(e, 6, MP.rot), { cx: -5 }); mpSetz(mpPunkt(e, 6, MP.rot), { cx: 5 }); return (x, y, o = 1) => mpSetz(e, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, opacity: o }); };
const mpFnu = v => v < 10 ? mpDe(v, 1) + ' FNU' : mpDe(v, 0) + ' FNU';

const mpGrenz = x => { const P = [[2.7, 9], [7, 5.8], [10, 4.85], [20, 3.85], [120, 1.7], [280, .8]]; let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]]; return a[1] * (x / a[0]) ** (Math.log(b[1] / a[1]) / Math.log(b[0] / a[0])); };

Object.assign(PRINZIPIEN, {
    /* ---------- pH ---------- */
    ph: {
        regler: [phRegler(0, 14, 4), tRegler(0, 80, 25)],
        bau(svg) {
            mpKasten(svg, 30, 150, 330, 180, MP.wasser, { opacity: .55 }); mpNeu(svg, 'path', { d: 'M27 110V332H363V110', fill: 'none', stroke: MP.wand, 'stroke-width': 6 }); const H = mpSchwarm(svg, 46, 40, 160, 310, 160, 5, MP.rot);
            mpNeu(svg, 'path', { d: 'M94 60V230A36 36 0 1 0 146 230V60Z', fill: '#24524e', stroke: MP.hell, 'stroke-width': 5 }); mpKurve(svg, MP.gelb, 4).setAttribute('d', 'M120 34V255'); mpNeu(svg, 'path', { d: 'M244 60V280H296V60Z', fill: '#24524e', stroke: MP.wand, 'stroke-width': 5 }); mpKurve(svg, MP.gelb, 4).setAttribute('d', 'M270 34V255'); mpKasten(svg, 262, 276, 16, 9, MP.hell); mpKurve(svg, MP.gelb, 3).setAttribute('d', 'M120 34H165M225 34H270'); mpNeu(svg, 'rect', { x: 150, y: 12, width: 90, height: 44, rx: 8, fill: MP.dunkel, stroke: MP.gelb, 'stroke-width': 2 }); const vt = mpText(svg, 195, 41, ''); mpText(svg, 60, 136, 'Glas'); mpText(svg, 329, 136, 'Bezug');
            mpAchse(svg, 420, 300, 190, 230); mpTitel(svg, 420, 48, 'Spannung', MP.gelb); mpText(svg, 610, 328, 'pH 0 bis 14', { 'text-anchor': 'end', class: 'leise' }); const n = mpStrich(svg), K = mpKurve(svg, MP.gelb), P = mpPunkt(svg, 8, MP.hell); mpSetz(n, { x1: 420, x2: 610, y1: 185, y2: 185 });
            return (dt, w) => {
                const u = PH.u(w.p, w.T), Y = v => 185 - v * .22; H.lauf(dt, 40 + w.T * .6); H.teile.forEach((t, i) => mpZeig(t.e, i < 46 * (1 - w.p / 14.5))); vt.textContent = mpVz(u, 0); K.setAttribute('d', `M420 ${Y(PH.u(0, w.T))}L610 ${Y(PH.u(14, w.T))}`); mpSetz(P, { cx: 420 + 190 * w.p / 14, cy: Y(u) });
                return [['Spannung', mpVz(u, 1) + ' mV'], ['Steilheit', mpDe(PH.s(w.T), 2) + ' mV je pH'], ['Charakter', w.p < 6.5 ? 'sauer' : w.p > 7.5 ? 'alkalisch' : 'etwa neutral'], ['Nullpunkt', 'pH 7']];
            };
        }
    },
    ph_zahl: {
        regler: [phRegler(0, 14, 5)],
        bau(svg) {
            const F = [[30, MP.rot, 'H⁺'], [330, MP.blau, 'OH⁻']].map(([x, f, n]) => { mpNeu(svg, 'rect', { x, y: 40, width: 280, height: 190, rx: 10, fill: MP.dunkel, stroke: MP.wand, 'stroke-width': 3 }); mpText(svg, x + 140, 28, n, { style: 'fill:' + f }); return mpSchwarm(svg, 100, x + 10, 50, 260, 170, 5, f); }); mpNeu(svg, 'line', { x1: 40, x2: 600, y1: 290, y2: 290, stroke: MP.wand, 'stroke-width': 4 }); mpReihe(8, i => mpText(svg, 40 + i * 80, 330, String(i * 2), { class: 'leise' })); const z = mpNeu(svg, 'path', { fill: MP.gelb });
            return (dt, w) => {
                F.forEach((s, i) => { s.lauf(dt, 50, [i ? 340 : 40, 50, 260, 170]); const n = 1 + 99 * ((i ? w.p : 14 - w.p) / 14) ** 2; s.teile.forEach((t, j) => mpZeig(t.e, j < n)); }); const x = 40 + 40 * w.p; mpSetz(z, { d: `M${x} 286l-12 -24h24z` });
                const e = -Math.ceil(w.p - 1e-9), m = 10 ** (-w.p - e), z7 = 10 ** Math.abs(7 - w.p);
                return [['H⁺ je Liter', (Math.abs(m - 1) < .001 ? '' : mpDe(m, 1) + ' · ') + '10' + mpHoch(e) + ' mol'], ['Gegenüber pH 7', w.p === 7 ? 'gleich viele H⁺' : mpDe(z7, z7 < 10 ? 1 : 0) + '-mal ' + (w.p < 7 ? 'mehr' : 'weniger')], ['Eine Stufe', 'Faktor 10'], ['Zwei Stufen', 'Faktor 100']];
            };
        }
    },
    ph_membran: {
        regler: [phRegler(1, 12, 3)],
        bau(svg) {
            mpKasten(svg, 20, 40, 220, 250, MP.wasser, { opacity: .5 }); mpKasten(svg, 400, 40, 220, 250, MP.wasser, { opacity: .3 }); mpKasten(svg, 240, 40, 26, 250, MP.hell, { opacity: .45 }); mpKasten(svg, 266, 40, 108, 250, MP.hell, { opacity: .8 }); mpKasten(svg, 374, 40, 26, 250, MP.hell, { opacity: .45 }); mpText(svg, 320, 172, 'Glas', { style: 'fill:#10302f' }); mpText(svg, 130, 28, 'Medium'); mpText(svg, 510, 28, 'innen, pH 7'); mpText(svg, 320, 28, 'Membrane');
            const A = mpSchwarm(svg, 34, 30, 50, 196, 230, 6, MP.rot), B = mpSchwarm(svg, 14, 410, 50, 196, 230, 6, MP.rot), an = [mpReihe(16, i => mpIon(svg, true, MP.rot)), mpReihe(16, i => mpIon(svg, true, MP.rot))], Y = i => 55 + i * 14.7; const v = mpText(svg, 320, 338, '', { style: 'fill:' + MP.gelb }); let t = 0;
            return (dt, w) => {
                t += dt; A.lauf(dt, 60); B.lauf(dt, 60); A.teile.forEach((q, i) => mpZeig(q.e, i < 34 - 2.7 * w.p)); const n = [8 + (7 - w.p) * 1.2, 8]; an.forEach((r, j) => r.forEach((e, i) => { const k = (i * 7) % 16, o = mpKlemm(n[j] - k); e((j ? 387 : 253) + 1.5 * Math.sin(t * 5 + i), Y(i), o); })); const u = PH.u(w.p, 25); v.textContent = mpVz(u, 0) + ' mV zwischen außen und innen';
                return [['Angelagert außen', w.p < 7 ? 'mehr als innen' : w.p > 7 ? 'weniger als innen' : 'gleich viel'], ['Spannung', mpVz(u, 1) + ' mV'], ['Durch das Glas', 'gehen keine H⁺'], ['Bei pH 7 außen', '0 mV']];
            };
        }
    },
    ph_bezug: {
        regler: [{ id: 'z', name: 'Zustand der Bezugselektrode', wahl: [['ok', 'in Ordnung'], ['zu', 'Diaphragma verschmutzt'], ['gift', 'Bezug vergiftet']] }, phRegler(2, 12, 7)],
        bau(svg) {
            mpKasten(svg, 20, 220, 340, 116, MP.wasser, { opacity: .6 }); mpNeu(svg, 'path', { d: 'M100 30V262H270V30', fill: '#24524e', stroke: MP.wand, 'stroke-width': 6 }); const Ag = mpKasten(svg, 177, 20, 16, 180, MP.hell, { rx: 4 }), D = mpKasten(svg, 160, 254, 50, 16, MP.hell); mpText(svg, 226, 100, 'KCl'); const Q = mpReihe(20, i => ({ s: mpZufall(i), o: (mpZufall(i + 9) - .5), e: mpPunkt(svg, 5, i % 2 ? MP.gelb : MP.blau) })), dreck = mpReihe(9, i => { const e = mpPunkt(svg, 7 + 4 * mpZufall(i), '#9c7a4a'); mpSetz(e, { cx: 158 + i * 7, cy: 273 + 5 * mpZufall(i + 3) }); return e; });
            mpAchse(svg, 410, 300, 200, 230); mpTitel(svg, 410, 48, 'Anzeige', MP.gelb); mpText(svg, 610, 328, 'Zeit', { 'text-anchor': 'end', class: 'leise' }); const S = mpStrich(svg, MP.blau), K = mpKurve(svg, MP.gelb); mpTitel(svg, 510, 48, 'wahr', MP.blau); let t = 0;
            return (dt, w) => {
                t += dt; const zu = w.z === 'zu', gift = w.z === 'gift', Y = p => 296 - p * 16; Q.forEach(q => { q.s = (q.s + dt * (zu ? .03 : .16)) % 1; mpSetz(q.e, { cx: 185 + q.o * (q.s < .5 ? 130 * (1 - q.s * 1.5) : 30 + 110 * (q.s - .5)), cy: 180 + 145 * q.s, opacity: zu && q.s > .5 ? 0 : 1 }); }); dreck.forEach(e => mpZeig(e, zu)); mpSetz(Ag, { fill: gift ? '#6b5a50' : MP.hell });
                const a = s => w.p + (gift ? 30 / 59.16 : zu ? .5 * Math.sin(s * .9) + .3 * Math.sin(s * 2.3) : 0); K.setAttribute('d', mpLinie(mpReihe(101, i => [410 + 2 * i, Y(a(t - (100 - i) * .06))]))); mpSetz(S, { x1: 410, x2: 610, y1: Y(w.p), y2: Y(w.p) });
                return [['Anzeige', gift ? 'pH ' + mpDe(a(0), 1) : zu ? 'wandert' : 'pH ' + mpDe(w.p, 1)], ['Wahrer Wert', 'pH ' + mpDe(w.p, 1)], ['Ursache', gift ? 'Bezug um 30 mV verschoben' : zu ? 'Stromweg fast zu' : 'keine'], ['Abhilfe', gift ? 'Elektrode tauschen' : zu ? 'reinigen' : 'keine nötig']];
            };
        }
    },
    ph_steil: {
        regler: [tRegler(0, 100, 80), phRegler(1, 13, 10)],
        bau(svg) {
            mpAchse(svg, 60, 320, 540, 290); const X = p => 60 + 540 * p / 14, Y = u => 175 - u * .26, n = mpStrich(svg), L = mpKurve(svg, MP.blau, 3), K = mpKurve(svg, MP.gelb), P = mpPunkt(svg, 9, MP.hell), g = mpStrich(svg, MP.rot), h = mpStrich(svg, MP.rot); mpSetz(n, { x1: 60, x2: 600, y1: 175, y2: 175 }); L.setAttribute('d', `M${X(0)} ${Y(PH.u(0, 25))}L${X(14)} ${Y(PH.u(14, 25))}`); mpTitel(svg, 330, 60, 'Kennlinie bei 25 °C', MP.blau); const kt = mpTitel(svg, 330, 88, '', MP.gelb); mpText(svg, 596, 348, 'pH 0 bis 14', { 'text-anchor': 'end', class: 'leise' }); mpTitel(svg, 72, 48, 'Spannung'); let t = 0;
            return (dt, w) => {
                t += dt; const u = PH.u(w.p, w.T), f = 7 - u / PH.s(25), y = Y(u); kt.textContent = 'Kennlinie bei ' + mpDe(w.T, 0) + ' °C'; K.setAttribute('d', `M${X(0)} ${Y(PH.u(0, w.T))}L${X(14)} ${Y(PH.u(14, w.T))}`); mpSetz(P, { cx: X(w.p), cy: y, r: 8 + 1.5 * Math.sin(t * 4) }); mpSetz(g, { x1: X(w.p), x2: X(mpKlemm(f, 0, 14)), y1: y, y2: y }); mpSetz(h, { x1: X(mpKlemm(f, 0, 14)), x2: X(mpKlemm(f, 0, 14)), y1: y, y2: 320 });
                return [['Spannung', mpVz(u, 0) + ' mV'], ['Steilheit', mpDe(PH.s(w.T), 1) + ' mV je pH'], ['Mit Temperaturausgleich', 'pH ' + mpDe(w.p, 1)], ['Ohne Ausgleich', 'pH ' + mpDe(f, 1)]];
            };
        }
    },

    /* ---------- Leitfähigkeit ---------- */
    leitf: {
        regler: [logRegler('k', 'Leitfähigkeit', 0, 6, 3, mpKappa), { id: 'a', name: 'Sensor', wahl: [['kon', 'konduktiv, zwei Elektroden'], ['ind', 'induktiv, zwei Spulen']] }],
        bau(svg) {
            mpKasten(svg, 30, 90, 330, 240, MP.wasser, { opacity: .55 }); mpNeu(svg, 'path', { d: 'M27 60V332H363V60', fill: 'none', stroke: MP.wand, 'stroke-width': 6 }); const A = mpNeu(svg, 'g'), B = mpNeu(svg, 'g');
            [120, 252].forEach(x => { mpKasten(A, x, 140, 18, 130, MP.hell, { rx: 4 }); mpKasten(A, x + 6, 40, 6, 104, MP.wand); }); const I = mpReihe(28, i => ({ x: 152 + 86 * mpZufall(i), y: 152 + 106 * mpZufall(i + 30), z: i % 2 ? 1 : -1, e: mpPunkt(A, 6, i % 2 ? MP.rot : MP.blau) }));
            mpKasten(B, 184, 30, 22, 120, MP.wand); const bahn = mpReihe(5, () => mpNeu(B, 'ellipse', { cx: 195, cy: 205, fill: 'none', stroke: MP.gelb, 'stroke-width': 3, 'stroke-dasharray': '12 14' })); mpNeu(B, 'rect', { x: 128, y: 150, width: 134, height: 34, rx: 10, fill: MP.rot }); mpNeu(B, 'rect', { x: 128, y: 226, width: 134, height: 34, rx: 10, fill: MP.blau }); mpNeu(B, 'path', { d: 'M178 150h34v110h-34z', fill: '#2a5f70' }); mpText(B, 104, 48, 'rot sendet', { style: 'fill:' + MP.rot }); mpText(B, 292, 48, 'blau empfängt', { style: 'fill:' + MP.blau }); const strom = mpNeu(B, 'path', { d: 'M195 140V272', stroke: MP.gelb, 'stroke-width': 5, 'stroke-dasharray': '12 14' });
            mpAchse(svg, 420, 300, 190, 220); mpTitel(svg, 420, 58, 'Signal', MP.gelb); mpText(svg, 610, 328, 'Leitfähigkeit', { 'text-anchor': 'end', class: 'leise' }); const Z = mpKasten(svg, 0, 82, 0, 216, MP.hell, { opacity: .12 }), K = mpKurve(svg, MP.gelb), P = mpPunkt(svg, 8, MP.hell); K.setAttribute('d', 'M420 292L610 92'); mpText(svg, 515, 356, 'hell: Messbereich', { class: 'leise' }); let t = 0;
            return (dt, w) => {
                t += dt; const kon = w.a === 'kon', x = 10 ** w.k, [a, b] = kon ? [10, 2e4] : [2, 2e6], l = v => mpKlemm(Math.log10(v) / 6); mpZeig(A, kon); mpZeig(B, !kon); I.forEach((q, i) => mpSetz(q.e, { cx: q.x + q.z * 9 * Math.sin(t * 8), cy: q.y, opacity: i < 2 + 26 * w.k / 6 ? 1 : 0 }));
                const st = .12 + .88 * w.k / 6; bahn.forEach((e, i) => { mpSetz(e, { rx: 66 + i * 14, ry: 74 + i * 11, 'stroke-dashoffset': (26 * Math.sin(t * 4)).toFixed(1), opacity: i < 5 * st ? st : 0 }); }); mpSetz(strom, { 'stroke-dashoffset': (26 * Math.sin(t * 4)).toFixed(1), opacity: st }); mpSetz(Z, { x: 420 + 190 * l(a), width: 190 * (l(b) - l(a)) }); mpSetz(P, { cx: 420 + 190 * w.k / 6, cy: 292 - 200 * w.k / 6 });
                return [['Leitfähigkeit', mpKappa(x)], ['Widerstand bei k = 1', mpOhm(1e6 / x)], ['Messbereich', kon ? '10 µS/cm bis 20 mS/cm' : '2 µS/cm bis 2000 mS/cm'], ['Sensor passt', x < a * .999 ? 'nein, zu wenig' : x > b * 1.001 ? 'nein, zu viel' : 'ja']];
            };
        }
    },
    lf_ionen: {
        regler: [logRegler('k', 'Leitfähigkeit bei 25 °C', 1, 5, 3, mpKappa), tRegler(0, 60, 40)],
        bau(svg) {
            mpKasten(svg, 60, 50, 520, 230, MP.wasser, { opacity: .5 }); const E = [40, 580].map(x => mpKasten(svg, x, 40, 20, 250, MP.hell, { rx: 4 })), Z = [mpText(svg, 50, 28, ''), mpText(svg, 590, 28, '')], I = mpReihe(44, i => ({ x: 90 + 460 * mpZufall(i), y: 72 + 186 * mpZufall(i + 50), z: i % 2 ? 1 : -1, e: mpIon(svg, i % 2, MP.rot) })), P = mpPfeil(svg, MP.gelb, 5); mpText(svg, 320, 340, 'elektrisches Feld', { style: 'fill:' + MP.gelb }); let t = 0;
            return (dt, w) => {
                t += dt; const f = 1 + .021 * (w.T - 25), u = Math.sin(t * 2.6), k25 = 10 ** w.k; Z[0].textContent = u >= 0 ? '+' : '−'; Z[1].textContent = u >= 0 ? '−' : '+'; I.forEach((q, i) => q.e(q.x - q.z * 26 * f * Math.cos(t * 2.6), q.y, i < 3 + 41 * (w.k - 1) / 4 ? 1 : 0)); P(320 - 90 * u, 308, 180 * u, 0, Math.abs(u) > .15 ? 1 : 0);
                return [['Tatsächlich', mpKappa(k25 * f)], ['Auf 25 °C bezogen', mpKappa(k25)], ['Temperatur bewirkt', mpVz((f - 1) * 100, 0) + ' %'], ['Gerechnet mit', '2,1 % je Grad']];
            };
        }
    },
    lf_zelle: {
        regler: [{ id: 'l', name: 'Abstand der Elektroden', min: .1, max: 3, step: .1, n: 1, wert: 1, einheit: 'cm' }, { id: 'A', name: 'Fläche der Elektroden', min: .5, max: 10, step: .5, n: 1, wert: 1, einheit: 'cm²' }],
        bau(svg) {
            const M = mpNeu(svg, 'path', { fill: MP.wasser, opacity: .8 }), P = [0, 1].map(() => mpNeu(svg, 'path', { fill: MP.hell, stroke: MP.dunkel })), Q = mpReihe(30, i => ({ s: mpZufall(i), u: mpZufall(i + 8), e: mpPunkt(svg, 4.5, MP.gelb) })); mpTitel(svg, 440, 70, 'Zellkonstante', MP.gelb); const k = mpText(svg, 440, 116, '', { 'text-anchor': 'start', 'font-weight': 700 }); mpTitel(svg, 440, 180, 'Abstand', MP.hell); mpNeu(svg, 'line', { x1: 436, x2: 530, y1: 192, y2: 192, stroke: MP.hell, 'stroke-width': 2 }); mpTitel(svg, 440, 218, 'Fläche', MP.hell); let t = 0;
            return (dt, w) => {
                t += dt; const s = 72 * Math.sqrt(w.A), l = w.l * 90, x0 = 200 - l / 2, y0 = 185 - s / 2, q = x => `M${x} ${y0 + s * .12}L${x + s * .24} ${y0 - s * .12}V${y0 + s * .88}L${x} ${y0 + s * 1.12}Z`; P[0].setAttribute('d', q(x0 - s * .12)); P[1].setAttribute('d', q(x0 + l - s * .12)); M.setAttribute('d', `M${x0} ${y0}h${l}v${s}h${-l}Z`); Q.forEach((p, i) => mpSetz(p.e, { cx: x0 + l * mpKlemm(p.s + .15 * Math.sin(t * 5 + i % 2 * 3.14)), cy: y0 + s * (.1 + .8 * p.u), opacity: i < 5 + 2.5 * w.A ? 1 : 0 }));
                const z = w.l / w.A; k.textContent = mpDe(z, 2) + ' je cm'; return [['Zellkonstante k', mpDe(z, 2) + ' cm⁻¹'], ['Widerstand', mpOhm(1000 * z)], ['Lösung', '1000 µS/cm'], ['Leitwert', mpDe(1000 / z, 0) + ' µS']];
            };
        }
    },
    lf_polar: {
        regler: [logRegler('k', 'Leitfähigkeit', 1, 5.6, 4.3, mpKappa), { id: 'a', name: 'Bauart', wahl: [['2', '2 Elektroden'], ['4', '4 Elektroden']] }],
        bau(svg) {
            mpKasten(svg, 30, 80, 330, 240, MP.wasser, { opacity: .5 }); [60, 312].forEach(x => mpKasten(svg, x, 60, 18, 240, MP.hell, { rx: 4 })); const V = mpNeu(svg, 'g'); [140, 232].forEach(x => { mpKasten(V, x, 60, 10, 170, MP.gelb, { rx: 4 }); }); mpText(V, 191, 46, 'misst Spannung', { style: 'fill:' + MP.gelb }); const I = mpReihe(26, i => ({ x: 96 + 198 * mpZufall(i), y: 95 + 205 * mpZufall(i + 20), z: i % 2 ? 1 : -1, e: mpPunkt(svg, 6, i % 2 ? MP.rot : MP.blau) })), W = mpReihe(24, i => ({ r: i % 2, y: 76 + (i >> 1) * 19, e: mpPunkt(svg, 6, i % 2 ? MP.rot : MP.blau) }));
            mpAchse(svg, 420, 300, 190, 220); mpTitel(svg, 420, 40, 'Anzeige', MP.gelb); mpTitel(svg, 420, 64, 'Sollwert', MP.blau); mpText(svg, 610, 328, 'Leitfähigkeit', { 'text-anchor': 'end', class: 'leise' }); const L = mpStrich(svg, MP.blau), K = mpKurve(svg, MP.gelb), P = mpPunkt(svg, 8, MP.hell); mpSetz(L, { x1: 420, x2: 610, y1: 296, y2: 86 }); let t = 0;
            return (dt, w) => {
                // Zelle 1 cm lang, Elektroden je 1 cm² aus blankem Nickel, 4 kHz in KCl. Grenzschicht je Elektrode in Ω über mS/cm,
                // abgelesen aus IMEKO World Congress 2015, TC13-267, Bild 3; außerhalb der Punkte fortgesetzt
                t += dt; const f = k => w.a === '4' ? 10 ** k : 1e6 / (1e6 / 10 ** k + 2 * mpGrenz(10 ** k / 1000)), Y = v => 296 - 210 * (Math.log10(v) - 1) / 4.6, u = Math.sin(t * 3), d = mpKlemm((w.k - 2.5) / 3); mpZeig(V, w.a === '4'); K.setAttribute('d', mpLinie(mpReihe(47, i => [420 + 190 * i / 46, Y(f(1 + i / 10))]))); mpSetz(P, { cx: 420 + 190 * (w.k - 1) / 4.6, cy: Y(f(w.k)) }); I.forEach((q, i) => mpSetz(q.e, { cx: q.x + q.z * 16 * u, cy: q.y, opacity: i < 3 + 23 * (w.k - 1) / 4.6 ? 1 : 0 })); W.forEach(q => mpSetz(q.e, { fill: (u > 0) === !!q.r ? MP.rot : MP.blau, cx: q.r ? 304 - 8 * Math.max(0, -u) : 86 + 8 * Math.max(0, -u), cy: q.y + 8, opacity: d * Math.max(.15, Math.abs(u)) }));
                const x = 10 ** w.k, m = f(w.k); return [['Wahrer Wert', mpKappa(x)], ['Anzeige', mpKappa(m)], ['Fehler', mpVz((m / x - 1) * 100, 1) + ' %'], ['Grenzschicht', w.a === '4' ? 'wird umgangen' : 'zählt mit']];
            };
        }
    },
    lf_induktiv: {
        regler: [logRegler('k', 'Leitfähigkeit', 1, 6, 4, mpKappa)],
        bau(svg) {
            mpKasten(svg, 20, 40, 600, 272, MP.wasser, { opacity: .4 }); const weg = mpReihe(5, () => mpNeu(svg, 'ellipse', { cx: 300, cy: 185, fill: 'none', stroke: MP.gelb, 'stroke-dasharray': '14 12', 'stroke-width': 3.5 })), mitte = mpNeu(svg, 'path', { d: 'M105 185H495', stroke: MP.gelb, 'stroke-width': 7, 'stroke-dasharray': '14 12' });
            // Zwei Ringkerne, seitlich aufgeschnitten: oben und unten je ein Querschnitt, dazwischen das Loch
            [[200, MP.rot], [360, MP.blau]].forEach(([x, f]) => [102, 222].forEach(y => { mpKasten(svg, x, y, 42, 46, '#7d8f8a', { rx: 5 }); mpReihe(5, i => mpKasten(svg, x - 6, y + 4 + i * 8.5, 54, 4.5, f, { rx: 2 })); })); mpText(svg, 221, 28, 'Sendespule', { style: 'fill:' + MP.rot }); mpText(svg, 390, 28, 'Empfänger', { style: 'fill:' + MP.blau }); const W = [mpKurve(svg, MP.rot, 3), mpKurve(svg, MP.blau, 3)]; let t = 0;
            return (dt, w) => {
                t += dt; const s = (w.k - 1) / 5, o = (.1 + .9 * s).toFixed(2), d = (24 * Math.sin(t * 3)).toFixed(1); weg.forEach((e, i) => mpSetz(e, { rx: 175 + i * 22, ry: 92 + i * 6, 'stroke-dashoffset': d, opacity: i < 1 + 4 * s ? o : 0 })); mpSetz(mitte, { 'stroke-dashoffset': d, opacity: o }); const wel = (x, a) => mpLinie(mpReihe(61, i => [x + i * 1.4, 338 - a * Math.sin(t * 6 - i * .22)])); W[0].setAttribute('d', wel(180, 13)); W[1].setAttribute('d', wel(346, 1 + 12 * s));
                return [['Ringstrom', '∝ Leitfähigkeit'], ['Gegenüber 1 mS/cm', mpDe(10 ** (w.k - 3), w.k < 3 ? 2 : 0) + '-fach'], ['Kontakt zum Medium', 'keiner'], ['Polarisation', 'keine']];
            };
        }
    },

    /* ---------- Sauerstoff ---------- */
    o2: {
        regler: [o2Regler],
        bau(svg) {
            mpKasten(svg, 20, 190, 340, 146, MP.wasser, { opacity: .55 }); mpNeu(svg, 'path', { d: 'M100 20V196H280V20Z', fill: '#24524e', stroke: MP.wand, 'stroke-width': 6 }); mpKasten(svg, 100, 186, 180, 18, '#d0607a'); mpText(svg, 328, 176, 'Schicht', { style: 'fill:#ee8fa5' }); mpKasten(svg, 122, 40, 46, 30, '#5fd08a', { rx: 5 }); mpKasten(svg, 212, 40, 46, 30, MP.rot, { rx: 5 }); mpText(svg, 145, 92, 'LED'); mpText(svg, 235, 92, 'Auge'); const a = mpNeu(svg, 'path', { d: 'M136 98L160 184L186 184L154 98Z', fill: '#5fd08a' }), b = mpNeu(svg, 'path', { d: 'M176 184L226 98L246 98L204 184Z', fill: MP.rot }), S = mpSchwarm(svg, 40, 30, 214, 320, 112, 5, MP.rot).teile, O = S.map(s => { mpZeig(s.e, false); return mpO2(svg); });
            mpAchse(svg, 420, 300, 190, 220); mpTitel(svg, 420, 58, 'Rotes Licht', MP.rot); mpText(svg, 610, 328, 'Zeit', { 'text-anchor': 'end', class: 'leise' }); const G = mpKasten(svg, 420, 90, 22, 208, '#5fd08a', { opacity: .5 }), V = mpKurve(svg, MP.wand, 2), K = mpKurve(svg, MP.rot), P = mpPunkt(svg, 8, MP.hell); mpText(svg, 560, 112, 'ohne O₂', { class: 'leise' }); let t = 0;
            return (dt, w) => {
                t = (t + dt * .45) % 1; const T = O2.tau(w.s), I = (z, q) => z < 0 ? 1 - Math.exp(-(z + 24) / 6) : Math.exp(-z / q), X = z => 420 + (z + 24) * .95, Y = v => 296 - 195 * v, z = t * 200 - 24; mpSetz(a, { opacity: z < 0 ? .75 : 0 }); mpSetz(b, { opacity: (.8 * I(z, T)).toFixed(3) }); [[V, 60], [K, T]].forEach(([e, q]) => e.setAttribute('d', mpLinie(mpReihe(101, i => [X(i * 2 - 24), Y(I(i * 2 - 24, q))])))); mpSetz(P, { cx: X(z), cy: Y(I(z, T)) });
                S.forEach((s, i) => { s.x += Math.cos(s.a) * 40 * dt; s.y += Math.sin(s.a) * 40 * dt; if (s.x < 30 || s.x > 350) { s.a = Math.PI - s.a; s.x = mpKlemm(s.x, 30, 350); } if (s.y < 214 || s.y > 326) { s.a = -s.a; s.y = mpKlemm(s.y, 214, 326); } O[i](s.x, s.y, i < w.s / 5 ? 1 : 0); });
                return [['Abklingzeit', mpDe(T, 1) + ' µs'], ['Sättigung', mpDe(w.s, 0) + ' %'], ['Bei 20 °C', mpDe(O2.satt(20) * w.s / 100, 2) + ' mg/l'], ['Verbraucht Sauerstoff', 'nein']];
            };
        }
    },
    o2_partial: {
        regler: [{ id: 'p', name: 'Luftdruck', min: 600, max: 1050, step: 5, wert: 1015, einheit: 'mbar' }, tRegler(0, 40, 20)],
        bau(svg) {
            mpKasten(svg, 20, 190, 370, 144, MP.wasser, { opacity: .7 }); mpNeu(svg, 'line', { x1: 20, x2: 390, y1: 190, y2: 190, stroke: MP.blau, 'stroke-width': 3 }); mpText(svg, 60, 40, 'Luft'); mpText(svg, 76, 322, 'Wasser'); const L = mpSchwarm(svg, 34, 30, 50, 350, 130, 5, MP.rot).teile, W = mpSchwarm(svg, 24, 30, 204, 350, 120, 5, MP.rot).teile, O = [...L, ...W].map(s => { mpZeig(s.e, false); return mpO2(svg); }), P = [mpPfeil(svg, MP.gelb, 5), mpPfeil(svg, MP.gelb, 5)]; const B = [[440, 'Druck', MP.gelb], [540, 'gelöst', MP.rot]].map(([x, n, f]) => { mpText(svg, x + 25, 328, n, { style: 'fill:' + f }); return mpKasten(svg, x, 0, 50, 0, f); }); mpNeu(svg, 'line', { x1: 425, x2: 610, y1: 300, y2: 300, stroke: MP.wand, 'stroke-width': 2 }); let t = 0;
            return (dt, w) => {
                t += dt; const po = .2095 * (w.p - O2.wasser(w.T)), c = O2.satt(w.T, 0, w.p), v = 50 + w.T; [...L, ...W].forEach((s, i) => { const o = i < 34; s.x += Math.cos(s.a) * v * dt; s.y += Math.sin(s.a) * v * dt; const [a, b] = o ? [50, 182] : [200, 324]; if (s.x < 30 || s.x > 380) { s.a = Math.PI - s.a; s.x = mpKlemm(s.x, 30, 380); } if (s.y < a || s.y > b) { s.a = -s.a; s.y = mpKlemm(s.y, a, b); } O[i](s.x, s.y, (o ? i < po / 6.4 : i - 34 < c * 1.6) ? 1 : 0); }); P[0](170, 160 + 5 * Math.sin(t * 3), 0, 56); P[1](230, 220 - 5 * Math.sin(t * 3), 0, -56);
                [[po / 220], [c / 15.5]].forEach(([q], i) => mpSetz(B[i], { y: 299 - 235 * q, height: 235 * q })); return [['Partialdruck O₂', mpDe(po, 0) + ' mbar'], ['Gelöst bei Sättigung', mpDe(c, 2) + ' mg/l'], ['Anteil in der Luft', '20,95 %'], ['Sättigung', '100 %']];
            };
        }
    },
    o2_loesch: {
        regler: [o2Regler],
        bau(svg) {
            mpKasten(svg, 20, 40, 600, 250, '#5a2f42', { rx: 10 }); mpText(svg, 170, 28, 'Farbstoff in der Schicht', { style: 'fill:#ee8fa5' }); const F = mpGitter(75, 85, 7, 4, 82, 54).map(([x, y], i) => ({ x, y, z: 0, n: i, r: mpNeu(svg, 'circle', { cx: x, cy: y, fill: 'none', stroke: MP.rot, 'stroke-width': 3 }), e: mpPunkt(svg, 13, '#8a4a5e') })); F.forEach(f => mpSetz(f.e, { cx: f.x, cy: f.y })); const S = mpSchwarm(svg, 40, 30, 50, 580, 230, 5, MP.rot).teile, O = S.map(s => { mpZeig(s.e, false); return mpO2(svg); }), blitz = mpNeu(svg, 'rect', { x: 20, y: 40, width: 600, height: 250, rx: 10, fill: '#5fd08a' }); mpTitel(svg, 40, 332, 'grün: angeregt', '#5fd08a'); mpTitel(svg, 260, 332, 'rot: leuchtet', MP.rot); mpTitel(svg, 440, 332, 'grau: gelöscht'); let t = 0, runde = 0;
            return (dt, w) => {
                // Eine Runde = 120 µs; jedes Molekül fällt nach zufälliger Zeit zurück: mit Licht (Anteil τ/τ0) oder durch einen Sauerstoff
                t += dt / 4; if (t >= 1) { t -= 1; runde++; } const T = O2.tau(w.s), us = t * 130 - 10; mpSetz(blitz, { opacity: us < 0 ? .45 : 0 });
                F.forEach(f => { const ende = -T * Math.log(1 - .98 * mpZufall(f.n + runde * 41)), licht = mpZufall(f.n * 3 + runde * 17 + 5) < T / 60, nach = (us - ende) / 14; const an = us >= 0 && us < ende, blinkt = us >= ende && nach < 1; mpSetz(f.e, { fill: an ? '#5fd08a' : blinkt ? (licht ? MP.rot : '#b9b4b6') : '#8a4a5e' }); mpSetz(f.r, { r: 14 + 14 * mpKlemm(nach), opacity: blinkt && licht ? 1 - nach : 0 }); });
                S.forEach((s, i) => { s.x += Math.cos(s.a) * 70 * dt; s.y += Math.sin(s.a) * 70 * dt; if (s.x < 30 || s.x > 610) { s.a = Math.PI - s.a; s.x = mpKlemm(s.x, 30, 610); } if (s.y < 50 || s.y > 280) { s.a = -s.a; s.y = mpKlemm(s.y, 50, 280); } O[i](s.x, s.y, i < w.s / 5 ? 1 : 0); });
                return [['Fallen leuchtend zurück', mpDe(T / .6, 0) + ' %'], ['Von O₂ gelöscht', mpDe(100 - T / .6, 0) + ' %'], ['Abklingzeit', mpDe(T, 1) + ' µs'], ['Sauerstoff', 'bleibt erhalten']];
            };
        }
    },
    o2_abkling: {
        regler: [o2Regler, { id: 'a', name: 'Helligkeit des Farbstoffs', min: 30, max: 100, step: 5, wert: 60, einheit: '%' }],
        bau(svg) {
            mpAchse(svg, 60, 310, 550, 250); mpTitel(svg, 60, 42, 'Rotes Licht nach dem Blitz', MP.rot); mpText(svg, 610, 340, '0 bis 150 µs', { 'text-anchor': 'end', class: 'leise' }); const N = mpKurve(svg, MP.wand, 2.5), K = mpKurve(svg, MP.rot), tx = mpStrich(svg, MP.gelb), ty = mpStrich(svg, MP.gelb), P = mpPunkt(svg, 9, MP.hell); mpTitel(svg, 400, 90, 'neuer Farbstoff'); mpNeu(svg, 'line', { x1: 365, x2: 390, y1: 83, y2: 83, stroke: MP.wand, 'stroke-width': 3 }); mpTitel(svg, 400, 120, 'gealtert', MP.rot); const tt = mpText(svg, 0, 298, '', { 'text-anchor': 'start', style: 'fill:' + MP.gelb }); let t = 0;
            return (dt, w) => {
                t = (t + dt * .3) % 1; const T = O2.tau(w.s), a = w.a / 100, X = z => 60 + 550 * z / 150, Y = v => 306 - 230 * v; [[N, 1], [K, a]].forEach(([e, q]) => e.setAttribute('d', mpLinie(mpReihe(101, i => [X(i * 1.5), Y(q * Math.exp(-i * 1.5 / T))])))); mpSetz(P, { cx: X(t * 150), cy: Y(a * Math.exp(-t * 150 / T)) }); mpSetz(tx, { x1: X(T), x2: X(T), y1: Y(a / Math.E), y2: 310 }); mpSetz(ty, { x1: 60, x2: X(T), y1: Y(a / Math.E), y2: Y(a / Math.E) }); mpSetz(tt, { x: X(T) + 8 }); tt.textContent = mpDe(T, 0) + ' µs';
                return [['Abklingzeit', mpDe(T, 1) + ' µs'], ['Helligkeit', mpDe(w.a, 0) + ' %'], ['Anzeige', mpDe(w.s, 0) + ' %'], ['Alterung wirkt auf', 'die Höhe, nicht die Zeit']];
            };
        }
    },
    o2_mgl: {
        regler: [tRegler(0, 40, 20), { id: 'S', name: 'Salzgehalt', max: 40, wert: 0, einheit: 'g/kg' }],
        bau(svg) {
            const D = mpDiagramm(svg, 60, 300, 330, 230, 'Sättigung in mg/l', '0 bis 40 °C', MP.rot), W = mpKasten(svg, 460, 60, 130, 240, MP.wasser, { rx: 8, opacity: .7 }), S = mpSchwarm(svg, 30, 470, 72, 110, 216, 5, MP.rot).teile, O = S.map(s => { mpZeig(s.e, false); return mpO2(svg); }); mpText(svg, 525, 42, '100 % gesättigt'); mpText(svg, 525, 334, 'immer an Luft', { class: 'leise' });
            return (dt, w) => {
                const c = O2.satt(w.T, w.S); W.style.fill = mpFarbe(w.T / 100); D(u => O2.satt(u * 40, w.S) / 15.5, w.T / 40); S.forEach((s, i) => { const v = 30 + w.T * 1.5; s.x += Math.cos(s.a) * v * dt; s.y += Math.sin(s.a) * v * dt; if (s.x < 472 || s.x > 578) { s.a = Math.PI - s.a; s.x = mpKlemm(s.x, 472, 578); } if (s.y < 72 || s.y > 288) { s.a = -s.a; s.y = mpKlemm(s.y, 72, 288); } O[i](s.x, s.y, i < c * 2 ? 1 : 0); });
                return [['Gelöst', mpDe(c, 2) + ' mg/l'], ['Sättigung', '100 %'], ['Gegenüber 20 °C, Süßwasser', mpVz((c / O2.satt(20) - 1) * 100, 0) + ' %'], ['Luftdruck', '1013 mbar']];
            };
        }
    },

    /* ---------- Trübung ---------- */
    truebung: {
        regler: [logRegler('f', 'Trübung', 0, 3.6, 2, mpFnu)],
        bau(svg) {
            mpKasten(svg, 20, 90, 600, 240, MP.wasser, { opacity: .45 }); const L = mpNeu(svg, 'path', { fill: MP.gelb }), N = mpNeu(svg, 'path', { fill: MP.gelb, opacity: .12 }), T = mpReihe(110, i => ({ x: 130 + 480 * mpZufall(i), y: 100 + 220 * mpZufall(i + 200), e: mpPunkt(svg, 3 + 2.5 * mpZufall(i + 7), '#c9b48a') })); mpKasten(svg, 30, 176, 70, 48, MP.hell, { rx: 6 }); mpText(svg, 65, 207, 'LED', { style: 'fill:#10302f' }); mpKasten(svg, 258, 40, 124, 44, MP.hell, { rx: 6 }); mpText(svg, 320, 69, 'Empfänger', { style: 'fill:#10302f' }); const Q = mpReihe(26, i => ({ s: mpZufall(i), k: i, e: mpPunkt(svg, 4, MP.gelb) })); mpKasten(svg, 420, 52, 190, 16, MP.dunkel, { rx: 8 }); const b = mpKasten(svg, 420, 52, 0, 16, MP.gelb, { rx: 8 }); mpTitel(svg, 420, 38, 'Streulicht', MP.gelb);
            return (dt, w) => {
                const s = w.f / 3.6, e = Math.exp(-3.2 * s ** 3); T.forEach((t, i) => { t.y += dt * 8; if (t.y > 322) t.y = 98; mpSetz(t.e, { cy: t.y, cx: t.x, opacity: i < 3 + 107 * s ? .85 : 0 }); }); L.setAttribute('d', `M100 186L620 ${200 - 14 - 4}V${200 + 18}L100 214Z`); mpSetz(L, { opacity: (.15 + .4 * e).toFixed(2) }); N.setAttribute('d', `M284 186L356 186L366 86L274 86Z`); mpSetz(N, { opacity: .05 + .35 * s });
                Q.forEach((q, i) => { q.s = (q.s + dt * .8) % 1; const zum = i % 3 === 0, x = 280 + 80 * mpZufall(i + 3); if (q.s < .5) mpSetz(q.e, { cx: 100 + (x - 100) * q.s * 2, cy: 200 + 10 * (mpZufall(i) - .5), opacity: 1 }); else { const u = q.s * 2 - 1, streut = i < 26 * (.1 + .9 * s); mpSetz(q.e, streut ? { cx: x + (zum ? (320 - x) * .3 : 170 * Math.cos(i)) * u, cy: 200 - (zum ? 116 : 110 * Math.sin(i * 1.7)) * u, opacity: 1 - .7 * u } : { cx: x + (610 - x) * u, cy: 200, opacity: 1 }); } }); mpSetz(b, { width: 190 * mpKlemm(s, .02) }); const f = 10 ** w.f;
                return [['Trübung', mpFnu(f)], ['Eindruck', f < 5 ? 'klar' : f < 50 ? 'leicht trüb' : f < 500 ? 'deutlich trüb' : 'undurchsichtig'], ['Winkel', '90°'], ['Licht', '860 nm, unsichtbar']];
            };
        }
    },
    trb_partikel: {
        regler: [{ id: 'd', name: 'Größe des Partikels', min: .05, max: 5, step: .05, n: 2, wert: .3, einheit: 'µm' }],
        bau(svg) {
            const K = mpNeu(svg, 'path', { fill: MP.gelb, opacity: .25, stroke: MP.gelb, 'stroke-width': 3 }), W = mpReihe(5, () => mpNeu(svg, 'line', { stroke: MP.gelb, 'stroke-width': 4, y1: 90, y2: 270 })), P = mpPunkt(svg, 6, '#c9b48a'), D = mpStrich(svg, MP.blau), Q = mpReihe(28, i => ({ s: mpZufall(i), u: (i + .5) / 28, e: mpPunkt(svg, 4, MP.hell) })); mpSetz(P, { cx: 270, cy: 185 }); mpSetz(D, { x1: 270, x2: 270, y1: 20, y2: 160 }); mpTitel(svg, 282, 34, '90° zum Empfänger', MP.blau); mpTitel(svg, 24, 320, 'Lichtwellen', MP.gelb); mpText(svg, 540, 320, 'nach vorn'); let t = 0;
            // Henyey-Greenstein mit angenommenem Zusammenhang zwischen Größe und Vorwärtsanteil
            const g = d => .88 * d * d / (d * d + .25), hg = (a, q) => (1 - q * q) / (1 + q * q - 2 * q * Math.cos(a)) ** 1.5, win = (u, q) => { if (q < .02) return Math.acos(1 - 2 * u); const s = (1 - q * q) / (1 - q + 2 * q * u); return Math.acos(mpKlemm((1 + q * q - s * s) / (2 * q), -1, 1)); };
            return (dt, w) => {
                t += dt; const q = g(w.d), m = hg(0, q), R = a => 40 + 290 * Math.cbrt(hg(a, q) / m) * (q < .3 ? .42 + q : .75) - 40; W.forEach((e, i) => { const x = 24 + ((i * 40 + t * 50) % 200); mpSetz(e, { x1: x, x2: x, opacity: .7 }); }); mpSetz(P, { r: 5 + 7 * Math.sqrt(w.d) }); K.setAttribute('d', mpLinie(mpReihe(361, i => { const a = i / 360 * 6.283185; return [270 + R(a) * Math.cos(a), 185 + mpKlemm(R(a) * Math.sin(a), -145, 145)]; })) + 'Z'); Q.forEach((p, i) => { p.s = (p.s + dt * .5) % 1; const a = win(p.u, q) * (i % 2 ? 1 : -1), r = 12 + 280 * p.s; mpSetz(p.e, { cx: 270 + r * Math.cos(a), cy: 185 + r * Math.sin(a), opacity: 1 - p.s }); });
                return [['Größe zu Wellenlänge', mpDe(w.d / .86, 2) + '-fach'], ['Streuung', q < .15 ? 'nach allen Seiten' : q < .6 ? 'mehr nach vorn' : 'fast nur nach vorn'], ['Wellenlänge', '860 nm'], ['Bei 90°', q < .6 ? 'gut messbar' : 'nur ein kleiner Anteil']];
            };
        }
    },
    trb_winkel: {
        regler: [{ id: 'f', name: 'Trübung', max: 100, wert: 5, einheit: 'FNU' }],
        bau(svg) {
            const T = mpReihe(70, i => { const e = mpPunkt(svg, 4, '#c9b48a'); mpSetz(e, { cx: 110 + 240 * mpZufall(i), cy: 90 + 200 * mpZufall(i + 80) }); return e; }); mpNeu(svg, 'rect', { x: 100, y: 80, width: 260, height: 220, fill: MP.wasser, opacity: .35 }); const a = mpNeu(svg, 'path', { d: 'M60 180H380', stroke: MP.gelb, 'stroke-width': 14, 'stroke-dasharray': '22 8' }), b = mpNeu(svg, 'path', { d: 'M230 172V70', stroke: MP.gelb, 'stroke-width': 14, 'stroke-dasharray': '22 8' }); mpKasten(svg, 14, 158, 46, 44, MP.gelb, { rx: 6 }); mpKasten(svg, 380, 158, 30, 44, MP.blau, { rx: 6 }); mpKasten(svg, 206, 40, 48, 30, MP.rot, { rx: 6 }); mpText(svg, 230, 28, '90°', { style: 'fill:' + MP.rot }); mpText(svg, 396, 228, '0°', { style: 'fill:' + MP.blau });
            const B = [[446, 'Durchlicht', MP.blau], [560, 'Streulicht', MP.rot]].map(([x, n, f]) => { mpText(svg, x + 22, 334, n, { style: 'fill:' + f }); mpKasten(svg, x, 70, 44, 230, MP.dunkel); return mpKasten(svg, x, 0, 44, 0, f); }); let t = 0;
            return (dt, w) => {
                // Formazin bei 860 nm: Extinktion 0,00067 je FNU und cm (Analytik Jena, Kalibrierung 0 bis 40 FNU, darüber fortgesetzt), Weg 1 cm
                t += dt; const d = 10 ** (-.00067 * w.f), s = w.f / 100; mpSetz(a, { 'stroke-dashoffset': (-t * 60 % 30).toFixed(1), opacity: .35 + .6 * d }); mpSetz(b, { 'stroke-dashoffset': (-t * 60 % 30).toFixed(1), opacity: .9 * Math.sqrt(s) }); T.forEach((e, i) => mpZeig(e, i < .7 * w.f)); [d, s].forEach((v, i) => mpSetz(B[i], { y: 300 - 230 * v, height: 230 * v }));
                return [['Durchlicht', mpDe(d * 100, 1) + ' %'], ['Streulicht', w.f ? mpDe(w.f, 0) + '-mal so viel wie bei 1 FNU' : 'dunkel'], ['Klares Wasser', 'Streulicht fast null'], ['Vorteil', 'kleiner Wert gut sichtbar']];
            };
        }
    },
    trb_mehrfach: {
        regler: [{ id: 'c', name: 'Feststoffgehalt', max: 100, wert: 25, einheit: '%' }],
        bau(svg) {
            mpKasten(svg, 20, 90, 350, 240, MP.wasser, { opacity: .45 }); const T = mpReihe(90, i => { const e = mpPunkt(svg, 5, '#c9b48a'); mpSetz(e, { cx: 30 + 330 * mpZufall(i), cy: 104 + 216 * mpZufall(i + 90) }); return e; }), Q = mpReihe(9, i => ({ s: i / 9, r: i, e: mpKurve(svg, MP.gelb, 2.5) })); mpKasten(svg, 60, 50, 50, 38, MP.gelb, { rx: 6 }); mpKasten(svg, 140, 50, 50, 38, MP.blau, { rx: 6 }); mpKasten(svg, 290, 50, 50, 38, MP.rot, { rx: 6 }); mpText(svg, 85, 38, 'LED'); mpText(svg, 165, 38, '135°', { style: 'fill:' + MP.blau }); mpText(svg, 315, 38, '90°', { style: 'fill:' + MP.rot });
            mpAchse(svg, 420, 300, 190, 200); mpText(svg, 610, 328, 'Feststoff', { 'text-anchor': 'end', class: 'leise' }); mpTitel(svg, 420, 60, 'Signal 90°', MP.rot); mpTitel(svg, 420, 86, 'Signal 135°', MP.blau); const K = [mpKurve(svg, MP.rot), mpKurve(svg, MP.blau)], P = [0, 1].map(() => mpPunkt(svg, 7, MP.hell)); let t = 0;
            // Schematisch: 90° erreicht bei 30 % den Höchstwert, 135° erst bei 85 %. Dass auch 135° fällt, steht in BA00461C
            const f = [c => c / 30 * Math.exp(1 - c / 30), c => .95 * c / 85 * Math.exp(1 - c / 85)];
            return (dt, w) => {
                t += dt; T.forEach((e, i) => mpZeig(e, i < 2 + .88 * w.c)); K.forEach((k, j) => { k.setAttribute('d', mpLinie(mpReihe(51, i => [420 + 3.8 * i, 297 - 180 * f[j](i * 2)]))); mpSetz(P[j], { cx: 420 + 1.9 * w.c, cy: 297 - 180 * f[j](w.c) }); });
                Q.forEach(q => { const z = (t * .45 + q.s) % 1, n = Math.floor(t * .45 + q.s) * 9 + q.r, tief = 175 - 1.25 * w.c, s = 1 + Math.floor(w.c / 16); let x = 76 + 18 * mpZufall(n), y = 90; const pts = [[x, y]]; x += 24 * mpZufall(n + 2); y += tief * (.7 + .5 * mpZufall(n + 1)); pts.push([x, y]); for (let i = 0; i < s; i++) { x = mpKlemm(x + 90 * (mpZufall(n * 7 + i) - .42), 30, 360); y = mpKlemm(y + tief * .7 * (mpZufall(n * 5 + i) - .45), 104, 320); pts.push([x, y]); } if (w.c < 40 || mpZufall(n + 4) < .6) pts.push([w.c > 45 ? 165 : n % 2 ? 315 : 165, 90]); let l = z * (pts.length - 1), k = Math.floor(l), a = pts.slice(0, k + 1), r = l - k; a.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * r, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * r]); q.e.setAttribute('d', mpLinie(a)); mpSetz(q.e, { opacity: z > .9 ? (1 - z) * 10 : .85 }); });
                return [['Signal bei 90°', w.c <= 30 ? 'steigt mit' : 'fällt wieder'], ['Signal bei 135°', w.c <= 85 ? 'steigt weiter' : 'fällt auch wieder'], ['Eindringtiefe', w.c < 20 ? 'groß' : w.c < 60 ? 'mittel' : 'sehr klein'], ['Besser geeignet', w.c <= 25 ? '90°' : w.c <= 85 ? '135°' : 'keiner, zu dicht']];
            };
        }
    },
    trb_stoer: {
        regler: [{ id: 'd', name: 'Abstand zur Wand', min: 1, max: 15, step: .5, n: 1, wert: 4, einheit: 'cm' }, { id: 'b', name: 'Luftblasen', wahl: [['0', 'keine'], ['1', 'viele']] }],
        bau(svg) {
            mpKasten(svg, 20, 30, 340, 306, MP.wasser, { opacity: .45 }); const W = mpKasten(svg, 0, 24, 16, 318, MP.wand), L = mpNeu(svg, 'path', { stroke: MP.gelb, 'stroke-width': 9, 'stroke-dasharray': '18 8', opacity: .8 }), R = mpNeu(svg, 'path', { fill: 'none', stroke: MP.rot, 'stroke-width': 6, 'stroke-dasharray': '14 9' }), B = mpReihe(26, i => ({ x: 90 + 240 * mpZufall(i), y: 40 + 290 * mpZufall(i + 50), r: 4 + 7 * mpZufall(i + 9) })).map(b => (b.e = mpNeu(svg, 'circle', { r: b.r, fill: 'none', stroke: MP.hell, 'stroke-width': 2 }), b)); mpKasten(svg, 6, 120, 74, 130, MP.hell, { rx: 8 }); mpText(svg, 43, 192, 'Sensor', { style: 'fill:#10302f' });
            mpAchse(svg, 420, 300, 190, 220); mpTitel(svg, 420, 38, 'Anzeige', MP.gelb); mpTitel(svg, 420, 62, 'wahr: 5 FNU', MP.blau); mpText(svg, 610, 328, 'Zeit', { 'text-anchor': 'end', class: 'leise' }); const K = mpKurve(svg, MP.gelb, 3), g = mpStrich(svg, MP.blau); let t = 0;
            return (dt, w) => {
                // Beispielwerte: Wandreflex klingt mit dem Abstand ab, Blasen erzeugen Ausschläge
                t += dt; const x = 90 + w.d * 17, ref = 25 * Math.exp(-(w.d - 1) / 2.5), Y = v => 297 - v * 3.1, h = s => { const n = Math.floor(s * 5); return 5 + ref + (w.b === '1' ? 32 * mpZufall(n) ** 3 : 0); }; mpSetz(W, { x }); mpSetz(L, { d: `M80 160L${x} 190`, 'stroke-dashoffset': (-t * 60 % 26).toFixed(1) }); mpSetz(R, { d: `M${x} 190L80 220`, 'stroke-dashoffset': (-t * 60 % 23).toFixed(1), opacity: Math.min(1, ref / 12).toFixed(2) }); B.forEach(b => { b.y -= dt * (30 + b.r * 6); if (b.y < 34) b.y = 330; mpSetz(b.e, { cx: b.x, cy: b.y, opacity: w.b === '1' && b.x < x - 8 ? 1 : 0 }); }); K.setAttribute('d', mpLinie(mpReihe(96, i => [420 + 2 * i, Y(h(t - (95 - i) * .06))]))); mpSetz(g, { x1: 420, x2: 610, y1: Y(5), y2: Y(5) });
                return [['Wandreflex', ref > 3 ? 'stört deutlich' : ref > .5 ? 'stört noch leicht' : 'kaum noch'], ['Anzeige', w.b === '1' ? 'springt nach oben' : mpDe(5 + ref, 1) + ' FNU'], ['Wahrer Wert', '5,0 FNU'], ['Fehler geht', 'immer nach oben']];
            };
        }
    },
});
