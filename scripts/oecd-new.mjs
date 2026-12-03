// 번역이 아직 없는 최신 항목을 뽑는다: node scripts/oecd-new.mjs [개수=60] > 번역대상.json
// 번역은 public/data/oecd-ko.json 에 {"ID8":{"t":"한국어 제목","d":"한국어 소개문"}} 형태로 더한다(이미 번역된 항목은 건드리지 않는다).
import { readFileSync } from 'node:fs';
const N = Number(process.argv[2] || 60), rd = (f) => JSON.parse(readFileSync(new URL(`../public/data/${f}`, import.meta.url), 'utf8'));
const ko = rd('oecd-ko.json'), list = rd('oecd-list.json').items;
console.log(JSON.stringify(list.filter((i) => !ko[i.id]).slice(0, N).map(({ id, date, type, title, desc }) => ({ id, date, type, title, desc })), null, 1));
