#!/usr/bin/env node
// Admin CLI. There is no sign-up page: accounts and sites are created here.
//   node admin.js add-user <email> --client <slug>     (prompts for the password)
//   node admin.js add-user <email> --admin
//   node admin.js set-password <email>
//   node admin.js remove-user <email>
//   node admin.js add-site <slug> --client <slug> --name "Site name" --url https://… [--client-name "Client Ltd"]
//                          [--pack <slug>-tests] [--demo] [--allow-local]   (--allow-local: http + private/local addresses, demo only)
//   node admin.js remove-site <slug>
//   node admin.js list
const fs = require('fs'), path = require('path'), readline = require('readline');
const store = require('./lib/store');
const { hostCheck } = require('./lib/egress');

const [cmd, arg, ...rest] = process.argv.slice(2);
const opt = (name) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? rest[i + 1] : undefined; };
const flag = (name) => rest.includes(`--${name}`);
const SLUG = /^[a-z0-9-]{1,40}$/;
const die = (msg) => { console.error(msg); process.exit(1); };

// Reads a password without echoing it (or from stdin when piped).
function askPassword(prompt) {
  return new Promise((resolve) => {
    if (!process.stdin.isTTY) {
      const rl = readline.createInterface({ input: process.stdin });
      return rl.once('line', (l) => { rl.close(); resolve(l); });
    }
    process.stdout.write(prompt);
    const rl = readline.createInterface({ input: process.stdin, output: null, terminal: true });
    rl.question('', (a) => { rl.close(); process.stdout.write('\n'); resolve(a); });
  });
}
async function newPassword() {
  const a = await askPassword('Password (12+ characters): ');
  if (a.length < 12) die('Password must be at least 12 characters.');
  if (process.stdin.isTTY && a !== await askPassword('Again: ')) die('Passwords did not match.');
  return a;
}

(async () => {
  const users = store.users(), sites = store.sites();
  const name = String(arg || '').trim().toLowerCase();
  switch (cmd) {
    case 'add-user': {
      if (!name || name.length > 200) die('Usage: add-user <email> --client <slug> | --admin');
      if (users.some((u) => u.name === name)) die('That user already exists. Use set-password to change the password.');
      const admin = flag('admin'), client = opt('client');
      if (!admin && !SLUG.test(client || '')) die('Give --client <slug> (a-z, 0-9, -) or --admin.');
      users.push({ name, role: admin ? 'admin' : 'client', client: admin ? null : client, hash: store.hashPassword(await newPassword()), created: new Date().toISOString() });
      store.save('users.json', users);
      return console.log(`Added ${admin ? 'admin' : `client user for "${client}"`}: ${name}`);
    }
    case 'set-password': {
      const u = users.find((x) => x.name === name);
      if (!u) die('No such user.');
      u.hash = store.hashPassword(await newPassword());
      u.pwVersion = (u.pwVersion || 0) + 1; // signs out every existing session of this user
      store.save('users.json', users);
      return console.log(`Password changed for ${name}. Their existing sessions are signed out.`);
    }
    case 'remove-user': {
      if (!users.some((u) => u.name === name)) die('No such user.');
      store.save('users.json', users.filter((u) => u.name !== name));
      return console.log(`Removed ${name}.`);
    }
    case 'add-site': {
      const slug = name, client = opt('client'), title = opt('name'), url = opt('url'), pack = opt('pack') || `${slug}-tests`;
      if (!SLUG.test(slug) || !SLUG.test(client || '') || !title || !url) die('Usage: add-site <slug> --client <slug> --name "Site name" --url https://… [--client-name "Client Ltd"] [--pack <slug>-tests] [--demo] [--allow-local]');
      if (!/^[a-z0-9-]+-tests$/.test(pack)) die('--pack must look like <name>-tests');
      let u;
      try { u = new URL(url); } catch { die('--url is not a valid address.'); }
      if (/["'<>\s`]/.test(url) || u.username || u.password) die('--url must not contain quotes, spaces, <, > or a username/password.');
      const local = flag('allow-local');
      if (u.protocol !== 'https:' && !(local && u.protocol === 'http:')) die('--url must start with https:// (http:// only with --allow-local, for the demo).');
      if (!local) {
        const check = await hostCheck(u.hostname);
        if (check === 'private') die('--url points at a private, local or cloud-internal address. Refused (use --allow-local only for the local demo site).');
        if (check === 'unresolved') die(`--url: ${u.hostname} could not be looked up (DNS failed). Refused; check the address and try again.`);
        if (u.port && u.port !== '443' && !flag('allow-port')) console.warn(`Warning: the site uses port ${u.port}, not 443. Add --allow-port if that is intended.`);
      }
      const other = sites.find((s) => s.pack === pack && s.client !== client);
      if (other) console.warn(`Warning: pack ${pack} is already used by client "${other.client}". Client "${client}" will be able to download it.`);
      const packs = process.env.QA_PACKS_DIR || path.join(__dirname, '..', 'qa');
      if (!fs.existsSync(path.join(packs, pack, 'playwright.config.ts'))) console.warn(`Warning: ${path.join(packs, pack)} has no playwright.config.ts yet.`);
      if (sites.some((s) => s.slug === slug)) die('That site already exists.');
      sites.push({ slug, client, clientName: opt('client-name') || client, name: title, url: u.href, pack, demo: flag('demo'), allowLocal: local });
      store.save('sites.json', sites);
      return console.log(`Added site ${slug} for client ${client} -> ${url} (pack qa/${pack})`);
    }
    case 'remove-site': {
      store.save('sites.json', sites.filter((s) => s.slug !== name));
      return console.log(`Removed site ${name}. Its run history stays in data/runs and is only shown again if the slug is re-added for the same client.`);
    }
    case 'list':
      console.log('Users:'); for (const u of users) console.log(`  ${u.name}  ${u.role}${u.client ? `  client=${u.client}` : ''}`);
      console.log('Sites:'); for (const s of sites) console.log(`  ${s.slug}  client=${s.client}  ${s.url}  pack=${s.pack}${s.demo ? '  (demo)' : ''}`);
      return;
    default:
      console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 11).join('\n').replace(/^\/\/ ?/gm, ''));
  }
})();
