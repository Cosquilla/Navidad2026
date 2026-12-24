// Die Bühne: setzt Kulissen, Figuren und Himmel zusammen und taucht alles in das Licht der Uhrzeit.
import { buehnen, BREITE, HOEHE, HORIZONT } from './kunst.js';
import { sonneAm, mondAm, horizont, kuppel, sternzeit } from './himmel.js';
import { STERNE, ORION } from './sterne.js';

const R = Math.PI / 180;
const mitte = BREITE / 2;
const SPREIZ = -0.7;                         // zieht die Kuppel oben auseinander, sonst bleiben die Ecken leer
const klemme = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const weich = (a, b, v) => { const t = klemme((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;
const mische = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// Himmelsfarben nach Sonnenhöhe: [Höhe, oben, Mitte, Horizont]
const PALETTE = {
  de: [
    [-16, '#0c1440', '#1a2a6b', '#33488f'], [-8, '#151f5a', '#2f4189', '#6a6aa8'], [-3, '#27397f', '#7168ab', '#e59c8f'],
    [1, '#4b70b3', '#aaa8d0', '#ffc79c'], [7, '#6c99d4', '#a9c8ea', '#f1ece6'], [16, '#6a9fdc', '#a7cdee', '#e6f0f7'],
  ],
  pe: [
    [-16, '#0d0f45', '#231f6b', '#4a3888'], [-8, '#1b1960', '#51358e', '#b1528f'], [-3, '#2d3a90', '#b5588f', '#ff8d4d'],
    [1, '#3d80c2', '#f0a37e', '#ffc963'], [9, '#3aa0d6', '#80d2e1', '#e2f1dc'], [45, '#2c97d5', '#6cc9e3', '#cdeeea'],
  ],
};
// Lichtfarbe, mit der Kulissen und Figuren multipliziert werden
const LICHT = [[-14, [88, 104, 184]], [-7, [122, 124, 196]], [-2, [206, 168, 196]], [2, [255, 222, 196]], [9, [255, 255, 255]]];

function stufe(liste, h, lese) {
  if (h <= liste[0][0]) return lese(liste[0]);
  for (let i = 1; i < liste.length; i++) {
    if (h <= liste[i][0]) {
      const t = (h - liste[i - 1][0]) / (liste[i][0] - liste[i - 1][0]);
      const a = lese(liste[i - 1]), b = lese(liste[i]);
      return Array.isArray(a[0]) ? a.map((c, k) => mische(c, b[k], t)) : mische(a, b, t);
    }
  }
  return lese(liste[liste.length - 1]);
}

const lade = (svg) => new Promise((ok, fehler) => {
  const bild = new Image();
  bild.onload = () => ok(bild);
  bild.onerror = () => fehler(new Error('Kulisse konnte nicht geladen werden'));
  bild.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
});
const huelle = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BREITE} ${HOEHE}" width="${BREITE}" height="${HOEHE}">${s}</svg>`;
const leinwand = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

// Sterne als Einheitsvektoren am Himmelsäquator
const STERNVEKTOREN = [];
for (let i = 0; i < STERNE.length; i += 3) {
  const ra = STERNE[i] / 10 * R, de = STERNE[i + 1] / 10 * R;
  STERNVEKTOREN.push([Math.cos(de) * Math.cos(ra), Math.cos(de) * Math.sin(ra), Math.sin(de), STERNE[i + 2] / 10]);
}

/* Die Mondscheibe mit ihren Meeren, Norden oben, wie man sie in Deutschland kennt. */
function mondscheibe(r) {
  const c = leinwand(r * 2, r * 2), g = c.getContext('2d');
  g.translate(r, r);
  g.scale(r, r);
  g.beginPath(); g.arc(0, 0, 1, 0, 7); g.clip();
  const v = g.createRadialGradient(-0.2, -0.2, 0.1, 0, 0, 1);
  v.addColorStop(0, '#fffbea'); v.addColorStop(0.7, '#fdeec2'); v.addColorStop(1, '#f1d594');
  g.fillStyle = v; g.fillRect(-1, -1, 2, 2);
  g.fillStyle = '#d9b36c';
  g.globalAlpha = 0.72;
  // x, y, Breite, Höhe, Drehung: Imbrium, Procellarum, Serenitatis, Tranquillitatis, Crisium, Fecunditatis, Nectaris, Nubium, Humorum, Frigoris
  for (const [x, y, a, b, d] of [[-0.27, -0.47, 0.3, 0.25, 0], [-0.62, -0.18, 0.2, 0.42, 0.15], [0.27, -0.42, 0.2, 0.17, 0], [0.45, -0.13, 0.26, 0.19, 0.3], [0.77, -0.28, 0.1, 0.13, 0], [0.72, 0.1, 0.13, 0.2, 0.2], [0.5, 0.25, 0.11, 0.11, 0], [-0.22, 0.34, 0.24, 0.17, 0.2], [-0.56, 0.38, 0.12, 0.13, 0], [-0.05, -0.83, 0.42, 0.055, 0.05], [-0.33, 0.02, 0.24, 0.16, 0]]) {
    g.beginPath(); g.ellipse(x, y, a, b, d, 0, 7); g.fill();
  }
  // Tycho mit Strahlen, Kopernikus, Kepler
  g.globalAlpha = 0.85; g.strokeStyle = '#fffbea'; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, l = 0.2 + (i % 3) * 0.13; g.lineWidth = 0.022; g.beginPath(); g.moveTo(-0.1, 0.69); g.lineTo(-0.1 + Math.cos(a) * l, 0.69 + Math.sin(a) * l); g.stroke(); }
  g.fillStyle = '#fffbea';
  for (const [x, y, a] of [[-0.1, 0.69, 0.065], [-0.33, -0.16, 0.05], [-0.6, -0.14, 0.035]]) { g.beginPath(); g.arc(x, y, a, 0, 7); g.fill(); }
  return c;
}

export class Buehne {
  constructor(canvas, land, zufall = Math.random) {
    this.c = canvas;
    this.g = canvas.getContext('2d');
    this.land = land;
    this.blick = land === 'de' ? 'sued' : 'nord';
    this.art = buehnen[land];
    this.zufall = zufall;
    this.neigung = 0;
    this.funken = [];
    this.raketen = [];
    this.schnuppen = [];
    this.schnee = Array.from({ length: land === 'de' ? 90 : 0 }, () => ({ x: zufall() * 1400, y: zufall() * 640, r: 1.6 + zufall() * 3.2, v: 16 + zufall() * 26, p: zufall() * 7 }));
    this.kaefer = Array.from({ length: land === 'pe' ? 12 : 0 }, () => ({ x: 1010 + zufall() * 330, y: 470 + zufall() * 120, p: zufall() * 9, v: 0.4 + zufall() * 0.6 }));
    this.huepf = {};
    this.lichtSchluessel = '';
    this.w = 0;
  }

  async lade() {
    const a = this.art;
    const lagen = [...a.kulissen, a.vorne];
    this.lagen = await Promise.all(lagen.map(async (l) => ({
      ...l,
      bild: await lade(huelle(l.basis)),
      lichtBild: l.licht ? await lade(huelle(l.licht)) : null,
      spaetBild: l.spaet ? await lade(huelle(l.spaet)) : null,
    })));
    this.spieler = await Promise.all([...a.spieler].sort((p, q) => p.y - q.y).map(async (p, i) => ({ ...p, img: await lade(p.bild), phase: i * 1.7 })));
    if (this.w) this.backe();
  }

  groesse(w, h, dpr = Math.min(2, window.devicePixelRatio || 1)) {
    if (!w || !h) return;
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (W === this.w && H === this.h) return;
    this.w = W; this.h = H;
    this.c.width = W; this.c.height = H;
    this.s = Math.max(H / HOEHE, W / BREITE);
    this.bw = W / this.s;                       // sichtbare Breite in Bühneneinheiten
    this.x0 = mitte - this.bw / 2;
    this.y0 = HOEHE - H / this.s;               // oben abgeschnitten, unten steht alles
    this.rx = Math.min(this.bw / 2 - 62, 560);
    this.mr = klemme(24 / (this.s / dpr), 46, 60);
    this.ry = HORIZONT - this.y0 - this.mr - 16;
    if (this.lagen) this.backe();
  }

  // Alles einmal in Bildschirmgröße vorbereiten: Bild, Schlagschatten, Lichthof
  backe() {
    const s = this.s, rand = 30 * s;
    this.rand = rand;
    const W = this.w + rand * 2, H = this.h;
    const male = (g, bild) => g.drawImage(bild, rand - this.x0 * s, -this.y0 * s, BREITE * s, HOEHE * s);
    for (const l of this.lagen) {
      l.fertig = leinwand(W, H);
      const g = l.fertig.getContext('2d');
      g.shadowColor = 'rgba(12,8,44,.38)'; g.shadowBlur = 16 * s; g.shadowOffsetX = 5 * s; g.shadowOffsetY = -1 * s;
      male(g, l.bild);
      l.getoent = leinwand(W, H);
      for (const art of ['licht', 'spaet']) {
        const bild = l[`${art}Bild`];
        if (!bild) continue;
        const c = leinwand(W, H), k = c.getContext('2d');
        male(k, bild);
        l[`${art}Fertig`] = c;
        const hof = leinwand(W / 2, H / 2), h = hof.getContext('2d');
        h.scale(0.5, 0.5);
        h.shadowColor = 'rgba(255,164,64,.95)'; h.shadowBlur = 13 * s; h.shadowOffsetX = W * 2 * 0.5;
        h.drawImage(c, -W * 2, 0);
        l[`${art}Hof`] = hof;
      }
    }
    for (const p of this.spieler) {
      p.fertig = leinwand(p.w * s, p.h * s);
      p.fertig.getContext('2d').drawImage(p.img, 0, 0, p.w * s, p.h * s);
      p.getoent = leinwand(p.w * s, p.h * s);
    }
    this.mond = mondscheibe(Math.round(this.mr * s));
    this.lichtSchluessel = '';
  }

  toene(farbe, dunst) {
    const schluessel = [...farbe, ...dunst].map((v) => Math.round(v / 3)).join();
    if (schluessel === this.lichtSchluessel) return;
    this.lichtSchluessel = schluessel;
    const tu = (von, nach, d) => {
      const g = nach.getContext('2d');
      g.globalCompositeOperation = 'copy';
      g.drawImage(von, 0, 0);
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = rgb(farbe);
      g.fillRect(0, 0, nach.width, nach.height);
      if (d) { g.globalCompositeOperation = 'source-over'; g.fillStyle = rgb(dunst, d); g.fillRect(0, 0, nach.width, nach.height); }
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(von, 0, 0);
      g.globalCompositeOperation = 'source-over';
    };
    for (const l of this.lagen) tu(l.fertig, l.getoent, l.dunst);
    for (const p of this.spieler) tu(p.fertig, p.getoent, 0);
  }

  // Höhe in Grad -> Höhe im Kasten. Unten gestreckt, damit der Mond zeitig über die Dächer kommt.
  hub(alt) {
    return (alt < 0 ? alt / 45 : 1 - (1 - alt / 90) ** 2) * this.ry;
  }

  // Himmelsrichtung und Höhe auf die Kastenrückwand
  ort(alt, az) {
    const k = kuppel(alt, az, this.blick);
    return { x: mitte + k.x * this.rx * Math.max(0.08, Math.cos(alt * R)) ** SPREIZ, y: HORIZONT - this.hub(alt), vorn: k.vorn };
  }

  himmelsstand(ms, ort) {
    if (this.stand && Math.abs(this.stand.ms - ms) < 4000 && this.stand.ort === ort) return this.stand;
    const sonne = sonneAm(ms, ort), mond = mondAm(ms, ort);
    const sterne = [];
    if (sonne.alt < 0) {
      const lst = (sternzeit(ms) + ort.lon) * R;
      const sl = Math.sin(ort.lat * R), cl = Math.cos(ort.lat * R), cs = Math.cos(lst), sn = Math.sin(lst);
      for (const [x, y, z, m] of STERNVEKTOREN) {
        const a = x * cs + y * sn, b = -x * sn + y * cs;   // a: zum Meridian, b: nach Osten
        const hoch = a * cl + z * sl;
        if (hoch < 0.01) continue;
        const nord = z * cl - a * sl;
        const vorn = this.blick === 'sued' ? -nord : nord;
        const ch = Math.sqrt(1 - hoch * hoch), sicht = weich(-0.05, 0.5, vorn / ch);   // zum Rand hin ausblenden
        if (sicht < 0.05) continue;
        sterne.push(mitte + (this.blick === 'sued' ? -b : b) * this.rx * Math.max(0.08, ch) ** SPREIZ, HORIZONT - this.hub(Math.asin(hoch) / R), m, sicht);
      }
    }
    // Bahn des Mondes über diese Nacht
    const bahn = [];
    for (let k = -30; k <= 30; k++) {
      const t = Math.round(ms / 1800000) * 1800000 + k * 1800000;
      const m = mondAm(t, ort);
      if (m.alt > -2) bahn.push(this.ort(m.alt, m.az));
    }
    this.stand = { ms, ort, sonne, mond, sterne, bahn };
    return this.stand;
  }

  /* z: { ms, ort, zeit (s), dt (s), fenster 0..1, geteilt, feuerwerk 0..1, kind bool } */
  zeichne(z) {
    if (!this.lagen || !this.w) return;
    const { g, s } = this;
    const st = this.himmelsstand(z.ms, z.ort);
    const { sonne, mond } = st;
    const dunkel = 1 - weich(-7, 1, sonne.alt);
    const [oben, mittel, unten] = stufe(PALETTE[this.land], sonne.alt, (p) => p.slice(1).map(hex));
    const mondlicht = weich(-1, 14, mond.alt) * dunkel;
    let licht = stufe(LICHT, sonne.alt, (p) => p[1]);
    licht = mische(licht, [158, 170, 226], mondlicht * 0.5);
    this.toene(licht, mische(mittel, unten, 0.6));

    g.setTransform(s, 0, 0, s, -this.x0 * s, -this.y0 * s);
    const X = this.x0, Y = this.y0, B = this.bw;
    const v = g.createLinearGradient(0, Y, 0, HORIZONT + 20);
    v.addColorStop(0, rgb(oben)); v.addColorStop(0.58, rgb(mittel)); v.addColorStop(1, rgb(unten));
    g.fillStyle = v; g.fillRect(X, Y, B, HOEHE - Y);

    this.maleSterne(z, st, dunkel);
    if (sonne.alt > -12) this.maleSonne(sonne, unten);
    this.maleMond(z, st, dunkel);
    this.maleSchnuppen(z.dt);
    this.bewegeFeuerwerk(z);
    this.maleFeuerwerk();

    // Kulissen von hinten nach vorn
    const n = this.neigung;
    this.lagen.forEach((l, i) => {
      if (i === this.lagen.length - 1) return;
      this.lage(l, l.getoent, n);
      const f = l.lichtFertig || l.spaetFertig;
      if (f && dunkel > 0.02) {
        const flackern = 0.93 + 0.07 * Math.sin(z.zeit * 5.3 + i) * Math.sin(z.zeit * 3.1);
        for (const [art, a] of [['licht', z.fenster * dunkel], ['spaet', dunkel]]) {
          if (!l[`${art}Fertig`] || a < 0.02) continue;
          g.globalAlpha = a;
          this.lage(l, l[`${art}Fertig`], n);
          g.globalCompositeOperation = 'lighter';
          g.globalAlpha = a * 0.62 * flackern;
          this.lage(l, l[`${art}Hof`], n);
          g.globalCompositeOperation = 'source-over';
          g.globalAlpha = 1;
        }
      }
      if (i === 2) { if (this.land === 'de') this.maleRauch(z.zeit, licht); }
    });

    const kreise = this.land === 'de'
      ? [[948, 470, 270, 0.34 * (0.35 + 0.65 * z.fenster)], [330, 500, 120, 0.3], [1108, 500, 120, 0.3]]
      : [[700, 560, 250, 0.4], [900, 500, 150, 0.22 * z.fenster], [540, 470, 130, 0.16]];
    const warm = (starke) => {
      if (dunkel < 0.05) return;
      g.globalCompositeOperation = 'lighter';
      for (const [x, y, r, a] of kreise) this.schein(x + n * 11, y, r, [255, 158, 66], a * dunkel * starke * (0.94 + 0.06 * Math.sin(z.zeit * 4 + x)));
      g.globalCompositeOperation = 'source-over';
    };
    warm(0.8);
    for (const p of this.spieler) this.maleSpieler(p, z, n, dunkel);
    warm(0.45);
    this.maleKaefer(z, dunkel);
    this.lage(this.lagen[this.lagen.length - 1], this.lagen[this.lagen.length - 1].getoent, n);
    this.maleSchnee(z, dunkel);

    // Das Feuerwerk leuchtet zurück auf den Platz
    if (this.blitz > 0.01) {
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = rgb(this.blitzFarbe, this.blitz * 0.07);
      g.fillRect(X, Y, B, HOEHE - Y);
      g.globalCompositeOperation = 'source-over';
      this.blitz *= Math.exp(-z.dt * 4);
    }
  }

  lage(l, bild, n) {
    const e = 1 / this.s;
    this.g.drawImage(bild, this.x0 - this.rand * e + n * l.tiefe * 14, this.y0, (this.w + this.rand * 2) * e, this.h * e);
  }

  schein(x, y, r, farbe, a) {
    const v = this.g.createRadialGradient(x, y, 0, x, y, r);
    v.addColorStop(0, rgb(farbe, a)); v.addColorStop(0.45, rgb(farbe, a * 0.35)); v.addColorStop(1, rgb(farbe, 0));
    this.g.fillStyle = v;
    this.g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  maleSterne(z, st, dunkel) {
    const g = this.g, a = weich(0.35, 1, dunkel);
    if (a <= 0) return;
    const { sterne } = st;
    g.fillStyle = '#fff4cf';
    for (let i = 0; i < sterne.length; i += 4) {
      const m = sterne[i + 2], x = sterne[i], y = sterne[i + 1];
      const r = klemme(3.7 - m * 0.5, 1.35, 4.4);
      g.globalAlpha = a * sterne[i + 3] * klemme(1.12 - m * 0.13, 0.45, 1) * (0.8 + 0.2 * Math.sin(z.zeit * 1.7 + i));
      if (m < 1.8) this.zacke(x, y, r * 2.3); else { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    }
    g.globalAlpha = 1;
    this.maleOrion(z, a);
  }

  zacke(x, y, r) {
    const g = this.g;
    g.beginPath();
    for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.3 : r, w = (i * Math.PI) / 4; g.lineTo(x + Math.sin(w) * q, y - Math.cos(w) * q); }
    g.closePath(); g.fill();
  }

  // Orion hängt als Ganzes am Himmel: richtig gedreht, in Peru also auf dem Kopf.
  maleOrion(z, a) {
    const g = this.g, ra0 = 83.8, de0 = 1.5;
    const h = horizont(ra0, de0, z.ms, z.ort);
    if (h.alt < 4) return;
    const m = this.ort(h.alt, h.az);
    if (m.vorn < -0.3) return;
    const k = 5;
    const pos = ([ra, de]) => [-(ra - ra0) * Math.cos(de * R) * k, -(de - de0) * k];
    g.save();
    g.translate(m.x, m.y);
    g.rotate(h.q * R);
    g.globalAlpha = a * 0.75 * weich(4, 14, h.alt);
    g.strokeStyle = '#f7cf72'; g.lineWidth = 1.7; g.lineJoin = 'round';
    for (const l of ORION.linien) { g.beginPath(); l.forEach((p, i) => (i ? g.lineTo(...pos(p)) : g.moveTo(...pos(p)))); g.stroke(); }
    g.globalAlpha = a * weich(4, 14, h.alt);
    for (const [ra, de, mag] of ORION.sterne) { const [x, y] = pos([ra, de]); g.fillStyle = ra > 88 && ra < 89 && de < 8 ? '#ffb38a' : '#fffbe6'; if (mag < 2.4) this.zacke(x, y, 9.5 - mag * 1.5); else { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); } }
    g.restore();
    g.save();
    g.globalAlpha = a * 0.85 * weich(8, 20, h.alt);
    g.fillStyle = '#f7cf72';
    g.font = `500 ${Math.round(klemme(12 / (this.s / (this.dprText || Math.min(2, window.devicePixelRatio || 1))), 17, 26))}px Grenze, serif`;
    const links = m.x > mitte;
    g.textAlign = links ? 'right' : 'left';
    g.fillText('Orion', m.x + (links ? -1 : 1) * 62, m.y + 6);
    g.restore();
    g.globalAlpha = 1;
  }

  maleSonne(sonne, unten) {
    const p = this.ort(sonne.alt, sonne.az), g = this.g, r = 34;
    this.schein(p.x, p.y, 300, mische(unten, [255, 220, 140], 0.5), 0.6 * weich(-12, 0, sonne.alt));
    if (sonne.alt < -4) return;
    g.save(); g.translate(p.x, p.y);
    for (let i = 0; i < 16; i++) { g.save(); g.rotate((i * Math.PI) / 8); g.fillStyle = i % 2 ? '#f4b32e' : '#e8772e'; g.beginPath(); g.moveTo(-7, -r + 2); g.lineTo(0, -r - (i % 2 ? 13 : 22)); g.lineTo(7, -r + 2); g.fill(); g.restore(); }
    g.fillStyle = '#ffce4f'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    g.strokeStyle = '#a8502a'; g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath(); g.arc(-11, -4, 4.4, Math.PI * 1.1, Math.PI * 1.9); g.moveTo(15.4, -4); g.arc(11, -4, 4.4, 0, 0); g.stroke();
    g.beginPath(); g.arc(11, -4, 4.4, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.arc(0, 4, 10, 0.25, Math.PI - 0.25); g.stroke();
    g.fillStyle = 'rgba(232,87,79,.45)'; for (const x of [-18, 18]) { g.beginPath(); g.arc(x, 6, 5, 0, 7); g.fill(); }
    g.restore();
  }

  maleMond(z, st, dunkel) {
    const g = this.g, { mond } = st;
    g.fillStyle = '#ffe6a0';
    for (const b of st.bahn) { g.globalAlpha = 0.08 + 0.2 * dunkel; g.beginPath(); g.arc(b.x, b.y, 1.8, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    if (mond.alt < -7) return;
    const p = this.ort(mond.alt, mond.az), r = this.mr;
    this.mondOrt = p;
    // Der Faden, an dem er im Papiertheater hängt
    g.globalAlpha = (0.25 + 0.6 * z.geteilt) * weich(-3, 3, mond.alt);
    g.strokeStyle = '#ffd97a'; g.lineWidth = 1.4 + 1.2 * z.geteilt;
    g.beginPath(); g.moveTo(p.x, this.y0); g.lineTo(p.x, p.y - r); g.stroke();
    g.globalAlpha = 1;
    this.schein(p.x, p.y, r * (3.6 + z.geteilt), [255, 232, 168], 0.2 + 0.42 * dunkel);
    if (z.geteilt > 0.01) {
      g.strokeStyle = rgb([255, 214, 110], 0.85 * z.geteilt); g.lineWidth = 2.4;
      const zahl = 24;
      for (let i = 0; i < zahl; i++) {
        const w = (i / zahl) * Math.PI * 2 + z.zeit * 0.06, a = r + 9, b = a + (i % 2 ? 6 : 13);
        g.beginPath(); g.moveTo(p.x + Math.cos(w) * a, p.y + Math.sin(w) * a); g.lineTo(p.x + Math.cos(w) * b, p.y + Math.sin(w) * b); g.stroke();
      }
    }
    g.save();
    g.translate(p.x, p.y);
    g.globalAlpha = 0.55 + 0.45 * dunkel;
    g.save(); g.rotate((mond.q - mond.achse) * R); g.drawImage(this.mond, -r, -r, r * 2, r * 2); g.restore();
    // Schattenrand der Phase
    g.rotate((mond.q - mond.chi) * R);              // helle Kante zeigt nach oben
    const k = 1 - 2 * mond.anteil;
    g.fillStyle = 'rgba(38,40,96,.62)';
    g.beginPath(); g.arc(0, 0, r + 0.5, 0, Math.PI); g.ellipse(0, 0, r + 0.5, Math.abs(k) * (r + 0.5), 0, Math.PI, k < 0 ? 0 : Math.PI * 2, k < 0); g.fill();
    g.restore();
  }

  maleRauch(t, licht) {
    const g = this.g, c = mische(licht, [255, 255, 255], 0.35);
    for (const [k, [x, y]] of this.art.rauch.entries()) {
      for (let i = 0; i < 8; i++) {
        const u = (t * 0.09 + i / 8 + k * 0.13) % 1;
        this.schein(x + Math.sin(u * 5 + k) * 9 + u * 26, y - u * 96, 13 + u * 26, c, 0.5 * Math.sin(u * Math.PI));
      }
    }
    g.globalAlpha = 1;
  }

  maleSpieler(p, z, n, dunkel) {
    const g = this.g;
    let auf = 1;
    if (p.ab === 'mitternacht') {
      this.da = klemme((this.da || 0) + (z.kind ? z.dt * 1.4 : -z.dt * 3));
      auf = this.da;
      if (auf <= 0) return;
      auf = 1 - Math.pow(1 - auf, 3) * Math.cos(auf * 7);
      g.globalCompositeOperation = 'lighter';
      this.schein(p.x + n * 11, p.y - 16, 100, [255, 208, 110], 0.7 * this.da * (0.3 + 0.7 * dunkel));
      g.globalCompositeOperation = 'source-over';
    }
    let hub = 0, kipp = p.still || p.ab ? 0 : Math.sin(z.zeit * 1.1 + p.phase) * 0.018, stauch = 1;
    const h = this.huepf[p.name];
    if (h !== undefined) {
      const u = (z.zeit - h) / 0.62;
      if (u >= 1 || u < 0) delete this.huepf[p.name];
      else { hub = Math.sin(u * Math.PI) * 36; kipp += Math.sin(u * Math.PI * 2) * 0.12; stauch = 1 + 0.1 * Math.sin(u * Math.PI * 2 + 0.6) * (1 - u); }
    }
    g.save();
    g.translate(p.x + n * 13, p.y - hub);
    g.rotate(kipp);
    g.scale(auf / stauch, auf * stauch);
    g.drawImage(p.getoent, -p.w / 2, -p.h * (1 - p.fuss), p.w, p.h);
    if (p.licht && dunkel > 0.1) { g.globalCompositeOperation = 'lighter'; this.schein(p.licht[0] * 0.8, p.licht[1] * 0.8, 46, [255, 178, 80], 0.75 * dunkel); }
    g.restore();
  }

  maleKaefer(z, dunkel) {
    if (dunkel < 0.4) return;
    const g = this.g;
    g.globalCompositeOperation = 'lighter';
    for (const k of this.kaefer) {
      const a = Math.max(0, Math.sin(z.zeit * k.v * 2 + k.p)) ** 3 * dunkel;
      if (a > 0.02) this.schein(k.x + Math.sin(z.zeit * k.v + k.p) * 24, k.y + Math.cos(z.zeit * k.v * 0.8 + k.p) * 16, 13, [205, 255, 120], a);
    }
    g.globalCompositeOperation = 'source-over';
  }

  maleSchnee(z, dunkel) {
    const g = this.g;
    g.fillStyle = '#fff';
    for (const f of this.schnee) {
      f.y += f.v * z.dt; f.x += (Math.sin(z.zeit * 0.7 + f.p) * 9 - 5) * z.dt;
      if (f.y > 646) { f.y = this.y0 - 8; f.x = this.zufall() * 1400; }
      if (f.x < -5) f.x += 1405;
      g.globalAlpha = 0.55 + 0.35 * dunkel;
      g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  }

  maleSchnuppen(dt) {
    const g = this.g;
    this.schnuppen = this.schnuppen.filter((q) => (q.t += dt) < 0.9);
    for (const q of this.schnuppen) {
      const u = q.t / 0.9, x = q.x + q.r * u * 230, y = q.y + u * 92, v = g.createLinearGradient(x, y, x - q.r * 110, y - 44);
      v.addColorStop(0, `rgba(255,248,214,${1 - u})`); v.addColorStop(1, 'rgba(255,248,214,0)');
      g.strokeStyle = v; g.lineWidth = 3.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - q.r * 110, y - 44); g.stroke();
      g.fillStyle = `rgba(255,252,232,${1 - u})`; this.zacke(x, y, 9);
    }
  }

  /* Feuerwerk */
  rakete(x, y) {
    if (this.raketen.length > 9) return;
    const farben = [[255, 70, 104], [255, 190, 50], [60, 214, 200], [255, 122, 40], [170, 104, 255], [120, 220, 90]];
    const q = this.zufall;
    this.raketen.push({ x: x + (q() - 0.5) * 60, y: 500, zx: x, zy: y, t: 0, d: 0.75 + q() * 0.3, c: farben[Math.floor(q() * farben.length)], c2: farben[Math.floor(q() * farben.length)], art: Math.floor(q() * 3) });
  }

  bewegeFeuerwerk(z) {
    const q = this.zufall, dt = z.dt;
    if (z.feuerwerk > 0 && q() < dt * 4.2 * z.feuerwerk) this.rakete(this.x0 + this.bw * (0.1 + q() * 0.8), this.y0 + 60 + q() * 180);
    this.raketen = this.raketen.filter((r) => {
      r.t += dt;
      if (r.t < r.d) return true;
      const zahl = 60;
      for (let i = 0; i < zahl; i++) {
        const w = (i / zahl) * Math.PI * 2 + q() * 0.08;
        const v = r.art === 0 ? 215 : r.art === 1 ? 80 + (i % 3) * 72 : 220 * (0.62 + 0.38 * Math.abs(Math.cos(w * 3)));
        this.funken.push({ x: r.zx, y: r.zy, vx: Math.cos(w) * v * (0.94 + q() * 0.12), vy: Math.sin(w) * v * (0.94 + q() * 0.12), t: 0, d: 1.1 + q() * 0.7, c: i % 2 ? r.c : r.c2 });
      }
      this.blitz = 1; this.blitzFarbe = r.c;
      this.knall?.();
      return false;
    });
    const reib = Math.exp(-dt * 1.5);
    this.funken = this.funken.filter((f) => {
      f.t += dt; f.vx *= reib; f.vy = f.vy * reib + 46 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
      return f.t < f.d;
    });
  }

  maleFeuerwerk() {
    const g = this.g;
    if (!this.raketen.length && !this.funken.length) return;
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const r of this.raketen) {
      const u = r.t / r.d, e = 1 - (1 - u) ** 2, x = r.x + (r.zx - r.x) * e, y = r.y + (r.zy - r.y) * e, k = Math.max(0, e - 0.09);
      g.strokeStyle = rgb([255, 214, 140], 0.8); g.lineWidth = 3;
      g.beginPath(); g.moveTo(r.x + (r.zx - r.x) * k, r.y + (r.zy - r.y) * k); g.lineTo(x, y); g.stroke();
    }
    for (const f of this.funken) {
      const a = 1 - (f.t / f.d) ** 2;
      g.strokeStyle = rgb(f.c, a); g.lineWidth = 3.4 * a + 0.8;
      g.beginPath(); g.moveTo(f.x - f.vx * 0.07, f.y - f.vy * 0.07); g.lineTo(f.x, f.y); g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
  }

  // Tippen: gibt zurück, was getroffen wurde
  tippe(px, py, zeit) {
    const x = this.x0 + (px * this.w) / this.s, y = this.y0 + (py * this.h) / this.s;
    for (const p of [...this.spieler].reverse()) {
      if (p.still || (p.ab && !(this.da > 0.5))) continue;
      const rand = 6;
      if (Math.abs(x - p.x) < p.w * 0.42 + rand && y < p.y + rand && y > p.y - p.h * (1 - p.fuss) - rand) { this.huepf[p.name] = zeit; return { wer: p.name, ton: p.ton }; }
    }
    const glocke = this.land === 'de' ? Math.abs(x - 370) < 44 && y > 150 && y < 516 : Math.abs(x - 900) < 96 && y > 270 && y < 520;
    if (glocke) return { wer: 'glocke' };
    if (y < HORIZONT - 10) {
      const dunkel = this.stand && this.stand.sonne.alt < -3;
      if (this.land === 'pe' && dunkel) { this.rakete(x, y); return { wer: 'rakete' }; }
      if (dunkel) { this.schnuppen.push({ x, y, t: 0, r: x > mitte ? -1 : 1 }); return { wer: 'schnuppe' }; }
    }
    return null;
  }
}
