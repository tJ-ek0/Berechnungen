// Knöpfe zwischen Fehlercodes, Inbetriebnahme, Einlaufstrecken und Messprinzip.
// Neues Gerät: eine Zeile ergänzen. null heißt, dort gibt es das Gerät nicht, dann erscheint auch kein Knopf.
const EH_GERAETE = [
    // Name, Fehlercodes, Inbetriebnahme, Einlaufstrecken, Messprinzip
    ['Promag P 300', 'promagP', 'promag', 'promag', 'MID'],
    ['Promag W 400', 'promagW400', null, 'promagW', 'MID'],
    ['Promag W 10', 'promagW10', null, 'promagW', 'MID'],
    ['Promass F 300', 'promass', 'promass', 'promass', 'Coriolis'],
    ['Prowirl F 200', 'prowirl', 'prowirl', 'prowirl', 'Vortex'],
    ['t-mass I 300', 'tmass', 'tmass', 'tmass', 'Thermisch'],
    ['Prosonic Flow P 500', 'prosonicP500', 'prosonicflow', 'prosonicP', 'Ultraschall_Durchfluss'],
    ['Prosonic Flow W 400', 'prosonicW400', 'prosonicflow', 'prosonicW', 'Ultraschall_Durchfluss'],
].map(([name, codes, ibn, einlauf, prinzip]) => ({ name, codes, ibn, einlauf, prinzip }));

const EH_ZIELE = [
    ['ibn', 'Inbetriebnahme', k => 'Inbetriebnahme.html?ibn_geraet=' + k],
    ['codes', 'Fehlercodes', k => 'EH_Fehlercodes.html?dev_filter=' + k],
    // Ausführung mitgeben, sonst gälte die zuletzt bei einem anderen Gerät gewählte
    ['einlauf', 'Einlaufstrecken', k => 'Einbaulaengen.html?meterType=' + k + '&variant=std'],
    ['prinzip', 'Messprinzip', k => 'Prinzip_' + k + '.html'],
];

// seite: 'codes', 'ibn' oder 'einlauf'; key: dort gewähltes Gerät
function ehKnoepfe(kasten, seite, key) {
    const dabei = EH_GERAETE.filter(g => key && g[seite] === key);
    kasten.className = 'eh-knoepfe';
    kasten.setAttribute('aria-label', 'Mehr zu diesem Gerät');
    kasten.replaceChildren(...EH_ZIELE.filter(([z]) => z !== seite).flatMap(([ziel, titel, adresse]) => {
        const keys = [...new Set(dabei.map(g => g[ziel]).filter(Boolean))];
        return keys.map(k => Object.assign(document.createElement('a'), {
            className: 'chain-btn', href: adresse(k),
            // Führt die Auswahl zu mehreren Geräten, steht die Baureihe dabei, zum Beispiel „W 400“
            textContent: '→ ' + titel + (keys.length > 1 ? ' ' + dabei.find(g => g[ziel] === k).name.split(' ').slice(-2).join(' ') : ''),
        }));
    }));
    kasten.hidden = !kasten.children.length;
}

// Wer nach dem Öffnen über einen Knopf ein anderes Gerät wählt, soll es nach dem Neuladen behalten
function ehAuswahlMerken(select) {
    select.addEventListener('change', e => { if (e.isTrusted && location.search) history.replaceState(null, '', location.pathname); });
}
