import test from 'node:test';
import assert from 'node:assert/strict';
import { sonneAm, mondAm, mond, sichtbar, schnitt } from '../js/himmel.js';
import { NOTEN, SCHLAEGE, TEXT } from '../js/musik.js';
import { SZENEN, VON, BIS, MITTERNACHT_PE } from '../js/orte.js';
import { verpacke, entpacke, vereine, neueKerze, HOECHSTENS } from '../js/kerzen.js';

const ORT = { Berlin: { lat: 52.52, lon: 13.41 }, Lima: { lat: -12.05, lon: -77.04 } };

// Vergleichswerte aus der Bibliothek "astronomy-engine": Ort, Zeit, Mond (Höhe, Azimut), Sonne (Höhe, Azimut)
const REFERENZ = [
  ["Berlin","2026-12-24T17:00:00Z",12.78,64.73,-16.97,254.13],
  ["Berlin","2026-12-25T00:00:00Z",62.32,177.11,-58.9,24.6],
  ["Berlin","2026-12-25T05:00:00Z",30.3,270.73,-18.78,103.59],
  ["Berlin","2027-06-10T03:00:00Z",-27.01,341.72,1.38,51.78],
  ["Lima","2026-12-24T17:00:00Z",-71.94,322.24,78.5,170.98],
  ["Lima","2026-12-25T00:00:00Z",-7.24,65.48,-6.24,244.24],
  ["Lima","2026-12-25T05:00:00Z",47.69,28.1,-54.24,183.19],
  ["Lima","2027-06-10T03:00:00Z",13.46,283,-57.55,294.22]
];

const R = Math.PI / 180;
const abstand = (a1, z1, a2, z2) => Math.acos(Math.min(1, Math.sin(a1 * R) * Math.sin(a2 * R) + Math.cos(a1 * R) * Math.cos(a2 * R) * Math.cos((z1 - z2) * R))) / R;

test('Mond und Sonne stehen da, wo sie hingehören', () => {
  for (const [name, zeit, ma, mz, sa, sz] of REFERENZ) {
    const t = Date.parse(zeit), m = mondAm(t, ORT[name]), s = sonneAm(t, ORT[name]);
    // Unter dem Horizont wird die Lichtbrechung verschieden behandelt, dort zählt es nicht
    if (ma > 0) assert.ok(abstand(m.alt, m.az, ma, mz) < 0.06, `Mond ${name} ${zeit}`);
    if (sa > 0) assert.ok(abstand(s.alt, s.az, sa, sz) < 0.04, `Sonne ${name} ${zeit}`);
  }
});

test('Am 24. Dezember 2026 ist der Vollmond ungewöhnlich nah', () => {
  const voll = Date.parse('2026-12-24T01:28:00Z');
  assert.ok(Math.abs(mond(voll).km - 356729) < 60);
  assert.ok(mondAm(voll, ORT.Berlin).anteil > 0.997);
});

test('Um Mitternacht in Peru sehen Berlin und Lima denselben Mond', () => {
  const beide = schnitt(sichtbar('mond', ORT.Berlin, VON, BIS), sichtbar('mond', ORT.Lima, VON, BIS));
  assert.equal(beide.length, 1);
  const [a, b] = beide[0];
  assert.ok(a < MITTERNACHT_PE && b > MITTERNACHT_PE);
  // Aufgang in Lima 00:33 UT, Untergang in Berlin 08:49 UT
  assert.ok(Math.abs(a - Date.parse('2026-12-25T00:33:00Z')) < 2 * 60000);
  assert.ok(Math.abs(b - Date.parse('2026-12-25T08:49:00Z')) < 2 * 60000);
});

test('In Peru hängt der Mond andersherum', () => {
  const d = Math.abs(((mondAm(MITTERNACHT_PE, ORT.Berlin).q - mondAm(MITTERNACHT_PE, ORT.Lima).q + 540) % 360) - 180);
  assert.ok(d > 140, `nur ${d} Grad verdreht`);
});

test('Beide Stimmen haben denselben Rhythmus und passen in die Strophe', () => {
  const zeiten = (n) => n.map((x) => `${x.t}:${x.d}`).join();
  assert.equal(zeiten(NOTEN.melodie), zeiten(NOTEN.zweite));
  const letzte = NOTEN.melodie.at(-1);
  assert.ok(letzte.t + letzte.d <= SCHLAEGE);
  assert.equal(TEXT.de.length, TEXT.es.length);
});

test('Szenen sind sortiert und kurz genug fürs Handy', () => {
  for (const liste of Object.values(SZENEN)) {
    liste.forEach(([h, de, es], i) => {
      if (i) assert.ok(h > liste[i - 1][0]);
      assert.ok(de.length <= 36 && es.length <= 36, `${de} / ${es}`);
    });
  }
});

test('Kerzen überstehen die Reise im Link', () => {
  const k = [neueKerze('Abuelita Ñusta', '¡Un abrazo über den Ozean! 🕯️', 'pe'), neueKerze('Opa', '', 'de')];
  assert.deepEqual(entpacke(verpacke(k)), k);
});

test('Fremde Links können nichts anrichten', () => {
  assert.deepEqual(entpacke('%%%'), []);
  assert.deepEqual(entpacke('AAAA'), []);
  const viele = Array.from({ length: 99 }, (_, i) => ({ id: `k${1000 + i}`, ort: 'quatsch', name: 'x'.repeat(500), gruss: 'a\u0000\u202eb' }));
  const da = entpacke(verpacke(viele));
  assert.equal(da.length, HOECHSTENS);
  assert.equal(da[0].ort, 'xx');
  assert.equal(da[0].name.length, 24);
  assert.equal(da[0].gruss, 'a b');
});

test('Zwei Links vereinen sich ohne doppelte Kerzen', () => {
  const [a, b, c] = ['A', 'B', 'C'].map((n) => neueKerze(n, '', 'de'));
  assert.deepEqual(vereine([a, b], [b, c]).map((k) => k.name), ['A', 'B', 'C']);
});
