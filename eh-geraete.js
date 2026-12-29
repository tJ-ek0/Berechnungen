// Knöpfe zwischen Fehlercodes, Fehlersuche, Inbetriebnahme, Einlaufstrecken und Messprinzip.
// Neues Gerät: eine Zeile ergänzen. null heißt, dort gibt es das Gerät nicht, dann erscheint auch kein Knopf.
// Für diese Geräte gibt es Symptomlisten in eh-fehlersuche.js, mit demselben Schlüssel wie bei den Fehlercodes
const EH_MIT_SUCHE = ['promagP', 'promagW400', 'promagW10', 'promass', 'prowirl', 'tmass', 'prosonicP500', 'prosonicW400', 'fmr60b', 'fmr5x', 'fmr20', 'fmp5x', 'fmu4x', 'fmu90'];
const EH_GERAETE = [
    // Name, Fehlercodes, Inbetriebnahme, Einlaufstrecken, Messprinzip (auch mehrere)
    ['Promag P 300', 'promagP', 'promag', 'promag', 'MID'],
    ['Promag W 400', 'promagW400', 'promagW400', 'promagW', 'MID'],
    ['Promag W 10', 'promagW10', 'promagW10', 'promagW', 'MID'],
    ['Promass F 300', 'promass', 'promass', 'promass', 'Coriolis'],
    ['Prowirl F 200', 'prowirl', 'prowirl', 'prowirl', 'Vortex'],
    ['t-mass I 300', 'tmass', 'tmass', 'tmass', 'Thermisch'],
    ['Prosonic Flow P 500', 'prosonicP500', 'prosonicflow', 'prosonicP', 'Ultraschall_Durchfluss'],
    ['Prosonic Flow W 400', 'prosonicW400', 'prosonicflow', 'prosonicW', 'Ultraschall_Durchfluss'],
    ['Micropilot FMR60B', 'fmr60b', 'fmr60b', null, 'Radar'],
    ['Micropilot FMR51/FMR52', 'fmr5x', 'fmr5x', null, 'Radar'],
    ['Micropilot FMR20', 'fmr20', 'fmr20', null, 'Radar'],
    ['Levelflex FMP51/FMP52/FMP54', 'fmp5x', 'fmp5x', null, 'Gefuehrtes_Radar'],
    ['Prosonic M FMU4x', 'fmu4x', 'fmu4x', null, 'Ultraschall_Fuellstand'],
    ['Prosonic S FMU90', 'fmu90', 'fmu90', null, 'Ultraschall_Fuellstand'],
    ['Liquicap M FMI51/FMI52', 'fmi5x', 'fmi5x', null, 'Kapazitiv'],
    ['Gammapilot FMG50', 'fmg50', 'fmg50', null, 'Radiometrie'],
    ['Silopilot FMM50', 'fmm50', 'fmm50', null, 'Lot'],
    ['Liquiphant FTL51B', 'ftl51b', 'ftl51b', null, 'Vibronik'],
    ['Liquipoint T FTW31', 'ftw31', 'ftw31', null, 'Konduktiv'],
    ['Cerabar PMP71B', 'pmp71b', 'pmp71b', null, 'Druck', 'Hydrostatik'],
    ['Cerabar PMC71B', 'pmc71b', 'pmc71b', null, 'Druck', 'Hydrostatik'],
    ['Deltabar PMD75B', 'pmd75b', 'pmd75b', null, 'Druck', 'Hydrostatik'],
    ['Cerabar M, Deltabar M, Deltapilot M', 'cerabarM', 'cerabarM', null, 'Druck', 'Hydrostatik'],
    ['iTEMP TMT82', 'tmt82', 'tmt82', null, 'Temperatur'],
    ['CM44x', 'cm44x', 'cm44x', null, 'pH', 'Leitfaehigkeit', 'Sauerstoff', 'Truebung'],
    ['Memosens', 'memosens', 'cm44x', null, 'pH', 'Leitfaehigkeit', 'Sauerstoff', 'Truebung'],
].map(([name, codes, ibn, einlauf, ...prinzip]) => ({ name, codes, suche: EH_MIT_SUCHE.includes(codes) ? codes : null, ibn, einlauf, prinzip }));

const EH_PRINZIPNAMEN = { Leitfaehigkeit: 'Leitfähigkeit', Truebung: 'Trübung', Hydrostatik: 'Füllstand über Druck' };

const EH_ZIELE = [
    ['ibn', 'Inbetriebnahme', k => 'Inbetriebnahme.html#ibn_geraet=' + k],
    ['codes', 'Fehlercodes', k => 'EH_Fehlercodes.html#dev_filter=' + k],
    ['suche', 'Fehlersuche', k => 'Fehlersuche.html#sy_geraet=' + k],
    // Ausführung mitgeben, sonst gälte die zuletzt bei einem anderen Gerät gewählte
    ['einlauf', 'Einlaufstrecken', k => 'Einbaulaengen.html#meterType=' + k + '&variant=std'],
    ['prinzip', 'Messprinzip', k => 'Prinzip_' + k + '.html'],
];

// seite: 'codes', 'suche', 'ibn' oder 'einlauf'; key: dort gewähltes Gerät
function ehKnoepfe(kasten, seite, key) {
    const dabei = EH_GERAETE.filter(g => key && g[seite] === key);
    kasten.className = 'eh-knoepfe';
    kasten.setAttribute('aria-label', 'Mehr zu diesem Gerät');
    kasten.replaceChildren(...EH_ZIELE.filter(([z]) => z !== seite).flatMap(([ziel, titel, adresse]) => {
        const keys = [...new Set(dabei.flatMap(g => g[ziel]).filter(Boolean))];
        return keys.map(k => Object.assign(document.createElement('a'), {
            className: 'chain-btn', href: adresse(k),
            // Führt die Auswahl zu mehreren Geräten, steht die Baureihe dabei, zum Beispiel „W 400“
            textContent: '→ ' + (keys.length < 2 ? titel : ziel === 'prinzip' ? 'Prinzip ' + (EH_PRINZIPNAMEN[k] || k)
                : titel + ' ' + dabei.find(g => g[ziel] === k).name.split(' ').slice(-2).join(' ')),
        }));
    }));
    kasten.hidden = !kasten.children.length;
}

// Wer nach dem Öffnen über einen Knopf ein anderes Gerät wählt, soll es nach dem Neuladen behalten
function ehAuswahlMerken(select) {
    select.addEventListener('change', e => { if (e.isTrusted && (location.search || location.hash)) history.replaceState(null, '', location.pathname); });
}
