// Hüllkurven-Trainer: fragt die Skizzen aus kurvenbilder.js ab. Alle Fachtexte stehen dort, damit sie nur einmal gepflegt werden.
'use strict';
(() => {
    const $ = id => document.getElementById(id), LAENGE = 10;
    const zufall = (standard, von, bis) => Math.round((von + Math.random() * (bis - von)) * 2) / 2;
    const ALLE = Object.entries(KURVENBILDER).flatMap(([art, g]) => g.bilder.map(bild => ({ art, bild })));
    const WAHL = [...Object.keys(KURVENBILDER).map(art => [art, KURVENBILDER[art].name]), ['alle', 'Gemischt']];
    const nameVon = bild => bild.gut ? 'Alles in Ordnung' : bild.titel;
    const mischen = l => { for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
    let art = 'tdr', runde = [], nr = 0, richtig = 0, falsch = [];

    // Erst jede Skizze einmal, dann von vorn. Dieselbe kommt nie zweimal hintereinander.
    function ziehen() {
        const topf = ALLE.filter(f => art === 'alle' || f.art === art), aus = [];
        while (aus.length < LAENGE) {
            const satz = mischen([...topf]);
            if (aus.length && satz[0].bild === aus[aus.length - 1].bild) satz.push(satz.shift());
            aus.push(...satz);
        }
        return aus.slice(0, LAENGE);
    }
    function starten(fragen) {
        runde = fragen.map(f => ({ ...f, skizze: f.bild.b(zufall) }));
        nr = 0; richtig = 0; falsch = [];
        $('ende').hidden = true;
        $('frage').hidden = false;
        zeigen();
    }
    function stand(fertig) {
        $('nummer').textContent = (art === 'alle' && nr < runde.length ? KURVENBILDER[runde[nr].art].name + ', ' : '') + 'Frage ' + Math.min(nr + 1, runde.length) + ' von ' + runde.length;
        $('punkte').textContent = richtig + ' richtig';
        $('balken').style.width = fertig / runde.length * 100 + '%';
    }
    function zeichnen(offen) {
        const f = runde[nr];
        $('bild').dataset.art = f.art;
        $('bild').innerHTML = kurvenbildSvg(f.skizze, offen).replace('aria-hidden="true"', 'role="img" aria-label="Skizze einer Hüllkurve"') + kurvenLegende(f.art);
    }
    function zeigen() {
        const f = runde[nr];
        document.querySelectorAll('#wahl button').forEach(b => b.setAttribute('aria-pressed', b.dataset.art === art));
        stand(nr);
        zeichnen(false);
        $('hinweis').textContent = '';
        $('tipp').hidden = false;
        $('loesung').hidden = true;
        $('quelle').textContent = KURVENBILDER[f.art].fuss;
        $('antworten').replaceChildren(...KURVENBILDER[f.art].bilder.map(bild => {
            const b = Object.assign(document.createElement('button'), { type: 'button', textContent: nameVon(bild) });
            b.addEventListener('click', () => antworten(bild));
            return b;
        }));
    }
    function antworten(gewaehlt) {
        const f = runde[nr], ok = gewaehlt === f.bild;
        if (ok) richtig++; else falsch.push(f);
        stand(nr + 1);
        zeichnen(true);
        [...$('antworten').children].forEach((b, i) => {
            const bild = KURVENBILDER[f.art].bilder[i];
            b.disabled = true;
            if (bild !== f.bild && bild !== gewaehlt) return;
            b.className = bild === f.bild ? 'richtig' : 'falsch';
            b.append(Object.assign(document.createElement('small'), { textContent: bild === f.bild ? '✓ Richtige Antwort' : '✕ Deine Antwort' }));
        });
        $('tipp').hidden = true;
        $('hinweis').textContent = '';
        const absatz = (kopf, text) => { const p = document.createElement('p'); p.append(Object.assign(document.createElement('strong'), { textContent: kopf }), ' ' + text); return p; };
        $('loesung').hidden = false;
        $('loesungText').replaceChildren(
            absatz(ok ? 'Richtig:' : 'Nicht ganz. Richtig ist:', nameVon(f.bild) + '.'),
            absatz('Kurve:', f.bild.sehen),
            ...(f.bild.anzeige ? [absatz('Gerät:', f.bild.anzeige)] : []),
            absatz('Was tun:', f.bild.tun),
            ...(ok ? [] : [absatz('„' + nameVon(gewaehlt) + '“ sieht so aus:', gewaehlt.sehen)]));
        $('weiter').textContent = nr + 1 < runde.length ? 'Nächste Frage' : 'Ergebnis ansehen';
        $('weiter').focus({ preventScroll: true });
        $('loesung').scrollIntoView({ block: 'nearest' });
    }
    function beenden() {
        const gesamt = runde.length, namen = [...new Set(falsch.map(f => KURVENBILDER[f.art].name + ': ' + nameVon(f.bild)))];
        $('frage').hidden = true;
        $('ende').hidden = false;
        $('quelle').textContent = '';
        $('endeTitel').textContent = richtig + ' von ' + gesamt + ' richtig';
        const p = Object.assign(document.createElement('p'), { textContent: namen.length ? 'Diese Bilder solltest du dir noch einmal ansehen:' : 'Alle Kurven erkannt.' }), ul = document.createElement('ul');
        ul.append(...namen.map(n => Object.assign(document.createElement('li'), { textContent: n })));
        const mehr = document.createElement('p');
        mehr.innerHTML = 'Alle Bilder nebeneinander findest du im <a href="Huellkurven.html#bilderTitel">Hüllkurven-Viewer</a>.';
        $('endeText').replaceChildren(p, ...(namen.length ? [ul] : []), mehr);
        $('nochmal').hidden = !falsch.length;
        $('endeTitel').focus({ preventScroll: true });
        window.scrollTo(0, 0);
    }

    $('wahl').append(...WAHL.map(([k, name]) => {
        const b = Object.assign(document.createElement('button'), { type: 'button', textContent: name });
        b.dataset.art = k;
        b.addEventListener('click', () => { art = k; starten(ziehen()); });
        return b;
    }));
    $('tipp').addEventListener('click', () => {
        const b = runde[nr].bild;
        $('hinweis').textContent = b.anzeige || 'Der Messwert stimmt mit dem echten Füllstand überein.';
        $('tipp').hidden = true;
    });
    $('weiter').addEventListener('click', () => {
        nr++;
        if (nr >= runde.length) return beenden();
        zeigen();
        $('frageTitel').focus({ preventScroll: true });
        if ($('frageTitel').getBoundingClientRect().top < 70) window.scrollTo(0, $('frageTitel').getBoundingClientRect().top + scrollY - 90);
    });
    $('nochmal').addEventListener('click', () => starten(mischen([...falsch])));
    $('neu').addEventListener('click', () => starten(ziehen()));
    starten(ziehen());
})();
