// OECD 보고서 브리핑 요청 대기열. 버튼(운영자 로그인)이 POST 로 요청을 넣고, 이 컴퓨터의 작업기(.claude/oecd-worker)가 GET 으로 가져가 Claude Code 로 요약·게시한다.
// shortcut: 파일 1개(oecd-requests.json)에 덮어쓰기라 동시에 눌러도 마지막 요청이 이긴다(운영자 1명이 쓰는 용도), 여럿이 쓰게 되면 views.js 처럼 ETag 로 바꾼다.
import { get, put } from '@vercel/blob';
import { getUser } from './_lib.js';
import { isAdmin } from './_nicks.js';
const FILE = 'oecd-requests.json', MAX = 50;
const URL_OK = /^https:\/\/www\.oecd\.org\/en\/publications\/[a-z0-9-]+_([0-9a-f]{8})-en\.html$/;
const load = async () => {
  const r = await get(FILE, { access: 'private', useCache: false }).catch((e) => { if (e?.name === 'BlobNotFoundError') return null; throw e; });
  return r && r.statusCode === 200 ? JSON.parse(await new Response(r.stream).text()) : [];
};
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') return res.status(200).json({ requests: await load() });
    if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
    const me = getUser(req);
    if (!me || !isAdmin(me.uid)) return res.status(401).json({ error: 'admin' });
    const { url, title } = req.body || {}, m = String(url || '').match(URL_OK);
    if (!m || typeof title !== 'string' || !title.trim()) return res.status(400).json({ error: 'input' });
    const list = await load();
    if (!list.some((x) => x.id === m[1])) list.push({ id: m[1], url, title: title.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 200), at: new Date().toISOString() });
    await put(FILE, JSON.stringify(list.slice(-MAX)), { access: 'private', allowOverwrite: true, contentType: 'application/json' });
    return res.status(200).json({ ok: true, queued: m[1] });
  } catch { return res.status(500).json({ error: 'server' }); }
}
