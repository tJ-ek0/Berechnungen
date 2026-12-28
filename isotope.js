/* Kenndaten der Strahlenquellen für Isotopdaten, Dosisleistung, Abschirmung und Zerfall.
   T_d    Halbwertszeit in Tagen
   gamma  Dosisleistungskonstante für H*(10) in µSv·m²/(MBq·h).
          Cs-137, Co-60, Ra-226 (mit Töchtern): Vogt/Schulz, Grundzüge des praktischen Strahlenschutzes.
          Übrige (gerundet: true): aus den Emissionslinien mit Koeffizienten nach NIST und ICRP 74 berechnet.
          Dieselbe Rechnung trifft Cs-137 und Co-60 auf 2 %.
   hvl    Halbwertschicht in mm für breite Strahlenbündel. Cs-137, Co-60, Ir-192, Ra-226: NCRP 49
          (Wasser aus Beton umgerechnet). Übrige: gerundete Richtwerte aus Schwächungskoeffizienten. */
const ISOTOPE = {
    'Cs-137': { T_d: 30.17 * 365.25, gamma: 0.0925, hvl: { Blei: 6.5,  Beton: 48, Eisen: 16, Wasser: 102 } },
    'Co-60':  { T_d: 5.271 * 365.25, gamma: 0.354,  hvl: { Blei: 12,   Beton: 62, Eisen: 21, Wasser: 132 } },
    'Ir-192': { T_d: 73.83,          gamma: 0.135,  hvl: { Blei: 6,    Beton: 43, Eisen: 13, Wasser: 92 }, gerundet: true },
    'Se-75':  { T_d: 119.78,         gamma: 0.066,  hvl: { Blei: 2.5,  Beton: 33, Eisen: 10, Wasser: 75 }, gerundet: true },
    'Yb-169': { T_d: 32.01,          gamma: 0.067,  hvl: { Blei: 2.2,  Beton: 30, Eisen: 7,  Wasser: 64 }, gerundet: true },
    'Am-241': { T_d: 432.2 * 365.25, gamma: 0.0052, hvl: { Blei: 0.2,  Beton: 14, Eisen: 2,  Wasser: 45 }, gerundet: true },
    'Ra-226': { T_d: 1600 * 365.25,  gamma: 0.298,  hvl: { Blei: 16.6, Beton: 69, Eisen: 22, Wasser: 147 } },
    'Tm-170': { T_d: 128.6,          gamma: 0.001,  hvl: { Blei: 0.3,  Beton: 18, Eisen: 3,  Wasser: 50 }, gerundet: true },
};

// Strahlenschutzbereiche in µSv/h. Sperrbereich: § 52 StrlSchV (3 mSv/h).
// Kontroll- und Überwachungsbereich: 6 und 1 mSv im Jahr, verteilt auf 2000 Arbeitsstunden.
const ZONEN = [
    { name: 'Sperrbereich',        ab: 3000, jahr: '—',         regel: 'Zutritt nur mit Erlaubnis des Strahlenschutzverantwortlichen' },
    { name: 'Kontrollbereich',     ab: 3,    jahr: '> 6 mSv/a', regel: 'Abgrenzen und kennzeichnen, unterwiesene Personen mit Dosimeter' },
    { name: 'Überwachungsbereich', ab: 0.5,  jahr: '> 1 mSv/a', regel: 'Dosis prüfen, Personen unterweisen' },
];
const zoneBei = usvh => ZONEN.find(z => usvh > z.ab) || null;
const ZONEN_HINWEIS = 'Kontrollbereich und Überwachungsbereich richten sich nach der möglichen Jahresdosis (mehr als 6 und 1 mSv). Die Grenzen 3 und 0,5 µSv/h gelten für 2000 Arbeitsstunden im Jahr. Bei nachweislich kürzerem Aufenthalt legt der Strahlenschutzbeauftragte andere Grenzen fest.';
