import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const SITE = 'https://angdo.vercel.app';

// 주린이 강좌: 43회를 0~9부로 합쳤다. 옛 회차 주소는 그 내용이 있는 부 페이지로 보낸다(옛 회차 번호 기준)
const OLD_PART = [[1, 2, 0], [3, 10, 1], [11, 15, 2], [16, 18, 3], [19, 22, 4], [23, 28, 5], [29, 32, 6], [33, 36, 7], [37, 39, 8], [40, 43, 9]];
const stockBeginnerOld = {};
for (const [a, b, p] of OLD_PART) for (let n = a; n <= b; n++) {
  stockBeginnerOld[`/portfolio/stock-beginner/${n}/`] = `/portfolio/stock-beginner/part-${p}/`;
  stockBeginnerOld[`/portfolio/stock-beginner/${n}/slides/`] = `/portfolio/stock-beginner/part-${p}/slides/`;
}

export default defineConfig({
  site: SITE,
  redirects: {
    // 한 페이지(홈)로 합쳤으므로 옛 목록 주소는 해당 구역으로 보낸다
    '/portfolio/': '/#portfolio',
    // 주린이 강좌: 흔히 입력하는 주소
    '/stock-beginner/': '/portfolio/stock-beginner/',
    '/portfolio/stock-beginner/slides/': '/portfolio/stock-beginner/part-0/slides/',
    ...stockBeginnerOld,
    '/library/': '/#library',
    '/blog/': '/#blog',
    '/linux/week-01/': '/portfolio/linux/chapter-01/',
    '/linux/week-02/': '/portfolio/linux/chapter-02/',
    '/linux/week-03/': '/portfolio/linux/chapter-03/',
    '/linux/week-04/': '/portfolio/linux/chapter-04/',
    '/linux/week-05/': '/portfolio/linux/chapter-05/',
    '/linux/week-06/': '/portfolio/linux/chapter-06/',
    '/linux/week-07/': '/portfolio/linux/chapter-07/',
    '/linux/week-08/': '/portfolio/linux/chapter-08/',
    '/linux/week-09/': '/portfolio/linux/chapter-09/',
    '/linux/week-10/': '/portfolio/linux/chapter-10/',
    '/linux/week-11/': '/portfolio/linux/chapter-11/',
    '/linux/week-12/': '/portfolio/linux/chapter-12/',
    '/linux/': '/portfolio/linux/',
    '/linux/chapter-01/': '/portfolio/linux/chapter-01/',
    '/linux/chapter-02/': '/portfolio/linux/chapter-02/',
    '/linux/chapter-03/': '/portfolio/linux/chapter-03/',
    '/linux/chapter-04/': '/portfolio/linux/chapter-04/',
    '/linux/chapter-05/': '/portfolio/linux/chapter-05/',
    '/linux/chapter-06/': '/portfolio/linux/chapter-06/',
    '/linux/chapter-07/': '/portfolio/linux/chapter-07/',
    '/linux/chapter-08/': '/portfolio/linux/chapter-08/',
    '/linux/chapter-09/': '/portfolio/linux/chapter-09/',
    '/linux/chapter-10/': '/portfolio/linux/chapter-10/',
    '/linux/chapter-11/': '/portfolio/linux/chapter-11/',
    '/linux/chapter-12/': '/portfolio/linux/chapter-12/',
  },
  integrations: [
    starlight({
      title: '리눅스 입문',
      description: '윈도우 사용자를 위한 12주 리눅스 교육 과정',
      defaultLocale: 'root',
      locales: { root: { label: '한국어', lang: 'ko' } },
      customCss: ['./src/styles/tokens.css'],
      favicon: '/favicon.svg',
      // 오른쪽 "목차" 칼럼을 없애고, 대신 왼쪽 사이드바의 현재 챕터 밑에
      // 그 챕터의 목차를 바로 펼쳐 보여준다 (components.Sidebar 오버라이드).
      tableOfContents: false,
      components: {
        Sidebar: './src/components/Sidebar.astro',
        SiteTitle: './src/components/SiteTitle.astro',
      },
      // 교재별로 사이드바·제목·이전/다음 링크를 나눈다 (src/routeData.ts).
      routeMiddleware: './src/routeData.ts',
      // Starlight는 og:title·og:description·og:url·og:site_name 을 페이지마다 자동 생성한다.
      // 여기서는 이미지와 트위터 카드, 아이콘만 보탠다.
      head: [
        // 라이트 테마로 고정(저장된 다크 설정이 있어도 덮어쓴다)
        { tag: 'script', content: "try{localStorage.setItem('starlight-theme','light')}catch(e){}document.documentElement.dataset.theme='light'" },
        { tag: 'meta', attrs: { property: 'og:image', content: `${SITE}/og-linux.png` } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: '윈도우 사용자를 위한 리눅스 입문 — 12주 교육 커리큘럼' } },
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
        { tag: 'meta', attrs: { name: 'twitter:image', content: `${SITE}/og-linux.png` } },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
      ],
      sidebar: [
        { label: '과정 안내', link: '/portfolio/linux/' },
        {
          label: '챕터별 교재',
          items: [
            { label: 'Chapter 1 · 첫 접속', link: '/portfolio/linux/chapter-01/' },
            { label: 'Chapter 2 · 파일시스템', link: '/portfolio/linux/chapter-02/' },
            { label: 'Chapter 3 · 셸과 파이프', link: '/portfolio/linux/chapter-03/' },
            { label: 'Chapter 4 · 사용자와 권한', link: '/portfolio/linux/chapter-04/' },
            { label: 'Chapter 5 · 프로세스와 서비스', link: '/portfolio/linux/chapter-05/' },
            { label: 'Chapter 6 · 패키지·스토리지·로그', link: '/portfolio/linux/chapter-06/' },
            { label: 'Chapter 7 · 네트워크와 SSH', link: '/portfolio/linux/chapter-07/' },
            { label: 'Chapter 8 · 웹서버와 DB', link: '/portfolio/linux/chapter-08/' },
            { label: 'Chapter 9 · 컨테이너와 자동화', link: '/portfolio/linux/chapter-09/' },
            { label: 'Chapter 10 · 시스템 하드닝', link: '/portfolio/linux/chapter-10/' },
            { label: 'Chapter 11 · 탐지와 사고대응', link: '/portfolio/linux/chapter-11/' },
            { label: 'Chapter 12 · 최종 프로젝트', link: '/portfolio/linux/chapter-12/' },
          ],
        },
        // ── 리눅스 응용: 홈서버 (/portfolio/linux-advanced/) ──
        { label: '응용 과정 안내', link: '/portfolio/linux-advanced/' },
        {
          label: '응용 챕터',
          items: [
            { label: 'Chapter 1 · 홈서버 설치', link: '/portfolio/linux-advanced/chapter-01/' },
            { label: 'Chapter 2 · Tailscale 접속', link: '/portfolio/linux-advanced/chapter-02/' },
            { label: 'Chapter 3 · 서비스 운영 틀', link: '/portfolio/linux-advanced/chapter-03/' },
            { label: 'Chapter 4 · Claude Code 설치', link: '/portfolio/linux-advanced/chapter-04/' },
            { label: 'Chapter 5 · 작업 환경', link: '/portfolio/linux-advanced/chapter-05/' },
            { label: 'Chapter 6 · 안전하게 맡기기', link: '/portfolio/linux-advanced/chapter-06/' },
            { label: 'Chapter 7 · 서버 관리 시키기', link: '/portfolio/linux-advanced/chapter-07/' },
            { label: 'Chapter 8 · 자동화', link: '/portfolio/linux-advanced/chapter-08/' },
            { label: 'Chapter 9 · MCP와 비용', link: '/portfolio/linux-advanced/chapter-09/' },
            { label: 'Chapter 10 · 사진 (Immich)', link: '/portfolio/linux-advanced/chapter-10/' },
            { label: 'Chapter 11 · 영상 (Jellyfin)', link: '/portfolio/linux-advanced/chapter-11/' },
            { label: 'Chapter 12 · 비밀번호 (Vaultwarden)', link: '/portfolio/linux-advanced/chapter-12/' },
            { label: 'Chapter 13 · 광고 차단', link: '/portfolio/linux-advanced/chapter-13/' },
            { label: 'Chapter 14 · 스마트홈', link: '/portfolio/linux-advanced/chapter-14/' },
            { label: 'Chapter 15 · 감시와 저장소', link: '/portfolio/linux-advanced/chapter-15/' },
            { label: 'Chapter 16 · 문서와 메모', link: '/portfolio/linux-advanced/chapter-16/' },
            { label: 'Chapter 17 · 백업과 복구', link: '/portfolio/linux-advanced/chapter-17/' },
            { label: 'Chapter 18 · 감시와 보안', link: '/portfolio/linux-advanced/chapter-18/' },
            { label: 'Chapter 19 · 최종 프로젝트', link: '/portfolio/linux-advanced/chapter-19/' },
          ],
        },
        // ── 연준 경제 읽기 (/portfolio/econ/) ──
        { label: '교재 안내', link: '/portfolio/econ/' },
        {
          label: '챕터',
          items: [
            { label: '1 · 경제의 체온계 네 개', link: '/portfolio/econ/chapter-01/' },
            { label: '2 · 연준은 무엇을, 왜, 어떻게', link: '/portfolio/econ/chapter-02/' },
            { label: '3 · 연준의 장부: QE·QT·RMP', link: '/portfolio/econ/chapter-03/' },
            { label: '4 · 금융시장의 배관', link: '/portfolio/econ/chapter-04/' },
            { label: '5 · 뉴스 실전 독해', link: '/portfolio/econ/chapter-05/' },
          ],
        },
        { label: '약자 사전', link: '/portfolio/econ/glossary/' },
      ],
    }),
  ],
});
