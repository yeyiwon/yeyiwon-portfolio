// 전시 데이터. 배열 순서가 화면 순서다.
// 기본은 최근 업데이트순, WINTERLIGHT만 사용자 요청으로 두 번째에 둔다.
// 날짜: GitHub 저장소 생성일·마지막 push (2026-12-12 확인). AUTONOMY·Creator Pipeline은 로컬 파일 수정일.
// idea: 각 작품을 만든 아이디어. README에서 옮긴 초안이므로 실제 계기로 바꿔 쓴다.
// status: live 공개 배포 · guarded 배포·접근 제한 · wip 진행 중 · soon 준비 중

window.WORKS = [
  {
    id: "bello",
    title: "BELLO",
    category: "apps",
    summary: "실제 보유한 옷으로 다음 착장을 준비하는 AI 드레스룸",
    idea: "옷장에 이미 있는 옷만으로 내일 입을 옷을 정할 수 있다면.",
    started: "2026.11.27",
    updated: "2026.12.11",
    status: "wip",
    statusLabel: "개발 중 · 미완성",
    links: [{ label: "GitHub", href: "https://github.com/yeyiwon/personal-fashion-app" }],
    cover: { plate: "lilac" }, // 미완성: 예전 캡처는 쓰지 않는다
  },
  {
    id: "winterlight",
    title: "WINTERLIGHT",
    category: "creative",
    summary: "설치 없이 링크 하나로 들어오는 웹 위의 겨울 공원",
    idea: "여러 사람이 같은 겨울밤에 모여 함께 걷고, 같은 하늘의 불꽃놀이를 볼 수 있다면.",
    started: "2026.11.16",
    updated: "2026.11.25",
    status: "live",
    statusLabel: "공개 배포 · v61",
    links: [
      { label: "입장하기", href: "https://moru-winter-park.vercel.app" },
      { label: "GitHub", href: "https://github.com/yeyiwon/moru-winter-park" },
    ],
    cover: { src: "assets/work/winterlight-cover.jpg", alt: "WINTERLIGHT — 겨울밤 성과 불꽃놀이", pos: "50% 30%" },
  },
  {
    id: "autonomy",
    title: "AUTONOMY",
    category: "engineering",
    summary: "공개 정보원에서 데이터를 모으고 근거를 보존하는 수집 엔진",
    idea: "수익 기회를 감이 아니라, 출처가 끝까지 남는 데이터로 찾을 수 있다면.",
    started: "2026.12.09",
    updated: "2026.12.10",
    status: "wip",
    statusLabel: "진행 중 · Step 01",
    links: [],
    cover: { terminal: ["autonomy collect --analyze", "autonomy sources probe", "autonomy opportunities --explain", "autonomy export"] },
  },
  {
    id: "dash-studio",
    title: "DASH STUDIO",
    category: "apps",
    summary: "위젯을 골라 만드는 대시보드 스튜디오",
    idea: "보고서용 대시보드를 위젯만 골라 바로 이미지와 PPT로 뽑을 수 있다면.",
    started: "2026.12.07",
    updated: "2026.12.09",
    status: "live",
    statusLabel: "공개 배포",
    links: [
      { label: "사이트", href: "https://dash-studio-theta.vercel.app" },
      { label: "GitHub", href: "https://github.com/yeyiwon/dash-studio" },
    ],
    cover: { src: "assets/work/dash-board.jpg", alt: "DASH STUDIO 대시보드 위젯 화면", pos: "0 30%" },
  },
  {
    id: "creator-pipeline",
    title: "Creator Pipeline",
    category: "apps",
    summary: "실제 서비스 화면으로 제품 영상을 만드는 영상 편집 도구",
    idea: "느린 노트북에서도 실제 서비스 화면으로 끊김 없는 제품 영상을 만들 수 있다면.",
    started: "2026.12.09",
    updated: "2026.12.09",
    status: "wip",
    statusLabel: "진행 중",
    links: [],
    cover: { src: "assets/work/creator-type.jpg", alt: "WINTERLIGHT 릴 자막 타이포 시안", pos: "50% 40%" },
  },
  {
    id: "winterlight-cloud-ops",
    title: "WINTERLIGHT Cloud Ops",
    category: "engineering",
    summary: "운영 중인 서비스를 따로 보는 읽기 전용 관측 대시보드",
    idea: "운영 중인 서비스를 건드리지 않고 상태만 따로 지켜볼 수 있다면.",
    started: "2026.11.21",
    updated: "2026.11.22",
    status: "wip",
    statusLabel: "진행 중 · v0.2 · mock 데이터",
    links: [
      { label: "사이트", href: "https://winterlight-cloud-ops.vercel.app" },
      { label: "GitHub", href: "https://github.com/yeyiwon/winterlight-cloud-ops" },
    ],
    cover: { src: "assets/work/cloudops-dark.jpg", alt: "WINTERLIGHT Cloud Ops 개요 화면 (mock 데이터)", pos: "0 0" },
  },
  {
    id: "pelagia",
    title: "PELAGIA",
    category: "creative",
    summary: "소개를 준비하고 있습니다",
    idea: "",
    started: "—",
    updated: "—",
    status: "soon",
    statusLabel: "준비 중",
    links: [],
    cover: { plate: "deep" },
  },
];

// 사이드 작품: 일상에서 필요해서 만든 사이트와 앱
window.SIDE = [
  { year: "2026", title: "퇴근하자", idea: "회계·재무 실무자의 반복 업무를 프롬프트와 대시보드로 줄일 수 있다면.", note: "배포됨 · 비밀번호 보호", href: "https://github.com/yeyiwon/wanna-clock-out", label: "GitHub" },
  { year: "2026", title: "GIOON", idea: "매일 보는 운세를 오늘의 색과 신을 양말로 바꿔 준다면.", note: "공개 배포", href: "https://gioon.vercel.app", label: "사이트" },
  { year: "2026", title: "Speak Lab", idea: "토익스피킹 복습부터 실전 녹음까지 혼자서 한 흐름으로 연습할 수 있다면.", note: "공개 배포", href: "https://speak-lab-pied.vercel.app", label: "사이트" },
  { year: "2024", title: "MySNS", idea: "React와 Firebase로 SNS의 기본 흐름을 처음부터 끝까지 만들어 본다면.", note: "공개 배포", href: "https://mysnsproject-77f84.web.app/", label: "사이트" },
];

// 팀 프로젝트
window.TEAM = [
  { period: "2024.12 – 2025.03", title: "같이 달램", team: "4인 팀", body: "모임을 찾고, 직접 열고, 리뷰를 남기는 서비스를 4명이 함께 만들었습니다. Next.js·TypeScript로 REST API를 연결했습니다.", href: "https://together-project-navy.vercel.app", label: "사이트" },
];

window.CATEGORIES = { engineering: "엔지니어링", apps: "앱 · 도구", creative: "크리에이티브" };
