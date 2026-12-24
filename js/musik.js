// "Stille Nacht" / "Noche de Paz" (Franz Xaver Gruber, 1818), live gespielt vom Browser.
// Deutschland spielt Spieluhr, Peru spielt Zampoña und Charango. Am Ende spielen beide zusammen.

const TON = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (name) => {
  const [, t, o] = /^([A-G])(\d)$/.exec(name);
  return 440 * 2 ** ((TON[t] - 9 + (Number(o) - 4) * 12) / 12);
};

// Note:Schläge im 3/4-Takt
const MELODIE = 'G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:5';
const ZWEITE = 'E4:1.5 F4:.5 E4:1 C4:3 E4:1.5 F4:.5 E4:1 C4:3 F4:2 F4:1 D4:3 E4:2 E4:1 E4:3 F4:2 F4:1 A4:1.5 G4:.5 F4:1 E4:1.5 F4:.5 E4:1 C4:3 F4:2 F4:1 A4:1.5 G4:.5 F4:1 E4:1.5 F4:.5 E4:1 C4:3 B4:2 B4:1 D5:1.5 B4:.5 G4:1 E4:3 G4:3 E4:1 E4:1 C4:1 E4:1.5 D4:.5 B3:1 C4:5';
const HARMONIE = 'C C C C G G C C F F C C F F C C G G C C C G C C'.split(' ');
const AKKORD = { C: ['C3', 'G3', 'C4', 'E4'], G: ['G3', 'B3', 'D4', 'F4'], F: ['F3', 'A3', 'C4', 'F4'] };

const lies = (text) => {
  let t = 0;
  return text.split(' ').map((n) => { const [ton, d] = n.split(':'); const e = { f: hz(ton), t, d: Number(d) }; t += e.d; return e; });
};
const NOTEN = { melodie: lies(MELODIE), zweite: lies(ZWEITE) };

export const SCHLAEGE = 72;
export const TEXT = {
  de: ['Stille Nacht, heilige Nacht!', 'Alles schläft, einsam wacht', 'nur das traute, hochheilige Paar.', 'Holder Knabe im lockigen Haar,', 'schlaf in himmlischer Ruh,', 'schlaf in himmlischer Ruh.'],
  es: ['¡Noche de paz, noche de amor!', 'Todo duerme en derredor.', 'Entre los astros que esparcen su luz,', 'bella, anunciando al niñito Jesús,', 'brilla la estrella de paz,', 'brilla la estrella de paz.'],
};

/* ---------- Instrumente ---------- */

function halle(ctx, sekunden = 2.6) {
  const n = Math.floor(ctx.sampleRate * sekunden), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
  const c = ctx.createConvolver(); c.buffer = b;
  return c;
}

function rauschen(ctx) {
  const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

// Gezupfte Saite nach Karplus und Strong. Der Ring ist nur in ganzen Schritten lang und die Mittelung
// verkürzt ihn um einen halben, deshalb wird die Saite über die Abspielgeschwindigkeit nachgestimmt.
function saite(ctx, f) {
  const sr = ctx.sampleRate, p = Math.max(2, Math.round(sr / f + 0.5)), n = Math.floor(sr * 1.5), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
  const ring = new Float32Array(p);
  let alt = 0;
  for (let i = 0; i < p; i++) { const r = Math.random() * 2 - 1; ring[i] = (r + alt) / 2; alt = r; }
  for (let i = 0, k = 0; i < n; i++) { const m = (k + 1) % p; d[i] = ring[k]; ring[k] = 0.4975 * (ring[k] + ring[m]); k = m; }
  return { b, stimmung: (f * (p - 0.5)) / sr };
}

export class Kapelle {
  constructor(ctx) {
    this.ctx = ctx;
    this.haupt = ctx.createGain();
    this.haupt.gain.value = 0.9;
    const presse = ctx.createDynamicsCompressor();
    presse.threshold.value = -14; presse.ratio.value = 3;
    this.haupt.connect(presse).connect(ctx.destination);
    const raum = halle(ctx), nass = ctx.createGain();
    nass.gain.value = 0.55;
    raum.connect(nass).connect(this.haupt);
    this.stimme = {};
    for (const [name, pan] of [['de', -0.25], ['pe', 0.25]]) {
      const g = ctx.createGain(), s = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
      if (s.pan) s.pan.value = pan;
      g.connect(s); s.connect(this.haupt); s.connect(raum);
      this.stimme[name] = g;
    }
    this.luft = rauschen(ctx);
    this.saiten = new Map();
  }

  spieluhr(f, t, laut = 0.2, ziel = this.stimme.de) {
    const { ctx } = this;
    for (const [m, a, d] of [[1, 1, 1.9], [2, 0.3, 1.1], [3.01, 0.13, 0.6], [5.42, 0.09, 0.22]]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f * m;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(laut * a, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(ziel);
      o.start(t); o.stop(t + d + 0.05);
    }
  }

  zampona(f, t, dauer, laut = 0.2) {
    const { ctx } = this, ziel = this.stimme.pe, ende = t + dauer;
    const h = ctx.createGain();
    h.gain.setValueAtTime(0.0001, t);
    h.gain.linearRampToValueAtTime(laut, t + 0.07);
    h.gain.setValueAtTime(laut * 0.88, Math.max(t + 0.08, ende - 0.12));
    h.gain.linearRampToValueAtTime(0.0001, ende + 0.06);
    h.connect(ziel);
    const vib = ctx.createOscillator(), tiefe = ctx.createGain();
    vib.frequency.value = 4.8;
    tiefe.gain.setValueAtTime(0, t); tiefe.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.6, dauer));
    vib.connect(tiefe); vib.start(t); vib.stop(ende + 0.1);
    for (const [m, a] of [[1, 1], [2, 0.09], [3, 0.16], [5, 0.03]]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(f * m * 0.985, t); o.frequency.linearRampToValueAtTime(f * m, t + 0.06);
      tiefe.connect(o.frequency);
      g.gain.value = a;
      o.connect(g).connect(h); o.start(t); o.stop(ende + 0.1);
    }
    // Atem
    const l = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
    l.buffer = this.luft; l.loop = true;
    b.type = 'bandpass'; b.frequency.value = f * 2; b.Q.value = 2.4;
    g.gain.setValueAtTime(laut * 1.5, t); g.gain.exponentialRampToValueAtTime(laut * 0.35, t + 0.12); g.gain.linearRampToValueAtTime(0.0001, ende + 0.05);
    l.connect(b).connect(g).connect(ziel); l.start(t, (f * 7) % 1.5); l.stop(ende + 0.1);
  }

  charango(f, t, laut = 0.2) {
    const { ctx } = this;
    if (!this.saiten.has(f)) this.saiten.set(f, saite(ctx, f));
    // Doppelchörig: zwei Saiten, leicht verstimmt
    for (const [v, dt] of [[0.9988, 0], [1.0012, 0.012]]) {
      const q = ctx.createBufferSource(), g = ctx.createGain();
      q.buffer = this.saiten.get(f).b; q.playbackRate.value = v * this.saiten.get(f).stimmung;
      g.gain.value = laut * 0.6;
      q.connect(g).connect(this.stimme.pe);
      q.start(t + dt);
    }
  }

  glocke(t = this.ctx.currentTime, tief = 1) {
    for (const [f, a, d] of [[220, 0.2, 4], [440, 0.16, 3], [523, 0.1, 2.4], [660, 0.08, 1.6], [1108, 0.05, 0.9]]) {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.frequency.value = f * tief;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(a * 0.6, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(this.stimme.de); o.start(t); o.stop(t + d);
    }
  }

  knall(t = this.ctx.currentTime) {
    const q = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    q.buffer = this.luft; f.type = 'lowpass';
    f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(90, t + 0.5);
    g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    q.connect(f).connect(g).connect(this.stimme.pe); q.start(t, Math.random()); q.stop(t + 0.8);
  }

  // Eine Strophe ab Zeitpunkt t0. wer: 'de', 'pe' oder 'beide'. Gibt die Dauer in Sekunden zurück.
  strophe(t0, wer, bpm = 88) {
    const s = 60 / bpm, menschlich = () => (Math.random() - 0.5) * 0.014;
    const de = wer !== 'pe', pe = wer !== 'de';
    if (de) {
      for (const n of NOTEN.melodie) this.spieluhr(n.f * 2, t0 + n.t * s + menschlich(), 0.17);
      HARMONIE.forEach((h, takt) => {
        const a = AKKORD[h];
        [[0, a[0], 0.075], [1, a[2], 0.05], [2, a[3], 0.05]].forEach(([k, ton, l]) => this.spieluhr(hz(ton) * 2, t0 + (takt * 3 + k) * s + menschlich(), pe ? l * 0.7 : l));
      });
    }
    if (pe) {
      for (const n of NOTEN[de ? 'zweite' : 'melodie']) this.zampona(n.f, t0 + n.t * s + menschlich(), n.d * s * 0.93, de ? 0.13 : 0.17);
      if (!de) for (const n of NOTEN.zweite.filter((x) => x.t >= 36)) this.zampona(n.f, t0 + n.t * s + menschlich(), n.d * s * 0.93, 0.08);
      HARMONIE.forEach((h, takt) => {
        const a = AKKORD[h].map((x) => hz(x) * 2), b = t0 + takt * 3 * s;
        a.forEach((f, i) => this.charango(f / (i ? 1 : 2), b + i * 0.022 + menschlich(), 0.17));
        [[1, a[2]], [1.5, a[1]], [2, a[3]], [2.5, a[2]]].forEach(([k, f]) => this.charango(f, b + k * s + menschlich(), 0.12));
      });
    }
    return SCHLAEGE * s;
  }
}

/* ---------- Spielplan im Browser ---------- */

const FOLGE = ['de', 'pe', 'beide'];

export class Musik {
  constructor() { this.an = false; }

  wecke() {
    if (this.kapelle) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.kapelle = new Kapelle(this.ctx);
    return true;
  }

  start() {
    if (!this.wecke()) return;
    this.ctx.resume?.();
    this.an = true;
    this.kapelle.haupt.gain.setTargetAtTime(0.9, this.ctx.currentTime, 0.15);
    if (!this.plan) { this.k = 0; this.plan = []; this.naechste = this.ctx.currentTime + 1.4; }
    this.takt();
  }

  stopp() {
    if (!this.an) return;
    this.an = false;
    this.kapelle.haupt.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12);
    clearTimeout(this.uhr);
    this.uhr = setTimeout(() => { if (!this.an) this.ctx.suspend?.(); }, 700);
  }

  takt() {
    clearTimeout(this.uhr);
    if (!this.an) return;
    if (this.ctx.currentTime > this.naechste - 2) {
      const wer = FOLGE[this.k % 3], d = this.kapelle.strophe(this.naechste, wer);
      this.plan.push({ wer, t: this.naechste, s: d / SCHLAEGE });
      this.plan = this.plan.slice(-2);
      this.naechste += d + (this.k % 3 === 2 ? 5 : 1.2);
      this.k++;
    }
    this.uhr = setTimeout(() => this.takt(), 500);
  }

  // Welche Zeile gerade klingt und wer sie singt
  zeile() {
    if (!this.an || !this.plan) return null;
    const t = this.ctx.currentTime;
    const p = this.plan.find((q) => t >= q.t && t < q.t + q.s * SCHLAEGE);
    if (!p) return null;
    const i = Math.min(5, Math.floor((t - p.t) / p.s / 12));
    return { wer: p.wer, i };
  }

  // Jede Figur hat ihren Ton (Pentatonik, passt immer zum Lied)
  figur(land, ton) {
    if (!this.kapelle || !this.an) return;
    const f = hz(['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5'][ton || 0]);
    if (land === 'de') this.kapelle.spieluhr(f * 2, this.ctx.currentTime, 0.16);
    else this.kapelle.charango(f, this.ctx.currentTime, 0.45);
  }
}

export { NOTEN };
