// OECD 공식 RSS(api.oecd.org)를 받아 목록으로 바꾼다. api/oecd.js 와 scripts/oecd-new.mjs 가 함께 쓴다.
export const TYPES = ['reports', 'working-papers', 'policy-papers', 'policy-briefs', 'case-studies'];
const unwrap = (s) => (s || '').replace(/^<!\[CDATA\[|\]\]>$/g, '').trim();
const tag = (x, n) => unwrap((x.match(new RegExp(`<${n}[^>]*>([\\s\\S]*?)</${n}>`)) || [])[1]);
export async function fetchItems(type, page, size) {
  const u = new URL('https://api.oecd.org/webcms/search/rss');
  u.searchParams.set('siteName', 'oecd'); u.searchParams.set('interfaceLanguage', 'en');
  u.searchParams.set('hiddenFacets', 'oecd-search-config-pillars:publications');
  for (const t of type) u.searchParams.append('facets', `oecd-content-types:publications/${t}`);
  u.searchParams.append('facets', 'oecd-languages:en'); u.searchParams.set('pageSize', String(size)); u.searchParams.set('page', String(page));
  const r = await fetch(u, { headers: { 'user-agent': 'angdo-oecd-list/1.0' }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) { const e = new Error('oecd'); e.status = r.status; throw e; }
  const xml = await r.text();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => {
    const x = m[1], url = tag(x, 'link'), cats = [...x.matchAll(/<category domain="([^"]+)">([\s\S]*?)<\/category>/g)].map((c) => [c[1], unwrap(c[2])]);
    const desc = tag(x, 'description').replace(/\s+/g, ' '), title = tag(x, 'title');
    return { id: (url.match(/_([0-9a-f]{8})-en\.html$/) || [])[1] || '', title, desc: desc && desc !== title ? desc.slice(0, 600) : '', url, date: new Date(tag(x, 'pubDate')).toISOString().slice(0, 10),
      type: (cats.find((c) => c[0] === 'content-type') || [])[1] || '', areas: cats.filter((c) => c[0] === 'policy-area').map((c) => c[1]) };
  }).filter((i) => i.id && i.url.startsWith('https://www.oecd.org/'));
}
