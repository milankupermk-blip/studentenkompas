// Lokale testserver: bootst het artifact-skelet na rond de app-pagina.
const http = require('http'), fs = require('fs'), path = require('path');
const V4 = path.resolve(__dirname, '..', '..');
const V3 = 'C:/Users/PC/OneDrive - HAN/school/H-cluster Green Office/Studentenkompas V3';
const SKEL = '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>\n';
function sendFile(req, res, file, type) {
  let st; try { st = fs.statSync(file); } catch (e) { res.writeHead(404); return res.end('niet gevonden'); }
  const r = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (r) {
    const start = r[1] ? +r[1] : 0, end = r[2] ? +r[2] : st.size - 1;
    res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}
http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/') {
    let html; try { html = fs.readFileSync(path.join(V4, 'app', 'index.html'), 'utf8'); } catch (e) { res.writeHead(404); return res.end('nog geen app/index.html'); }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(SKEL + html + '\n</body></html>');
  }
  if (u.startsWith('/save/') && req.method === 'POST') {
    const chunks = []; req.on('data', c => chunks.push(c));
    req.on('end', () => { const b = Buffer.concat(chunks).toString(); fs.mkdirSync(path.join(__dirname, 'iconen'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'iconen', path.basename(u)), Buffer.from(b.split(',')[1], 'base64')); res.writeHead(200); res.end('ok'); });
    return;
  }
  if (u === '/orig') return sendFile(req, res, path.join(V4, 'studentenkompas_v4.html'), 'text/html; charset=utf-8');
  if (u === '/v3.mp4') return sendFile(req, res, path.join(V3, 'Studentenkompas animatie.mp4'), 'video/mp4');
  if (u === '/v') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end('<body style="margin:0;background:#222"><video id="v" src="/v3.mp4" muted playsinline preload="auto" style="width:100%;display:block"></video>'); }
  const f = path.join(V4, 'app', u.replace(/^\/+/, '').replace(/\/$/, '/index.html'));
  const ext = path.extname(f).toLowerCase();
  const types = { '.html': 'text/html; charset=utf-8', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm', '.jpg': 'image/jpeg', '.png': 'image/png', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
  sendFile(req, res, f, types[ext] || 'application/octet-stream');
}).listen(4175, '127.0.0.1', () => console.log('testserver op http://localhost:4175'));
