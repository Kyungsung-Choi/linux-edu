// 국내 기관(한국은행·KDI·국회예산정책처) 새 보고서를 public/data/econ-list.json 에 덧붙인다. RSS 가 없어 ego-browser 로 읽는다.
//   ego-browser nodejs < scripts/econ-kr-collect.ego.js
const FILE = "/Users/runhigh/myproject/linux-edu/public/data/econ-list.json";
const fs = await import("node:fs/promises"), { createHash } = await import("node:crypto");
const idOf = (u) => createHash("sha1").update(u).digest("hex").slice(0, 8);
const BOK = (no) => `https://www.bok.or.kr/portal/singl/newsData/list.do?menuNo=${no}`;
// kind: 어떤 목록인지, grade: 기본 등급
const LISTS = [
  { src: "bok-mp", name: "한국은행 통화신용정책보고서", url: BOK(200067), grade: "A", kind: "bok" },
  { src: "bok-fs", name: "한국은행 금융안정보고서", url: BOK(200068), grade: "A", kind: "bok" },
  { src: "bok-outlook", name: "한국은행 경제전망보고서", url: BOK(200066), grade: "A", kind: "bok" },
  { src: "bok-note", name: "한국은행 이슈노트", url: BOK(200433), grade: "B", kind: "bok" },
  { src: "bok-analysis", name: "한국은행 경제분석", url: BOK(200440), grade: "B", kind: "bok" },
  { src: "bok-research", name: "한국은행 BOK 경제연구", url: BOK(200431), grade: "B", kind: "bok" },
  { src: "kdi-report", name: "KDI 연구보고서", url: "https://www.kdi.re.kr/research/reportList", grade: "B", kind: "kdi" },
  { src: "kdi-focus", name: "KDI FOCUS", url: "https://www.kdi.re.kr/research/focusList", grade: "B", kind: "kdi" },
  { src: "nabo-analysis", name: "국회예산정책처 분석보고서", url: "https://www.nabo.go.kr/ko/report/analysisList.do?key=2509250001", grade: "B", kind: "nabo" },
  { src: "nabo-focus", name: "국회예산정책처 NABO Focus", url: "https://www.nabo.go.kr/ko/periodical/focusList.do?key=2507040015", grade: "B", kind: "nabo" },
  { src: "nabo-outlook", name: "국회예산정책처 경제전망·정책분석", url: "https://www.nabo.go.kr/ko/report/outlookAllList.do?key=2507040041", grade: "B", kind: "nabo" },
];
const A_WORDS = /경제전망|예산안 총괄|세법개정안 분석|통화정책방향|금융안정보고서|통화신용정책보고서/;
const data = JSON.parse(await fs.readFile(FILE, "utf8").catch(() => '{"items":[]}'));
const known = new Map(data.items.map((x) => [x.id, x]));
const task = await taskSpace("econ KR lists"); const page = task.page("p1");
const report = []; let added = 0;
for (const L of LISTS) {
  try {
    await page.goto(L.url, { timeout: 60000 }); await page.waitForTimeout(2500);
    const rows = await page.evaluate((kind) => {
      const re = { bok: /view\.do\?[^"]*nttId/, kdi: /reportView\?pub_no|focusView\?pub_no|\/research\/.*View\?/, nabo: /View\.do\?[^"]*key=/ }[kind];
      const out = [], seen = new Set();
      for (const a of document.querySelectorAll("a")) {
        const h = a.href; if (!re.test(h) || seen.has(h)) continue; seen.add(h);
        const row = a.closest("li,tr") || a.parentElement, rt = (row.innerText || "").replace(/\s+/g, " ");
        const d = (rt.match(/20\d\d[.\-/]\s?\d{1,2}[.\-/]\s?\d{1,2}/) || [""])[0];
        const t = (kind === "kdi" ? (row.querySelector(".rpt_tit strong") || a).textContent : a.textContent).replace(/\s+/g, " ").trim();
        if (t.length > 3) out.push({ title: t, url: h, date: d, row: rt.slice(0, 160) });
      }
      return out;
    }, L.kind);
    let n = 0;
    for (const r of rows.slice(0, 15)) {
      let url = r.url;
      if (L.kind === "bok") { const u = new URL(url); url = `${u.origin}${u.pathname}?nttId=${u.searchParams.get("nttId")}&menuNo=${u.searchParams.get("menuNo") || ""}`; }
      const nm = url.match(/nabo\.go\.kr.*[?&]idx=(\d+)/); const id = idOf(nm ? "nabo:" + nm[1] : url); if (known.has(id)) continue; // 국회예산정책처는 같은 글이 여러 목록에 나와 idx 로 구분
      let date = r.date;
      if (!date && L.kind === "kdi") { // KDI 목록에는 날짜가 없어 상세 쪽에서 읽는다
        await page.goto(url, { timeout: 60000 }); await page.waitForTimeout(1200);
        date = await page.evaluate(() => ((document.body.innerText.match(/\n(20\d\d\.\d{2}\.\d{2})\n/) || [])[1] || ""));
      }
      const dm = date.match(/(20\d\d)[.\-/]\s?(\d{1,2})[.\-/]\s?(\d{1,2})/); if (!dm) continue;
      const iso = `${dm[1]}-${dm[2].padStart(2, "0")}-${dm[3].padStart(2, "0")}`;
      known.set(id, { id, src: L.src, srcName: L.name, region: "kr", grade: A_WORDS.test(r.title) ? "A" : L.grade, title: r.title.replace(/\s+N$/, ""), url, date: iso, desc: "" }); n++;
    }
    added += n; report.push(`${L.name}: 목록 ${rows.length}건 중 새 항목 ${n}건`);
  } catch (e) { report.push(`${L.name}: 실패(${String(e.message).slice(0, 60)})`); }
}
const items = [...known.values()].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
await fs.writeFile(FILE, JSON.stringify({ updated: new Date().toISOString().slice(0, 10), items }));
console.log(report.join("\n") + `\n새 항목 ${added}건, 전체 ${items.length}건`);
