// Egress proxy for the test browser (SSRF guard). Every request from the test Chromium goes
// through here (proxy with "<-loopback>", so even 127.0.0.1 is proxied). We resolve DNS ourselves,
// refuse private / loopback / link-local / metadata addresses, and connect to the exact IP we
// checked, so a redirect or a DNS rebind can't sneak past. The site's own host is checked too, on
// every connection; only a site added with --allow-local (the local demo) may be private.
// A site that is down gives the browser a real network error (socket closed), never a page.
const http = require('http'), net = require('net'), dns = require('dns').promises;

// Two lists: Node checks IPv4-mapped IPv6 (::ffff:a.b.c.d, any spelling) against the IPv4 list by itself.
// (An IPv6 rule for ::ffff:0:0/96 would wrongly match every IPv4 address, so it is not used.)
const v4 = new net.BlockList(), v6 = new net.BlockList();
for (const [a, p] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3]]) v4.addSubnet(a, p, 'ipv4');
for (const [a, p] of [['::', 96], ['64:ff9b::', 96], ['100::', 64], ['2001::', 32], ['2001:db8::', 32], ['2002::', 16],
  ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]]) v6.addSubnet(a, p, 'ipv6');

function isPrivate(ip) {
  if (net.isIPv4(ip)) return v4.check(ip, 'ipv4');
  if (net.isIPv6(ip)) return v4.check(ip, 'ipv6') || v6.check(ip, 'ipv6');
  return true;
}

// allowLocal: [{ host, port }] that may be private. Only for sites added with --allow-local (the local demo).
function start(allowLocal = []) {
  const allowed = (host, port) => allowLocal.some((a) => a.host === host && String(a.port) === String(port));
  class Blocked extends Error {}
  async function resolve(host, port) {
    host = host.replace(/^\[|\]$/g, '').toLowerCase().replace(/\.$/, '');
    const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true }); // DNS failure -> network error
    if (!addrs.length) throw new Error('no address');
    if (!allowed(host, port) && addrs.some((a) => isPrivate(a.address))) throw new Blocked('blocked');
    return addrs[0].address;
  }
  // Policy block: a plain page. Anything else (DNS, refused, timeout): drop the connection so the browser sees a network error.
  const deny = (res) => { res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', Connection: 'close' }); res.end('This address is blocked by the test server for safety.'); };
  const fail = (res) => res.socket && res.socket.destroy();

  const server = http.createServer(async (req, res) => {
    let u;
    try { u = new URL(req.url); } catch { return deny(res, 'bad request'); }
    if (u.protocol !== 'http:') return deny(res);
    const port = u.port || 80;
    let ip;
    try { ip = await resolve(u.hostname, port); } catch (e) { return e instanceof Blocked ? deny(res) : fail(res); }
    const headers = { ...req.headers }; delete headers['proxy-connection']; delete headers['proxy-authorization'];
    const up = http.request({ host: ip, port, method: req.method, path: u.pathname + u.search, headers, setHost: false, timeout: 15000 }, (r) => {
      res.writeHead(r.statusCode, r.headers); r.pipe(res);
    });
    up.on('timeout', () => up.destroy());
    up.on('error', () => fail(res));
    req.pipe(up);
  });
  server.on('connect', async (req, sock, head) => {
    const m = /^(\[[^\]]+\]|[^:]+):(\d+)$/.exec(req.url || '');
    if (!m) return sock.end('HTTP/1.1 400 Bad Request\r\n\r\n');
    let ip;
    try { ip = await resolve(m[1], m[2]); } catch (e) { return e instanceof Blocked ? sock.end('HTTP/1.1 403 Forbidden\r\n\r\n') : sock.destroy(); }
    const up = net.connect({ port: +m[2], host: ip, timeout: 15000 }, () => { up.setTimeout(0); sock.write('HTTP/1.1 200 Connection Established\r\n\r\n'); up.write(head); up.pipe(sock); sock.pipe(up); });
    up.on('timeout', () => { up.destroy(); sock.destroy(); });
    up.on('error', () => sock.destroy()); sock.on('error', () => up.destroy());
  });
  server.on('clientError', (e, s) => s.destroy());
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() })));
}

// For admin.js: 'private' (literal IP, localhost, or resolves to a private address), 'unresolved' (DNS failed), or 'public'.
async function hostCheck(host) {
  host = host.replace(/^\[|\]$/g, '').toLowerCase().replace(/\.$/, '');
  if (host === 'localhost' || host.endsWith('.localhost')) return 'private';
  if (net.isIP(host)) return isPrivate(host) ? 'private' : 'public';
  let addrs;
  try { addrs = await dns.lookup(host, { all: true }); } catch { return 'unresolved'; }
  return !addrs.length ? 'unresolved' : addrs.some((a) => isPrivate(a.address)) ? 'private' : 'public';
}

module.exports = { start, isPrivate, hostCheck };
