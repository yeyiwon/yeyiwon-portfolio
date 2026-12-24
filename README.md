# yeyiwon

**https://yeyiwon.vercel.app**

[![yeyiwon portfolio](assets/og.jpg)](https://yeyiwon.vercel.app)

검은 고양이가 파란 실타래를 굴리며 안내하는 인터랙티브 포트폴리오입니다.

## 구성

- **PROJECT**: 폴더를 열면 프로젝트 카드가 나오고, 카드를 누르면 상세 페이지로 이어집니다.
- **VIBE CODING**: AI와 함께 만든 도구와 사이트의 실제 화면 미리보기
- **ABOUT / SKILLS**, 맨 아래에 이메일, GitHub, OUN LAB 카드

## 기술

HTML, CSS, JavaScript, GSAP, WebGL. 프레임워크와 빌드 과정 없이 정적 파일로 동작합니다.

## 실행

```bash
python3 -m http.server 5187 --bind 127.0.0.1
# http://127.0.0.1:5187
```

## 파일

| 파일 | 역할 |
|---|---|
| `data.js` | 프로젝트 내용과 링크 |
| `hero.js`, `herocat.js` | 로딩과 첫 화면 |
| `app.js`, `cat.js`, `yarn.js` | 스크롤을 따라다니는 고양이와 실 |
| `work.js`, `apps.js` | PROJECT 폴더, VIBE CODING |

이전 디자인(v4)은 `v4-water` 브랜치에 있습니다.
