// OECD 보고서·연구논문 목록 동기화: OECD 공식 RSS 에서 새 항목만 받아 public/data/oecd-list.json 에 덧붙인다(이미 있는 항목은 그대로).
//   node scripts/oecd-sync.mjs            처음이면 최근 1년을 받고, 이후에는 새로 생긴 것만 덧붙임
//   node scripts/oecd-sync.mjs --days 730 처음 받을 기간을 바꿈
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { TYPES, fetchItems } from './oecd-rss.mjs';
const FILE = new URL('../public/data/oecd-list.json', import.meta.url);
const i = process.argv.indexOf('--days'), DAYS = i > 0 ? Number(process.argv[i + 1]) : 365;
const data = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : { items: [] };
const known = new Map(data.items.map((x) => [x.id, x]));
const cutoff = new Date(Date.now() - DAYS * 864e5).toISOString().slice(0, 10), first = data.items.length === 0;
let added = 0;
for (let p = 0; p < 200; p++) {
  let page; for (let t = 0; ; t++) { try { page = await fetchItems(TYPES, p, 50); break; } catch (e) { if (t >= 2) throw e; await new Promise((r) => setTimeout(r, 2000)); } }
  if (!page.length) break;
  const fresh = page.filter((x) => !known.has(x.id));
  for (const x of fresh) { known.set(x.id, x); added++; }
  if (first ? page[page.length - 1].date < cutoff : fresh.length === 0) break; // 처음엔 기간 끝까지, 이후엔 이미 아는 항목이 나오면 멈춤
  await new Promise((r) => setTimeout(r, 400));
}
const items = [...known.values()].filter((x) => !first || x.date >= cutoff || data.items.some((o) => o.id === x.id)).sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
writeFileSync(FILE, JSON.stringify({ updated: new Date().toISOString().slice(0, 10), items }));
console.log(`새 항목 ${added}건, 전체 ${items.length}건`);
