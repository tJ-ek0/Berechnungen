// Referenzwerte je Tool: [Eingaben, { Ausgabefeld: [Sollwert, Toleranz] oder ['Text'] }, Code davor]
// Sollwerte sind von Hand oder aus der genannten Quelle berechnet, nicht aus dem Tool abgelesen.
const pi = Math.PI;
module.exports = {
    Dampftabelle: [ // IAPWS-IF97
        [{ inputMode: 'pressure', inputPressure: 10, pressureUnit: 'bar' }, { res_t: [179.89, 0.05], res_hg: [2777.1, 1], res_hf: [762.7, 0.6] }],
    ],
    Taupunkt: [[{ inp_t: 20, inp_rh: 65 }, { r_td: [13.2, 0.1], r_abs: [11.2, 0.1], r_psat: [23.33, 0.05] }]],
    Schallgeschwindigkeit: [
        [{ inp_t: 20, inp_di: 100, inp_alpha: 90 }, { r_c: [1482.3, 0.2], r_l: [100, 0.1], r_t: [67.46, 0.05] }],
        [{ inp_t: 0 }, { r_c: [331.3, 0.3] }, "setMode('gas')"],
    ],
    Fliessgeschwindigkeit: [[{ nennweite: 100, durchfluss: 100 }, { ergebnis_v: [100 / 3600 / (pi / 4 * 0.01), 0.01] }]],
    VolumenMasse: [[{ dichte: 0.8, vol_input: 50, vol_einheit: 'l' }, { masse_kg: [40, 0.01] }]],
    Einheiten: [
        [{ kat: 'Temperatur' }, {}], [{ inputUnit: 'psi', outputUnit: 'mbar', inputVal: 100 }, { mainResult: [6894.76, 0.01] }],
    ],
    Sauerstoff: [[{ temp: 20, pressure: 1.01325, salinity: 0 }, { csat_display: [9.09, 0.02] }]], // Benson & Krause
    Kabelquerschnitt: [
        [{ inp_i: 16, inp_l: 30 }, { r_anorm: [2.5, 0], r_amin: [1.23, 0.01] }],
        [{ inp_i: 16, inp_l: 200, inp_u: 230, inp_verlege: 1 }, { r_anorm: [25, 0], r_amin: [2 * 0.0178 * 200 * 16 / 6.9, 0.1] }],
        [{ inp_i: 60, inp_l: 5 }, { r_anorm: [16, 0] }],
    ],
    BlendeDP: [
        [{ kFactor: 100, dpValue: 500 }, { res_q: [2236, 1] }],
        // Q = 0,61 · π/4 · 0,06² · √(2·50000/998) / √(1−0,6⁴) · 3600
        [{ calcMethod: 'geometry', dpValue: 500 }, { res_q: [0.61 * pi / 4 * 0.0036 * Math.sqrt(1e5 / 998) / Math.sqrt(1 - 0.6 ** 4) * 3600, 0.05], res_beta: [0.6, 0] }],
        [{ calcDir: 'q2dp', flowValue: 1000 }, { res_dp: [100, 0.1] }],
    ],
    DPDurchfluss: [[{ inp_dpb: 250 }, { r_q: [50, 0], r_ma: [12, 0], r_malin: [8, 0] }]],
    Buerdenrechner: [[{ vSupply: 24, vMin: 12, iMax: 20, rBurden: 250, cableLength: 100, cableSize: 1.5 }, { res_rMax: [600, 0.1], res_rReserve: [348, 1] }]],
    SIL_PFD: [[{ inp_ldu: 50, inp_ti: 1 }, { r_sil: ['SIL 3'], r_pfd: [2.19e-4, 1e-6] }], [{ inp_ldu: 500, inp_ti: 2 }, { r_sil: ['SIL 2'], r_pfd: [4.38e-3, 1e-5] }]],
    Waermetechnik: [[{ wm_m: 100, wm_dt: 20, wm_t: 1 }, { wm_phi_kw: [2.326, 0.001], u_val: [1 / (0.17 + 0.3 + 3 + 0.015), 0.001] }]],
    Dichteberechnung: [[{}, { dichte_kgm3: [999.3, 0.1], stat_stabw: [0.153, 0.001] }, 'loadExample()']],
    Einbaulaengen: [[{ meterType: 'magmeter', disturbance: 'bend90', dn: 100 }, { res_up: [0.5, 0], res_down: [0.2, 0] }]],
    Kalibrierpunkte: [
        [{ verteilung: 'custom', custom_pcts: '0; 12,5; 100' }, { kalibrierpunkte_tabelle: ['12,5 %'], kp_ok: ['0 von 0'] }],
        [{ grenzwert: 0 }, { toleranzAbs: ['±0'] }],
    ],
    Messwertabweichung: [[{}, { stat_max_abw: [1.4, 0.001], stat_punkte_ok: ['4 von 5'], statusBar: ['Punkt 4'] }, 'loadExample()']],
    Kalibrierprotokoll: [
        [{ af_0: 4, af_1: 8, af_2: 12, af_3: 16, af_4: 20 }, { r_urteil: ['Bestanden'] }],
        [{ af_0: 4.5, al_0: 4 }, { r_urteil: ['Offen'], r_af: [3.125, 0.01] }], // ein einzelner Punkt reicht nicht
    ],
    Zerfall: [
        [{ nuklid: 'custom', customT: 100, elapsed: 200 }, { resAkt: [25, 0.001] }],
        [{ nuklid: 'Co-60', elapsed: 5.2711, elapsedUnit: '365.25' }, { resProzent: [50, 0.05] }],
    ],
    Elektro_Grundlagen: [[{ el_u: 24, el_r: 250 }, { erg_i: [96, 0], erg_p: [2.304, 0] }]],
    Stromausgang: [
        [{ messbereich_max: 400, signalwert: 12 }, { messwert_calc: [200, 0] }],
        [{ messbereich_min: -50, messbereich_max: 150, signalbereich: '0-10V', signalwert: 2.5 }, { messwert_calc: [0, 0.001] }],
        [{ messbereich_max: 400, richtung: 'messwert', messwert: 100 }, { signal_calc: [8, 0] }],
    ],
    Normdurchfluss: [
        [{ qb: 100, pb: 3, tb: 20 }, { r_qn_m3h: [100 * 3 / 1.01325 * 273.15 / 293.15, 0.01] }],
        [{ qb: 1, qb_unit: '60', pb: 0, pb_type: 'ue', tb: 0 }, { r_qn_m3h: [60, 0.01] }], // 1 m³/min
        [{ qb: 1, qb_unit: '3.6', pb: 1013.25, pb_unit: '100', tb: 0 }, { r_qn_m3h: [3.6, 0.01] }], // 1 l/s, mbar
    ],
    Impulswertigkeit: [[{ durchfluss: 45, impulswertigkeit: 10 }, { impulse_sek: [1.25, 0], impulse_h: [4500, 0], total_menge: [1080, 0] }]],
    Dosisleistung: [[{ nuklid: 'Cs-137', aktivitaet: 100, abstand: 2 }, { resDosis: [0.0925 * 100 / 4, 0.001] }]],
    Abschirmung: [[{ h0: 1000, hziel: 125 }, { resN: [3, 0.001], resReduktion: [8, 0] }]],
    Abstandsquadrat: [[{ h1: 1000, r1: 1, r2: 3 }, { resMain: [111.11, 0.01], resSperr: ['0,58'] }]], // Sperrbereich ab 3 mSv/h
    Aufenthaltszeit: [[{ hdot: 100, hlimit: 6000 }, { resTmax: [60, 0] }]],
    Leitfaehigkeit: [[{}, { cell_result: [708 * 1413e-6, 0.001], tc_result: [1111, 1] }]],
    Temperatursensor: [ // IEC 60751 und ITS-90
        [{ rtd_temp: 20 }, { rtd_r_val: [107.79, 0.01] }], [{ rtd_temp: -100 }, { rtd_r_val: [60.26, 0.01] }], [{ rtd_temp: 100 }, { rtd_r_val: [138.51, 0.01] }],
        [{ rtd_dir: 'r2t', rtd_res: 138.51 }, { rtd_tc: [100, 0.03] }],
        ...[['K', 200, 8.138], ['K', -100, -3.554], ['J', 500, 27.393], ['T', 100, 4.279], ['E', 300, 21.036], ['N', 600, 20.613], ['R', 1000, 10.506], ['S', 1000, 9.587]]
            .map(([typ, t, mv]) => [{ tc_type: typ, tc_temp: t }, { tc_mv_val: [mv, 0.0015] }, "document.querySelectorAll('button').forEach(b => /Thermoelement/.test(b.textContent) && b.click())"]),
    ],
    Druckkalibrierung: [
        [{ conv_from: 'psi', conv_to: 'bar', conv_val: 100 }, { conv_ziel: [6.89476, 0.0001] }],
        [{ hydro_rho: 800, hydro_h: 5 }, { hydro_mbar: [392.4, 0.1] }],
        [{ span_soll: 5, span_ist_ma: 12.16 }, { span_abw: [1, 0.001] }],
    ],
    Konzentration: [[{ inp_dens: 1.2023 }, { r_conc: [28, 0.2] }]], // H₂SO₄ 28 % bei 20 °C
    Viskositaet: [[{ visk: 1, rho: 998 }, { r_kin: [1.002, 0.001] }], [{ visk: 2, visk_unit: 'Pas', rho: 1000 }, { r_kin: [2000, 0.1] }]],
    PHWert: [[{ mv1: 176.89, mv2: 0 }, { res_pct: [100, 0.1], idealSlope: [-59.16, 0.01] }]],
    WHG_Rohrleitungsinhalt: [[{ dn_1: 0, di_1: 50 }, { res_l: [pi / 4 * 0.05 ** 2 * 25 * 1000, 0.01], res_abschnitte: ['1'] }, 'delRow(2)']],
    WHG_Auffangwanne: [[{ wanne_l: 5, wanne_b: 4, wanne_h: 0.5 }, { r_erforderlich: [5, 0], r_wanne_vol: [10, 0] }]],
    WHG_Gefaehrdungsstufe: [ // AwSV § 39
        [{ wgk: 2, vol: 10 }, { stufe_letter: ['B'] }], [{ wgk: 3, vol: 10 }, { stufe_letter: ['C'] }], [{ wgk: 3, vol: 11 }, { stufe_letter: ['D'] }],
        [{ wgk: 1, vol: 100 }, { stufe_letter: ['A'] }], [{ wgk: 1, vol: 101 }, { stufe_letter: ['B'] }], [{ wgk: 2, vol: 0.9 }, { stufe_letter: ['A'] }],
    ],
    Tankinhalt: [
        [{ vCyl_level: 3000 }, { res_total_m3: [14.068, 0.02], res_vol_m3: [8.824, 0.02] }], // Klöpperboden, Inhalt ≈ 0,099 · D³
        [{ vCyl_botHead: 'flat', vCyl_topHead: 'flat', vCyl_level: 1000 }, { res_vol_m3: [pi / 4 * 1.98 ** 2, 0.002] }],
        [{ vCyl_botHead: 'hemisphere', vCyl_topHead: 'flat', vCyl_h1_bot: 0, vCyl_level: 990 }, { res_vol_m3: [2 / 3 * pi * 0.99 ** 3, 0.005] }],
        [{ hCyl_headType: 'flat', hCyl_level: 1 }, { res_vol_m3: [pi / 2 * 5, 0.002] }, "document.querySelector('[onclick*=hCyl]').click()"],
        [{ hCyl_headType: 'hemisphere', hCyl_level: 0.5 }, { res_vol_m3: [5 * (Math.acos(0.5) - 0.5 * Math.sqrt(0.75)) + pi * 0.25 * (3 - 0.5) / 3, 0.005] }, "document.querySelector('[onclick*=hCyl]').click()"],
        [{ sph_level: 1 }, { res_vol_m3: [pi * (4.5 - 1) / 3, 0.002] }, "document.querySelector('[onclick*=sphere]').click()"],
        [{ cone_level: 1.5 }, { res_vol_m3: [pi * 1.5 / 12 * (1 + 1.5 + 2.25), 0.002] }, "document.querySelector('[onclick*=cone]').click()"],
        [{ rect_level: 2000 }, { res_vol_m3: [1.99 * 1.49 * 2, 0.002] }, "document.querySelector('[onclick*=rect]').click()"],
        [{ device_sel: 'fmr60b', cfg_urv: 4000 }, { f_calib: [4500, 4500] }],
    ],
};
