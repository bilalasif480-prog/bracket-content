// Tiny static server for the Demo Salon site (made-up business). Usage: npm run demo-site  (or node demo-site/serve.js [port])
const http = require('http'), fs = require('fs'), path = require('path');
const root = __dirname, port = Number(process.argv[2] || process.env.DEMO_SITE_PORT || 4100);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(root, path.normalize(p));
  if (!file.startsWith(root + path.sep) || file.endsWith('serve.js') || !types[path.extname(file)] || !fs.existsSync(file)) {
    res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('Not found');
  }
  res.writeHead(200, { 'content-type': types[path.extname(file)] });
  fs.createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log('Demo site on http://127.0.0.1:' + port));
