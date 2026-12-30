// Refreshes data/ from the public country pages on www.d-store.org.
// Node 18+, no dependencies. Run: node scripts/update.mjs
import { mkdir, writeFile } from 'node:fs/promises';

const SITE = 'https://www.d-store.org';
const UA = 'Mozilla/5.0 (compatible; tiktok-trending-hashtags-data/1.0; +https://www.d-store.org)';

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'text/html,application/xml' } });
    if (res.ok) return res.text();
    if (attempt === 3) throw new Error(`${url} -> HTTP ${res.status}`);
    await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
}

const text = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim();
const int = (s) => Number(text(s).replace(/[^0-9]/g, ''));

function parseTables(html) {
  return [...html.matchAll(/<table>([\s\S]*?)<\/table>/g)].map(([, table]) =>
    [...table.matchAll(/<tr><th scope="row">([\s\S]*?)<\/th>([\s\S]*?)<\/tr>/g)].map(([, rank, cells]) => {
      const td = [...cells.matchAll(/<td>([\s\S]*?)<\/td>/g)].map((m) => m[1]);
      return { rank: int(rank), hashtag: text(td[0]).replace(/^#/, ''), posts: int(td[1]), views: int(td[2]) };
    }),
  );
}

// ISO 8601 week, e.g. 2026-W53.
function isoWeek(d) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const week = Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

const csv = (rows) =>
  ['rank,hashtag,posts,views', ...rows.map((r) => `${r.rank},${r.hashtag},${r.posts},${r.views}`)].join('\n') + '\n';

const sitemap = await get(`${SITE}/sitemap.xml`);
const slugs = [...new Set([...sitemap.matchAll(/\/trending-tiktok-hashtags\/([a-z-]+)</g)].map((m) => m[1]))].sort();
if (slugs.length < 20) throw new Error(`only ${slugs.length} country pages found in the sitemap`);

const now = new Date();
const week = isoWeek(now);
const weekDir = `data/${week.slice(0, 4)}/${week}`;
await mkdir(weekDir, { recursive: true });
await mkdir('data/latest', { recursive: true });

const all = { week, fetchedAt: now.toISOString().slice(0, 19) + 'Z', source: `${SITE}/trending-tiktok-hashtags`, countries: {} };
for (const slug of slugs) {
  const html = await get(`${SITE}/trending-tiktok-hashtags/${slug}`);
  const code = (html.match(/\(<code>([A-Z]{2})<\/code>\)/) || [])[1];
  const name = text((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [, slug])[1]);
  const [d7 = [], d30 = []] = parseTables(html);
  if (!code || d7.length === 0) throw new Error(`could not read ${slug}`);
  all.countries[code] = { slug, page: `${SITE}/trending-tiktok-hashtags/${slug}`, title: name, last7days: d7, last30days: d30 };
  for (const [label, rows] of [['7d', d7], ['30d', d30]]) {
    if (rows.length === 0) continue;
    await writeFile(`${weekDir}/${code}-${label}.csv`, csv(rows));
    await writeFile(`data/latest/${code}-${label}.csv`, csv(rows));
  }
  console.log(`${code} ${slug}: ${d7.length} + ${d30.length} rows`);
  await new Promise((r) => setTimeout(r, 400));
}
await writeFile('data/latest/all.json', JSON.stringify(all, null, 2) + '\n');
await writeFile(`${weekDir}/all.json`, JSON.stringify(all, null, 2) + '\n');
console.log(`done: ${Object.keys(all.countries).length} countries, week ${week}`);
