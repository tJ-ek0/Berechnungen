// Typische Kurvenbilder für den Hüllkurven-Viewer. Alle Kurven sind selbst gerechnete Skizzen, keine Messdaten.
// Belege: Tabellen zur Störungsbehebung in BA01001F, BA01049F, BA01620F, BA00237F, BA00288F, dazu GP01101F.
const KURVENBILDER = (() => {
    const spitze = (m, h, b = 2.6) => x => h * Math.exp(-(((x - m) / b) ** 2));
    const summe = (...f) => x => f.reduce((s, g) => s + g(x), 0);
    const welle = x => 1.6 * Math.sin(x * 1.3) + 1.2 * Math.sin(x * 2.9 + 1);

    // Micropilot und Prosonic: 0 bis 100 von schwach nach stark
    const nah = (breite = 5) => x => 74 * Math.exp(-((x / breite) ** 1.6));
    const huelle = (echos, breite) => x => 12 + welle(x) + summe(nah(breite), ...echos)(x);
    const map = (bis, echos = []) => x => x > bis ? null : 19 + summe(nah(6.5), ...echos)(x);
    const bewertung = x => 25 + 26 * Math.exp(-x / 7);
    const db = o => ({ von: 0, bis: 100, kurven: [['bew', bewertung], ['map', o.map], ['huelle', huelle(o.echos, o.breite)]], ...o });

    // Levelflex: Hüllkurve minus Map gleich Differenzkurve, 0 liegt in der Mitte
    const einkopplung = x => -62 * Math.exp(-(((x - 3) / 2.6) ** 2)) + 30 * Math.exp(-(((x - 13) / 7) ** 2)) + 10 * Math.exp(-x / 40) * (x > 6 ? 1 : 0);
    const schwelle = h => x => x < 5 || x > 88 ? null : h + 14 * Math.exp(-(x - 5) / 14);
    const tdr = o => {
        const signal = summe(...o.echos), m = o.mapFkt || einkopplung;
        const h = x => einkopplung(x) + signal(x);
        return { von: -66, bis: 66, null0: true, kurven: [['map', m], ['huelle', h], ['diff', x => h(x) - m(x)], ['schwelle', schwelle(o.schwelle || 9)]], ...o };
    };
    const ende = (x = 90, h = -26) => spitze(x, h, 2);

    const NEU = 'Ausblendung neu aufnehmen, am besten bei leerem Behälter.';
    return {
        tdr: {
            name: 'Levelflex', legende: [['huelle', 'Hüllkurve'], ['map', 'Map'], ['diff', 'Differenzkurve'], ['schwelle', 'Echoschwelle']],
            bilder: [
                { titel: 'So soll es aussehen', gut: true, b: tdr({ echos: [spitze(45, 34), ende()], echt: 45, misst: 45 }),
                    sehen: 'Hüllkurve und Map liegen oben aufeinander. Die Differenzkurve ist dort flach. Nur das Füllstandecho ragt über die Echoschwelle.',
                    tun: 'Nichts. Ab 10 mV über der Echoschwelle gilt das Signal als stark, ab 5 mV als mittel.' },
                { titel: 'Map fehlt', b: tdr({ echos: [spitze(60, 26), ende()], mapFkt: () => 0, echt: 60, misst: 13 }),
                    sehen: 'Die Map ist eine flache Linie. Die Buckel vom Einbau bleiben in der Differenzkurve stehen und ragen über die Echoschwelle.',
                    anzeige: 'Falscher Messwert, oder der Wert ändert sich beim Befüllen und Entleeren nicht.', tun: NEU },
                { titel: 'Füllstand mit ausgeblendet', b: tdr({ echos: [spitze(45, 34), ende()], mapFkt: summe(einkopplung, spitze(45, 34)), echt: 45 }),
                    sehen: 'Die Map hat beim Füllstand denselben Buckel wie die Hüllkurve. In der Differenzkurve bleibt davon nichts übrig.',
                    anzeige: 'Nach dem Einschalten kommt die Meldung „Echo verloren“.', tun: 'Ausblendung löschen und bei Bedarf neu aufnehmen.' },
                { titel: 'Echoschwelle zu hoch', b: tdr({ echos: [spitze(52, 15), ende()], schwelle: 24, echt: 52 }),
                    sehen: 'Das Füllstandecho ist in der Differenzkurve da, bleibt aber unter der Echoschwelle.',
                    anzeige: 'Nach dem Einschalten kommt die Meldung „Echo verloren“.', tun: 'Mediengruppe prüfen. Reicht das nicht, die Mediumseigenschaft feiner einstellen.' },
                { titel: 'Ansatz an der Sonde', b: tdr({ echos: [spitze(23, 30, 4), spitze(66, 18), ende()], echt: 66, misst: 23 }),
                    sehen: 'Die Map ist da, passt aber nicht mehr zur Hüllkurve. Am Ansatz entsteht ein zusätzliches Echo.',
                    anzeige: 'Der Messwert ändert sich beim Befüllen und Entleeren nicht.', tun: 'Sonde reinigen, dann Hüllkurve und Map noch einmal vergleichen. Bei wärmeisolierten Behältern auch den Stutzen isolieren, damit sich dort kein Kondensat bildet.' },
                { titel: 'Sondenlänge stimmt nicht', b: tdr({ echos: [ende(66, -34)], marke: [88, 'eingestellt'], marke2: [66, 'echtes Ende'] }),
                    sehen: 'Der Behälter ist leer. Das Echo vom Sondenende (EOP) kommt früher als die eingestellte Sondenlänge. Es zeigt oft nach unten.',
                    anzeige: 'Das Gerät zeigt bei leerem Behälter einen Füllstand an. Die Meldung 003 heißt „Sondenbruch erkannt“.', tun: 'Wurde die Sonde gekürzt, die neue Länge eingeben oder die Sondenlängenkorrektur durchführen. Sonst die Ausblendung prüfen und nachsehen, ob die Sonde gerissen ist.' },
            ],
            fuss: 'Quelle: Endress+Hauser BA01001F, Levelflex FMP5x.',
        },
        radar: {
            name: 'Micropilot', legende: [['huelle', 'Hüllkurve'], ['map', 'Map'], ['bew', 'Bewertungskurve']],
            bilder: [
                { titel: 'So soll es aussehen', gut: true, b: db({ echos: [spitze(24, 26), spitze(62, 56)], map: map(50, [spitze(24, 28, 3.4)]), echt: 62, misst: 62 }),
                    sehen: 'Die Map deckt den Nahbereich und das feste Störecho ab. Das Füllstandecho ragt deutlich über Map und Bewertungskurve.', tun: 'Nichts.' },
                { titel: 'Störecho nicht ausgeblendet', b: db({ echos: [spitze(30, 58), spitze(68, 44)], map: map(18), echt: 68, misst: 30 }),
                    sehen: 'Vor dem Füllstand steht ein Echo, das die Map nicht abdeckt. Es kommt zum Beispiel von einem Einbau und bleibt immer an derselben Stelle.',
                    anzeige: 'Der Messwert ändert sich beim Befüllen und Entleeren nicht, oder es steht bei leerem Behälter ein Füllstand da.', tun: NEU + ' Hilft das nicht, einen besseren Einbauplatz wählen.' },
                { titel: 'Füllstand mit ausgeblendet', b: db({ echos: [spitze(48, 48)], map: map(62, [spitze(48, 51, 3.4)]), echt: 48 }),
                    sehen: 'Die Map läuft genau über das Füllstandecho. Das passiert, wenn die Ausblendung bei gefülltem Behälter zu weit aufgenommen wurde.',
                    anzeige: 'Meldung F941 oder S941 „Echo verloren“. Im Auswertemodus „Kurzzeithistorie“ kann das Gerät das Echo trotzdem weiter verfolgen.', tun: 'Ausblendung löschen und bei Bedarf neu aufnehmen.' },
                { titel: 'Störung im Nahbereich', b: db({ echos: [spitze(62, 48)], breite: 15, map: map(50), echt: 62, misst: 12 }),
                    sehen: 'Das Signal direkt hinter der Antenne fällt langsamer ab als bei der Aufnahme der Map und ragt darüber hinaus.',
                    anzeige: 'Der Messwert springt dauerhaft auf einen hohen Füllstand oder ändert sich nicht mehr.', tun: 'Ursache suchen: Ansatz oder Kondensat an der Antenne, oder Echos aus dem Stutzen. Antenne reinigen. Danach die Ausblendung neu aufnehmen.' },
                { titel: 'Echo zu schwach', b: db({ echos: [spitze(66, 10)], map: map(50), echt: 66 }),
                    sehen: 'An der Stelle des Füllstands ist höchstens ein kleiner Buckel. Er bleibt unter der Bewertungskurve.',
                    anzeige: 'Meldung F941 oder S941 „Echo verloren“.', tun: 'Antenne ausrichten und Einbauplatz prüfen. Bei Flüssigkeiten auch die Mediengruppe prüfen. Bei Schüttgut können Staub und starke Schüttkegel die Ursache sein.' },
                { titel: 'Mehrfachecho', b: db({ echos: [spitze(38, 44), spitze(76, 54)], map: map(24), echt: 38, misst: 76 }),
                    sehen: 'Hinter dem Füllstandecho steht ein zweites Echo in doppelter Entfernung. Das Signal ist zwischen Oberfläche und Deckel zweimal gelaufen.',
                    anzeige: 'Der Messwert springt beim Befüllen oder Entleeren nach unten.', tun: 'Tanktyp prüfen. Wenn möglich nicht in der Mitte einbauen, eventuell ein Schwallrohr einsetzen.' },
            ],
            fuss: 'Quellen: Endress+Hauser BA01049F, Micropilot FMR51/52, BA01620F, FMR67, und GP01101F, FMR6x.',
        },
        ultraschall: {
            name: 'Prosonic', legende: [['huelle', 'Hüllkurve'], ['map', 'Map'], ['bew', 'Bewertungskurve (FAC)']],
            bilder: [
                { titel: 'So soll es aussehen', gut: true, b: db({ echos: [spitze(26, 24), spitze(60, 54)], map: map(48, [spitze(26, 27, 3.4)]), echt: 60, misst: 60 }),
                    sehen: 'Störechos liegen unter der Map. Das Füllstandecho ragt deutlich darüber.', tun: 'Nichts. Beim Prosonic M soll die Echoqualität am Ende des Messbereichs mindestens 10 dB betragen.' },
                { titel: 'Störecho nicht ausgeblendet', b: db({ echos: [spitze(28, 56), spitze(66, 44)], map: map(17), echt: 66, misst: 28 }),
                    sehen: 'Vor dem Füllstand ragt ein festes Echo über die Map.',
                    anzeige: 'Der Messwert ändert sich beim Befüllen und Entleeren nicht. Bei unruhiger Oberfläche springt er zeitweise nach oben.', tun: NEU + ' Sensor reinigen und den Einbauplatz prüfen.' },
                { titel: 'Füllstand mit ausgeblendet', b: db({ echos: [spitze(40, 46)], map: map(54, [spitze(40, 49, 3.4)]), echt: 40 }),
                    sehen: 'Die Map liegt über dem Füllstandecho. Echos unter der Map wertet das Gerät nicht aus.',
                    anzeige: 'Das Gerät findet kein Echo oder nimmt ein anderes, das weiter hinten liegt.', tun: 'Ausblendung löschen. Beim Prosonic M muss der ausgeblendete Bereich 0,5 m vor dem Füllstandecho enden.' },
                { titel: 'Kein auswertbares Echo', b: db({ echos: [], map: map(15) }),
                    sehen: 'Nach dem Nahbereich kommt nur noch Rauschen unter der Bewertungskurve.',
                    anzeige: 'Echoverlust, Meldung E641.', tun: 'Anwendungsparameter prüfen. Sensor parallel zur Oberfläche ausrichten, das ist vor allem bei Schüttgut wichtig. Sonst einen anderen Einbauplatz oder einen größeren Sensor wählen.' },
                { titel: 'Mehrfachecho', b: db({ echos: [spitze(38, 44), spitze(76, 54)], map: map(24), echt: 38, misst: 76 }),
                    sehen: 'Hinter dem Füllstandecho steht ein zweites Echo in doppelter Entfernung.',
                    anzeige: 'Der Messwert springt beim Befüllen oder Entleeren nach unten.', tun: 'Tankgeometrie auf Klöpperdeckel oder zylindrisch liegend stellen, wenn das zum Behälter passt. Nicht in der Mitte einbauen, eventuell ein Schallführungsrohr einsetzen.' },
            ],
            fuss: 'Beim Prosonic S FMU90 auch die Sensorleitung prüfen: Ist der Schirm unterbrochen, kann die Messung gestört sein. Er gehört an die Klemme BK. Quellen: Endress+Hauser BA00237F, Prosonic M, und BA00288F, Prosonic S FMU90.',
        },
    };
})();

function kurvenbildSvg(b) {
    const X = x => 14 + x * 2.96, Y = y => 142 - (y - b.von) / (b.bis - b.von) * 98;
    const pfad = f => {
        let d = '', stift = 'M';
        for (let x = 0; x <= 100; x += 0.5) {
            const y = f(x);
            if (y === null) { stift = 'M'; continue; }
            d += stift + X(x).toFixed(1) + ' ' + Y(Math.max(b.von, Math.min(b.bis, y))).toFixed(1); stift = 'L';
        }
        return d;
    };
    // Beschriftung am Rand nach innen schieben
    const text = (x, y, t, k = '') => '<text x="' + Math.max(56, Math.min(262, X(x))).toFixed(1) + '" y="' + y + '" text-anchor="middle" class="' + k + '">' + t + '</text>';
    const linie = (x, k, oben) => '<line x1="' + X(x) + '" x2="' + X(x) + '" y1="' + oben + '" y2="142" class="' + k + '"/>';
    const f = Object.fromEntries(b.kurven), gemessen = f.diff || f.huelle;
    let s = '<path d="M14 40V142H312" class="kb-achse"/>' + (b.null0 ? '<path d="M14 ' + Y(0) + 'H312" class="kb-null"/>' : '');
    if (b.echt !== undefined) s += linie(b.echt, 'kb-echt', b.echt === b.misst ? 36 : 18) + text(b.echt, 13, 'Füllstand');
    if (b.marke) s += linie(b.marke[0], 'kb-echt', 34) + text(b.marke[0], 29, b.marke[1]) + linie(b.marke2[0], 'kb-echt', 18) + text(b.marke2[0], 13, b.marke2[1]);
    s += b.kurven.map(([k, g]) => '<path d="' + pfad(g) + '" class="kb-linie kb-' + k + '"/>').join('');
    if (b.misst !== undefined) s += '<circle cx="' + X(b.misst) + '" cy="' + Y(gemessen(b.misst)).toFixed(1) + '" r="5" class="kb-punkt"/>' + text(b.misst, 30, 'Gerät misst hier', 'kb-stark');
    else if (!b.marke) s += text(12, 30, 'kein Echo', 'kb-stark');
    return '<svg viewBox="0 0 320 162" aria-hidden="true">' + s + '<text x="312" y="157" text-anchor="end">Distanz</text></svg>';
}

function kurvenbilderZeigen(ziel, art) {
    const p = KURVENBILDER[art];
    ziel.dataset.art = art;
    ziel.innerHTML = '<div class="hk-kurven" role="group" aria-label="Messprinzip">' + Object.keys(KURVENBILDER).map(k => '<button type="button" aria-pressed="' + (k === art) + '" data-art="' + k + '">' + KURVENBILDER[k].name + '</button>').join('') + '</div>'
        + '<div class="kb-legende">' + p.legende.map(([k, t]) => '<span><svg viewBox="0 0 26 8" aria-hidden="true"><path d="M0 4H26" class="kb-linie kb-' + k + '"/></svg>' + t + '</span>').join('') + '</div>'
        + '<div class="kb-gitter">' + p.bilder.map(b => '<article class="kb-karte"><h3>' + b.titel + '</h3>' + kurvenbildSvg(b.b)
            + '<p><strong>Kurve:</strong> ' + b.sehen + '</p>' + (b.anzeige ? '<p><strong>Gerät:</strong> ' + b.anzeige + '</p>' : '') + '<p><strong>Was tun:</strong> ' + b.tun + '</p></article>').join('') + '</div>'
        + '<p class="kb-fuss">' + p.fuss + '</p>';
    ziel.querySelectorAll('[data-art]').forEach(k => k.onclick = () => { kurvenbilderZeigen(ziel, k.dataset.art); ziel.querySelector('[aria-pressed="true"]').focus(); });
}
