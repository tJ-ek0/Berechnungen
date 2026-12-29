// Liest Hüllkurven-Dateien (.curves) aus FieldCare und DeviceCare.
// Aufbau: ZIP-Paket mit XML. Die Messpunkte stehen als Hex-Text darin, je Punkt zwei
// 4-Byte-Kommazahlen (Little Endian): Distanz und Amplitude.
const KURVEN_VERSION = '1.00.02'; // Stand der Datei, an der das Einlesen geprüft wurde

// Inhaltsverzeichnis des ZIP-Pakets
function kurvenZip(b) {
    const v = new DataView(b.buffer, b.byteOffset, b.length), aus = {};
    let e = b.length - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('Die Datei ist unvollständig oder beschädigt.');
    let p = v.getUint32(e + 16, true);
    for (let n = v.getUint16(e + 10, true); n > 0; n--) {
        if (p + 46 > b.length || v.getUint32(p, true) !== 0x02014b50) throw new Error('Die Datei ist unvollständig oder beschädigt.');
        const art = v.getUint16(p + 10, true), lang = v.getUint32(p + 20, true), gross = v.getUint32(p + 24, true), nl = v.getUint16(p + 28, true), ort = v.getUint32(p + 42, true);
        const name = decodeURIComponent(new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl)).replace(/%(?![0-9a-f]{2})/gi, '%25')).replace(/\\/g, '/').replace(/^\//, '');
        aus[name] = async () => {
            if (gross > 5e7) throw new Error('Ein Teil der Datei ist zu groß.');
            const a = ort + 30 + v.getUint16(ort + 26, true) + v.getUint16(ort + 28, true), d = b.slice(a, a + lang);
            if (art !== 0 && art !== 8) throw new Error('Die Datei ist auf unbekannte Weise gepackt.');
            const roh = art === 0 ? d : new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
            const kod = roh[0] === 0xFF && roh[1] === 0xFE ? 'utf-16le' : roh[0] === 0xFE && roh[1] === 0xFF ? 'utf-16be' : 'utf-8';
            return new TextDecoder(kod).decode(roh);
        };
        p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return aus;
}

// Hex-Text in Punkte { x, y } wandeln. Passt er nicht zum bekannten Aufbau, kommt ein Fehler statt einer falschen Kurve.
function kurvenPunkte(hex) {
    hex = (hex || '').replace(/\s/g, '');
    if (!hex) return [];
    const falsch = () => new Error('Die Messpunkte sind anders gespeichert als bekannt.');
    if (hex.length % 16 || /[^0-9a-f]/i.test(hex)) throw falsch();
    const v = new DataView(new ArrayBuffer(hex.length / 2)), punkte = [];
    for (let i = 0; i < hex.length; i += 2) v.setUint8(i / 2, parseInt(hex.substr(i, 2), 16));
    for (let i = 0; i < v.byteLength; i += 8) {
        const x = v.getFloat32(i, true), y = v.getFloat32(i + 4, true);
        if (!isFinite(x) || Math.abs(x) > 1e5 || punkte.length && x < punkte[punkte.length - 1].x) throw falsch();
        punkte.push({ x, y: isFinite(y) ? y : null });
    }
    return punkte;
}

function kurvenXml(text) {
    const d = new DOMParser().parseFromString(text, 'text/xml');
    if (d.getElementsByTagName('parsererror').length) throw new Error('Ein Teil der Datei ist nicht lesbar.');
    return d;
}
const kurvenAlle = (d, name) => [...d.getElementsByTagNameNS('*', name)];

// Namen und Eigenschaften der Kurven und Marken aus der Beschreibung des Geräts
function kurvenBeschreibung(d) {
    const texte = {}, aus = { kurven: {}, marken: {}, yEinheit: '' };
    if (!d) return aus;
    kurvenAlle(d, 'Localization').forEach(l => {
        const t = {};
        kurvenAlle(l, 'Text').forEach(x => { t[x.getAttribute('locale')] = x.textContent.trim(); });
        texte[l.getAttribute('key')] = t.de || t.en || '';
    });
    const m = kurvenAlle(d, 'Measurement')[0];
    aus.yEinheit = m && m.getAttribute('yUnit') || '';
    [['Curve', 'kurven'], ['Marker', 'marken']].forEach(([tag, ziel]) => kurvenAlle(d, tag).forEach(e => {
        const art = e.getAttribute('label') || '';
        if (!e.getAttribute('kind')) return; // nur ein Verweis
        aus[ziel][e.getAttribute('uniqueId')] = { art, name: texte[art] || '', lang: texte[e.getAttribute('description')] || '', kind: e.getAttribute('kind'), sofort: e.getAttribute('displayMode') === 'byDefault' };
    }));
    return aus;
}

function kurvenAufzeichnung(info, punkte, yEinheit) {
    const i = kurvenAlle(info, 'Info')[0], a = n => i && i.getAttribute(n) || '', zahl = (e, n) => parseFloat(e.getAttribute(n));
    const klar = t => (t || '').split('|').pop();
    return {
        geraet: a('DeviceName'), messstelle: a('TagName'), serie: a('SerialNumber'), kommentar: a('Comment'), xEinheit: a('XUnit') || 'm', yEinheit,
        zeit: a('RecTime').slice(0, 19), // Uhrzeit wie aufgezeichnet, ohne Umrechnung
        kurven: kurvenAlle(punkte, 'Curve').flatMap(c => {
            const p1 = c.getAttribute('Points1') || '', p2 = c.getAttribute('Points2') || '', id = c.getAttribute('Id');
            return [[id, p1 || p2], p1 && p2 && p1 !== p2 ? [id + ' 2', p2] : null].filter(x => x && x[1]).map(([k, p]) => ({ id: k, punkte: kurvenPunkte(p) })).filter(k => k.punkte.length);
        }),
        marken: kurvenAlle(info, 'Marker').map(m => ({ id: m.getAttribute('Id'), x: zahl(m, 'XValue'), y: zahl(m, 'YValue') })).filter(m => isFinite(m.x)),
        werte: kurvenAlle(info, 'Parameter').filter(p => p.getAttribute('Quality') === 'Readable').map(p => ({
            id: p.getAttribute('Id').replace(/^Parameters\./, ''), wert: p.getAttribute('Value') || '', text: klar(p.getAttribute('Enum')), einheit: (p.getAttribute('Unit') || '').trim(),
            name: klar(p.getAttribute('Label')).replace(/^\d+_/, ''), kommazahl: /^Float/.test(p.getAttribute('Type')),
        })),
    };
}

// Ganze Datei lesen: { typ, version, beschreibung, aufzeichnungen }
async function kurvenDatei(bytes) {
    const b = new Uint8Array(bytes);
    if (b[0] !== 0x50 || b[1] !== 0x4B) throw new Error('Das ist keine .curves-Datei aus FieldCare oder DeviceCare.');
    const teile = kurvenZip(b), lies = async n => teile[n] ? kurvenXml(await teile[n]()) : null;
    const ordner = art => Object.keys(teile).map(n => n.match(new RegExp('^(Content/' + art + '/[^/]+)/Curves\\.xml$'))).filter(Boolean).map(m => m[1]).filter(o => teile[o + '/Record.xml']).sort((x, y) => x.localeCompare(y, 'de', { numeric: true }));
    const folge = ordner('SequentialRecords'), extra = ordner('SpecialRecords');
    if (!folge.length && !extra.length) throw new Error('In der Datei sind keine Hüllkurven.');
    const beschreibung = kurvenBeschreibung(await lies('Content/ECDescription.xml'));
    const satz = async o => kurvenAufzeichnung(await lies(o + '/Record.xml'), await lies(o + '/Curves.xml'), beschreibung.yEinheit);
    const aufzeichnungen = [], besondere = [];
    for (const o of folge) aufzeichnungen.push(await satz(o));
    for (const o of extra) besondere.push(await satz(o));
    // Einzeln gespeicherte Kurven (Ausblendung, Referenz) ergänzen, wo sie fehlen
    if (!aufzeichnungen.length) aufzeichnungen.push(...besondere);
    else aufzeichnungen.forEach(r => besondere.forEach(s => s.kurven.forEach(k => { if (!r.kurven.some(x => x.id === k.id)) r.kurven.push(k); })));
    const global = await lies('Content/GlobalInfo.xml'), kopf = teile['Content/GeneralInfo.txt'] ? await teile['Content/GeneralInfo.txt']() : '';
    return { typ: global && global.documentElement.getAttribute('DtmType') || '', version: (kopf.match(/ContentVersion=([\d.]+)/) || [])[1] || '', beschreibung, aufzeichnungen };
}
