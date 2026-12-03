// Bouwt de app-versie uit het originele V4-bestand: inhoud en werking blijven, de schil is nieuw.
// Gebruik: node app/_bouw/build.js   (werkt vanuit elke map; paden zijn relatief aan dit bestand)
const fs = require('fs'), path = require('path');
const V4 = path.resolve(__dirname, '..', '..');                 // de map met studentenkompas_v5.html
const APP = path.join(V4, 'app');
const hier = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n');
const src = fs.readFileSync(path.join(V4, 'studentenkompas_v5.html'), 'utf8').replace(/\r\n/g, '\n');

const tussen = (s, a, b, van = 0) => { const i = s.indexOf(a, van); if (i < 0) throw new Error('niet gevonden: ' + a); const j = s.indexOf(b, i + a.length); if (j < 0) throw new Error('niet gevonden: ' + b); return [i, j]; };

// 1. originele stijl (het tweede <style>-blok; het eerste is het artifact-skelet)
const s1 = src.indexOf('<style>', src.indexOf('<title>'));
const [, s2] = tussen(src, '<style>', '</style>', s1);
const css = src.slice(s1 + 7, s2);

// 2. origineel script
const [j1, j2] = tussen(src, '<script>', '</script>', s2);
let js = src.slice(j1 + 8, j2);

// 3. startpagina vervangen door de versie met kompas
const [h1, h2] = tussen(js, 'function viewHome(){', 'bindRoute(app);');
js = js.slice(0, h1) + hier('home.js').trimEnd() + '\n  ' + js.slice(h2);

// 4. router-start vervangen door de app-schil
const staart = 'window.addEventListener("hashchange", route);\nroute();';
if (!js.includes(staart)) throw new Error('router-start niet gevonden');
js = js.replace(staart, hier('extra.js'));

// 5. kleine toegankelijkheidsreparaties in de originele weergaven. Lukt er een niet (omdat de bron
//    is veranderd), dan bouwt de app gewoon door en staat hier een waarschuwing.
const lap = (van, naar, wat) => { if (js.includes(van)) js = js.split(van).join(naar); else console.warn('let op, reparatie overgeslagen: ' + wat); };
lap('<span class="onbekend" aria-label="nog niet bekend">?</span>', '<span class="onbekend" aria-hidden="true">?</span><span class="sr">nog niet bekend</span>', 'rooster: onbekend');
lap('<span class="er" aria-label="${esc(m.naam)} is er op ${d.toLowerCase()}"></span>', '<span class="er" aria-hidden="true"></span><span class="sr">aanwezig</span>', 'rooster: aanwezig');
lap('<span class="niet" aria-label="niet aanwezig"></span>', '<span class="niet" aria-hidden="true"></span><span class="sr">afwezig</span>', 'rooster: afwezig');
lap('<div id="uitkomst"></div>', '<div id="uitkomst" aria-live="polite"></div>', 'uitkomst voorlezen');

const kop = `<title>Studentenkompas Green Office</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap">
`;
const stijl = '<style>' + css + hier('skin.css') + '</style>\n';
const lijf = hier('shell.html') + '\n<script>' + js + '</script>\n';

// A. Artifact-versie: Claude zet er zelf het HTML-skelet omheen
fs.mkdirSync(APP, { recursive: true });
fs.writeFileSync(path.join(APP, 'index.html'), kop + stijl + '\n' + lijf);

// B. Losse versie (dubbelklik) en C. web-app: volledig HTML-document, niet vindbaar via zoekmachines
const basisstijl = '<style>:root{color-scheme:light;box-sizing:border-box}body{margin:0;padding:0}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style>';
const document_ = (extraKop, staartje) => '<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex, nofollow">\n'
  + basisstijl + '\n' + kop + extraKop + stijl + '</head><body>\n' + lijf + staartje + '</body></html>\n';
fs.writeFileSync(path.join(APP, 'Studentenkompas.html'), document_('', ''));

const WEB = path.join(APP, 'web');
fs.mkdirSync(WEB, { recursive: true });
const pwaKop = '<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0D150E"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">\n';
const pwaStaart = '<script>if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});</' + 'script>\n';
fs.writeFileSync(path.join(WEB, 'index.html'), document_(pwaKop, pwaStaart));
for (const f of ['sw.js', 'manifest.webmanifest']) fs.copyFileSync(path.join(__dirname, f), path.join(WEB, f));
for (const f of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png']) if (fs.existsSync(path.join(__dirname, 'iconen', f))) fs.copyFileSync(path.join(__dirname, 'iconen', f), path.join(WEB, f));

// De film: app\intro.mp4 is de bron; de web-map krijgt een kopie als die ontbreekt of anders is
const film = path.join(APP, 'intro.mp4'), webFilm = path.join(WEB, 'intro.mp4');
if (!fs.existsSync(film)) console.warn('let op: app\\intro.mp4 ontbreekt, de filmknop geeft dan een melding');
else if (!fs.existsSync(webFilm) || fs.statSync(webFilm).size !== fs.statSync(film).size) fs.copyFileSync(film, webFilm);
console.log('gebouwd:', ((kop + stijl + lijf).length / 1024).toFixed(0) + ' KB');
