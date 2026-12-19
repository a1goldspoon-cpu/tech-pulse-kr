# 테크펄스 (Tech Pulse KR)

해외 IT·AI·개발·가젯 소식을 매일 골라 한국어로 **핵심 요약 + 왜 중요한가(인사이트) + 원문 출처**로 재가공하는 무료 큐레이션 매거진 사이트입니다. GitHub Pages(정적 호스팅)에 그대로 올려 운영할 수 있도록 외부 프레임워크 없이 HTML/CSS/JS/JSON만으로 만들었습니다.

- 첫 공개: 2026-12-19 · 큐레이션 기사 8건 (2026-12-18 기준 해외 IT·AI 뉴스)
- 운영 주소: `https://a1goldspoon-cpu.github.io/tech-pulse-kr/` (저장소 `a1goldspoon-cpu/tech-pulse-kr`, GitHub Pages `main / (root)`)
- 사이트명: 테크펄스 · 문의: intimate@naver.com

---

## 1. 파일 구조

```
tech-pulse-kr/
├── index.html            # 홈: 히어로(헤드라인) + 카테고리 필터 + 검색 + 기사 그리드 + 쿠팡 파트너스 섹션
├── article.html          # 기사 페이지 (?id=<slug> 로 렌더링, SEO 메타·JSON-LD 동적 갱신)
├── about.html            # 사이트 소개 · 편집 원칙 · 광고·제휴 고지 (#ads)
├── privacy.html          # 개인정보처리방침 (AdSense·쿠팡 파트너스 쿠키 고지 포함)
├── style.css             # 라이트/다크 테마, 반응형(데스크톱·태블릿·모바일), 광고 슬롯, 카드 UI
├── app.js                # 데이터 로딩·렌더링, 필터·검색, 테마 토글, 광고 슬롯, JSON-LD
├── data/
│   └── articles.json     # ★ 단일 진실 원천(SSOT): 사이트 메타·카테고리·기사 8건
├── assets/
│   └── favicon.svg
├── og-image.png          # 1200×630 Open Graph 대표 이미지
├── ads.txt               # Google AdSense 승인 후 게시자 ID 한 줄만 풀면 되는 템플릿
├── .nojekyll             # GitHub Pages에서 Jekyll 처리 없이 정적 파일 그대로 서빙
├── robots.txt            # 검색 로봇 허용 + sitemap 위치
├── sitemap.xml           # 홈·소개·개인정보·기사 8건 (scripts/build_sitemap.py 로 재생성)
├── scripts/
│   ├── build_sitemap.py  # articles.json → sitemap.xml 재생성
│   ├── add_article.py    # 새 기사 JSON 1건을 맨 앞에 추가 + sitemap 갱신 (자동 운영 입구)
│   └── gen_og.py         # og-image.png 재생성 (PIL)
├── tests/
│   ├── verify_site.py    # 로컬 HTTP 서버 + 헤드리스 Chromium 85개 항목 자동 검증 + 스크린샷
│   └── last-verify.json  # 마지막 검증 결과
├── preview.png           # 데스크톱(1440px) 홈 전체 스크린샷
├── preview-mobile.png    # 모바일(390px) 홈 전체 스크린샷
├── preview-article.png   # 기사 페이지(데스크톱) 전체 스크린샷
├── preview-dark.png      # 다크 모드(데스크톱) 스크린샷
└── README.md
```

---

## 2. 로컬 실행 · 검증

```bash
cd tech-pulse-kr
python3 -m http.server 8000
# 브라우저에서 http://127.0.0.1:8000/ 열기
```

`python3 tests/verify_site.py` 는 위 서버를 스스로 띄워(127.0.0.1:8765) 다음을 자동 검사하고 스크린샷을 다시 찍습니다. (Playwright + Chromium 설치 환경 필요)

- 정적 파일 13종 HTTP 200, `articles.json` 8건·필수 필드
- 홈: 카드 8건 · 히어로 · 카테고리 칩 5개 · 필터(3/2/1/8건) · 검색(`redis`→1건, 결과 없음) · 다크/라이트 토글 · 인피드 광고 슬롯
- 쿠팡 파트너스: 검증 링크(골드박스) · 대가성 문구 · 교체 대기(pending) 속성
- 기사: 8건 모두 렌더링, 요약·본문·인사이트·사실표·출처·쿠팡 카드·상·하단 광고 슬롯·관련 기사·JSON-LD
- 모바일(390px)·데스크톱(1440px) 가로 넘침 없음, 콘솔 오류 없음, 없는 id 안내 화면
- 스크린샷: `preview.png`, `preview-mobile.png`, `preview-article.png`, `preview-dark.png`

최근 결과: **85 / 85 통과** (`tests/last-verify.json`).

> 이 작업 환경에는 Chromium 시스템 라이브러리가 없어 `/workspace/tmp/deblibs` 에 Debian 패키지에서 추출한 라이브러리를 두고 `LD_LIBRARY_PATH` 로 실행했습니다. 일반 PC/서버에서는 `pip install playwright && playwright install chromium` 후 그냥 `python3 tests/verify_site.py` 를 실행하면 됩니다.

---

## 3. GitHub Pages 배포

사용자가 GitHub에서 새 저장소 `tech-pulse-kr` (Public)를 만들고 Pickle 앱에 접근을 허용한 뒤:

```bash
cd tech-pulse-kr
git init -b main
git add .
git commit -m "feat: 테크펄스 첫 큐레이션 8건 공개"
git remote add origin https://github.com/a1goldspoon-cpu/tech-pulse-kr.git
git push -u origin main
```

1. GitHub 저장소 → **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` → Save**
2. 1~2분 뒤 `https://a1goldspoon-cpu.github.io/tech-pulse-kr/` 공개
3. (선택) Google Search Console에 `sitemap.xml` 제출: `https://a1goldspoon-cpu.github.io/tech-pulse-kr/sitemap.xml`

> 저장소 이름·계정이 다르면 `index.html`·`article.html`·`about.html`·`privacy.html`의 canonical/og:url, `robots.txt`, `data/articles.json`의 `meta.siteUrl` 을 새 주소로 바꾸고 `python3 scripts/build_sitemap.py` 로 `sitemap.xml` 을 다시 만드세요.

---

## 4. Google AdSense 붙이는 곳

이미 4개의 광고 슬롯이 자리와 라벨(`AD`), 교체용 주석까지 들어가 있습니다. 승인 후 아래 3단계만 하면 됩니다.

1. **게시자 스크립트**: `index.html`과 `article.html`의 `<head>` 안에 주석으로 된 한 줄을 풀고 `ca-pub-XXXXXXXXXXXXXXXX` 를 본인 ID로 교체
   ```html
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossorigin="anonymous"></script>
   ```
2. **광고 단위 삽입**: 각 `.ad-slot` 안의 placeholder와 주석을 광고 코드로 교체
   | 슬롯 | 위치 | `data-ad-slot` |
   |---|---|---|
   | 홈 상단 배너 | `index.html` 헤더 아래 | `top` |
   | 목록 인피드 | `app.js` `renderGrid()` 가 카드 3번째 뒤에 삽입 | `infeed` |
   | 기사 상단 | `app.js` `renderArticle()` 요약 박스 아래 | `article-top` |
   | 기사 본문 하단 | `app.js` `renderArticle()` 쿠팡 카드 아래 | `article-bottom` |
   ```html
   <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot="1234567890" data-ad-format="auto" data-full-width-responsive="true"></ins>
   <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
   ```
3. **`ads.txt`**: 주석 처리된 마지막 줄을 풀고 `pub-0000000000000000` 을 본인 게시자 ID로 교체

광고 라벨(`AD`)과 슬롯 강조 테두리는 placeholder용입니다. 실제 광고가 들어가면 광고 코드가 슬롯 내부를 채우고, 필요하면 `.ad-slot` 에서 점선 테두리만 제거하면 됩니다.

---

## 5. 쿠팡 파트너스 연동 상태와 링크 교체 포인트

- 파트너스 계정: `AF1276177` (쿠팡 파트너스)
- **검증된 파트너스 링크 사용 중**: `data/articles.json` → `meta.coupang.goldbox.url`
  `https://link.coupang.com/a/jq6cNGSjV6` — 2026-12-13 Moneycalc 작업에서 "상품 링크 > 간편 링크 만들기"로 발급받아 `link.coupang.com → 302 → 쿠팡 골드박스(lptag=AF1276177)` 로 동작을 확인한 링크입니다. 홈 '쿠팡 파트너스 · IT 주변기기 추천' 섹션의 첫 카드("쿠팡 골드박스 · 오늘의 특가")에 걸려 있습니다.
- **IT 가젯 추천 카드(기사당 2건, 홈 4건)는 파트너스 링크 교체 대기 상태입니다.**
  - 2026-12-19 21:00경 `partners.coupang.com` 로그인 상태를 1회 확인했습니다. 로그인은 유지돼 있었고 리포트(최근 업데이트 2026-12-19, 이번 달 클릭 5 · 구매 0 · 수익 ₩0)도 보였지만, 상품검색으로 `기계식 키보드`·`키보드`를 조회하자 **검색 결과 0건**으로 응답해(해외 데이터센터 IP 차단으로 추정) 새 상품 링크를 만들 수 없었고, 같은 화면에서 더 시도하지 않았습니다.
  - 그래서 각 추천 카드는 지금 `coupang.items[].searchUrl`(쿠팡 검색 결과 URL, 예: `https://www.coupang.com/np/search?q=...`)로 연결되고, DOM에는 `data-partner-pending="true"` · `data-search-keyword="저소음 기계식 키보드"` 가 붙습니다. **이 카드는 아직 파트너스 수수료가 잡히지 않습니다.**
- **교체 방법 (항목당 1분)**: 쿠팡 파트너스 → 링크 생성 → 상품 탐색/검색 → 마음에 드는 상품 → URL 만들기 → `https://link.coupang.com/a/...` 복사 → `data/articles.json` 의 해당 `coupang.items[]` 에서
  ```json
  { "name": "...", "keyword": "...", "searchUrl": "...", "partnerUrl": null, "partnerPending": true }
  ```
  의 `partnerUrl` 에 붙여넣고 `partnerPending` 을 `false`(또는 삭제)로 저장 → 커밋/푸시.
  `app.js` 는 `partnerUrl` 이 있으면 그 링크를 `rel="nofollow sponsored noopener"` + `data-partner-verified="true"` 로, 없으면 검색 URL을 `rel="nofollow noopener"` + `data-partner-pending="true"` 로 렌더링합니다.
- **대가성 문구**: 사이트 곳곳(홈 쿠팡 섹션·기사 쿠팡 카드·푸터·소개·개인정보처리방침)에 다음 문구를 그대로 표시합니다.
  > 이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.
  이 문구는 `meta.coupang.disclosure` 값 하나를 `app.js` 가 그대로 출력하므로 문구를 바꾸지 마세요(쿠팡 파트너스 필수 고지).

---

## 6. 매일 자동 운영 구조 (수집 → 재가공 → 게재 → 푸시)

`data/articles.json` 이 사이트의 유일한 데이터 원천입니다. 자동화(예약 작업/스크립트)는 아래 순서만 지키면 됩니다.

### 6-1. 하루 루틴 제안 (매일 07:00 KST)

1. **수집**: Hacker News 프론트페이지(`https://news.ycombinator.com/`), TechCrunch, The Verge, Ars Technica, GitHub Trending, Product Hunt, 각 기업 공식 블로그에서 **전날~당일** 주요 IT·AI·개발·가젯 소식 3~5건 선정.
2. **원문 확인**: 각 후보의 1차 출처(공식 블로그/문서) + 보도 매체 기사를 직접 열어 **실제 존재하는 사실만** 메모. 숫자·날짜·가격·제품명·벤치마크를 원문에서 확인.
3. **재가공**: `drafts/articles/YYYY-MM-DD/<slug>.json` 에 기사 객체 작성
   - 필수 필드: `id`(영문 소문자·숫자·하이픈 슬러그), `title`, `subtitle`, `category`(`ai`·`bigtech`·`dev`·`gadget`), `categoryLabel`, `date`(YYYY-MM-DD), `readMinutes`, `tags[]`, `thumb{emoji,from,to}`, `lead`, `summary[]`(3줄), `body[{h,p}]`, `insight[]`(2~3개), `facts[{label,value}]`, `sources[{name,url}]`(최소 1개, http URL), `coupang{heading,items[{name,blurb,keyword,searchUrl,partnerUrl}]}`
   - 작성 규칙: 원문 전문 복사 금지 · 요약+인사이트+출처 링크 · 추측/과장 금지 · 원문 매체명과 URL 명시 · 한 기사에 출처 1~3개.
4. **등재**:
   ```bash
   python3 scripts/add_article.py drafts/articles/2026-12-20/<slug>.json
   ```
   → 맨 앞에 추가, `featured` 재지정, `meta.updatedAt` 갱신, `sitemap.xml` 재생성까지 한 번에 처리.
5. **검증**: `python3 tests/verify_site.py` (85개 항목 통과 확인)
6. **게재**: `git add -A && git commit -m "daily: 2026-12-20 큐레이션 N건" && git push` → GitHub Pages 자동 반영.

### 6-2. 유지보수 규칙

- **기사 수 상한**: 홈 그리드가 길어지지 않도록 최근 30~40건만 `articles` 에 두고, 오래된 기사는 `data/archive/YYYY-MM.json` 으로 옮깁니다(또는 `articles` 배열에서 제거).
- **카테고리 추가/변경**: `meta.categories` 에 `{ "id": "slug", "label": "표시명" }` 추가 후 기사의 `category`·`categoryLabel` 수정.
- **이미지 썸네일**: 현재는 `thumb{emoji,from,to}` 그라데이션 카드입니다. 원문 사진을 쓰려면 저작권(라이선스·출처 표기)을 확인한 이미지 URL을 `thumb.image` 로 추가하고 `cardHtml()`·`renderArticle()` 의 `.card-thumb`/`.article-hero` 배경에 넣으면 됩니다. (원문 이미지 무단 복사 금지)
- **사이트 주소 변경**: `meta.siteUrl` + HTML canonical/og:url + `robots.txt` + `scripts/build_sitemap.py` 실행.
- **AdSense 승인 후**: `meta.adsense` 는 기록용이며, 실제 코드는 `index.html`·`article.html` 주석과 §4 안내대로 삽입합니다.
- **자동 운영 예약 작업**: `scheduled-actions/` 에서 위 1~6단계를 매일 실행하도록 등록하면 됩니다(이번 작업 범위에서는 등록하지 않음).

---

## 7. 구현된 첫 큐레이션 8건 (2026-12-19 기준)

| # | 카테고리 | 기사 | 출처 |
|---|---|---|---|
| 1 | AI/LLM | 구글, 새 모델 '제미나이 헬륨' 공개 — 출력 토큰 40% ↓, 코딩 비용 최대 30% ↓ | Google Blog, Ars Technica |
| 2 | AI/LLM | 오픈AI 'GPT-라이브 1.2' 공개 — 챗GPT 목소리 대화에 실시간 영상·화면 공유 | OpenAI, TechCrunch |
| 3 | AI/LLM | 앤트로픽, 다음 '오퍼스' 모델부터 AI 사전학습 연구 차단 | Anthropic, TechCrunch |
| 4 | 개발/오픈소스 | 메타, PC·맥에서 도는 30B 오픈 모델 '뮤즈 글리머 1.5' 공개 (아파치 2.0) | Meta Research, The Verge |
| 5 | 개발/오픈소스 | 앤트로픽, 검증 중심 언어 '래틀(Rattle)' 공개 — 하루 만에 1.5만 스타 | GitHub, Hacker News |
| 6 | 빅테크/서비스 | EFF, 구글에 'AI 검색 끄기' 요구 — 확장 프로그램 'Just the Links' | TechCrunch, EFF |
| 7 | 빅테크/서비스 | 레디스, GitHub 계정 탈취 사고 확인 — 패키지 서명 키 노출·키 교체 | The Hacker News, Redis Blog, KnoxCall |
| 8 | 가젯/하드웨어 | 더 버지 "스냅 스펙스는 재앙" — 2,195달러 AR 안경 혹평 | The Verge |

각 기사는 `data/articles.json` 의 `sources[].url` 에 원문 URL을 모두 보관하고, 기사 페이지 하단 "원문 출처" 박스에 링크합니다.
