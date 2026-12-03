// 번역이 아직 없는 최신 OECD 항목을 뽑는다: node scripts/oecd-new.mjs [개수=60] > 번역대상.json
// 번역은 api/_oecd-ko.json 에 {"ID8":{"t":"한국어 제목","d":"한국어 소개문"}} 형태로 더한다.
import { readFileSync } from 'node:fs';
import { TYPES, fetchItems } from '../api/_oecd.js';
const N = Number(process.argv[2] || 60);
const ko = JSON.parse(readFileSync(new URL('../api/_oecd-ko.json', import.meta.url), 'utf8'));
const out = [];
for (let p = 0; out.length < N && p < 20; p++) for (const i of await fetchItems(TYPES, p, 50)) if (!ko[i.id] && out.length < N) out.push({ id: i.id, date: i.date, type: i.type, title: i.title, desc: i.desc });
console.log(JSON.stringify(out, null, 1));
