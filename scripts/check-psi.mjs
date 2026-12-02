// Weekly PageSpeed Insights check. The site's footer says 100 on mobile; this only checks it and never changes anything.
// Measures 3 times and takes the median of each category, because single runs scatter by a point or two.
// Fails (→ GitHub e-mails Raymond) only if a median is below the limit (99, so a stray 99 is not an alarm)
// or the measurement fails.   node scripts/check-psi.mjs <url> [categories, comma separated]
// Needs PSI_KEY (a free Google API key, GitHub secret; project without billing): without it Google answers 429.
const url = process.argv[2];
const cats = (process.argv[3] || 'performance,accessibility,best-practices,seo').split(',');
const LIMIT = 99, RUNS = 3;
const fail = (msg) => { console.error(`::error::${msg}`); process.exit(1); };
if (!url) fail('no URL given');

const api = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
api.searchParams.set('url', url);
api.searchParams.set('strategy', 'mobile');
for (const c of cats) api.searchParams.append('category', c);
if (process.env.PSI_KEY) api.searchParams.set('key', process.env.PSI_KEY);

async function measure() {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(api, { signal: AbortSignal.timeout(150000) });
      if (res.ok) return (await res.json()).lighthouseResult;
      console.error(`attempt ${attempt}: HTTP ${res.status} ${(await res.text()).slice(0, 160)}`);
    } catch (e) { console.error(`attempt ${attempt}: ${e.message}`); }
  }
}

const runs = [];
for (let i = 1; i <= RUNS; i++) {
  const r = await measure();
  if (!r) fail('The PageSpeed measurement failed (Google did not answer).');
  const s = Object.fromEntries(cats.map((c) => [c, Math.round((r.categories?.[c]?.score ?? NaN) * 100)]));
  console.log(`run ${i}:`, JSON.stringify(s));
  runs.push({ r, s });
}

const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const scores = Object.fromEntries(cats.map((c) => [c, median(runs.map((x) => x.s[c]))]));
console.log(`PageSpeed (mobile, median of ${RUNS}) for ${url}:`, JSON.stringify(scores));
const low = Object.entries(scores).filter(([, v]) => !(v >= LIMIT));

// List the audits that cost points in the weakest run, so the e-mail says what to fix.
for (const [cat] of low) {
  const { r } = runs.reduce((a, b) => (b.s[cat] < a.s[cat] ? b : a));
  for (const ref of r.categories?.[cat]?.auditRefs || []) {
    const a = r.audits?.[ref.id];
    if (!ref.weight || !a || a.score === null || a.score >= 1) continue;
    const items = (a.details?.items || []).slice(0, 5).map((i) => i.description || i.url || i.source?.url || JSON.stringify(i).slice(0, 160));
    console.log(`  ${cat} – ${a.id} (${a.score}): ${a.title}${a.displayValue ? ` [${a.displayValue}]` : ''}`);
    for (const it of items) console.log(`      ${String(it).slice(0, 200)}`);
  }
}
if (low.length) fail(`PageSpeed score below ${LIMIT}: ${low.map(([k, v]) => `${k} ${v}`).join(', ')}. The footer says 100.`);
console.log(`Everything is ${LIMIT} or above. Nothing to do.`);
