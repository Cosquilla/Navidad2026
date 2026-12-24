// Himmel: Sonne, Mond und Sterne, berechnet statt gemalt.
// Kurzfassungen nach Jean Meeus, "Astronomical Algorithms" (Kap. 12, 13, 14, 25, 47, 48).
// Genauigkeit: Mond etwa 0,05 Grad. Für einen Holzkasten reicht das.

const R = Math.PI / 180;
const sin = (d) => Math.sin(d * R);
const cos = (d) => Math.cos(d * R);
const mod = (a, n) => ((a % n) + n) % n;

const jahrhundert = (ms) => (ms / 86400000 + 2440587.5 - 2451545.0) / 36525;
// Unterschied zwischen Uhrzeit (UT) und gleichmäßiger Himmelszeit (TT), rund 69 Sekunden
const jahrhundertTT = (ms) => jahrhundert(ms + 69200);
const schiefe = (T) => 23.439291 - 0.0130042 * T;

export function sternzeit(ms) {
  const T = jahrhundert(ms);
  return mod(280.46061837 + 360.98564736629 * (T * 36525) + 0.000387933 * T * T, 360);
}

function ekliptikZuAequator(lon, lat, T) {
  const e = schiefe(T);
  const ra = Math.atan2(sin(lon) * cos(e) - Math.tan(lat * R) * sin(e), cos(lon)) / R;
  const dec = Math.asin(sin(lat) * cos(e) + cos(lat) * sin(e) * sin(lon)) / R;
  return { ra: mod(ra, 360), dec };
}

export function sonne(ms) {
  const T = jahrhundertTT(ms);
  const L = 280.46646 + 36000.76983 * T;
  const M = 357.52911 + 35999.05029 * T;
  const C = (1.914602 - 0.004817 * T) * sin(M) + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M);
  const lon = mod(L + C - 0.00569 - 0.00478 * sin(125.04 - 1934.136 * T), 360);
  return { lon, ...ekliptikZuAequator(lon, 0, T) };
}

// [D, M, M', F, Koeffizient Länge (1e-6 Grad), Koeffizient Entfernung (1e-3 km)]
const LR = [
  [0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111], [2, 0, 0, 0, 658314, -2955968],
  [0, 0, 2, 0, 213618, -569925], [0, 1, 0, 0, -185116, 48888], [0, 0, 0, 2, -114332, -3149],
  [2, 0, -2, 0, 58793, 246158], [2, -1, -1, 0, 57066, -152138], [2, 0, 1, 0, 53322, -170733],
  [2, -1, 0, 0, 45758, -204586], [0, 1, -1, 0, -40923, -129620], [1, 0, 0, 0, -34720, 108743],
  [0, 1, 1, 0, -30383, 104755], [2, 0, 0, -2, 15327, 10321], [0, 0, 1, 2, -12528, 0],
  [0, 0, 1, -2, 10980, 79661], [4, 0, -1, 0, 10675, -34782], [0, 0, 3, 0, 10034, -23210],
  [4, 0, -2, 0, 8548, -21636], [2, 1, -1, 0, -7888, 24208], [2, 1, 0, 0, -6766, 30824],
  [1, 0, -1, 0, -5163, -8379], [1, 1, 0, 0, 4987, -16675], [2, -1, 1, 0, 4036, -12831],
  [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650], [2, 0, -3, 0, 3665, 14403],
];
const B = [
  [0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237],
  [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271], [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198],
  [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324],
  [2, 0, 1, 1, 4200], [2, 1, 0, -1, -3359], [2, -1, -1, 1, 2463], [2, -1, 0, 1, 2211],
];

export function mond(ms) {
  const T = jahrhundertTT(ms);
  const L = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const N = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
  const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T * T;
  const E = 1 - 0.002516 * T;
  let l = 0, r = 0, b = 0;
  for (const [d, m, n, f, cl, cr] of LR) {
    const w = d * D + m * M + n * N + f * F;
    const k = m ? E : 1;
    l += cl * k * sin(w);
    r += cr * k * cos(w);
  }
  for (const [d, m, n, f, c] of B) b += c * (m ? E : 1) * sin(d * D + m * M + n * N + f * F);
  l += 3958 * sin(119.75 + 131.849 * T) + 1962 * sin(L - F);
  b += -2235 * sin(L) + 382 * sin(313.45 + 481266.484 * T);
  const nut = -0.00478 * sin(125.04 - 1934.136 * T);
  const lon = mod(L + l / 1e6 + nut, 360);
  const lat = b / 1e6;
  return { lon, lat, km: 385000.56 + r / 1000, ...ekliptikZuAequator(lon, lat, T) };
}

// Höhe und Himmelsrichtung (Azimut ab Norden über Osten) für einen Ort.
// q ist der parallaktische Winkel: um so viel ist ein Gestirn gegen die Senkrechte gekippt.
export function horizont(ra, dec, ms, ort) {
  const H = mod(sternzeit(ms) + ort.lon - ra + 180, 360) - 180;
  const alt = Math.asin(sin(ort.lat) * sin(dec) + cos(ort.lat) * cos(dec) * cos(H)) / R;
  const az = mod(Math.atan2(-cos(dec) * sin(H), sin(dec) * cos(ort.lat) - cos(dec) * cos(H) * sin(ort.lat)) / R, 360);
  const q = Math.atan2(sin(H), Math.tan(ort.lat * R) * cos(dec) - sin(dec) * cos(H)) / R;
  return { alt, az, q };
}

const brechung = (h) => (h > -1.5 ? 1.02 / Math.tan((h + 10.3 / (h + 5.11)) * R) / 60 : 0);

export function sonneAm(ms, ort) {
  const s = sonne(ms);
  const h = horizont(s.ra, s.dec, ms, ort);
  return { ...s, ...h, alt: h.alt + brechung(h.alt) };
}

export function mondAm(ms, ort) {
  const m = mond(ms);
  const s = sonne(ms);
  const h = horizont(m.ra, m.dec, ms, ort);
  const parallaxe = Math.asin(6378.14 / m.km) / R;
  const alt = h.alt - parallaxe * cos(h.alt);
  // Phase: beleuchteter Anteil und Richtung der hellen Kante
  const psi = Math.acos(cos(m.lat) * cos(m.lon - s.lon)) / R;
  const anteil = (1 - cos(psi)) / 2;
  const chi = Math.atan2(cos(s.dec) * sin(s.ra - m.ra), sin(s.dec) * cos(m.dec) - cos(s.dec) * sin(m.dec) * cos(s.ra - m.ra)) / R;
  // Mondachse gegen Himmelsnord (Näherung über den Ekliptikpol)
  const achse = -Math.asin(sin(23.44) * cos(m.lon)) / R;
  return { ...m, az: h.az, q: h.q, alt: alt + brechung(alt), anteil, chi, achse, zunehmend: sin(m.lon - s.lon) > 0 };
}

const HOEHE = {
  mond: (ms, ort) => mondAm(ms, ort).alt + 0.26,
  sonne: (ms, ort) => sonneAm(ms, ort).alt + 0.27,
};

// Alle Abschnitte zwischen von und bis, in denen das Gestirn über dem Horizont steht.
export function sichtbar(was, ort, von, bis) {
  const f = HOEHE[was];
  const schritt = 10 * 60000;
  const wechsel = (a, b) => {
    const oben = f(a, ort) > 0;
    while (b - a > 500) {
      const m = (a + b) / 2;
      if (f(m, ort) > 0 === oben) a = m; else b = m;
    }
    return Math.round((a + b) / 2);
  };
  const teile = [];
  let start = f(von, ort) > 0 ? von : null;
  for (let t = von; t < bis; t += schritt) {
    const n = Math.min(t + schritt, bis);
    const jetzt = f(t, ort) > 0;
    const dann = f(n, ort) > 0;
    if (jetzt === dann) continue;
    const w = wechsel(t, n);
    if (dann) start = w;
    else { teile.push([start, w]); start = null; }
  }
  if (start !== null) teile.push([start, bis]);
  return teile;
}

export function schnitt(a, b) {
  const aus = [];
  for (const [x1, y1] of a) for (const [x2, y2] of b) {
    const x = Math.max(x1, x2), y = Math.min(y1, y2);
    if (y > x) aus.push([x, y]);
  }
  return aus.sort((p, q) => p[0] - q[0]);
}

// Der Himmel als Kuppel im Kasten: x von -1 bis 1 ist der Ost-West-Anteil, vorn > 0 liegt in Blickrichtung.
// blick = 'sued' (Deutschland: Osten liegt links) oder 'nord' (Peru: Osten liegt rechts).
export function kuppel(alt, az, blick) {
  const ost = cos(alt) * sin(az);
  const nord = cos(alt) * cos(az);
  return { x: blick === 'sued' ? -ost : ost, vorn: blick === 'sued' ? -nord : nord };
}
