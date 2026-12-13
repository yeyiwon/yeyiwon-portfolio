# yeyiwon. — Phase 01 Visual Redesign (v4 · light on water)

GitHub Pages: https://yeyiwon.github.io/yeyiwon-portfolio/  
디자인 검토 단계의 미리보기. 빌드 도구 없음.

```bash
python3 -m http.server 5187 --bind 127.0.0.1   # → http://127.0.0.1:5187
```

## 방향 (v4)
수평선 위에 이름이 서 있고, 그 아래로 빛이 일렁이는 물빛 바닥이 원근으로 멀리까지 이어집니다. 이름은 바닥에 비쳐 흔들리고, 포인터를 대면 원근에 맞춘 물결이 퍼집니다. 연락처 영역에서 같은 바닥으로 다시 돌아옵니다.
본문은 한국어 제목과 간격·선으로만 위계를 만듭니다. 글래스·기울어진 화살표·영어 카피는 쓰지 않습니다.

- 서체: Montserrat(이름·로고·이메일) · Pretendard(그 외)
- 구성: 첫 화면 → 작업(전체/엔지니어링/앱·도구/크리에이티브) → 사이드 작품 → 팀 프로젝트 → 소개·기술 스택 → 연락
- 각 작업의 "아이디어" 문장은 README에서 옮긴 초안. 실제 계기로 바꿔 쓴다.

## 데이터
`projects.js` — `WORKS`(메인 작업, 배열 순서 = 화면 순서), `SIDE`(사이드 작품), `TEAM`(팀 프로젝트).
날짜는 GitHub 저장소 생성일·마지막 push(2026-12-12 확인). AUTONOMY·Creator Pipeline은 로컬 파일 수정일.

## 미디어 출처 (`assets/work/`)
- BELLO: 미완성이라 이미지 없음
- DASH STUDIO: 배포 사이트를 2026-12-12에 Playwright로 캡처
- Creator Pipeline · WINTERLIGHT: `~/Dev/creator-pipeline`의 커버·자막 시안
- Cloud Ops: `~/Desktop/winterlight-cloud-ops/docs/screens/desk-dark.png` (mock 데이터 화면)

## 이전 버전
이전 시안(v1 눈·얼음, v2 해 질 녘 수영장, v3 밝은 수영장 글래스)은 저장소에 올리지 않고 로컬에만 보관.
