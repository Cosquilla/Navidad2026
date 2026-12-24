// Kerzen reisen im Link. Kein Server, keine Datenbank: Namen und Grüße stehen hinter dem #,
// und dieser Teil einer Adresse wird vom Browser nie an einen Server geschickt.

const FELD = '\u001f', SATZ = '\u001e';
export const HOECHSTENS = 30;
export const NAME_MAX = 24;
export const GRUSS_MAX = 140;
const ORTE = ['de', 'pe', 'xx'];
const SPEICHER = 'derselbe-mond-kerzen-2026';

// Alles, was aus einem Link kommt, ist fremder Text: Steuerzeichen raus, Länge begrenzen.
const sauber = (t, max) => Array.from(String(t).replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, max).join('');

function pruefe(k) {
  if (!k || !/^[a-z0-9]{4,8}$/.test(k.id)) return null;
  const name = sauber(k.name, NAME_MAX);
  if (!name) return null;
  return { id: k.id, ort: ORTE.includes(k.ort) ? k.ort : 'xx', name, gruss: sauber(k.gruss || '', GRUSS_MAX) };
}

export function verpacke(kerzen) {
  const text = kerzen.map((k) => [k.id, k.ort, k.name, k.gruss].join(FELD)).join(SATZ);
  const bytes = new TextEncoder().encode(text);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function entpacke(code) {
  try {
    const s = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const text = new TextDecoder().decode(Uint8Array.from(s, (c) => c.charCodeAt(0)));
    return text.split(SATZ).slice(0, HOECHSTENS).map((r) => { const [id, ort, name, gruss] = r.split(FELD); return pruefe({ id, ort, name, gruss }); }).filter(Boolean);
  } catch { return []; }
}

export function vereine(...listen) {
  const alle = new Map();
  for (const l of listen) for (const k of l) if (!alle.has(k.id)) alle.set(k.id, k);
  return [...alle.values()].slice(0, HOECHSTENS);
}

export function neueKerze(name, gruss, ort) {
  const z = crypto.getRandomValues(new Uint8Array(5));
  return pruefe({ id: Array.from(z, (b) => (b % 36).toString(36)).join(''), ort, name, gruss });
}

export function ausLink(hash = location.hash) {
  const m = /^#k=([A-Za-z0-9_-]+)$/.exec(hash);
  return m ? entpacke(m[1]) : [];
}

export function gemerkt() {
  try { return (JSON.parse(localStorage.getItem(SPEICHER)) || []).map(pruefe).filter(Boolean); } catch { return []; }
}

export function merke(kerzen) {
  try { localStorage.setItem(SPEICHER, JSON.stringify(kerzen)); } catch { /* privates Fenster: dann eben nicht */ }
}

export const link = (kerzen) => `${location.origin}${location.pathname}${kerzen.length ? `#k=${verpacke(kerzen)}` : ''}`;
