// Users and sites live in data/*.json (gitignored). Files are re-read on every call, so admin.js
// changes apply without a restart.
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const DATA = process.env.QA_DATA_DIR || path.join(__dirname, '..', 'data');
fs.mkdirSync(path.join(DATA, 'runs'), { recursive: true, mode: 0o700 });

function load(name) {
  try { return JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8')); } catch { return []; }
}
function save(name, value) {
  const f = path.join(DATA, name);
  fs.writeFileSync(f + '.tmp', JSON.stringify(value, null, 2), { mode: 0o600 });
  fs.renameSync(f + '.tmp', f);
}

const SCRYPT = { N: 16384, r: 8, p: 1 };
function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(pw, salt, 64, SCRYPT);
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString('hex')}$${key.toString('hex')}`;
}
const DUMMY = hashPassword(crypto.randomBytes(16).toString('hex'));
function verifyPassword(pw, stored) {
  const [alg, N, r, p, salt, key] = String(stored || DUMMY).split('$');
  if (alg !== 'scrypt') return false;
  const want = Buffer.from(key, 'hex');
  const got = crypto.scryptSync(String(pw), Buffer.from(salt, 'hex'), want.length, { N: +N, r: +r, p: +p });
  return crypto.timingSafeEqual(got, want);
}

const users = () => load('users.json');
const sites = () => load('sites.json');
const findUser = (name) => users().find((u) => u.name === String(name || '').trim().toLowerCase());

// Checks a login. Always runs scrypt, even for unknown names, so timing doesn't reveal which names exist.
function checkLogin(name, pw) {
  const u = findUser(name);
  const ok = verifyPassword(pw, u ? u.hash : DUMMY);
  return ok && u ? u : null;
}

const canSee = (user, site) => !!(user && site && (user.role === 'admin' || site.client === user.client));
const sitesFor = (user) => sites().filter((s) => canSee(user, s));
// Same answer (undefined) for "doesn't exist" and "not yours".
const siteFor = (user, slug) => sitesFor(user).find((s) => s.slug === slug);

module.exports = { DATA, load, save, hashPassword, verifyPassword, users, sites, findUser, checkLogin, canSee, sitesFor, siteFor };
