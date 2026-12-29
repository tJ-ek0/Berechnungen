// QR-Code-Generator: Inhalt zusammensetzen, Etikett zeichnen, drucken und als Bild speichern. Nichts wird gespeichert oder übertragen.
'use strict';
qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']; // sonst werden Umlaute falsch gelesen

// ============ INHALTE ============
const qrDatum = iso => /^\d{4}-\d\d-\d\d$/.test(iso) ? iso.split('-').reverse().join('.') : '';
const wlanMaske = t => t.replace(/([\\;,":])/g, '\\$1');
const vcardMaske = t => t.replace(/([\\;,])/g, '\\$1');

const QR_INHALT = {
    text: w => ({ inhalt: w.t_text.trim(), titel: '' }),
    geraet: w => ({
        inhalt: [['Messstelle', w.g_stelle], ['Gerät', w.g_geraet], ['Seriennummer', w.g_sn], ['Letzte Kalibrierung', qrDatum(w.g_letzte)], ['Nächste Kalibrierung', qrDatum(w.g_naechste)], ['Bemerkung', w.g_bem]]
            .filter(([, x]) => x.trim()).map(([n, x]) => n + ': ' + x.trim()).join('\n'),
        titel: w.g_stelle.trim() || w.g_geraet.trim(),
    }),
    // Leerzeichen am Rand können zu Name und Passwort gehören, deshalb bleiben sie stehen
    wlan: w => ({
        inhalt: w.w_name.trim() ? 'WIFI:T:' + w.w_art + ';S:' + wlanMaske(w.w_name) + ';' + (w.w_art === 'nopass' ? '' : 'P:' + wlanMaske(w.w_pass) + ';') + (w.w_versteckt ? 'H:true;' : '') + ';' : '',
        titel: w.w_name.trim() && 'WLAN ' + w.w_name.trim(),
    }),
    kontakt: w => {
        const [vor, nach, firma, tel, mail] = ['k_vor', 'k_nach', 'k_firma', 'k_tel', 'k_mail'].map(k => w[k].trim()), name = [vor, nach].filter(Boolean).join(' ') || firma;
        return {
            inhalt: name ? ['BEGIN:VCARD', 'VERSION:3.0', 'N:' + vcardMaske(nach) + ';' + vcardMaske(vor) + ';;;', 'FN:' + vcardMaske(name), firma && 'ORG:' + vcardMaske(firma), tel && 'TEL:' + tel, mail && 'EMAIL:' + mail, 'END:VCARD'].filter(Boolean).join('\r\n') : '',
            titel: name,
        };
    },
};
function qrListe(text) {
    return text.split(/\r?\n/).filter(z => z.trim()).map(z => {
        const i = z.includes('\t') ? z.indexOf('\t') : z.indexOf(';');
        const titel = (i < 0 ? z : z.slice(0, i)).trim(), inhalt = (i < 0 ? z : z.slice(i + 1)).trim();
        return { titel, inhalt: inhalt || titel };
    }).filter(e => e.inhalt);
}
// null: zu viel Text für einen Code
function qrBauen(text, robust) {
    try { const q = qrcode(0, robust ? 'H' : 'M'); q.addData(text); q.make(); return q; } catch (e) { return null; }
}

// ============ SEITE ============
(() => {
    const $ = id => document.getElementById(id), VORSCHAU = 24, RAND = 4; // vier Kästchen freier Rand gehören zum Code
    const felder = [...document.querySelectorAll('#eingaben :is(input, select, textarea)')];
    let art = 'text', etiketten = [];
    const mm = (x, n = 1) => x.toFixed(n).replace('.', ',') + ' mm';

    function svg(q) {
        const n = q.getModuleCount(), s = n + 2 * RAND;
        let d = '';
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            if (!q.isDark(y, x)) continue;
            let l = 1;
            while (x + l < n && q.isDark(y, x + l)) l++;
            d += 'M' + (x + RAND) + ' ' + (y + RAND) + 'h' + l + 'v1h-' + l + 'z';
            x += l;
        }
        return '<svg viewBox="0 0 ' + s + ' ' + s + '" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff" d="M0 0h' + s + 'v' + s + 'H0z"/><path d="' + d + '"/></svg>';
    }
    // Schon berechnete Codes behalten: Beim Tippen in einer langen Liste ändert sich nur eine Zeile
    let fertig = new Map();
    function codeHolen(inhalt, robust, naechste) {
        const k = (robust ? 'H' : 'M') + inhalt;
        let c = naechste.get(k) || fertig.get(k);
        if (!c) { const q = qrBauen(inhalt, robust); c = q ? { q, svg: svg(q) } : {}; }
        naechste.set(k, c);
        return c;
    }
    function etikett(e) {
        const k = document.createElement('div');
        k.className = 'qr-etikett';
        k.innerHTML = e.svg;
        if (e.titel) k.append(Object.assign(document.createElement('div'), { textContent: e.titel }));
        return k;
    }
    function hinweise(w, eintraege, module) {
        const warn = [], b = +w.breite, kasten = b * .96 / (module + 2 * RAND); // Etikett hat links und rechts 2 % Rand
        if (kasten < .4) warn.push('Ein Kästchen im Code ist nur ' + mm(kasten, 2) + ' groß. Unter etwa 0,4 mm wird es für Handys schwierig (Richtwert). Nimm ein breiteres Etikett oder kürze den Text.');
        if (eintraege.some(e => /^www\.\S+$/i.test(e.inhalt))) warn.push('Setze https:// vor die Adresse. Sonst erkennen manche Handys keinen Link.');
        if (art === 'wlan' && w.w_art === 'WPA' && !/^([\x20-\x7e]{8,63}|[0-9a-f]{64})$/i.test(w.w_pass)) warn.push('Ein WPA-Passwort hat 8 bis 63 Zeichen, ohne Umlaute. Prüfe deine Eingabe.');
        if (art === 'geraet' && w.g_letzte && w.g_naechste && w.g_naechste <= w.g_letzte) warn.push('Die nächste Kalibrierung liegt nicht nach der letzten.');
        return warn;
    }
    function neu() {
        const w = Object.fromEntries(felder.map(f => [f.id, f.type === 'checkbox' ? f.checked : f.value]));
        document.querySelectorAll('[data-fuer]').forEach(b => { b.hidden = b.dataset.fuer !== art; });
        document.querySelectorAll('#art button').forEach(b => b.setAttribute('aria-pressed', b.dataset.art === art));
        const liste = art === 'liste', MAX = 300;
        $('titelZeile').hidden = $('anzahlZeile').hidden = $('bild').hidden = liste;
        $('w_passZeile').hidden = w.w_art === 'nopass';
        let eintraege, warn = [];
        if (liste) {
            eintraege = qrListe(w.l_liste);
            if (eintraege.length > MAX) { warn.push('Es passen höchstens ' + MAX + ' Etiketten auf einmal. Die übrigen ' + (eintraege.length - MAX) + ' fehlen.'); eintraege = eintraege.slice(0, MAX); }
        } else {
            const e = QR_INHALT[art](w);
            $('titel').placeholder = e.titel || 'optional';
            eintraege = e.inhalt ? [{ inhalt: e.inhalt, titel: w.titel.trim() || e.titel }] : [];
        }
        let module = 0;
        const naechste = new Map();
        etiketten = eintraege.flatMap(e => {
            const { q, svg } = codeHolen(e.inhalt, w.robust, naechste);
            if (!q) { warn.push((liste ? '„' + (e.titel || e.inhalt).slice(0, 40) + '“: ' : '') + 'Der Text ist zu lang für einen QR-Code. Kürze ihn' + (w.robust ? ' oder schalte „Robuster Code“ aus.' : '.')); return []; }
            module = Math.max(module, q.getModuleCount());
            return [{ ...e, svg, q }];
        });
        fertig = naechste;
        if (etiketten.length) warn.push(...hinweise(w, etiketten, module));
        const da = etiketten.length > 0;
        $('vorschau').classList.toggle('einzeln', !liste);
        $('vorschau').replaceChildren(...(da ? etiketten.slice(0, VORSCHAU).map(etikett) : [Object.assign(document.createElement('p'), { className: 'qr-leer', textContent: 'Hier erscheint dein QR-Code.' })]));
        $('knoepfe').hidden = $('druckHinweis').hidden = $('inhaltBox').hidden = !da;
        $('drucken').textContent = liste && da ? etiketten.length + (etiketten.length === 1 ? ' Etikett drucken' : ' Etiketten drucken') : 'Drucken';
        $('codeText').textContent = etiketten.map(e => (liste ? e.titel + '\n' : '') + e.inhalt).join('\n\n');
        $('mehr').hidden = etiketten.length <= VORSCHAU;
        $('mehr').textContent = 'Die Vorschau zeigt die ersten ' + VORSCHAU + ' von ' + etiketten.length + '. Gedruckt werden alle.';
        const text = warn.join(' ');
        $('meldung').hidden = !warn.length;
        $('meldung').className = 'qr-meldung warn';
        if ($('meldung').textContent !== text) $('meldung').textContent = text;
    }

    $('art').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { art = b.dataset.art; $('titel').value = ''; neu(); } });
    let warten;
    felder.forEach(f => ['input', 'change'].forEach(t => f.addEventListener(t, () => {
        clearTimeout(warten);
        if (f.id === 'l_liste') warten = setTimeout(neu, 250); else neu();
    })));

    $('drucken').addEventListener('click', () => {
        const mal = art === 'liste' ? 1 : +$('anzahl').value, bogen = $('qrBogen');
        bogen.style.setProperty('--b', $('breite').value + 'mm');
        bogen.classList.toggle('einzeln', etiketten.length * mal === 1);
        bogen.replaceChildren(...etiketten.flatMap(e => Array.from({ length: mal }, () => etikett(e))));
        document.body.classList.add('druck-bogen');
        print(); // Der Bogen bleibt bis zur nächsten Bedienung stehen: Manche Handys zeichnen die Druckvorschau erst später
    });

    $('bild').addEventListener('click', () => {
        const { q, titel } = etiketten[0], n = q.getModuleCount() + 2 * RAND, p = Math.max(4, Math.ceil(1000 / n)), b = n * p, px = Math.round(b * .085);
        const c = document.createElement('canvas'), s = c.getContext('2d'), schrift = '600 ' + px + 'px Geologica, sans-serif', platz = b * .9;
        s.font = schrift;
        const zeilen = []; // Überschrift umbrechen, lange Wörter teilen
        let z = '';
        for (const wort of (titel || '').split(/\s+/).filter(Boolean)) {
            if (z && s.measureText(z + ' ' + wort).width > platz) { zeilen.push(z); z = ''; }
            z += (z ? ' ' : '') + wort;
            while (s.measureText(z).width > platz) { let i = z.length - 1; while (i > 1 && s.measureText(z.slice(0, i)).width > platz) i--; zeilen.push(z.slice(0, i)); z = z.slice(i); }
        }
        if (z) zeilen.push(z);
        c.width = b; c.height = b + (zeilen.length ? Math.round(zeilen.length * px * 1.2 + px * .7) : 0);
        s.fillStyle = '#fff'; s.fillRect(0, 0, c.width, c.height);
        s.fillStyle = '#000'; s.font = schrift; s.textAlign = 'center';
        for (let y = 0; y < n - 2 * RAND; y++) for (let x = 0; x < n - 2 * RAND; x++) if (q.isDark(y, x)) s.fillRect((x + RAND) * p, (y + RAND) * p, p, p);
        zeilen.forEach((t, i) => s.fillText(t, b / 2, b + px * (.8 + 1.2 * i)));
        const a = Object.assign(document.createElement('a'), { href: c.toDataURL('image/png'), download: 'QR ' + ((titel || 'Code').replace(/[^\p{L}\p{N} ._-]/gu, '_').slice(0, 60)) + '.png' });
        a.click();
    });
    ['pointerdown', 'keydown'].forEach(t => addEventListener(t, () => document.body.classList.remove('druck-bogen'), true));
    neu();
})();
