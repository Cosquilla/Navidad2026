// Kulissen und Figuren. Alles ist SVG aus Code, ohne Bilddateien.
// Jede Kulisse ist 1400 x 640 groß; sichtbar ist immer mindestens die Mitte.
// Gemalt wird bei Tageslicht. Die Nacht legt später die Bühne darüber.

export const BREITE = 1400;
export const HOEHE = 640;
export const HORIZONT = 462;

export const F = {
  rot: '#c4302b', koschenille: '#a51d35', pink: '#e2477c', gelb: '#f4b32e', orange: '#e8772e',
  blau: '#2456a8', tuerkis: '#23a19a', gruen: '#2f8551', tanne: '#1f5b46', creme: '#fbf0d9',
  holz: '#8a5230', dunkelholz: '#57301f', schnee: '#fdfcf8', schatten: '#cfdcf0', haut1: '#f3c9a3', haut2: '#c98a5c', haut3: '#e0ab7d',
};

function wuerfel(saat) {
  let a = saat >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const n = (v) => Math.round(v * 10) / 10;
const pfad = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const strich = (d, farbe, breite, extra = '') => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${breite}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const kreis = (x, y, r, fill, extra = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
const rechteck = (x, y, w, h, fill, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const viele = (anzahl, fn) => Array.from({ length: anzahl }, (_, i) => fn(i)).join('');
const gruppe = (x, y, s, inhalt, extra = '') => `<g transform="translate(${n(x)} ${n(y)}) scale(${s}) ${extra}">${inhalt}</g>`;
const punkte = (x1, y1, x2, y2, anzahl, r, farbe) => viele(anzahl, (i) => {
  const t = anzahl > 1 ? i / (anzahl - 1) : 0.5;
  return kreis(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, r, farbe);
});

export function blatt(inhalt, w = BREITE, h = HOEHE, vx = 0, vy = 0) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${w} ${h}" width="${w}" height="${h}">${inhalt}</svg>`;
}

/* ---------- Bausteine ---------- */

// Zickzackband, wie es Retablos und Webstoffe säumt
const zacken = (x, y, w, h, anzahl, farbe) => {
  const s = w / anzahl;
  return pfad(`M${n(x)} ${n(y)}${viele(anzahl, (i) => `L${n(x + s * (i + 0.5))} ${n(y - h)}L${n(x + s * (i + 1))} ${n(y)}`)}Z`, farbe);
};

export function blume(x, y, r, aussen, innen, blaetter = 6, drehung = 0) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(drehung)})">${viele(blaetter, (i) =>
    `<ellipse cx="0" cy="${n(-r * 0.62)}" rx="${n(r * 0.36)}" ry="${n(r * 0.46)}" fill="${aussen}" transform="rotate(${n((360 / blaetter) * i)})"/>`)}${viele(blaetter, (i) =>
    `<path d="M0 ${n(-r * 0.34)}V${n(-r * 0.8)}" stroke="#fff" stroke-opacity=".55" stroke-width="${n(r * 0.07)}" stroke-linecap="round" transform="rotate(${n((360 / blaetter) * i)})"/>`)}${kreis(0, 0, r * 0.3, innen)}${viele(6, (i) =>
    kreis(Math.cos(i * 1.047) * r * 0.17, Math.sin(i * 1.047) * r * 0.17, r * 0.05, '#fff'))}</g>`;
}

function tanne(x, y, h, farbe = F.tanne, schnee = true, lagen = 4) {
  let s = rechteck(x - h * 0.035, y - h * 0.08, h * 0.07, h * 0.1, F.dunkelholz);
  for (let i = 0; i < lagen; i++) {
    const t = i / lagen;
    const unten = y - h * 0.07 - t * h * 0.68;
    const oben = i === lagen - 1 ? y - h : unten - h * 0.4;
    const w = h * 0.31 * (1 - t * 0.72);
    s += pfad(`M${n(x)} ${n(oben)}C${n(x + w * 0.25)} ${n(oben + (unten - oben) * 0.55)} ${n(x + w * 0.7)} ${n(unten - h * 0.05)} ${n(x + w)} ${n(unten)}Q${n(x + w * 0.72)} ${n(unten + h * 0.028)} ${n(x + w * 0.5)} ${n(unten)}Q${n(x + w * 0.25)} ${n(unten + h * 0.035)} ${n(x)} ${n(unten)}Q${n(x - w * 0.25)} ${n(unten + h * 0.035)} ${n(x - w * 0.5)} ${n(unten)}Q${n(x - w * 0.72)} ${n(unten + h * 0.028)} ${n(x - w)} ${n(unten)}C${n(x - w * 0.7)} ${n(unten - h * 0.05)} ${n(x - w * 0.25)} ${n(oben + (unten - oben) * 0.55)} ${n(x)} ${n(oben)}Z`, farbe);
    if (schnee) {
      s += pfad(`M${n(x)} ${n(oben)}C${n(x - w * 0.2)} ${n(oben + (unten - oben) * 0.5)} ${n(x - w * 0.6)} ${n(unten - h * 0.06)} ${n(x - w * 0.93)} ${n(unten - h * 0.005)}Q${n(x - w * 0.6)} ${n(unten - h * 0.012)} ${n(x - w * 0.46)} ${n(unten - h * 0.05)}Q${n(x - w * 0.28)} ${n(unten - h * 0.03)} ${n(x - w * 0.18)} ${n(unten - h * 0.09)}Q${n(x)} ${n(unten - h * 0.08)} ${n(x + w * 0.06)} ${n(unten - h * 0.15)}Q${n(x + w * 0.06)} ${n(oben + h * 0.08)} ${n(x)} ${n(oben)}Z`, F.schnee);
    }
  }
  return s;
}

/* ---------- Figuren, gedrechselt wie im Erzgebirge ---------- */

function muster(art, a, b) {
  if (art === 'knoepfe') return punkte(0, -50, 0, -14, 4, 2.2, b) + strich('M-20 -4Q0 1 20 -4', b, 3);
  if (art === 'streifen') return [-12, -24, -36].map((y, i) => strich(`M${-21 + i * 2.6} ${y}Q0 ${y + 5} ${21 - i * 2.6} ${y}`, i % 2 ? a : b, 4)).join('');
  if (art === 'pollera') return strich('M-25 -5Q0 1 25 -5', b, 4.5) + strich('M-23 -13Q0 -7 23 -13', a, 2.5) + punkte(-19, -20, 19, -20, 6, 1.9, b);
  if (art === 'schuerze') return pfad('M-9 -46Q0 -42 9 -46L12 -6Q0 -2 -12 -6Z', a) + punkte(-8, -12, 8, -12, 4, 1.6, b);
  return '';
}

function hut(art, a, b) {
  switch (art) {
    case 'bommel': return pfad('M-15 -76C-15 -96 15 -96 15 -76Z', a) + rechteck(-16.5, -80, 33, 7, b, 'rx="3.5"') + kreis(0, -94, 5, b);
    case 'zipfel': return pfad('M-15 -77C-12 -98 8 -108 24 -92C14 -95 14 -86 15 -77Z', a) + rechteck(-16.5, -81, 33, 7, F.schnee, 'rx="3.5"') + kreis(24, -91, 4.6, F.schnee);
    case 'zylinder': return rechteck(-11, -106, 22, 26, a, 'rx="2"') + rechteck(-18, -83, 36, 5, a, 'rx="2.5"') + rechteck(-11, -89, 22, 4.5, b);
    case 'chullo': return pfad('M-15.5 -70C-18 -92 -5 -99 0 -101C5 -99 18 -92 15.5 -70L11 -62L12 -78Q0 -82 -12 -78L-11 -62Z', a)
      + zacken(-13.5, -80, 27, 5, 5, b) + punkte(-10, -90, 10, -90, 4, 1.8, F.creme) + kreis(0, -102, 4, b)
      + strich('M-13 -64V-52M13 -64V-52', a, 2) + kreis(-13, -50, 3, b) + kreis(13, -50, 3, b);
    case 'montera': return `<ellipse cx="0" cy="-84" rx="25" ry="6.5" fill="${a}"/><ellipse cx="0" cy="-86.5" rx="21" ry="4.5" fill="${b}"/>` + punkte(-23, -80, 23, -80, 9, 1.7, F.gelb) + punkte(-14, -87, 14, -87, 5, 1.6, F.creme);
    case 'sombrero': return `<ellipse cx="0" cy="-80" rx="24" ry="5.5" fill="${a}"/>` + pfad('M-13 -81C-13 -100 -5 -103 0 -98C5 -103 13 -100 13 -81Z', a) + rechteck(-13, -86, 26, 4.5, b);
    case 'schleier': return pfad('M-17 -50C-22 -80 -12 -91 0 -91C12 -91 22 -80 17 -50L11 -56C15 -74 9 -82 0 -82C-9 -82 -15 -74 -11 -56Z', a) + strich('M-11 -57C-15 -74 -9 -82 0 -82C9 -82 15 -74 11 -57', b, 1.8);
    case 'kopftuch': return pfad('M-16 -66C-19 -88 -8 -91 0 -91C8 -91 19 -88 16 -66C10 -80 -10 -80 -16 -66Z', a) + punkte(-9, -84, 9, -84, 4, 1.6, b) + pfad('M-5 -58L0 -54L5 -58L3 -50L0 -53L-3 -50Z', a);
    default: return '';
  }
}

export function figur(o) {
  const { kleid = F.rot, zweit = F.gelb, dritt = F.creme, art = 'knoepfe', haut = F.haut1, haar = '#5b3621', kopf = '', kopfA = F.rot, kopfB = F.creme, haarArt = 'kurz', umhang = '', extra = '', weit = 0 } = o;
  const w = 22 + weit;
  let s = `<ellipse cx="0" cy="0" rx="${w + 3}" ry="4" fill="#000" opacity=".22"/>`;
  if (haarArt === 'lang') s += pfad('M-15 -76C-19 -60 -17 -50 -13 -46H13C17 -50 19 -60 15 -76Z', haar);
  if (haarArt === 'zoepfe') s += strich('M-13 -66C-19 -56 -18 -46 -17 -38M13 -66C19 -56 18 -46 17 -38', haar, 5) + kreis(-17, -36, 3, zweit) + kreis(17, -36, 3, zweit);
  s += pfad(`M${-w} 0C${-w - 2} -26 -17 -50 -9 -61H9C17 -50 ${w + 2} -26 ${w} 0Q0 5 ${-w} 0Z`, kleid);
  s += muster(art, dritt, zweit);
  if (umhang === 'poncho') {
    s += pfad('M-9 -61H9C18 -52 25 -34 26 -19L0 -7L-26 -19C-25 -34 -18 -52 -9 -61Z', zweit)
      + strich('M-22 -26L0 -15L22 -26', dritt, 3.4) + strich('M-19 -36L0 -26L19 -36', kleid, 3.4) + strich('M-25 -19L0 -7.5L25 -19', F.creme, 2);
  } else if (umhang === 'lliclla') {
    s += pfad('M-10 -60C-20 -52 -23 -36 -22 -28L0 -36L22 -28C23 -36 20 -52 10 -60Q0 -52 -10 -60Z', zweit)
      + strich('M-20 -34L0 -42L20 -34', dritt, 2.6) + kreis(0, -47, 3, F.gelb);
  } else if (umhang === 'schal') {
    s += strich('M-11 -57Q0 -51 11 -57', zweit, 7) + strich('M7 -54L11 -36', zweit, 6) + strich('M8.5 -42L12.5 -42.5', dritt, 2);
  }
  s += pfad('M-17 -40Q-26 -28 -13 -26', 'none', `stroke="${umhang === 'poncho' ? zweit : kleid}" stroke-width="7" stroke-linecap="round"`)
    + pfad('M17 -40Q26 -28 13 -26', 'none', `stroke="${umhang === 'poncho' ? zweit : kleid}" stroke-width="7" stroke-linecap="round"`)
    + kreis(-12, -26, 3.6, haut) + kreis(12, -26, 3.6, haut);
  s += kreis(0, -72, 15, haut);
  if (haarArt !== 'keins') s += pfad('M-15.5 -71C-17 -92 17 -92 15.5 -71C12 -79 6 -82 0 -81C-6 -82 -12 -79 -15.5 -71Z', haar);
  s += kreis(-5.4, -71, 1.9, '#2a1a16') + kreis(5.4, -71, 1.9, '#2a1a16') + kreis(-9, -66, 3.1, '#e8574f', 'opacity=".45"') + kreis(9, -66, 3.1, '#e8574f', 'opacity=".45"')
    + strich('M-3.4 -65Q0 -62 3.4 -65', '#8e3b2f', 1.6);
  s += hut(kopf, kopfA, kopfB) + extra;
  // Lichtkante links, Schattenkante rechts: so sieht gedrechseltes Holz aus
  s += strich(`M${-w + 5} -8C${-w + 4} -24 -14 -42 -9 -53`, '#fff', 2.6, 'opacity=".33"') + strich(`M${w - 2} -5C${w - 2} -24 15 -44 10 -56`, '#1a0a20', 3.4, 'opacity=".16"');
  return s;
}

function lama(o = {}) {
  const { fell = '#f6e9d2', dunkel = '#dcc7a2', decke = F.pink, zweit = F.gelb, dritt = F.tuerkis } = o;
  const wolle = (x, y, r) => kreis(x, y, r, fell);
  return `<ellipse cx="2" cy="0" rx="42" ry="5" fill="#000" opacity=".2"/>`
    + [-24, -14, 16, 26].map((x, i) => rechteck(x - 3.6, -30, 7.2, 30, i % 2 ? fell : dunkel, 'rx="3"') + rechteck(x - 3.8, -4, 7.6, 4, '#4a3325', 'rx="1.5"')).join('')
    + pfad('M-34 -44C-36 -62 -20 -66 0 -65C18 -66 32 -64 34 -48C36 -32 26 -24 0 -24C-26 -24 -33 -30 -34 -44Z', fell)
    + [[-32, -46, 7], [-28, -34, 7], [-16, -27, 7], [-2, -25, 7], [12, -26, 7], [25, -31, 7], [32, -42, 6]].map((p) => wolle(...p)).join('')
    + pfad('M-36 -56Q-46 -52 -42 -42Q-36 -44 -33 -50Z', dunkel)
    + pfad('M22 -56C24 -78 24 -92 27 -104L41 -104C42 -88 42 -64 36 -44Z', fell)
    + [[24, -66, 5], [25, -78, 5], [26, -90, 5], [39, -60, 5], [40, -74, 5]].map((p) => wolle(...p)).join('')
    + pfad('M25 -104C24 -118 40 -120 44 -112L55 -107C59 -104 57 -97 51 -97L40 -96C30 -95 25 -97 25 -104Z', fell)
    + pfad('M28 -113C25 -124 26 -130 29 -133C33 -128 34 -120 33 -113ZM37 -115C36 -125 38 -131 41 -133C44 -128 43 -120 41 -114Z', dunkel)
    + strich('M28 -130L23 -126M41 -131L46 -127', decke, 2.4) + kreis(22, -124, 3, decke) + kreis(47, -125, 3, zweit)
    + kreis(42, -108, 2, '#2a1a16') + kreis(54.5, -103, 1.2, '#2a1a16') + strich('M48 -99.5Q52 -99 54 -100.5', '#7a5a44', 1.2)
    + pfad('M-20 -66Q0 -69 16 -66L19 -38Q-2 -34 -23 -38Z', decke) + strich('M-21.5 -56Q-2 -59 17 -56', zweit, 4) + strich('M-22.3 -47Q-2 -50 18 -47', dritt, 4)
    + punkte(-23, -36, 19, -36, 8, 2, F.creme) + strich('M25 -86Q33 -82 41 -86', decke, 4) + punkte(27, -81, 39, -81, 3, 1.8, zweit);
}

const kerze = (x, y, h = 12) => rechteck(x - 2, y - h, 4, h, F.creme, 'rx="1"');

/* ---------- Deutschland, Blick nach Süden ---------- */

function alpen() {
  const w = wuerfel(12);
  let s = '';
  const gipfel = [[-40, 372, 200], [140, 334, 220], [322, 366, 180], [500, 318, 230], [690, 356, 190], [858, 312, 240], [1046, 350, 200], [1230, 322, 220], [1400, 362, 190]];
  for (const [x, y, b] of gipfel) {
    s += pfad(`M${x - b} 520L${x - b * 0.42} ${y + 88}L${x - b * 0.3} ${y + 72}L${x} ${y}L${x + b * 0.2} ${y + 58}L${x + b * 0.36} ${y + 64}L${x + b} 520Z`, '#8fa9cf');
    s += pfad(`M${x} ${y}L${x + b * 0.2} ${y + 58}L${x + b * 0.36} ${y + 64}L${x + b} 520H${x - 10}L${x + 16} ${y + 130}L${x - 8} ${y + 78}Z`, '#6d89b8');
    s += pfad(`M${x} ${y}L${x - b * 0.3} ${y + 72}L${x - b * 0.2} ${y + 86}L${x - b * 0.13} ${y + 70}L${x - b * 0.05} ${y + 104}L${x + 6} ${y + 66}L${x + b * 0.1} ${y + 92}L${x + b * 0.17} ${y + 62}L${x + b * 0.2} ${y + 58}Z`, F.schnee);
    s += pfad(`M${x} ${y}L${x + 6} ${y + 66}L${x + b * 0.1} ${y + 92}L${x + b * 0.17} ${y + 62}L${x + b * 0.2} ${y + 58}Z`, '#d5e1f3');
    s += viele(3, () => { const px = x - b * 0.5 + w() * b * 0.5, py = y + 150 + w() * 60; return strich(`M${n(px)} ${n(py)}l${n(9 + w() * 8)} ${n(-20 - w() * 10)}`, '#a9bfe0', 3); });
  }
  return s;
}

function huegel() {
  const w = wuerfel(5);
  let s = pfad('M0 440C120 396 260 410 380 436C520 466 640 420 780 418C930 416 1010 452 1140 432C1250 414 1330 408 1400 420V640H0Z', '#dfe8f6');
  for (let i = 0; i < 46; i++) {
    const x = i * 31 + w() * 16 - 10;
    const y = 446 + Math.sin(i * 0.7) * 10 + w() * 14;
    s += tanne(x, y, 58 + w() * 40, i % 3 ? '#2d6a5a' : '#3c7a66', true, 3);
  }
  return s + pfad('M0 470C200 446 330 474 520 468C760 460 900 478 1100 462C1230 452 1340 466 1400 460V640H0Z', '#eef3fb');
}

function fenster(x, y, w, h, B, spaet = false, farbe = F.creme) {
  B.basis += rechteck(x - 2.5, y - 2.5, w + 5, h + 5, farbe, 'rx="1.5"') + rechteck(x, y, w, h, '#2d3f66') + strich(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h * 0.45}H${x + w}`, farbe, 2);
  const licht = rechteck(x, y, w, h, spaet ? '#ffc65c' : '#ffd878') + strich(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h * 0.45}H${x + w}`, '#a8672c', 1.8);
  if (spaet) {
    // Schwibbogen im Fenster: der bleibt die ganze Nacht an
    const bogen = pfad(`M${x + 2} ${y + h}A${w / 2 - 2} ${h * 0.5} 0 0 1 ${x + w - 2} ${y + h}`, 'none', 'stroke="#7a3b17" stroke-width="2"') + viele(5, (i) => {
      const a = Math.PI * (0.12 + 0.19 * i);
      return kreis(x + w / 2 - Math.cos(a) * (w / 2 - 2), y + h - Math.sin(a) * h * 0.5 - 2, 1.5, '#fff6d8');
    });
    B.spaet += licht + bogen;
  } else B.licht += licht;
}

function schneedach(d, breite = 13) {
  return strich(d, F.dunkelholz, breite) + `<g transform="translate(0 ${-breite * 0.62})">${strich(d, F.schnee, breite * 1.05)}</g>`;
}

function giebelhaus(B, x, y, w, h, rh, wand, balken = F.dunkelholz, spaet = -1) {
  const m = x + w / 2;
  B.basis += pfad(`M${x} ${y}V${y - h}L${m} ${y - h - rh}L${x + w} ${y - h}V${y}Z`, wand);
  B.basis += pfad(`M${m + w * 0.12} ${y}V${y - h - rh * 0.76}L${x + w} ${y - h}V${y}Z`, '#3a1f3a', 'opacity=".09"');
  const e = h / 2;
  let g = `M${x + 3} ${y}V${y - h}M${x + w - 3} ${y}V${y - h}M${x} ${y - e}H${x + w}M${x} ${y - h}H${x + w}M${m} ${y - h}V${y - h - rh}M${x + w * 0.22} ${y - h - rh * 0.42}H${x + w * 0.78}`;
  g += `M${x + w / 3} ${y}V${y - h}M${x + (w * 2) / 3} ${y}V${y - h}`;
  g += `M${x + 4} ${y - e}L${x + w / 3} ${y - h}M${x + w - 4} ${y - e}L${x + (w * 2) / 3} ${y - h}`;
  g += `M${x + w * 0.27} ${y - h - rh * 0.42}L${x + w * 0.4} ${y - h}M${x + w * 0.73} ${y - h - rh * 0.42}L${x + w * 0.6} ${y - h}`;
  B.basis += strich(g, balken, 4.6);
  const fw = w * 0.17, fh = e * 0.5;
  fenster(m - fw / 2, y - h + e * 0.2, fw, fh, B, spaet === 0);
  fenster(x + w * 0.1, y - e + e * 0.24, fw, fh, B, spaet === 1);
  fenster(x + w * 0.9 - fw, y - e + e * 0.24, fw, fh, B);
  fenster(m - fw * 0.42, y - h - rh * 0.36, fw * 0.84, fh * 0.75, B, spaet === 2);
  B.basis += pfad(`M${m - w * 0.095} ${y}V${y - e * 0.66}Q${m} ${y - e * 0.92} ${m + w * 0.095} ${y - e * 0.66}V${y}Z`, F.rot) + kreis(m, y - e * 0.52, w * 0.05, F.gruen) + kreis(m, y - e * 0.52, w * 0.024, F.rot);
  B.basis += schneedach(`M${x - 10} ${y - h + 8}L${m} ${y - h - rh}L${x + w + 10} ${y - h + 8}`);
}

function traufhaus(B, x, y, w, h, rh, wand, dach = '#a8452f', fensterzahl = 3, spaet = -1) {
  B.basis += rechteck(x + w * 0.7, y - h - rh - 24, 15, 34, '#8b4a38') + rechteck(x + w * 0.7 - 3, y - h - rh - 30, 21, 9, F.schnee, 'rx="4"');
  B.basis += rechteck(x, y - h, w, h, wand) + rechteck(x + w * 0.72, y - h, w * 0.28, h, '#3a1f3a', 'opacity=".08"');
  B.basis += strich(`M${x + 2} ${y - h}V${y}M${x + w - 2} ${y - h}V${y}M${x} ${y - h * 0.52}H${x + w}`, F.dunkelholz, 4);
  B.basis += viele(fensterzahl, (i) => { const a = x + (w / fensterzahl) * i, b = a + w / fensterzahl; return strich(`M${n(b)} ${y - h}V${y - h * 0.52}`, F.dunkelholz, 3.6); });
  B.basis += pfad(`M${x - 10} ${y - h + 4}L${x + 16} ${y - h - rh}H${x + w - 16}L${x + w + 10} ${y - h + 4}Z`, dach);
  B.basis += pfad(`M${x + 16} ${y - h - rh - 7}H${x + w - 16}Q${x + w - 8} ${y - h - rh - 4} ${x + w - 2} ${y - h - rh * 0.4}Q${x + w * 0.88} ${y - h - rh * 0.2} ${x + w * 0.76} ${y - h - rh * 0.42}Q${x + w * 0.62} ${y - h - rh * 0.05} ${x + w * 0.48} ${y - h - rh * 0.36}Q${x + w * 0.34} ${y - h - rh * 0.1} ${x + w * 0.2} ${y - h - rh * 0.4}Q${x + 8} ${y - h - rh * 0.15} ${x + 1} ${y - h - rh * 0.38}Q${x + 8} ${y - h - rh - 4} ${x + 16} ${y - h - rh - 7}Z`, F.schnee);
  const fw = Math.min(20, (w / fensterzahl) * 0.45), fh = h * 0.27;
  for (let i = 0; i < fensterzahl; i++) {
    const fx = x + (w / fensterzahl) * (i + 0.5) - fw / 2;
    fenster(fx, y - h * 0.88, fw, fh, B, spaet === i);
    if (i !== 1) fenster(fx, y - h * 0.41, fw, fh, B);
    else B.basis += pfad(`M${n(fx - 2)} ${y}V${n(y - h * 0.38)}H${n(fx + fw + 2)}V${y}Z`, F.gruen) + kreis(fx + fw - 2, y - h * 0.18, 1.8, F.gelb);
  }
}

function kirche(B, x, y) {
  // Langhaus
  B.basis += rechteck(x + 34, y - 78, 128, 78, '#f2e2c4') + rechteck(x + 116, y - 78, 46, 78, '#3a1f3a', 'opacity=".08"');
  B.basis += pfad(`M${x + 24} ${y - 74}L${x + 44} ${y - 128}H${x + 152}L${x + 172} ${y - 74}Z`, '#8c4a3c');
  B.basis += pfad(`M${x + 40} ${y - 134}H${x + 156}L${x + 168} ${y - 100}Q${x + 146} ${y - 88} ${x + 128} ${y - 104}Q${x + 110} ${y - 86} ${x + 92} ${y - 102}Q${x + 72} ${y - 88} ${x + 40} ${y - 100}Z`, F.schnee);
  for (let i = 0; i < 3; i++) {
    const fx = x + 60 + i * 34;
    const d = `M${fx} ${y - 18}V${y - 48}Q${fx + 8} ${y - 64} ${fx + 16} ${y - 48}V${y - 18}Z`;
    B.basis += pfad(d, '#2d3f66', `stroke="${F.creme}" stroke-width="3"`);
    B.licht += pfad(d, ['#ff9b57', '#ffd878', '#f2788d'][i]) + strich(`M${fx + 8} ${y - 57}V${y - 18}M${fx} ${y - 38}H${fx + 16}`, '#a8672c', 1.6);
  }
  // Turm
  B.basis += rechteck(x - 26, y - 176, 60, 176, '#fbeed3') + rechteck(x + 12, y - 176, 22, 176, '#3a1f3a', 'opacity=".09"');
  B.basis += strich(`M${x - 28} ${y - 176}H${x + 36}M${x - 26} ${y - 112}H${x + 34}`, '#c98f52', 6);
  B.basis += pfad(`M${x - 34} ${y - 178}L${x - 14} ${y - 216}L${x + 4} ${y - 322}L${x + 22} ${y - 216}L${x + 42} ${y - 178}Z`, '#3f8f7c') + pfad(`M${x + 4} ${y - 322}L${x + 22} ${y - 216}L${x + 42} ${y - 178}H${x + 10}Z`, '#2f7668');
  B.basis += pfad(`M${x + 4} ${y - 322}L${x - 14} ${y - 216}L${x - 34} ${y - 178}L${x - 14} ${y - 186}Q${x - 6} ${y - 200} ${x - 5} ${y - 222}Q${x + 2} ${y - 260} ${x + 4} ${y - 322}Z`, F.schnee);
  B.basis += strich(`M${x + 4} ${y - 322}V${y - 350}M${x - 5} ${y - 341}H${x + 13}`, F.gelb, 3.6);
  const glocke = `M${x - 6} ${y - 122}V${y - 150}Q${x + 4} ${y - 166} ${x + 14} ${y - 150}V${y - 122}Z`;
  B.basis += pfad(glocke, '#2d3f66');
  B.licht += pfad(glocke, '#ffcf6d') + pfad(`M${x - 2} ${y - 128}Q${x + 4} ${y - 158} ${x + 10} ${y - 128}Z`, '#8a5230');
  B.basis += kreis(x + 4, y - 88, 15, F.creme, `stroke="${F.blau}" stroke-width="3.4"`) + viele(12, (i) => kreis(x + 4 + Math.sin(i * 0.5236) * 10.5, y - 88 - Math.cos(i * 0.5236) * 10.5, 1.1, F.blau));
  const tuer = `M${x - 8} ${y}V${y - 32}Q${x + 4} ${y - 50} ${x + 16} ${y - 32}V${y}Z`;
  B.basis += pfad(tuer, F.holz, `stroke="${F.dunkelholz}" stroke-width="3"`);
  B.licht += pfad(tuer, '#ffbe5a', 'opacity=".9"');
}

function dorf() {
  const B = { basis: '', licht: '', spaet: '' };
  B.basis += pfad('M0 500C180 484 420 506 700 496C980 486 1220 506 1400 492V640H0Z', '#f4f7fd');
  traufhaus(B, 20, 520, 118, 82, 46, '#e7b75a', '#94402e', 3, 2);
  giebelhaus(B, 158, 516, 96, 104, 66, '#dcebd6', F.dunkelholz, 1);
  kirche(B, 366, 512);
  giebelhaus(B, 548, 514, 100, 112, 72, '#fbe9c6', '#6b3a24', 2);
  traufhaus(B, 662, 516, 122, 88, 50, '#d9735a', '#7e3a2c', 3, 0);
  giebelhaus(B, 800, 514, 92, 104, 66, '#a9c7dd', '#4b2a1c', 0);
  traufhaus(B, 1010, 516, 112, 84, 48, '#f3dfae', '#94402e', 3, 2);
  giebelhaus(B, 1140, 518, 100, 110, 70, '#e9a08a', F.dunkelholz, 1);
  traufhaus(B, 1262, 520, 124, 82, 46, '#cfdcb8', '#7e3a2c', 3, 0);
  return B;
}

function platz() {
  const B = { basis: '', licht: '', spaet: '' };
  const w = wuerfel(77);
  B.basis += pfad('M0 536C160 516 330 540 560 528C800 516 1040 540 1400 520V640H0Z', F.schnee) + pfad('M0 566C260 548 520 576 760 560C1010 544 1200 572 1400 556V640H0Z', '#e9f0fb');
  B.basis += tanne(74, 566, 176) + tanne(286, 556, 138, '#266850') + tanne(1268, 560, 170) + tanne(1358, 574, 208, '#266850') + tanne(1180, 552, 110);
  // Der große Baum
  const bx = 948, by = 566, bh = 306;
  B.basis += tanne(bx, by, bh, '#1f6a4d', false, 5);
  // Lichtkante links, dann Girlanden
  B.basis += viele(5, (i) => { const t = i / 5, u = by - bh * 0.075 - t * bh * 0.68, w = bh * 0.3 * (1 - t * 0.72); return pfad(`M${n(bx)} ${n(u - bh * 0.3)}Q${n(bx - w * 0.3)} ${n(u - bh * 0.1)} ${n(bx - w * 0.92)} ${n(u)}Q${n(bx - w * 0.4)} ${n(u - bh * 0.02)} ${n(bx - w * 0.1)} ${n(u - bh * 0.06)}Z`, '#3a9168', 'opacity=".55"'); });
  B.basis += viele(4, (i) => { const t = i / 5, y = by - bh * 0.17 - t * bh * 0.67, b = bh * 0.2 * (1 - t * 0.8); return strich(`M${n(bx - b)} ${n(y)}Q${n(bx)} ${n(y + 24 - i * 3)} ${n(bx + b)} ${n(y - 8)}`, '#f4c752', 3, 'stroke-dasharray="1 6"'); });
  const farben = [F.rot, F.gelb, F.pink, F.blau, '#fff'];
  for (let i = 0; i < 5; i++) {
    const t = i / 5, y = by - bh * 0.105 - t * bh * 0.67, b = bh * 0.235 * (1 - t * 0.76);
    const zahl = 6 - i;
    for (let k = 0; k < zahl; k++) {
      const u = zahl > 1 ? k / (zahl - 1) : 0.5, px = bx - b + 2 * b * u, py = y - Math.sin(u * Math.PI) * -5 - (k % 2) * 13;
      if ((k + i) % 2) B.basis += kreis(px, py, 6.4, farben[(k + i * 2) % 5]) + kreis(px - 2, py - 2, 1.7, '#fff', 'opacity=".8"');
      else {
        B.basis += kerze(px, py, 11);
        const f = `<ellipse cx="${n(px)}" cy="${n(py - 15)}" rx="3.2" ry="5.4" fill="#ffe08a"/>` + kreis(px, py - 14, 1.7, '#fff');
        B.spaet += f;
      }
    }
  }
  const stern = viele(8, (i) => `<path d="M0 -21L4.6 -5L0 0L-4.6 -5Z" transform="rotate(${i * 45})" fill="${i % 2 ? '#f0a52b' : '#ffd35c'}"/>`);
  B.basis += gruppe(bx, by - bh - 4, 1, stern);
  B.spaet += gruppe(bx, by - bh - 4, 1.12, viele(8, (i) => `<path d="M0 -21L4.6 -5L0 0L-4.6 -5Z" transform="rotate(${i * 45})" fill="${i % 2 ? '#ffd35c' : '#fff3b8'}"/>`));
  // Geschenke
  const paket = (x, y, b, h, a, c) => rechteck(x, y - h, b, h, a, 'rx="2"') + rechteck(x + b / 2 - 3, y - h, 6, h, c) + rechteck(x, y - h * 0.62, b, 5, c) + pfad(`M${x + b / 2} ${y - h}q-14 -15 -15 -3q4 6 15 3q14 -15 15 -3q-4 6 -15 3Z`, c);
  B.basis += paket(878, 584, 38, 30, F.blau, F.gelb) + paket(976, 586, 44, 34, F.rot, F.creme) + paket(920, 590, 32, 22, F.gelb, F.koschenille);
  // Laterne
  const laterne = (x, y) => {
    B.basis += rechteck(x - 3, y - 92, 6, 92, '#33424f') + pfad(`M${x - 11} ${y - 92}H${x + 11}L${x + 14} ${y - 116}H${x - 14}Z`, '#5a6f7d') + pfad(`M${x - 17} ${y - 115}L${x} ${y - 130}L${x + 17} ${y - 115}Z`, F.schnee);
    B.spaet += pfad(`M${x - 9} ${y - 94}H${x + 9}L${x + 11} ${y - 114}H${x - 11}Z`, '#ffd878');
  };
  laterne(330, 574);
  laterne(1108, 578);
  B.basis += viele(26, () => { const x = w() * 1400, y = 580 + w() * 50; return strich(`M${n(x)} ${n(y)}q8 -3 16 0`, '#d3dff2', 2); });
  return B;
}

function schneerand() {
  const w = wuerfel(3);
  const zweig = (x, y, d, s) => gruppe(x, y, s, strich('M0 0Q50 -22 110 -18', F.dunkelholz, 5) + viele(15, (i) => strich(`M${8 + i * 7} ${n(-4 - i * 1.2)}l${10 + (i % 3) * 3} ${-20 + (i % 2) * 3}M${8 + i * 7} ${n(-4 - i * 1.2)}l${13} ${13}`, i % 2 ? '#1f5b46' : '#2f7a5c', 4)) + kreis(40, -8, 7, F.rot) + kreis(54, -13, 7, '#d9443c') + kreis(47, -2, 6, F.koschenille), `rotate(${d})`);
  return pfad('M0 612C120 588 250 622 420 612C600 600 690 628 860 616C1040 604 1230 626 1400 602V640H0Z', F.schnee)
    + pfad('M0 628C200 612 420 636 700 626C980 616 1200 636 1400 622V640H0Z', '#d9e4f5')
    + zweig(170, 640, -14, 1) + `<g transform="translate(1230 640) scale(-1 1)">${zweig(0, 0, -14, 1)}</g>` + viele(18, () => kreis(w() * 1400, 618 + w() * 14, 2.4, '#c3d3ec'));
}

/* ---------- Peru, Blick nach Norden: links der Pazifik, rechts der Urwald ---------- */

function anden() {
  // Pazifik
  let s = rechteck(0, HORIZONT - 2, 620, 180, '#1f8fa6') + pfad(`M0 ${HORIZONT + 26}H620V640H0Z`, '#1a7d97') + pfad(`M0 ${HORIZONT + 58}H620V640H0Z`, '#166b88');
  s += viele(22, (i) => strich(`M${(i * 71) % 560} ${HORIZONT + 9 + (i * 13) % 66}q9 -4 18 0q9 4 18 0`, '#8fdbdc', 2, 'opacity=".75"'));
  const berg = (x, y, b, hell, dunkel) => pfad(`M${x - b} 540L${x - b * 0.5} ${y + (540 - y) * 0.42}L${x - b * 0.33} ${y + (540 - y) * 0.36}L${x} ${y}L${x + b * 0.26} ${y + (540 - y) * 0.3}L${x + b * 0.42} ${y + (540 - y) * 0.34}L${x + b} 540Z`, hell)
    + pfad(`M${x} ${y}L${x + b * 0.26} ${y + (540 - y) * 0.3}L${x + b * 0.42} ${y + (540 - y) * 0.34}L${x + b} 540H${x + b * 0.1}L${x + b * 0.16} ${y + (540 - y) * 0.55}L${x - b * 0.04} ${y + (540 - y) * 0.34}Z`, dunkel)
    + pfad(`M${x} ${y}L${x - b * 0.33} ${y + (540 - y) * 0.36}L${x - b * 0.24} ${y + (540 - y) * 0.33}L${x - b * 0.17} ${y + (540 - y) * 0.45}L${x - b * 0.08} ${y + (540 - y) * 0.31}L${x} ${y + (540 - y) * 0.46}L${x + b * 0.07} ${y + (540 - y) * 0.29}L${x + b * 0.16} ${y + (540 - y) * 0.38}L${x + b * 0.21} ${y + (540 - y) * 0.24}Z`, F.schnee)
    + pfad(`M${x} ${y}L${x + 2} ${y + (540 - y) * 0.36}L${x + b * 0.07} ${y + (540 - y) * 0.29}L${x + b * 0.16} ${y + (540 - y) * 0.38}L${x + b * 0.21} ${y + (540 - y) * 0.24}Z`, '#cfdaf0');
  s += berg(520, 388, 120, '#a07fae', '#83639a') + berg(1340, 346, 190, '#9a7bb4', '#7b5d9b') + berg(660, 336, 170, '#9476ae', '#765896') + berg(1130, 316, 200, '#9a7bb4', '#7b5d9b') + berg(800, 306, 200, '#8a6caa', '#6b4e90') + berg(1010, 322, 190, '#9476ae', '#765896');
  return s;
}

function terrassen() {
  const farben = ['#b9b04a', '#8fa844', '#6f9a45', '#588d47', '#41804a', '#357548'];
  const hang = (cx, cy, rx, ry, stufen) => viele(stufen, (i) => {
    const t = i / stufen, a = rx * (1 - t * 0.86), b = ry * (1 - t), y = cy - 0;
    return `<path d="M${n(cx - a)} ${cy}C${n(cx - a * 0.8)} ${n(y - b * 1.25)} ${n(cx + a * 0.72)} ${n(y - b * 1.35)} ${n(cx + a)} ${cy}Z" fill="${farben[(stufen - 1 - i) % 6]}" stroke="#e9d9a4" stroke-width="2.6" stroke-dasharray="7 3"/>`;
  }).replace(/(<path[^>]*>)/g, '$1');
  let s = hang(720, 540, 230, 150, 6) + hang(1030, 540, 260, 140, 6) + hang(1310, 540, 230, 158, 6);
  // Strand
  s += pfad('M0 536C80 520 170 524 250 530C330 536 380 546 420 560L450 640H0Z', '#e8c98a') + pfad('M0 536C80 520 170 524 250 530C330 536 380 546 420 560L414 566C370 552 320 543 246 537C170 531 80 528 0 544Z', '#fdf6e2');
  // Dunst des Urwalds im Osten
  const w = wuerfel(9);
  s += viele(24, () => { const x = 1180 + w() * 240, y = 486 + w() * 40; return kreis(x, y, 22 + w() * 20, ['#2f7d4f', '#3c8f58', '#256b46'][Math.floor(w() * 3)]); });
  return s;
}

function ziegeldach(x, y, w, h, B) {
  // Ziegel in Reihen, darauf die Toritos de Pucará
  B.basis += pfad(`M${x - 9} ${y}L${x + 12} ${y - h}H${x + w - 12}L${x + w + 9} ${y}Z`, '#b9502f');
  const reihen = 3;
  for (let r = 0; r < reihen; r++) {
    const t = (r + 1) / reihen, yy = y - h + h * t, xl = x + 12 - 21 * t, xr = x + w - 12 + 21 * t, z = Math.round((xr - xl) / 11);
    B.basis += viele(z, (i) => { const s = (xr - xl) / z; return pfad(`M${n(xl + s * i)} ${n(yy - h / reihen)}V${n(yy - 3)}a${n(s / 2)} 5 0 0 0 ${n(s)} 0V${n(yy - h / reihen)}Z`, i % 2 ? '#cf6a3d' : '#c25a35'); });
  }
  B.basis += strich(`M${x + 12} ${y - h}H${x + w - 12}`, '#8f3a24', 6);
}

function toritos(x, y) {
  const stier = (s) => gruppe(x + s * 11, y, `${s * 0.62} 0.62`, pfad('M-12 0V-9C-14 -20 6 -22 10 -16L16 -21L18 -13C19 -8 14 -6 11 -8V0H7V-6H-7V0Z', '#f0e2c4') + strich('M14 -20q0 -6 4 -7M18 -17q5 -3 5 -7', '#f0e2c4', 2) + kreis(-2, -13, 2.4, F.rot) + kreis(13.5, -14, 1.2, '#222'));
  return stier(1) + stier(-1) + strich(`M${x} ${y}V${y - 24}M${x - 6} ${y - 17}H${x + 6}`, F.gelb, 2.6);
}

function casa(B, x, y, w, h, wand, holz, spaet = false) {
  B.basis += rechteck(x, y - h, w, h, wand) + rechteck(x, y - 16, w, 16, '#9c6b4a') + rechteck(x + w * 0.72, y - h, w * 0.28, h, '#3a1f3a', 'opacity=".08"');
  const licht = spaet ? 'spaet' : 'licht';
  // Balkon
  const bx = x + w * 0.12, bw = w * 0.76, by = y - h * 0.5;
  for (let i = 0; i < 3; i++) {
    const fx = bx + 6 + ((bw - 12) / 3) * i + 3, fw = (bw - 12) / 3 - 6, d = `M${n(fx)} ${n(by)}V${n(y - h * 0.82)}Q${n(fx + fw / 2)} ${n(y - h * 0.95)} ${n(fx + fw)} ${n(y - h * 0.82)}V${n(by)}Z`;
    B.basis += pfad(d, '#33304f', `stroke="${holz}" stroke-width="3"`);
    B[licht] += pfad(d, '#ffce6e');
  }
  const gelaender = rechteck(bx, by - 13, bw, 4, holz) + rechteck(bx - 3, by, bw + 6, 5, holz) + viele(9, (i) => strich(`M${n(bx + 3 + ((bw - 6) / 8) * i)} ${n(by - 11)}V${n(by)}`, holz, 3));
  B.basis += gelaender + viele(5, (i) => kreis(bx + 7 + ((bw - 14) / 4) * i, by - 13, 4, i % 2 ? F.pink : F.rot));
  B[licht] += gelaender;
  const tx = x + w * 0.5 - 9, tuer = `M${n(tx)} ${y}V${n(y - h * 0.27)}Q${n(tx + 9)} ${n(y - h * 0.38)} ${n(tx + 18)} ${n(y - h * 0.27)}V${y}Z`;
  B.basis += pfad(tuer, holz, `stroke="${F.creme}" stroke-width="2.4"`);
  B.basis += rechteck(x + w * 0.12, y - h * 0.31, 13, 16, '#33304f', `stroke="${holz}" stroke-width="2.6"`) + rechteck(x + w * 0.88 - 13, y - h * 0.31, 13, 16, '#33304f', `stroke="${holz}" stroke-width="2.6"`);
  B.licht += rechteck(x + w * 0.12, y - h * 0.31, 13, 16, '#ffce6e') + rechteck(x + w * 0.88 - 13, y - h * 0.31, 13, 16, '#ffce6e');
  ziegeldach(x, y - h + 4, w, 36, B);
  B.basis += toritos(x + w / 2, y - h - 33);
}

function iglesia(B, x, y) {
  const stein = '#c98d5b', weiss = '#fdf1da';
  B.basis += rechteck(x - 46, y - 118, 92, 118, weiss) + pfad(`M${x - 46} ${y - 118}Q${x - 24} ${y - 122} ${x - 22} ${y - 140}Q${x} ${y - 164} ${x + 22} ${y - 140}Q${x + 24} ${y - 122} ${x + 46} ${y - 118}Z`, weiss, `stroke="${stein}" stroke-width="4"`);
  B.basis += strich(`M${x} ${y - 154}V${y - 178}M${x - 7} ${y - 170}H${x + 7}`, F.gelb, 3.6);
  for (const s of [-1, 1]) {
    const tx = x + s * 64;
    B.basis += rechteck(tx - 23, y - 158, 46, 158, weiss) + rechteck(tx + 5, y - 158, 18, 158, '#3a1f3a', 'opacity=".09"') + strich(`M${tx - 25} ${y - 158}H${tx + 25}M${tx - 23} ${y - 104}H${tx + 23}`, stein, 6);
    B.basis += rechteck(tx - 18, y - 200, 36, 42, weiss) + strich(`M${tx - 20} ${y - 200}H${tx + 20}`, stein, 5) + pfad(`M${tx - 18} ${y - 202}C${tx - 18} ${y - 232} ${tx + 18} ${y - 232} ${tx + 18} ${y - 202}Z`, F.koschenille) + pfad(`M${tx + 4} ${y - 202}C${tx + 6} ${y - 216} ${tx + 4} ${y - 224} ${tx} ${y - 225}C${tx + 16} ${y - 226} ${tx + 18} ${y - 212} ${tx + 18} ${y - 202}Z`, '#7f1429');
    B.basis += strich(`M${tx} ${y - 225}V${y - 241}M${tx - 5} ${y - 235}H${tx + 5}`, F.gelb, 3);
    const g = `M${tx - 9} ${y - 164}V${y - 184}Q${tx} ${y - 198} ${tx + 9} ${y - 184}V${y - 164}Z`;
    B.basis += pfad(g, '#33304f');
    B.licht += pfad(g, '#ffce6e') + pfad(`M${tx - 5} ${y - 169}Q${tx} ${y - 193} ${tx + 5} ${y - 169}Z`, '#8a5230');
    const f = `M${tx - 7} ${y - 118}V${y - 134}Q${tx} ${y - 144} ${tx + 7} ${y - 134}V${y - 118}Z`;
    B.basis += pfad(f, '#33304f', `stroke="${stein}" stroke-width="3"`);
    B.licht += pfad(f, '#ffce6e');
    B.basis += blume(tx, y - 62, 13, F.pink, F.gelb, 6);
  }
  // Portal
  const p = `M${x - 17} ${y}V${y - 46}Q${x} ${y - 72} ${x + 17} ${y - 46}V${y}Z`;
  B.basis += pfad(`M${x - 28} ${y}V${y - 72}Q${x} ${y - 104} ${x + 28} ${y - 72}V${y}Z`, stein) + viele(4, (i) => kreis(x - 22, y - 12 - i * 18, 3, F.creme) + kreis(x + 22, y - 12 - i * 18, 3, F.creme)) + pfad(p, F.dunkelholz);
  B.licht += pfad(p, '#ffbe5a');
  B.basis += kreis(x, y - 112, 11, '#33304f', `stroke="${stein}" stroke-width="4"`);
  B.licht += kreis(x, y - 112, 10, '#ffce6e') + strich(`M${x - 10} ${y - 112}H${x + 10}M${x} ${y - 122}V${y - 102}`, stein, 2);
}

function pueblo() {
  const B = { basis: '', licht: '', spaet: '' };
  B.basis += pfad('M330 640C360 540 420 512 560 508C760 500 1000 512 1400 500V640Z', '#c98d5b');
  casa(B, 484, 526, 104, 112, '#fdf1da', F.blau, true);
  casa(B, 602, 522, 112, 122, '#f2c06b', F.gruen);
  casa(B, 976 + 74, 524, 108, 114, '#fdf1da', '#1f8a8a');
  iglesia(B, 900, 520);
  casa(B, 1172, 528, 104, 108, '#e88f73', F.blau, true);
  casa(B, 1290, 526, 104, 116, '#fdf1da', F.gruen);
  return B;
}

function palme(x, y, h, s = 1) {
  const kopf = [x + 16 * s, y - h];
  let d = strich(`M${x} ${y}C${x - 6 * s} ${y - h * 0.4} ${x + 2 * s} ${y - h * 0.7} ${kopf[0]} ${kopf[1]}`, '#9b6a3c', 9) + viele(8, (i) => strich(`M${n(x - 5 + i * 1.4 * s)} ${n(y - 14 - i * h * 0.11)}l9 -2`, '#7a4f2b', 2.4));
  const wedel = [[-70, -8], [-58, -44], [-22, -66], [24, -66], [60, -42], [72, -4], [-50, 30], [52, 32]];
  wedel.forEach(([dx, dy], i) => {
    d += pfad(`M${kopf[0]} ${kopf[1]}Q${n(kopf[0] + dx * 0.5)} ${n(kopf[1] + dy - 16)} ${kopf[0] + dx} ${kopf[1] + dy + 12}Q${n(kopf[0] + dx * 0.5)} ${n(kopf[1] + dy + 8)} ${kopf[0]} ${kopf[1]}Z`, ['#2f8551', '#3fa063', '#27724a'][i % 3]);
  });
  return d + kreis(kopf[0] - 5, kopf[1] + 7, 5, '#8a5230') + kreis(kopf[0] + 6, kopf[1] + 7, 5, '#6d3d22');
}

function plaza() {
  const B = { basis: '', licht: '', spaet: '' };
  B.basis += pfad('M0 640V566C120 546 260 552 400 548C640 540 1000 552 1400 538V640Z', '#e2ae6c') + pfad('M0 640V590C240 576 520 592 760 582C1000 572 1220 590 1400 578V640Z', '#d79a58');
  B.basis += zacken(0, 640, 1400, 16, 56, '#b8493a') + zacken(0, 640, 1400, 9, 56, F.gelb);
  B.basis += palme(214, 572, 190) + palme(96, 584, 150, -1);
  // Caballitos de totora, die Schilfboote der Nordküste
  const boot = (x, y) => gruppe(x, y, 1, pfad('M-13 0C-15 -50 -8 -92 7 -118C8 -92 15 -50 13 0Z', '#e3bd62') + strich('M-6 -4C-8 -50 -3 -84 6 -112M5 -4C6 -50 7 -84 6 -112', '#b98d36', 2.4) + strich('M-13 -18H13M-12 -46H12M-7 -74H10', F.rot, 3.4));
  B.basis += boot(330, 580) + boot(362, 588);
  // Nacimiento: der Stall in der Mitte
  const x = 700, y = 590;
  B.basis += pfad(`M${x - 98} ${y}V${y - 92}H${x + 98}V${y}Z`, '#5a2f3f') + pfad(`M${x - 98} ${y}V${y - 92}H${x + 98}V${y}Z`, 'none') + viele(9, (i) => blume(x - 80 + i * 20, y - 78 + (i % 2) * 14, 8, [F.pink, F.gelb, F.tuerkis][i % 3], F.creme, 5, i * 20));
  B.spaet += rechteck(x - 94, y - 90, 188, 90, '#ff9d45', 'opacity=".28"');
  B.basis += rechteck(x - 104, y - 96, 13, 96, F.holz) + rechteck(x + 91, y - 96, 13, 96, F.holz);
  B.basis += pfad(`M${x - 132} ${y - 84}L${x} ${y - 158}L${x + 132} ${y - 84}L${x + 118} ${y - 76}L${x} ${y - 138}L${x - 118} ${y - 76}Z`, '#d9a441') + pfad(`M${x - 118} ${y - 80}L${x} ${y - 142}L${x + 118} ${y - 80}Z`, '#8b3a45') + blume(x, y - 101, 15, F.gelb, F.rot, 8);
  B.basis += viele(26, (i) => { const t = i / 25, px = x - 128 + 256 * t, py = y - 86 - (1 - Math.abs(t - 0.5) * 2) * 72; return strich(`M${n(px)} ${n(py + 4)}l${t < 0.5 ? -7 : 7} 15`, i % 2 ? '#e9bd5b' : '#b98230', 4.6); });
  const stern = (f1, f2) => gruppe(x, y - 178, 1, viele(8, (i) => `<path d="M0 ${i % 2 ? -17 : -27}L5 -5L0 0L-5 -5Z" transform="rotate(${i * 45})" fill="${i % 2 ? f1 : f2}"/>`));
  B.basis += stern('#e8772e', '#f4b32e');
  B.spaet += stern('#ffc04d', '#fff3b8');
  // Girlande mit Lämpchen über den Platz
  const girl = (x1, y1, x2, y2, tief, zahl) => {
    B.basis += strich(`M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + tief * 2} ${x2} ${y2}`, '#5a2f3f', 1.8);
    for (let i = 1; i < zahl; i++) {
      const t = i / zahl, px = x1 + (x2 - x1) * t, py = (1 - t) ** 2 * y1 + 2 * t * (1 - t) * ((y1 + y2) / 2 + tief * 2) + t * t * y2, f = [F.pink, F.gelb, F.tuerkis, F.rot, F.creme][i % 5];
      B.basis += pfad(`M${n(px - 6)} ${n(py)}H${n(px + 6)}L${n(px)} ${n(py + 14)}Z`, f);
      B.licht += kreis(px, py + 2, 3.2, '#fff0b0');
    }
  };
  girl(484, 426, 602, 414, 14, 9);
  girl(714, 412, 814, 384, 14, 8);
  return B;
}

function vorneperu() {
  const blattform = (l, b, f, a) => pfad(`M0 0C${b} ${-l * 0.3} ${b * 0.8} ${-l * 0.8} 0 ${-l}C${-b * 0.8} ${-l * 0.8} ${-b} ${-l * 0.3} 0 0Z`, f) + strich(`M0 0V${-l * 0.9}`, a, 2.6) + viele(5, (i) => strich(`M0 ${n(-l * (0.18 + i * 0.14))}l${n(b * 0.55)} ${n(-l * 0.1)}M0 ${n(-l * (0.18 + i * 0.14))}l${n(-b * 0.55)} ${n(-l * 0.1)}`, a, 1.8));
  const l = (x, y, d, ln, b, f, a) => `<g transform="translate(${x} ${y}) rotate(${d})">${blattform(ln, b, f, a)}</g>`;
  let s = '';
  // Urwald rechts
  for (const vx of [1072, 1330]) {
    s += l(vx + 20, 652, -44, 112, 26, '#256b46', '#4da36b') + l(vx + 32, 652, -14, 140, 28, '#2f8551', '#66b97f') + l(vx + 46, 652, 16, 118, 26, '#256b46', '#4da36b') + l(vx + 54, 654, 48, 104, 24, '#3a955c', '#7cc890') + l(vx + 8, 656, -72, 84, 20, '#3a955c', '#7cc890');
    s += `<g transform="translate(${vx + 4} 640) rotate(-8)">` + strich('M0 0V-92', '#3a955c', 4) + viele(5, (i) => pfad(`M0 ${-40 - i * 12}q${i % 2 ? 20 : -20} -4 ${i % 2 ? 24 : -24} -16q${i % 2 ? -18 : 18} -2 ${i % 2 ? -24 : 24} 9Z`, i % 2 ? F.orange : F.rot) + kreis(i % 2 ? 22 : -22, -56 - i * 12, 2, F.gelb)) + '</g>';
  }
  // Kaktus und Cantuta links
  const kaktus = (x) => strich(`M${x} 640V566M${x} 604h-17V584M${x} 594h16V572`, '#3a8f5e', 13) + strich(`M${x - 3} 636V570`, '#7cc890', 2) + kreis(x, 558, 5, F.pink) + kreis(x - 17, 576, 4, F.gelb) + kreis(x + 16, 564, 4, F.pink);
  s += kaktus(302) + kaktus(60);
  // Cantuta, die Nationalblume: hängende Glocken an einem Zweig
  const glocke = (x, y, d) => `<g transform="translate(${x} ${y}) rotate(${d})">` + strich('M0 -8V0', '#3a955c', 2.4) + pfad('M-3.6 0C-5 14 -7 22 -10 29L-5 26.5L0 30L5 26.5L10 29C7 22 5 14 3.6 0Z', F.rot) + pfad('M-3.6 0C-4.6 7 -5 11 -5.6 14H5.6C5 11 4.6 7 3.6 0Z', F.gelb) + '</g>';
  const cantuta = (x, sp) => strich(`M${x} 642Q${x + 4 * sp} 590 ${x + 46 * sp} 582`, '#3a955c', 4) + strich(`M${x + 3 * sp} 612Q${x - 6 * sp} 598 ${x - 22 * sp} 598`, '#3a955c', 3) + glocke(x + 46 * sp, 590, -8 * sp) + glocke(x + 27 * sp, 594, 4) + glocke(x - 22 * sp, 606, 6 * sp);
  s += cantuta(356, 1) + cantuta(130, 1);
  s += viele(8, (i) => l(334 + i * 7, 646, -40 + i * 12, 30, 7, '#2f8551', '#66b97f'));
  return s;
}

/* ---------- Mitspieler ---------- */

const f = (o, x, y, s, mehr = {}) => ({ bild: blatt(figur(o), 90, 124, -45, -114), w: 90 * s, h: 124 * s, x, y, fuss: 10 / 124, ...mehr });

const laternchen = strich('M13 -28L22 -36', F.dunkelholz, 2) + pfad('M17 -34H27L29 -18H15Z', F.rot) + pfad('M19 -31H25L26 -21H18Z', '#ffe08a') + rechteck(15, -36, 14, 3, F.dunkelholz);
const buch = pfad('M-12 -34L0 -30L12 -34V-22L0 -18L-12 -22Z', F.creme, `stroke="${F.koschenille}" stroke-width="2"`) + strich('M0 -30V-18', F.koschenille, 1.6);
const paeckchen = rechteck(-11, -36, 22, 17, F.blau, 'rx="1.5"') + rechteck(-2.5, -36, 5, 17, F.gelb) + rechteck(-11, -29, 22, 4, F.gelb);
const tasse = pfad('M-6 -31H6V-22Q0 -17 -6 -22Z', F.rot) + strich('M7 -29q5 2 0 6', F.rot, 2) + `<ellipse cx="0" cy="-31" rx="6" ry="1.8" fill="#4a2415"/>`;
const paneton = pfad('M-11 -22L-9 -34H9L11 -22Q0 -18 -11 -22Z', F.rot) + pfad('M-11 -34C-13 -46 13 -46 11 -34Z', '#c97a34') + kreis(-4, -39, 1.5, F.koschenille) + kreis(4, -40, 1.5, F.gruen) + kreis(0, -37, 1.4, F.gelb) + punkte(-7, -28, 7, -28, 4, 1.5, F.gelb);
const wawa = pfad('M-9 -30C-12 -44 12 -44 9 -30C10 -20 -10 -20 -9 -30Z', F.creme) + kreis(0, -34, 6, F.haut2) + kreis(-2, -34, 0.9, '#222') + kreis(2, -34, 0.9, '#222') + strich('M-8 -26Q0 -21 8 -26', F.pink, 3);
const antara = viele(6, (i) => rechteck(-12 + i * 4, -62, 3.4, 20 - i * 2, '#d9a441', 'rx="1"')) + rechteck(-13, -56, 25, 3, F.rot);

function schneemann() {
  return `<ellipse cx="0" cy="0" rx="30" ry="5" fill="#000" opacity=".16"/>` + kreis(0, -24, 26, F.schnee) + kreis(0, -62, 19, F.schnee) + kreis(0, -90, 14, F.schnee)
    + pfad('M6 -2A26 26 0 0 0 18 -44A19 19 0 0 0 14 -76A14 14 0 0 0 8 -101A14 14 0 0 1 12 -78A19 19 0 0 1 16 -50A26 26 0 0 1 16 -4Z', '#c9d8ef')
    + strich('M-17 -66L-38 -82M-31 -77l-9 2M-31 -77l-1 -9M17 -66L38 -78', F.dunkelholz, 3.4) + kreis(-5, -93, 2, '#222') + kreis(5, -93, 2, '#222') + pfad('M0 -90L17 -86L0 -85Z', F.orange) + punkte(0, -68, 0, -30, 4, 2.4, '#33303a')
    + pfad('M-15 -82Q0 -73 15 -82L14 -75Q0 -66 -14 -75Z', F.pink) + pfad('M8 -76L16 -54L8 -52L3 -73Z', F.pink) + strich('M9 -58L15 -60', F.gelb, 2.4)
    // Er trägt einen Chullo. Ein Geschenk aus Peru.
    + gruppe(0, -19, 1, hut('chullo', F.koschenille, F.gelb));
}

function schlitten() {
  return `<ellipse cx="0" cy="0" rx="36" ry="4" fill="#000" opacity=".16"/>` + strich('M-34 -4H28Q40 -4 38 -18', F.dunkelholz, 4) + strich('M-22 -5V-14M14 -5V-14', F.dunkelholz, 4) + rechteck(-32, -19, 62, 6, F.rot, 'rx="3"')
    + gruppe(-4, -16, 0.72, figur({ kleid: F.tuerkis, zweit: F.gelb, art: 'knoepfe', kopf: 'bommel', kopfA: F.gelb, kopfB: F.rot, haar: '#d9a441', umhang: 'schal' }));
}

function nussknacker() {
  return `<ellipse cx="0" cy="0" rx="24" ry="4" fill="#000" opacity=".2"/>` + rechteck(-20, -6, 40, 7, F.gruen, 'rx="2"') + rechteck(-13, -40, 11, 35, F.creme) + rechteck(2, -40, 11, 35, F.creme) + rechteck(-14, -14, 13, 9, '#26232e', 'rx="2"') + rechteck(1, -14, 13, 9, '#26232e', 'rx="2"')
    + rechteck(-17, -82, 34, 46, F.rot, 'rx="4"') + rechteck(-17, -46, 34, 6, '#26232e') + kreis(0, -43, 4, F.gelb) + punkte(-7, -76, -7, -52, 3, 2, F.gelb) + punkte(7, -76, 7, -52, 3, 2, F.gelb)
    + rechteck(-26, -80, 9, 36, F.blau, 'rx="4"') + rechteck(17, -80, 9, 36, F.blau, 'rx="4"') + kreis(-21, -42, 4.4, F.haut1) + kreis(21, -42, 4.4, F.haut1) + strich('M-26 -78h9M17 -78h9', F.gelb, 4)
    + rechteck(-13, -106, 26, 25, F.haut1, 'rx="6"') + kreis(-5.5, -98, 2, '#222') + kreis(5.5, -98, 2, '#222') + pfad('M-11 -91Q0 -96 11 -91Q6 -86 0 -89Q-6 -86 -11 -91Z', F.schnee) + rechteck(-7, -88, 14, 6, F.schnee, 'stroke="#222" stroke-width="1"') + pfad('M-9 -82H9L0 -68Z', F.schnee) + kreis(-9, -93, 2.6, '#e8574f', 'opacity=".5"') + kreis(9, -93, 2.6, '#e8574f', 'opacity=".5"')
    + pfad('M-14 -104V-128Q0 -134 14 -128V-104Q0 -109 -14 -104Z', F.blau) + strich('M-14 -106Q0 -111 14 -106', F.gelb, 3.6) + pfad('M0 -128L5 -118L0 -112L-5 -118Z', F.gelb);
}

function nino() {
  return viele(12, (i) => strich(`M0 -20L${n(Math.cos(i * 0.5236) * 34)} ${n(-20 + Math.sin(i * 0.5236) * 24)}`, '#ffd35c', 2.4, 'opacity=".9"')) + pfad('M-22 -14C-20 -26 20 -26 22 -14L16 -4H-16Z', F.schnee) + strich('M-14 -9Q0 -3 14 -9', F.pink, 2.4) + kreis(-13, -21, 8, F.haut2) + kreis(-15.5, -21, 1, '#222') + kreis(-10.5, -21, 1, '#222') + pfad('M-21 -22C-20 -31 -6 -31 -5 -22C-9 -26 -17 -26 -21 -22Z', '#3b2218');
}

const krippe = () => pfad('M-24 -14H24L18 0H-18Z', F.holz) + strich('M-22 6L14 -12M22 6L-14 -12', F.dunkelholz, 4) + viele(12, (i) => strich(`M${-22 + i * 4} -13l${i % 2 ? 4 : -4} -8`, i % 3 ? '#f0c555' : '#d49a2f', 3));

function guacamayo() {
  return pfad('M-4 -8C-10 14 -10 34 -4 52L2 30L6 48C8 26 8 6 6 -8Z', F.blau) + pfad('M-9 -34C-14 -14 -8 0 2 2C12 -2 12 -24 8 -38Z', F.rot) + pfad('M-8 -26C-14 -10 -10 6 -4 14C2 0 2 -16 0 -26Z', F.gelb) + pfad('M-8 -12C-12 2 -9 14 -5 22C1 8 0 -4 -2 -12Z', F.blau) + kreis(0, -40, 11, F.rot) + kreis(5, -41, 6, F.creme) + kreis(5, -42, 2, '#222') + pfad('M9 -46C20 -44 20 -34 13 -30C13 -36 10 -38 8 -38Z', '#3a3038');
}

export const buehnen = {
  de: {
    kulissen: [
      { basis: alpen(), tiefe: 0.1, dunst: 0.42 },
      { basis: huegel(), tiefe: 0.28, dunst: 0.18 },
      { ...dorf(), tiefe: 0.55, dunst: 0.04 },
      { ...platz(), tiefe: 0.8, dunst: 0 },
    ],
    vorne: { basis: schneerand(), tiefe: 1.35, dunst: 0 },
    rauch: [[754, 366], [102, 380], [1098, 370], [1350, 380]],
    spieler: [
      { name: 'schneemann', bild: blatt(schneemann(), 100, 140, -50, -132), w: 100, h: 140, x: 1062, y: 612, fuss: 8 / 140, ton: 0 },
      { name: 'nussknacker', bild: blatt(nussknacker(), 70, 146, -35, -138), w: 70, h: 146, x: 842, y: 604, fuss: 8 / 146, ton: 1 },
      { name: 'schlitten', bild: blatt(schlitten(), 90, 106, -45, -100), w: 103, h: 121, x: 402, y: 618, fuss: 6 / 106, ton: 2 },
      f({ kleid: F.gruen, zweit: F.creme, kopf: 'zylinder', kopfA: '#2b2733', kopfB: F.rot, umhang: 'schal', extra: buch, haar: '#8b8178' }, 508, 606, 1.06, { name: 'opa', ton: 3 }),
      f({ kleid: F.koschenille, zweit: F.gelb, dritt: F.creme, art: 'schuerze', kopf: 'kopftuch', kopfA: F.blau, kopfB: F.creme, extra: buch, haar: '#cfc7bd' }, 566, 612, 0.98, { name: 'oma', ton: 4 }),
      f({ kleid: F.gelb, zweit: F.blau, dritt: F.creme, art: 'streifen', kopf: 'bommel', kopfA: F.blau, kopfB: F.schnee, umhang: 'schal', extra: laternchen, haar: '#a5632f' }, 640, 618, 0.76, { name: 'kind', ton: 5, licht: [22, -26] }),
      f({ kleid: F.blau, zweit: F.rot, dritt: F.creme, haarArt: 'lang', haar: '#d9a441', kopf: 'bommel', kopfA: F.pink, kopfB: F.schnee, umhang: 'schal', extra: paeckchen }, 708, 610, 0.96, { name: 'mama', ton: 6 }),
      f({ kleid: '#7a4a2c', zweit: F.gelb, dritt: F.creme, kopf: 'zipfel', kopfA: F.rot, haar: '#5b3621', umhang: 'schal', extra: tasse }, 772, 614, 1.04, { name: 'papa', ton: 7 }),
      f({ kleid: F.pink, zweit: F.creme, kopf: 'zipfel', kopfA: F.gruen, haar: '#5b3621', extra: laternchen }, 256, 606, 0.8, { name: 'kind2', ton: 3, licht: [22, -26] }),
      f({ kleid: F.blau, zweit: F.gelb, kopf: 'bommel', kopfA: F.rot, kopfB: F.gelb, umhang: 'schal', extra: buch }, 1176, 604, 1, { name: 'nachbar', ton: 2 }),
    ],
  },
  pe: {
    kulissen: [
      { basis: anden(), tiefe: 0.1, dunst: 0.34 },
      { basis: terrassen(), tiefe: 0.28, dunst: 0.14 },
      { ...pueblo(), tiefe: 0.55, dunst: 0.03 },
      { ...plaza(), tiefe: 0.8, dunst: 0 },
    ],
    vorne: { basis: vorneperu(), tiefe: 1.35, dunst: 0 },
    rauch: [],
    spieler: [
      f({ kleid: '#2f63b5', zweit: F.pink, dritt: F.gelb, art: 'pollera', haut: F.haut2, haar: '#2b1a14', kopf: 'schleier', kopfA: '#2f63b5', kopfB: F.gelb, umhang: 'lliclla' }, 656, 588, 0.72, { name: 'maria', ton: 4 }),
      f({ kleid: '#7a4a2c', zweit: '#b5562e', dritt: F.gelb, haut: F.haut2, haar: '#2b1a14', kopf: 'chullo', kopfA: F.gruen, kopfB: F.gelb, umhang: 'poncho' }, 746, 588, 0.76, { name: 'jose', ton: 2 }),
      { name: 'krippe', bild: blatt(krippe(), 64, 40, -32, -28), w: 58, h: 36, x: 701, y: 594, fuss: 12 / 40, still: true },
      { name: 'nino', bild: blatt(nino(), 80, 56, -40, -48), w: 74, h: 52, x: 702, y: 586, fuss: 8 / 56, ab: 'mitternacht', ton: 7, glanz: true },
      { name: 'lama', bild: blatt(lama(), 130, 146, -58, -138), w: 118, h: 132, x: 556, y: 616, fuss: 8 / 146, ton: 0 },
      { name: 'alpaka', bild: blatt(`<g transform="scale(-1 1)">${lama({ fell: '#a86b42', dunkel: '#7f4c2c', decke: F.tuerkis, zweit: F.creme, dritt: F.rot })}</g>`, 130, 146, -72, -138), w: 106, h: 119, x: 852, y: 614, fuss: 8 / 146, ton: 1 },
      f({ kleid: '#26232e', zweit: F.pink, dritt: F.gelb, art: 'pollera', weit: 5, haut: F.haut2, haar: '#1d1210', haarArt: 'zoepfe', kopf: 'montera', kopfA: F.rot, kopfB: '#26232e', umhang: 'lliclla', extra: wawa }, 916, 618, 0.98, { name: 'mamaPeru', ton: 5 }),
      f({ kleid: F.dunkelholz, zweit: F.rot, dritt: F.gelb, haut: F.haut3, haar: '#1d1210', kopf: 'chullo', kopfA: F.pink, kopfB: F.tuerkis, umhang: 'poncho', extra: antara }, 984, 612, 1.02, { name: 'papaPeru', ton: 3 }),
      f({ kleid: F.gruen, zweit: F.orange, dritt: F.creme, art: 'pollera', weit: 4, haut: F.haut3, haar: '#d8d2ca', haarArt: 'zoepfe', kopf: 'sombrero', kopfA: F.creme, kopfB: F.koschenille, umhang: 'lliclla', extra: paneton }, 456, 618, 0.98, { name: 'abuela', ton: 6 }),
      f({ kleid: F.tuerkis, zweit: F.gelb, dritt: F.rot, art: 'streifen', haut: F.haut2, haar: '#1d1210', kopf: 'chullo', kopfA: F.gelb, kopfB: F.rot, extra: tasse }, 508, 624, 0.72, { name: 'nieto', ton: 4 }),
      { name: 'guacamayo', bild: blatt(guacamayo(), 50, 110, -22, -54), w: 40, h: 88, x: 1044, y: 560, fuss: 0.5, ton: 7 },
      f({ kleid: F.koschenille, zweit: F.tuerkis, dritt: F.gelb, haut: F.haut2, haar: '#1d1210', kopf: 'sombrero', kopfA: '#e9d3a0', kopfB: F.blau, umhang: 'poncho' }, 1236, 612, 1, { name: 'vecino', ton: 2 }),
    ],
  },
};
