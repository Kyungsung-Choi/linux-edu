// 경제 리포트 목록 동기화: 중앙은행·연구기관 공식 RSS 에서 새 항목만 public/data/econ-list.json 에 덧붙인다.
//   node scripts/econ-sync.mjs        (이미 있는 항목은 그대로 두고 새 항목만 추가)
// 국내 기관(한국은행·KDI 등)은 RSS 가 없어 scripts/econ-kr-collect.ego.js(ego-browser)로 같은 파일에 덧붙인다.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const FILE = new URL('../public/data/econ-list.json', import.meta.url);
// grade: A 반드시 읽을 것, B 읽을 만함, C 참고. region: us 미국, intl 국제, kr 국내
export const SOURCES = [
  { key: 'fed-mp', name: '연준 통화정책', region: 'us', grade: 'A', url: 'https://www.federalreserve.gov/feeds/press_monetary.xml' },
  { key: 'fed-notes', name: '연준 FEDS Notes', region: 'us', grade: 'B', url: 'https://www.federalreserve.gov/feeds/feds_notes.xml' },
  { key: 'fed-speech', name: '연준 연설', region: 'us', grade: 'C', url: 'https://www.federalreserve.gov/feeds/speeches.xml' },
  { key: 'nyfed-lse', name: '뉴욕 연은 Liberty Street', region: 'us', grade: 'B', url: 'https://libertystreeteconomics.newyorkfed.org/feed/' },
  { key: 'cbo', name: '미 의회예산처(CBO)', region: 'us', grade: 'B', url: 'https://www.cbo.gov/publications/all/rss.xml' },
  { key: 'bis-wp', name: 'BIS 워킹페이퍼', region: 'intl', grade: 'B', url: 'https://www.bis.org/doclist/wppubls.rss' },
  { key: 'bis-fsi', name: 'BIS 금융안정연구소', region: 'intl', grade: 'B', url: 'https://www.bis.org/doclist/bis_fsi_publs.rss' },
];
const A_WORDS = /(?<!schedule for )FOMC|Monetary Policy Report|Beige Book|minutes|Budget and Economic Outlook|Financial Stability Report|Economic Projections|Long-Term Budget Outlook/i;
// CBO 는 법안별 비용 추계가 대부분이라 참고(C)로 내린다. 분석 보고서는 B 유지
const C_CBO = /^(H\.R\.|S\.|H\.J\.Res|S\.J\.Res|H\.Con\.Res|Legislation considered|Recent and Upcoming|Release Dates)/;
const decode = (s) => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&amp;/g, '&');
const text = (s) => decode(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const pick = (x, names) => { for (const n of names) { const m = x.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i')); if (m && m[1].trim()) return m[1]; } return ''; };
export function parseFeed(xml) {
  return [...xml.matchAll(/<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g)].map((m) => {
    const x = m[2], link = text(pick(x, ['link'])) || (x.match(/<link[^>]*href="([^"]+)"/) || [])[1] || (m[0].match(/rdf:about="([^"]+)"/) || [])[1] || '';
    const d = new Date(text(pick(x, ['pubDate', 'dc:date', 'published', 'updated'])));
    return { title: text(pick(x, ['title'])), url: link.trim(), date: isNaN(d) ? '' : d.toISOString().slice(0, 10), desc: text(pick(x, ['description', 'summary', 'content:encoded'])).slice(0, 400) };
  }).filter((i) => i.title && /^https:\/\//.test(i.url) && i.date);
}
export const idOf = (url) => createHash('sha1').update(url).digest('hex').slice(0, 8);
if (process.argv[1] && process.argv[1].endsWith('econ-sync.mjs')) {
  const data = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : { items: [] };
  const known = new Map(data.items.map((x) => [x.id, x]));
  let added = 0; const report = [];
  for (const s of SOURCES) {
    try {
      const r = await fetch(s.url, { headers: { 'user-agent': 'angdo-econ-list/1.0' }, signal: AbortSignal.timeout(15000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const items = parseFeed(await r.text()); let n = 0;
      for (const i of items) { const id = idOf(i.url); if (known.has(id)) continue; known.set(id, { id, src: s.key, srcName: s.name, region: s.region, grade: A_WORDS.test(i.title) ? 'A' : s.key === 'cbo' && C_CBO.test(i.title) ? 'C' : s.grade, ...i }); n++; }
      added += n; report.push(`${s.name}: 받은 ${items.length}건 중 새 항목 ${n}건`);
    } catch (e) { report.push(`${s.name}: 실패(${e.message})`); }
  }
  const items = [...known.values()].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  writeFileSync(FILE, JSON.stringify({ updated: new Date().toISOString().slice(0, 10), items }));
  console.log(report.join('\n') + `\n새 항목 ${added}건, 전체 ${items.length}건`);
}
