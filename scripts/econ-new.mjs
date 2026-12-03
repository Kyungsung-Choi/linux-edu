// 번역이 없는 영문(미국·국제) 경제 리포트 항목을 최신순으로 뽑는다: node scripts/econ-new.mjs [개수=60] > 번역대상.json
// 번역은 public/data/econ-ko.json 에 {"ID8":{"t":"한국어 제목","d":"한국어 소개문(선택)"}} 형태로 더한다(이미 번역된 항목은 건드리지 않는다). 국내 기관 자료는 원래 한국어라 번역하지 않는다.
import { readFileSync } from 'node:fs';
const N = Number(process.argv[2] || 60), rd = (f) => JSON.parse(readFileSync(new URL(`../public/data/${f}`, import.meta.url), 'utf8'));
const ko = rd('econ-ko.json'), list = rd('econ-list.json').items;
console.log(JSON.stringify(list.filter((i) => i.region !== 'kr' && !ko[i.id]).slice(0, N).map(({ id, date, srcName, title, desc }) => ({ id, date, src: srcName, title, desc: desc.slice(0, 380) })), null, 1));
