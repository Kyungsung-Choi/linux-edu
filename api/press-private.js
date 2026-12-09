// 운영자 전용 브리핑 내용(저작권 문제가 있는 요약). 비공개 저장소(Vercel Blob)의 press-private/ 아래 파일을 운영자 로그인 확인 후에만 준다.
// 올리는 쪽: linux-edu/scripts/press-upload.mjs (공개 저장소에는 본문 없이 제목·날짜만 남기고 내용은 여기로).
// shortcut: 파일 1개를 통째로 메모리에 읽어 보낸다(함수 응답 한도 4.5MB, PDF·HTML·음성 1건은 1MB 안팎), 음성 구간 이동(Range)은 지원하지 않는다.
import { get } from '@vercel/blob';
import { getUser } from './_lib.js';
import { isAdmin } from './_nicks.js';
const DAY = '\\d{4}-\\d{2}-\\d{2}(?:_[a-z0-9]+)?';
const OK = new RegExp(`^(?:${DAY}\\.json|${DAY}\\.(?:pdf|html)|img/${DAY}/[A-Za-z0-9._-]+\\.(?:png|jpe?g|webp|gif)|audio/${DAY}/\\d{2}\\.mp3|docs/[a-z0-9-]+\\.html)$`);
const TYPES = { json: 'application/json; charset=utf-8', pdf: 'application/pdf', html: 'text/html; charset=utf-8', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', mp3: 'audio/mpeg' };
// 학습 노트(docs/*.html)는 단독 HTML이라 사이트 메뉴가 없다 — 내려줄 때 맨 위에 고정 메뉴를 끼운다(이미 있으면 그대로).
const NAV = '<style>.tn{position:sticky;top:0;z-index:99;background:#fff;border-bottom:1px solid #e3e5e8;font:16px/1.4 -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}.tn div{max-width:860px;margin:0 auto;padding:0 20px;display:flex;gap:13px;align-items:center;overflow-x:auto;white-space:nowrap;min-height:48px}.tn a{color:#4a5058;text-decoration:none;font-size:.88rem}.tn a.nm{color:#1c1f24;font-weight:800;font-size:.9rem;margin-right:auto}</style><nav class="tn"><div><a class="nm" href="/">앵두아빠의 AI공부방</a><a href="/#blog">블로그</a><a href="/#portfolio">포트폴리오</a><a href="/#library">자료실</a><a href="/#contact">문의</a></div></nav>';
const withNav = (html) => html.includes('class="tn"') ? html : html.replace(/<body[^>]*>/i, (m) => m + NAV);
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  try {
    if (req.method !== 'GET') return res.status(405).json({ error: 'method' });
    const me = getUser(req);
    if (!me || !isAdmin(me.uid)) return res.status(401).json({ error: 'admin' });
    const f = req.query.day ? `${req.query.day}.json` : String(req.query.f || '');
    if (!OK.test(f)) return res.status(400).json({ error: 'input' });
    const r = await get(`press-private/${f}`, { access: 'private', useCache: false }).catch((e) => { if (e?.name === 'BlobNotFoundError') return null; throw e; });
    if (!r || r.statusCode !== 200) return res.status(404).json({ error: 'none' });
    res.setHeader('Content-Type', TYPES[f.split('.').pop()]);
    if (f.startsWith('docs/')) res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data:; img-src data: blob:; script-src 'unsafe-inline'"); // 직접 만든 학습 노트(운영자 전용 단독 HTML): 쪽 안의 스크립트와 구글 글꼴만 허용
    else if (f.endsWith('.html')) res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:"); // 브리핑 HTML: 파일 안 글꼴·그림은 data: 로 들어 있다. 스크립트는 막는다
    const buf = Buffer.from(await new Response(r.stream).arrayBuffer());
    return res.status(200).send(f.startsWith('docs/') ? withNav(buf.toString('utf8')) : buf);
  } catch { return res.status(500).json({ error: 'server' }); }
}
