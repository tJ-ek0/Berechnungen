// Referenzwerte je Tool: [Eingaben, { Ausgabefeld: [Sollwert, Toleranz] oder ['Text'] }, Code davor]
// Sollwerte sind von Hand oder aus der genannten Quelle berechnet, nicht aus dem Tool abgelesen.
const pi = Math.PI;
module.exports = {
    Messunsicherheit: [
        [{}, { r_u: [0.356, 0.0005], r_max: [0.6, 0.0005], r_gross: ['Genauigkeit'] }], // Grenzen 0,25 0,1 0,1 0,05 0,1: 2 · √(0,095/3)
        [{ abw: 0.3 }, { statusBar: ['normal'] }], [{ abw: -0.5 }, { statusBar: ['Grenzfall'] }], [{ abw: 0.7 }, { statusBar: ['Nicht normal'] }],
        [{ g_basis: 'span', t_wert: 0, d_wert: 0, ao: 0, ai: 0 }, { r_u: [1 / Math.sqrt(3), 0.001], r_max: [0.5, 0] }],
        [{ g_wert: 0, t_wert: 0, d_wert: 0, ao: 0, ai: 0, ref: 0.2 }, { r_u: [0.2, 0], r_gross: ['Vergleichsgerät'] }],
    ],
    Radar_Einbau: [ // Kegelweiten und Mediengruppen: Endress+Hauser TI01683F
        [{}, { r_w: [0.7, 0.005], r_erg: ['Passt'], r_gr: ['D'], r_echo: [64, 0.5] }],
        [{ leer: 20, dk: 5 }, { r_w: [2.79, 0.01], r_erg: ['Vorbehalt'], r_frei: [7.15, 0.01], r_gr: ['C'] }],
        [{ winkel: 6 }, { r_w: [0.52, 0.005] }], [{ wand: 100 }, { r_erg: ['Passt nicht'] }],
        [{ einb: 'ja', e_seite: 200 }, { r_erg: ['Passt nicht'], statusBar: ['Einbauten'] }], [{ einb: 'ja', e_seite: 400 }, { r_erg: ['Passt'] }],
        [{ dk: 4 }, { r_echo: [11, 0.5] }], [{ dk: 1.5 }, { statusBar: ['Schwaches Echo'] }], [{ voll: 0.05 }, { r_erg: ['Passt nicht'] }],
    ],
    Mischen: [
        [{}, { r_konz: ['1 kg / 0,6557 l'], r_was: ['9 kg / 9,018 l'], r_ver: ['1 : 9'], s_mass: [0.7455, 0.0001] }],
        [{ gegeben: 'konz', menge: 2 }, { r_end: ['20 kg'] }], [{ einheit: 'l' }, { r_konz: ['1,054 kg'] }],
        [{ k1: 30, k2: 10, ziel: 15, menge: 8 }, { r_konz: ['2 kg'], r_was: ['6 kg'] }],
        [{ art: 'c', k1: 1, ziel: 0.1, menge: 1 }, { r_konz: ['0,1 l'], r_was: ['auf 1 l'] }], [{ ziel: 60 }, { statusBar: ['stärker'] }],
        [{ salz: '58.443', s_ziel: 9, s_einheit: 'g', s_vol: 500, s_rein: 90 }, { s_mass: [5, 0], s_mol: [0.154, 0.0001] }],
    ],
    Fuellstand_Druck: [
        [{ rho: 1000, h0: 0, h1: 3, ma: 12 }, { r_lrv: [0, 0], r_urv: [294.2, 0.01], r_h: [1.5, 0] }],
        [{ rho: 850, h0: 0.5, h1: 2.5, tief: 1 }, { r_lrv: [850 * 9.80665 * 1.5 / 100, 0.01], r_urv: [850 * 9.80665 * 3.5 / 100, 0.02] }],
        [{ aufbau: 'offen_dm', rhof: 900, tief: -1 }, { r_lrv: [-88.26, 0.01] }],
        [{ aufbau: 'nass', rhof: 1000, tief: 1 }, { r_lrv: [-392.27, 0.01], r_urv: [-98.07, 0.01] }], // Kondensat = Wasser: −4 mWS, −1 mWS
        [{ aufbau: 'dm' }, { r_lrv: [-376.58, 0.01], r_urv: [-82.38, 0.01], statusBar: ['negativ'] }],
        [{ aufbau: 'trocken', h1: 5 }, { statusBar: ['über dem oberen Stutzen'] }],
    ],
    SPS_Skalierung: [
        [{}, { r_wert: [50, 0], r_ma: [12, 0], f_grund: ['Karte auf 0–20 mA'] }],
        [{ art: 'ma', bekannt: 8 }, { r_roh: [6912, 0], r_wert: [25, 0] }],
        [{ karte: '3277;16384', art: 'wert', bekannt: 100 }, { r_roh: [16384, 0] }],
        [{ mb0: -50, mb1: 150, bekannt: 27648, geraet: 50, sps: 50 }, { r_wert: [150, 0], f_grund: ['Kein Fehler'] }],
        [{ bekannt: 32767 }, { statusBar: ['Drahtbruch'] }],
        [{ geraet: 50, sps: 70.7 }, { f_grund: ['Wurzel doppelt'] }], [{ geraet: 80, sps: 67.5 }, { f_grund: ['32767 statt 27648'] }],
        [{ geraet: 50, sps: 90 }, { f_grund: ['Anderer Messbereich'], f_ende: [180, 0] }],
    ],
    Ex_i_Nachweis: [
        [{}, { r_erg: ['Passt zusammen'], r_c: [35, 0], r_l: [0.15, 0], r_len: [390, 0] }, 'loadExample()'], // (83 − 5) nF ÷ 200 nF/km
        [{ ui: 27 }, { r_erg: ['Nicht zulässig'], statusBar: ['Spannung'] }, 'loadExample()'],
        [{ li: 0.1 }, { r_len: [182, 0], statusBar: ['50-%-Regel'] }, 'loadExample()'], // (41,5 − 5) ÷ 0,2 = 182,5 m
        [{ len: 400 }, { statusBar: ['Kapazität'] }, 'loadExample()'],
        [{ niv_g: 'ib', zone: 0 }, { statusBar: ['Schutzniveau'] }, 'loadExample()'], [{ gr_g: 2 }, { statusBar: ['Gasgruppe'] }, 'loadExample()'],
        // RN221N nach XA02242K: Uo 27,3 V, Io 87,6 mA, Po 597 mW, IIC 86 nF und 5,2 mH. (86 − 5) nF ÷ 200 nF/km = 405 m
        [{ uo: 27.3, io: 87.6, po: 597, co: 86, lo: 5.2, ui: 30, ii: 300, pi_: 1000, ci: 5, li: 0, len: 400 }, { r_erg: ['Passt zusammen'], r_len: [405, 0] }, 'loadExample()'],
        // Dieselbe Barriere, IIB 683 nF und 18,9 mH: (683 − 5) ÷ 200 = 3390 m
        [{ uo: 27.3, io: 87.6, po: 597, co: 683, lo: 18.9, ui: 30, ii: 300, pi_: 1000, ci: 5, li: 0, len: 400, gr_b: 2 }, { r_len: [3390, 0] }, 'loadExample()'],
        // Durchgerechnetes Beispiel 3 aus der Broschüre „Intrinsic Safety“ von Pepperl+Fuchs, 200 m Kabel: 0,04 + 0,3 µF und 0,2 + 5 mH, Co auf 600 nF begrenzt
        [{ uo: 10.5, io: 13, po: 34, co: 2410, lo: 210, ui: 16, ii: 52, pi_: 169, ci: 300, li: 5, len: 200 }, { r_erg: ['Passt zusammen'], r_c: [340, 0], r_l: [5.2, 0], r_len: [1500, 0], statusBar: ['50-%-Regel'] }, 'loadExample()'],
        // Obergrenze nach dem Halbieren: IIC 600 nF, (600 − 20) ÷ 200 = 2900 m; IIB 1000 nF, (1000 − 30) ÷ 200 = 4850 m
        [{ co: 1500, lo: 10, ci: 20, li: 0.1 }, { r_len: [2900, 0] }, 'loadExample()'],
        [{ co: 3000, lo: 20, ci: 30, li: 0.2, gr_b: 2 }, { r_len: [4850, 0] }, 'loadExample()'],
    ],
    Kv_Wert: [
        [{}, { r_haupt: [10, 0], r_kvs: [16, 0], r_art: ['normal'] }], // Definition: 10 m³/h Wasser bei 1 bar
        [{ q_fl: 20, p1: 8, p2: 4, rho: 800 }, { r_haupt: [20 * Math.sqrt(0.8 / 4), 0.001] }],
        [{ basis: 'abs', p1: 10, p2: 1 }, { r_art: ['Kavitation'], r_haupt: [10 / Math.sqrt(0.81 * (10 - 0.957 * 0.023)), 0.001] }],
        [{ medium: 'gas', basis: 'abs', p1: 7, p2: 6 }, { r_haupt: [15.46, 0.01], r_art: ['unterkritisch'] }],
        [{ medium: 'gas', basis: 'abs', p1: 7, p2: 2 }, { r_haupt: [1000 / (257 * 7) * Math.sqrt(1.293 * 293.15), 0.01], r_art: ['überkritisch'] }],
        [{ medium: 'dampf', basis: 'abs', p1: 6, p2: 5 }, { r_haupt: [19.36, 0.7] }], // aus v" = 0,3748 m³/kg bei 5 bar: G/31,62 · √(v/Δp)
        [{ gesucht: 'q', kv_in: 25, p1: 5, p2: 1 }, { r_haupt: [50, 0] }],
    ],
    Offene_Gerinne: [
        [{ h: 304.8 }, { r_q: [2.49 * 0.0283168 * 3600, 0.6] }], // USBR: 90°-Wehr, 1 ft Stauhöhe = 2,49 ft³/s
        [{ alpha: 60, h: 600 }, { r_q: [799.8, 16] }], // Endress+Hauser SD03445F, auf 2 %
        [{ bauart: 'p', par: 1, h: 180 }, { r_q: [15.23, 0.05] }], [{ bauart: 'p', par: 3, h: 480 }, { r_q: [203.8, 1] }], // ebenda
        [{ bauart: 'p', par: 9, h: 630 }, { r_q: [950.5, 2] }], [{ bauart: 'p', par: 12, h: 780 }, { r_q: [1704, 3] }], [{ bauart: 'p', par: 96, h: 780 }, { r_q: [14767, 20] }],
        [{ bauart: 'k', qv: 48, h: 224 }, { r_q: [40, 0.5] }], [{ bauart: 'k', qv: 640, h: 1147 }, { r_q: [5400, 30] }],
        [{ bauart: 'r', b: 1000, pw: 500, h: 200 }, { r_q: [2 / 3 * 0.6352 * 4.42869 * 0.2011 ** 1.5 * 3600, 0.5] }],
        [{ bauart: 'rk', b: 1000, h: 200 }, { r_q: [1.84 * 0.96 * 0.2 ** 1.5 * 3600, 0.5] }],
        [{ bauart: 'p', par: 12, gesucht: 'h', q: 407.8 }, { r_h: [304.8, 0.2] }],
        [{ bauart: 'f', h: 300 }, { r_ma: [20, 0] }],
    ],
    Modbus: [
        [{}, { r_wert: [123.456, 0], z_abcd: ['42F6 E979'], z_cdab: ['E979 42F6'], a_null: ['0 (hex 0000)'], a_fc: ['03'] }],
        [{ reg1: 'E979', reg2: '42F6', erwartet: 120 }, { r_wert: [123.456, 0], r_folge: ['CDAB'] }],
        [{ format: 'dez', reg1: '17142', reg2: '59769' }, { r_wert: [123.456, 0] }],
        [{ reg1: 'FFFF', reg2: '' }, { r_wert: ['65535 / -1'] }],
        [{ zahl: 1, typ: 'f32', adr: 400108 }, { z_abcd: ['3F80 0000'], a_null: ['107'] }],
        [{ zahl: -2, typ: 'i32', adr: 30010 }, { z_abcd: ['FFFF FFFE'], a_null: ['9 '], a_fc: ['04'] }],
        [{ zahl: 70000, typ: 'u16' }, { zstatus: ['passt nicht'] }],
    ],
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
    Einbaulaengen: [ // Strecken in × DN aus den Betriebsanleitungen (siehe Quelle je Gerät auf der Seite)
        [{ meterType: 'promag', disturbance: 'bend90', dn: 100 }, { res_up: [0.5, 0], res_down: [0.2, 0] }],
        [{ meterType: 'promagW', variant: 'jk', disturbance: 'pump', dn: 100 }, { res_up: [0.2, 0], res_down: ['keine'] }],
        [{ meterType: 'promagW', variant: 'chi', disturbance: 'bend90', dn: 100 }, { res_up: ['keine'], res_down: ['keine'] }],
        [{ meterType: 'promagW', variant: 'std', disturbance: 'bend90', dn: 200 }, { res_up: [1, 0], res_down: [0.4, 0] }],
        [{ meterType: 'promass', disturbance: 'pump', dn: 100 }, { res_up: ['keine'] }],
        [{ meterType: 'prowirl', disturbance: 'bend2r', dn: 80, have: 2000 }, { res_up: [3.2, 0], res_down: [0.4, 0], status: ['es fehlen 1,20 m'] }],
        [{ meterType: 'prowirl', disturbance: 'exp', dn: 100, step_h: 20 }, { res_up: [1.86, 0], res_down: [0.5, 0] }], // 17 · 100 + 8 · 20 mm
        [{ meterType: 'prowirl', variant: 'korr', disturbance: 'bend2r', dn: 80, have: 800 }, { res_up: [0.8, 0], status: ['Reicht'] }],
        [{ meterType: 'prowirl', variant: 'korr', disturbance: 'red', dn: 200 }, { status: ['nur bis DN150'] }],
        [{ meterType: 'prowirl', disturbance: 'twin', dn: 25 }, { res_up: ['keine'] }],
        [{ meterType: 'tmass', variant: 'he', disturbance: 'bend90', dn: 80 }, { res_up: [3.2, 0] }],
        [{ meterType: 'tmass', disturbance: 'bend2r', dn: 100, have: 1700 }, { res_up: [3.5, 0], status: ['2,5 %'] }], // 17 × DN, Wert bei 15 × DN
        [{ meterType: 'prosonicP', disturbance: 'pump', dn: 100 }, { res_up: [2, 0], res_down: [0.3, 0] }],
        [{ meterType: 'prosonicW', variant: 'dc', disturbance: 'bend2e', dn: 100 }, { res_up: [0.2, 0], res_down: [0.2, 0] }],
        [{ meterType: 'orifice', variant: 'b', beta: 1, disturbance: 'bend90', dn: 100 }, { res_up: [0.9, 0], res_down: [0.3, 0] }],
        [{ meterType: 'orifice', variant: 'b', beta: 0, disturbance: 'red', dn: 100 }, { status: ['keinen Wert'] }],
    ],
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
        [{ messbereich_max: 0.5, messbereich_einheit: 'bar', signalwert: 4.1 }, { messwert_calc: ['0,0031'] }], // 0,1 ÷ 16 · 0,5 = 0,003125
        [{ messbereich_max: 400, signalwert: 3.5 }, { messwert_calc: ['Ungültig'], statusText: ['Gerätefehler'] }],
        [{ messbereich_max: 400, richtung: 'messwert', messwert: 500 }, { signal_calc: [24, 0], statusText: ['Außerhalb des Messbereichs'] }],
        [{ messbereich_min: 5, messbereich_max: 5 }, { messwert_calc: ['—'], statusText: ['verschieden'] }],
        [{ messbereich_min: 400, messbereich_max: 0, signalwert: 8 }, { messwert_calc: [300, 0] }],
    ],
    Normdurchfluss: [
        [{ qb: 100, pb: 3, tb: 20 }, { r_qn_m3h: [100 * 3 / 1.01325 * 273.15 / 293.15, 0.01] }],
        [{ qb: 1, qb_unit: '60', pb: 0, pb_type: 'ue', tb: 0 }, { r_qn_m3h: [60, 0.01] }], // 1 m³/min
        [{ qb: 1, qb_unit: '3.6', pb: 1013.25, pb_unit: '100', tb: 0 }, { r_qn_m3h: [3.6, 0.01] }], // 1 l/s, mbar
    ],
    Impulswertigkeit: [
        [{ durchfluss: 45, impulswertigkeit: 10 }, { urteil: ['Passt'], impulse_sek: [1.25, 0], impulse_h: [4500, 0], total_menge: [1080, 0], grenze: [5, 0], statusBar: ['25 %'] }],
        [{ durchfluss: 162, impulswertigkeit: 10 }, { urteil: ['Knapp'], impulse_sek: [4.5, 0] }], // 4,5 von 5
        [{ durchfluss: 200, impulswertigkeit: 10 }, { urteil: ['Passt nicht'], statusBar: ['Zu viele Impulse'] }],
        [{ durchfluss: 360, impulswertigkeit: 10, sps_min_pb: 0.5 }, { urteil: ['Passt nicht'], grenze: [5, 0], statusBar: ['verkürzen'] }], // schnelle SPS hilft bei 100 ms nicht
        [{ durchfluss: 360, impulswertigkeit: 10, sps_min_pb: 0.5, device_pb: 5 }, { urteil: ['Passt'], impulse_sek: [10, 0], grenze: [100, 0] }],
        [{ device_max_freq: 100, device_pb: 0.5, sps_min_pb: 0.5 }, { grenze: [100, 0] }], // Prowirl, BA01686D: höchstens 100 Impulse/s
        [{ device_pb: 50 }, { urteil: ['Passt nicht'], statusBar: ['zu kurz'] }],
        [{ aufgabe: 'finden', durchfluss: 45 }, { rev_result: [3.125, 0], rev_vorschlag: ['5 l/Imp'], rev_freq: [2.5, 0], statusBar: ['50 %'] }], // 12,5 l/s ÷ 4 Imp/s
        [{ aufgabe: 'finden', durchfluss: 45, rev_impulse: 2 }, { rev_result: [6.25, 0], rev_vorschlag: ['10 l/Imp'], rev_freq: [1.25, 0] }],
        [{ aufgabe: 'finden', device_pb: 50 }, { rev_vorschlag: ['—'], statusBar: ['zu kurz'] }],
        [{ aufgabe: 'maximum', impulswertigkeit: 10 }, { max_durchfluss_result: [180, 0], max_freq_result: [5, 0] }], // 5 · 3600 · 10 l
    ],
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
    PHWert: [
        [{ mv1: 176.89, mv2: 0 }, { urteil: ['In Ordnung'], res_pct: [100, 0.1], idealSlope: [-59.16, 0.01], res_null_ph: ['pH 7,00'] }],
        [{ ph1: 4, mv1: 175, mv2: 10 }, { res_slope: [-55, 0], res_pct: [93, 0.1], res_null_ph: ['pH 7,18'], urteil: ['Bald reinigen'] }], // 165 / 3 = 55; 10 / 55 = 0,18
        [{ ph1: 4, mv1: 180, mv2: 0 }, { urteil: ['In Ordnung'], res_pct: [101.4, 0.1] }],
        [{ ph1: 4, mv1: 215, mv2: 40 }, { urteil: ['Nicht in Ordnung'], statusBar: ['Nullpunkt stark verschoben'] }],
        [{ mv1: 0, mv2: 0 }, { urteil: ['Nicht in Ordnung'], statusBar: ['reagiert kaum'], res_null_ph: ['—'] }],
        [{ mv1: -177, mv2: 0 }, { urteil: ['Eingabe prüfen'], statusBar: ['falsch herum'] }],
        [{ ph1: 40.1, mv1: 177, mv2: 0 }, { statusBar: ['zwischen 0 und 14'] }],
        [{ ph1: 6.87, mv1: 8, mv2: 0 }, { urteil: ['Unsicher'], statusBar: ['13,0 Prozentpunkte'] }], // 1 / (59,16 · 0,13)
        [{ ph1: 4, mv1: 174, mv2: 0, ph3: 10, mv3: -141 }, { res_pct1: [98, 0.1], res_pct2: [79.4, 0.1], res_pct: [79.4, 0.1], statusBar: ['pH 7,00 bis 10,00'] }, "setMode('3p')"], // 58 und 47 mV/pH
        [{ g_steil: 55, g_null: 7.2 }, { res_pct: [93, 0.1], res_nullpunkt: [11, 0], urteil: ['Bald reinigen'] }, "setMode('geraet')"], // 55 · 0,2
        [{ g_steil: -59.16, g_null: 7 }, { urteil: ['In Ordnung'] }, "setMode('geraet')"],
        [{ g_steil: 58, g_null: 6.4 }, { res_nullpunkt: [-34.8, 0], urteil: ['Nicht in Ordnung'] }, "setMode('geraet')"],
    ],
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
        // Levelflex nach Datenblatt, E = Länge − unten, F = E − oben
        [{ device_sel: 'fmp51', probe_length: 4000 }, { e_calib: [4000, 0], f_calib: [3800, 0] }],
        [{ device_sel: 'fmp51', probe_type: 'koax', probe_length: 4000 }, { e_calib: [4000, 0], f_calib: [4000, 0] }],
        [{ device_sel: 'fmp54', probe_type: 'seil', probe_length: 8000 }, { e_calib: [7750, 0], f_calib: [7550, 0] }],
        [{ device_sel: 'fmp54', probe_type: 'seil', probe_length: 20000 }, { e_calib: [19750, 0], f_calib: [19250, 0] }], // oben 0,025 · 20 m = 500 mm
        [{ device_sel: 'fmp56', probe_length: 5000 }, { e_calib: [4750, 0], f_calib: [4550, 0] }], // nur Seil
        // Füllstand in den Böden, geometrisch von Hand
        [{ vCyl_level: 100 }, { res_vol_m3: [pi * 0.01 * (6 - 0.1) / 3, 0.0006] }], // Klöpper: Kugelkappe mit R = Da = 2 m
        [{ vCyl_botHead: 'flat', vCyl_topHead: 'hemisphere', vCyl_h1_top: 0, vCyl_level: 4495 }, { res_vol_m3: [pi * 0.9801 * 4 + pi * (0.9801 * 0.495 - 0.495 ** 3 / 3), 0.002] }],
        [{ vCyl_botHead: 'schraegBoden', vCyl_H_bot: 510, vCyl_level: 250 }, { res_vol_m3: [0.5 * 0.9801 / 3, 0.001] }], // halbe Schräge: H · r² / 3
        [{ rect_botType: 'sloped', rect_Hbot: 505, rect_level: 250 }, { res_vol_m3: [1.99 * 1.49 * 0.5 / 8, 0.001] }, "document.querySelector('[onclick*=rect]').click()"],
    ],
};
