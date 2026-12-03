// OECD 보고서·연구논문 목록: OECD 공식 RSS를 JSON으로 돌려주고, 한국어 번역(api/_oecd-ko.json)이 있으면 ko 로 붙인다.
// 사용: /api/oecd?type=all|reports|working-papers|policy-papers|policy-briefs|case-studies&page=0&size=20
import { TYPES, fetchItems } from './_oecd.js';
import KO from './_oecd-ko.json' with { type: 'json' };
export default async function handler(req, res) {
  const type = TYPES.includes(req.query.type) ? [req.query.type] : TYPES;
  const size = Math.min(Math.max(parseInt(req.query.size, 10) || 20, 1), 50);
  const page = Math.max(parseInt(req.query.page, 10) || 0, 0);
  if (page > 2000) return res.status(400).json({ error: 'page' });
  try {
    const items = (await fetchItems(type, page, size)).map((i) => ({ ...i, ko: KO[i.id] || null }));
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=86400');
    return res.status(200).json({ items, page, size, more: items.length === size });
  } catch (e) { return res.status(502).json({ error: 'oecd', status: e.status || 0 }); }
}
