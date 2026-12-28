/* Startseite: alle gespeicherten Messstellen als Datei sichern und wieder einlesen. */
const STELLEN_KEY = 'techtools_stellen_';

function stellenLesen() {
    const alle = {};
    try {
        Object.keys(localStorage).filter(k => k.startsWith(STELLEN_KEY)).forEach(k => {
            const s = JSON.parse(localStorage.getItem(k) || '{}');
            if (Object.keys(s).length) alle[k.slice(STELLEN_KEY.length)] = s;
        });
    } catch (e) {}
    return alle;
}

const stellenZahl = alle => Object.values(alle).reduce((n, s) => n + Object.keys(s).length, 0);
const _messstellen = n => n === 1 ? '1 Messstelle' : n + ' Messstellen';

// Fremde Datei: nur bekannte Tools und einfache Werte durchlassen
function sicherungPruefen(text) {
    const objekt = o => o && typeof o === 'object' && !Array.isArray(o);
    let d;
    try { d = JSON.parse(text); } catch (e) { return null; }
    if (!objekt(d) || d.art !== 'techtools-messstellen' || !objekt(d.stellen)) return null;
    const einfach = v => ['string', 'number'].includes(typeof v);
    const wertOk = v => einfach(v) || (Array.isArray(v) && v.length <= 1000 && v.every(einfach));
    return Object.fromEntries(Object.entries(d.stellen).filter(([id, s]) => Object.hasOwn(_TOOL_META, id) && objekt(s)).map(([id, s]) =>
        [id, Object.fromEntries(Object.entries(s).filter(([n, w]) => n.trim() && n.length <= 40 && objekt(w) && Object.values(w).every(wertOk)))]));
}

function initSicherung() {
    const el = id => document.getElementById(id), meldung = el('sicherungMeldung'), datei = el('sicherungDatei');
    const zeigen = () => {
        const n = stellenZahl(stellenLesen());
        el('sicherungText').textContent = (n ? _messstellen(n) + ' auf diesem Gerät. ' : 'Noch keine auf diesem Gerät. In jedem Rechner kannst du deine Eingaben unter einem Namen speichern. ') +
            'Mit einer Datei nimmst du sie auf ein anderes Gerät mit oder gibst sie Kollegen.';
        el('sichernBtn').disabled = !n;
    };
    el('sichernBtn').addEventListener('click', () => {
        const stellen = stellenLesen(), d = new Date(), tag = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
        const url = URL.createObjectURL(new Blob([JSON.stringify({ art: 'techtools-messstellen', version: 1, stellen }, null, 1)], { type: 'application/json' }));
        const a = Object.assign(document.createElement('a'), { href: url, download: 'Messstellen ' + tag + '.json' });
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        meldung.textContent = _messstellen(stellenZahl(stellen)) + ' in die Datei geschrieben.';
    });
    el('einlesenBtn').addEventListener('click', () => datei.click());
    datei.addEventListener('change', async () => {
        const f = datei.files[0];
        if (!f) return;
        const neu = f.size < 5e6 ? sicherungPruefen(await f.text()) : null;
        datei.value = '';
        if (!neu || !stellenZahl(neu)) { meldung.textContent = 'In dieser Datei sind keine Messstellen.'; return; }
        const alt = stellenLesen(), gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        const doppelt = Object.entries(neu).flatMap(([id, s]) => Object.keys(s).filter(n => Object.hasOwn(alt[id] || {}, n) && !gleich(alt[id][n], s[n])));
        const ersetzen = doppelt.length && confirm(_messstellen(doppelt.length) + ' gibt es hier schon mit anderen Werten: ' + doppelt.slice(0, 8).join(', ') + (doppelt.length > 8 ? ' …' : '') + '. Durch die Werte aus der Datei ersetzen? Bei „Abbrechen“ bleiben deine Werte, neue kommen trotzdem dazu.');
        try {
            Object.entries(neu).forEach(([id, s]) => localStorage.setItem(STELLEN_KEY + id, JSON.stringify(ersetzen ? { ...alt[id], ...s } : { ...s, ...alt[id] })));
            const dazu = stellenZahl(stellenLesen()) - stellenZahl(alt);
            meldung.textContent = _messstellen(dazu) + ' dazugekommen' + (ersetzen ? ', ' + doppelt.length + ' ersetzt.' : doppelt.length ? ', ' + doppelt.length + ' unverändert gelassen.' : '.');
        } catch (e) { meldung.textContent = 'Speichern nicht möglich: Der Browser lässt hier keine Daten zu.'; }
        zeigen();
    });
    zeigen();
}
document.addEventListener('DOMContentLoaded', initSicherung);
