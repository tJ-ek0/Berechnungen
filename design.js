/* Design A „Gerätedisplay“: ordnet Tool-Seiten in Display, Eingaben und breite Tabellen.
   Nach shared.js laden. Markierungen im HTML:
   .a-disp             fertiges Display (sonst wird .result-grid dazu gemacht)
   data-ganz           bei Warnung/Fehler färbt sich das ganze Display
   data-pane="results" gehört zum Display-Bereich
   data-breit          ab hier volle Breite unter Eingaben und Display
   data-voll           am .container: Display oben, Eingaben in voller Breite darunter
   .a-block            eigener Rechner mit eigenem Display, wenn eine Seite mehrere hat */

const EINHEIT = /^(°[CF]|K|mm²?|cm²?|m[²³]?|km|l|Liter|m[²³]\/h|Nm³\/[hs]|l\/(min|h|s)|mm²\/s|mPa·s|Pa·s|kg(\/(h|s|l|m³))?|t(\/h)?|lb|gal|g\/(cm|m)³|g|mg\/l|m\/s|k?Pa|m?bar|hPa|mA|A|V|m?W|kW|kWh|k?J|MJ|k?Ω|Ω|Hz|ms|h|mV(\/pH)?|µS\/cm|cm⁻¹|[µm]?Sv(\/h)?|[kMG]?Bq|W\/\(?m²·?K\)?|m²·?K\/W|%)$/;

// „Füllvolumen (m³)“: Einheit neben den Wert, für Kopieren und PDF bleibt sie in der Beschriftung
function displayEinheiten(root) {
    root.querySelectorAll('.result-card').forEach(card => {
        const label = card.querySelector('.result-card-label');
        const value = card.querySelector('.result-card-value');
        const m = label && !label.children.length && label.textContent.trim().match(/^(.*?)\s*\(([^)]+)\)$/);
        if (!m || !value || !EINHEIT.test(m[2])) return;
        label.innerHTML = '<span></span><span class="u-weg"></span>';
        label.firstChild.textContent = m[1];
        label.lastChild.textContent = ' (' + m[2] + ')';
        if (m[2] !== '%') value.dataset.unit = m[2]; // % steht schon am Wert
    });
}

// Breite Tabellen scrollen am Handy seitlich, die Seite selbst nicht
function scrollbar(tabelle) {
    if (/auto|scroll/.test(getComputedStyle(tabelle.parentElement).overflowX)) return;
    const w = document.createElement('div');
    w.className = 'a-scroll';
    if (tabelle.hasAttribute('data-breit')) w.setAttribute('data-breit', '');
    tabelle.replaceWith(w);
    w.appendChild(tabelle);
}

// Formular (Beschriftung + Feld) oder Liste mit Spalten? Danach richtet sich die Darstellung.
function tabellenEinordnen(container) {
    container.querySelectorAll('table').forEach(t => {
        if (t.matches('.a-form, .a-data') || t.closest('.quick-table, .a-disp')) return;
        if (t.matches('.ref-table')) return scrollbar(t);
        const liste = Array.from(t.rows).some(r => r.querySelectorAll('th').length > 1);
        t.classList.add(liste ? 'a-data' : 'a-form');
        if (liste) {
            scrollbar(t);
            return;
        }
        // Dritte Zelle (Einheit oder Hinweis) gehört direkt ans Feld
        Array.from(t.rows).forEach(r => {
            const [, feld, rest] = r.cells;
            if (!rest || r.cells.length !== 3 || !feld.querySelector('input, select')) return;
            const text = rest.textContent.trim();
            const eingabe = feld.querySelector(':scope > input');
            if (eingabe && (rest.querySelector('select') || (text && text.length <= 9))) {
                const g = document.createElement('div');
                g.className = 'input-group';
                eingabe.replaceWith(g);
                g.appendChild(eingabe);
                const auswahl = rest.querySelector('select');
                if (auswahl) g.appendChild(auswahl);
                else { const s = document.createElement('span'); s.className = 'input-unit'; s.append(...rest.childNodes); g.appendChild(s); }
            } else if (text || rest.children.length) {
                const h = document.createElement('div');
                h.className = 'field-hint';
                h.append(...rest.childNodes);
                feld.appendChild(h);
            }
            rest.remove();
        });
    });
}

function blockAufteilen(root) {
    const kids = Array.from(root.children);
    let disp = root.querySelector(':scope > .a-disp');
    if (!disp) {
        const grid = root.querySelector(':scope > .result-grid');
        if (!grid) return;
        disp = document.createElement('div');
        disp.className = 'a-disp';
        if (!grid.querySelector('.is-main')) grid.firstElementChild.classList.add('is-main');
        const teile = [grid, ...root.querySelectorAll(':scope > .fill-bar, :scope > .disp-empty, :scope > .status-bar')];
        teile.sort((a, b) => a.classList.contains('status-bar') - b.classList.contains('status-bar')); // Meldung nach unten
        disp.append(...teile);
    }
    displayEinheiten(disp);

    const el = (cls) => { const d = document.createElement('div'); d.className = cls; return d; };
    const layout = el('a-grid'), left = el('a-left'), right = el('a-right'), breit = el('a-breit');
    if (root.hasAttribute('data-voll')) layout.classList.add('a-voll');
    const unten = '.related-section, .history-panel, .shortcuts-hint, .a-kopf';

    // Abschnitte, die nur aus Nachschlagetabellen bestehen, brauchen die volle Breite
    const abschnitte = [[]];
    kids.forEach(k => {
        if (k === disp || disp.contains(k) || k.matches(unten)) return;
        if (k.matches('.section-divider')) abschnitte.push([]);
        abschnitte[abschnitte.length - 1].push(k);
    });
    let abHier = false;
    right.appendChild(disp);
    abschnitte.forEach((teile, i) => {
        const tabelle = i > 0 && teile.some(k => k.matches('.ref-table, .quick-table') || k.querySelector('.ref-table, .a-data')) && !teile.some(k => k.querySelector('.a-form input, .a-data input'));
        teile.forEach(k => {
            if (k.hasAttribute('data-breit')) abHier = true;
            const knoepfe = k.matches('.action-bar, .desc-wrap, .description');
            ((abHier || tabelle) && !knoepfe ? breit : k.dataset.pane === 'results' ? right : left).appendChild(k);
        });
    });
    layout.append(left, right);
    const kopf = root.querySelector(':scope > .a-kopf');
    if (kopf) kopf.after(layout); else root.prepend(layout);
    if (breit.children.length) layout.after(breit);

    // Knöpfe und Infotext direkt unter die wichtigsten Eingaben
    const actions = left.querySelector(':scope > .action-bar');
    const desc = left.querySelector(':scope > .desc-wrap, :scope > .description');
    const anker = left.querySelector(':scope > .section-divider, :scope > .info-box');
    [actions, desc].forEach(x => { if (x) left.insertBefore(x, anker); });
}

// Am rechten Rand ausblenden, solange dort noch Spalten verborgen sind
function wischHinweis() {
    document.querySelectorAll('.container table').forEach(t => {
        const w = t.parentElement;
        if (w.dataset.wisch || !/auto|scroll/.test(getComputedStyle(w).overflowX)) return;
        w.dataset.wisch = '';
        const zeige = () => w.classList.toggle('mehr-rechts', w.scrollWidth - w.clientWidth - w.scrollLeft > 8);
        w.addEventListener('scroll', zeige, { passive: true });
        const beobachter = new ResizeObserver(zeige);
        beobachter.observe(w);
        beobachter.observe(t);
    });
}

function initDesignLayout() {
    const container = document.querySelector('.container');
    if (!container) return;
    tabellenEinordnen(container);
    const bloecke = container.querySelectorAll('.a-block');
    if (bloecke.length) bloecke.forEach(blockAufteilen);
    else blockAufteilen(container);
    // Lange Auswahltexte brauchen am Handy die ganze Breite
    container.querySelectorAll('.a-form td > select').forEach(s => {
        if (Array.from(s.options).some(o => o.text.length > 15)) s.closest('tr').classList.add('lang');
    });
    wischHinweis();
}

function initDesignHeader() {
    const rechts = document.querySelector('.header-right');
    const id = document.body.dataset.toolId;
    if (!rechts || !id) return;
    const svg = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';

    const suche = document.createElement('button');
    suche.className = 'head-btn head-search';
    suche.setAttribute('aria-label', 'Tool suchen');
    suche.innerHTML = svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>') + '<span>Tool suchen</span><kbd>Strg K</kbd>';
    suche.addEventListener('click', () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true })));

    const stern = document.createElement('button');
    stern.className = 'head-btn';
    stern.innerHTML = svg('<path d="m12 3 2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z"/>');
    const zeige = () => {
        const an = (getGlobalState().favorites || []).includes(id);
        stern.setAttribute('aria-pressed', String(an));
        stern.title = an ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen';
        stern.setAttribute('aria-label', 'Favorit');
    };
    stern.addEventListener('click', () => {
        const favs = new Set(getGlobalState().favorites || []);
        if (!favs.delete(id)) favs.add(id);
        saveGlobalState({ favorites: Array.from(favs) });
        zeige();
    });
    zeige();
    rechts.prepend(suche, stern);
}

document.addEventListener('DOMContentLoaded', () => {
    initDesignHeader();
    if (document.body.dataset.toolId) initDesignLayout();
});
