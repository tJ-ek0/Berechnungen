/* Animationen der Messprinzipien. Jede Seite hat <div class="mp-buehne" data-prinzip="…">.
   Ein Prinzip liefert regler (Schieber und Auswahl) und bau(svg) → bild(dt, w), das zeichnet und die Anzeigen zurückgibt.
   Bewegungen sind verlangsamt und übertrieben, die Zahlen gehören zu einem festen Beispiel. */
const MP = { hell: '#c9f2e4', medium: '#3f93b8', wasser: '#2b6f8f', gelb: '#f5b731', rot: '#ff7a5c', blau: '#7cc7f0', wand: '#8fb5aa', dunkel: '#17403d' };

const mpNeu = (eltern, tag, attr = {}, text) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    mpSetz(e, attr);
    if (text !== undefined) e.textContent = text;
    eltern.append(e);
    return e;
};
const mpSetz = (e, attr) => { for (const k in attr) e.setAttribute(k, typeof attr[k] === 'number' ? +attr[k].toFixed(2) : attr[k]); return e; };
const mpText = (g, x, y, text, attr = {}) => mpNeu(g, 'text', { x, y, 'text-anchor': 'middle', ...attr }, text);
const mpLinie = punkte => 'M' + punkte.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
const mpReihe = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const mpDe = (x, n) => formatDE(x, n);

// Rohr mit Medium, waagrecht über die ganze Breite
function mpRohr(svg, y1, y2, farbe = MP.wasser) {
    mpNeu(svg, 'rect', { x: 0, y: y1, width: 640, height: y2 - y1, fill: farbe, opacity: .45 });
    [y1, y2].forEach(y => mpNeu(svg, 'line', { x1: 0, x2: 640, y1: y, y2: y, stroke: MP.wand, 'stroke-width': 7 }));
}
// Teilchen, die nach rechts laufen und links wieder erscheinen
function mpTeilchen(g, n, y1, y2, r, farbe) {
    return mpReihe(n, i => ({ x: ((i * .7549) % 1) * 660, y: y1 + ((i * .5698) % 1) * (y2 - y1), e: mpNeu(g, 'circle', { r, fill: farbe }) }));
}
const mpLauf = (teile, weg) => teile.forEach(p => { p.x += weg; if (p.x > 650) { p.x -= 660; p.neu = true; } });

// Tank mit Füllstand; y-Achse der Echokurve rechts hat denselben Maßstab
function mpTank(svg, boden = 330) {
    const oben = 62, links = 50, rechts = 330;
    const fl = mpNeu(svg, 'path', { fill: MP.wasser, opacity: .75 });
    mpNeu(svg, 'path', { d: `M${links} ${oben}V${boden}H${rechts}V${oben}Z`, fill: 'none', stroke: MP.wand, 'stroke-width': 6, 'stroke-linejoin': 'round' });
    let t = 0;
    return { oben, boden, links, rechts, mitte: 190,
        setze(dt, anteil) {
            t += dt;
            const y = boden - 3 - anteil * (boden - oben - 3);
            const welle = mpReihe(29, i => [links + 3 + i * 9.8, y + Math.sin(i * .7 + t * 2) * 1.6]);
            fl.setAttribute('d', mpLinie([...welle, [rechts - 3, boden - 3], [links + 3, boden - 3]]) + 'Z');
            return y;
        } };
}
// Echokurve: Stärke nach rechts, Entfernung nach unten
function mpEcho(svg, oben, unten) {
    mpNeu(svg, 'line', { x1: 400, x2: 400, y1: oben, y2: unten, stroke: MP.wand, 'stroke-width': 2 });
    mpText(svg, 400, oben - 18, 'Echostärke', { 'text-anchor': 'start', class: 'leise' });
    const kurve = mpNeu(svg, 'path', { fill: 'none', stroke: MP.gelb, 'stroke-width': 3, 'stroke-linejoin': 'round' });
    const strich = mpNeu(svg, 'line', { stroke: MP.gelb, 'stroke-width': 1.5, 'stroke-dasharray': '5 5', opacity: .7 });
    return (spitzen, y) => { // [Lage, Höhe, Breite]
        kurve.setAttribute('d', mpLinie(mpReihe(150, i => {
            const yy = oben + (unten - oben) * i / 149;
            return [404 + 3 * Math.abs(Math.sin(i * 1.7) * Math.sin(i * .43)) + spitzen.reduce((s, [l, h, b]) => s + h * Math.exp(-(((yy - l) / b) ** 2)), 0), yy];
        })));
        mpSetz(strich, { x1: 336, x2: 400, y1: y, y2: y });
    };
}
// Laufzeitmessung von oben: Welle läuft hinab und als Echo zurück. sende(y, richtung, stärke) zeichnet sie.
function mpPuls(tempo, pause) {
    let s = 0;
    return (dt, start, ziel, bild) => {
        const weg = ziel - start;
        s += dt * tempo;
        if (s > 2 * weg + pause) s = 0;
        if (s < weg) bild(start + s, 1); else if (s < 2 * weg) bild(ziel - (s - weg), -1); else bild(null, 0);
    };
}
function mpBogen(svg, farbe) {
    const b = mpReihe(3, i => mpNeu(svg, 'path', { fill: 'none', stroke: farbe, 'stroke-width': 4 - i * .8, 'stroke-linecap': 'round', opacity: 1 - i * .3 }));
    return (x, y, richtung, halb, staerke = 1) => b.forEach((e, i) => {
        const yy = y - richtung * i * 9;
        e.style.display = y === null ? 'none' : '';
        if (y !== null) mpSetz(e, { d: `M${x - halb} ${yy - richtung * 4}Q${x} ${yy + richtung * 7} ${x + halb} ${yy - richtung * 4}`, opacity: (1 - i * .3) * staerke });
    });
}
function mpKopf(svg, x, y) {
    mpNeu(svg, 'rect', { x: x - 26, y: y - 44, width: 52, height: 30, rx: 7, fill: MP.hell });
    mpNeu(svg, 'rect', { x: x - 34, y: y - 14, width: 68, height: 8, fill: MP.wand });
}

const PRINZIPIEN = {
    coriolis: {
        regler: [{ id: 'q', name: 'Massedurchfluss', max: 100, wert: 60, einheit: '%' }, { id: 'rho', name: 'Dichte', min: 600, max: 1800, step: 10, wert: 1000, einheit: 'kg/m³' }],
        bau(svg) {
            const X = u => 60 + 520 * u, Y0 = 105, N = 40;
            const aussen = mpNeu(svg, 'path', { fill: 'none', stroke: MP.wand, 'stroke-width': 40 }), innen = mpNeu(svg, 'path', { fill: 'none', stroke: MP.wasser, 'stroke-width': 30 });
            [44, 580].forEach(x => mpNeu(svg, 'rect', { x, y: 65, width: 16, height: 80, fill: MP.hell }));
            const teile = mpReihe(26, i => ({ u: i / 26, d: ((i * .618) % 1 - .5) * 20, e: mpNeu(svg, 'circle', { r: 3.5, fill: MP.hell }) }));
            const sens = [[.25, MP.gelb], [.75, MP.blau]].map(([u, f]) => ({ u, e: mpNeu(svg, 'circle', { r: 10, cx: X(u), fill: f, stroke: '#10302f', 'stroke-width': 3 }) }));
            mpText(svg, X(.25), 30, 'Sensor Einlauf', { fill: MP.gelb, style: 'fill:' + MP.gelb }); mpText(svg, X(.75), 30, 'Sensor Auslauf', { style: 'fill:' + MP.blau });
            mpNeu(svg, 'line', { x1: 60, x2: 580, y1: 275, y2: 275, stroke: MP.wand, opacity: .5 });
            const kurven = [MP.gelb, MP.blau].map(f => mpNeu(svg, 'path', { fill: 'none', stroke: f, 'stroke-width': 3.5 }));
            const marken = [MP.gelb, MP.blau].map(f => mpNeu(svg, 'line', { y1: 222, y2: 328, stroke: f, 'stroke-width': 2, 'stroke-dasharray': '5 4' }));
            const dt_ = mpText(svg, 0, 350, 'Δt');
            let phase = 0;
            return (dt, w) => {
                const f = Math.sqrt(1600 / (600 + w.rho)), eps = .75 * w.q / 100, delta = Math.atan(eps / Math.SQRT1_2), k = .024 * f;
                phase += dt * 2.6 * f;
                const y = u => Y0 + 24 * (Math.sin(Math.PI * u) * Math.cos(phase) + eps * .6 * Math.sin(2 * Math.PI * u) * Math.sin(phase));
                const d = mpLinie(mpReihe(N + 1, i => [X(i / N), y(i / N)]));
                aussen.setAttribute('d', d); innen.setAttribute('d', d);
                teile.forEach(p => { p.u = (p.u + dt * w.q / 100 * .28) % 1; mpSetz(p.e, { cx: X(p.u), cy: y(p.u) + p.d }); });
                sens.forEach(s => mpSetz(s.e, { cy: y(s.u) - 20 }));
                [delta, -delta].forEach((v, i) => {
                    kurven[i].setAttribute('d', mpLinie(mpReihe(131, j => [60 + j * 4, 275 - 40 * Math.cos(phase - k * (520 - j * 4) - v)])));
                    const nah = v + Math.PI / 2 + 2 * Math.PI * Math.round((phase - k * 260 - Math.PI / 2) / (2 * Math.PI)); // Nulldurchgang nahe der Mitte
                    const x = 580 - (phase - nah) / k;
                    mpSetz(marken[i], { x1: x, x2: x }); marken[i].x = x;
                });
                dt_.setAttribute('x', (marken[0].x + marken[1].x) / 2);
                return [['Zeitverschiebung', w.q ? mpDe(w.q * .4, 0) + ' µs' : 'keine'], ['Schwingfrequenz', mpDe(300 * f, 0) + ' Hz']];
            };
        },
    },
    mid: {
        regler: [{ id: 'v', name: 'Fließgeschwindigkeit', max: 10, step: .1, wert: 3, einheit: 'm/s', n: 1 }, { id: 'med', name: 'Medium', wahl: [['ja', 'Wasser (leitet Strom)'], ['nein', 'Öl (leitet nicht)']] }],
        bau(svg) {
            mpRohr(svg, 70, 230);
            mpNeu(svg, 'rect', { x: 215, y: 60, width: 210, height: 180, rx: 24, fill: MP.gelb, opacity: .16 });
            const feld = mpReihe(12, i => mpText(svg, 245 + (i % 4) * 50, 108 + Math.floor(i / 4) * 50, '', { style: 'fill:' + MP.gelb, opacity: .75 }));
            [[320, 66], [320, 234]].forEach(([cx, cy]) => mpNeu(svg, 'circle', { cx, cy, r: 12, fill: MP.hell }));
            const zeichen = [[352, 50], [352, 262]].map(([x, y]) => mpText(svg, x, y, '', { 'font-weight': 700 }));
            mpText(svg, 296, 50, 'Elektrode', { 'text-anchor': 'end' });
            mpText(svg, 60, 50, 'Blick von oben', { class: 'leise', 'text-anchor': 'start', dx: -44 });
            const ionen = mpTeilchen(svg, 22, 92, 208, 11, MP.blau);
            ionen.forEach((p, i) => { p.q = i % 2 ? 1 : -1; p.ab = 0; p.t = mpText(svg, 0, 0, p.q > 0 ? '+' : '−', { style: 'fill:#10302f;font-weight:700' }); });
            mpText(svg, 16, 290, 'Spannung', { 'text-anchor': 'start', class: 'leise' });
            mpNeu(svg, 'line', { x1: 16, x2: 624, y1: 328, y2: 328, stroke: MP.wand, opacity: .5 });
            const kurve = mpNeu(svg, 'path', { fill: 'none', stroke: MP.gelb, 'stroke-width': 3.5 });
            let t = 0;
            const pol = z => Math.floor(z / 3) % 2 ? -1 : 1;
            return (dt, w) => {
                t += dt;
                const an = w.med === 'ja', b = pol(t + 600), U = an ? w.v * .5 : 0;
                feld.forEach(e => { e.textContent = b > 0 ? '⊗' : '⊙'; });
                mpLauf(ionen, dt * w.v * 34);
                ionen.forEach(p => {
                    if (p.neu) { p.ab = 0; p.neu = false; }
                    if (an && p.x > 215 && p.x < 425) p.ab -= p.q * b * dt * w.v * 9; // Lorentzkraft: v nach rechts, Feld ins Bild → plus nach oben
                    const y = Math.max(86, Math.min(214, p.y + p.ab));
                    mpSetz(p.e, { cx: p.x, cy: y, fill: !an ? MP.wand : p.q > 0 ? MP.rot : MP.blau });
                    mpSetz(p.t, { x: p.x, y: y + 6 }); p.t.style.display = an ? '' : 'none';
                });
                zeichen[0].textContent = U ? (b > 0 ? '+' : '−') : ''; zeichen[1].textContent = U ? (b > 0 ? '−' : '+') : '';
                kurve.setAttribute('d', mpLinie(mpReihe(203, i => [16 + i * 3, 328 - pol(t + 600 - (202 - i) * .05) * U * 5])));
                return [['Messspannung', an ? mpDe(U, 2) + ' mV' : 'keine'], ['Volumendurchfluss', mpDe(w.v * Math.PI / 4 * .01 * 3600, 0) + ' m³/h'], ['Anzeige', an ? 'misst' : 'misst nicht']];
            };
        },
    },
    vortex: {
        regler: [{ id: 'v', name: 'Fließgeschwindigkeit', max: 10, step: .1, wert: 3, einheit: 'm/s', n: 1 }],
        bau(svg) {
            mpRohr(svg, 50, 240);
            const teile = mpTeilchen(svg, 46, 62, 228, 3, MP.hell);
            const wirbel = mpReihe(12, i => mpNeu(svg, 'path', { fill: 'none', stroke: i % 2 ? MP.blau : MP.gelb, 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
            mpNeu(svg, 'path', { d: 'M150 118V172L186 156V134Z', fill: MP.hell }); mpText(svg, 160, 30, 'Staukörper');
            const paddel = mpNeu(svg, 'line', { x1: 262, y1: 145, x2: 306, y2: 145, stroke: MP.rot, 'stroke-width': 9, 'stroke-linecap': 'round' }); mpText(svg, 300, 30, 'Sensor', { style: 'fill:' + MP.rot });
            mpText(svg, 16, 282, 'Signal', { 'text-anchor': 'start', class: 'leise' });
            const kurve = mpNeu(svg, 'path', { fill: 'none', stroke: MP.rot, 'stroke-width': 3.5 });
            const spirale = mpReihe(26, i => [i / 25 * 19 * Math.cos(i * .42), i / 25 * 19 * Math.sin(i * .42)]), A = 118; // Wirbelabstand bleibt gleich
            let weg = 0, t = 0;
            return (dt, w) => {
                const da = w.v >= .5, tempo = w.v ? 26 + w.v * 19 : 0;
                weg += dt * tempo; t += dt;
                mpLauf(teile, dt * tempo * 1.15);
                teile.forEach(p => {
                    const nah = Math.exp(-(((p.x - 168) / 34) ** 2)), s = p.y < 145 ? -1 : 1, d = Math.abs(p.y - 145);
                    const wackel = da && p.x > 195 ? 9 * Math.sin((p.x - weg) / A * 2 * Math.PI) * Math.min(1, (p.x - 195) / 60) * Math.exp(-d / 60) : 0;
                    mpSetz(p.e, { cx: p.x, cy: p.y + s * nah * Math.max(0, 38 - d) + wackel });
                });
                wirbel.forEach((e, i) => {
                    const x = 196 + ((weg + i * A / 2) % (6 * A)), oben = i % 2 === 0;
                    e.style.display = da && x < 660 ? '' : 'none';
                    const dreh = weg * .05 * (oben ? 1 : -1), gr = Math.min(1, (x - 190) / 60), al = Math.max(.15, 1 - (x - 196) / 560);
                    mpSetz(e, { d: mpLinie(spirale.map(([a, b]) => [a, oben ? b : -b])), opacity: al, transform: `translate(${x.toFixed(1)} ${oben ? 112 : 178}) rotate(${(dreh * 57).toFixed(1)}) scale(${gr.toFixed(2)})` });
                });
                const aus = da ? Math.sin((weg - 88) / A * 2 * Math.PI) : 0;
                mpSetz(paddel, { y2: 145 + aus * 15 });
                kurve.setAttribute('d', mpLinie(mpReihe(203, i => [16 + i * 3, 318 - (da ? 26 : 0) * Math.sin((weg - 88 - (202 - i) * 3) / A * 2 * Math.PI)])));
                return [['Wirbelpaare je Sekunde', da ? mpDe(.2 * w.v / .025, 0) + ' Hz' : 'keine'], ['Messwert', da ? mpDe(w.v, 1) + ' m/s' : w.v ? 'zu langsam' : '0 m/s']];
            };
        },
    },
    thermisch: {
        regler: [{ id: 'q', name: 'Massedurchfluss', max: 100, wert: 40, einheit: '%' }],
        bau(svg) {
            mpRohr(svg, 50, 215, '#24504b');
            const glut = mpNeu(svg, 'circle', { cx: 390, cy: 135, fill: MP.rot, opacity: .28 });
            const teile = mpTeilchen(svg, 60, 62, 204, 4.5, MP.blau);
            teile.forEach(p => { p.warm = 0; });
            [[230, MP.blau], [390, MP.rot]].forEach(([x, f]) => { mpNeu(svg, 'rect', { x: x - 9, y: 22, width: 18, height: 100, fill: MP.wand }); mpNeu(svg, 'rect', { x: x - 9, y: 112, width: 18, height: 38, rx: 7, fill: f }); });
            mpText(svg, 214, 36, 'misst Gastemperatur', { 'text-anchor': 'end' }); mpText(svg, 406, 36, 'beheizt', { 'text-anchor': 'start' });
            mpNeu(svg, 'path', { d: 'M150 240V335H600', fill: 'none', stroke: MP.wand, 'stroke-width': 2 });
            mpText(svg, 140, 262, 'Heizleistung', { 'text-anchor': 'end', class: 'leise' }); mpText(svg, 600, 356, 'Durchfluss', { 'text-anchor': 'end', class: 'leise' });
            const P = q => .22 + .78 * Math.sqrt(q / 100), gx = q => 150 + q * 4.3, gy = q => 335 - 88 * P(q);
            mpNeu(svg, 'path', { d: mpLinie(mpReihe(101, q => [gx(q), gy(q)])), fill: 'none', stroke: MP.rot, 'stroke-width': 3 });
            const punkt = mpNeu(svg, 'circle', { r: 9, fill: MP.gelb });
            let t = 0;
            return (dt, w) => {
                t += dt;
                mpLauf(teile, dt * w.q * 3.4);
                teile.forEach((p, i) => {
                    if (p.neu) { p.warm = 0; p.neu = false; }
                    const nah = Math.hypot(p.x - 390, p.y - 135) < 30;
                    p.warm = nah ? 1 : Math.max(0, p.warm - dt * .25);
                    mpSetz(p.e, { cx: p.x + 2 * Math.sin(t * 3 + i), cy: p.y + 2 * Math.cos(t * 2.6 + i * 2), fill: p.warm > .1 ? MP.rot : MP.blau });
                });
                mpSetz(glut, { r: 52 - 26 * Math.sqrt(w.q / 100) + Math.sin(t * 3) });
                mpSetz(punkt, { cx: gx(w.q), cy: gy(w.q) });
                return [['Heizleistung', mpDe(P(w.q) * 100, 0) + ' %'], ['Temperaturabstand', 'bleibt gleich']];
            };
        },
    },
    us_durchfluss: {
        regler: [{ id: 'v', name: 'Fließgeschwindigkeit', max: 5, step: .1, wert: 2, einheit: 'm/s', n: 1 }],
        bau(svg) {
            mpRohr(svg, 60, 230);
            const teile = mpTeilchen(svg, 34, 74, 216, 3, MP.hell), A = [235, 62], B = [405, 228];
            mpNeu(svg, 'line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: MP.hell, 'stroke-width': 1.5, 'stroke-dasharray': '4 6', opacity: .6 });
            [[A, 'A', -34], [B, 'B', 36]].forEach(([[x, y], n, dy]) => { mpNeu(svg, 'rect', { x: x - 24, y: y - 13, width: 48, height: 26, rx: 5, fill: MP.hell, transform: `rotate(-45 ${x} ${y})` }); mpText(svg, x, y + dy, 'Sensor ' + n); });
            const puls = [MP.gelb, MP.blau].map(f => mpReihe(3, i => mpNeu(svg, 'line', { stroke: f, 'stroke-width': 5 - i, 'stroke-linecap': 'round', opacity: 1 - i * .28 })));
            const balken = [[MP.gelb, 'mit der Strömung', 284], [MP.blau, 'gegen die Strömung', 330]].map(([f, n, y]) => {
                mpText(svg, 230, y + 6, n, { 'text-anchor': 'end' });
                return mpNeu(svg, 'rect', { x: 245, y: y - 11, height: 22, rx: 3, fill: f });
            });
            let t = 0;
            return (dt, w) => {
                mpLauf(teile, dt * w.v * 38);
                teile.forEach(p => mpSetz(p.e, { cx: p.x, cy: p.y }));
                const dauer = [1, -1].map(s => 2.4 / (1 + s * w.v * .055));
                t += dt; if (t > dauer[1] + 1.6) t = 0;
                puls.forEach((g, r) => g.forEach((e, i) => {
                    const a = t / dauer[r] - i * .045, s = r ? 1 - a : a, x = A[0] + (B[0] - A[0]) * s, y = A[1] + (B[1] - A[1]) * s;
                    e.style.display = a > 0 && a < 1 ? '' : 'none';
                    mpSetz(e, { x1: x - 13, y1: y + 13, x2: x + 13, y2: y - 13 });
                }));
                balken.forEach((e, r) => mpSetz(e, { width: Math.min(t, dauer[r]) * 110 }));
                const L = .1 * Math.SQRT2, zeit = s => L / (1480 + s * w.v * Math.SQRT1_2) * 1e6;
                return [['Mit der Strömung', mpDe(zeit(1), 2) + ' µs'], ['Gegen die Strömung', mpDe(zeit(-1), 2) + ' µs'], ['Unterschied', mpDe((zeit(-1) - zeit(1)) * 1000, 0) + ' ns'], ['Messwert', mpDe(w.v, 1) + ' m/s']];
            };
        },
    },
    radar: {
        regler: [{ id: 'h', name: 'Füllstand', max: 90, wert: 45, einheit: '%' }, { id: 'med', name: 'Medium', wahl: [['80', 'Wasser (DK 80)'], ['2.2', 'Öl (DK 2,2)']] }],
        bau(svg) {
            const tank = mpTank(svg), x = tank.mitte, kegel = mpNeu(svg, 'path', { fill: MP.gelb, opacity: .13 });
            mpKopf(svg, x, tank.oben); mpNeu(svg, 'path', { d: `M${x - 9} 56H${x + 9}L${x + 15} 80H${x - 15}Z`, fill: MP.hell });
            const bogen = mpBogen(svg, MP.gelb), echo = mpEcho(svg, tank.oben, tank.boden), puls = mpPuls(125, 60);
            return (dt, w) => {
                const y = tank.setze(dt, w.h / 100), n = Math.sqrt(+w.med), r = (n - 1) / (n + 1), halb = yy => 12 + (yy - 80) * .16;
                mpSetz(kegel, { d: `M${x - 12} 80H${x + 12}L${x + halb(y)} ${y}H${x - halb(y)}Z` });
                puls(dt, 82, y, (yy, s) => bogen(x, yy, s, yy === null ? 0 : s > 0 ? halb(yy) : halb(y) * .9, s > 0 ? 1 : .35 + r * .7));
                echo([[tank.oben + 4, 60, 7], [y, 190 * r, 6]], y);
                const d = 5 * (1 - w.h / 100);
                return [['Laufzeit', mpDe(2 * d / .299792, 1) + ' ns'], ['Abstand', mpDe(d, 2) + ' m'], ['Füllstand', mpDe(5 - d, 2) + ' m'], ['Echo', +w.med > 10 ? 'stark' : 'schwach']];
            };
        },
    },
    gef_radar: {
        regler: [{ id: 'h', name: 'Füllstand', max: 90, wert: 45, einheit: '%' }, { id: 'med', name: 'Medium', wahl: [['80', 'Wasser (DK 80)'], ['2.2', 'Öl (DK 2,2)']] }],
        bau(svg) {
            const tank = mpTank(svg), x = tank.mitte, ende = tank.boden - 14;
            mpNeu(svg, 'line', { x1: x, x2: x, y1: 50, y2: ende, stroke: MP.hell, 'stroke-width': 6, 'stroke-linecap': 'round' }); mpKopf(svg, x, tank.oben);
            mpText(svg, x + 16, 100, 'Sonde', { 'text-anchor': 'start', class: 'leise' });
            const ringe = [MP.gelb, MP.blau].map(f => mpReihe(3, i => mpNeu(svg, 'ellipse', { cx: x, rx: 24 - i * 4, ry: 7, fill: 'none', stroke: f, 'stroke-width': 4 - i })));
            const echo = mpEcho(svg, tank.oben, tank.boden + 22), zeige = (g, y, s, st) => g.forEach((e, i) => { e.style.display = y === null ? 'none' : ''; if (y !== null) mpSetz(e, { cy: y - s * i * 10, opacity: st * (1 - i * .28) }); });
            let s = 0;
            return (dt, w) => {
                const y = tank.setze(dt, w.h / 100), n = Math.sqrt(+w.med), r = (n - 1) / (n + 1), oben = 66, a = y - oben, tief = Math.max(0, ende - y), langsam = Math.min(n, 3);
                s += dt * 125;
                if (s > Math.max(2 * a, a + 2 * tief * langsam) + 60) s = 0;
                zeige(ringe[0], s < a ? oben + s : s < 2 * a ? y - (s - a) : null, s < a ? 1 : -1, s < a ? 1 : .3 + r * .7);
                const drin = (s - a) / langsam; // im Medium läuft der Rest langsamer weiter
                zeige(ringe[1], s < a || drin > 2 * tief ? null : drin < tief ? y + drin : ende - (drin - tief), drin < tief ? 1 : -1, .9 - r * .75);
                const schein = y + tief * n;
                echo([[tank.oben + 4, 60, 7], [y, 190 * r, 6], ...(+w.med < 10 ? [[schein, 60, 6]] : [])], y);
                const d = 5 * (1 - w.h / 100);
                return [['Laufzeit', mpDe(2 * d / .299792, 1) + ' ns'], ['Abstand', mpDe(d, 2) + ' m'], ['Füllstand', mpDe(5 - d, 2) + ' m'], ['Echo', +w.med > 10 ? 'stark' : 'schwach']];
            };
        },
    },
    us_fuellstand: {
        regler: [{ id: 'h', name: 'Füllstand', max: 98, wert: 45, einheit: '%' }, { id: 'T', name: 'Lufttemperatur', min: -10, max: 60, wert: 20, einheit: '°C' }],
        bau(svg) {
            const tank = mpTank(svg), x = tank.mitte, sperr = (tank.boden - tank.oben) * .08;
            mpNeu(svg, 'rect', { x: tank.links + 3, y: tank.oben, width: tank.rechts - tank.links - 6, height: sperr, fill: MP.rot, opacity: .3 });
            mpKopf(svg, x, tank.oben); mpNeu(svg, 'rect', { x: x - 20, y: 54, width: 40, height: 16, rx: 4, fill: MP.hell });
            const bogen = mpBogen(svg, MP.blau), echo = mpEcho(svg, tank.oben, tank.boden), puls = mpPuls(105, 60);
            return (dt, w) => {
                const y = tank.setze(dt, w.h / 100), zu = w.h > 92, halb = yy => 18 + (yy - 70) * .17, c = 331.3 * Math.sqrt(1 + w.T / 273.15), d = 5 * (1 - w.h / 100), t = 2 * d / c;
                puls(dt, 72, Math.max(73, y), (yy, s) => bogen(x, yy, s, yy === null ? 0 : s > 0 ? halb(yy) : halb(y) * .9, s > 0 ? 1 : .8));
                echo([[tank.oben + 5, 190, 11], [y, zu ? 0 : 150, 6]], y);
                return [['Laufzeit', mpDe(t * 1000, 1) + ' ms'], ['Schallgeschwindigkeit', mpDe(c, 0) + ' m/s'], ['Füllstand', zu ? 'nicht messbar' : mpDe(5 - d, 2) + ' m'], ['Ohne Temperaturausgleich', zu ? 'nicht messbar' : mpDe(5 - t * 343.2 / 2, 2) + ' m']];
            };
        },
    },
    kapazitiv: {
        regler: [{ id: 'h', name: 'Füllstand', max: 100, wert: 45, einheit: '%' }, { id: 'med', name: 'Medium', wahl: [['oel', 'Öl (leitet nicht, DK 2,2)'], ['wasser', 'Wasser (leitet, Sonde isoliert)']] }],
        bau(svg) {
            const tank = mpTank(svg), x = tank.mitte, ende = tank.boden - 12;
            const linien = mpReihe(28, i => mpNeu(svg, 'line', { stroke: MP.gelb, 'stroke-dasharray': '6 8', x1: i % 2 ? x + 14 : x - 14, x2: i % 2 ? tank.rechts - 6 : tank.links + 6, y1: 80 + Math.floor(i / 2) * 18, y2: 80 + Math.floor(i / 2) * 18 }));
            mpNeu(svg, 'line', { x1: x, x2: x, y1: 50, y2: ende, stroke: MP.dunkel, 'stroke-width': 24, 'stroke-linecap': 'round' });
            const mantel = mpNeu(svg, 'line', { x1: x, x2: x, y2: ende, stroke: MP.gelb, 'stroke-width': 24, 'stroke-linecap': 'round' });
            mpNeu(svg, 'line', { x1: x, x2: x, y1: 50, y2: ende, stroke: MP.hell, 'stroke-width': 9, 'stroke-linecap': 'round' }); mpKopf(svg, x, tank.oben);
            mpNeu(svg, 'path', { d: 'M400 80V310H610', fill: 'none', stroke: MP.wand, 'stroke-width': 2 });
            mpText(svg, 400, 62, 'Kapazität', { 'text-anchor': 'start', class: 'leise' }); mpText(svg, 610, 336, 'Füllstand', { 'text-anchor': 'end', class: 'leise' });
            const gerade = mpNeu(svg, 'line', { x1: 400, x2: 600, stroke: MP.gelb, 'stroke-width': 3 }), punkt = mpNeu(svg, 'circle', { r: 9, fill: MP.hell });
            const leer = 2 * Math.PI * 8.854 / Math.log(1000 / 16), iso = 2 * Math.PI * 8.854 * 2.1 / Math.log(20 / 16); // pF je Meter, Tank Ø 1 m, Sonde 16 mm, Isolierung bis 20 mm
            let t = 0;
            return (dt, w) => {
                t += dt;
                const y = tank.setze(dt, w.h / 100), leitet = w.med === 'wasser', je = leitet ? iso : leer * 2.2, C = h => leer * 2 * (1 - h) + je * 2 * h, max = leitet ? 1100 : 70;
                linien.forEach((e, i) => { const drin = 80 + Math.floor(i / 2) * 18 > y; mpSetz(e, { 'stroke-width': drin ? 4 : 1.8, opacity: drin ? (leitet ? 0 : .95) : .5, 'stroke-dashoffset': -t * 18 }); });
                mantel.style.display = leitet && w.h > 4 ? '' : 'none'; mpSetz(mantel, { y1: Math.min(y + 10, ende) });
                const gy = h => 310 - 220 * C(h) / max;
                mpSetz(gerade, { y1: gy(0), y2: gy(1) }); mpSetz(punkt, { cx: 400 + 2 * w.h, cy: gy(w.h / 100) });
                return [['Kapazität', mpDe(C(w.h / 100), leitet ? 0 : 1) + ' pF'], ['Leerer Behälter', mpDe(C(0), 1) + ' pF'], ['Füllstand', mpDe(w.h / 50, 2) + ' m']];
            };
        },
    },
};

function mpStart(buehne) {
    const def = PRINZIPIEN[buehne.dataset.prinzip], svg = mpNeu(buehne, 'svg', { viewBox: '0 0 640 364', role: 'img', 'aria-label': buehne.dataset.text || 'Animation' });
    const seite = document.createElement('div'), werte = document.createElement('dl'), pause = document.createElement('button'), w = {};
    seite.className = 'mp-seite'; werte.className = 'mp-werte'; pause.className = 'mp-pause'; pause.type = 'button';
    const bild = def.bau(svg);
    let laeuft = !matchMedia('(prefers-reduced-motion: reduce)').matches, sichtbar = true, zuletzt = 0, felder = [];
    const zeichne = dt => {
        const a = bild(dt, w);
        if (felder.length !== a.length) { werte.replaceChildren(); felder = a.map(() => { const d = document.createElement('div'), n = document.createElement('dt'), v = document.createElement('dd'); d.append(n, v); werte.append(d); return [n, v]; }); }
        a.forEach(([n, v], i) => { if (felder[i][0].textContent !== n) felder[i][0].textContent = n; if (felder[i][1].textContent !== v) felder[i][1].textContent = v; });
    };
    seite.append(werte);
    def.regler.forEach(r => {
        const l = document.createElement('label'), kopf = document.createElement('span'), e = document.createElement(r.wahl ? 'select' : 'input'), b = document.createElement('b');
        l.className = 'mp-regler'; kopf.append(r.name, b); l.append(kopf, e);
        e.dataset.nichtMerken = ''; e.dataset.regler = r.id;
        if (r.wahl) r.wahl.forEach(([v, n]) => e.add(new Option(n, v)));
        else Object.assign(e, { type: 'range', min: r.min || 0, max: r.max, step: r.step || 1, value: r.wert });
        const lies = () => { w[r.id] = r.wahl ? e.value : +e.value; if (!r.wahl) b.textContent = mpDe(w[r.id], r.n || 0) + ' ' + r.einheit; };
        lies();
        e.addEventListener('input', () => { lies(); zeichne(0); });
        seite.append(l);
    });
    seite.append(pause); buehne.append(seite);
    const knopf = () => { pause.textContent = laeuft ? 'Anhalten' : 'Abspielen'; };
    pause.addEventListener('click', () => { laeuft = !laeuft; knopf(); });
    new IntersectionObserver(e => { sichtbar = e[0].isIntersecting; }).observe(svg);
    const takt = jetzt => { const dt = Math.min(.05, (jetzt - zuletzt) / 1000); zuletzt = jetzt; if (laeuft && sichtbar) zeichne(dt); requestAnimationFrame(takt); };
    knopf(); zeichne(.6); requestAnimationFrame(takt);
}
document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('.mp-buehne').forEach(mpStart));
