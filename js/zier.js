// Bemalung des Kastens: Blumen, wie sie auf Retablos aus Ayacucho und auf bayerischen Bauernschränken wachsen.
import { F, blume } from './kunst.js';

const blattgruen = ['#6fbf83', '#3f9a62', '#8fd09a'];
const blaettchen = (x, y, d, l, f = 0) => `<path d="M0 0C${l * 0.34} ${-l * 0.25} ${l * 0.34} ${-l * 0.75} 0 ${-l}C${-l * 0.34} ${-l * 0.75} ${-l * 0.34} ${-l * 0.25} 0 0Z" fill="${blattgruen[f % 3]}" transform="translate(${x} ${y}) rotate(${d})"/><path d="M0 -3V${-l * 0.8}" stroke="#fff" stroke-opacity=".4" stroke-width="1.6" stroke-linecap="round" transform="translate(${x} ${y}) rotate(${d})"/>`;
const stiel = (d) => `<path d="${d}" fill="none" stroke="#6fbf83" stroke-width="5" stroke-linecap="round"/>`;
const tulpe = (x, y, d, s, a, b) => `<g transform="translate(${x} ${y}) rotate(${d}) scale(${s})"><path d="M-22 6C-30 -20 -24 -36 -18 -46L-8 -30L0 -52L8 -30L18 -46C24 -36 30 -20 22 6Q0 20 -22 6Z" fill="${a}"/><path d="M-9 8C-14 -10 -8 -24 0 -36C8 -24 14 -10 9 8Q0 14 -9 8Z" fill="${b}"/><circle cy="-6" r="3.4" fill="#fff"/></g>`;
const rose = (x, y, r, a, b) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((w) => `<circle cy="${-r * 0.5}" r="${r * 0.56}" fill="${a}" transform="rotate(${w})"/>`).join('')}<circle r="${r * 0.58}" fill="${b}"/><path d="M${-r * 0.3} ${r * 0.05}A${r * 0.3} ${r * 0.3} 0 1 1 ${r * 0.18} ${r * 0.24}M${-r * 0.1} ${r * 0.08}A${r * 0.13} ${r * 0.13} 0 1 1 ${r * 0.1} ${r * 0.1}" fill="none" stroke="#fff" stroke-width="${r * 0.09}" stroke-linecap="round"/>${[36, 108, 180, 252, 324].map((w) => `<path d="M0 ${-r * 0.95}V${-r * 0.68}" stroke="#fff" stroke-opacity=".7" stroke-width="${r * 0.07}" stroke-linecap="round" transform="rotate(${w + 36})"/>`).join('')}</g>`;
const glocke = (x, y, d, s) => `<g transform="translate(${x} ${y}) rotate(${d}) scale(${s})"><path d="M-7 0C-10 26 -14 44 -22 62L-10 56L0 65L10 56L22 62C14 44 10 26 7 0Z" fill="${F.orange}"/><path d="M-7 0C-9 14 -10 22 -12 30H12C10 22 9 14 7 0Z" fill="${F.gelb}"/><path d="M-4 60V74M4 60V74" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>`;
const tupfen = (liste, f, r = 4) => liste.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('');

// Links wächst der Strauß aus einem Herz, rechts aus einem Tonkrug
export function strauss(seite) {
  const de = seite === 'de';
  const gefaess = de
    ? `<path d="M200 398C150 366 136 340 146 318C156 298 188 298 200 322C212 298 244 298 254 318C264 340 250 366 200 398Z" fill="${F.creme}"/><path d="M200 382C166 358 156 340 162 326C170 314 190 316 200 338C210 316 230 314 238 326C244 340 234 358 200 382Z" fill="${F.blau}"/>${tupfen([[178, 334], [222, 334], [200, 358]], F.gelb)}`
    : `<path d="M170 312H230L226 326C252 338 252 384 222 396H178C148 384 148 338 174 326Z" fill="#d9773e"/><path d="M155 352h90l-3 14h-84Z" fill="${F.creme}"/><path d="M158 366l8 -13 8 13 8 -13 8 13 8 -13 8 13 8 -13 8 13 8 -13 8 13Z" fill="${F.koschenille}"/><path d="M170 312H230V304H170Z" fill="${F.creme}"/>`;
  const zweige = stiel('M200 312C198 240 202 170 200 110') + stiel('M198 306C170 260 120 250 92 206') + stiel('M202 306C230 260 280 250 308 206') + stiel('M196 310C160 296 110 310 72 296') + stiel('M204 310C240 296 290 310 328 296') + stiel('M200 220C180 190 150 170 138 128') + stiel('M200 220C220 190 250 170 262 128');
  const blaetter = [[200, 262, -42, 46, 0], [200, 262, 42, 46, 1], [152, 254, -70, 44, 1], [248, 254, 70, 44, 0], [130, 304, -120, 38, 2], [270, 304, 120, 38, 2], [128, 240, 10, 40, 0], [272, 240, -10, 40, 1], [168, 180, -70, 34, 2], [232, 180, 70, 34, 2], [104, 304, -30, 34, 0], [296, 304, 30, 34, 0], [200, 170, -50, 34, 1], [200, 170, 50, 34, 0]].map((b) => blaettchen(...b)).join('');
  const bluete = de
    ? tulpe(200, 100, 0, 1.35, F.gelb, F.orange) + rose(88, 196, 38, F.pink, F.koschenille) + rose(312, 196, 38, F.pink, F.koschenille) + blume(66, 296, 32, F.creme, F.gelb, 8) + blume(334, 296, 32, F.creme, F.gelb, 8) + tulpe(136, 122, -16, 0.86, F.tuerkis, F.creme) + tulpe(264, 122, 16, 0.86, F.tuerkis, F.creme)
    : blume(200, 84, 54, F.gelb, F.orange, 12) + glocke(92, 196, 14, 1.05) + glocke(308, 196, -14, 1.05) + rose(66, 290, 32, F.pink, F.creme) + rose(334, 290, 32, F.pink, F.creme) + blume(136, 116, 32, F.tuerkis, F.creme, 6) + blume(264, 116, 32, F.tuerkis, F.creme, 6);
  return `<svg viewBox="0 0 400 410" aria-hidden="true">${zweige}${blaetter}${bluete}${gefaess}${tupfen([[40, 230], [360, 230], [150, 60], [250, 60], [30, 350], [370, 350], [110, 370], [290, 370]], F.creme, 5)}${tupfen([[52, 246], [348, 246], [164, 48], [236, 48], [44, 364], [356, 364]], F.gelb, 3.4)}</svg>`;
}

export function ranke(seite) {
  const de = seite === 'de';
  const z = stiel('M200 26C140 30 90 20 40 74') + stiel('M200 26C260 30 310 20 360 74') + [[150, 28, -150, 30, 0], [250, 28, 150, 30, 0], [96, 38, 40, 30, 1], [304, 38, -40, 30, 1], [116, 30, 170, 32, 2], [284, 30, -170, 32, 2], [60, 56, -100, 30, 0], [340, 56, 100, 30, 0]].map((b) => blaettchen(...b)).join('');
  const b = de
    ? rose(200, 40, 32, F.gelb, F.orange) + blume(110, 62, 22, F.creme, F.pink, 7) + blume(290, 62, 22, F.creme, F.pink, 7) + tulpe(40, 78, 200, 0.66, F.tuerkis, F.creme) + tulpe(360, 78, 160, 0.66, F.tuerkis, F.creme)
    : blume(200, 42, 36, F.pink, F.gelb, 9) + glocke(112, 38, 8, 0.6) + glocke(288, 38, -8, 0.6) + blume(38, 80, 22, F.gelb, F.orange, 8) + blume(362, 80, 22, F.gelb, F.orange, 8);
  return `<svg viewBox="0 0 400 120" aria-hidden="true">${z}${b}</svg>`;
}

// Giebel: ein Schwibbogen auf dem Retablo
export const BOGEN = { w: 800, h: 176, y: (t) => 172 - 3 * t * (1 - t) * 128, x: (t) => 26 * (1 - t) ** 3 + 78 * t * (1 - t) ** 2 + 2322 * t * t * (1 - t) + 774 * t ** 3 };

export function giebel() {
  const bogen = 'M26 172C26 44 774 44 774 172';
  const zacken = Array.from({ length: 34 }, (_, i) => { const t = (i + 0.5) / 34; return `<circle cx="${BOGEN.x(t).toFixed(1)}" cy="${(BOGEN.y(t) + 0.5).toFixed(1)}" r="3.2" fill="${i % 2 ? F.gelb : F.creme}"/>`; }).join('');
  return `<svg viewBox="0 0 800 176" aria-hidden="true"><path d="${bogen}Z" fill="${F.koschenille}"/>
  <g class="rose" transform="translate(136 150) scale(.46)">${rose(0, 0, 36, F.pink, F.creme)}${blaettchen(38, 8, 70, 54, 0)}${blaettchen(-38, 8, -70, 54, 1)}${blaettchen(30, -18, 40, 44, 2)}${blaettchen(-30, -18, -40, 44, 0)}</g>
  <g class="rose" transform="translate(664 150) scale(.46)">${rose(0, 0, 36, F.pink, F.creme)}${blaettchen(38, 8, 70, 54, 0)}${blaettchen(-38, 8, -70, 54, 1)}${blaettchen(30, -18, 40, 44, 2)}${blaettchen(-30, -18, -40, 44, 0)}</g>
  <path d="${bogen}" fill="none" stroke="#5a2f1b" stroke-width="19" stroke-linecap="round"/><path d="${bogen}" fill="none" stroke="#b9793f" stroke-width="14" stroke-linecap="round"/>${zacken}
  <text x="400" y="128" text-anchor="middle"><tspan>Heiligabend</tspan><tspan dx="14" fill="${F.gelb}">Nochebuena</tspan></text><text x="400" y="161" text-anchor="middle" class="jahr">24 · 12 · 2026</text></svg>`;
}
