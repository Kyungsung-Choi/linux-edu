export interface Project {
  slug: string;
  /** 어느 구역에 나오는지: portfolio(제작한 교재·과정) / library(계속 쌓이는 자료) */
  section: 'portfolio' | 'library';
  title: string;
  kind: string;
  /** 포트폴리오 안의 분류(첫 화면에서 이 순서로 묶어 보여 줌) */
  category?: 'IT·리눅스' | '경제·뉴스' | '전자·하드웨어' | 'AI 활용' | '개발 도구';
  summary: string;
  tags: string[];
  href: string;
  status: '진행 중' | '완료' | '목차 공개' | '준비 중';
  progress?: { done: number; total: number };
  year: number;
  /** true면 카드를 눌렀을 때 새 창(탭)으로 연다 */
  newWindow?: boolean;
  /** true면 운영자(ADMIN_UIDS)로 로그인했을 때만 카드가 보인다. 주소 자체는 공개 페이지 소스에 남는다 */
  adminOnly?: boolean;
}

/** 항목을 추가하려면 이 배열에 객체 하나만 넣으면 된다. section 으로 포트폴리오/자료실을 가른다. */
export const projects: Project[] = [
  {
    slug: 'linux',
    section: 'portfolio',
    category: 'IT·리눅스',
    title: '윈도우 사용자를 위한 리눅스 입문',
    kind: '교육 커리큘럼',
    summary:
      'GUI만 써온 사람을 위한 12주 과정. 명령어 암기가 아니라 왜 그렇게 만들어졌는지를 가르칩니다. 각 설계 결정의 역사적 배경과 절별 실습을 함께 담았습니다.',
    tags: ['Ubuntu 24.04', '서버 운영', '보안 하드닝'],
    href: '/portfolio/linux/',
    status: '완료',
    progress: { done: 12, total: 12 },
    year: 2026,
  },
  {
    slug: 'linux-advanced',
    section: 'portfolio',
    category: 'IT·리눅스',
    title: '리눅스 응용: 홈서버와 서버 속 클로드',
    kind: '교육 커리큘럼',
    summary:
      '입문을 마친 사람을 위한 19챕터 과정. 공유기 뒤의 집 서버에 Claude Code를 안전하게 설치하고, 사진·비밀번호·광고 차단·스마트홈 같은 가족 서비스를 올린 뒤 백업과 복구까지 훈련합니다.',
    tags: ['홈서버', 'Claude Code', 'Tailscale', 'Docker'],
    href: '/portfolio/linux-advanced/',
    status: '완료',
    progress: { done: 19, total: 19 },
    year: 2026,
  },
  {
    slug: 'econ',
    section: 'portfolio',
    category: '경제·뉴스',
    title: '연준 뉴스를 읽기 위한 경제 기초',
    kind: '교육 교재',
    summary:
      '경제 비전공자를 위한 2시간 개념 교재. 거시경제 지표에서 연준의 금리·장부 정책(QE·QT·RMP), 국채·레포 시장까지 뉴스에 필요한 만큼만, 각 개념이 왜 생겼는지부터 설명합니다.',
    tags: ['거시경제', '통화정책', '금융시장', '약자 사전'],
    href: '/portfolio/econ/',
    status: '완료',
    progress: { done: 5, total: 5 },
    year: 2026,
  },
  {
    slug: 'stock-beginner',
    section: 'portfolio',
    category: '경제·뉴스',
    title: '주린이 경제공부',
    kind: '교육 커리큘럼',
    summary:
      '부자 아빠의 현금흐름, 바빌론 부자들의 저축 원칙, 절약·보험·연금 같은 우리 집 경제에서 시작해 경제 기본 개념, 자산별 수익률·변동성과 목표 수익률, 국내외 ETF, 재무제표를 익히고, 미스터 마켓·안전마진·경제적 해자 같은 가치투자 개념과 그레이엄·버핏·멍거로 이어지는 계보, 한국형 가치투자까지 공부하는 42회 과정. 42회 전체를 공개했습니다.',
    tags: ['가계 경제', '재무제표', '가치투자', '버핏·멍거'],
    href: '/portfolio/stock-beginner/',
    status: '진행 중',
    year: 2026,
    newWindow: true,
  },
  {
    slug: 'press',
    section: 'portfolio',
    category: '경제·뉴스',
    title: '브리핑 자료',
    kind: '매일 업데이트',
    summary:
      '해외 경제·비즈니스 기사와 기업 공시 리포트를 쉬운 한국어로 요약해 날짜별로 쌓아 둡니다. 새 창에서 문서를 골라 신문 형태의 요약을 읽을 수 있습니다. 문서마다 구성이 다를 수 있습니다.',
    tags: ['기사 요약', '공시 리포트', '날짜별 아카이브', '쉬운 한국어'],
    href: '/portfolio/press/',
    status: '진행 중',
    year: 2026,
    newWindow: true,
  },
  {
    slug: 'mankiw',
    section: 'portfolio',
    category: '경제·뉴스',
    title: '맨큐의 경제학',
    kind: '학습 노트',
    summary:
      '맨큐의 『경제학』을 장별로 정리한 학습 노트. 경제학의 10대 기본원리, 경제학자처럼 생각하기, 상호의존성과 교역의 이득, 시장의 수요와 공급까지 1~4장을 핵심 용어·요약과 직접 그린 그래프로 담았습니다.',
    tags: ['경제학 원론', '수요와 공급', '비교우위'],
    href: '/api/press-private?f=docs/mankiw.html',
    status: '진행 중',
    year: 2026,
    newWindow: true,
    adminOnly: true,
  },
  {
    slug: 'intl-finance',
    section: 'portfolio',
    category: '경제·뉴스',
    title: '국제재무관리',
    kind: '학습 노트',
    summary:
      'Eun·Resnick·Chuluun의 『International Financial Management』 9판을 장별로 정리한 학습 노트. 세계화와 다국적기업, 국제통화제도와 환율제도, 국제수지, 기업지배구조까지 1~4장을 핵심 용어·요약과 함께 담았습니다.',
    tags: ['국제재무', '환율제도', '국제수지', '기업지배구조'],
    href: '/api/press-private?f=docs/intl-finance.html',
    status: '진행 중',
    year: 2026,
    newWindow: true,
    adminOnly: true,
  },
  {
    slug: 'industry-notes',
    section: 'portfolio',
    category: '경제·뉴스',
    title: '산업분석 학습노트',
    kind: '학습 노트',
    summary:
      '네이버 증권 리서치의 산업분석 게시판에서 일일 리포트를 뺀 심층 보고서만 골라 매주 핵심을 정리합니다. 주차별 한눈에 보기, 업종별 핵심 정리·용어 노트·생각해 볼 점을 담았고, 이후 게시물부터 새 주를 덧붙입니다.',
    tags: ['산업분석', '증권사 리포트', '주간 정리', '용어 노트'],
    href: '/api/press-private?f=docs/industry-notes.html',
    status: '진행 중',
    year: 2026,
    newWindow: true,
    adminOnly: true,
  },
  {
    slug: 'stock-screener',
    section: 'portfolio',
    category: '경제·뉴스',
    title: '한국 주식 스크리너',
    kind: '개인 도구',
    summary:
      '재무제표·이익수익률·안전마진으로 한국 종목을 걸러 보고, 관심종목에 매수가 알림을 걸어 두는 스크리너. 내 컴퓨터의 데이터베이스를 쓰므로 이 컴퓨터에서 앱(3000번 포트)을 켜 둔 때만 열립니다.',
    tags: ['스크리너', '재무제표', '안전마진', '관심종목'],
    href: 'http://localhost:3000/kr',
    status: '진행 중',
    year: 2026,
    newWindow: true,
    adminOnly: true,
  },
  {
    slug: 'oecd',
    section: 'portfolio',
    category: '경제·뉴스',
    title: 'OECD 보고서 및 연구논문',
    kind: '자료 브리핑',
    summary:
      'OECD 출판물 메뉴의 보고서·연구논문·정책 브리프 목록을 최신순으로 보여 줍니다. 필요한 보고서는 읽고 브리핑으로 요약해 올리며, 요약이 된 보고서에는 브리핑 보기 버튼이 붙습니다.',
    tags: ['OECD', '보고서 목록', '연구논문', '브리핑 요약'],
    href: '/portfolio/oecd/',
    status: '진행 중',
    year: 2026,
    newWindow: true,
  },
  {
    slug: 'econ-reports',
    section: 'portfolio',
    category: '경제·뉴스',
    title: '경제 리포트 브리핑',
    kind: '자료 브리핑',
    summary:
      '연준, 뉴욕 연은, 미 의회예산처, BIS, 한국은행, KDI, 국회예산정책처가 새로 올린 자료를 모아 중요도별로 보여 주고, 그중 고른 리포트는 신문 형태로 요약해 올립니다.',
    tags: ['중앙은행', '국책연구', '새 자료 목록', '브리핑 요약'],
    href: '/portfolio/econ-reports/',
    status: '진행 중',
    year: 2026,
    newWindow: true,
  },
  {
    slug: 'tube-amp',
    section: 'portfolio',
    category: '전자·하드웨어',
    title: '진공관 앰프 입문 강좌',
    kind: '교육 커리큘럼',
    summary:
      '전자회로를 전혀 몰라도 브레드보드와 멀티미터로 부품의 기능을 직접 익히고, 마지막에 진공관 앰프를 PCB로 설계·제작하는 과정. 현재는 목차와 0~1부(시작하기, 전기 기초)를 공개했고, 나머지 강좌는 한 편씩 추가합니다.',
    tags: ['전자회로 기초', '진공관', 'PCB 설계', '브레드보드'],
    href: '/portfolio/tube-amp/',
    status: '진행 중',
    year: 2026,
    newWindow: true,
  },
  {
    slug: 'electronics-basics',
    section: 'portfolio',
    category: '전자·하드웨어',
    title: '전자회로 기초 입문 강좌',
    kind: '교육 커리큘럼',
    summary:
      '전기 지식이 전혀 없어도 브레드보드와 측정 기계로 부품이 하는 일을 직접 확인하며 배우는 30회 과정. 전압·전류부터 트랜지스터, 연산증폭기, 아두이노까지. 현재는 목차를 공개했고 강좌는 한 편씩 추가합니다.',
    tags: ['전자회로 기초', '브레드보드', '트랜지스터', '아두이노'],
    href: '/portfolio/electronics-basics/',
    status: '목차 공개',
    year: 2026,
    newWindow: true,
  },
  {
    slug: 'ai-tips',
    section: 'library',
    category: 'AI 활용',
    title: 'AI를 활용한 UI구성 TIP',
    kind: 'TIP 모음',
    summary:
      'AI에게 화면을 시킬 때 도움이 되는 팁. UI 컴포넌트 이름과 웹사이트 시안을 많이 보면 왜 좋은지 설명하고, 눌러서 들어가 볼 수 있는 참고 사이트를 모았습니다.',
    tags: ['UI 컴포넌트', '웹 디자인 참고', '프롬프트 팁'],
    href: '/portfolio/ai-tips/',
    status: '진행 중',
    year: 2026,
  },
  {
    slug: 'github-guide',
    section: 'library',
    category: '개발 도구',
    title: 'GitHub에서 좋은 소스 찾아 쓰기',
    kind: '단계별 매뉴얼',
    summary:
      'GitHub에서 쓸 만한 소스를 찾고, 고르고, 내 컴퓨터에서 실행해 보고, 내 사이트에 가져오는 과정을 8단계로 정리했습니다. 단계마다 성공 기준이 있습니다.',
    tags: ['GitHub', '단계별 따라 하기', '라이선스'],
    href: '/portfolio/github-guide/',
    status: '진행 중',
    year: 2026,
  },
];
