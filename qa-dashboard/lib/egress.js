// Egress proxy for the test browser (SSRF guard). Every request from the test Chromium goes
// through here (proxy with "<-loopback>", so even 127.0.0.1 is proxied). We resolve DNS ourselves,
// refuse private / loopback / link-local / metadata addresses, and connect to the exact IP we
// checked, so a redirect or a DNS rebind can't sneak past. The site's own host:port is allowed
// even when it is private (staging on a LAN, the local demo site).
const http = require('http'), net = require('net'), dns = require('dns').promises;

const blocked = new net.BlockList();
for (const [a, p] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3]]) blocked.addSubnet(a, p, 'ipv4');
for (const [a, p] of [['::', 128], ['::1', 128], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8], ['64:ff9b::', 96], ['2001:db8::', 32]]) blocked.addSubnet(a, p, 'ipv6');

function isPrivate(ip) {
  const v4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (v4) ip = v4[1];
  const type = net.isIPv4(ip) ? 'ipv4' : net.isIPv6(ip) ? 'ipv6' : null;
  return !type || blocked.check(ip, type);
}

// allow: [{ host, port }] that may be private (the site under test).
function start(allow) {
  const allowed = (host, port) => allow.some((a) => a.host === host.toLowerCase() && String(a.port) === String(port));
  async function resolve(host, port) {
    host = host.replace(/^\[|\]$/g, '');
    const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true });
    if (!addrs.length) throw new Error('no address');
    if (!allowed(host, port) && addrs.some((a) => isPrivate(a.address))) throw new Error('blocked');
    return addrs[0].address;
  }
  const deny = (s, why) => { s.writeHead(403, { 'Content-Type': 'text/plain' }); s.end(`Blocked by the test server: ${why}`); };

  const server = http.createServer(async (req, res) => {
    let u;
    try { u = new URL(req.url); } catch { return deny(res, 'bad request'); }
    if (u.protocol !== 'http:') return deny(res, 'protocol');
    const port = u.port || 80;
    let ip;
    try { ip = await resolve(u.hostname, port); } catch (e) { return deny(res, e.message); }
    const headers = { ...req.headers }; delete headers['proxy-connection']; delete headers['proxy-authorization'];
    const up = http.request({ host: ip, port, method: req.method, path: u.pathname + u.search, headers, setHost: false }, (r) => {
      res.writeHead(r.statusCode, r.headers); r.pipe(res);
    });
    up.on('error', () => { if (!res.headersSent) deny(res, 'upstream error'); else res.destroy(); });
    req.pipe(up);
  });
  server.on('connect', async (req, sock, head) => {
    const m = /^(\[[^\]]+\]|[^:]+):(\d+)$/.exec(req.url || '');
    if (!m) return sock.end('HTTP/1.1 400 Bad Request\r\n\r\n');
    let ip;
    try { ip = await resolve(m[1], m[2]); } catch { return sock.end('HTTP/1.1 403 Forbidden\r\n\r\n'); }
    const up = net.connect(+m[2], ip, () => { sock.write('HTTP/1.1 200 Connection Established\r\n\r\n'); up.write(head); up.pipe(sock); sock.pipe(up); });
    up.on('error', () => sock.destroy()); sock.on('error', () => up.destroy());
  });
  server.on('clientError', (e, s) => s.destroy());
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() })));
}

// For admin.js: is this host private (literal IP, localhost, or resolves to a private address)?
async function hostIsPrivate(host) {
  host = host.replace(/^\[|\]$/g, '').toLowerCase();
  if (host === 'localhost' || host.endsWith('.localhost')) return true;
  if (net.isIP(host)) return isPrivate(host);
  try { return (await dns.lookup(host, { all: true })).some((a) => isPrivate(a.address)); } catch { return false; }
}

module.exports = { start, isPrivate, hostIsPrivate };
