// 브리핑 만들기 요청 대기열. 브리핑 자료 페이지의 '만들기'(운영자 로그인)가 POST 로 넣고, 이 컴퓨터의 열린 Claude Code 세션이 GET 으로 가져가 만든다.
// shortcut: 파일 1개 덮어쓰기(동시 요청이면 마지막이 이김, 운영자 1명 용도), 완료 표시는 없고 7일이 지나면 목록에서 빠진다(처리하는 쪽은 사이트에 그 날짜 문서가 있으면 끝난 것으로 본다).
import { get, put } from '@vercel/blob';
import { getUser } from './_lib.js';
import { isAdmin } from './_nicks.js';
const FILE = 'make-requests.json', MAX = 50, KEEP = 7 * 864e5;
export const KINDS = { wsj: 'WSJ', economist: '이코노미스트', econus: '경제 리포트 · 미국·국제 편', econkr: '경제 리포트 · 한국 편', oecdweek: 'OECD 주간 브리핑', barrons: '배런스', mer: '메르 주간', yna: '연합뉴스', news: '종합뉴스(연합·매경·한경)', cnbc: 'CNBC', guardian: '가디언', wapo: '워싱턴포스트' };
const load = async () => {
  const r = await get(FILE, { access: 'private', useCache: false }).catch((e) => { if (e?.name === 'BlobNotFoundError') return null; throw e; });
  const all = r && r.statusCode === 200 ? JSON.parse(await new Response(r.stream).text()) : [];
  return all.filter((x) => Date.now() - Date.parse(x.at) < KEEP);
};
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') return res.status(200).json({ requests: await load() });
    if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
    const me = getUser(req);
    if (!me || !isAdmin(me.uid)) return res.status(401).json({ error: 'admin' });
    const { kind, date } = req.body || {};
    if (!KINDS[kind] || !/^\d{4}-\d{2}-\d{2}$/.test(String(date))) return res.status(400).json({ error: 'input' });
    const list = await load();
    if (!list.some((x) => x.kind === kind && x.date === date)) list.push({ kind, date, at: new Date().toISOString() });
    await put(FILE, JSON.stringify(list.slice(-MAX)), { access: 'private', allowOverwrite: true, contentType: 'application/json' });
    return res.status(200).json({ ok: true });
  } catch { return res.status(500).json({ error: 'server' }); }
}
