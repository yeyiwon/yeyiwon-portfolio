/* Content lives here. Add a skill or a project by adding a line. */
window.SKILLS = [
  { group: 'Infra', items: [
    { name: 'Linux', icon: 'linux', move: 'waddle' }, { name: 'AWS', icon: 'aws', move: 'smile', learning: true }, { name: 'Docker', icon: 'docker', move: 'stack' }, { name: 'Networking', icon: 'net', move: 'ping' }, { name: 'Vercel', icon: 'vercel', move: 'drop' } ] },
  { group: 'Development', items: [
    { name: 'React', icon: 'react', move: 'orbit' }, { name: 'Next.js', icon: 'next', move: 'wipe' }, { name: 'TypeScript', icon: 'typescript', move: 'type' }, { name: 'Vue', icon: 'vue', move: 'drop' },
    { name: 'Three.js', icon: 'three', move: 'turn180' }, { name: 'Java', icon: 'java', move: 'steam' }, { name: 'Spring', icon: 'spring', move: 'sway' }, { name: 'MySQL', icon: 'mysql', move: 'nod' }, { name: 'Firebase', icon: 'firebase', move: 'sway' } ] },
  { group: 'Tools', items: [
    { name: 'n8n', icon: 'n8n', move: 'link' }, { name: 'Python', icon: 'python', move: 'turn180' }, { name: 'GitHub', icon: 'github', move: 'nod' }, { name: 'API', icon: 'api', move: 'braces' } ] },
  { group: 'AI', items: [
    { name: 'ChatGPT', icon: 'chatgpt', move: 'turn60' }, { name: 'Claude', icon: 'claude', move: 'burst' }, { name: 'Gemini', icon: 'gemini', move: 'twinkle' },
    { name: 'Codex', icon: 'codex', move: 'caret' }, { name: 'Ollama', icon: 'ollama', move: 'nod' } ] },
];
/* Vibe coding: small sites and tools. The thumbnail is the running screen itself; it opens sideways and plays.
   To add one, add a line: name, desc, preview (a short 3:2 mp4 of the real screen with a .webp of its first frame) and url.
   desc is one short line (about 22 Korean letters) shown under the name while the screen is open.
   Without a public url, give it a page instead: OPEN then leads to a project page like those of the folder.
   focus says which part shows while it is small: -1 left, 0 middle, 1 right */
window.APPS = [
  { name: 'GIOON', url: 'https://gioon.vercel.app', preview: 'assets/pv-gioon', desc: '사주로 보는 오늘의 운세와 행운의 양말', focus: 0.95 },
  { name: 'Speak Lab', url: 'https://speak-lab-pied.vercel.app', preview: 'assets/pv-speaklab', desc: '시험 시간 그대로 말해 보는 토익스피킹', focus: -1 },
  { name: 'DASH STUDIO', url: 'https://dash-studio-theta.vercel.app', preview: 'assets/pv-dash', desc: '보고용 대시보드를 꾸미고 저장하는 편집기', focus: -1 },
  { name: 'Prompt Maker', full: 'Photoreal Prompt Maker', url: 'https://photoreal-prompt-maker.vercel.app', preview: 'assets/pv-prompt', desc: '건축 모델을 실사로 바꿀 프롬프트 제작기', focus: -1 },
  { name: 'Motion Studio', url: '', preview: 'assets/pv-motion', desc: '영상과 모션그래픽을 만드는 Mac 앱',
    page: { id: 'motion-studio', name: 'MOTION STUDIO', kind: 'Desktop video editor', media: 'photo', src: 'assets/app-motion-in.webp', pos: '50% 50%', tone: 'plain',
      about: '짧은 영상과 모션그래픽을 만드는 개인용 Mac 앱입니다.',
      facts: [['Purpose', '반복되는 영상 편집을 내 컴퓨터 안에서 끝내고 싶어 만들었습니다.'],
        ['Role', '개인 프로젝트. 기획, 화면 설계, 개발을 맡았고 AI 코딩 도구와 함께 만들었습니다.'],
        ['Built', '영상 불러오기, 텍스트 배치와 스타일 편집, 타임라인, 재생, 내보내기 화면을 만들었습니다.'],
        ['Stack', ['Electron', 'React', 'TypeScript', 'Vite', 'FFmpeg']], ['Status', '0.1 버전. 혼자 쓰는 앱이라 공개 주소는 없습니다.']],
      more: ['assets/app-motion.webp'], links: [] } },
  { name: 'Carousel Studio', url: '', preview: 'assets/pv-carousel', desc: '카드뉴스를 만들고 편집하는 도구', focus: 0.4,
    page: { id: 'carousel-studio', name: 'CAROUSEL STUDIO', kind: 'Card news editor', media: 'photo', src: 'assets/app-carousel-in.webp', pos: '50% 20%', tone: 'plain',
      about: '템플릿을 고르고 글만 바꿔 카드뉴스를 만드는 편집기입니다.',
      facts: [['Purpose', '카드뉴스를 매번 처음부터 그리지 않으려고 만들었습니다.'],
        ['Role', '개인 프로젝트. 기획, 화면 설계, 개발을 맡았고 AI 코딩 도구와 함께 만들었습니다.'],
        ['Built', '12종 템플릿, 글 편집, 슬라이드 순서 변경과 복제, 되돌리기, 휴대폰 크기 미리보기를 만들었습니다.'],
        ['Stack', ['React', 'TypeScript', 'Vite']], ['Status', '개인 작업용이라 공개 주소는 없습니다.']],
      more: ['assets/app-carousel.webp'], note: '화면 속 브랜드 이름은 촬영용으로 바꾼 것입니다.', links: [] } },
];
/* The folder. The order here is the order of the cards; add, remove or move a block to change it. The first four stand in front, the rest behind them.
   media: photo (one picture), console (a terminal that opens into a screen), glasses (a mark with phone screens) */
window.PROJECTS = [
  { id: 'form', name: 'FORM', kind: 'Architectural visualization', media: 'photo', src: 'assets/form.webp', pos: '66% 50%', compare: 'assets/form-render.webp', tone: 'light',
    about: 'SketchUp 모델을 열고 시점을 고르면, 내 컴퓨터에서 바로 사진 같은 이미지로 렌더링합니다.',
    facts: [['Purpose', 'API 키나 유료 서비스 없이 인테리어 모델을 실사 이미지로 만들기 위해 시작했습니다.'],
      ['Role', '개인 프로젝트. 기획, 화면 설계, 개발을 맡았고 AI 코딩 도구와 함께 만들었습니다.'],
      ['Built', 'Cycles로 장면을 먼저 렌더링한 뒤 로컬 AI가 재질과 빛만 바꿉니다. 인쇄물, 윤곽, 깊이는 마스크로 보호합니다. 결과는 4K나 8K PNG로 저장되고 사용한 카메라와 프롬프트가 함께 남습니다.'],
      ['Stack', ['Python', 'Blender Cycles', 'SDXL', 'ControlNet', 'Three.js']], ['Status', '0.4.5 알파. Windows와 Apple Silicon에서 동작하며 코드 서명은 아직 없습니다.']],
    more: ['assets/form-close.webp'], links: [['GitHub', 'https://github.com/yeyiwon/FORM']] },
  { id: 'autonomy', name: 'AUTONOMY', kind: 'Automation console', media: 'console', src: 'assets/autonomy.webp', lines: ['collect', 'analyze', 'approvals'], tone: 'light',
    about: '공개 데이터를 정해진 시간에 모으고, 모든 정보에 출처를 남기는 개인용 자동화 콘솔입니다.',
    facts: [['Purpose', '자동으로 모은 자료는 어디서 왔는지 모르면 믿기 어렵습니다. 근거를 끝까지 따라갈 수 있게 만들었습니다.'],
      ['Role', '개인 프로젝트. 기획, 화면 설계, 개발을 맡았고 AI 코딩 도구와 함께 만들었습니다.'],
      ['Built', '모든 기록에 원본 주소, 수집 시각, 원본 파일을 함께 저장하고 사실과 추정을 따로 둡니다. 외부 게시는 시스템이 하지 않고 사람이 승인하거나 거절합니다.'],
      ['Stack', ['Python', 'React', 'TypeScript']], ['Status', '개발 중. 내 컴퓨터에서 실행합니다.']],
    more: ['assets/autonomy.webp', 'assets/autonomy-graph.webp'], links: [] },
  { id: 'bello', name: 'BELLO', kind: 'Wardrobe app', media: 'glasses', src: 'assets/glasses.webp', phones: ['assets/bello-1.webp', 'assets/bello-2.webp'], tone: 'dark',
    about: '이미 가진 옷으로 코디를 만들고, 그날 입은 옷을 기록하는 옷장 앱입니다.',
    facts: [['Purpose', '쇼핑 추천이 아니라 내 옷장에서 오늘 입을 옷을 고르기 위해 만들었습니다.'],
      ['Role', '개인 프로젝트. 기획과 디자인 방향을 정하고 AI 도구와 함께 개발했습니다.'],
      ['Built', '옷을 촬영해 등록하고, 홈 화면에서 한 벌씩 바꿔 보며, 입은 날의 코디로 저장합니다. 옷과 사진은 기기 안의 IndexedDB에만 보관합니다.'],
      ['Stack', ['React', 'TypeScript', 'Vite', 'Motion', 'Capacitor']], ['Status', '모바일 알파. 샘플 옷장으로 열어 볼 수 있습니다.']],
    more: [], links: [['Visit site', 'https://personal-fashion-app.vercel.app/?agent-preview=sample#/closet'], ['GitHub', 'https://github.com/yeyiwon/personal-fashion-app']] },
  { id: 'winterlight', name: 'WINTERLIGHT', kind: 'Shared winter world', media: 'photo', src: 'assets/wl-world.webp', pos: '74% 0%', tone: 'light',
    about: '브라우저에서 여러 사람이 함께 걷고, 타고, 트리를 꾸미는 3D 겨울 공원입니다.',
    facts: [['Purpose', '설치나 가입 없이 사람들이 한 공간에서 만날 수 있게 하고 싶었습니다.'],
      ['Role', '개인 프로젝트. 세계관과 공간 기획, 개발, 배포를 맡았고 AI 코딩 도구와 함께 만들었습니다.'],
      ['Built', '움직임과 채팅을 WebSocket으로 동기화합니다. 서비스 상태를 보는 대시보드는 CLOUD OPS로 따로 분리했습니다.'],
      ['Stack', ['Three.js', 'JavaScript', 'Cloudflare Workers', 'D1', 'Vercel']], ['Status', '운영 중입니다.']],
    more: ['assets/winterlight.webp'], links: [['Visit site', 'https://moru-winter-park.vercel.app'], ['GitHub', 'https://github.com/yeyiwon/moru-winter-park']] },
  { id: 'dallaem', name: '같이 달램', kind: 'Meetup web app, team project', media: 'photo', src: 'assets/dallaem.webp', pos: '14% 50%', tone: 'dark',
    about: '모임을 찾고, 참여하고, 직접 열고, 후기를 남기는 웹 서비스입니다.',
    facts: [['Purpose', '바쁜 일상에서 잠깐 쉬어 갈 모임을 쉽게 찾고 만들 수 있게 하는 팀 프로젝트입니다.'],
      ['Role', '프론트엔드 4명이 함께 만들었습니다. 인증, 마이페이지, 프로필 수정, 달력, 모달, 공통 컴포넌트를 맡았습니다.'],
      ['Built', '폼 검증과 API 커스텀 훅, 로그인 상태에 따라 바뀌는 상단 메뉴, 이미지 업로드를 구현했습니다.'],
      ['Stack', ['Next.js 14', 'TypeScript', 'React Query', 'Jotai', 'React Hook Form', 'Zod', 'Tailwind CSS', 'Jest']], ['Status', '배포된 사이트를 열어 볼 수 있습니다. 지금은 등록된 모임이 없습니다.']],
    more: ['assets/dallaem-list.webp'], links: [['Visit site', 'https://rest-mate.vercel.app/gatherings'], ['GitHub', 'https://github.com/fesi-05-01/frontend']] },
  { id: 'pelagia', name: 'PELAGIA', kind: 'Immersive ocean world', media: 'photo', src: 'assets/pelagia.webp', pos: '56% 50%', tone: 'light',
    about: '해저 수족관을 걷고 물속으로 들어가 돌고래를 만나는 3D 웹 공간입니다.',
    facts: [['Purpose', '브라우저에서도 정말 물속에 들어온 듯한 공간을 만들 수 있는지 확인하고 싶었습니다.'],
      ['Role', '개인 프로젝트. 세계관과 공간의 방향을 정하고 AI 코딩 도구와 함께 만들었습니다.'],
      ['Built', '물결이 바닥에 비치는 빛, 깊이에 따라 달라지는 색과 시야, 헤엄치는 돌고래와 물고기 떼, 해파리관과 대형 수조를 실시간으로 그립니다.'],
      ['Stack', ['Three.js', 'JavaScript', 'GLSL', 'Vite']], ['Status', '개발 중. 아직 공개하지 않았습니다.']],
    more: ['assets/pelagia-swim.webp', 'assets/pelagia-hall.webp'], links: [] },
  { id: 'cloudops', name: 'CLOUD OPS', kind: 'Operations dashboard', media: 'photo', src: 'assets/cloudops.webp', pos: '0% 0%', tone: 'light',
    about: 'WINTERLIGHT의 배포, 인프라, 장애, 비용을 한 화면에서 보는 읽기 전용 대시보드입니다.',
    facts: [['Purpose', '만든 서비스를 운영자의 눈으로 지켜보는 경험을 쌓기 위해 만들었습니다.'],
      ['Role', '개인 프로젝트. 기획, 화면 설계, 개발을 맡았고 AI 코딩 도구와 함께 만들었습니다.'],
      ['Built', '모든 수치에 출처를 붙여 데모와 실제 값을 구분하고, 얻지 못한 값은 숫자 대신 연동 필요로 표시합니다. 원본 서비스에는 읽기 요청만 보냅니다.'],
      ['Stack', ['Next.js', 'TypeScript', 'Tailwind CSS', 'Recharts']], ['Status', '0.1 버전. 일부 실제 지표는 아직 연결 전입니다.']],
    more: ['assets/cloudops-light.webp'], note: '화면의 수치는 데모 데이터입니다.', links: [['GitHub', 'https://github.com/yeyiwon/winterlight-cloud-ops']] },
];
