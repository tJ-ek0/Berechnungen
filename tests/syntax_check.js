// Syntax-Check: prüft alle Inline-<script>-Blöcke und shared.js auf JS-Parse-Fehler
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..');
let fail = 0, checked = 0;

function checkSource(src, label) {
    try { new Function(src); checked++; }
    catch (e) { fail++; console.log('SYNTAXFEHLER  ' + label + '  →  ' + e.message); }
}

fs.readdirSync(dir).filter(f => f.endsWith('.html')).forEach(f => {
    const html = fs.readFileSync(path.join(dir, f), 'utf8');
    const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
    let m, idx = 0;
    while ((m = re.exec(html)) !== null) {
        idx++;
        if (m[1].trim()) checkSource(m[1], f + ' [script #' + idx + ']');
    }
});
checkSource(fs.readFileSync(path.join(dir, 'shared.js'), 'utf8'), 'shared.js');

// Jede Seite lädt style.css und danach design.css, sonst fehlt die Gestaltung
fs.readdirSync(dir).filter(f => f.endsWith('.html')).forEach(f => {
  const t = fs.readFileSync(path.join(dir, f), 'utf8'), a = t.indexOf('href="style.css"'), b = t.indexOf('href="design.css"');
  if (a < 0 || b < a) { fail++; console.log('GESTALTUNG FEHLT  ' + f); }
});

console.log(checked + ' Skriptblöcke geprüft, ' + fail + ' Fehler');
process.exit(fail > 0 ? 1 : 0);
