# yeyiwon. 포트폴리오 — 인수인계 (Claude → ChatGPT)

작성: 2026-12-13 · 단계: PHASE 01 디자인 · 상태: **사용자 디자인 검토 대기**

## 1. 목표
클라우드 엔지니어 취업과 개인 디지털 창작을 위한 포트폴리오 `yeyiwon.`.
물·겨울·일렁임을 소재로 한 첫 화면 + 채용 담당자가 읽기 쉬운 작업 전시.

## 2. 승인된 범위와 제한
- 정적 HTML/CSS/JS, 빌드 도구 없음. 미리보기는 GitHub Pages(https://yeyiwon.github.io/yeyiwon-portfolio/).
- 기존 프로젝트·파일 삭제 금지. GitHub Pages 외의 운영 배포(도메인 연결 등)는 사용자 승인 후.
- 기능 추가 금지(디자인 단계). 새 그래픽 엔진·복잡한 셰이더 금지.
- 미완성 프로젝트를 완성처럼 표현하지 않는다. 사실 확인 안 된 내용은 쓰지 않는다.

## 3. 실행
```bash
cd yeyiwon
python3 -m http.server 5187 --bind 127.0.0.1
# → http://127.0.0.1:5187  (CSS/JS는 ?v=4 캐시 무효화 쿼리 사용)
```

## 4. 파일
| 파일 | 역할 |
|---|---|
| `index.html` | 구조: 첫 화면 → 작업 → 사이드 작품 → 팀 프로젝트 → 소개(기술 스택 포함) → 연락 |
| `styles.css` | 디자인 시스템 전체 (토큰은 `:root`) |
| `main.js` | 작업 카드·필터·배치, 사이드/팀 목록, 기술 아이콘, 첫 화면 물결 캔버스 |
| `projects.js` | **콘텐츠 데이터**: `WORKS`(메인 작업, 배열 순서 = 화면 순서), `SIDE`, `TEAM`, `CATEGORIES` |
| `assets/water.jpg` | 물빛 바닥 재질 (흑백 고대비 처리로 빛무늬로 사용) |
| `assets/work/` | 작업 이미지: winterlight-cover, dash-board, creator-type, cloudops-dark |
| `screenshots/v4-*.jpg` | 현재 버전 실제 브라우저 캡처 |

## 5. 현재 디자인 (v4 "light on water")
- **첫 화면**: 화면 54% 지점의 수평선 위에 `yeyiwon.`(Montserrat 800, 남색 #0f2430). 아래는 CSS 3D 원근(perspective 520px, rotateX 74°)으로 눕힌 물빛 바닥이 멀리까지 이어지고, 수평선은 안개로 하늘에 녹음. 이름은 바닥에 비쳐 SVG feTurbulence로 천천히 흔들림. 포인터를 대면 원근에 맞춘 납작한 타원 물결.
- **연락(푸터)**: 같은 수평선·바닥 구조로 다시 끝남(수미상관).
- **본문**: 밝은 종이(#f4f8f9) 위 한국어 제목 + 선·간격만으로 위계. 장식 최소.
- 서체: Montserrat(이름·로고·이메일만) · Pretendard(그 외 전부).
- 작업 배치: 앞 2개는 크게(6칸), 나머지는 3개씩(4칸), 남는 1~2개는 넓게.
- 움직임 줄이기(prefers-reduced-motion) 시 바닥 흐름·흔들림 정지.

## 6. 사용자가 명시적으로 거부한 것 (다시 넣지 말 것)
- 영어 카피: "Build, Create, Explore.", "Developer × Creator", "Selected Work", "Tech Stack", "More Projects" 등 → **AI 티가 난다**
- 비스듬한 ↗ 화살표 아이콘 → 텍스트 밑줄 링크로 대체
- 유리(글래스) 카드·알약 버튼 중심의 SaaS풍 UI, 색깔 기술 로고 타일
- "바이브코딩" 분류명 (모든 작업이 바이브코딩이므로)
- BELLO 예전 화면 캡처 (미완성이므로 이미지 없음 판으로 표시)
- 퇴근하자를 메인 작업 카드로 작게 넣기 → 사이드 작품으로
- 교육과정 이수 이력, MOS 자격증
- 팀 프로젝트의 Paul Bassett, London Bagel / Hotel Signiel, HealingCamp, PULL
- 이전 시안들: 눈·얼음 조각(v1), 어두운 해 질 녘 수영장(v2), 밝은 수영장 + 글래스 카드(v3) — 저장소에는 미포함

## 7. 콘텐츠 현황 (projects.js)
**메인 작업** (순서: 최근 업데이트순, WINTERLIGHT만 사용자 요청으로 2번째)
| 작업 | 분류 | 상태 | 날짜(시작/업데이트) |
|---|---|---|---|
| BELLO | 앱·도구 | 개발 중 · 미완성 (이미지 없음) | 2026.11.27 / 12.11 |
| WINTERLIGHT | 크리에이티브 | 공개 배포 · v61 | 2026.11.16 / 11.25 |
| AUTONOMY | 엔지니어링 | 진행 중 · Step 01 (터미널 판) | 2026.12.09 / 12.10 |
| DASH STUDIO | 앱·도구 | 공개 배포 | 2026.12.07 / 12.09 |
| Creator Pipeline (영상 편집 도구) | 앱·도구 | 진행 중 | 2026.12.09 |
| WINTERLIGHT Cloud Ops | 엔지니어링 | 진행 중 · v0.2 · mock 데이터 | 2026.11.21 / 11.22 |
| PELAGIA | 크리에이티브 | 준비 중 (정보 없음) | — |

**사이드 작품**: 퇴근하자(배포·비밀번호 보호), GIOON, Speak Lab, MySNS(2024)
**팀 프로젝트**: 같이 달램 (2024.12–2025.03, 4인 팀, Next.js·TypeScript)
**소개**: 관광학 전공 → 프론트엔드 → 클라우드·운영 자동화 공부 / 자격: 정보처리기사(2023), 리눅스마스터 2급(2022), 네트워크관리사 2급(2021) / 이력서 PDF 준비 중
**기술 스택**: React, Next.js, TypeScript, Vue, Three.js, Java, Spring, MySQL, Firebase, Python, Linux, Vercel, AWS(학습 중) — 단색 아이콘(simple-icons CDN)
날짜 출처: GitHub 저장소 생성일·마지막 push(2026-12-12 확인), AUTONOMY·Creator Pipeline은 로컬 파일 수정일.

## 8. 검증 결과 (Playwright Chromium, 헤드리스)
- 1440×900, 390×844: 가로 넘침 0, 콘솔 오류 0
- 필터(전체/엔지니어링/앱·도구/크리에이티브), 작업 순서, 사이드·팀 목록 확인
- 거부된 문구(영어 카피·바이브코딩·폴바셋·런던베이글·MOS) 0건, 비스듬한 화살표 0개
- 움직임 줄이기 시 애니메이션 정지 확인
- **미검증**: 실제 아이폰·안드로이드, Safari·Firefox, 스크린리더, 실기기 FPS

## 9. 남은 문제 / 사용자 결정 필요
1. **"아이디어" 문장**: 각 작품의 "왜 만들었나" 한 줄은 README 기반 **초안**. 사용자의 실제 계기로 교체 필요.
2. **PELAGIA**: 로컬·GitHub·Notion 어디에도 자료 없음. 내용·상태 확인 필요.
3. **MySNS**: 마지막 요청에 언급이 없어 사이드 작품 끝에 남겨 둠. 유지 여부 확인.
4. **BELLO**: 완성 후 새 화면으로 교체. 배포 주소는 현재 Vercel 로그인 보호.
5. 이력서 PDF, 경력 정리 없음.
6. 서체·아이콘은 외부 CDN(Google Fonts, jsDelivr) 의존.

## 10. 권장 다음 단계
사용자의 v4 디자인 피드백을 먼저 받는다. 승인 전에는 다음 단계(배포·기능 추가)로 넘어가지 않는다.
피드백 반영 시 `projects.js`는 콘텐츠만, `styles.css`는 디자인만 수정하면 대부분 해결된다.
