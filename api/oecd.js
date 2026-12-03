// OECD 보고서·연구논문 목록: OECD 공식 RSS(api.oecd.org)를 받아 JSON으로 돌려준다. 본문은 가져오지 않는다.
// 사용: /api/oecd?type=all|reports|working-papers|policy-papers|policy-briefs|case-studies&page=0&size=20
const TYPES = ['reports', 'working-papers', 'policy-papers', 'policy-briefs', 'case-studies'];
const unwrap = (s) => (s || '').replace(/^<!\[CDATA\[|\]\]>$/g, '').trim();
const tag = (x, n) => unwrap((x.match(new RegExp(`<${n}[^>]*>([\\s\\S]*?)</${n}>`)) || [])[1]);
export default async function handler(req, res) {
  const type = TYPES.includes(req.query.type) ? [req.query.type] : TYPES;
  const size = Math.min(Math.max(parseInt(req.query.size, 10) || 20, 1), 50);
  const page = Math.max(parseInt(req.query.page, 10) || 0, 0);
  if (page > 2000) return res.status(400).json({ error: 'page' });
  const u = new URL('https://api.oecd.org/webcms/search/rss');
  u.searchParams.set('siteName', 'oecd'); u.searchParams.set('interfaceLanguage', 'en');
  u.searchParams.set('hiddenFacets', 'oecd-search-config-pillars:publications');
  for (const t of type) u.searchParams.append('facets', `oecd-content-types:publications/${t}`);
  u.searchParams.append('facets', 'oecd-languages:en'); u.searchParams.set('pageSize', String(size)); u.searchParams.set('page', String(page));
  try {
    const r = await fetch(u, { headers: { 'user-agent': 'angdo-oecd-list/1.0' }, signal: AbortSignal.timeout(10000) });
    if (!r.ok) return res.status(502).json({ error: 'oecd', status: r.status });
    const xml = await r.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => {
      const x = m[1], url = tag(x, 'link'), cats = [...x.matchAll(/<category domain="([^"]+)">([\s\S]*?)<\/category>/g)].map((c) => [c[1], unwrap(c[2])]);
      const desc = tag(x, 'description').replace(/\s+/g, ' '), title = tag(x, 'title');
      return { id: (url.match(/_([0-9a-f]{8})-en\.html$/) || [])[1] || '', title, desc: desc && desc !== title ? desc.slice(0, 600) : '', url, date: new Date(tag(x, 'pubDate')).toISOString().slice(0, 10),
        type: (cats.find((c) => c[0] === 'content-type') || [])[1] || '', areas: cats.filter((c) => c[0] === 'policy-area').map((c) => c[1]) };
    }).filter((i) => i.id && i.url.startsWith('https://www.oecd.org/'));
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=86400');
    return res.status(200).json({ items, page, size, more: items.length === size });
  } catch { return res.status(502).json({ error: 'oecd' }); }
}
