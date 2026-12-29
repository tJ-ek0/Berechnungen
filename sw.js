// Service Worker — macht die Tools offline nutzbar (PWA)
// Strategie: Seiten, Skripte und Stile zuerst aus dem Netz, damit Seite und Skript immer zusammenpassen.
// Antwortet das Netz nicht binnen 3 s, kommt die gespeicherte Fassung. Schriften, Bilder und Bibliotheken
// kommen sofort aus dem Speicher. Kern-Dateien werden bei der Installation vorgeladen.
const CACHE = 'techtools-v24';

const CORE = [
    './',
    'index.html',
    'style.css',
    'shared.js',
    'design.css',
    'design.js',
    'isotope.js',
    'extras.js',
    'csv-lesen.js',
    'kurven-lesen.js',
    'kurvenbilder.js',
    'kurven-trainer.js',
    'eh-codes.js',
    'eh-inbetriebnahme.js',
    'eh-fehlersuche.js',
    'eh-geraete.js',
    'messprinzip.js',
    'messprinzip-schritte.js',
    'messprinzip-weitere.js',
    'messprinzip-analyse.js',
    'messprinzip.css',
    'sicherung.js',
    'lib/qrcode.js', 'qr-generator.js',
    'fonts/geologica-latin-wght-normal.woff2',
    'fonts/geologica-greek-wght-normal.woff2',
    'manifest.json',
    'icon.svg',
    'icon-192.png',
    'lib/chart.umd.min.js',
    'lib/chartjs-plugin-zoom.min.js',
    'lib/jspdf.umd.min.js',
    'lib/jspdf.plugin.autotable.min.js',
    'fonts/ibm-plex-sans-v23-latin_latin-ext-regular.woff2',
    'fonts/ibm-plex-sans-v23-latin_latin-ext-500.woff2',
    'fonts/ibm-plex-sans-v23-latin_latin-ext-600.woff2',
    'fonts/ibm-plex-mono-v20-latin_latin-ext-regular.woff2',
    'fonts/ibm-plex-mono-v20-latin_latin-ext-500.woff2',
    // Alle Tool-Seiten — damit ist die komplette Sammlung offline nutzbar
    'Abschirmung.html', 'Abstandsquadrat.html', 'Aufenthaltszeit.html', 'BlendeDP.html',
    'Messunsicherheit.html', 'Radar_Einbau.html', 'Mischen.html',
    'Prinzip_Coriolis.html', 'Prinzip_MID.html', 'Prinzip_Vortex.html', 'Prinzip_Thermisch.html', 'Prinzip_Ultraschall_Durchfluss.html', 'Prinzip_Radar.html', 'Prinzip_Gefuehrtes_Radar.html', 'Prinzip_Ultraschall_Fuellstand.html', 'Prinzip_Kapazitiv.html',
    'Prinzip_Vibronik.html', 'Prinzip_Hydrostatik.html', 'Prinzip_Druck.html', 'Prinzip_Temperatur.html', 'Prinzip_pH.html', 'Prinzip_Leitfaehigkeit.html', 'Prinzip_Sauerstoff.html', 'Prinzip_Truebung.html', 'Prinzip_Radiometrie.html', 'Prinzip_Konduktiv.html', 'Prinzip_Lot.html',
    'Fuellstand_Druck.html', 'SPS_Skalierung.html', 'Modbus.html', 'Ex_i_Nachweis.html', 'Kv_Wert.html', 'Offene_Gerinne.html',
    'Buerdenrechner.html', 'csv.html', 'csvauswertung.html', 'Huellkurven.html', 'Huellkurven_Trainer.html', 'Dampftabelle.html',
    'Dichteberechnung.html', 'Dichtetabelle.html', 'DKWerte.html', 'Dosisleistung.html',
    'DPDurchfluss.html', 'Druckkalibrierung.html', 'EH_Fehlercodes.html', 'Fehlersuche.html', 'Einbaulaengen.html',
    'Einheiten.html', 'Elektro_Grundlagen.html', 'Flansch.html', 'Fliessgeschwindigkeit.html',
    'Impressum.html', 'Datenschutz.html', 'Impulswertigkeit.html', 'Inbetriebnahme.html', 'Isotopdaten.html',
    'Kabelquerschnitt.html', 'Kalibrierprotokoll.html', 'Kalibrierpunkte.html', 'Kontakt.html',
    'Konzentration.html', 'Leitfaehigkeit.html', 'Loop_Diagnose.html', 'Messwertabweichung.html',
    'MID_Leitfaehigkeit.html', 'Normdurchfluss.html', 'PHWert.html', 'Prozessanschluesse.html',
    'Rohrklassen.html', 'Sauerstoff.html', 'Schallgeschwindigkeit.html', 'Schutzarten.html',
    'QR_Code.html', 'SIL_PFD.html', 'Statistiken.html', 'Stromausgang.html', 'Tankinhalt.html', 'Taupunkt.html',
    'Temperatursensor.html', 'Viskositaet.html', 'VolumenMasse.html', 'Waermetechnik.html',
    'WHG_Auffangwanne.html', 'WHG_Gefaehrdungsstufe.html', 'WHG_Rohrleitungsinhalt.html', 'WHG_WGK.html',
    'Zerfall.html'
];

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE)
            .then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))) // am Browser-Zwischenspeicher vorbei
            .catch(() => {}) // einzelne Fehlschläge dürfen die Installation nicht blockieren
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET') return;
    const url = new URL(e.request.url);
    if (url.origin !== location.origin) return;

    // Seiten ohne Query ablegen: Links mit Werten ("?dichte=998") sind dieselbe Seite
    // und müssen auch offline aufgehen. Die Werte liest die Seite selbst aus der URL.
    const key = url.origin + url.pathname;

    const frisch = e.request.mode === 'navigate' || (/\.(html|js|css)$/.test(url.pathname) && !url.pathname.includes('/lib/'));

    e.respondWith(
        caches.open(CACHE).then(async (cache) => {
            const cached = await cache.match(key);
            // no-cache: beim Server nachfragen, statt eine bis zu 10 Minuten alte Browserkopie zu nehmen
            const network = fetch(url.href, { cache: 'no-cache' }).then((resp) => {
                if (resp && resp.ok) cache.put(key, resp.clone());
                return resp;
            }).catch((f) => { if (cached) return cached.clone(); throw f; });
            if (!cached) return network;
            if (!frisch) { network.catch(() => {}); return cached; }
            return Promise.race([network, new Promise(r => setTimeout(() => r(cached), 3000))]);
        })
    );
});
