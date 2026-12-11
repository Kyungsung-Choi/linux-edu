// 주린이 강좌 슬라이드 수정본. 운영자가 슬라이드에서 고친 글·삭제한 쪽을 회차별 파일 하나로 저장하고, 모든 방문자의 슬라이드가 이를 입혀 보여 준다.
// shortcut: 회차당 파일 1개 덮어쓰기(운영자 1명 용도, 동시 편집이면 마지막 저장이 이김). 이전 판본은 남기지 않는다.
import { get, put } from '@vercel/blob';
import { getUser } from './_lib.js';
import { isAdmin } from './_nicks.js';
const file = (n) => `course-edits/stock-beginner-${n}.json`;
const okN = (n) => Number.isInteger(n) && n >= 1 && n <= 99;
const str = (s, max) => typeof s === 'string' && s.length <= max;
// 저장 전 모양 검사: {edits:{"쪽|번호":{o,oh,h}}, del:[{j,t}]}
const clean = (b) => {
  const edits = {}, del = [];
  if (!b || typeof b.edits !== 'object' || !Array.isArray(b.del)) return null;
  for (const [k, v] of Object.entries(b.edits)) {
    if (!/^\d{1,3}\|\d{1,3}$/.test(k) || !v || !str(v.o, 5000) || !str(v.oh, 20000) || !str(v.h, 20000)) return null;
    edits[k] = { o: v.o, oh: v.oh, h: v.h };
  }
  for (const d of b.del) { if (!Number.isInteger(d?.j) || d.j < 0 || d.j > 300 || !str(d.t, 200)) return null; del.push({ j: d.j, t: d.t }); }
  return { edits, del };
};
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const n = Number(req.query?.n); if (!okN(n)) return res.status(400).json({ error: 'n' });
      const r = await get(file(n), { access: 'private', useCache: false }).catch((e) => { if (e?.name === 'BlobNotFoundError') return null; throw e; });
      if (!r || r.statusCode !== 200) return res.status(200).json({ edits: {}, del: [] });
      return res.status(200).json(JSON.parse(await new Response(r.stream).text()));
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
    const me = getUser(req);
    if (!me || !isAdmin(me.uid)) return res.status(401).json({ error: 'admin' });
    const n = Number(req.body?.n), data = clean(req.body); if (!okN(n) || !data) return res.status(400).json({ error: 'input' });
    await put(file(n), JSON.stringify(data), { access: 'private', allowOverwrite: true, contentType: 'application/json' });
    return res.status(200).json({ ok: true });
  } catch { return res.status(500).json({ error: 'server' }); }
}
