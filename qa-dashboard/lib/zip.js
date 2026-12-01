// Minimal zip writer (deflate), so the test-pack download needs no extra dependency.
const fs = require('fs'), path = require('path'), zlib = require('zlib');

const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = (buf) => { let c = -1; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };

const DOS_DATE = ((2026 - 1980) << 9) | (12 << 5) | 1; // fixed date so the zip is reproducible
// Allowlist: only the files a test pack is made of. Anything else (secrets, login state, results) is never zipped.
const ALLOW = [/^\.gitignore$/, /^[^/]+\.md$/, /^package(-lock)?\.json$/, /^playwright\.config\.ts$/, /^tests\/[\w./-]+\.ts$/, /^demo-site\/[\w./-]+\.(html|css|js|svg)$/];
const SKIP_DIRS = new Set(['node_modules', 'test-results', 'playwright-report', 'blob-report']);
function listFiles(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).filter((e) => !SKIP_DIRS.has(e.name)).sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((e) => {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) return listFiles(full, base);
      const rel = path.relative(base, full).split(path.sep).join('/');
      return e.isFile() && ALLOW.some((re) => re.test(rel)) ? [rel] : [];
    });
}

// Zips every file in `dir` under the folder name `prefix/`.
function zipDir(dir, prefix) {
  const local = [], central = [];
  let offset = 0;
  for (const rel of listFiles(dir)) {
    const data = fs.readFileSync(path.join(dir, rel));
    const comp = zlib.deflateRawSync(data);
    const name = Buffer.from(`${prefix}/${rel}`);
    const crc = crc32(data);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x0800, 6); head.writeUInt16LE(8, 8);
    head.writeUInt16LE(0, 10); head.writeUInt16LE(DOS_DATE, 12); head.writeUInt32LE(crc, 14); head.writeUInt32LE(comp.length, 18); head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(name.length, 26); head.writeUInt16LE(0, 28);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(8, 10);
    cen.writeUInt16LE(0, 12); cen.writeUInt16LE(DOS_DATE, 14); cen.writeUInt32LE(crc, 16); cen.writeUInt32LE(comp.length, 20); cen.writeUInt32LE(data.length, 24);
    cen.writeUInt16LE(name.length, 28); cen.writeUInt32LE((0o100644 << 16) >>> 0, 38); cen.writeUInt32LE(offset, 42);
    local.push(head, name, comp); central.push(cen, name);
    offset += 30 + name.length + comp.length;
  }
  const cenBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(central.length / 2, 8); end.writeUInt16LE(central.length / 2, 10);
  end.writeUInt32LE(cenBuf.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, cenBuf, end]);
}

module.exports = { zipDir, listFiles };
