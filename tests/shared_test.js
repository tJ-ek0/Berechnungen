// Tests für Zahlenformat, Suche und Kategorien (shared.js / index.html)
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const dir = path.join(__dirname, '..');
const stub = { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };
const S = new Function('window', 'document', 'localStorage', 'navigator', fs.readFileSync(path.join(dir, 'shared.js'), 'utf8') +
    '; return { formatDE, dezimalKomma, parseZahlDE, toolSuche, TOOL_STICHWORTE, _TOOL_META };')(stub, stub, {}, {});
const index = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const cut = (from, to) => index.slice(index.indexOf(from), index.indexOf(to));
const { DEFAULT_TOOLS, KATEGORIEN } = new Function(cut('const DEFAULT_TOOLS', 'let toolOrder') + '; return { DEFAULT_TOOLS, KATEGORIEN };')();

let pass = 0, fail = 0;
function test(name, fn) {
    try { fn(); pass++; } catch (e) { fail++; console.log('FAIL  ' + name + '\n      ' + e.message); }
}
const ids = q => S.toolSuche(DEFAULT_TOOLS, q).map(t => t.id);

test('formatDE', () => {
    assert.strictEqual(S.formatDE(1.5, 3), '1,500');
    assert.strictEqual(S.formatDE(-0.25, 2), '-0,25');
    assert.strictEqual(S.formatDE(12, 0), '12');
    assert.strictEqual(S.dezimalKomma((1.2e-7).toExponential(2)), '1,20e-7');
});
test('parseZahlDE liest deutsche und englische Schreibweise', () => {
    [['1.234,56', 1234.56], ['12.000', 12000], ['1.000.000', 1e6], ['0.500', 0.5], ['0,5', 0.5], ['998.2', 998.2],
     ['DN50', 50], ['-3,5 °C', -3.5], ['1.000,0', 1000], ['—', null], ['', null]]
        .forEach(([t, n]) => assert.strictEqual(S.parseZahlDE(t), n, t));
});
test('Suche: Reihenfolge der Wörter egal', () => {
    assert(ids('Durchfluss Druck').includes('dp_durchfluss'));
    assert.deepStrictEqual(ids('Druck Durchfluss').sort(), ids('Durchfluss Druck').sort());
});
test('Suche: Umlaute, ß und Striche', () => {
    assert.strictEqual(ids('fliessgeschwindigkeit')[0], 'fliess');
    assert.deepStrictEqual(ids('Fuellstand'), ids('Füllstand'));
    assert.deepStrictEqual(ids('4–20'), ids('4-20'));
});
test('Suche: Fachbegriffe', () => {
    [['psi', 'druck'], ['Pegel', 'tank'], ['PT100', 'tempsensor'], ['pt 100', 'tempsensor'], ['HART', 'burden'], ['Ohm', 'elektro'], ['IP67', 'schutzart'], ['µS', 'leitfaehigkeit']]
        .forEach(([q, id]) => assert(ids(q).slice(0, 3).includes(id), q + ' → ' + ids(q).slice(0, 5)));
});
test('Suche: Titel vor Beschreibung, leer = alles, Unsinn = nichts', () => {
    assert.strictEqual(ids('Viskosität')[0], 'viskositaet');
    assert.strictEqual(ids('Dichte')[0].startsWith('dichte'), true);
    assert.strictEqual(ids('  ').length, DEFAULT_TOOLS.length);
    assert.strictEqual(ids('xyzzy').length, 0);
    assert.strictEqual(ids('(').length >= 0, true);
});
test('Jedes Tool hat genau eine Kategorie, Metadaten, Stichwörter und eine Datei', () => {
    const inCat = Object.values(KATEGORIEN).flat();
    assert.deepStrictEqual(inCat.slice().sort(), DEFAULT_TOOLS.map(t => t.id).sort());
    DEFAULT_TOOLS.forEach(t => {
        assert(S._TOOL_META[t.id], t.id); assert(S.TOOL_STICHWORTE[t.id], t.id);
        assert(fs.existsSync(path.join(dir, t.href)), t.href);
    });
});
test('Offline-Cache enthält jede Seite', () => {
    const sw = fs.readFileSync(path.join(dir, 'sw.js'), 'utf8');
    fs.readdirSync(dir).filter(f => f.endsWith('.html')).forEach(f => assert(sw.includes("'" + f + "'"), f));
});
console.log(pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
