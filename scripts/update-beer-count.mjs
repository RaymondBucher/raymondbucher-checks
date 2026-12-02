// Exact beer count from the public Untappd profile ("Unique") into beers.json.
// Deterministic, no API key, no AI. If anything looks wrong it changes nothing and exits with an error,
// so the site keeps the previous number and GitHub e-mails about the failed run.
//   node scripts/update-beer-count.mjs          → updates beers.json if the number changed
//   node scripts/update-beer-count.mjs --dry    → only prints what it found
// In GitHub Actions it writes changed=true|false to $GITHUB_OUTPUT.
import { readFile, writeFile, appendFile } from 'node:fs/promises';

const USER = 'RaymondBucher';
const FILE = new URL('../beers.json', import.meta.url);
const dry = process.argv.includes('--dry');
const fail = (msg) => { console.error(`::error::Beer count NOT updated: ${msg}`); process.exit(1); };
const output = async (changed) => { if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `changed=${changed}\n`); };

const stats = JSON.parse(await readFile(FILE, 'utf8'));
let html;
try {
  const res = await fetch(`https://untappd.com/user/${USER}`, {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; raymondbucher.com daily beer count; +https://raymondbucher.com)', accept: 'text/html' },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) fail(`Untappd answered HTTP ${res.status}`);
  html = await res.text();
} catch (e) { fail(`could not reach Untappd (${e.message})`); }

// The profile shows e.g. <span class="stat">24,276</span><span class="title">Unique</span>
const m = html.match(/([\d][\d,.\s]{2,12})<\/span>\s*<span[^>]*>\s*Unique\s*</i);
if (dry) { const i = html.search(/Unique/i); console.log('Around "Unique":', i < 0 ? '(not found)' : html.slice(Math.max(0, i - 160), i + 40).replace(/\s+/g, ' ')); }
if (!m) fail('the "Unique" number was not found on the profile page');
const beers = Number(m[1].replace(/[^\d]/g, ''));
if (!Number.isInteger(beers) || beers < 1000 || beers > 1_000_000) fail(`implausible number: ${m[1]}`);
// Sanity: moderation merges can lower the count a little, but never by much; and nobody drinks 1,000 new beers a day.
if (beers < stats.beers * 0.97) fail(`${beers} is much lower than the current ${stats.beers}`);
if (beers > stats.beers + 1000) fail(`${beers} is much higher than the current ${stats.beers}`);

console.log(`Untappd unique: ${beers} (now: ${stats.beers})`);
if (dry || beers === stats.beers) { await output(false); process.exit(0); }
await writeFile(FILE, `{ "beers": ${beers}, "updated": "${new Date().toISOString().slice(0, 10)}" }\n`);
await output(true);
console.log('beers.json updated');
