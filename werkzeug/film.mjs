// Dreht den Film und die Vorschaubilder. Braucht Playwright und ffmpeg.
//   node werkzeug/film.mjs bilder            -> bilder/vorschau.jpg, bilder/karte.jpg, bilder/mond-180.png
//   node werkzeug/film.mjs ton  <ordner>     -> <ordner>/ton.wav
//   node werkzeug/film.mjs film <ordner> 0 4 -> Einzelbilder, Teil 0 von 4
//   node werkzeug/film.mjs schnitt <ordner>  -> bilder/film.mp4
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

const wurzel = path.resolve(import.meta.dirname, '..');
const require = createRequire(path.join(process.env.PLAYWRIGHT_ORT || '/opt/node22/lib/node_modules', 'x.js'));
const [, , was, ordner = 'film', teil = '0', teile = '1'] = process.argv;
const BPS = 30, DAUER = 58.5, LIED_AB = 3.2;

const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = createServer(async (q, a) => {
  const p = path.join(wurzel, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!p.startsWith(wurzel)) { a.writeHead(403).end(); return; }
  try { const d = await readFile(p); a.writeHead(200, { 'content-type': typ[path.extname(p)] || 'application/octet-stream' }).end(d); } catch { a.writeHead(404).end(); }
});

async function buehne(viewport, deviceScaleFactor, kerzen = []) {
  await new Promise((ok) => server.listen(0, ok));
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport, deviceScaleFactor, locale: 'de-DE' });
  await ctx.addInitScript((k) => {
    // Fester Zufall und angehaltene Uhr: jedes Bild ist wiederholbar
    let a = 20261224;
    Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    window.requestAnimationFrame = () => 0;
    localStorage.setItem('derselbe-mond-kerzen-2026', JSON.stringify(k));
  }, kerzen);
  const seite = await ctx.newPage();
  seite.on('pageerror', (e) => { console.error(e); process.exitCode = 1; });
  await seite.goto(`http://localhost:${server.address().port}/`);
  await seite.waitForFunction(async () => { const m = await import('/js/main.js'); await document.fonts.ready; return m.buehne.pe.lagen && m.buehne.pe.w > 0; });
  await seite.evaluate(async () => { window.M = await import('/js/main.js'); window.T = (await import('/js/musik.js')).TEXT; });
  return { browser, seite };
}
const ende = async (browser) => { await browser.close(); server.close(); };

const kerzen = ['de', 'pe', 'de', 'pe', 'de'].map((ort, i) => ({ id: `film${i}`, ort, name: '·', gruss: '' }));

if (was === 'bilder') {
  const stil = '.sockel,#lauf,#jetzt{display:none!important}.leiste{grid-template-columns:1fr!important}.tueren{display:none!important}.retablo{grid-template-rows:auto 1fr!important}';
  const stelle = (seite, iso) => seite.evaluate((t) => { M.z.art = 'hand'; M.z.ms = Date.parse(t); for (let i = 0; i < 131; i++) M.schritt(0.04); }, iso);
  {
    // Hochformat zum Verschicken
    const { browser, seite } = await buehne({ width: 540, height: 960 }, 2, kerzen);
    await seite.addStyleTag({ content: stil });
    await seite.waitForTimeout(300);
    await stelle(seite, '2026-12-25T05:04:00Z');
    await seite.screenshot({ path: path.join(wurzel, 'bilder/karte.jpg'), type: 'jpeg', quality: 88 });
    // Symbol fürs Handy
    const symbol = await browser.newPage({ viewport: { width: 90, height: 90 }, deviceScaleFactor: 2 });
    await symbol.setContent(`<body style="margin:0;background:#a51d35"><img src="${`data:image/svg+xml;base64,${(await readFile(path.join(wurzel, 'bilder/tuermond.svg'))).toString('base64')}`}" style="width:90px;height:90px;display:block"></body>`);
    await symbol.screenshot({ path: path.join(wurzel, 'bilder/mond-180.png') });
    await ende(browser);
  }
  {
    // Querformat für die Linkvorschau: beide Szenen nebeneinander, Titel darüber
    const { browser, seite } = await buehne({ width: 1200, height: 630 }, 1);
    await seite.addStyleTag({ content: `
      body{display:block!important;padding:0!important;background:#a51d35!important} .tafel,.giebel,.mitte,.brett,.sockel,.tueren{display:none!important}
      .retablo{position:absolute!important;inset:0;width:1200px!important;height:630px!important;max-width:none!important;min-height:0!important;max-height:none!important;padding:0!important;display:block!important}
      .kasten{position:absolute!important;left:26px;right:26px;top:172px;bottom:26px;display:grid!important;grid-template-columns:1fr 1fr;gap:16px;padding:0!important;background:none!important;box-shadow:none!important}
      .bild{box-shadow:0 0 0 5px #fbf0d9!important}
      #kopf{position:absolute;inset:0 0 auto;height:166px;display:flex;justify-content:center;align-items:center;gap:44px;font:700 82px/1 'Grenze Gotisch';color:#fbf0d9;z-index:9;white-space:nowrap}
      #kopf img{width:142px;height:142px;margin:0 -8px} #kopf em{font-style:normal;color:#f4b32e}` });
    await seite.evaluate(() => { const k = document.createElement('div'); k.id = 'kopf'; k.innerHTML = '<span>Derselbe Mond</span><img src="bilder/tuermond.svg"><em>La misma luna</em>'; document.body.append(k); });
    await seite.waitForTimeout(400);
    await stelle(seite, '2026-12-25T05:04:00Z');
    await seite.screenshot({ path: path.join(wurzel, 'bilder/vorschau.jpg'), type: 'jpeg', quality: 86 });
    await ende(browser);
  }
}

if (was === 'ton') {
  await mkdir(ordner, { recursive: true });
  const { browser, seite } = await buehne({ width: 540, height: 960 }, 1);
  const b64 = await seite.evaluate(async ({ dauer, ab }) => {
    const { Kapelle } = await import('/js/musik.js');
    const sr = 48000, ctx = new OfflineAudioContext(2, sr * dauer, sr), k = new Kapelle(ctx);
    k.glocke(0.5); k.glocke(11.3);
    k.strophe(ab, 'beide', 88);
    for (let i = 0; i < 11; i++) k.knall(38.6 + i * 0.52 + Math.random() * 0.3);
    k.glocke(55.2);
    const g = k.haupt.gain; g.setValueAtTime(0.9, dauer - 1.6); g.linearRampToValueAtTime(0.0001, dauer - 0.05);
    const b = await ctx.startRendering(), l = b.getChannelData(0), r = b.getChannelData(1), aus = new Int16Array(l.length * 2);
    let spitze = 0;
    for (let i = 0; i < l.length; i++) spitze = Math.max(spitze, Math.abs(l[i]), Math.abs(r[i]));
    const f = 0.89 / spitze;
    for (let i = 0; i < l.length; i++) { aus[i * 2] = l[i] * f * 32767; aus[i * 2 + 1] = r[i] * f * 32767; }
    const u = new Uint8Array(aus.buffer); let s = '';
    for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
    return btoa(s);
  }, { dauer: DAUER, ab: LIED_AB });
  const pcm = Buffer.from(b64, 'base64'), kopf = Buffer.alloc(44);
  kopf.write('RIFF', 0); kopf.writeUInt32LE(36 + pcm.length, 4); kopf.write('WAVEfmt ', 8); kopf.writeUInt32LE(16, 16); kopf.writeUInt16LE(1, 20); kopf.writeUInt16LE(2, 22); kopf.writeUInt32LE(48000, 24); kopf.writeUInt32LE(192000, 28); kopf.writeUInt16LE(4, 32); kopf.writeUInt16LE(16, 34); kopf.write('data', 36); kopf.writeUInt32LE(pcm.length, 40);
  await writeFile(path.join(ordner, 'ton.wav'), Buffer.concat([kopf, pcm]));
  await ende(browser);
}

if (was === 'film') {
  await mkdir(ordner, { recursive: true });
  const { browser, seite } = await buehne({ width: 540, height: 960 }, 2, kerzen);
  await seite.addStyleTag({ content: `
    .sockel,#lauf,#jetzt{display:none!important}.leiste{grid-template-columns:1fr!important}.retablo{grid-template-rows:auto 1fr!important}
    .tuer,.hinweis,.lied,.lied span,.bogen text,.bogen .rose,.stand{transition:none!important} .hinweis{animation:none!important;font:700 34px/1.12 'Grenze Gotisch'!important;padding:12px 26px 14px!important}
    .hinweis span{font-style:normal}` });
  await seite.waitForTimeout(300);
  await seite.evaluate(({ ab }) => {
    const plan = [[0, '2026-12-24T14:20:00Z'], [4, '2026-12-24T14:35:00Z'], [16, '2026-12-24T18:30:00Z'], [26, '2026-12-25T00:25:00Z'], [35, '2026-12-25T04:44:00Z'], [38, '2026-12-25T04:59:00Z'], [45, '2026-12-25T05:26:00Z'], [52, '2026-12-25T07:20:00Z'], [99, '2026-12-25T07:20:00Z']].map(([t, z]) => [t, Date.parse(z)]);
    const weich = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const S = (q) => document.querySelector(q);
    const text = (de, es) => { S('.hinweis [lang=de]').textContent = de; S('.hinweis [lang=es]').textContent = es; };
    M.z.art = 'hand';
    window.film = (t, dt) => {
      const i = plan.findIndex(([x]) => x > t), [t0, a] = plan[i - 1], [t1, b] = plan[i];
      M.z.ms = a + (b - a) * (t - t0) / (t1 - t0);
      const auf = weich(2, 4.6, t) * (1 - weich(52.6, 54.8, t));
      S('.links').style.transform = `rotateY(${-118 * auf}deg)`; S('.rechts').style.transform = `rotateY(${118 * auf}deg)`;
      for (const e of document.querySelectorAll('.tuer')) e.style.opacity = auf > 0.86 ? (1 - auf) / 0.14 : 1;
      if (t < 30) text('Heiligabend 2026', 'Nochebuena 2026'); else text('Frohe Weihnachten', '¡Feliz Navidad!');
      S('.hinweis').style.opacity = t < 30 ? 1 - weich(1.7, 2.2, t) : weich(54.7, 55.4, t);
      const k = (t - ab) / (60 / 88) / 12, z = Math.floor(k);
      S('.giebel').classList.toggle('singend', k >= 0 && k < 6);
      if (k >= 0 && k < 6) for (const s of ['de', 'es']) { const e = S(`.lied [lang=${s}]`); e.textContent = T[s][z]; e.classList.add('singt'); e.style.opacity = Math.min(1, (k - z) * 14, (z + 1 - k) * 14); }
      M.schritt(dt);
      for (const x of document.getAnimations()) { x.pause(); x.currentTime = t * 1000 + 5000; }
    };
  }, { ab: LIED_AB });
  const n = Math.round(DAUER * BPS), von = Math.floor(n * teil / teile), bis = Math.floor(n * (Number(teil) + 1) / teile);
  // Vorlauf ohne Aufnahme, damit Schnee und Funken an den Nahtstellen zusammenpassen
  // (winzig gezeichnet, das geht schneller und ändert an der Bewegung nichts)
  await seite.evaluate(({ von, bps }) => {
    const alle = Object.values(M.buehne).map((b) => [b, b.c.clientWidth, b.c.clientHeight]);
    for (const [b, w, h] of alle) b.groesse(w, h, 0.25);
    for (let i = 0; i < von; i++) film(i / bps, 1 / bps);
    for (const [b, w, h] of alle) { b.groesse(w, h); b.stand = null; }
  }, { von, bps: BPS });
  for (let i = von; i < bis; i++) {
    await seite.evaluate(([t, d]) => film(t, d), [i / BPS, 1 / BPS]);
    await seite.screenshot({ path: path.join(ordner, `b${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 93 });
  }
  await ende(browser);
}

if (was === 'schnitt') {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(BPS), '-i', path.join(ordner, 'b%05d.jpg'), '-i', path.join(ordner, 'ton.wav'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', path.join(wurzel, 'bilder/film.mp4')], { stdio: 'inherit' });
}
