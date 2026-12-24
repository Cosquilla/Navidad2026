import { Buehne } from './buehne.js';
import { Musik, TEXT } from './musik.js';
import { sichtbar, schnitt, mondAm } from './himmel.js';
import { giebel, ranke, strauss, BOGEN } from './zier.js';
import { VON, BIS, MITTERNACHT_PE, ZONE, ORTE, SZENEN } from './orte.js';
import * as K from './kerzen.js';

const $ = (s, w = document) => w.querySelector(s);
const STUNDE = 3600000;
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const klemme = (v, a, b) => Math.min(b, Math.max(a, v));
const laender = ['de', 'pe'];

/* ---------- Schreinerei ---------- */

$('.bogen').innerHTML = giebel();
$('.links .oben').innerHTML = ranke('de');
$('.links .unten').innerHTML = strauss('de');
$('.rechts .oben').innerHTML = ranke('pe');
$('.rechts .unten').innerHTML = strauss('pe');
document.documentElement.style.setProperty('--mond', `url("${new URL('../bilder/tuermond.svg', import.meta.url).href}")`);

/* ---------- Zustand ---------- */

const jetzt = () => Date.now();
const imAbend = (t) => t >= VON && t <= BIS;
const z = {
  ms: jetzt(),
  art: 'live',                       // live, lauf (Zeitraffer), hand (Regler), anlauf (Einspielen bis jetzt)
  ort: {},
};
const uhr = Object.fromEntries(laender.map((l) => [l, new Intl.DateTimeFormat('de-DE', { timeZone: ZONE[l], hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })]));
const lies = (s) => { try { return localStorage.getItem(s); } catch { return null; } };
const liste = (s) => { try { return JSON.parse(lies(s)) || []; } catch { return []; } };
const schreib = (s, w) => { try { localStorage.setItem(s, w); } catch { /* dann eben ohne Gedächtnis */ } };

const buehne = Object.fromEntries(laender.map((l) => [l, new Buehne($(`#stock-${l} canvas`), l)]));
const musik = new Musik();
buehne.pe.knall = () => { if (musik.an) musik.kapelle.knall(); };

/* ---------- Orte ---------- */

const ortsname = { de: { es: { Köln: 'Colonia', München: 'Múnich', Hamburg: 'Hamburgo', Berlin: 'Berlín', Frankfurt: 'Fráncfort', Hannover: 'Hanóver', Nürnberg: 'Núremberg', Dresden: 'Dresde' } }, pe: { es: {} } };
for (const l of laender) {
  const wahl = $(`#ort-${l}`);
  for (const [name] of ORTE[l]) wahl.add(new Option(name, name));
  const gemerkt = lies(`derselbe-mond-ort-${l}`);
  wahl.value = ORTE[l].some(([n]) => n === gemerkt) ? gemerkt : { de: 'Berlin', pe: 'Lima' }[l];
  const setze = () => {
    const [name, lat, lon] = ORTE[l].find(([n]) => n === wahl.value);
    z.ort[l] = { name, lat, lon };
  };
  setze();
  wahl.addEventListener('change', () => { setze(); schreib(`derselbe-mond-ort-${l}`, wahl.value); ortsWechsel(); });
}

/* ---------- Wann sieht wer den Mond? ---------- */

let fenster;   // Sichtbarkeiten rund um die Heilige Nacht
function ortsWechsel() {
  const von = VON - 40 * STUNDE, bis = BIS + 72 * STUNDE;
  const teil = Object.fromEntries(laender.map((l) => [l, sichtbar('mond', z.ort[l], von, bis)]));
  fenster = { ...teil, beide: schnitt(teil.de, teil.pe), sonne: Object.fromEntries(laender.map((l) => [l, sichtbar('sonne', z.ort[l], VON, BIS)])) };
  zeichneSkala();
  schreibeTafeln();
  letzteMinute = null;
}

// Außerhalb des vorberechneten Bereichs (also nach Weihnachten) frisch rechnen
function fensterUm(ms) {
  if (ms > VON - 30 * STUNDE && ms < BIS + 40 * STUNDE) return fenster;
  const [de, pe] = laender.map((l) => sichtbar('mond', z.ort[l], ms - 14 * STUNDE, ms + 40 * STUNDE));
  return { de, pe, beide: schnitt(de, pe) };
}

const dauer = (ms) => { const m = Math.max(1, Math.round(ms / 60000)); return [m >= 60 && `${Math.floor(m / 60)} h`, m % 60 && `${m % 60} min`].filter(Boolean).join(' '); };
const drin = (liste, t) => liste.find(([a, b]) => t >= a && t < b);

function standText(t) {
  const { beide } = fensterUm(t);
  if (drin(beide, t)) return { zusammen: true, de: 'Jetzt sehen beide denselben Mond.', es: 'Ahora los dos ven la misma luna.' };
  const naechste = beide.find(([a]) => a > t);
  if (!naechste) return { de: 'Der Mond macht Pause.', es: 'La luna descansa.' };
  const rest = dauer(naechste[0] - t);
  return { de: `In ${rest} sehen beide denselben Mond.`, es: `En ${rest} los dos verán la misma luna.` };
}

const RICHTUNG = { de: ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'], es: ['el norte', 'el noreste', 'el este', 'el sureste', 'el sur', 'el suroeste', 'el oeste', 'el noroeste'] };

function schreibeTafeln() {
  const heute = fenster.beide.find(([, b]) => b > MITTERNACHT_PE - 2 * STUNDE) || fenster.beide[0];
  for (const e of document.querySelectorAll('[data-ort]')) {
    const l = e.dataset.ort, n = z.ort[l].name;
    e.textContent = e.closest('[lang]').lang === 'es' ? ortsname[l].es[n] || n : n;
  }
  for (const e of document.querySelectorAll('[data-fenster]')) {
    const l = e.dataset.fenster, es = e.closest('[lang]').lang === 'es';
    const [a, b] = heute.map((t) => uhr[l].format(t));
    e.textContent = es ? `de ${a} a ${b}` : `${a} bis ${b} Uhr`;
  }
  const m = laender.map((l) => mondAm(MITTERNACHT_PE, z.ort[l]));
  const wohin = (k, s) => RICHTUNG[s][Math.round(m[k].az / 45) % 8];
  $('[data-blick="de"]').textContent = `Der Mond steht dann in ${z.ort.de.name} im ${wohin(0, 'de')}, ${Math.round(m[0].alt)}° hoch, und in ${z.ort.pe.name} im ${wohin(1, 'de')}, ${Math.round(m[1].alt)}° hoch.`;
  $('[data-blick="es"]').textContent = `En ${z.ort.pe.name} estará hacia ${wohin(1, 'es')}, a ${Math.round(m[1].alt)}° de altura; en ${ortsname.de.es[z.ort.de.name] || z.ort.de.name}, hacia ${wohin(0, 'es')}, a ${Math.round(m[0].alt)}°.`;
}

/* ---------- Zeitleiste: zwei Uhren, eine Nacht ---------- */

const regler = $('#regler');
function zeichneSkala() {
  const svg = $('#skala'), w = svg.clientWidth || 260;
  svg.setAttribute('viewBox', `0 0 ${w} 54`);
  const x = (t) => (klemme((t - VON) / (BIS - VON), 0, 1) * w).toFixed(1);
  const band = (liste, y, h, farbe) => liste.filter(([a, b]) => b > VON && a < BIS).map(([a, b]) => `<rect x="${x(a)}" y="${y}" width="${Math.max(0, x(b) - x(a)).toFixed(1)}" height="${h}" rx="3" fill="${farbe}"/>`).join('');
  let s = `<rect x="0" y="19" width="${w}" height="16" rx="4" fill="#0f1842"/>`;
  s += band(fenster.sonne.de, 20.5, 5.5, '#5d8fd0') + band(fenster.sonne.pe, 28, 5.5, '#e8923f');
  s += band(fenster.de, 20.5, 5.5, '#cfd8f8') + band(fenster.pe, 28, 5.5, '#cfd8f8');
  s += band(fenster.beide, 19, 16, '#ffd35c');
  const schritt = w < 330 ? 6 : 3;
  for (let h = 0; h <= 24; h += schritt) {
    const t = VON + h * STUNDE, X = klemme(x(t), 7, w - 7), de = (12 + h) % 24, pe = (6 + h) % 24;
    s += `<path d="M${x(t)} 15.5v3M${x(t)} 35.5v3" stroke="#8a98d6" stroke-width="1.2"/><text x="${X}" y="12"${de ? '' : ' class="mn"'}>${de}</text><text x="${X}" y="50"${pe ? '' : ' class="mn"'}>${pe}</text>`;
  }
  svg.innerHTML = s;
}

regler.addEventListener('input', () => { z.art = 'hand'; z.ms = VON + Number(regler.value) * 60000; knoepfe(); });
$('#jetzt').addEventListener('click', () => { z.art = 'live'; knoepfe(); });
$('#lauf').addEventListener('click', () => {
  if (z.art === 'lauf') z.art = 'hand';
  else { z.art = 'lauf'; if (z.ms >= BIS - 60000 || z.ms < VON) z.ms = VON; }
  knoepfe();
});
function knoepfe() {
  $('#lauf').setAttribute('aria-pressed', z.art === 'lauf');
  $('#jetzt').setAttribute('aria-pressed', z.art === 'live' || z.art === 'anlauf');
}

/* ---------- Der Lauf der Zeit ---------- */

const rampe = (h, a, b, c, d) => klemme(Math.min((h - a) / (b - a), (d - h) / (d - c)), 0, 1);
const stundeIn = (l, ms) => { const [h, m] = uhr[l].format(ms).split(':').map(Number); return h + m / 60; };
function fensterlicht(l, h) {
  return l === 'de'
    ? Math.max(rampe(h < 12 ? h + 24 : h, 15, 16, 24.2, 25), rampe(h, 6.2, 6.8, 9, 9.6))
    : Math.max(rampe(h < 12 ? h + 24 : h, 17.2, 18, 26.8, 27.8), rampe(h, 4.8, 5.2, 6.4, 7));
}
function feuerwerk(ms) {
  const m = (ms - MITTERNACHT_PE) / 60000;
  return m < -0.5 || m > 50 ? 0 : m < 22 ? 1 : 0.3;
}
function szene(l, ms) {
  const tag0 = l === 'de' ? Date.UTC(2026, 11, 23, 23) : Date.UTC(2026, 11, 24, 5);
  const h = (ms - tag0) / STUNDE;
  let s = SZENEN[l][0];
  for (const e of SZENEN[l]) if (h >= e[0]) s = e;
  return s;
}

let letzteMinute = null, letzteSzene = {};
function beschrifte() {
  const minute = Math.floor(z.ms / 60000);
  if (minute === letzteMinute) return;
  letzteMinute = minute;
  for (const l of laender) {
    $(`#zeit-${l}`).textContent = uhr[l].format(z.ms);
    const s = szene(l, z.ms);
    if (letzteSzene[l] !== s) { letzteSzene[l] = s; $(`#szene-${l} [lang=de]`).textContent = s[1]; $(`#szene-${l} [lang=es]`).textContent = s[2]; }
  }
  const st = standText(z.ms);
  $('.stand [lang=de]').textContent = st.de;
  $('.stand [lang=es]').textContent = st.es;
  $('.mitte').classList.toggle('zusammen', !!st.zusammen);
  z.zusammen = !!st.zusammen;
  regler.value = klemme((z.ms - VON) / 60000, 0, 1440);
  regler.setAttribute('aria-valuetext', `Deutschland ${uhr.de.format(z.ms)}, Perú ${uhr.pe.format(z.ms)}`);
}

let geteilt = 0, zeit = 0, letzter = 0, neigung = 0, ziel = null, anlauf = null;
let bereit = false, letzteZeile = '';

function schritt(dt) {
  zeit += dt;
  if (z.art === 'live') z.ms = jetzt();
  else if (z.art === 'lauf') {
    // Rund eine Minute für die ganze Nacht, aber um Mitternacht in Peru bleibt die Zeit fast stehen
    const m = (z.ms - MITTERNACHT_PE) / 60000;
    const tempo = m > -12 && m < 24 ? 190 : 1300;
    z.ms = Math.min(BIS, z.ms + dt * 1000 * tempo);
    if (z.ms >= BIS) { z.art = 'hand'; knoepfe(); }
  } else if (z.art === 'anlauf') {
    anlauf.t += dt;
    const u = klemme(anlauf.t / anlauf.d, 0, 1), e = u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2;
    z.ms = anlauf.von + (jetzt() - anlauf.von) * e;
    if (u >= 1) { z.art = 'live'; knoepfe(); }
  }
  beschrifte();
  geteilt += ((z.zusammen ? 1 : 0) - geteilt) * Math.min(1, dt * 2.5);
  const n = ziel === null ? (ruhig ? 0 : Math.sin(zeit * 0.28) * 0.6) : ziel;
  neigung += (n - neigung) * Math.min(1, dt * 4);
  for (const l of laender) {
    const b = buehne[l];
    b.neigung = neigung;
    b.zeichne({
      ms: z.ms, ort: z.ort[l], zeit: ruhig ? 0 : zeit, dt: ruhig ? 0.0001 : dt,
      fenster: fensterlicht(l, stundeIn(l, z.ms)), geteilt,
      feuerwerk: l === 'pe' && !ruhig ? feuerwerk(z.ms) : 0,
      kind: z.ms >= MITTERNACHT_PE,
    });
  }
}

// Beide Sprachen stehen im Giebel; hell leuchtet, wer gerade singt
function lieder() {
  const t = musik.zeile(), k = t ? `${t.wer}${t.i}` : '';
  if (k === letzteZeile) return;
  letzteZeile = k;
  $('.giebel').classList.toggle('singend', !!t);
  if (!t) return;
  for (const s of ['de', 'es']) {
    const e = $(`.lied [lang=${s}]`);
    e.textContent = TEXT[s][t.i];
    e.classList.toggle('singt', t.wer === 'beide' || t.wer === (s === 'de' ? 'de' : 'pe'));
  }
}

function bild(t) {
  requestAnimationFrame(bild);
  if (!bereit || document.hidden) { letzter = t; return; }
  // Hinter geschlossenen Türen reicht ein Bild ab und zu
  if (document.body.dataset.zustand === 'zu' && t - letzter < 900 && letzter) return;
  const dt = klemme((t - letzter) / 1000, 0.001, 0.05);
  letzter = t;
  schritt(dt);
  lieder();
}

/* ---------- Türen ---------- */

// Was hinter den Türen liegt, ist auch für Tastatur und Vorleser erst danach erreichbar
const innen = document.querySelectorAll('.stock, .mitte');
for (const e of innen) e.inert = true;

function oeffne(mitMusik = true, tastatur = false) {
  if (document.body.dataset.zustand !== 'zu') return;
  document.body.dataset.zustand = 'auf';
  if (mitMusik) { musik.start(); tonKnopf(); }
  const t = jetzt();
  if (!ruhig && imAbend(t) && t - VON > STUNDE) { anlauf = { von: Math.max(VON, t - 8 * STUNDE), t: -1.1, d: 5 }; z.art = 'anlauf'; }
  else if (!ruhig && t > BIS) { z.ms = VON + 3 * STUNDE; z.art = 'lauf'; }
  knoepfe();
  for (const e of innen) e.inert = false;
  setTimeout(() => { document.body.dataset.zustand = 'offen'; if (tastatur) $('#lauf').focus({ preventScroll: true }); }, ruhig ? 450 : 2200);
  const mitgereist = kerzen.filter((k) => !vorher.has(k.id)).length;
  if (mitgereist) setTimeout(() => blase(mitgereist === 1 ? 'Eine Kerze ist mitgereist' : `${mitgereist} Kerzen sind mitgereist`, mitgereist === 1 ? 'Una vela llegó con el enlace' : `${mitgereist} velas llegaron con el enlace`, 5000), 2600);
}
$('#tueren').addEventListener('click', (e) => oeffne(true, e.detail === 0));

/* ---------- Berühren ---------- */

for (const l of laender) {
  const c = buehne[l].c;
  c.addEventListener('pointerdown', (e) => {
    const r = c.getBoundingClientRect();
    const was = buehne[l].tippe((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, zeit);
    if (!was) return;
    if (was.wer === 'glocke') { if (musik.an) musik.kapelle.glocke(undefined, l === 'de' ? 1 : 1.5); }
    else if (was.ton !== undefined) musik.figur(l, was.ton);
    else if (was.wer === 'schnuppe') musik.figur('de', 7);
  });
}
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') ziel = (e.clientX / innerWidth - 0.5) * -2; }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { ziel = null; });

/* ---------- Musik ---------- */

const tonKnopf = () => $('#ton').setAttribute('aria-pressed', musik.an);
$('#ton').addEventListener('click', () => { if (musik.an) musik.stopp(); else musik.start(); tonKnopf(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden && musik.an) { musik.pausiert = true; musik.stopp(); } else if (!document.hidden && musik.pausiert) { musik.pausiert = false; musik.start(); }
  tonKnopf();
});

/* ---------- Kerzen ---------- */

const START = [
  { id: 'start-de', ort: 'de', name: 'Deutschland', gruss: 'Frohe Weihnachten!' },
  { id: 'start-pe', ort: 'pe', name: 'Perú', gruss: '¡Feliz Navidad!' },
];
const meine = new Set(liste('derselbe-mond-meine'));
const weg = new Set(liste('derselbe-mond-weg'));
const vorher = new Set([...K.gemerkt().map((k) => k.id), ...meine]);
let kerzen = K.vereine(K.ausLink(), K.gemerkt()).filter((k) => !weg.has(k.id));

function sichere() {
  K.merke(kerzen);
  schreib('derselbe-mond-meine', JSON.stringify([...meine]));
  schreib('derselbe-mond-weg', JSON.stringify([...weg]));
  history.replaceState(null, '', K.link(kerzen));
}

function stelleKerzen(neu) {
  const alle = [START[0], ...kerzen, START[1]], feld = $('.kerzen');
  feld.replaceChildren(...alle.map((k, i) => {
    // Gleichmäßig auf den Bogen, bei wenigen Kerzen näher an der Mitte
    const spanne = Math.min(0.8, 0.16 + alle.length * 0.075), t = 0.5 - spanne / 2 + spanne * (alle.length > 1 ? i / (alle.length - 1) : 0.5);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `kerze ${k.ort}${neu === k.id ? ' neu' : ''}`;
    b.style.cssText = `left:${(BOGEN.x(t) / BOGEN.w) * 100}%;top:${((BOGEN.y(t) - 5) / BOGEN.h) * 100}%;--n:${i}`;
    b.setAttribute('aria-label', `${k.name}: ${k.gruss || 'Kerze · Vela'}`);
    b.append(document.createElement('i'));
    b.addEventListener('click', () => blase(k.name, k.gruss, 6000));
    return b;
  }));
}

let blasenUhr;
function blase(titel, text, ms) {
  const e = $('.gruss'), b = document.createElement('b');
  b.textContent = titel;
  e.replaceChildren(b, text || '');
  e.hidden = false;
  clearTimeout(blasenUhr);
  blasenUhr = setTimeout(() => { e.hidden = true; }, ms);
}
$('.gruss').addEventListener('click', () => { $('.gruss').hidden = true; });

const dialog = $('#dialog'), neu = $('#neu'), weiter = $('#weiter');
function zeigeDialog(teilen) {
  $('#liste').replaceChildren(...kerzen.map((k) => {
    const li = document.createElement('li'), b = document.createElement('b');
    li.className = k.ort;
    b.textContent = k.name;
    li.append(b, k.gruss);
    if (meine.has(k.id)) {
      const x = document.createElement('button');
      x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', `${k.name}: löschen · borrar`);
      x.addEventListener('click', () => { kerzen = kerzen.filter((q) => q.id !== k.id); weg.add(k.id); meine.delete(k.id); sichere(); stelleKerzen(); zeigeDialog(kerzen.length > 0 && !weiter.hidden); });
      li.append(x);
    }
    return li;
  }));
  const voll = kerzen.length >= K.HOECHSTENS;
  neu.hidden = teilen || voll;
  weiter.hidden = !(teilen || voll);
  $('#nochmal').hidden = voll;
  if (!dialog.open) dialog.showModal();
}
$('#kerze-an').addEventListener('click', () => zeigeDialog(false));
$('#nochmal').addEventListener('click', () => { zeigeDialog(false); neu.elements.name.focus(); });
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

neu.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = new FormData(neu), k = K.neueKerze(d.get('name'), d.get('gruss'), d.get('ort'));
  if (!k) { neu.elements.name.value = ''; neu.elements.name.reportValidity(); return; }
  meine.add(k.id);
  kerzen = [...kerzen, k];
  neu.elements.name.value = ''; neu.elements.gruss.value = '';
  sichere(); stelleKerzen(k.id); zeigeDialog(true);
  musik.figur(k.ort === 'pe' ? 'pe' : 'de', 5);
});

$('#teilen').addEventListener('click', async () => {
  const url = K.link(kerzen), text = 'Derselbe Mond · La misma luna';
  if (navigator.share) {
    try { await navigator.share({ title: text, text, url }); return; } catch (f) { if (f.name === 'AbortError') return; }
  }
  const knopf = $('#teilen'), alt = [...knopf.childNodes];
  try { await navigator.clipboard.writeText(url); knopf.textContent = 'Kopiert · Copiado'; } catch { prompt('Link · Enlace', url); return; }
  setTimeout(() => knopf.replaceChildren(...alt), 2200);
});

// Wer schon Kerzen hat und einen neuen Link bekommt, sieht danach beide
addEventListener('hashchange', () => { kerzen = K.vereine(kerzen, K.ausLink()).filter((k) => !weg.has(k.id)); sichere(); stelleKerzen(); });

/* ---------- Los ---------- */

// In einem fremden Rahmen reisen Kerzen nicht im Link mit, dann steht dort nur der Weihnachtsgruß
if (self !== top) { $('#kerze-an').hidden = true; $('.wunsch').hidden = false; }

if (kerzen.length) sichere();
stelleKerzen();
ortsWechsel();
knoepfe();
beschrifte();

const miss = new ResizeObserver((e) => {
  for (const { target, contentRect: r } of e) {
    if (target.id === 'skala') zeichneSkala();
    else buehne[target.closest('#stock-de') ? 'de' : 'pe'].groesse(r.width, r.height);
  }
});
for (const l of laender) miss.observe($(`#stock-${l} .bild`));
miss.observe($('#skala'));

await Promise.all(laender.map((l) => buehne[l].lade()));
bereit = true;
requestAnimationFrame(bild);

export { z, buehne, schritt, oeffne, musik, stelleKerzen };
