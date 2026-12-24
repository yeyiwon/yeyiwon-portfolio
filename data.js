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
   media: photo (one picture), console (a terminal that opens into a screen), wardrobe (clothes that move over for the phone screens)
   clip: a short recording that takes the place of the picture once the page is open. enter: how the page is entered (snow, water, wear, flow, wipe)
   eng: what stands behind it. a is a drawing of how it is put together: rows from top to bottom, each box [name, what it does, 'plan' if it does not exist yet], and between two rows a word on what passes. Every number comes from the documents of that project, every code line from its source */
window.PROJECTS = [
  { id: 'form', name: 'FORM', kind: 'Architectural visualization', media: 'photo', src: 'assets/form.webp', pos: '66% 50%', compare: 'assets/form-render.webp', enter: 'wipe', tone: 'light',
    about: 'SketchUp 모델을 열고 시점을 고르면, 내 컴퓨터에서 바로 사진 같은 이미지로 렌더링합니다.',
    facts: [['Purpose', 'API 키나 유료 서비스 없이 인테리어 모델을 실사 이미지로 만들기 위해 시작했습니다.'],
      ['Role', '로컬 렌더링 순서와 보호할 영역을 정하고, 같은 모델로 결과를 비교하며 고쳤습니다. 코드는 AI 도구와 함께 썼습니다.'],
      ['Built', 'Cycles로 장면을 먼저 렌더링한 뒤 로컬 AI가 재질과 빛만 바꿉니다. 인쇄물, 윤곽, 깊이는 마스크로 보호합니다. 결과는 4K나 8K PNG로 저장되고 사용한 카메라와 프롬프트가 함께 남습니다.'],
      ['Stack', ['Python', 'Blender Cycles', 'SDXL', 'ControlNet', 'Three.js']], ['Status', '0.4.5 알파. Windows와 Apple Silicon에서 동작하며 코드 서명은 아직 없습니다.']],
    more: ['assets/form-close.webp'], links: [['GitHub', 'https://github.com/yeyiwon/FORM']] },
  { id: 'autonomy', name: 'AUTONOMY', kind: 'Automation console', media: 'console', src: 'assets/autonomy.webp', lines: ['collect', 'analyze', 'approvals'], enter: 'flow', tone: 'light',
    about: '공개 데이터를 정해진 시간에 모으고, 여러 작업자가 나눠 처리한 결과를 사람이 승인하는 자동화 콘솔입니다.',
    facts: [['Purpose', '자동으로 모은 자료는 어디서 왔는지 모르면 믿기 어렵습니다. 근거를 끝까지 따라갈 수 있게 만들었습니다.'],
      ['Role', '무엇을 자동으로 하고 무엇은 꼭 사람이 승인할지 정했습니다. 구현은 AI 코딩 도구와 나눠 맡고, 결과는 테스트와 원문 대조로 확인했습니다.'],
      ['Built', '정보 수집, 작업 대기열, 작업자 배정, 결과 검증, 승인함, 백업과 긴급 중단을 만들었습니다.'],
      ['Stack', ['Python', 'SQLite', 'React', 'TypeScript', 'launchd']], ['Status', '개인용으로 내 Mac에서 실행합니다. 외부 게시는 자동으로 하지 않습니다.']],
    more: ['assets/autonomy.webp', 'assets/autonomy-graph.webp'], links: [],
    eng: [
      { t: '한눈에 보는 구성', p: '수집부터 승인까지 한 방향으로 흐릅니다. 바깥으로 나가는 행동은 마지막 승인 칸을 지나지 않으면 실행되지 않습니다.', f: 'docs/OPERATIONS.md',
        a: [[['Collectors', '정해진 시간에 공개 데이터 수집']], '원문 주소와 함께 저장', [['SQLite', '기록, 작업 대기열, 승인 내역']], '한 작업은 한 작업자에게만', [['Workers', '분석과 정리'], ['Checks', '인용 주소와 결과 파일 확인']], '되돌리기 어려운 일만', [['Approval', '사람이 승인']]] },

      { t: '승인 없이는 배정되지 않는 작업', p: '게시나 구매처럼 되돌리기 어려운 작업은 승인 기록이 맞아야만 작업자에게 갑니다. 승인은 한 번 쓰면 사라져서, 중간에 끊겨도 같은 승인으로 다시 실행되지 않습니다.', f: 'runtime/jobs.py',
        c: "UPDATE rt_jobs\n   SET status='leased', worker_id=?, lease_until=?\n WHERE job_id=? AND status='queued'\n\nif c.rowcount == 1:  # 다른 Worker가 먼저 가져갔으면 0" },
      { t: 'AI가 스스로 채점하지 않는 검증', p: '결과가 맞는지는 코드가 확인합니다. 인용한 주소가 실제로 수집한 기록에 있는지, 결과 파일이 있는지, 외부로 나간 행동이 0건인지 봅니다.', f: 'agents/cognitive.py',
        c: 'found = sum(1 for u in urls if repo.db.execute(\n    "SELECT 1 FROM records WHERE url=?", (u,)).fetchone())\nchecks.append({"check": "인용 출처가 수집 DB 에 존재",\n               "ok": found == len(urls)})' },
      { t: '멈추고 되돌리는 방법', p: '긴급 중단은 새 작업 배정을 바로 멈추고 콘솔은 살려 둡니다. 백업은 하루 한 번, 해시와 무결성을 확인한 뒤에만 복원합니다.', f: 'docs/OPERATIONS.md', n: [['120', '통합 단계에서 통과한 자동 테스트'], ['14', '보관하는 최근 자동 백업']] } ] },
  { id: 'bello', name: 'BELLO', kind: 'Wardrobe app, container lab', media: 'wardrobe', src: 'assets/be2-trench.webp', wear: ['trench', 'skirt', 'polo', 'slingbag', 'slingback'], phones: ['assets/be2-look.webp', 'assets/be2-closet.webp'], clip: 'assets/be2-look.mp4', enter: 'wear', tone: 'dark',
    about: '이미 가진 옷으로 코디를 만들고, 그날 입은 옷을 기록하는 옷장 앱입니다.',
    facts: [['Purpose', '쇼핑 추천이 아니라 내 옷장에서 오늘 입을 옷을 고르기 위해 만들었습니다.'],
      ['Role', '화면 흐름과 디자인 방향을 정하고, 촬영부터 저장까지 직접 써 보며 고칠 것을 골랐습니다. 구현은 AI 도구와 함께 했습니다.'],
      ['Built', '옷 촬영과 배경 분리, 색과 종류 추천, 코디 교체, 저장한 코디와 캘린더 기록, 여행 옷 계획을 만들었습니다.'],
      ['Stack', ['React', 'TypeScript', 'Vite', 'ONNX Runtime Web', 'Motion', 'Capacitor']], ['Status', '모바일 알파. 공개 주소는 아직 열지 않았고 실제 iPhone 확인이 남아 있습니다.']],
    more: ['assets/be2-item.webp', 'assets/be2-ask.webp', 'assets/be2-saved.webp'], tall: true, note: '화면 속 옷은 샘플 옷장입니다.', links: [['GitHub', 'https://github.com/yeyiwon/personal-fashion-app']],
    eng: [
      { t: '서버 쪽 구성', p: '옷장은 기기 안에서 돌아가고, 기기 사이 동기화와 오래 걸리는 작업만 서버로 보내도록 나눴습니다. 밖으로 열린 문은 nginx 하나뿐이고, 데이터베이스와 작업자는 인터넷으로 나갈 수 없습니다. 클라우드의 Linux 가상 머신에서 Docker로 실행했고, 공개 서비스에는 아직 쓰지 않습니다.', f: 'docs/infra/linux-container-lab.md',
        a: [[['nginx', '유일한 공개 포트, 속도 제한']], 'app network', [['API', 'Node 22. 동기화, 작업 접수, 상태 확인']], 'data network, 외부 연결 없음', [['Worker', '오래 걸리는 작업'], ['PostgreSQL 16', '기록과 작업 대기열']]],
        n: [['28 / 28', '구성 점검과 장애 훈련 통과'], ['1,029 → 61ms', '작업을 넣고 끝날 때까지, 중앙값']] },
      { t: '데이터베이스를 멈췄더니 API까지 죽었다', p: '증상은 502였습니다. 로그를 따라가 보니 쉬고 있던 연결에서 난 오류를 아무도 받지 않아 프로세스가 끝난 것이었습니다. 오류를 받아 기록하게 고친 뒤, 데이터베이스가 멈추면 준비 상태만 503이 되고 돌아오면 저절로 회복합니다. 이 상황은 훈련 항목으로 남겼습니다.', f: 'server/runtime/db.ts',
        c: "pool.on('error', e => console.log(JSON.stringify(\n  { ev: 'db.idle_error', error: e.message })));", n: [['503 / 200', '데이터베이스가 멈췄을 때 준비 상태와 생존 상태']] },
      { t: '작업자를 계속 죽이는 작업', p: '메모리를 넘긴 작업이 작업자를 죽이고, 되살아난 작업자가 같은 작업을 다시 집어 또 죽었습니다. 마지막 시도에서 끊긴 작업은 따로 빼 두게 했습니다. 이때 Docker의 OOMKilled 표시는 false였습니다. 죽은 것이 1번 프로세스가 아니라 그 자식이라서, 커널 로그를 봐야 원인이 보였습니다.', f: 'server/runtime/jobs.ts',
        c: "UPDATE jobs SET state='dead'\n WHERE state IN ('running','cancel_requested')\n   AND lease_until < now()\n   AND attempts >= max_attempts", n: [['37초', '강제 종료 뒤 다른 시도가 작업을 이어받기까지']] },
      { t: '사진이 기기 밖으로 나가지 않는 배경 분리', p: '4.4MB 모델을 브라우저 안의 워커에서 실행합니다. 용량을 줄인 모델도 여섯 가지 시험했지만 품질과 속도가 함께 좋아지지 않아 원래 모델을 유지했습니다.', f: 'docs/ai/on-device-vision.md', n: [['0.955', '배경 분리 정확도(IoU), 합성 정답 42장'], ['2.4초', '사진 선택부터 분리까지, 중앙값']] },
      { t: '어두운 사진의 색 바로잡기', p: '사진 전체를 읽어 확실히 어둡거나 노란 경우에만 색을 고칩니다. 보통 사진은 잰 색을 그대로 둡니다.', f: 'inference/sceneLight.ts',
        c: "// Only clearly dark or clearly yellow photos are corrected;\n// ordinary photos keep the measured color.\nexport function sceneLight(data): SceneLight | null", n: [['18 → 58%', '어두운 사진에서 색 이름이 맞은 비율']] },
      { t: '내 옷장은 내 기기에', p: '옷과 사진은 기기 안 IndexedDB에 저장합니다. 백업 파일로 내보내고 되돌릴 수 있습니다.', f: 'docs/HANDOFF.md' } ] },
  { id: 'winterlight', name: 'WINTERLIGHT', kind: 'Shared winter world', media: 'photo', src: 'assets/wl2-tree.webp', pos: '50% 50%', clip: 'assets/wl2-fire.mp4', enter: 'snow', tone: 'light',
    about: '브라우저에서 여러 사람이 함께 걷고, 스키를 타고, 트리를 꾸미는 3D 겨울 공원입니다.',
    facts: [['Purpose', '설치나 가입 없이 사람들이 한 공간에서 만날 수 있게 하고 싶었습니다.'],
      ['Role', '세계관과 공간을 기획하고, 장면마다 전후를 비교하며 품질 기준을 정하고, 배포와 운영을 맡았습니다. 코드는 AI 도구와 함께 썼습니다.'],
      ['Built', '광장과 성, 불꽃 공연, 온천 료칸, 스키장, 캐릭터 꾸미기, 채팅과 함께 타는 놀이기구를 만들었습니다.'],
      ['Stack', ['Three.js', 'GLSL', 'JavaScript', 'Cloudflare Workers', 'Durable Objects', 'D1', 'Vercel']], ['Status', '운영 중입니다. 2026년 12월 24일 판을 마지막으로 새 기능을 멈추고 유지보수만 합니다.']],
    more: ['assets/wl2-castle.webp', 'assets/wl2-onsen.webp', 'assets/wl2-ski.mp4', 'assets/wl2-ryokan.webp'], links: [['Visit site', 'https://moru-winter-park.vercel.app'], ['GitHub', 'https://github.com/yeyiwon/moru-winter-park']],
    eng: [
      { t: '한눈에 보는 구성', p: '화면은 Vercel, 기록은 Workers API와 D1, 실시간 움직임은 Durable Object가 맡습니다. 자주 바뀌는 위치와 오래 남길 기록을 나눠서, 실시간 쪽이 멈춰도 저장한 데이터는 남습니다.', f: 'docs/OPERATIONS.md',
        a: [[['Browser', 'Three.js 화면, 서비스 워커']], 'HTTPS 요청, 서명 티켓을 쓴 WebSocket', [['Vercel', '정적 화면과 같은 출처 API 연결'], ['Workers API', '세션, 권한, 소원과 기록'], ['Realtime Worker', '티켓 확인과 접속']], '확정된 이동, 좌석, 공연 시각', [['D1', '오래 남길 기록'], ['Durable Object', '모두가 보는 하나의 세계']]] },
      { t: '배포하고, 확인하고, 되돌리기', p: '배포 전에 시험과 문법 검사, 빌드를 통과해야 합니다. 배포 뒤에는 공개 주소가 돌려주는 커밋 번호를 보고 정말 바뀌었는지 확인합니다. 문제가 생기면 바로 앞 배포를 다시 올리고, 데이터는 건드리지 않습니다.', f: 'docs/DEPLOYMENT.md', n: [['620 / 620', '2026년 12월 24일 배포 전 자동 시험'], ['30 / 30', '배포 뒤 공개 주소 점검. 데스크톱과 휴대폰 크기']] },

      { t: '느린 연결에서도 밀리지 않는 움직임', p: '위치는 움직일 때만 1초에 열 번 보냅니다. 아직 답이 오지 않은 전송이 두 개면 쌓아 두지 않고, 다음 차례에 가장 새 위치를 보냅니다.', f: 'dist/realtime-client.js',
        c: 'if (ws.readyState !== 1 || clock() < next\n    || ws.bufferedAmount > 16384 || pending.size >= 2) return;\nnext = clock() + (document.hidden ? 4000 : moving ? 100 : 200);', n: [['7,921 / 7,921', '100명 가상 접속 시험의 응답. 내 컴퓨터 안에서 8초']] },
      { t: '화면 크기와 상관없는 오로라', p: '오로라는 그림이 아니라 빛의 층을 따라가며 계산합니다. 작은 하늘 지도에 먼저 그리고 하늘, 호수, 온천이 그 지도를 함께 읽습니다.', f: 'dist/aurora.js',
        c: 'for (int i = 0; i < 48; i++) {\n  if (i >= steps) break;\n  float k = (float(i) + jitter) / float(steps), h = 1. + 2.1*k*k;\n  vec2 p = d.xz / (d.y + .055) * h;\n  float ray, e = sheet(p, ray);' },
      { t: '더 빨라진 첫 화면', p: '모듈 약 220개를 미리 받고, 눈길을 만들 때 되풀이하던 계산을 한 번으로 줄였습니다.', f: 'docs/release-2026-12-24.md', n: [['10.1 → 7.8초', '첫 3D 화면, 같은 조건 5회 중앙값'], ['620', '통과한 자동 테스트']] },
      { t: '끊겨도 이어지는 접속', p: '브라우저는 짧은 서명 티켓을 받아 Cloudflare Worker에 연결하고, Durable Object 하나가 이동, 채팅, 좌석, 공연 시각을 맞춥니다. 연결이 안 되면 HTTP로 돌아갑니다.', f: 'docs/OPERATIONS.md' } ] },
  { id: 'dallaem', name: '같이 달램', kind: 'Meetup web app, team project', media: 'photo', src: 'assets/dallaem.webp', pos: '14% 50%', tone: 'dark',
    about: '모임을 찾고, 참여하고, 직접 열고, 후기를 남기는 웹 서비스입니다.',
    facts: [['Purpose', '바쁜 일상에서 잠깐 쉬어 갈 모임을 쉽게 찾고 만들 수 있게 하는 팀 프로젝트입니다.'],
      ['Role', '프론트엔드 4명이 함께 만들었습니다. 인증, 마이페이지, 프로필 수정, 달력, 모달, 공통 컴포넌트를 맡았습니다.'],
      ['Built', '폼 검증과 API 커스텀 훅, 로그인 상태에 따라 바뀌는 상단 메뉴, 이미지 업로드를 구현했습니다.'],
      ['Stack', ['Next.js 14', 'TypeScript', 'React Query', 'Jotai', 'React Hook Form', 'Zod', 'Tailwind CSS', 'Jest']], ['Status', '배포된 사이트를 열어 볼 수 있습니다. 지금은 등록된 모임이 없습니다.']],
    more: ['assets/dallaem-list.webp'], links: [['Visit site', 'https://rest-mate.vercel.app/gatherings'], ['GitHub', 'https://github.com/fesi-05-01/frontend']] },
  { id: 'pelagia', name: 'PELAGIA', kind: 'Immersive ocean world', media: 'photo', src: 'assets/pe2-reef.webp', pos: '62% 50%', clip: 'assets/pe2-swim.mp4', enter: 'water', tone: 'light',
    about: '수족관 홀에서 엘리베이터로 수면까지 올라가, 물속으로 들어가는 3D 웹 공간입니다.',
    facts: [['Purpose', '브라우저에서도 정말 물속에 들어온 듯한 공간을 만들 수 있는지 확인하고 싶었습니다.'],
      ['Role', '공간의 순서와 빛의 분위기를 정하고, 고정한 시점에서 전후를 비교하며 고를 것과 버릴 것을 판단했습니다. 코드는 AI 도구와 함께 썼습니다.'],
      ['Built', '대형 수조가 있는 홀, 유리 엘리베이터, 수면 부두, 산호 사이를 헤엄치는 바다와 공간마다 다른 물소리를 만들었습니다.'],
      ['Stack', ['Three.js', 'JavaScript', 'GLSL', 'Vite', 'Vercel']], ['Status', '1.0.1 버전을 공개했습니다. 실제 휴대폰 확인이 남아 있습니다.']],
    more: ['assets/pe2-hall.webp', 'assets/pe2-light.webp', 'assets/pe2-pier.mp4', 'assets/pe2-dive.webp'], links: [['Visit site', 'https://pelagia-lemon.vercel.app']],
    eng: [
      { t: '햇빛을 꺾어서 만든 물그림자', p: '바닥의 빛 무늬는 영상이 아닙니다. 햇빛을 격자로 나눠 물결마다 꺾어 보내고, 빛이 모인 만큼 밝게 칠합니다. 깊이 세 곳을 한 번에 계산합니다.', f: 'water.js',
        c: 'vec3 r = refract(-sun, normalize(vec3(-s.x, 1., -s.y)), 1./IOR);\nto = from + d * (r.xz / -r.y - f.xz / -f.y);\n\nfloat before = abs(a.x*b.y - a.y*b.x);\nfloat after  = abs(c.x*d.y - c.y*d.x);\ngl_FragColor = vec4(mask * min(before / after, 14.), 0.);' },
      { t: '하나의 물이 만드는 모든 빛', p: '수면, 물그림자, 빛줄기, 먼 바위의 푸른 안개가 같은 물결과 같은 흡수 값을 씁니다. 물속에서 올려다본 수면은 프레넬 식으로 계산해 실제처럼 가운데만 하늘이 보입니다.', f: 'water.js', n: [['약 110', '물결을 이루는 파동']] },
      { t: '같은 그림을 더 빨리', p: '산호를 심을 때 바위 전체를 검사하던 것을 지나는 칸만 보게 바꿨습니다. 셰이더도 줄였고, 그림은 고정 시점 9곳에서 픽셀로 비교했습니다.', f: 'docs/pelagia/README.md', n: [['23 → 9초', '홀이 열릴 때까지, 같은 Mac의 Chrome'], ['187 → 110', '홀에서 쓰는 셰이더']] } ] },
  { id: 'cloudops', name: 'CLOUD OPS', kind: 'Operations dashboard', media: 'photo', src: 'assets/cloudops.webp', pos: '0% 0%', enter: 'flow', tone: 'light',
    about: 'WINTERLIGHT의 배포, 인프라, 장애, 비용을 한 화면에서 보는 읽기 전용 대시보드입니다.',
    facts: [['Purpose', '만든 서비스를 운영자의 눈으로 지켜보는 경험을 쌓기 위해 만들었습니다.'],
      ['Role', '운영자가 먼저 봐야 할 순서로 화면을 짜고, 보여 줄 수 없는 값은 비워 두는 기준을 세웠습니다. 코드는 AI 도구와 함께 썼습니다.'],
      ['Built', '모든 수치에 출처를 붙여 데모와 실제 값을 구분하고, 얻지 못한 값은 숫자 대신 연동 필요로 표시합니다. 원본 서비스에는 읽기 요청만 보냅니다.'],
      ['Stack', ['Next.js', 'TypeScript', 'Tailwind CSS', 'Recharts']], ['Status', '0.1 버전. 일부 실제 지표는 아직 연결 전입니다.']],
    more: ['assets/cloudops-light.webp'], note: '화면의 수치는 데모 데이터입니다.', links: [['GitHub', 'https://github.com/yeyiwon/winterlight-cloud-ops']],
    eng: [
      { t: '한눈에 보는 구성', p: '대시보드는 서비스와 떨어져 있습니다. 대시보드가 멈춰도 서비스는 영향을 받지 않고, 서비스에는 읽기 요청만 보냅니다.', f: 'docs/LIVE_CONNECTION.md',
        a: [[['Dashboard', '개요, 인프라, 장애, 비용 화면']], '값마다 출처를 붙여 전달', [['Demo adapter', '지금 공개 화면의 데이터'], ['Live adapter', '허용한 항목만 읽기. 운영 응답은 확인 전', 'plan']], 'GET 요청만', [['WINTERLIGHT', '상태 확인, 배포 버전, 실시간 서버 상태']]] },
      { t: '답이 없는 것과 고장은 다르다', p: '주소를 못 찾거나 시간이 지나 답을 못 받으면 측정 불가로 적습니다. 장애는 서비스가 스스로 문제라고 답했거나 5xx를 돌려줬을 때만 씁니다. 관측 도구의 문제를 서비스 장애로 잘못 알리지 않기 위해서입니다.', f: 'docs/LIVE_CONNECTION.md' },

      { t: '출처가 없으면 숫자도 없다', p: '모든 값은 어디서 왔는지와 함께 다닙니다. 값이 비어 있으면 화면은 숫자를 그리지 않고, 테스트가 이 규칙을 지킵니다.', f: 'src/lib/types.ts',
        c: "M<T> = { src, value, note }\nsrc: 'demo' | 'live' | 'needs-integration' | 'unavailable'" },
      { t: '원본에는 읽기만', p: '서비스의 공개 주소를 GET으로만 부르고, 5초 동안 결과를 아껴 써서 원본에 부담을 주지 않습니다. 비밀번호가 없으면 실제 모드로 켜지지 않습니다.', f: 'src/lib/adapters/live.ts' } ] },
];
/* The order a hiring manager for cloud roles needs: what really runs comes first, then how it is watched, automated and built. quick stands beside the title of the folder */
{ const order = ['winterlight', 'cloudops', 'autonomy', 'bello', 'pelagia', 'form', 'dallaem']; PROJECTS.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)); }
window.QUICK = ['winterlight', 'cloudops', 'autonomy', 'bello'];
