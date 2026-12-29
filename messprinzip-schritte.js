/* Kleine Animationen „Schritt für Schritt“ in den Erklärseiten (die für Coriolis stehen in messprinzip.js).
   Aufbau wie dort: { regler, bau(svg) → (dt, w) => Anzeigen }. Zahlen sind gerechnet, Bewegungen verlangsamt. */
const mpKurve = (svg, farbe, breite = 3.5) => mpNeu(svg, 'path', { fill: 'none', stroke: farbe, 'stroke-width': breite, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
const mpTitel = (svg, x, y, text, farbe) => mpText(svg, x, y, text, { 'text-anchor': 'start', ...(farbe ? { style: 'fill:' + farbe } : { class: 'leise' }) });
const mpAchse = (svg, x, y, b, h) => mpNeu(svg, 'path', { d: `M${x} ${y - h}V${y}H${x + b}`, fill: 'none', stroke: MP.wand, 'stroke-width': 2 });
const mpStrich = (svg, farbe = MP.wand, muster = '5 5') => mpNeu(svg, 'line', { stroke: farbe, 'stroke-width': 2, 'stroke-dasharray': muster });
const mpPunkt = (svg, r, farbe) => mpNeu(svg, 'circle', { r, fill: farbe });
const mpKasten = (svg, x, y, b, h, farbe, mehr = {}) => mpNeu(svg, 'rect', { x, y, width: b, height: h, fill: farbe, ...mehr });
const mpGlocke = (x, mitte, breite) => Math.exp(-(((x - mitte) / breite) ** 2));
// Wirbelspirale, z = 1 dreht rechtsherum
const mpSpirale = (x, y, r, w, z) => mpLinie(mpReihe(34, i => { const a = z * (w - i * .38), q = r * (1 - i / 36); return [x + q * Math.cos(a), y + q * Math.sin(a)]; }));
const mpKreuze = svg => { // Magnetfeld senkrecht zum Bild: Kreuz = vom Betrachter weg, Punkt = auf ihn zu
    const e = mpNeu(svg, 'path', { stroke: MP.wand, fill: 'none', 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: .55 });
    return (felder, b) => { e.setAttribute('d', !b ? '' : felder.map(([x, y]) => b > 0 ? `M${x - 5} ${y - 5}l10 10m0 -10l-10 10` : `M${x - 1.5} ${y}a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0`).join('')); };
};
const mpGitter = (x0, y0, nx, ny, dx, dy) => mpReihe(nx * ny, i => [x0 + (i % nx) * dx, y0 + Math.floor(i / nx) * dy]);
const mpIon = (svg, plus, farbe = MP.gelb) => {
    const g = mpNeu(svg, 'g'); mpPunkt(g, 12, plus ? farbe : MP.blau);
    mpNeu(g, 'path', { d: plus ? 'M-5 0H5M0 -5V5' : 'M-5 0H5', stroke: '#10302f', 'stroke-width': 3, 'stroke-linecap': 'round' });
    return (x, y, opacity = 1) => mpSetz(g, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, opacity });
};
const C_WASSER = T => 1402.385 + 5.038813 * T - 5.799136e-2 * T ** 2 + 3.287156e-4 * T ** 3 - 1.398845e-6 * T ** 4 + 2.787860e-9 * T ** 5; // Marczak, 0…95 °C
const vRegler = (max, wert, step = .1) => ({ id: 'v', name: 'Fließgeschwindigkeit', min: 0, max, step, n: 1, wert, einheit: 'm/s' });

Object.assign(PRINZIPIEN, {
    /* ---------- MID ---------- */
    mid_ladung: {
        regler: [vRegler(5, 3), { id: 'B', name: 'Magnetfeld', min: -5, max: 5, step: .5, n: 1, wert: 5, einheit: 'mT' }],
        bau(svg) {
            const feld = mpKreuze(svg), gitter = mpGitter(60, 60, 9, 5, 65, 62);
            const spur = [mpKurve(svg, MP.rot, 2), mpKurve(svg, MP.blau, 2)]; spur.forEach(e => e.setAttribute('stroke-dasharray', '3 7'));
            const ion = [mpIon(svg, true, MP.rot), mpIon(svg, false)], F = mpReihe(2, () => mpPfeil(svg, MP.gelb, 5)), V = mpReihe(2, () => mpPfeil(svg, MP.hell, 4));
            mpTitel(svg, 20, 30, 'Lorentzkraft', MP.gelb); mpTitel(svg, 200, 30, 'Fließrichtung', MP.hell);
            let x = 0;
            return (dt, w) => {
                x = (x + dt * w.v * 34) % 560;
                feld(gitter, w.B);
                [1, -1].forEach((z, i) => {
                    const y = s => 185 + (i ? 26 : -26) * 1 - z * 105 * (w.B / 5) * (s / 560) * (w.v ? 1 : 0), X = 30 + x, k = w.v * w.B / 25 * 58;
                    spur[i].setAttribute('d', mpLinie([[30, y(0)], [X, y(x)]]));
                    ion[i](X, y(x)); F[i](X, y(x) - z * Math.sign(k) * 14, 0, -z * k); V[i](X + 15, y(x), w.v * 12, 0);
                });
                const da = w.v * w.B, F0 = 1.602 * Math.abs(da) / 10; // e · v · B in 10⁻²¹ N
                return [['Kraft auf ein Ion', mpDe(F0, 1) + ' · 10⁻²¹ N'], ['Feldrichtung', w.B > 0 ? 'nach hinten' : w.B < 0 ? 'nach vorn' : 'kein Feld'], ['Positive Ionen', da > 0 ? 'nach oben' : da < 0 ? 'nach unten' : 'geradeaus'], ['Negative Ionen', da > 0 ? 'nach unten' : da < 0 ? 'nach oben' : 'geradeaus']];
            };
        }
    },
    mid_gleich: {
        regler: [vRegler(5, 3)],
        bau(svg) {
            const feld = mpKreuze(svg), gitter = mpGitter(70, 125, 6, 3, 62, 55);
            [58, 302].forEach(y => mpNeu(svg, 'line', { x1: 20, x2: 420, y1: y, y2: y, stroke: MP.wand, 'stroke-width': 7 }));
            const paare = mpReihe(36, i => { const k = Math.floor(i / 2); return { x: (k * .7549 % 1) * 400, y: 96 + (k * .5698 % 1) * 168, ab: 0, q: i % 2 ? 1 : -1, e: mpPunkt(svg, 5, i % 2 ? MP.rot : MP.blau) }; });
            paare.forEach(p => { p.e.style.opacity = .6; });
            const oben = mpReihe(10, () => mpIon(svg, true, MP.rot)), unten = mpReihe(10, () => mpIon(svg, false));
            const mag = mpPfeil(svg, MP.gelb, 6), el = mpPfeil(svg, MP.hell, 6), ion = mpIon(svg, true, MP.rot);
            mpTitel(svg, 240, 158, 'magnetisch', MP.gelb); mpTitel(svg, 240, 226, 'elektrisch', MP.hell);
            mpAchse(svg, 480, 302, 130, 230); mpTitel(svg, 480, 56, 'Spannung', MP.gelb);
            const kurve = mpKurve(svg, MP.gelb), ziel = mpStrich(svg);
            let t = 0;
            return (dt, w) => {
                t += dt; if (t > 7) { t = 0; paare.forEach(p => { p.ab = 0; }); }
                const k = t0 => 1 - Math.exp(-t0 / 1.1), n = 10 * w.v / 5 * k(t), h = 200 * w.v / 5;
                feld(gitter, 1);
                [oben, unten].forEach((r, j) => r.forEach((z, i) => z(38 + i * 40, j ? 284 : 76, Math.max(0, Math.min(1, n - i)))));
                paare.forEach(p => { // je näher am Gleichgewicht, desto weniger werden die Ionen noch getrennt
                    p.x += dt * w.v * 16; if (p.x > 400) { p.x -= 400; p.ab = 0; }
                    p.ab -= p.q * dt * w.v * 26 * (1 - k(t)); mpSetz(p.e, { cx: 22 + p.x + p.q * 3, cy: Math.max(94, Math.min(266, p.y + p.ab)) });
                });
                ion(205, 180); mag(205, 164, 0, -w.v * 14); el(205, 196, 0, w.v * 14 * k(t));
                kurve.setAttribute('d', mpLinie(mpReihe(40, i => [480 + 130 * t / 7 * i / 39, 302 - h * k(t * i / 39)])));
                mpSetz(ziel, { x1: 480, x2: 610, y1: 302 - h, y2: 302 - h });
                return [['Elektrisches Feld', mpDe(5 * w.v * k(t), 1) + ' mV/m'], ['Spannung jetzt', mpDe(.5 * w.v * k(t), 2) + ' mV'], ['Endwert B · L · v', mpDe(.5 * w.v, 2) + ' mV'], ['Kräfte', !w.v ? 'keine' : k(t) > .95 ? 'gleich groß' : 'noch ungleich']];
            };
        }
    },
    mid_umpolen: {
        regler: [vRegler(5, 3), { id: 's', name: 'Störspannung', min: 0, max: 3, step: .1, n: 1, wert: 1.5, einheit: 'mV' }],
        bau(svg) {
            mpTitel(svg, 20, 28, 'Magnetfeld', MP.hell); mpTitel(svg, 20, 136, 'Spannung an den Elektroden', MP.gelb);
            [70, 262].forEach(y => mpNeu(svg, 'line', { x1: 20, x2: 620, y1: y, y2: y, stroke: MP.wand, opacity: .5 }));
            const feld = mpKurve(svg, MP.hell), sig = mpKurve(svg, MP.gelb), stoer = mpStrich(svg, MP.rot), hub = mpPfeil(svg, MP.blau, 4), hub2 = mpPfeil(svg, MP.blau, 4);
            const st = mpTitel(svg, 400, 136, 'Störung', MP.rot);
            let t = 0;
            return (dt, w) => {
                t += dt * .7;
                const pol = q => Math.max(-1, Math.min(1, 9 * Math.sin(q * Math.PI))), U = .5 * w.v, y = u => 262 - u * 19;
                const x = i => 20 + i * 4, q = i => t - (150 - i) * .022;
                feld.setAttribute('d', mpLinie(mpReihe(151, i => [x(i), 70 - 22 * pol(q(i))])));
                sig.setAttribute('d', mpLinie(mpReihe(151, i => [x(i), y(w.s + U * pol(q(i)))])));
                mpSetz(stoer, { x1: 20, x2: 620, y1: y(w.s), y2: y(w.s) }); st.style.display = w.s ? '' : 'none';
                hub(320, y(w.s), 0, -U * 19); hub2(320, y(w.s), 0, U * 19);
                return [['Messung bei Feld +', mpDe(w.s + U, 2) + ' mV'], ['Messung bei Feld −', mpDe(w.s - U, 2) + ' mV'], ['Differenz ÷ 2', mpDe(U, 2) + ' mV'], ['Störung danach', '0,00 mV']];
            };
        }
    },
    volumen: {
        regler: [{ id: 'd', name: 'Innendurchmesser', min: 50, max: 200, step: 5, wert: 100, einheit: 'mm' }, vRegler(5, 3)],
        bau(svg) {
            const medium = mpKasten(svg, 30, 0, 580, 0, MP.wasser, { opacity: .35 }), pfropf = mpKasten(svg, 60, 0, 0, 0, MP.blau, { opacity: .6 }), w1 = mpKasten(svg, 30, 0, 580, 7, MP.wand), w2 = mpKasten(svg, 30, 0, 580, 7, MP.wand);
            const stirn = mpNeu(svg, 'ellipse', { cy: 165, rx: 14, fill: MP.blau, stroke: MP.hell, 'stroke-width': 3 }), start = mpStrich(svg, MP.hell), mass = mpPfeil(svg, MP.gelb, 4), t1 = mpText(svg, 0, 338, 'v · 1 s', { style: 'fill:' + MP.gelb });
            const uhr = mpTitel(svg, 60, 32, '');
            let t = 0;
            return (dt, w) => {
                t = (t + dt / 2) % 1.5;
                const k = Math.min(1, t), h = w.d * .95, y = 165 - h / 2, l = w.v * 100, A = Math.PI / 4 * (w.d / 1000) ** 2;
                mpSetz(medium, { y, height: h }); mpSetz(pfropf, { y, height: h, width: l * k }); mpSetz(w1, { y: y - 7 }); mpSetz(w2, { y: y + h });
                mpSetz(stirn, { cx: 60 + l * k, ry: h / 2 }); mpSetz(start, { x1: 60, x2: 60, y1: 50, y2: 320 });
                mass(60, 306, l * k, 0); mpSetz(t1, { x: 60 + Math.max(30, l / 2) }); uhr.textContent = 'Zeit: ' + mpDe(k, 1) + ' s';
                return [['Querschnitt', mpDe(A * 1e4, 1) + ' cm²'], ['Strecke in 1 s', mpDe(w.v, 1) + ' m'], ['Volumen in 1 s', mpDe(A * w.v * 1000, 1) + ' l'], ['Durchfluss', mpDe(A * w.v * 3600, 1) + ' m³/h']];
            };
        }
    },
    /* ---------- Vortex ---------- */
    vor_kante: {
        regler: [{ ...vRegler(8, 3), min: .5 }],
        bau(svg) {
            mpKasten(svg, 0, 20, 640, 324, MP.wasser, { opacity: .45 });
            const g = mpNeu(svg, 'g'), teile = mpReihe(46, i => ({ x: (i * .7549 % 1) * 660, y: 30 + (i * .5698 % 1) * 145, e: mpPunkt(g, 4, MP.hell) })), tot = mpReihe(12, i => ({ x: (i * .7549 % 1) * 420, y: 262 + (i * .5698 % 1) * 70, e: mpPunkt(g, 4, MP.wand) }));
            mpNeu(svg, 'path', { d: 'M60 190L150 212V344H60Z', fill: MP.hell });
            const oben = mpReihe(3, () => mpPfeil(svg, MP.gelb, 5)), unten = mpReihe(2, () => mpPfeil(svg, MP.wand, 4)), rolle = mpReihe(3, () => mpKurve(svg, MP.gelb));
            mpText(svg, 105, 290, 'Körper', { style: 'fill:#10302f' }); mpTitel(svg, 440, 50, 'außen schnell', MP.gelb); mpTitel(svg, 440, 326, 'dahinter fast still');
            let t = 0;
            return (dt, w) => {
                t += dt * w.v * .16;
                teile.forEach(p => { p.x = (p.x + dt * w.v * 42) % 660; const an = Math.max(0, 1 - Math.abs(p.x - 90) / 150); mpSetz(p.e, { cx: p.x - 10, cy: p.y - an * (p.y - 30) * .22 }); });
                tot.forEach(p => { p.x = (p.x + dt * w.v * 3) % 420; mpSetz(p.e, { cx: 200 + p.x, cy: p.y }); });
                oben.forEach((z, i) => z(185, 80 + i * 45, 14 + w.v * 13, 0)); unten.forEach((z, i) => z(185, 262 + i * 40, 5 + w.v * 1.2, 0));
                rolle.forEach((e, i) => { const a = (t + i / 3) % 1; mpSetz(e, { d: mpSpirale(165 + a * 440, 212 + a * 8, 6 + a * 34, t * 22 + i * 2, 1), opacity: a < .1 ? a * 10 : 1.15 - a * .9 }); });
                return [['Anströmung', mpDe(w.v, 1) + ' m/s'], ['Neben dem Körper', mpDe(w.v * 1.46, 1) + ' m/s'], ['Hinter dem Körper', 'fast still'], ['Wirbel oben dreht', 'rechtsherum']];
            };
        }
    },
    vor_wechsel: {
        regler: [{ ...vRegler(8, 3), min: .5 }],
        bau(svg) {
            mpKasten(svg, 0, 50, 640, 260, MP.wasser, { opacity: .45 });
            mpNeu(svg, 'path', { d: 'M70 130H92L122 146V214L92 230H70Z', fill: MP.hell });
            const W = mpReihe(8, () => mpKurve(svg, MP.gelb)), quer = mpPfeil(svg, MP.rot, 6), text = mpText(svg, 320, 342, '');
            mpTitel(svg, 20, 34, 'Rot: zieht Medium von der anderen Seite herüber', MP.rot);
            let ph = .3;
            return (dt, w) => {
                ph += dt * w.v * .075;
                const lage = i => { const a = ((ph + i / 2) % 1) + Math.floor(i / 2); return { a, waechst: a < .5, r: a < .5 ? 5 + a * 62 : 36, x: a < .5 ? 150 + a * 70 : 185 + (a - .5) * 190 }; };
                W.forEach((e, i) => { const l = lage(i), o = i % 2 === 0; mpSetz(e, { stroke: o ? MP.gelb : MP.blau, d: mpSpirale(l.x, o ? 140 : 220, l.r, ph * 30, o ? 1 : -1), opacity: Math.max(0, 1 - l.a * .24) }); });
                const o = lage(0), u = lage(1), akt = o.waechst ? o : u, k = Math.max(0, (akt.a - .22) / .28), z = o.waechst ? -1 : 1;
                quer(136, 180 - z * 34 * k, 0, z * 68 * k);
                text.textContent = (o.waechst ? 'Oberer' : 'Unterer') + ' Wirbel ' + (akt.a < .4 ? 'wächst' : 'wird abgeschnitten und löst sich');
                return [['Oben', o.waechst ? 'wächst' : 'treibt weg'], ['Unten', u.waechst ? 'wächst' : 'treibt weg'], ['Unterdruck', akt.a < .15 ? 'wechselt' : o.waechst ? 'oben' : 'unten'], ['Drehsinn', 'gegensinnig']];
            };
        }
    },
    vor_abstand: {
        regler: [{ ...vRegler(8, 3), min: .5 }, { id: 'd', name: 'Breite des Staukörpers', min: 15, max: 30, wert: 25, einheit: 'mm' }],
        bau(svg) {
            mpKasten(svg, 0, 40, 640, 220, MP.wasser, { opacity: .45 });
            const koerper = mpNeu(svg, 'path', { fill: MP.hell }), W = mpReihe(20, () => mpKurve(svg, MP.gelb)), tor = mpStrich(svg, MP.rot), p1 = mpPfeil(svg, MP.hell, 4), p2 = mpPfeil(svg, MP.hell, 4), blitz = mpPunkt(svg, 9, MP.rot);
            const ta = mpText(svg, 0, 300, 'Abstand'), tz = mpTitel(svg, 20, 340, '', MP.rot);
            mpText(svg, 560, 30, 'Zählstelle', { style: 'fill:' + MP.rot });
            let s = 0, zahl = 0;
            return (dt, w) => {
                const a = w.d / .2, px = a * 1.15, b = w.d * 1.15, alt = Math.floor(s); // Abstand gleichsinniger Wirbel d / St, 1 mm = 1,15 Einheiten
                s += dt * w.v * 34 / px; if (Math.floor(s) > alt) zahl++;
                const rest = s % 1;
                mpSetz(koerper, { d: `M40 ${150 - b / 2}H52L66 ${150 - b / 3}V${150 + b / 3}L52 ${150 + b / 2}H40Z` });
                // obere Wirbel laufen bei ganzzahligem s durch die Zählstelle x = 560
                W.forEach((e, i) => { const o = i % 2 === 0, x = 560 + (rest - Math.floor(i / 2) + 1 - (o ? 0 : .5)) * px; e.style.display = x > 95 && x < 625 ? '' : 'none'; mpSetz(e, { stroke: o ? MP.gelb : MP.blau, d: mpSpirale(x, 150 + (o ? -.14 : .14) * px, b * .55, s * 9, o ? 1 : -1) }); });
                mpSetz(tor, { x1: 560, x2: 560, y1: 40, y2: 260 }); mpSetz(blitz, { cx: 560, cy: 150 - .14 * px, opacity: Math.max(0, 1 - rest * 3) });
                p1(560 - px / 2, 278, px / 2, 0); p2(560 - px / 2, 278, -px / 2, 0); mpSetz(ta, { x: 560 - px / 2, y: 306 });
                tz.textContent = 'Gezählte Impulse: ' + zahl;
                const V = Math.PI / 4 * .01 * a / 1000;
                return [['Frequenz', mpDe(.2 * w.v / w.d * 1000, 1) + ' Hz'], ['Abstand der Wirbel', mpDe(a, 0) + ' mm'], ['Volumen je Impuls', mpDe(V * 1000, 2) + ' l'], ['K-Faktor', mpDe(1 / V, 0) + ' Imp./m³']];
            };
        }
    },
    vor_re: {
        regler: [{ ...vRegler(8, 2), min: .1 }, { id: 'e', name: 'Viskosität', min: 1, max: 100, wert: 1, einheit: 'mPa·s' }],
        bau(svg) {
            mpKasten(svg, 0, 20, 640, 200, MP.wasser, { opacity: .45 });
            const linien = mpReihe(6, () => mpKurve(svg, MP.hell, 2)), W = mpReihe(8, () => mpKurve(svg, MP.gelb));
            mpNeu(svg, 'path', { d: 'M80 96H94L112 106V134L94 144H80Z', fill: MP.hell });
            const X = r => 40 + 560 * (Math.log10(r) - 1) / 5; // 10 … 1 000 000
            mpKasten(svg, 40, 290, X(5000) - 40, 14, MP.rot, { opacity: .7 }); mpKasten(svg, X(5000), 290, X(10000) - X(5000), 14, MP.gelb); mpKasten(svg, X(10000), 290, 600 - X(10000), 14, MP.medium);
            const zeiger = mpNeu(svg, 'path', { fill: MP.hell });
            mpText(svg, 180, 334, 'keine Wirbel'); mpText(svg, 490, 334, 'K-Faktor konstant'); mpTitel(svg, 40, 256, 'Reynoldszahl');
            let t = 0;
            return (dt, w) => {
                t += dt * (.12 + w.v * .1);
                const Re = 50000 * w.v / w.e, an = Re >= 5000, x = X(Math.max(10, Re));
                W.forEach((e, i) => { const a = (t + i / 8) % 1; e.style.display = an ? '' : 'none'; mpSetz(e, { stroke: i % 2 ? MP.blau : MP.gelb, d: mpSpirale(140 + a * 480, i % 2 ? 138 : 102, 18, t * 26, i % 2 ? -1 : 1), opacity: Math.min(1, a * 8) * (1.1 - a) * (Re < 1e4 ? .55 : 1) }); });
                linien.forEach((e, i) => { const y0 = [40, 66, 92, 148, 174, 200][i], z = i < 3 ? -1 : 1, nah = [6, 14, 20, 20, 14, 6][i]; e.setAttribute('stroke-dasharray', '14 9'); e.setAttribute('stroke-dashoffset', -t * 230 % 23); e.setAttribute('d', mpLinie(mpReihe(65, j => { const X0 = j * 10; return [X0, y0 + z * nah * mpGlocke(X0, 100, an ? 60 : 110)]; }))); e.style.opacity = an ? .35 : .8; });
                mpSetz(zeiger, { d: `M${x} 288l-9 -16h18Z` });
                return [['Reynoldszahl', (Math.round(Re / 10) * 10).toLocaleString('de-DE')], ['Wirbel', an ? 'regelmäßig' : 'keine'], ['Signal', !an ? 'keins' : w.v < .38 ? 'zu schwach' : 'stark genug'], ['Messwert', !an || w.v < .38 ? 'nicht möglich' : Re < 1e4 ? 'eingeschränkt' : 'gültig']];
            };
        }
    },
    /* ---------- Thermisch ---------- */
    th_teilchen: {
        regler: [{ id: 'r', name: 'Dichte des Gases', min: .5, max: 6, step: .1, n: 1, wert: 1.2, einheit: 'kg/m³' }, { ...vRegler(20, 10, .5), min: .5 }],
        bau(svg) {
            mpKasten(svg, 0, 20, 640, 290, MP.dunkel); mpKasten(svg, 190, 296, 260, 22, MP.rot, { rx: 6 }); mpText(svg, 320, 346, 'beheizter Fühler', { style: 'fill:' + MP.rot });
            const T = mpReihe(130, i => ({ x: (Math.abs(Math.sin(i * 12.9)) * 43758 % 1) * 660, y: 30 + (Math.abs(Math.sin(i * 78.2)) * 43758 % 1) * 250, vy: 40 + (i * .3247 % 1) * 70, z: i % 2 ? 1 : -1, w: 0, e: mpPunkt(svg, 4.5, MP.hell) }));
            return (dt, w) => {
                T.forEach((p, i) => {
                    p.x += dt * w.v * 16; p.y += dt * p.vy * p.z;
                    if (p.x > 650) { p.x -= 660; p.w = 0; }
                    if (p.y > 290) { p.z = -1; p.y = 290; if (p.x > 186 && p.x < 454) p.w = 1; } if (p.y < 28) { p.z = 1; p.y = 28; }
                    p.e.style.display = i < w.r * 21 ? '' : 'none'; mpSetz(p.e, { cx: p.x, cy: p.y, fill: p.w ? MP.rot : MP.hell, r: p.w ? 5.5 : 4.5 });
                });
                const G = w.r * w.v;
                return [['Massestrom je Fläche', mpDe(G, 1) + ' kg/(s·m²)'], ['Nötige Heizleistung', mpDe(100 * (.25 + .75 * Math.sqrt(G / 120)), 0) + ' %'], ['Teilchen im Raum', w.r < 2 ? 'wenige' : w.r < 4 ? 'mehr' : 'viele'], ['Nachschub', w.v < 6 ? 'langsam' : w.v < 14 ? 'mittel' : 'schnell']];
            };
        }
    },
    th_schicht: {
        regler: [{ id: 'q', name: 'Massedurchfluss', min: 5, max: 100, wert: 25, einheit: '%' }],
        bau(svg) {
            mpKasten(svg, 0, 20, 640, 280, MP.dunkel);
            const def = mpNeu(svg, 'linearGradient', { id: 'mpWarm', x1: 0, x2: 0, y1: 1, y2: 0 }); [[0, .95], [1, .12]].forEach(([o, a]) => mpNeu(def, 'stop', { offset: o, 'stop-color': MP.rot, 'stop-opacity': a }));
            const schicht = mpNeu(svg, 'path', { fill: 'url(#mpWarm)' }), rand = mpKurve(svg, MP.rot, 2), T = mpReihe(40, i => ({ x: (i * .7549 % 1) * 660, y: 30 + (i * .5698 % 1) * 262, e: mpPunkt(svg, 4, MP.hell) }));
            mpKasten(svg, 80, 300, 480, 18, MP.rot, { rx: 4 }); const P = mpReihe(6, () => mpPfeil(svg, MP.gelb, 5));
            mpTitel(svg, 20, 48, 'Gelb: abgeführte Wärme', MP.gelb); mpText(svg, 320, 346, 'heiße Oberfläche', { style: 'fill:' + MP.rot });
            return (dt, w) => {
                const q = w.q / 100, d = x => 26 * Math.sqrt(Math.max(0, x - 80) / 480 / q);
                const k = mpReihe(49, i => [80 + i * 10, 300 - d(80 + i * 10)]);
                schicht.setAttribute('d', mpLinie([...k, [560, 300], [80, 300]]) + 'Z'); rand.setAttribute('d', mpLinie(k));
                T.forEach(p => { const h = 300 - p.y, b = p.x > 80 && p.x < 560 ? Math.min(1, h / (d(p.x) + 1)) : 1; p.x = (p.x + dt * (25 + q * 190) * (.15 + .85 * b)) % 660; mpSetz(p.e, { cx: p.x - 10, cy: p.y, fill: b < .9 ? MP.gelb : MP.hell }); });
                P.forEach((z, i) => z(130 + i * 78, 296, 0, -14 - 74 * Math.sqrt(q)));
                return [['Dicke der Schicht', mpDe(100 / Math.sqrt(q), 0) + ' %'], ['Abgeführte Wärme', mpDe(100 * Math.sqrt(q), 0) + ' %'], ['Vierfacher Durchfluss', 'doppelte Wärme']];
            };
        }
    },
    th_regel: {
        regler: [{ id: 'q', name: 'Höherer Durchfluss', min: 20, max: 100, wert: 80, einheit: '%' }],
        bau(svg) {
            const spur = [['Durchfluss', MP.blau, 100, 60], ['Übertemperatur', MP.hell, 210, 60], ['Heizleistung', MP.rot, 320, 60]].map(([n, f, y]) => { mpNeu(svg, 'line', { x1: 200, x2: 620, y1: y, y2: y, stroke: MP.wand, opacity: .5 }); mpTitel(svg, 14, y - 28, n, f); return { y, p: mpPunkt(svg, 6, f), e: mpKurve(svg, f), d: [] }; });
            let t = 0, T = 1, I = .585, rest = 0;
            const schritt = (h, q) => { const e = 1 - T; I = Math.max(0, I + 5 * e * h); const P = Math.max(0, Math.min(1.6, I + 4 * e)); T += (P - (.25 + .75 * Math.sqrt(q)) * T) / .5 * h; return P; };
            return (dt, w) => {
                rest += spur[0].d.length ? dt : 7; let P = null; const q = () => t % 8 < 4 ? w.q / 100 : .2;
                while (rest > .02) { rest -= .02; t += .02; P = schritt(.02, q()); [q(), T, P].forEach((x, i) => { spur[i].d.push(x); if (spur[i].d.length > 420) spur[i].d.shift(); }); }
                if (spur[0].d.length < 2) rest = 0;
                const h = [x => x * 70, x => 35 + (x - 1) * 160, x => x * 55];
                spur.forEach((s, i) => { const n = s.d.length; s.e.setAttribute('d', mpLinie(s.d.map((x, j) => [620 - (n - 1 - j), s.y - h[i](x)]))); mpSetz(s.p, { cx: 620, cy: s.y - h[i](s.d[n - 1]) }); });
                P = spur[2].d[spur[2].d.length - 1];
                return [['Durchfluss', mpDe(q() * 100, 0) + ' %'], ['Übertemperatur', mpDe(40 * T, 1) + ' K'], ['Heizleistung', mpDe(P * 100, 0) + ' %'], ['Regler', T < .995 ? 'heizt nach' : T > 1.005 ? 'nimmt zurück' : 'ausgeregelt']];
            };
        }
    },
    th_gas: {
        regler: [{ id: 'g', name: 'Gas, das wirklich strömt', wahl: [['luft', 'Luft'], ['co2', 'Kohlendioxid'], ['ch4', 'Methan'], ['he', 'Helium'], ['h2', 'Wasserstoff']] }],
        bau(svg) {
            // Stoffwerte bei 20 °C: Wärmeleitfähigkeit W/(m·K), Viskosität µPa·s, Prandtl-Zahl. Strömungsanteil ~ λ · Pr^(1/3) · η^(−1/2)
            const G = { luft: [.0259, 18.2, .71], co2: [.0162, 14.7, .77], ch4: [.0332, 11, .73], he: [.151, 19.6, .67], h2: [.182, 8.8, .69] }, k = ([l, e, p]) => l * Math.cbrt(p) / Math.sqrt(e);
            mpKasten(svg, 0, 20, 640, 150, MP.dunkel);
            const T = mpReihe(44, i => ({ x: (i * .7549 % 1) * 660, y: 32 + (i * .5698 % 1) * 126, e: mpPunkt(svg, 4.5, MP.hell) })), hof = mpNeu(svg, 'ellipse', { cy: 95, fill: MP.rot, opacity: .3 });
            mpPunkt(svg, 15, MP.rot).setAttribute('cx', 200); svg.lastChild.setAttribute('cy', 95);
            mpTitel(svg, 20, 208, 'Kühlwirkung bei gleichem Massestrom'); mpTitel(svg, 20, 246, 'Luft', MP.hell); mpKasten(svg, 170, 230, 40, 20, MP.hell);
            const name = mpTitel(svg, 20, 294, '', MP.gelb), balken = mpKasten(svg, 170, 278, 40, 20, MP.gelb); let b = 40;
            return (dt, w) => {
                const g = G[w.g], v = k(g) / k(G.luft); b += (40 * v - b) * Math.min(1, dt * 6 + (dt ? 0 : 1));
                T.forEach(p => { p.x = (p.x + dt * 95) % 660; const x = p.x - 10, nah = x > 200 && x < 200 + 60 + 26 * v && Math.abs(p.y - 95) < 24; mpSetz(p.e, { cx: x, cy: p.y, fill: nah ? MP.rot : MP.hell }); });
                mpSetz(hof, { cx: 212 + 7 * v, rx: 26 + 9 * v, ry: 22 + v * 3 }); mpSetz(balken, { width: b });
                name.textContent = { luft: 'Luft', co2: 'CO₂', ch4: 'Methan', he: 'Helium', h2: 'Wasserstoff' }[w.g];
                return [['Wärmeleitfähigkeit', mpDe(g[0] * 1000, 0) + ' mW/(m·K)'], ['Kühlwirkung zu Luft', 'etwa ' + mpDe(v, 1) + '-fach'], ['Auf Luft eingestellt', w.g === 'luft' ? 'zeigt richtig an' : v < 1 ? 'zeigt zu wenig an' : 'zeigt zu viel an'], ['Anzeige etwa', v > 3 ? 'über dem Messbereich' : mpDe(v * v, 1) + '-fach']];
            };
        }
    },
    /* ---------- Ultraschall-Durchfluss ---------- */
    usd_mitnahme: {
        regler: [vRegler(5, 3)],
        bau(svg) {
            mpKasten(svg, 0, 40, 640, 240, MP.wasser, { opacity: .45 });
            mpKasten(mpNeu(svg, 'clipPath', { id: 'mpStrom' }), 0, 40, 640, 240, '#000'); const rg = mpNeu(svg, 'g', { 'clip-path': 'url(#mpStrom)' });
            const ringe = mpReihe(3, i => mpNeu(rg, 'circle', { fill: 'none', stroke: MP.gelb, 'stroke-width': 5 - i })), T = mpTeilchen(svg, 30, 50, 270, 3, MP.wand), S = [[80, 'gegen'], [560, 'mit']].map(([x, n]) => { mpText(svg, x === 80 ? 95 : 545, 312, n + ' Strömung'); return mpKasten(svg, x - 8, 130, 16, 60, MP.hell, { rx: 4 }); });
            mpPunkt(svg, 8, MP.gelb).setAttribute('cx', 320); svg.lastChild.setAttribute('cy', 160); mpText(svg, 320, 30, 'Schallquelle', { style: 'fill:' + MP.gelb });
            const fluss = mpPfeil(svg, MP.blau, 5); let t = 0;
            return (dt, w) => {
                const v = w.v * 11, c = 105; t += dt; if (t > 240 / (c - v) + .6) t = 0;
                mpLauf(T, dt * v); T.forEach(p => mpSetz(p.e, { cx: p.x, cy: p.y }));
                ringe.forEach((e, i) => { const r = Math.max(0, c * t - i * 11); mpSetz(e, { cx: 320 + v * t, cy: 160, r, opacity: r > 0 && r < 320 ? (1 - i * .3) * (1 - r / 420) : 0 }); });
                S.forEach((e, i) => { const an = i ? 240 / (c + v) : 240 / (c - v); e.setAttribute('fill', t > an && t < an + .5 ? MP.rot : MP.hell); });
                fluss(270, 255, w.v * 24, 0);
                const L = 1e5, a = L / (1480 + w.v), b = L / (1480 - w.v);
                return [['100 mm mit Strömung', mpDe(a, 2) + ' µs'], ['100 mm dagegen', mpDe(b, 2) + ' µs'], ['Unterschied', mpDe((b - a) * 1000, 0) + ' ns'], ['Anteil an der Laufzeit', mpDe((b - a) / a * 100, 2) + ' %']];
            };
        }
    },
    usd_winkel: {
        regler: [{ id: 'a', name: 'Winkel zur Rohrachse', min: 30, max: 90, wert: 45, einheit: '°' }, vRegler(5, 2)],
        bau(svg) {
            mpRohr(svg, 82, 268); const weg = mpStrich(svg, MP.gelb, '6 6'), fluss = mpPfeil(svg, MP.blau, 6), anteil = mpPfeil(svg, MP.rot, 7), lot = mpStrich(svg, MP.wand, '3 5'), bogen = mpKurve(svg, MP.hell, 2), puls = mpPunkt(svg, 8, MP.gelb), S = mpReihe(2, () => mpNeu(svg, 'circle', { r: 13, fill: MP.hell })), ta = mpText(svg, 0, 0, 'α');
            mpTitel(svg, 20, 40, 'Strömung v', MP.blau); mpTitel(svg, 220, 40, 'Anteil auf dem Schallweg', MP.rot);
            let s = 0;
            return (dt, w) => {
                const a = w.a * Math.PI / 180, c = Math.cos(a), si = Math.sin(a), h = 93, x = h * c / si, l = w.v * 30;
                s = (s + dt * .4) % 2; const k = s < 1 ? s : 2 - s;
                mpSetz(weg, { x1: 320 - x, y1: 175 + h, x2: 320 + x, y2: 175 - h }); mpSetz(S[0], { cx: 320 - x, cy: 281 }); mpSetz(S[1], { cx: 320 + x, cy: 69 });
                fluss(320, 175, l, 0); anteil(320, 175, l * c * c, -l * c * si); mpSetz(lot, { x1: 320 + l, y1: 175, x2: 320 + l * c * c, y2: 175 - l * c * si });
                bogen.setAttribute('d', mpLinie(mpReihe(12, i => { const b = a * i / 11; return [320 - x + 48 * Math.cos(b), 264 - 48 * Math.sin(b)]; }))); mpSetz(ta, { x: 320 - x + 66 * Math.cos(a / 2), y: 266 - 62 * Math.sin(a / 2) });
                mpSetz(puls, { cx: 320 - x + 2 * x * k, cy: 175 + h - 2 * h * k });
                return [['Schallweg', mpDe(100 / si, 1) + ' mm'], ['Anteil v · cos α', mpDe(w.v * c, 2) + ' m/s'], ['Laufzeitunterschied', mpDe(2 * .1 * w.v * c / si / 1480 ** 2 * 1e9, 0) + ' ns'], ['Laufzeit', mpDe(.1 / si / 1480 * 1e6, 1) + ' µs']];
            };
        }
    },
    usd_beide: {
        regler: [{ id: 'T', name: 'Wassertemperatur', min: 0, max: 80, wert: 30, einheit: '°C' }, vRegler(5, 2)],
        bau(svg) {
            const bahn = [[100, 'mit der Strömung', MP.gelb], [200, 'gegen die Strömung', MP.blau]].map(([y, n, f]) => { mpTitel(svg, 40, y - 30, n, f); mpNeu(svg, 'line', { x1: 40, x2: 520, y1: y, y2: y, stroke: MP.wand, 'stroke-width': 3 }); [32, 520].forEach(x => mpKasten(svg, x, y - 14, 10, 28, MP.hell, { rx: 3 })); return { y, p: mpPunkt(svg, 9, f), t: mpTitel(svg, 430, y - 30, '', f) }; });
            mpTitel(svg, 40, 262, 'Aus zwei Zeiten', MP.hell); mpTitel(svg, 40, 318, 'Aus nur einer Zeit', MP.rot);
            mpNeu(svg, 'line', { x1: 400, x2: 400, y1: 240, y2: 336, stroke: MP.wand, 'stroke-width': 2 }); const gut = mpKasten(svg, 400, 248, 0, 18, MP.hell), falsch = mpKasten(svg, 400, 304, 0, 18, MP.rot);
            const L = .1 * Math.SQRT2, cos = Math.SQRT1_2; let t = 0;
            return (dt, w) => {
                const c = C_WASSER(w.T), vz = w.v * cos, t1 = L / (c + vz), t2 = L / (c - vz), tempo = [c / 1480 * (1 + w.v * .07), c / 1480 * (1 - w.v * .07)]; // im Bild übertrieben
                t = t + dt * .55; if (t * tempo[1] > 1.25) t = 0;
                bahn.forEach((b, i) => { const k = Math.min(1, t * tempo[i]); mpSetz(b.p, { cx: 42 + 478 * k, cy: b.y }); b.t.textContent = mpDe((i ? t2 : t1) * 1e6, 2) + ' µs'; });
                const v2 = L / (2 * cos) * (1 / t1 - 1 / t2), v1 = (L / t1 - C_WASSER(20)) / cos, balken = (e, v) => { const b = Math.max(-190, Math.min(220, v * 2.2)); mpSetz(e, { x: b < 0 ? 400 + b : 400, width: Math.abs(b) }); };
                balken(gut, v2); balken(falsch, v1);
                return [['Schallgeschwindigkeit', mpDe(c, 0) + ' m/s'], ['Unterschied', mpDe((t2 - t1) * 1e9, 0) + ' ns'], ['v aus beiden Zeiten', mpDe(v2, 2) + ' m/s'], ['v aus einer Zeit', mpDe(v1, 1) + ' m/s']];
            };
        }
    },
    usd_profil: {
        regler: [{ id: 'p', name: 'Strömung', wahl: [['t', 'turbulent (üblich)'], ['l', 'laminar (zäh, langsam)']] }],
        bau(svg) {
            mpRohr(svg, 82, 288); const T = mpReihe(46, i => ({ x: (i * .7549 % 1) * 660, r: ((i * .5698) % 1) * 2 - 1, e: mpPunkt(svg, 4, MP.hell) })), kurve = mpKurve(svg, MP.gelb), P = mpReihe(7, () => mpPfeil(svg, MP.gelb, 3)), mittel = mpStrich(svg, MP.rot), basis = mpStrich(svg, MP.hell, '2 5'), weg = mpStrich(svg, MP.blau, '6 6');
            mpTitel(svg, 20, 40, 'Strömungsprofil', MP.gelb); mpTitel(svg, 210, 40, 'Mittel im Rohr', MP.rot); mpTitel(svg, 420, 40, 'Schallweg', MP.blau);
            return (dt, w) => {
                const lam = w.p === 'l', f = r => lam ? 2 * (1 - r * r) : 1.2245 * Math.max(0, 1 - Math.abs(r)) ** (1 / 7), y = r => 185 + r * 98, X = 120, s = 95;
                T.forEach(p => { p.x = (p.x + dt * 70 * f(p.r)) % 660; mpSetz(p.e, { cx: p.x - 10, cy: y(p.r * .96) }); });
                kurve.setAttribute('d', mpLinie(mpReihe(81, i => { const r = Math.sin((i / 40 - 1) * Math.PI / 2); return [X + s * f(r), y(r)]; }))); P.forEach((z, i) => { const r = (i - 3) / 3.6; z(X, y(r), s * f(r) - 4, 0); });
                mpSetz(mittel, { x1: X + s, x2: X + s, y1: 87, y2: 283 }); mpSetz(basis, { x1: X, x2: X, y1: 87, y2: 283 }); mpSetz(weg, { x1: 380, y1: 283, x2: 576, y2: 87 });
                return [['Mittel im Rohr', '1,00 m/s'], ['In der Rohrmitte', lam ? '2,00 m/s' : '1,22 m/s'], ['Mittel auf dem Schallweg', lam ? '1,33 m/s' : '1,07 m/s'], ['Profilfaktor', lam ? '0,75' : '0,93']];
            };
        }
    },
});

// Welle an einer Grenze. Höhe ~ Wurzel der Leistung: Auftreffen = Reflexion + Durchgang
function mpGrenze(regler, namen, werte) { // werte(w) → { r: Reflexionsfaktor, l: Wellenlänge rechts zu links, farbe, anzeigen }
    return { regler, bau(svg) {
        const rechts = mpKasten(svg, 320, 20, 320, 324, MP.wasser); mpKasten(svg, 0, 20, 320, 324, MP.dunkel); mpNeu(svg, 'line', { x1: 320, x2: 320, y1: 20, y2: 344, stroke: MP.hell, 'stroke-width': 3 });
        const K = [MP.gelb, MP.rot, MP.blau].map(f => mpKurve(svg, f, 3)), P = [MP.gelb, MP.rot, MP.blau].map(f => mpPfeil(svg, f, 4));
        mpTitel(svg, 16, 48, namen[0], MP.gelb); mpTitel(svg, 16, 206, 'zurück', MP.rot); mpTitel(svg, 336, 48, 'läuft weiter', MP.blau);
        const rand = mpTitel(svg, 336, 334, '', MP.hell); let t = 0;
        return (dt, w) => {
            t += dt * 3.2;
            const o = werte(w), k = Math.PI * 2 / 70, d = Math.sqrt(1 - o.r * o.r), kr = k / o.l;
            rand.textContent = o.name || ''; mpSetz(rechts, { opacity: o.dicht || .7 });
            K[0].setAttribute('d', mpLinie(mpReihe(161, i => [i * 2, 120 - 48 * Math.sin(k * (i * 2 - 320) - t)])));
            K[1].setAttribute('d', mpLinie(mpReihe(161, i => [i * 2, 276 - 48 * o.r * Math.sin(k * (320 - i * 2) - t)])));
            K[2].setAttribute('d', mpLinie(mpReihe(321, i => [320 + i, 120 - 48 * d * Math.sin(kr * i - t)])));
            P[0](170, 42, 50, 0); P[1](150, 200, -50, 0); P[2](480, 42, d > .1 ? 50 : 0, 0);
            return o.anzeigen;
        };
    } };
}
const mpProzent = x => x > .9995 ? 'über 99,9 %' : x > .995 ? mpDe(x * 100, 1) + ' %' : x < .0005 ? 'unter 0,1 %' : mpDe(x * 100, x < .1 ? 1 : 0) + ' %';
const dkRegler = (max, wert, min = 1.4) => ({ id: 'dk', name: 'DK-Wert des Mediums', min, max, step: .1, n: 1, wert, einheit: '' });
// Behälter schmal links, Entfernung nach unten, daneben die Echokurve im selben Maßstab
function mpSondentank(svg, m, laenge) {
    const y0 = 50, u = y0 + m * laenge;
    mpNeu(svg, 'path', { d: `M30 ${y0}V${u + 6}H190V${y0}`, fill: 'none', stroke: MP.wand, 'stroke-width': 5 }); mpNeu(svg, 'line', { x1: 110, x2: 110, y1: y0 - 14, y2: u, stroke: MP.hell, 'stroke-width': 6 });
    mpNeu(svg, 'line', { x1: 250, x2: 250, y1: y0, y2: 352, stroke: MP.wand, 'stroke-width': 2 }); mpTitel(svg, 250, 32, 'Echokurve');
    const kurve = mpKurve(svg, MP.gelb, 3);
    return { y0, u, zeichne: s => kurve.setAttribute('d', mpLinie(mpReihe(303, i => [252 + s.reduce((a, [l, h, b]) => a + h * mpGlocke(y0 + i, l, b), 0), y0 + i]))) };
}

Object.assign(PRINZIPIEN, {
    /* ---------- Radar ---------- */
    rad_grenze: mpGrenze([dkRegler(80, 2.2)], ['Radarwelle'], w => {
        const n = Math.sqrt(w.dk), r = (n - 1) / (n + 1);
        return { r: -r, l: 1 / n, dicht: .35 + .4 * n / 9, anzeigen: [['Reflektierte Leistung', mpProzent(r * r)], ['Dringt ein', mpProzent(1 - r * r)], ['Tempo im Medium', mpDe(100 / n, 0) + ' % von c'], ['Wellenlänge (80 GHz)', mpDe(3.75 / n, 2) + ' mm']] };
    }),
    rad_fmcw: {
        regler: [{ id: 'D', name: 'Abstand', min: .5, max: 20, step: .25, n: 2, wert: 10, einheit: 'm' }],
        bau(svg) {
            mpAchse(svg, 40, 210, 580, 165); mpTitel(svg, 40, 30, 'Frequenz: gesendet', MP.gelb); mpTitel(svg, 300, 30, 'empfangen', MP.blau); mpTitel(svg, 540, 234, 'Zeit');
            const K = [MP.gelb, MP.blau].map(f => mpKurve(svg, f)), jetzt = mpStrich(svg, MP.wand), df = mpPfeil(svg, MP.rot, 5), t0 = mpTitel(svg, 0, 0, 'Δf', MP.rot);
            mpTitel(svg, 40, 262, 'Differenzsignal', MP.rot); const S = mpKurve(svg, MP.rot, 3); let s = 0;
            return (dt, w) => {
                s = (s + dt * 60) % 190; const T = 190, v = w.D * 3, H = 140, saege = x => ((x % T) + T) % T / T * H; // Zeitversatz im Bild stark vergrößert
                K.forEach((e, j) => e.setAttribute('d', [0, 1, 2, 3].map(i => { const a = i * T + (j ? v - T : 0), x1 = Math.max(0, a), x2 = Math.min(570, a + T); return x2 > x1 ? `M${40 + x1} ${204 - (x1 - a) / T * H}L${40 + x2} ${204 - (x2 - a) / T * H}` : ''; }).join('')));
                const x = T + Math.max(v + 4, s), y1 = 204 - saege(x - v), y2 = 204 - saege(x);
                mpSetz(jetzt, { x1: 40 + x, x2: 40 + x, y1: 50, y2: 210 }); df(40 + x, y1, 0, y2 - y1); mpSetz(t0, { x: 50 + x, y: (y1 + y2) / 2 + 18 });
                S.setAttribute('d', mpLinie(mpReihe(291, i => [40 + i * 2, 306 - 26 * Math.sin(i * 2 * w.D * .026 - s * .2 * Math.min(1, w.D / 5))])));
                const lz = 2 * w.D / .299792; // ns
                return [['Laufzeit', mpDe(lz, 1) + ' ns'], ['Differenz Δf', mpDe(2 * lz, 1) + ' kHz'], ['Abstand aus Δf', mpDe(lz * .299792 / 2, 2) + ' m'], ['Je Meter', '13,3 kHz']];
            };
        }
    },
    rad_vergleich: {
        regler: [{ id: 'D', name: 'Abstand', min: 1, max: 10, step: .5, n: 1, wert: 6, einheit: 'm' }],
        bau(svg) {
            const T = 5, c = 130, seite = [0, 325].map((x, i) => { // Bildmaßstab: 17 Einheiten = 1 m
                mpTitel(svg, x + 14, 26, i ? 'FMCW: Dauerwelle' : 'Puls: Time of Flight', MP.hell);
                mpKasten(svg, x + 14, 44, 96, 186, MP.dunkel); mpNeu(svg, 'path', { d: `M${x + 42} 40H${x + 82}L${x + 92} 56H${x + 32}Z`, fill: MP.hell });
                return { x, med: mpKasten(svg, x + 14, 0, 96, 0, MP.wasser), ab: mpKurve(svg, MP.gelb, i ? 2.5 : 5), auf: mpKurve(svg, MP.blau, i ? 2.5 : 5) };
            });
            mpNeu(svg, 'line', { x1: 320, x2: 320, y1: 14, y2: 350, stroke: MP.wand, opacity: .5 });
            [0, 325].forEach((x, i) => { mpAchse(svg, x + 130, 210, 176, 140); mpTitel(svg, x + 130, 60, i ? 'Frequenz' : 'Signal'); mpText(svg, x + 306, 230, 'Zeit', { 'text-anchor': 'end', class: 'leise' }); });
            const p = [MP.gelb, MP.blau].map(f => mpKurve(svg, f, 3)), q = [MP.gelb, MP.blau].map(f => mpKurve(svg, f, 3)), zeit = [mpPfeil(svg, MP.rot, 4), mpPfeil(svg, MP.rot, 4)], df = [mpPfeil(svg, MP.rot, 4), mpPfeil(svg, MP.rot, 4)];
            const tz = mpText(svg, 0, 0, 'Δt', { style: 'fill:' + MP.rot }), tf = mpTitel(svg, 0, 0, 'Δf', MP.rot);
            mpTitel(svg, 14, 290, 'misst die Zeit'); mpTitel(svg, 14, 322, 'zwischen zwei Pulsen'); mpTitel(svg, 339, 290, 'misst den Unterschied'); mpTitel(svg, 339, 322, 'zweier Frequenzen');
            let t = 0;
            return (dt, w) => {
                t += dt; const y0 = 58, y = y0 + w.D * 14, h = y - y0, lz = 2 * h / c, X = s => 130 + 176 * Math.min(1, s / T), s = t % T;
                seite.forEach(e => mpSetz(e.med, { y, height: 230 - y }));
                // links: ein kurzer Puls hin und zurück
                const bogen = (yy, z) => `M36 ${yy - z * 4}Q62 ${yy + z * 7} 88 ${yy - z * 4}`;
                seite[0].ab.setAttribute('d', s * c < h ? bogen(y0 + s * c, 1) : ''); seite[0].auf.setAttribute('d', s * c >= h && s < lz ? bogen(y - (s * c - h), -1) : '');
                const zacke = (von, bis, mitte, hoch) => mpLinie(mpReihe(89, i => { const z = von + (bis - von) * i / 88; return [X(z), 208 - hoch * mpGlocke(z, mitte, .13)]; }));
                p[0].setAttribute('d', s > .02 ? zacke(0, Math.min(s, lz / 2 + .2), .2, 100) : ''); p[1].setAttribute('d', s > lz / 2 + .2 ? zacke(lz / 2 + .2, s, lz + .2, 62) : '');
                const da = s > lz + .2, xa = X(.2), xb = X(lz + .2); zeit[0]((xa + xb) / 2, 96, da ? (xb - xa) / 2 : 0, 0); zeit[1]((xa + xb) / 2, 96, da ? (xa - xb) / 2 : 0, 0); mpSetz(tz, { x: (xa + xb) / 2, y: 86 }); tz.style.opacity = da ? 1 : 0;
                // rechts: Dauerwelle, deren Frequenz steigt. Was in der Tiefe ankommt, wurde früher mit niedrigerer Frequenz gesendet
                const fr = z => .8 + .75 * (((z % T) + T) % T), ph = z => { const n = Math.floor(z / T), r = z - n * T; return 2 * Math.PI * (n * (.8 * T + .375 * T * T) + .8 * r + .375 * r * r); };
                const welle = (mx, lauf) => mpLinie(mpReihe(Math.max(2, Math.round(h / 1.5)), i => { const yy = y0 + i * 1.5; return [mx + 15 * Math.sin(ph(t + 50 - lauf(yy))), yy]; }));
                seite[1].ab.setAttribute('d', welle(367, yy => (yy - y0) / c)); seite[1].auf.setAttribute('d', welle(407, yy => (2 * h - (yy - y0)) / c));
                const Y = g => 208 - (g - .8) * 30, linie = v => { let d = '', an = false; for (let i = 0; i <= 88; i++) { const z = i / 88 * T; if (z > s) break; const g = fr(z - v), neu = i && g < fr(z - v - T / 88); d += (an && !neu ? 'L' : 'M') + (325 + X(z)).toFixed(1) + ' ' + Y(g).toFixed(1); an = true; } return d; };
                q[0].setAttribute('d', linie(0)); q[1].setAttribute('d', linie(lz));
                const gut = s > lz + .1, xf = 325 + X(s), a = Y(fr(s)), b = Y(fr(s - lz)), m = (a + b) / 2; df[0](xf, m, 0, gut ? a - m : 0); df[1](xf, m, 0, gut ? b - m : 0); mpSetz(tf, { x: xf - 34, y: a + 2 }); tf.style.opacity = gut ? 1 : 0;
                const ns = 2 * w.D / .299792;
                return [['Puls: Laufzeit Δt', mpDe(ns, 1) + ' ns'], ['Abstand aus Δt', mpDe(ns * .299792 / 2, 2) + ' m'], ['FMCW: Differenz Δf', mpDe(2 * ns, 1) + ' kHz'], ['Abstand aus Δf', mpDe(2 * ns / 2 * .299792 / 2, 2) + ' m']];
            };
        }
    },
    rad_strahl: {
        regler: [{ id: 'f', name: 'Frequenz', wahl: [['80', '80 GHz'], ['26', '26 GHz'], ['6', '6 GHz']] }, { id: 'd', name: 'Durchmesser der Antenne', min: 40, max: 200, step: 5, wert: 80, einheit: 'mm' }],
        bau(svg) {
            const kegel = mpNeu(svg, 'path', { fill: MP.gelb, opacity: .2 }), bogen = mpReihe(5, () => mpKurve(svg, MP.gelb, 3)), ant = mpNeu(svg, 'path', { fill: MP.hell }), einbau = mpKasten(svg, 372, 190, 60, 12, MP.wand), boden = mpNeu(svg, 'line', { x1: 60, x2: 580, y1: 334, y2: 334, stroke: MP.wand, 'stroke-width': 6 }), fleck = mpNeu(svg, 'line', { y1: 334, y2: 334, stroke: MP.rot, 'stroke-width': 7 });
            mpTitel(svg, 442, 202, 'Einbau'); mpTitel(svg, 20, 34, '10 m bis zum Boden'); mpTitel(svg, 20, 312, 'Rot: Strahlfleck', MP.rot); let s = 0;
            return (dt, w) => {
                s = (s + dt * 70) % 56;
                const l = 299.792 / w.f, a = 70 * l / w.d, tan = Math.tan(a / 2 * Math.PI / 180), b = Math.max(8, w.d * .14), H = 290, y0 = 44;
                mpSetz(ant, { d: `M${320 - b * .5} 14H${320 + b * .5}L${320 + b} ${y0}H${320 - b}Z` }); mpSetz(kegel, { d: `M${320 - b} ${y0}L${320 - b - H * tan} 331H${320 + b + H * tan}L${320 + b} ${y0}Z` });
                bogen.forEach((e, i) => { const y = s + i * 56, h = b + y * tan, d = y * (1 / Math.cos(Math.atan(tan)) - 1) * .8; mpSetz(e, { d: y > H - 4 ? '' : `M${320 - h} ${y0 + y - d}Q320 ${y0 + y + d} ${320 + h} ${y0 + y - d}`, opacity: .9 - y / H * .55 }); });
                mpSetz(fleck, { x1: 320 - b - H * tan, x2: 320 + b + H * tan });
                const trifft = 320 + b + (190 - y0) * tan > 372; einbau.setAttribute('fill', trifft ? MP.rot : MP.wand);
                return [['Wellenlänge', mpDe(l, 1) + ' mm'], ['Öffnungswinkel', 'etwa ' + mpDe(a, 0) + '°'], ['Fleck in 10 m', mpDe(20 * tan, 1) + ' m'], ['Einbau', trifft ? 'stört' : 'liegt außerhalb']];
            };
        }
    },
    gas_tempo: {
        regler: [{ id: 'g', name: 'Gas über dem Medium', wahl: [['2.1', 'Sattdampf 10 bar, 180 °C'], ['3.9', 'Sattdampf 20 bar, 212 °C'], ['9.2', 'Sattdampf 50 bar, 264 °C'], ['1.2', 'Luft 50 bar, 20 °C'], ['0.22', 'Luft 10 bar, 20 °C']] }],
        bau(svg) {
            const L = [[190, 'gedacht: Vakuum', MP.hell], [450, 'wirklich: im Gas', MP.gelb]].map(([x, n, f]) => { mpText(svg, x, 30, n, { style: 'fill:' + f }); mpKasten(svg, x - 60, 46, 120, 200, MP.dunkel); mpKasten(svg, x - 60, 246, 120, 90, MP.wasser); return { x, p: mpKurve(svg, f, 5), f }; });
            const falsch = mpStrich(svg, MP.rot), tx = mpTitel(svg, 520, 0, 'angezeigt', MP.rot); mpTitel(svg, 520, 244, 'wirklich', MP.hell); let t = 0;
            return (dt, w) => {
                const e = +w.g / 100, q = 1 + e * 4; t += dt * 110; if (t > 400 * q + 50) t = 0; // Verzögerung im Bild vierfach
                L.forEach((l, i) => { const s = Math.min(400, t / (i ? q : 1)), y = s < 200 ? 46 + s : 446 - s, z = s < 200 ? 1 : -1; mpSetz(l.p, { d: `M${l.x - 34} ${y - z * 5}Q${l.x} ${y + z * 7} ${l.x + 34} ${y - z * 5}` }); });
                const y = 246 + 200 * e * 4; mpSetz(falsch, { x1: 390, x2: 515, y1: y, y2: y }); mpSetz(tx, { y: Math.max(268, y + 6) });
                return [['Tempo im Gas', mpDe(100 / (1 + e), 1) + ' % von c'], ['Wahrer Abstand', '10,00 m'], ['Angezeigter Abstand', mpDe(10 * (1 + e), 2) + ' m'], ['Füllstand', mpDe(1000 * e, 0) + ' cm zu tief']];
            };
        }
    },
    /* ---------- Geführtes Radar ---------- */
    tdr_puls: {
        regler: [dkRegler(80, 10, 1)],
        bau(svg) {
            const med = mpKasten(svg, 340, 30, 300, 300, MP.wasser); mpNeu(svg, 'line', { x1: 0, x2: 640, y1: 180, y2: 180, stroke: MP.wand, 'stroke-width': 3 });
            const K = [MP.gelb, MP.rot, MP.blau].map(f => mpKurve(svg, f, 4)); mpTitel(svg, 16, 52, 'Gas'); mpTitel(svg, 356, 52, 'Medium', MP.hell); mpTitel(svg, 16, 350, 'Echo', MP.rot); mpTitel(svg, 356, 350, 'läuft weiter', MP.blau); let s = 0;
            return (dt, w) => {
                const n = Math.sqrt(w.dk), r = (1 - n) / (1 + n), d = 1 + r; s += dt * 150; if (s > 740) s = 0;
                mpSetz(med, { opacity: .15 + .5 * (1 - 1 / n) });
                const g = x => 95 * mpGlocke(x, 0, 24); // Puls als Funktion der Laufstrecke
                K[0].setAttribute('d', s > 420 ? '' : mpLinie(mpReihe(171, i => [i * 2, 180 - g(i * 2 - s + 30)])));
                K[1].setAttribute('d', s < 330 || Math.abs(r) < .01 ? '' : mpLinie(mpReihe(171, i => [i * 2, 180 - r * g(680 - i * 2 - s + 30)])));
                K[2].setAttribute('d', s < 330 ? '' : mpLinie(mpReihe(301, i => [340 + i, 180 - d * g(340 + i * n - s + 30)])));
                return [['Echo-Spannung', r > -.005 ? 'kein Echo' : '−' + mpDe(-r * 100, 0) + ' %'], ['Echo-Leistung', mpProzent(r * r)], ['Wellenwiderstand', 'auf ' + mpDe(100 / n, 0) + ' %'], ['Tempo im Medium', mpDe(100 / n, 0) + ' % von c']];
            };
        }
    },
    tdr_ende: {
        regler: [{ id: 'h', name: 'Füllstand', max: 5, step: .1, n: 1, wert: 2.5, einheit: 'm' }, dkRegler(3, 2.2)],
        bau(svg) {
            const m = 33, fl = mpKasten(svg, 33, 0, 154, 0, MP.wasser, { opacity: .8 }), T = mpSondentank(svg, m, 5), wahr = mpStrich(svg, MP.hell), schein = mpStrich(svg, MP.rot), puls = mpNeu(svg, 'ellipse', { cx: 110, rx: 22, ry: 6, fill: 'none', stroke: MP.gelb, 'stroke-width': 4 });
            const t1 = mpTitel(svg, 420, 0, 'Ende wirklich', MP.hell), t2 = mpTitel(svg, 420, 0, 'Ende scheinbar', MP.rot), pf = mpPfeil(svg, MP.rot, 4); let s = 0;
            return (dt, w) => {
                const n = Math.sqrt(w.dk), D = 5 - w.h, app = D + w.h * n, r = (n - 1) / (n + 1), y = T.y0 + D * m, ya = T.y0 + app * m;
                s = (s + dt * 1.8) % (2 * app + .8); const e = Math.min(2 * app, s), z = e < app ? e : 2 * app - e, tief = z < D ? z : D + (z - D) / n;
                mpSetz(fl, { y, height: w.h * m }); mpSetz(puls, { cy: T.y0 + tief * m, stroke: tief > D ? MP.blau : MP.gelb });
                T.zeichne([[T.y0 + 2, 40, 5], ...(w.h > 0 ? [[y, 160 * r + 8, 6]] : []), [ya, 110, 6]]);
                mpSetz(wahr, { x1: 200, x2: 410, y1: T.u, y2: T.u }); mpSetz(schein, { x1: 252, x2: 410, y1: ya, y2: ya }); mpSetz(t1, { y: T.u - 6 }); mpSetz(t2, { y: Math.max(T.u + 20, ya + 5) }); pf(400, T.u, 0, ya - T.u);
                return [['Oberfläche', w.h ? mpDe(D, 2) + ' m tief' : 'kein Medium'], ['Ende wirklich', '5,00 m'], ['Ende scheinbar', mpDe(app, 2) + ' m'], ['Füllstand daraus', mpDe((app - 5) / (n - 1), 2) + ' m']];
            };
        }
    },
    tdr_trenn: {
        regler: [{ id: 'o', name: 'Dicke der Ölschicht', max: 2, step: .02, n: 2, wert: 1, einheit: 'm' }, { id: 'h', name: 'Wasserstand', min: .5, max: 2, step: .1, n: 1, wert: 1.5, einheit: 'm' }],
        bau(svg) {
            const m = 62, oel = mpKasten(svg, 33, 0, 154, 0, MP.gelb, { opacity: .45 }), was = mpKasten(svg, 33, 0, 154, 0, MP.wasser, { opacity: .9 }), T = mpSondentank(svg, m, 4.5), puls = mpNeu(svg, 'ellipse', { cx: 110, rx: 22, ry: 6, fill: 'none', stroke: MP.hell, 'stroke-width': 4 });
            const L = mpReihe(2, () => mpStrich(svg)), t1 = mpTitel(svg, 440, 0, 'Öl', MP.gelb), t2 = mpTitel(svg, 440, 0, 'Wasser', MP.blau); let s = 0;
            return (dt, w) => {
                const n = Math.sqrt(2.2), D = 4.5 - w.h - w.o, G = D + w.o * n, y = T.y0 + D * m, yw = T.y0 + (D + w.o) * m, yg = T.y0 + G * m;
                s = (s + dt * 1.6) % (2 * G + .8); const e = Math.min(2 * G, s), z = e < G ? e : 2 * G - e, tief = z < D ? z : D + (z - D) / n;
                mpSetz(oel, { y, height: w.o * m }); mpSetz(was, { y: yw, height: w.h * m }); mpSetz(puls, { cy: T.y0 + tief * m });
                T.zeichne([[T.y0 + 2, 40, 5], ...(w.o ? [[y, 40, 6]] : []), [yg, 150, 6]]);
                mpSetz(L[0], { x1: 190, x2: 430, y1: y, y2: y }); L[0].style.display = w.o ? '' : 'none'; mpSetz(L[1], { x1: 252, x2: 430, y1: yg, y2: yg }); mpSetz(t1, { y: Math.min(y + 5, yg - 16) }); t1.style.display = w.o ? '' : 'none'; mpSetz(t2, { y: yg + 5 });
                return [['Echo Öl', w.o ? 'bei ' + mpDe(D, 2) + ' m' : 'fehlt'], ['Echo Wasser', 'bei ' + mpDe(G, 2) + ' m'], ['Öldicke daraus', mpDe((G - D) / n, 2) + ' m'], ['Trennbar', !w.o ? 'keine Schicht' : w.o < .06 ? 'nein, zu dünn' : 'ja']];
            };
        }
    },
    /* ---------- Ultraschall-Füllstand ---------- */
    usf_schall: {
        regler: [{ id: 'f', name: 'Frequenz', min: 30, max: 70, wert: 42, einheit: 'kHz' }],
        bau(svg) {
            mpKasten(svg, 0, 20, 640, 220, MP.dunkel); const mem = mpKasten(svg, 20, 34, 12, 192, MP.gelb, { rx: 4 }), P = mpGitter(44, 44, 38, 7, 16, 29).map(([x, y], i) => ({ x, y, e: mpPunkt(svg, 3.6, MP.hell) })), m = P[3 * 38 + 18], bahn = mpPfeil(svg, MP.rot, 3), bahn2 = mpPfeil(svg, MP.rot, 3);
            m.e.setAttribute('fill', MP.rot); m.e.setAttribute('r', 7); mpNeu(svg, 'line', { x1: 40, x2: 640, y1: 300, y2: 300, stroke: MP.wand, opacity: .5 }); mpTitel(svg, 40, 262, 'Druck', MP.gelb); mpTitel(svg, 340, 262, 'Rot: ein Luftteilchen', MP.rot);
            const K = mpKurve(svg, MP.gelb); let t = 0;
            return (dt, w) => {
                t += dt * w.f * .09; const k = 2 * Math.PI / (343.2 / w.f * 16), A = .75 / k > 11 ? 11 : .75 / k, u = x => A * Math.sin(k * (x - 26) - t);
                P.forEach(p => mpSetz(p.e, { cx: p.x + u(p.x), cy: p.y })); mpSetz(mem, { x: 20 + u(26) });
                bahn(m.x, m.y - 14, A, 0); bahn2(m.x, m.y - 14, -A, 0); K.setAttribute('d', mpLinie(mpReihe(121, i => { const x = 40 + i * 5; return [x, 300 + 26 * Math.cos(k * (x - 26) - t)]; }))); // Druck am höchsten, wo die Teilchen zusammenrücken (−du/dx)
                return [['Wellenlänge', mpDe(343.2 / w.f, 1) + ' mm'], ['Schwingungen je ms', mpDe(w.f, 0)], ['Welle läuft', '343 m/s'], ['Teilchen', 'schwingt am Ort']];
            };
        }
    },
    usf_grenze: mpGrenze([{ id: 'm', name: 'Schall trifft auf', wahl: [['w', 'Wasser'], ['o', 'Öl'], ['l', 'wärmere Luft (40 °C)']] }], ['Schall in Luft'], w => {
        const [Z, c, n] = { w: [998 * 1482, 1482, 'Wasser'], o: [870 * 1400, 1400, 'Öl'], l: [1.127 * 354.7, 354.7, 'wärmere Luft'] }[w.m], Z0 = 1.204 * 343.2, r = (Z - Z0) / (Z + Z0);
        return { r, l: c / 343.2, name: n, dicht: w.m === 'l' ? .2 : .7, anzeigen: [['Widerstand der Luft', '413 Pa·s/m'], ['Widerstand dahinter', Math.round(Z / (Z > 1e4 ? 1e4 : 1)) * (Z > 1e4 ? 1e4 : 1) >= 1e4 ? mpDe(Z / 1e6, 2) + ' Mio.' : mpDe(Z, 0)], ['Reflektierte Leistung', mpProzent(r * r)], ['Geht durch', mpProzent(1 - r * r)]] };
    }),
    usf_temperatur: {
        regler: [{ id: 'T', name: 'Lufttemperatur', min: -20, max: 80, wert: 50, einheit: '°C' }],
        bau(svg) {
            mpNeu(svg, 'rect', { x: 20, y: 50, width: 230, height: 280, rx: 8, fill: MP.dunkel, stroke: MP.wand, 'stroke-width': 3 }); mpTitel(svg, 20, 34, 'Luftteilchen', MP.hell);
            const P = mpReihe(26, i => ({ x: 34 + (i * .7549 % 1) * 200, y: 64 + (i * .5698 % 1) * 250, a: i * 2.4, e: mpPunkt(svg, 5, MP.hell) }));
            mpAchse(svg, 330, 210, 280, 160); mpTitel(svg, 330, 34, 'Schallgeschwindigkeit', MP.gelb); mpTitel(svg, 326, 234, '−20 °C'); mpText(svg, 610, 234, '80 °C', { 'text-anchor': 'end', class: 'leise' });
            const c = T => 331.3 * Math.sqrt(1 + T / 273.15), Y = v => 200 - (v - 315) * 2.1, X = T => 330 + (T + 20) * 2.8;
            mpKurve(svg, MP.gelb).setAttribute('d', mpLinie(mpReihe(51, i => [X(-20 + i * 2), Y(c(-20 + i * 2))]))); const p = mpPunkt(svg, 8, MP.rot);
            mpTitel(svg, 330, 272, 'Echo', MP.gelb); mpNeu(svg, 'line', { x1: 330, x2: 610, y1: 300, y2: 300, stroke: MP.wand, 'stroke-width': 3 }); const q = mpPunkt(svg, 8, MP.gelb); let s = 0;
            return (dt, w) => {
                const v = c(w.T), f = Math.exp((w.T - 20) / 90); // Unterschiede im Bild verstärkt, wirklich ~ √T
                P.forEach(p => { p.x += Math.cos(p.a) * dt * 110 * f; p.y += Math.sin(p.a) * dt * 110 * f; if (p.x < 32 || p.x > 238) { p.a = Math.PI - p.a; p.x = Math.max(32, Math.min(238, p.x)); } if (p.y < 62 || p.y > 318) { p.a = -p.a; p.y = Math.max(62, Math.min(318, p.y)); } mpSetz(p.e, { cx: p.x, cy: p.y }); });
                mpSetz(p, { cx: X(w.T), cy: Y(v) }); s = (s + dt * v / 343 * .7) % 2; mpSetz(q, { cx: 330 + 280 * (s < 1 ? s : 2 - s), cy: 300 });
                const lz = 6 / v, D = lz * c(20) / 2;
                return [['Schallgeschwindigkeit', mpDe(v, 0) + ' m/s'], ['Laufzeit bei 3 m', mpDe(lz * 1000, 1) + ' ms'], ['Mit 20 °C gerechnet', mpDe(D, 2) + ' m'], ['Fehler', (D - 3 > .0005 ? '+' : D - 3 < -.0005 ? '−' : '') + mpDe(Math.abs(D - 3) * 100, 1) + ' cm']];
            };
        }
    },
    usf_block: {
        regler: [{ id: 'D', name: 'Abstand zur Oberfläche', min: .1, max: 2, step: .05, n: 2, wert: 1.2, einheit: 'm' }],
        bau(svg) {
            mpAchse(svg, 40, 290, 580, 0); mpKasten(svg, 40, 60, 0, 230, MP.rot, { opacity: .22 }); const zone = svg.lastChild, K = mpKurve(svg, MP.gelb, 2.5), E = mpKurve(svg, MP.blau, 3), hell = mpNeu(svg, 'line', { y1: 60, y2: 290, stroke: MP.hell, 'stroke-width': 2 });
            mpTitel(svg, 40, 40, 'Nachschwingen', MP.rot); const te = mpText(svg, 0, 40, 'Echo', { style: 'fill:' + MP.blau }); mpTitel(svg, 40, 330, '0 ms'); mpText(svg, 620, 330, '12 ms', { 'text-anchor': 'end', class: 'leise' }); let s = 0;
            const X = t => 40 + t * 48.3, tb = 2 * .4 / .3432; // Blockdistanz 0,4 m → 2,33 ms
            zone.setAttribute('width', tb * 48.3);
            return (dt, w) => {
                s = (s + dt * 3) % 13; const te0 = 2 * w.D / .3432, h = 60 / (1 + w.D), frei = w.D >= .4;
                const ring = t => 105 * Math.min(1, t * 5) * Math.exp(-t * 1.65), echo = t => h * mpGlocke(t, te0 + .25, .28);
                K.setAttribute('d', mpLinie(mpReihe(581, i => { const t = i / 48.3; return [40 + i, 175 - (t < s ? ring(t) * Math.sin(i * 1.3) : 0)]; })));
                E.setAttribute('d', mpLinie(mpReihe(581, i => { const t = i / 48.3; return [40 + i, 175 - (t < s ? echo(t) * Math.sin(i * 1.3) : 0)]; }).filter(([x]) => Math.abs(x - X(te0 + .25)) < 40)));
                E.style.opacity = s > te0 ? 1 : 0; mpSetz(te, { x: Math.max(230, X(te0 + .25)) }); mpSetz(hell, { x1: X(Math.min(12, s)), x2: X(Math.min(12, s)) });
                return [['Laufzeit des Echos', mpDe(te0, 1) + ' ms'], ['Membran ruhig nach', mpDe(tb, 1) + ' ms'], ['Echo', frei ? 'gut erkennbar' : 'geht unter'], ['Messung', frei ? 'möglich' : 'nicht möglich']];
            };
        }
    },
    /* ---------- Kapazitiv ---------- */
    kap_platten: {
        regler: [{ id: 'd', name: 'Abstand der Platten', min: 1, max: 10, step: .5, n: 1, wert: 2, einheit: 'mm' }, { id: 'A', name: 'Fläche', min: 20, max: 200, step: 10, wert: 100, einheit: 'cm²' }],
        bau(svg) {
            const pl = [MP.hell, MP.hell].map(f => mpKasten(svg, 0, 0, 14, 0, f)), dr = [0, 1].map(() => mpKurve(svg, MP.wand, 4)), F = mpReihe(9, () => mpPfeil(svg, MP.gelb, 3)), Q = mpReihe(2, j => mpReihe(24, () => mpIon(svg, !j))), Q2 = mpReihe(2, j => mpReihe(24, () => mpIon(svg, !!j)));
            mpNeu(svg, 'circle', { cx: 320, cy: 335, r: 20, fill: MP.dunkel, stroke: MP.wand, 'stroke-width': 3 }); mpKurve(svg, MP.hell, 3).setAttribute('d', 'M308 335q6 -14 12 0t12 0'); mpTitel(svg, 20, 34, 'Gelb: elektrisches Feld', MP.gelb); let t = .3;
            return (dt, w) => {
                t += dt * 1.7; const u = Math.cos(t), s = 14 + w.d * 9, h = 60 + w.A * .9, y = 172 - h / 2, C = .8854 * w.A / w.d, n = Math.min(24, C / 8), je = Math.max(1, Math.floor(h / 27)), z = u > 0 ? 1 : -1;
                mpSetz(pl[0], { x: 320 - s - 14, y, height: h }); mpSetz(pl[1], { x: 320 + s, y, height: h }); dr.forEach((e, i) => { const X = 320 + (i ? 1 : -1) * (s + 100), r = 320 + (i ? 1 : -1) * (s + 14); e.setAttribute('d', `M${r} 172H${X}V335H${320 + (i ? 20 : -20)}`); });
                F.forEach((e, i) => { const an = i * 24 + 14 < h, l = 2 * s - 8; e(320 - z * (l / 2) * Math.abs(u), y + 14 + i * 24, an ? z * l * Math.abs(u) : 0, 0, Math.min(1, .35 + 1.3 / w.d)); });
                [Q, Q2].forEach((paar, v) => paar.forEach((r, j) => r.forEach((e, i) => { const sp = Math.floor(i / je); e(320 + (j ? 1 : -1) * (s + 30 + sp * 26), y + 14 + (i % je) * 27, (v === 0) === (u > 0) ? Math.max(0, Math.min(1, n - i)) * Math.abs(u) : 0); })));
                return [['Kapazität', mpDe(C, 1) + ' pF'], ['Ladung bei 10 V', mpDe(C * 10, 0) + ' pC'], ['Feldstärke bei 10 V', mpDe(10 / w.d, 1) + ' kV/m'], ['Halber Abstand', 'doppelte Kapazität']];
            };
        }
    },
    kap_dielektrikum: {
        regler: [dkRegler(80, 5, 1)],
        bau(svg) {
            [70, 356].forEach(x => mpKasten(svg, x, 50, 14, 250, MP.hell)); const med = mpKasten(svg, 84, 50, 272, 250, MP.wasser), M = mpGitter(116, 82, 5, 5, 52, 47).map(([x, y], i) => ({ x, y, a: Math.sin(i * 7.3) * 3, e: mpNeu(svg, 'g') }));
            M.forEach(m => { mpKurve(m.e, MP.hell, 4).setAttribute('d', 'M-11 0H11'); mpPunkt(m.e, 7, MP.gelb).setAttribute('cx', 11); mpPunkt(m.e, 7, MP.blau).setAttribute('cx', -11); });
            const pol = [mpText(svg, 45, 182, ''), mpText(svg, 395, 182, '')]; mpTitel(svg, 440, 74, 'Ladung', MP.gelb); mpTitel(svg, 440, 316, 'ohne'); mpTitel(svg, 540, 316, 'mit'); mpNeu(svg, 'line', { x1: 430, x2: 620, y1: 292, y2: 292, stroke: MP.wand, 'stroke-width': 2 }); const b0 = mpKasten(svg, 445, 0, 40, 0, MP.wand), b1 = mpKasten(svg, 545, 0, 40, 0, MP.gelb); let t = 0;
            return (dt, w) => {
                t += dt * 1.6; const u = Math.cos(t), st = 1 - 1 / w.dk, H = 200 / Math.max(5, w.dk); mpSetz(med, { opacity: .75 * st });
                M.forEach((m, i) => { const ziel = u > 0 ? 0 : Math.PI, k = st * Math.min(1, Math.abs(u) * 1.6), zitter = Math.sin(t * 2.1 + i * 1.9) * .25; const frei = m.a + zitter, x = Math.cos(frei) * (1 - k) + Math.cos(ziel) * k, y = Math.sin(frei) * (1 - k); m.e.style.opacity = w.dk > 1.02 ? 1 : 0; mpSetz(m.e, { transform: `translate(${m.x} ${m.y}) rotate(${(Math.atan2(y, x) * 180 / Math.PI).toFixed(1)})` }); });
                pol[0].textContent = u > .1 ? '+' : u < -.1 ? '−' : '0'; pol[1].textContent = u > .1 ? '−' : u < -.1 ? '+' : '0';
                [[b0, H], [b1, H * w.dk]].forEach(([e, h]) => mpSetz(e, { y: 291 - h, height: h }));
                return [['Ohne Medium', '44 pF'], ['Mit Medium', mpDe(44.27 * w.dk, 0) + ' pF'], ['Ladung', mpDe(w.dk, 1) + '-fach'], ['Moleküle', w.dk < 1.05 ? 'keine' : w.dk < 5 ? 'wenig ausgerichtet' : 'richten sich aus']];
            };
        }
    },
    kap_rund: {
        regler: [{ id: 'D', name: 'Durchmesser des Behälters', min: .3, max: 3, step: .1, n: 1, wert: 1, einheit: 'm' }, { id: 'd', name: 'Durchmesser der Sonde', min: 8, max: 40, wert: 16, einheit: 'mm' }],
        bau(svg) {
            const wand = mpNeu(svg, 'circle', { cx: 180, cy: 184, fill: MP.dunkel, stroke: MP.wand, 'stroke-width': 7 }), F = mpReihe(12, () => mpPfeil(svg, MP.gelb, 3)), stab = mpNeu(svg, 'circle', { cx: 180, cy: 184, fill: MP.hell });
            mpAchse(svg, 390, 250, 230, 190); mpTitel(svg, 390, 40, 'Feldstärke', MP.gelb); mpTitel(svg, 390, 278, 'Sonde'); mpText(svg, 620, 278, 'Wand', { 'text-anchor': 'end', class: 'leise' }); const K = mpKurve(svg, MP.gelb), halb = mpStrich(svg, MP.rot), th = mpTitel(svg, 0, 100, 'halbe Spannung', MP.rot); let t = 0;
            return (dt, w) => {
                t += dt * 1.6; const u = Math.cos(t), R = 70 + w.D * 27, r = 6 + w.d * .45, V = w.D * 1000 / w.d, C = 2 * Math.PI * 8.854 / Math.log(V);
                mpSetz(wand, { r: R }); mpSetz(stab, { r });
                F.forEach((e, i) => { const a = i * Math.PI / 6, l = (R - r - 14) * Math.abs(u), z = u > 0 ? r + 5 : R - 8, s = u > 0 ? 1 : -1; e(180 + z * Math.cos(a), 184 + z * Math.sin(a), s * l * Math.cos(a), s * l * Math.sin(a)); });
                K.setAttribute('d', mpLinie(mpReihe(116, i => { const x = 1 + (V - 1) * (i / 115) ** 3; return [390 + 230 * (x - 1) / (V - 1), 248 - 180 / x]; })));
                const xh = 390 + 230 * (Math.sqrt(V) - 1) / (V - 1); mpSetz(halb, { x1: xh, x2: xh, y1: 82, y2: 250 }); mpSetz(th, { x: xh + 8 });
                return [['Kapazität in Luft', mpDe(C, 1) + ' pF/m'], ['Feld an der Sonde', mpDe(V, 0) + '-mal so stark'], ['Halbe Spannung nach', mpDe((Math.sqrt(V) - 1) * w.d / 20, 1) + ' cm'], ['Abstand zur Wand', mpDe((w.D * 1000 - w.d) / 20, 0) + ' cm']];
            };
        }
    },
    kap_leitend: {
        regler: [{ id: 'k', name: 'Leitfähigkeit', min: -2, max: 3, step: .1, wert: -1, zeig: k => { const x = 10 ** k; return mpDe(x, x < .1 ? 3 : x < 1 ? 2 : x < 10 ? 1 : 0) + ' µS/cm'; } }],
        bau(svg) {
            // Isolierung 16/20 mm mit DK 2,1; Medium DK 10 bis Wand 1 m; Messfrequenz 500 kHz
            const med = mpKasten(svg, 190, 40, 390, 150, MP.wasser, { opacity: .6 }); mpKasten(svg, 40, 40, 70, 150, MP.hell); mpKasten(svg, 110, 40, 80, 150, MP.gelb, { opacity: .55 }); mpKasten(svg, 580, 40, 24, 150, MP.wand);
            mpText(svg, 68, 28, 'Sonde'); mpText(svg, 170, 28, 'Isolierung', { style: 'fill:' + MP.gelb }); mpText(svg, 385, 28, 'Medium', { style: 'fill:' + MP.blau }); mpText(svg, 592, 28, 'Wand', { class: 'leise' });
            const P = mpGitter(222, 66, 8, 4, 46, 33).map(([x, y], i) => ({ x, y, z: (i + Math.floor(i / 8)) % 2 ? 1 : -1, e: mpIon(svg, (i + Math.floor(i / 8)) % 2) }));
            mpAchse(svg, 110, 326, 480, 110); mpTitel(svg, 240, 222, 'Verlauf der Spannung', MP.rot); const K = mpKurve(svg, MP.rot, 4); let t = 0;
            return (dt, w) => {
                t += dt * 1.8; const om = 2 * Math.PI * 5e5, Ci = 523.5e-12, Cm = 2 * Math.PI * 8.854e-12 * 10 / Math.log(50), G = 2 * Math.PI * 10 ** w.k * 1e-4 / Math.log(50);
                // Reihenschaltung Ci mit (G parallel Cm): Y = jωCi (G + jωCm) / (G + jω(Ci + Cm))
                const a = G, b = om * Cm, c = om * (Ci + Cm), N = a * a + c * c, C = Ci * (a * a + b * c) / N, Vi = Math.sqrt((a * a + b * b) / N), leit = a / Math.hypot(a, om * Cm);
                P.forEach(p => p.e(p.x + p.z * 13 * leit * Math.sin(t), p.y, .25 + .75 * leit));
                mpSetz(med, { opacity: .3 + .4 * leit }); const u = .35 + .65 * Math.abs(Math.cos(t)), Y = v => 322 - 96 * v * u;
                K.setAttribute('d', mpLinie([[110, Y(1)], [190, Y(1 - Vi)], ...mpReihe(20, i => { const r = 10 + 490 * ((i + 1) / 20) ** 2; return [190 + 390 * (r - 10) / 490, Y((1 - Vi) * (1 - Math.log(r / 10) / Math.log(50)))]; })]));
                return [['Kapazität', mpDe(C * 1e12, 0) + ' pF/m'], ['Spannung an Isolierung', mpDe(Vi * 100, 0) + ' %'], ['Medium wirkt als', w.k <= 0 ? 'Isolator' : w.k < 2 ? 'Mischform' : 'Leiter'], ['DK-Wert', w.k <= 0 ? 'zählt voll' : w.k < 2 ? 'zählt teilweise' : 'egal']];
            };
        }
    },
});
