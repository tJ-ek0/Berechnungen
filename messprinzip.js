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
const mpLinie = punkte => 'M' + punkte.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L');
const mpReihe = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const mpDe = (x, n) => formatDE(x, n);

// Rohr mit Medium, waagrecht über die ganze Breite
function mpRohr(svg, y1, y2, farbe = MP.wasser) {
    mpNeu(svg, 'rect', { x: 0, y: y1, width: 640, height: y2 - y1, fill: farbe, opacity: .45 });
    [y1, y2].forEach(y => mpNeu(svg, 'line', { x1: 0, x2: 640, y1: y, y2: y, stroke: MP.wand, 'stroke-width': 7 }));
}
// Teilchen, die nach rechts laufen und links wieder erscheinen. f: turbulentes Strömungsprofil (1/7-Potenzgesetz),
// in der Mitte 1,22-mal so schnell wie im Mittel, an der Wand langsamer.
function mpTeilchen(g, n, y1, y2, r, farbe, breite = 640) {
    return mpReihe(n, i => {
        const y = y1 + ((i * .5698) % 1) * (y2 - y1), rand = Math.abs(2 * (y - y1) / (y2 - y1) - 1) * .95;
        return { x: ((i * .7549) % 1) * (breite + 20), y, y0: y, breite, f: 1.22 * (1 - rand) ** (1 / 7), e: mpNeu(g, 'circle', { r, fill: farbe }) };
    });
}
const mpLauf = (teile, weg) => teile.forEach(p => { p.x += weg * p.f; if (p.x > p.breite + 10) { p.x -= p.breite + 20; p.neu = true; } });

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
    mpText(svg, 400, oben - 18, 'Echokurve', { 'text-anchor': 'start', class: 'leise' });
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
// Laufzeitmessung: Welle läuft von start zur Oberfläche y. Ein Teil kommt als Echo zurück, der Rest läuft im Medium
// um den Faktor n langsamer weiter, wird am Ende (Boden, Sondenende) reflektiert und tritt wieder aus.
// dicht: Medium schluckt den eindringenden Teil. Ergebnis: [Lage, Richtung, Stärke] oder null
function mpWelle(start, ende, tempo) {
    let s = 0;
    return (dt, y, n, dicht, oben, unten) => {
        const a = y - start, tief = Math.max(0, ende - y);
        s += dt * tempo;
        if (s > (dicht ? 2 * a : 2 * a + 2 * tief * n) + 60) s = 0;
        oben(s < a ? [start + s, 1, 1] : s < 2 * a ? [y - (s - a), -1, 0] : null);
        if (!unten) return;
        const d = (s - a) / n, rest = s - a - 2 * tief * n;
        unten(d < 0 ? null : dicht ? (d < Math.min(tief, 22) ? [y + d, 1, 1 - d / 22] : null)
            : d < tief ? [y + d, 1, 1] : d < 2 * tief ? [ende - (d - tief), -1, 1] : rest < a ? [y - rest, -1, .8] : null);
    };
}
function mpBogen(svg, farbe) {
    const b = mpReihe(3, i => mpNeu(svg, 'path', { fill: 'none', stroke: farbe, 'stroke-width': 4 - i * .8, 'stroke-linecap': 'round', opacity: 1 - i * .3 }));
    return (x, y, richtung, halb, staerke = 1, grenze = [-1e3, 1e3]) => b.forEach((e, i) => { // grenze: Bögen enden an der Oberfläche
        const yy = y - richtung * i * 9;
        e.style.display = y === null || yy < grenze[0] || yy > grenze[1] ? 'none' : '';
        if (y !== null) mpSetz(e, { d: `M${x - halb} ${yy - richtung * 4}Q${x} ${yy + richtung * 7} ${x + halb} ${yy - richtung * 4}`, opacity: (1 - i * .3) * staerke });
    });
}
function mpKopf(svg, x, y) {
    mpNeu(svg, 'rect', { x: x - 26, y: y - 44, width: 52, height: 30, rx: 7, fill: MP.hell });
    mpNeu(svg, 'rect', { x: x - 34, y: y - 14, width: 68, height: 8, fill: MP.wand });
}

// Reflexion an der Grenze Gas/Medium bei senkrechtem Auftreffen (Fresnel): n = √εr
const mpReflexion = dk => { const n = Math.sqrt(dk); return { n, r: (n - 1) / (n + 1) }; };
const MEDIEN = [['80', 'Wasser (DK 80)'], ['2.2', 'Öl (DK 2,2)']];

// Pfeil ab (x, y) um (dx, dy); kurze Pfeile verschwinden
function mpPfeil(svg, farbe, breite = 4) {
    const e = mpNeu(svg, 'path', { fill: 'none', stroke: farbe, 'stroke-width': breite, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    return (x, y, dx, dy, opacity = 1) => {
        const l = Math.hypot(dx, dy), k = Math.min(9, l * .5), ux = dx / (l || 1), uy = dy / (l || 1), X = x + dx, Y = y + dy;
        e.style.display = l < 4 ? 'none' : '';
        mpSetz(e, { opacity, d: mpLinie([[x, y], [X, Y]]) + mpLinie([[X - k * ux + k * .7 * uy, Y - k * uy - k * .7 * ux], [X, Y], [X - k * ux - k * .7 * uy, Y - k * uy + k * .7 * ux]]) });
    };
}

const PRINZIPIEN = {
    // Herleitung der Corioliskraft in vier Schritten, Kugel 1 kg
    cor_kreis: {
        regler: [{ id: 'w', name: 'Drehgeschwindigkeit ω', min: 0, max: 3, step: .1, n: 1, wert: 2, einheit: 'rad/s' }, { id: 'v', name: 'Geschwindigkeit im Rohr v', min: -1, max: 1, step: .1, n: 1, wert: .5, einheit: 'm/s' }],
        bau(svg) {
            const cx = 185, cy = 182, R = 150; // 150 Einheiten = 1 m
            mpNeu(svg, 'circle', { cx, cy, r: R + 14, fill: MP.dunkel, stroke: MP.wand, 'stroke-width': 3 });
            const rohr = mpNeu(svg, 'path', { stroke: MP.wand, 'stroke-width': 26 }), innen = mpNeu(svg, 'path', { stroke: MP.wasser, 'stroke-width': 19 });
            const bahn = mpNeu(svg, 'path', { fill: 'none', stroke: MP.hell, 'stroke-width': 2, 'stroke-dasharray': '3 6' });
            mpNeu(svg, 'circle', { cx, cy, r: 8, fill: MP.hell });
            const u = mpPfeil(svg, MP.blau, 5), F = mpPfeil(svg, MP.rot, 5), kugel = mpNeu(svg, 'circle', { r: 9, fill: MP.gelb });
            mpText(svg, 385, 40, 'Umfangstempo ω · r', { 'text-anchor': 'start', style: 'fill:' + MP.blau });
            mpNeu(svg, 'path', { d: 'M400 62V210H615', fill: 'none', stroke: MP.wand, 'stroke-width': 2 });
            mpText(svg, 615, 234, 'Radius r', { 'text-anchor': 'end', class: 'leise' });
            const gerade = mpNeu(svg, 'line', { x1: 400, y1: 210, x2: 600, stroke: MP.blau, 'stroke-width': 3 }), punkt = mpNeu(svg, 'circle', { r: 7, fill: MP.gelb });
            mpText(svg, 385, 290, 'Kraft auf das Rohr', { 'text-anchor': 'start', style: 'fill:' + MP.rot });
            mpText(svg, 385, 322, 'Bahn (gepunktet)', { 'text-anchor': 'start', class: 'leise' });
            let phi = -.6, r = .15, spur = [];
            return (dt, w) => { // halbe Geschwindigkeit
                phi += w.w * dt / 2; r += w.v * dt / 2;
                if (r > 1 || r < .15) { r = w.v >= 0 ? .15 : 1; spur = []; }
                const c = Math.cos(phi), s = Math.sin(phi), x = cx + R * r * c, y = cy + R * r * s, F0 = 2 * w.w * w.v;
                if (dt) { spur.push([x, y]); if (spur.length > 400) spur.shift(); }
                const d = `M${cx} ${cy}L${cx + (R + 10) * c} ${cy + (R + 10) * s}`;
                rohr.setAttribute('d', d); innen.setAttribute('d', d); bahn.setAttribute('d', spur.length > 1 ? mpLinie(spur) : '');
                mpSetz(kugel, { cx: x, cy: y });
                u(x, y, -s * w.w * r * 30, c * w.w * r * 30); F(x, y, s * F0 * 16, -c * F0 * 16);
                mpSetz(gerade, { y2: 210 - w.w * 46 }); mpSetz(punkt, { cx: 400 + 200 * r, cy: 210 - w.w * r * 46 });
                return [['Radius', mpDe(r, 2) + ' m'], ['Umfangstempo', mpDe(w.w * r, 2) + ' m/s'], ['Corioliskraft bei 1 kg', mpDe(Math.abs(F0), 1) + ' N'], ['Kugel läuft', w.v > 0 ? 'nach außen' : w.v < 0 ? 'nach innen' : 'gar nicht']];
            };
        }
    },
    cor_zwei: {
        regler: [],
        bau(svg) {
            // Maßstab: ω · r1 = 90, v = 110, Drehwinkel .44 → beide Änderungen sind v · ω · Δt = 48 Einheiten lang
            const px = 30, py = 300, r1 = 150, V = 110, D = .44;
            const rohr = [.3, 1].map(o => mpNeu(svg, 'path', { stroke: MP.wasser, 'stroke-width': 18, opacity: o }));
            mpNeu(svg, 'circle', { cx: px, cy: py, r: 8, fill: MP.hell });
            const a = [mpPfeil(svg, MP.gelb), mpPfeil(svg, MP.blau), mpPfeil(svg, MP.gelb), mpPfeil(svg, MP.blau)];
            const kugeln = [.4, 1].map(o => mpNeu(svg, 'circle', { r: 9, fill: MP.hell, opacity: o }));
            mpText(svg, 385, 34, '1. v ändert die Richtung', { 'text-anchor': 'start' });
            mpText(svg, 385, 186, '2. ω · r wird größer', { 'text-anchor': 'start' });
            const p = [MP.gelb, MP.gelb, MP.rot, MP.blau, MP.blau, MP.rot].map(c => mpPfeil(svg, c, 5));
            const strich = mpNeu(svg, 'line', { x1: 430, x2: 500, y1: 262, y2: 262, stroke: MP.wand, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' });
            const t1 = mpText(svg, 0, 0, 'v · ω · Δt', { 'text-anchor': 'start', style: 'fill:' + MP.rot }), t2 = mpText(svg, 516, 246, 'ω · v · Δt', { 'text-anchor': 'start', style: 'fill:' + MP.rot });
            let t = 0;
            return dt => {
                t = (t + dt) % 5;
                const k = Math.min(1, t / 2.8), d = D * k, c = Math.cos(d), s = Math.sin(d), U = 90 + V * d, r2 = r1 * U / 90;
                const x1 = px + r1, x2 = px + r2 * c, y2 = py - r2 * s;
                rohr[0].setAttribute('d', `M${px} ${py}H350`); rohr[1].setAttribute('d', `M${px} ${py}L${px + 320 * c} ${py - 320 * s}`);
                mpSetz(kugeln[0], { cx: x1, cy: py }); mpSetz(kugeln[1], { cx: x2, cy: y2 });
                a[0](x1, py, V * .8, 0, .4); a[1](x1, py, 0, -90 * .8, .4);
                a[2](x2, y2, V * .8 * c, -V * .8 * s); a[3](x2, y2, -U * .8 * s, -U * .8 * c);
                const y0 = 128;
                p[0](400, y0, V, 0, .45); p[1](400, y0, V * c, -V * s); p[2](400 + V, y0, V * (c - 1), -V * s);
                mpSetz(t1, { x: 522, y: y0 - 20 });
                p[3](430, 352, 0, -90, .45); p[4](480, 352, 0, -U); p[5](500, 262, 0, 90 - U);
                strich.style.opacity = t1.style.opacity = t2.style.opacity = k;
                return [['Anteil 1: ω · v', '1,0 m/s²'], ['Anteil 2: ω · v', '1,0 m/s²'], ['Zusammen: 2 · ω · v', '2,0 m/s²'], ['Kraft bei 1 kg', '2,0 N']];
            };
        }
    },
    cor_pendel: {
        regler: [{ id: 'a', name: 'Ausschlag nach jeder Seite', min: 10, max: 60, wert: 35, einheit: '°' }, { id: 'v', name: 'Geschwindigkeit im Rohr v', min: 0, max: 1, step: .1, n: 1, wert: .5, einheit: 'm/s' }],
        bau(svg) {
            const cx = 172, cy = 182, R = 150;
            mpNeu(svg, 'circle', { cx, cy, r: R + 10, fill: 'none', stroke: MP.wand, 'stroke-width': 2, 'stroke-dasharray': '4 7', opacity: .7 });
            const feld = mpNeu(svg, 'path', { fill: MP.dunkel }), rohr = mpNeu(svg, 'path', { stroke: MP.wand, 'stroke-width': 26 }), innen = mpNeu(svg, 'path', { stroke: MP.wasser, 'stroke-width': 19 });
            mpNeu(svg, 'circle', { cx, cy, r: 8, fill: MP.hell });
            const teile = mpReihe(6, i => ({ r: i / 6, e: mpNeu(svg, 'circle', { r: 5, fill: MP.gelb }) })), F = mpReihe(3, () => mpPfeil(svg, MP.rot, 5));
            mpText(svg, 380, 34, 'Ausschlag', { 'text-anchor': 'start' }); mpText(svg, 380, 204, 'Kraft auf das Rohr', { 'text-anchor': 'start', style: 'fill:' + MP.rot });
            const K = [[92, MP.hell], [262, MP.rot]].map(([y, c]) => { mpNeu(svg, 'line', { x1: 380, x2: 620, y1: y, y2: y, stroke: MP.wand, opacity: .5 }); return [y, mpNeu(svg, 'path', { fill: 'none', stroke: c, 'stroke-width': 3.5 }), mpNeu(svg, 'circle', { cx: 620, r: 6, fill: c })]; });
            mpText(svg, 620, 334, 'jetzt', { 'text-anchor': 'end', class: 'leise' });
            let ph = 0;
            return (dt, w) => { // Pendel mit 0,5 Hz, halbe Geschwindigkeit
                ph += dt * Math.PI / 2;
                const A = w.a * Math.PI / 180, th = A * Math.cos(ph), om = q => -A * Math.PI * Math.sin(q), c = Math.cos(th), s = Math.sin(th), F0 = 2 * om(ph) * w.v;
                const ecke = z => `${cx + (R + 10) * Math.cos(z)} ${cy + (R + 10) * Math.sin(z)}`, d = `M${cx} ${cy}L${ecke(th)}`;
                feld.setAttribute('d', `M${cx} ${cy}L${ecke(-A)}A${R + 10} ${R + 10} 0 0 1 ${ecke(A)}Z`);
                rohr.setAttribute('d', d); innen.setAttribute('d', d);
                teile.forEach(p => { p.r = (p.r + w.v * dt / 2) % 1; mpSetz(p.e, { cx: cx + (12 + R * p.r) * c, cy: cy + (12 + R * p.r) * s }); });
                F.forEach((z, i) => { const r = R * (.4 + i * .28), g = Math.sign(-F0) * 15; z(cx + r * c - s * g, cy + r * s + c * g, s * F0 * 12, -c * F0 * 12); }); // überall gleich, unabhängig vom Radius
                [q => A * Math.cos(q) * 40, q => -2 * om(q) * w.v * 7.5].forEach((g, i) => { K[i][1].setAttribute('d', mpLinie(mpReihe(81, j => [380 + j * 3, K[i][0] + g(ph - (80 - j) * .12)]))); mpSetz(K[i][2], { cy: K[i][0] + g(ph) }); });
                return [['Winkel', mpDe(Math.abs(th) * 180 / Math.PI, 0) + '°'], ['Drehgeschwindigkeit', mpDe(Math.abs(om(ph)), 1) + ' rad/s'], ['Corioliskraft bei 1 kg', mpDe(Math.abs(F0), 1) + ' N'], ['Größte Kraft', mpDe(2 * A * Math.PI * w.v, 1) + ' N']];
            };
        }
    },
    cor_haelften: {
        regler: [{ id: 'q', name: 'Massedurchfluss', max: 100, wert: 70, einheit: '%' }],
        bau(svg) {
            const Y = 175, H = 46, seiten = [[60, 1], [580, -1]];
            const rohr = [[MP.wand, 34], [MP.wasser, 25]].map(([c, b]) => mpNeu(svg, 'path', { fill: 'none', stroke: c, 'stroke-width': b, 'stroke-linejoin': 'round' }));
            const teile = mpReihe(20, i => ({ u: i / 20, e: mpNeu(svg, 'circle', { r: 4, fill: MP.hell }) }));
            seiten.forEach(([x]) => mpNeu(svg, 'circle', { cx: x, cy: Y, r: 11, fill: MP.hell }));
            mpText(svg, 190, 28, 'weg vom Drehpunkt', { style: 'fill:' + MP.gelb }); mpText(svg, 450, 28, 'hin zum Drehpunkt', { style: 'fill:' + MP.gelb });
            const fluss = [mpPfeil(svg, MP.gelb), mpPfeil(svg, MP.gelb)], F = [mpPfeil(svg, MP.rot, 6), mpPfeil(svg, MP.rot, 6)], dreh = seiten.map(() => [mpNeu(svg, 'path', { fill: 'none', stroke: MP.blau, 'stroke-width': 4 }), mpPfeil(svg, MP.blau)]), mitte = mpPfeil(svg, MP.hell, 6);
            const wirkung = [mpText(svg, 190, 345, 'bremst das Rohr', { style: 'fill:' + MP.rot }), mpText(svg, 450, 345, 'schiebt das Rohr an', { style: 'fill:' + MP.rot })];
            let ph = .5;
            return (dt, w) => {
                ph += dt * 1.5;
                const h = H * Math.cos(ph), v = -Math.sin(ph), q = w.q / 100, y = u => Y + h * (1 - Math.abs(2 * u - 1)); // v > 0: Mitte bewegt sich nach unten
                rohr.forEach(e => e.setAttribute('d', `M60 ${Y}L320 ${Y + h}L580 ${Y}`));
                teile.forEach(p => { p.u = (p.u + dt * q * .22) % 1; mpSetz(p.e, { cx: 60 + 520 * p.u, cy: y(p.u) }); });
                fluss.forEach((z, i) => z(150 + 260 * i, 46, 80 * q, 0));
                F.forEach((z, i) => { const f = v * q * 62 * (i ? 1 : -1); z(190 + 260 * i, y(.25) + Math.sign(f) * 24, 0, f); });
                dreh.forEach(([bogen, spitze], i) => { // Drehsinn um die Einspannung: links und rechts entgegengesetzt
                    const [x, z] = seiten[i], r = 44, g = Math.sign(v), an = Math.abs(v) > .15, e = .95;
                    bogen.style.display = an ? '' : 'none';
                    mpSetz(bogen, { d: mpLinie(mpReihe(13, j => { const b = -e + 2 * e * j / 12; return [x + z * r * Math.cos(b), Y + r * Math.sin(b)]; })) });
                    const X = x + z * r * Math.cos(e), Yb = Y + g * r * Math.sin(e);
                    spitze(X + z * 7, Yb - g * 5, -z * 9, g * 7, an ? 1 : 0);
                });
                mitte(320, Y + h + Math.sign(v) * 24, 0, v * 44);
                wirkung.forEach(e => { e.style.opacity = Math.min(1, Math.abs(v) * q * 3); });
                const um = Math.abs(v) < .15;
                return [['Rohrmitte', um ? 'kehrt um' : v > 0 ? 'nach unten' : 'nach oben'], ['Corioliskraft', um || !q ? 'fast null' : Math.abs(v) > .9 ? 'am größten' : 'mittel'], ['Linke Hälfte dreht', um ? 'nicht' : v > 0 ? 'rechtsherum' : 'linksherum'], ['Rechte Hälfte dreht', um ? 'nicht' : v > 0 ? 'linksherum' : 'rechtsherum']];
            };
        }
    },
    coriolis: {
        regler: [{ id: 'q', name: 'Massedurchfluss', max: 100, wert: 60, einheit: '%' }, { id: 'rho', name: 'Dichte', min: 600, max: 1800, step: 10, wert: 1000, einheit: 'kg/m³' }, { id: 'form', name: 'Bauform', wahl: [['bogen', 'zwei gebogene Rohre'], ['gerade', 'ein gerades Rohr']] }],
        bau(svg) {
            const X = u => 60 + 520 * u, N = 80, form = u => Math.sin(Math.PI * u) ** 2; // beidseitig fest eingespannt
            // gebogene Rohre als sauberer Kreisbogen: Sehne 440, Stich 96
            const R = (220 * 220 + 96 * 96) / 192, W = Math.asin(220 / R), KX = u => 320 + R * Math.sin(W * (2 * u - 1)), KY = u => 82 + 96 - R + R * Math.cos(W * (2 * u - 1));
            // Schrägbild: Die gebogenen Rohre schwingen quer zur Bogenebene (z), also nach vorn und hinten. Das gerade Rohr schwingt auf und ab.
            const ort = { bogen: (u, w, z) => [KX(u) + .1 * (z + w), KY(u) - .6 * (z + w)], gerade: (u, w) => [X(u), 118 + w] };
            // glatte Kurve: quadratische Bögen durch die Mittelpunkte statt gerader Stücke
            const glatt = p => { let d = `M${p[0][0].toFixed(2)} ${p[0][1].toFixed(2)}`; for (let i = 1; i < p.length - 1; i++) d += `Q${p[i][0].toFixed(2)} ${p[i][1].toFixed(2)} ${((p[i][0] + p[i + 1][0]) / 2).toFixed(2)} ${((p[i][1] + p[i + 1][1]) / 2).toFixed(2)}`; return d + `L${p.at(-1)[0].toFixed(2)} ${p.at(-1)[1].toFixed(2)}`; };
            const rohr = (g, z, s, b) => ({ z, s, e: [[MP.dunkel, b + 5], [MP.wand, b], [MP.wasser, b - 7]].map(([f, w]) => mpNeu(g, 'path', { fill: 'none', stroke: f, 'stroke-width': w, 'stroke-linejoin': 'round' })), teile: mpReihe(26, i => ({ u: i / 26, d: ((i * .618) % 1 - .5) * (b - 14), e: mpNeu(g, 'circle', { r: 2.6, fill: MP.hell }) })) });
            const stellen = [[.27, MP.gelb, 'Sensor Einlauf'], [.5, MP.hell, 'Erreger'], [.73, MP.blau, 'Sensor Auslauf']];
            const G = mpNeu(svg, 'g'), E = mpNeu(svg, 'g');
            // gebogen: Rohrleitung, hinteres Rohr, Sensoren dazwischen, vorderes Rohr, Verteilerstücke
            [[0, 74], [566, 74]].forEach(([x, b]) => { mpNeu(G, 'rect', { x, y: 62, width: b, height: 40, fill: MP.wasser }); [62, 102].forEach(y => mpNeu(G, 'line', { x1: x, x2: x + b, y1: y, y2: y, stroke: MP.wand, 'stroke-width': 5 })); });
            const hinten = rohr(G, 38, -1, 23), stab = stellen.map(([u, c]) => ({ u, e: mpNeu(G, 'line', { stroke: c, 'stroke-width': 9, 'stroke-linecap': 'round' }) })), vorn = rohr(G, -38, 1, 23);
            [60, 520].forEach(x => mpNeu(G, 'rect', { x, y: 32, width: 60, height: 100, rx: 14, fill: MP.hell }));
            // gerade: ein Rohr, Sensoren darüber
            [44, 580].forEach(x => mpNeu(E, 'rect', { x, y: 78, width: 16, height: 80, rx: 3, fill: MP.hell }));
            const einzel = rohr(E, 0, 1, 34), stange = stellen.map(([u, c]) => { mpNeu(E, 'rect', { x: X(u) - 13, y: 34, width: 26, height: 14, rx: 3, fill: 'none', stroke: c, 'stroke-width': 3 }); return { u, e: mpNeu(E, 'line', { x1: X(u), x2: X(u), y1: 42, stroke: c, 'stroke-width': 6 }) }; });
            stellen.forEach(([u, c, n]) => mpText(svg, X(u), 22, n, { style: 'fill:' + c }));
            const kraft = [.27, .73].map(u => ({ u, zeig: mpPfeil(svg, MP.rot, 5) }));
            const kraftText = mpText(svg, 320, 240, '', { style: 'fill:' + MP.rot });
            mpNeu(svg, 'line', { x1: 60, x2: 580, y1: 290, y2: 290, stroke: MP.wand, opacity: .5 });
            mpText(svg, 60, 244, 'Signale', { 'text-anchor': 'start', class: 'leise' });
            const kurven = [MP.gelb, MP.blau].map(f => mpNeu(svg, 'path', { fill: 'none', stroke: f, 'stroke-width': 3.5 }));
            const marken = [MP.gelb, MP.blau].map(f => mpNeu(svg, 'line', { y1: 250, y2: 332, stroke: f, 'stroke-width': 2, 'stroke-dasharray': '5 4' }));
            const dt_ = mpText(svg, 0, 354, 'Δt');
            let phase = 0;
            return (dt, w) => {
                // Zeitversatz hängt nur vom Massedurchfluss ab, der Phasenwinkel zusätzlich von der Frequenz
                const f = Math.sqrt(1600 / (600 + w.rho)), delta = .5 * w.q / 100 * f, eps = Math.tan(delta), k = .024 * f, bogen = w.form === 'bogen', o = ort[w.form];
                phase += dt * 2.6 * f;
                G.style.display = bogen ? '' : 'none'; E.style.display = bogen ? 'none' : '';
                const aus = u => (bogen ? 20 : 26) * form(u) * (Math.cos(phase) + eps * Math.sin(2 * Math.PI * u) * Math.sin(phase));
                (bogen ? [hinten, vorn] : [einzel]).forEach(r => {
                    const p = u => o(u, r.s * aus(u), r.z), d = glatt(mpReihe(N + 1, i => p(i / N)));
                    r.e.forEach(e => e.setAttribute('d', d));
                    r.teile.forEach(t => { t.u = (t.u + dt * w.q / 100 * .28 * 1000 / w.rho) % 1; const [x, y] = p(t.u); mpSetz(t.e, { cx: x, cy: y + t.d }); });
                });
                if (bogen) stab.forEach(s => { const a = o(s.u, aus(s.u), -38), b = o(s.u, -aus(s.u), 38); mpSetz(s.e, { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }); });
                else stange.forEach(s => mpSetz(s.e, { y2: 118 + aus(s.u) - 17 }));
                kraft.forEach((s, i) => { // am Einlauf gegen, am Auslauf mit der Rohrbewegung
                    const F = 44 * w.q / 100 * Math.sin(phase) * (i ? -1 : 1), r = Math.sign(F), [x, y] = o(s.u, aus(s.u), -38);
                    if (bogen) s.zeig(x + r * 2, y - r * 14, F * .16, -F); else s.zeig(x + (i ? 24 : -24), y + r * 22, 0, F);
                });
                const tx = 'Corioliskraft auf das ' + (bogen ? 'vordere ' : '') + 'Rohr'; if (kraftText.textContent !== tx) kraftText.textContent = tx;
                [delta, -delta].forEach((v, i) => {
                    kurven[i].setAttribute('d', mpLinie(mpReihe(131, j => [60 + j * 4, 290 - 32 * Math.cos(phase - k * (520 - j * 4) - v)])));
                    const nah = v + Math.PI / 2 + 2 * Math.PI * Math.round((phase - k * 260 - Math.PI / 2) / (2 * Math.PI)); // Nulldurchgang nahe der Mitte
                    const x = 580 - (phase - nah) / k;
                    mpSetz(marken[i], { x1: x, x2: x }); marken[i].x = x;
                });
                dt_.setAttribute('x', (marken[0].x + marken[1].x) / 2);
                return [['Zeitversatz Δt', w.q ? mpDe(w.q * .4, 0) + ' µs' : 'keiner'], ['Schwingfrequenz', mpDe(300 * f, 0) + ' Hz'], ['Phasenwinkel', mpDe(360 * 300 * f * w.q * .4e-6, 1) + '°'], ['Dichte', mpDe(w.rho, 0) + ' kg/m³']];
            };
        },
    },
    mid: {
        regler: [{ id: 'v', name: 'Mittlere Geschwindigkeit', max: 10, step: .1, wert: 3, einheit: 'm/s', n: 1 }, { id: 'med', name: 'Medium', wahl: [['ja', 'Wasser (leitet Strom)'], ['nein', 'Öl (leitet nicht)']] }],
        bau(svg) {
            const rohr = mpNeu(svg, 'svg', { x: 0, y: 0, width: 440, height: 364 });
            mpRohr(rohr, 70, 230);
            [77, 223].forEach(y => mpNeu(rohr, 'line', { x1: 0, x2: 440, y1: y, y2: y, stroke: MP.dunkel, 'stroke-width': 7 })); // isolierende Auskleidung
            mpNeu(rohr, 'rect', { x: 130, y: 60, width: 180, height: 180, rx: 24, fill: MP.gelb, opacity: .16 });
            const feld = mpReihe(9, i => mpText(rohr, 165 + (i % 3) * 55, 112 + Math.floor(i / 3) * 44, '', { style: 'fill:' + MP.gelb, opacity: .75 }));
            [[220, 74], [220, 226]].forEach(([cx, cy]) => mpNeu(rohr, 'circle', { cx, cy, r: 10, fill: MP.hell }));
            // Jedes Ion hat zwei Plätze an der Wand (oben und unten). Im Feld wandert es dorthin, wohin die Kraft zeigt
            const saum = [82, 192].map(y => mpNeu(rohr, 'rect', { x: 150, y, width: 172, height: 26, rx: 10, opacity: 0 }));
            const ionen = mpReihe(56, i => { const k = Math.floor(i / 2), y = 96 + (k * .5698 % 1) * 108; return { x: (k * .7549 % 1) * 460, y0: y, y, tief: (i * .618) % 1 * 24, q: i % 2 ? 1 : -1, f: 1.22 * (1 - Math.abs((y - 150) / 73) * .95) ** (1 / 7), e: mpNeu(rohr, 'circle', { r: 6 }) }; });
            const legende = [[MP.rot, 'positiv', 150], [MP.blau, 'negativ', 290]].map(([f, n, x]) => { const g = mpNeu(svg, 'g'); mpNeu(g, 'circle', { cx: x, cy: 281, r: 6, fill: f }); mpText(g, x + 14, 288, n, { 'text-anchor': 'start' }); return g; });
            const legText = mpText(svg, 16, 288, 'Ionen:', { 'text-anchor': 'start', class: 'leise' });
            mpText(svg, 16, 24, 'Von oben', { class: 'leise', 'text-anchor': 'start' });
            mpText(svg, 200, 50, 'Elektrode', { 'text-anchor': 'end' });
            // Querschnitt, Blick in Strömungsrichtung: linke Elektrode = obere in der Draufsicht
            const cx = 545, cy = 150;
            mpText(svg, cx, 32, 'Querschnitt', { class: 'leise' });
            mpNeu(svg, 'circle', { cx, cy, r: 62, fill: MP.wasser, 'fill-opacity': .45, stroke: MP.wand, 'stroke-width': 7 });
            mpNeu(svg, 'circle', { cx, cy, r: 55, fill: 'none', stroke: MP.dunkel, 'stroke-width': 7 });
            [78, 210].forEach(y => mpNeu(svg, 'rect', { x: cx - 34, y, width: 68, height: 13, rx: 4, fill: MP.gelb }));
            mpText(svg, cx, 66, 'Spule', { style: 'fill:' + MP.gelb }); mpText(svg, cx, 246, 'Spule', { style: 'fill:' + MP.gelb });
            const linien = [-26, 0, 26].map(x => mpNeu(svg, 'path', { fill: 'none', stroke: MP.gelb, 'stroke-width': 2.5 }));
            const quer = mpReihe(16, i => { const y = (Math.floor(i / 2) - 3.5) * 11; return { q: i % 2 ? 1 : -1, y, weit: Math.sqrt(47 * 47 - y * y) - 6 - (i >> 1) % 2 * 9, x0: ((i * .618) % 1 - .5) * 50, x: 0, e: mpNeu(svg, 'circle', { r: 4.5 }) }; });
            [-54, 54].forEach(x => mpNeu(svg, 'circle', { cx: cx + x, cy, r: 8, fill: MP.hell }));
            const zeichen = [[246, 52], [246, 262], [cx - 78, 156], [cx + 78, 156]].map(([x, y]) => mpText(svg, x, y, '', { 'font-weight': 700 }));
            mpText(svg, 624, 288, 'Elektrodenspannung', { 'text-anchor': 'end', style: 'fill:' + MP.gelb });
            mpNeu(svg, 'line', { x1: 16, x2: 624, y1: 328, y2: 328, stroke: MP.wand, opacity: .5 });
            const kurve = mpNeu(svg, 'path', { fill: 'none', stroke: MP.gelb, 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
            let t = 0;
            const pol = z => Math.floor(z / 3) % 2 ? -1 : 1;
            return (dt, w) => {
                t += dt;
                const an = w.med === 'ja', b = pol(t + 600), U = an ? w.v * .5 : 0;
                feld.forEach(e => { e.textContent = b > 0 ? '⊗' : '⊙'; });
                linien.forEach((e, i) => { const x = cx + (i - 1) * 26, h = i === 1 ? 46 : 38, s = b * h; mpSetz(e, { d: `M${x} ${cy - s}V${cy + s}M${x - 5} ${cy + s - b * 8}L${x} ${cy + s}L${x + 5} ${cy + s - b * 8}` }); });
                ionen.forEach(p => {
                    const ds = dt * w.v * 28 * p.f; p.x += ds;
                    if (p.x > 450) { p.x -= 460; p.y = p.y0; }
                    if (an && p.x > 130 && p.x < 325) p.y += ((p.q * b > 0 ? 88 + p.tief : 212 - p.tief) - p.y) * (1 - Math.exp(-ds * .035)); // Lorentzkraft: v nach rechts, Feld ins Bild → plus nach oben
                    else if (p.x >= 325) p.y += (p.y0 - p.y) * (1 - Math.exp(-ds * .02)); // hinter dem Feld mischen sich die Ionen wieder
                    mpSetz(p.e, { cx: p.x + p.q * 4, cy: p.y, fill: !an ? MP.wand : p.q > 0 ? MP.rot : MP.blau });
                });
                quer.forEach(p => { // Querschnitt: links liegt die obere Elektrode der Draufsicht
                    const ziel = U ? -p.q * b * p.weit : p.x0; p.x += (ziel - p.x) * (1 - Math.exp(-dt * w.v * .9));
                    mpSetz(p.e, { cx: cx + p.x, cy: cy + p.y, fill: !an ? MP.wand : p.q > 0 ? MP.rot : MP.blau });
                });
                saum.forEach((e, i) => mpSetz(e, { fill: (i ? -b : b) > 0 ? MP.rot : MP.blau, opacity: U ? .3 : 0 }));
                legende.forEach(g => { g.style.display = an ? '' : 'none'; }); legText.textContent = an ? 'Ionen:' : 'Öl: kaum Ionen';
                zeichen.forEach((e, i) => { const plus = (i % 2 ? -b : b) > 0; e.textContent = U ? (plus ? '+' : '−') : ''; e.style.fill = plus ? MP.rot : MP.blau; });
                kurve.setAttribute('d', mpLinie(mpReihe(507, i => [16 + i * 1.2, 328 - pol(t + 600 - (506 - i) * .02) * U * 5])));
                return [['Messspannung', an ? '± ' + mpDe(U, 2) + ' mV' : 'kein Signal'], ['Volumendurchfluss', an ? mpDe(w.v * Math.PI / 4 * .01 * 3600, 0) + ' m³/h' : 'nicht messbar']];
            };
        },
    },
    vortex: {
        regler: [{ id: 'v', name: 'Geschwindigkeit am Staukörper', max: 10, step: .1, wert: 3, einheit: 'm/s', n: 1 }],
        bau(svg) {
            const M = 145, D = 36, A = 150, REIHE = 21; // Staukörperbreite, Abstand gleichsinniger Wirbel, halber Reihenabstand (h/A = 0,28 nach Kármán)
            mpRohr(svg, 50, 240);
            const teile = mpTeilchen(svg, 80, 60, 230, 2.6, MP.hell);
            const wirbel = mpReihe(10, i => mpNeu(svg, 'path', { fill: 'none', stroke: i % 2 ? MP.blau : MP.gelb, 'stroke-width': 3, 'stroke-linecap': 'round' }));
            mpNeu(svg, 'path', { d: `M150 ${M - D / 2}V${M + D / 2}L178 ${M + 9}V${M - 9}Z`, fill: MP.hell }); mpText(svg, 150, 30, 'Staukörper');
            const paddel = mpNeu(svg, 'line', { x1: 252, y1: M, x2: 292, y2: M, stroke: MP.rot, 'stroke-width': 7, 'stroke-linecap': 'round' }); mpText(svg, 290, 30, 'Sensorpaddel', { style: 'fill:' + MP.rot });
            mpText(svg, 16, 280, 'Sensorsignal über der Zeit', { 'text-anchor': 'start', class: 'leise' });
            const kurve = mpNeu(svg, 'path', { fill: 'none', stroke: MP.rot, 'stroke-width': 3 });
            const spirale = mpReihe(26, i => [i / 25 * 15 * Math.cos(i * .42), i / 25 * 15 * Math.sin(i * .42)]);
            let weg = 0;
            const lage = i => 188 + ((weg + i * A / 2) % (5 * A)); // gerade i: obere Reihe
            const kraft = z => -Math.cos((z - 90) / A * 2 * Math.PI); // Unterdruck des oberen Wirbels zieht das Paddel nach oben
            return (dt, w) => {
                const da = w.v >= .4, U = w.v * 22, Uw = U * .86; // Wirbel laufen etwas langsamer als die Strömung
                weg += dt * Uw;
                const orte = wirbel.map((e, i) => ({ x: lage(i), y: M + (i % 2 ? REIHE : -REIHE), s: i % 2 ? -1 : 1 }));
                const G = 59 * U / (2 * Math.PI); // Zirkulation passend zur Wandergeschwindigkeit der Wirbelstraße
                for (let k = 0; k < 2; k++) teile.forEach(p => {
                    const x = p.x - 164, y = p.y - M, r2 = Math.max(400, x * x + y * y), R2 = 420;
                    let u = U * p.f * (1 - R2 * (x * x - y * y) / (r2 * r2)), v = -U * 2 * R2 * x * y / (r2 * r2);
                    if (x > 0 && Math.abs(y) < 18) u *= .55 + Math.min(.4, x / 500); // Nachlauf
                    if (da) orte.forEach(o => {
                        if (o.x > 660) return;
                        const dx = p.x - o.x, dy = p.y - o.y, q = dx * dx + dy * dy + 1, st = G * o.s * Math.min(1, (o.x - 188) / 40) * (1 - Math.exp(-q / 110)) / q;
                        u -= st * dy; v += st * dx; // oben im Uhrzeigersinn, unten dagegen
                    });
                    p.x += u * dt / 2; p.y = Math.max(58, Math.min(232, p.y + v * dt / 2));
                    if (p.x > 650) { p.x -= 660; p.y = p.y0; }
                });
                teile.forEach(p => {
                    const x = p.x - 164, y = p.y - M, r = Math.hypot(x, y);
                    if (r < 21) { p.y = M + (y < 0 ? -1 : 1) * Math.sqrt(441 - x * x); }
                    mpSetz(p.e, { cx: p.x, cy: p.y });
                });
                wirbel.forEach((e, i) => {
                    const o = orte[i];
                    e.style.display = da && o.x < 655 ? '' : 'none';
                    mpSetz(e, { d: mpLinie(spirale.map(([a, b]) => [a, o.s > 0 ? b : -b])), opacity: Math.max(.25, 1 - (o.x - 188) / 620), transform: `translate(${o.x.toFixed(1)} ${o.y}) rotate(${(weg * 2.6 * o.s).toFixed(1)}) scale(${Math.min(1, (o.x - 184) / 45).toFixed(2)})` });
                });
                const pa = M + (da ? kraft(weg) * (4 + w.v * .5) : 0); mpSetz(paddel, { y1: pa, y2: pa }); // oben am Rohr eingespannt: weicht als Ganzes zur Seite aus
                kurve.setAttribute('d', mpLinie(mpReihe(609, i => [16 + i, 320 + (da ? (8 + w.v * 1.8) * kraft(weg - (608 - i) / 50 * Uw) : 0)]))); // feste Zeitachse, 50 Punkte = 1 s
                return [['Wirbelfrequenz', da ? mpDe(.2 * w.v / .025, 0) + ' Hz' : 'keine Wirbel'], ['Messwert', da ? mpDe(w.v, 1) + ' m/s' : w.v ? 'unter Messgrenze' : '0 m/s']];
            };
        },
    },
    thermisch: {
        regler: [{ id: 'q', name: 'Massedurchfluss', max: 100, wert: 40, einheit: '%' }],
        bau(svg) {
            mpRohr(svg, 50, 215, '#24504b');
            const glut = mpNeu(svg, 'ellipse', { cy: 134, fill: MP.rot, opacity: .28 });
            const teile = mpTeilchen(svg, 70, 62, 204, 4, MP.blau);
            teile.forEach(p => { p.warm = 0; });
            [[230, MP.blau], [390, MP.rot]].forEach(([x, f]) => { mpNeu(svg, 'rect', { x: x - 9, y: 22, width: 18, height: 100, fill: MP.wand }); mpNeu(svg, 'rect', { x: x - 7, y: 116, width: 14, height: 36, rx: 6, fill: f }); });
            mpText(svg, 214, 36, 'Gastemperatur', { 'text-anchor': 'end' }); mpText(svg, 406, 36, 'Fühler beheizt', { 'text-anchor': 'start' });
            mpNeu(svg, 'path', { d: 'M150 240V335H600', fill: 'none', stroke: MP.wand, 'stroke-width': 2 });
            mpText(svg, 140, 262, 'Heizleistung', { 'text-anchor': 'end', class: 'leise' }); mpText(svg, 600, 356, 'Massedurchfluss', { 'text-anchor': 'end', class: 'leise' });
            const P = q => .22 + .78 * Math.sqrt(q / 100), gx = q => 150 + q * 4.3, gy = q => 335 - 88 * P(q);
            mpNeu(svg, 'path', { d: mpLinie(mpReihe(201, i => [gx(i * i / 400), gy(i * i / 400)])), fill: 'none', stroke: MP.rot, 'stroke-width': 3 });
            const punkt = mpNeu(svg, 'circle', { r: 9, fill: MP.gelb });
            let t = 0;
            return (dt, w) => {
                t += dt;
                mpLauf(teile, dt * w.q * 3);
                teile.forEach((p, i) => {
                    if (p.neu) { p.warm = 0; p.neu = false; }
                    // Wärme bleibt in einer dünnen Schicht und vermischt sich stromab
                    p.warm = Math.hypot(p.x - 390, p.y - 134) < 24 ? 1 : Math.max(0, p.warm - dt * .5);
                    mpSetz(p.e, { cx: p.x + 2 * Math.sin(t * 3 + i), cy: p.y + 2 * Math.cos(t * 2.6 + i * 2), fill: p.warm > 0 ? `color-mix(in srgb, ${MP.rot} ${Math.round(p.warm * 100)}%, ${MP.blau})` : MP.blau });
                });
                const s = Math.sqrt(w.q / 100); // warme Schicht wird mit der Strömung dünner und nach hinten gezogen
                mpSetz(glut, { cx: 390 + 26 * Math.min(1, s * 2), rx: 40 + 14 * Math.min(1, s * 2) - 20 * s, ry: 42 - 22 * s });
                mpSetz(punkt, { cx: gx(w.q), cy: gy(w.q) });
                return [['Heizleistung', mpDe(P(w.q) * 100, 0) + ' %'], ['Übertemperatur', 'konstant'], ['Steigung der Kurve', w.q < 10 ? 'steil' : w.q < 50 ? 'mittel' : 'flach']];
            };
        },
    },
    us_durchfluss: {
        regler: [{ id: 'v', name: 'Mittlere Geschwindigkeit', max: 5, step: .1, wert: 2, einheit: 'm/s', n: 1 }, { id: 'n', name: 'Anzahl der Traversen', min: 1, max: 4, wert: 2, einheit: '' }],
        bau(svg) {
            const O = 84, H = 116; // Rohr, 1 Traverse = 45° schräg einmal durch das Rohr
            mpRohr(svg, O, O + H);
            const teile = mpTeilchen(svg, 44, O + 10, O + H - 10, 3, MP.hell);
            const weg = mpNeu(svg, 'path', { fill: 'none', stroke: MP.hell, 'stroke-width': 2, 'stroke-dasharray': '4 6', opacity: .7 }), winkel = mpNeu(svg, 'path', { fill: 'none', stroke: MP.hell, 'stroke-width': 1.5, opacity: .8 }), alpha = mpText(svg, 0, 0, 'α');
            const sensor = ['A', 'B'].map(n => ({ k: mpNeu(svg, 'path', { fill: MP.hell }), t: mpText(svg, 0, 0, 'Sensor ' + n) }));
            const puls = [MP.gelb, MP.blau].map(f => mpReihe(3, i => mpNeu(svg, 'line', { stroke: f, 'stroke-width': 5 - i, 'stroke-linecap': 'round', opacity: 1 - i * .28 })));
            const balken = [[MP.gelb, 'A nach B (mit)', 290], [MP.blau, 'B nach A (gegen)', 332]].map(([f, n, y]) => {
                mpText(svg, 230, y + 6, n, { 'text-anchor': 'end' });
                return mpNeu(svg, 'rect', { x: 245, y: y - 11, height: 22, rx: 3, fill: f });
            });
            let t = 0, alt = 0;
            return (dt, w) => {
                const n = w.n, x0 = 320 - n * H / 2, ecke = i => [x0 + i * H, i % 2 ? O + H : O];
                if (n !== alt) { alt = n; t = 0; }
                mpLauf(teile, dt * w.v * 32);
                teile.forEach(p => mpSetz(p.e, { cx: p.x, cy: p.y }));
                weg.setAttribute('d', mpLinie(mpReihe(n + 1, ecke)));
                mpSetz(winkel, { d: `M${x0 + 42} ${O + 5}A38 38 0 0 1 ${x0 + 29} ${O + 29}` }); mpSetz(alpha, { x: x0 + 54, y: O + 27 });
                sensor.forEach((s, i) => { const [x, y] = ecke(i * n), o = y === O ? -1 : 1, r = i ? -1 : 1; mpSetz(s.k, { d: `M${x - 24} ${y + o * 5}H${x + 24}V${y + o * (r > 0 ? 14 : 30)}L${x - 24} ${y + o * (r > 0 ? 30 : 14)}Z` }); mpSetz(s.t, { x, y: o < 0 ? y - 40 : y + 50 }); });
                // Balkenlänge ~ Schallweg, der Unterschied ist stark übertrieben
                const dauer = [1, -1].map(s => 1.5 * n / (1 + s * w.v * .055));
                t += dt; if (t > dauer[1] + 1.4) t = 0;
                puls.forEach((g, r) => g.forEach((e, i) => {
                    const a = t / dauer[r] - i * .045 / n, s = (r ? 1 - a : a) * n, k = Math.min(n - 1, Math.max(0, Math.floor(s))), z = k % 2 ? -1 : 1, x = x0 + s * H, y = ecke(k)[1] + z * (s - k) * H;
                    e.style.display = a > 0 && a < 1 ? '' : 'none';
                    mpSetz(e, { x1: x - 10, y1: y + z * 10, x2: x + 10, y2: y - z * 10 });
                }));
                balken.forEach((e, r) => mpSetz(e, { width: Math.min(t, dauer[r]) * 45 }));
                const L = n * .1 * Math.SQRT2, zeit = s => L / (1480 + s * w.v * Math.SQRT1_2) * 1e6;
                return [['Mit der Strömung', mpDe(zeit(1), 2) + ' µs'], ['Gegen die Strömung', mpDe(zeit(-1), 2) + ' µs'], ['Unterschied', mpDe((zeit(-1) - zeit(1)) * 1000, 0) + ' ns'], ['Schallweg', mpDe(L * 1000, 0) + ' mm'], ['Sensoren', n % 2 ? 'gegenüber' : 'gleiche Seite'], ['Durchfluss', mpDe(w.v * Math.PI / 4 * .01 * 3600, 0) + ' m³/h']];
            };
        },
    },
    radar: {
        regler: [{ id: 'h', name: 'Füllstand', max: 90, wert: 45, einheit: '%' }, { id: 'med', name: 'Medium', wahl: MEDIEN }],
        bau(svg) {
            const tank = mpTank(svg, 290), x = tank.mitte, kegel = mpNeu(svg, 'path', { fill: MP.gelb, opacity: .13 }), T = Math.tan(4 * Math.PI / 180); // 8° Abstrahlwinkel
            mpKopf(svg, x, tank.oben); mpNeu(svg, 'path', { d: `M${x - 9} 56H${x + 9}L${x + 13} 76H${x - 13}Z`, fill: MP.hell });
            const bogen = mpBogen(svg, MP.gelb), drin = mpBogen(svg, MP.blau), echo = mpEcho(svg, tank.oben, 356), welle = mpWelle(78, tank.boden, 115);
            const boden = mpText(svg, 0, 0, 'Bodenecho', { 'text-anchor': 'start', class: 'leise' });
            return (dt, w) => {
                const y = tank.setze(dt, w.h / 100), { n, r } = mpReflexion(+w.med), dicht = +w.med > 10, halb = weg => 12 + weg * T;
                mpSetz(kegel, { d: `M${x - 12} 78H${x + 12}L${x + halb(y - 78)} ${y}H${x - halb(y - 78)}Z` });
                welle(dt, y, n, dicht,
                    p => p ? bogen(x, p[0], p[1], halb(p[1] > 0 ? p[0] - 78 : 2 * y - 78 - p[0]), p[2] || .3 + r * .7, [76, y + 1]) : bogen(x, null, 1, 0), // Echo läuft weiter auseinander
                    p => p ? drin(x, p[0], p[1], halb(p[0] - 78 + (p[1] < 0 ? tank.boden - p[0] : 0)), p[2] * (1 - r * .7), p[0] >= y ? [y - 1, tank.boden] : [76, y]) : drin(x, null, 1, 0));
                const schein = y + (tank.boden - y) * n, sb = dicht ? 0 : 120 * Math.exp(-(tank.boden - y) / 260);
                echo([[tank.oben + 4, 60, 7], [y, 190 * r, 5], ...(sb ? [[schein, sb, 5]] : [])], y);
                boden.style.display = sb && schein < 350 ? '' : 'none'; mpSetz(boden, { x: Math.min(414 + sb, 496), y: schein + (sb > 104 ? -16 : 6) });
                const d = 5 * (1 - w.h / 100);
                return [['Laufzeit', mpDe(2 * d / .299792, 1) + ' ns'], ['Abstand', mpDe(d, 2) + ' m'], ['Füllstand', mpDe(5 - d, 2) + ' m'], ['Reflektierte Leistung', mpDe(r * r * 100, 0) + ' %']];
            };
        },
    },
    gef_radar: {
        regler: [{ id: 'h', name: 'Füllstand', max: 90, wert: 45, einheit: '%' }, { id: 'med', name: 'Medium', wahl: MEDIEN }],
        bau(svg) {
            const tank = mpTank(svg, 290), x = tank.mitte, ende = tank.boden - 14;
            mpNeu(svg, 'line', { x1: x, x2: x, y1: 50, y2: ende, stroke: MP.hell, 'stroke-width': 6, 'stroke-linecap': 'round' }); mpKopf(svg, x, tank.oben);
            mpText(svg, x + 34, 100, 'Sonde', { 'text-anchor': 'start', class: 'leise' });
            const ringe = [MP.gelb, MP.blau].map(f => mpReihe(3, i => mpNeu(svg, 'ellipse', { cx: x, rx: 24, ry: 7, fill: 'none', stroke: f, 'stroke-width': 4 - i })));
            const echo = mpEcho(svg, tank.oben, 356), welle = mpWelle(62, ende, 115), zeige = (g, p, st, von, bis) => g.forEach((e, i) => { const yy = p && p[0] - p[1] * i * 8; e.style.display = p && yy >= von && yy <= bis ? '' : 'none'; if (p) mpSetz(e, { cy: yy, opacity: st * (1 - i * .3) }); });
            const boden = mpText(svg, 0, 0, 'Sondenende', { 'text-anchor': 'start', class: 'leise' });
            return (dt, w) => {
                const y = tank.setze(dt, w.h / 100), { n, r } = mpReflexion(+w.med), dicht = +w.med > 10;
                welle(dt, y, n, dicht, p => zeige(ringe[0], p, p && p[2] || .3 + r * .7, 60, y + 1), p => zeige(ringe[1], p, p ? p[2] * (1 - r * .7) : 0, p && p[0] >= y ? y - 1 : 60, p && p[0] >= y ? ende + 1 : y));
                const schein = y + Math.max(0, ende - y) * n, sb = dicht ? 0 : 120 * Math.exp(-(ende - y) / 260);
                echo([[tank.oben + 4, 60, 7], [y, 190 * r, 5], ...(sb ? [[schein, sb, 5]] : [])], y);
                boden.style.display = sb && schein < 350 ? '' : 'none'; mpSetz(boden, { x: Math.min(414 + sb, 496), y: schein + (sb > 104 ? -16 : 6) });
                const d = 5 * (1 - w.h / 100);
                return [['Laufzeit', mpDe(2 * d / .299792, 1) + ' ns'], ['Abstand', mpDe(d, 2) + ' m'], ['Füllstand', mpDe(5 - d, 2) + ' m'], ['Reflektierte Leistung', mpDe(r * r * 100, 0) + ' %']];
            };
        },
    },
    us_fuellstand: {
        regler: [{ id: 'h', name: 'Füllstand', max: 98, wert: 45, einheit: '%' }, { id: 'T', name: 'Lufttemperatur', min: -10, max: 60, wert: 20, einheit: '°C' }],
        bau(svg) {
            const tank = mpTank(svg), x = tank.mitte, sperr = (tank.boden - tank.oben) * .08, T = Math.tan(4.5 * Math.PI / 180); // 9° Abstrahlwinkel wie FMU42 (Blockdistanz 0,4 m)
            mpNeu(svg, 'rect', { x: tank.links + 3, y: tank.oben, width: tank.rechts - tank.links - 6, height: sperr, fill: MP.rot, opacity: .3 });
            mpText(svg, tank.links + 10, tank.oben + 17, 'Blockdistanz', { 'text-anchor': 'start', 'font-size': 13 });
            mpKopf(svg, x, tank.oben); mpNeu(svg, 'rect', { x: x - 20, y: 54, width: 40, height: 10, rx: 3, fill: MP.hell });
            const bogen = mpBogen(svg, MP.blau), echo = mpEcho(svg, tank.oben, tank.boden), welle = mpWelle(64, tank.boden, 105), halb = weg => 18 + weg * T;
            return (dt, w) => {
                const y = tank.setze(dt, w.h / 100), zu = w.h > 92, c = 331.3 * Math.sqrt(1 + w.T / 273.15), d = 5 * (1 - w.h / 100), t = 2 * d / c;
                welle(dt * c / 343.2, Math.max(66, y), 1, true, p => p ? bogen(x, p[0], p[1], halb(p[1] > 0 ? p[0] - 64 : 2 * y - 64 - p[0]), p[2] || .75, [62, y + 1]) : bogen(x, null, 1, 0));
                echo([[tank.oben, 190, 14], [y, zu ? 0 : 150 - 70 * (1 - w.h / 100), 5]], y);
                return [['Laufzeit', mpDe(t * 1000, 1) + ' ms'], ['Schallgeschwindigkeit', mpDe(c, 0) + ' m/s'], ['Füllstand', zu ? 'nicht messbar' : mpDe(5 - d, 2) + ' m'], ['Ohne Temperaturausgleich', zu ? 'nicht messbar' : mpDe(5 - t * 343.2 / 2, 2) + ' m']];
            };
        },
    },
    kapazitiv: {
        regler: [{ id: 'h', name: 'Füllstand', max: 100, wert: 45, einheit: '%' }, { id: 'med', name: 'Medium', wahl: [['oel', 'Öl (unter 1 µS/cm, DK 2,2)'], ['wasser', 'Wasser (ab 100 µS/cm)']] }],
        bau(svg) {
            const tank = mpTank(svg), x = tank.mitte, ende = tank.boden - 12;
            const linien = mpReihe(28, i => { const l = i % 2, yy = 80 + Math.floor(i / 2) * 18, g = mpNeu(svg, 'path', { fill: 'none', stroke: MP.gelb }); return { l, yy, g }; });
            mpNeu(svg, 'line', { x1: x, x2: x, y1: 50, y2: ende, stroke: '#55796f', 'stroke-width': 24, 'stroke-linecap': 'round' });
            const mantel = mpNeu(svg, 'line', { x1: x, x2: x, y2: ende, stroke: MP.gelb, 'stroke-width': 24, 'stroke-linecap': 'round' });
            mpNeu(svg, 'line', { x1: x, x2: x, y1: 50, y2: ende, stroke: MP.hell, 'stroke-width': 11, 'stroke-linecap': 'round' }); mpKopf(svg, x, tank.oben);
            mpNeu(svg, 'path', { d: 'M400 80V310H610', fill: 'none', stroke: MP.wand, 'stroke-width': 2 });
            mpText(svg, 400, 62, 'Kapazität', { 'text-anchor': 'start', class: 'leise' }); mpText(svg, 610, 336, 'Füllstand', { 'text-anchor': 'end', class: 'leise' });
            const skala = mpText(svg, 412, 96, '', { 'text-anchor': 'start', class: 'leise' });
            const gerade = mpNeu(svg, 'line', { x1: 400, x2: 600, stroke: MP.gelb, 'stroke-width': 3 }), punkt = mpNeu(svg, 'circle', { r: 9, fill: MP.hell });
            // pF je Meter: Tank Ø 1 m, Stab 16 mm, Kunststoffisolierung (DK 2,1) bis 20 mm. Isolierung und Medium liegen in Reihe;
            // leitendes Medium liegt auf Tankpotenzial, dann zählt nur die Isolierung.
            const e0 = 2 * Math.PI * 8.854, iso = Math.log(20 / 16) / 2.1, je = dk => e0 / (iso + Math.log(1000 / 20) / dk), LEER = je(1), OEL = je(2.2), WASSER = e0 / iso;
            let t = 0;
            return (dt, w) => {
                t += dt;
                const y = tank.setze(dt, w.h / 100), leitet = w.med === 'wasser', C = h => 2 * (LEER * (1 - h) + (leitet ? WASSER : OEL) * h), max = leitet ? 1100 : 70;
                const feld = Math.sin(t * 2.4), r = feld > 0 ? 1 : -1; // Wechselspannung: Feld kehrt sich um
                linien.forEach(({ l, yy, g }) => {
                    const drin = yy > y, a = l ? x + 14 : x - 14, b = l ? tank.rechts - 6 : tank.links + 6, s = l ? 1 : -1, sp = r > 0 ? b : a, z = -s * r * 7;
                    g.style.display = drin && leitet ? 'none' : '';
                    mpSetz(g, { d: `M${a} ${yy}H${b}M${sp + z} ${yy - 4}L${sp} ${yy}L${sp + z} ${yy + 4}`, 'stroke-width': drin ? 3.5 : 1.6, opacity: Math.abs(feld) * (drin ? .95 : .6) });
                });
                mantel.style.display = leitet && w.h > 4 ? '' : 'none'; mpSetz(mantel, { y1: Math.min(y + 10, ende), opacity: .35 + .65 * Math.abs(feld) });
                const gy = h => 310 - 200 * C(h) / max;
                skala.textContent = 'voll: ' + mpDe(C(1), 0) + ' pF';
                mpSetz(gerade, { y1: gy(0), y2: gy(1) }); mpSetz(punkt, { cx: 400 + 2 * w.h, cy: gy(w.h / 100) });
                return [['Kapazität', mpDe(C(w.h / 100), leitet ? 0 : 1) + ' pF'], ['Leerer Behälter', mpDe(C(0), 1) + ' pF'], ['Zunahme je cm', mpDe(((leitet ? WASSER : OEL) - LEER) / 100, 2) + ' pF'], ['Füllstand', mpDe(w.h / 50, 2) + ' m']];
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
        const lies = () => { w[r.id] = r.wahl ? e.value : +e.value; if (!r.wahl) b.textContent = r.zeig ? r.zeig(w[r.id]) : mpDe(w[r.id], r.n || 0) + ' ' + r.einheit; };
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
