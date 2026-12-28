// servidor local para testes (na Vercel este arquivo não é usado)
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x').pathname;
  const api = /^\/api\/(conta|estado|mural|calorias)$/.exec(url);
  if (api) {
    let corpo = '';
    for await (const c of req) corpo += c;
    try { req.body = corpo ? JSON.parse(corpo) : undefined; } catch { res.writeHead(400); return res.end(); }
    res.status = s => (res.statusCode = s, res);
    res.json = o => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); };
    return (await import(`./api/${api[1]}.js`)).default(req, res);
  }
  const arquivo = path.join('public', path.normalize(url === '/' ? '/index.html' : url));
  try {
    const dados = await fs.readFile(arquivo);
    res.setHeader('Content-Type', TIPOS[path.extname(arquivo)] || 'application/octet-stream');
    res.end(dados);
  } catch { res.writeHead(404); res.end(); }
}).listen(process.env.PORT || 3000);
