# GMS GLOBAL — Genesis 1:1 Editorial Showroom · 내 차 만들기 (Build & Price)

**Live:** https://singmingee.github.io/GMS/

**GMS GLOBAL 32대**의 실사 스튜디오 화보 **1,425장**(공장 64[기존 19대 38 + 신규 13대 26] · 변형 323 · 앞 3/4 컬러×휠 조합 384 · 뒤 3/4 단일 축 270 · 뒤 3/4 컬러×휠 조합 384 — **32대 × 7컬러 × 3휠 앞·뒤 1,344 / 1,344 (100%)** · v20: 32대 공식 A안 입체 엠블럼 리렌더 54장 + 신규 13대 최상위 트림 전용 화보 28장)과 자동차 공식 홈페이지식 **「내 차 만들기 / Build & Price」 컨피규레이터**입니다.
제네시스 공식 사이트(홈 · OUR MODELS · Build To Order)의 레이아웃 문법을 참고해 **전면 리디자인(v8)** 했으며, 입체 뷰어와 외부 런타임·모델 파일은 저장소에서 완전히 제거했습니다.
외부 CDN 의존 0 — 모든 화보·데이터가 저장소 안에서 로컬로 로드됩니다.

**v21 (2026-12-31)** — 제네시스 공식 웹사이트(`https://www.genesis.com/kr/ko`)를 실제 브라우저로 실측(헤더 60px · 40px/300 섹션 타이틀 · 16px 탭 `17/24/18px` 패딩 · 블랙 2×2 `START YOUR JOURNEY` · 뉴스룸형 카드 · `#111` 다크 푸터 · Build & Price 좌측 스테이지 + 우측 패널 + 하단 견적 바)해 **화이트 캔버스 · 얇은 300 타이포 · 1px 헤어라인 · 브론즈 `#af6249`**의 라이트 에디토리얼 디자인으로 전면 리디자인했습니다. 화보 1,425장 · `1,344/1,344` 매트릭스 · 모든 기능 · 숨은 관리자 100% 보존, 캐시버스트 `?v=21`.

**v22 (2026-12-31)** — 홈 풀블리드 히어로 캐러셀 대표 4대를 `SAFTE` → `COMPOTE` → `SPEAKA` → `SMALTER`로 변경하고, 실제 제네시스 공식 사이트 히어로 같은 **시네마틱 야외 로케이션 화보**(`photos/heroes/{slug}_hero.webp` · 1600×900 WebP q86 + JPG 백업 · v20 A안 엠블럼 스튜디오 화보를 레퍼런스로 실사 리렌더)로 교체했습니다. 히어로 전용 경로만 새 화보를 쓰고 `내 차 만들기` · 카드 썸네일 · 1,425장 스튜디오 화보 · `1,344/1,344` 매트릭스는 그대로이며, 좌하단 흰색 텍스트 가독성을 위해 히어로 그라데이션 스크림을 조정했습니다. `TARAK` · `No.1` 야외 화보도 `photos/heroes/`에 함께 보관(v23 전체 32대 통합용). 캐시버스트 `?v=22`.

**v23 (2026-12-31)** — **32대 전 차종의 다이나믹 앵글 · 앞바퀴 조향 야외 화보**를 통합했습니다(`photos/heroes/{slug}_hero.webp` 1600×900 WebP q86 + JPG q90 백업 · 32/32). 홈 히어로 캐러셀은 `SAFTE → COMPOTE → SPEAKA → SMALTER` 순서 그대로 4대의 다이나믹 화보로 돌고, `OUR MODELS` 32장 · `DISCOVER GMS MORE` 3장 카드도 전부 `photos/heroes/{slug}_hero.webp?v=23`로 바뀝니다(스튜디오 화보 · 변형 1,425장 · `1,344/1,344` 매트릭스 · `내 차 만들기` 스테이지는 1바이트도 바꾸지 않음). **시인성** — 히어로 좌하단 그라데이션 스크림·미세 text-shadow·카드 하단 그라데이션을 강화해 밝은 바다/소금평원 배경 위에서도 흰 텍스트 대비 4.5:1 이상(실측). **가격 표기** — 모든 가격을 제네시스식 **전체 0 포함 콤마 + 원**(`189,000,000 원` · `41,900,000 원` · `390,000,000 원`)으로 통일(데이터 단위는 그대로, 표시 포맷터·견적 PNG 캔버스까지). **견적/구매 슬라이드 고정 버그 수정** — 상단 GNB · 모바일 드로어(견적/구매 · BUILD & PRICE) · START YOUR JOURNEY · 푸터 5곳이 `data-open="active-hero"`로 **현재 보고 있는 히어로 차종**을 엽니다. **폰 전용 UI** — 56px 슬림 헤더 · 슬라이드별 모바일 히어로 프레이밍 · 1줄 스크롤 탭 · 1열 풀폭 카드 · sticky 16:9 스테이지(사진 위 겹침 0) · safe-area 고정 견적 바(긴 금액도 한 줄에 안 잘림) · `360×740` · 가로 `844×390` 대응. 푸터 `1,425 STUDIO RENDERS · 32 DYNAMIC CAMPAIGNS`, 캐시버스트 `?v=23`.

---

## ✨ 주요 구성

| 구성 | 설명 |
| --- | --- |
| **고정 헤더** | 좌측 벡터 `GMS` 로고(A안) + 중앙 메뉴 `모델 · 견적/구매 · 라인업 · 헤리티지` · 히어로 위 투명 → 스크롤 시 `#111` 고정 |
| **풀블리드 히어로 슬라이더** | `100vw` 다이나믹 야외 화보 위 좌하단 얇은 타이포(모델명 · 한 줄 카피 · 가격 · `내 차 만들기 ›`) · 4대 플래그십(**`SAFTE` → `COMPOTE` → `SPEAKA` → `SMALTER`**) 자동 전환(6.8초) · 이전/다음 · 인디케이터 라인 · 일시정지 · 스와이프 · 모바일 슬라이드별 프레이밍 |
| **OUR MODELS** | 제네시스식 분류 탭 **`전체 ALL 32` · `세단 SEDAN 6` · `SUV SUV 18` · `밴 VAN 1` · `전기 ELECTRIC 8` · `컴팩트 COMPACT 3` · `오프로더 OFF-ROAD 1` · `스페셜 SPECIAL 4`** (신규 13대 중 `G1`은 세단+컴팩트 이중 분류, `ROADMAX`는 `밴` 단일 분류·전기 8대에 포함 · v17에서 `SPEAKA S`는 `스페셜` 분류를 제거해 SUV 단일 분류로 정정) · 카드 상단에 모델명 + 연식/분류, 사진 위 배지 없음, 하단 `자세히 보기`(화보 라이트박스) + `내 차 만들기`(컨피규레이터) · v23부터 32대 카드 전부 다이나믹 야외 화보 |
| **전기 분류** | `configurator.json`의 `fuelType === "ELECTRIC"` 기준 — `ELACTRO 1 · ELACTRO 5 · ELACTRO 7 · EVC` + 신규 `COMPOTE EV · ROADMAX · ELACTRO 4 · ELACTRO 2` 총 8대 (`SAFTE · SAFTE neo · G6 · SMOOTE`는 가솔린 모델) |
| **START YOUR JOURNEY** | 제네시스식 4분할 진입 버튼 — `견적 내기` · `라인업 보기` · `전기 라인업` · `스페셜 모델` |
| **DISCOVER GMS MORE** | 추천 3대(`SPEAKA`, `TARAK`, `ELACTRO 7`) 스펙 카드(시작 가격 · 파워트레인 · 최고 출력 · 구동) + `견적 내기` |
| **헤리티지 (2024) 아카이브** | 2024년 5월 첫 스케치 3대 — **`COMPOTE` (The first car. · 2024.05.08)**, **`SAFTIY` (7인 SUV · 2024.05.08)**, **`SMALTER` (초기형 · 2024.05.10)**. 트림·견적·가격 없이 **앞 3/4 ↔ 뒤 3/4 스튜디오 화보 전용 쇼케이스**(`photos/heritage/`) |
| **내 차 만들기 (Build & Price)** | 제네시스 BTO 스타일 — 상단 5단계 브레드크럼 **`01 트림 › 02 외장 컬러 › 03 파워트레인 › 04 휠 · 내장 › 05 패키지`** · 좌측 풀블리드 스튜디오 스테이지 · 우측 미니멀 패널(구분선 · 사각 컬러 스와치 · 얇은 라인 셀렉터) · 하단 `예상 견적 금액` + `견적서 보기` |
| **실시간 견적 · 견적서** | 항목별 내역 · 취등록세 참고(7%, 전기차 감면) · 월 납입금 계산기(선수금 0/20/30/50% · 36/48/60개월 · 연 4.9% 예시) · 견적 복사 · **견적서 이미지 저장(1080px PNG · 순수 canvas · 제네시스 스타일 옵시디언/아이보리/샴페인 브론즈 시트)** |
| **화보 저장 · 크게 보기** | 스테이지의 실사 화보를 1344×756 JPEG(q92)로 저장, 라이트박스 2.1× 확대 |
| **숨김 관리자 모드** | 화면에 **`편집 모드` 버튼이 보이지 않습니다.** 좌상단 `GMS` 로고를 **3번 연속 클릭**하면 다크 관리자 코드 모달이 열리고, 코드는 **Web Crypto `SHA-256` 해시**로만 검증합니다(평문 코드는 저장소에 없음). 잠금 해제 시에만 하단 편집 바가 뜹니다. |
| **전체 문구 편집** | 잠금 해제 후 히어로 카피·버튼, 내비 링크, 섹션 제목/리드, 분류 탭 라벨, 푸터 문구·카피라이트, 전 차량 이름·분류·연식·배지·한마디·설명, 헤리티지 문구까지 클릭해 바로 수정 → `localStorage` 자동 저장 → `JSON 복사` / `JSON 저장` / `JSON 불러오기` / `초기화` / `잠금` |
| **반응형** | iPhone 세로 `390×844` · `360×740`, iPad `1024×768`, 가로 `844×390`, 데스크톱 `1280×800` (safe-area 대응, 가로 넘침 0 · v23 폰 전용 UI) |

---

## 🎨 컨피규레이터 데이터 · 실사 화보 변형

- `data/configurator.json` — 32대 트림·컬러·파워트레인·휠·내장·옵션 패키지, 금융 예시(연 4.9%), 취등록세 기준 (v19: 신규 13대 전부 Stage 2 매트릭스(앞·뒤 21/21) 완성 — **32대 전체 1,344 / 1,344 조합 100%**, 폴백 안내 없음 · v20: 공식 A안 엠블럼 리렌더 54장 + 신규 13대 SIGNATURE 26장 · SPEAKA S COACH EDITION 2장 트림 전용 화보)
- 차량마다 `photoVariants` 맵:
  - `paints`: `photos/variants/{slug}_paint_{paint_id}.webp` — 공장 기본 컬러 제외 6종 (32대 전체 = 192장)
  - `wheels`: `photos/variants/{slug}_wheel_{wheel_id}.webp` — 기본 `w1` 제외 2종 (32대 전체 = 64장)
  - `trims`: `photos/variants/{slug}_trim_{trim_id}.webp` — 상위 트림 앞 3/4 화보 (기존 19대 상위 트림 + v20 신규 13대 SIGNATURE [SPEAKA S는 COACH EDITION 추가])
  - `trimRears`: `photos/variants/r/{slug}_trim_{trim_id}_rear.webp` — 상위 트림 **뒤 3/4** 화보 (v20 신규 13대 SIGNATURE · SPEAKA S COACH EDITION)
  - `combos`: `photos/variants/c/{slug}__{paint}__{wheel}.webp` — **앞 3/4 컬러 × 휠 조합 384장** (32대 × 12조합 = 384/384 = 32대 7컬러 × 3휠 앞 3/4 672/672 완성)
  - `rearPaints`: `photos/variants/r/{slug}_paint_{paint_id}.webp` — **뒤 3/4** 공장 기본 컬러 제외 6종 (32대 전체 = 192장)
  - `rearWheels`: `photos/variants/r/{slug}_wheel_{wheel_id}.webp` — **뒤 3/4** 기본 `w1` 제외 2종 (32대 전체 = 64장)
  - `rearCombos`: `photos/variants/rc/{slug}__{paint}__{wheel}.webp` — **뒤 3/4 컬러 × 휠 조합 384장** (32대 × 12조합 = 384/384 · **32대 7컬러 × 3휠 뒤 3/4 672/672 완성**)
- **화보 우선순위 (앞 3/4 — 클릭 순서와 무관한 결정적 매트릭스)**:
  1. `paint × wheel × trim` 조합 화보 (`combos["{paint}__{wheel}__{trim}"]`)
  2. `paint × wheel` 조합 화보 (`combos["{paint}__{wheel}"]`, 32대 384/384)
  3. 단일 축 화보 — 트림 (`paint=factory`·기본 휠일 때만) / 휠 (`paint=factory`) / 컬러 (기본 휠)
  4. 공장 기본 화보
- **화보 우선순위 (뒤 3/4 — 동기화된 뒷모습 화보)**:
  1. `rearCombos["{paint}__{wheel}"]` — 정확한 컬러 × 휠 뒤 3/4 조합 화보 (32대 384/384 완성)
  2. 단일 축 — 기본 휠(`w1`)이면 `rearPaints[paint]`, 공장 컬러(`factory`)이면 `rearWheels[wheel]`
  3. 방어용 폴백 — 조합 화보가 없는 경우에만 `rearPaints[paint]` + `뒤 3/4 휠 조합 화보 준비 중 · 컬러 적용됨` 안내 (v19: 32대 전부 조합 화보 보유로 미사용)
  4. 트림 전용 뒤 3/4 화보 `trimRears[trim]` (공장 컬러 · 기본 휠일 때) — v20 신규 13대 SIGNATURE · SPEAKA S COACH EDITION
  5. 공장 기본 뒤 3/4 화보 (`{slug}_rear.webp`) — `trimRears`가 없는 트림만 바뀐 경우에만 `뒤 3/4 화보는 기본 외관 기준입니다` 안내
- 모든 가격·견적·월 납입금은 예시입니다.

---

## 🖼 화보 · 데이터 소스

- `photos/{slug}_front.webp` · `photos/{slug}_rear.webp` — 공장 화보 64장 (1344×756 WebP · 기존 19대 38 + 신규 13대 26)
- `photos/variants/*.webp` — 변형 화보 323장 · `photos/variants/c/*.webp` — 앞 3/4 컬러 × 휠 조합 384장 · `photos/variants/r/*.webp` — 뒤 3/4 단일 축 270장 · `photos/variants/rc/*.webp` — 뒤 3/4 컬러 × 휠 조합 384장
- `photos/heritage/{compote_2024|saftiy_2024|smalter_2024}_{front|rear}.webp` — 헤리티지 2024 화보 6장 (1344×756 WebP)
- `photos/heroes/{slug}_hero.webp` (+ `.jpg` q90 백업) — v23 32대 다이나믹 앵글 · 앞바퀴 조향 야외 화보 1600×900 WebP q86 (홈 히어로 4대 + OUR MODELS 카드 32 + DISCOVER 3)
- `photos/*.jpg` — 저장용 공장 JPEG (1344×756)
- `thumbs/{slug}.jpg` — 갤러리 썸네일 640×360 (사용 안 함 · 보존)
- `data/cars.json` — 차량 32대 + 브랜드 문구 + 분류(`categories`) + 헤리티지(`heritage`) 단일 소스

---

## 🔐 숨김 관리자 모드

1. 페이지 좌상단 **`GMS` 로고를 0.75초 안에 3번 클릭** → 관리자 코드 모달이 열립니다.
2. 코드는 **`crypto.subtle.digest('SHA-256')`** 결과를 저장된 해시와 비교해서만 확인합니다(평문 미저장).
3. 일치하면 편집 모드가 켜지고 하단에 관리자 편집 바가 나타납니다(같은 탭 세션 동안만 유지 · `잠금`으로 즉시 종료).
4. 점선이 표시된 모든 문구를 클릭해 수정 → `localStorage`(`gms-showroom-edits-v1`)에 자동 저장 → 새로고침 유지
5. 편집 바: `JSON 복사` · `JSON 저장`(`cars.json`) · `JSON 불러오기` · `초기화`(두 번 클릭) · `잠금`

---

## 📁 구조

```
GMS/
├── index.html            쇼룸 페이지 (헤더 · 히어로 · OUR MODELS · JOURNEY · DISCOVER · HERITAGE · BTO 모달 · 헤리티지 모달 · 관리자 모달 · 라이트박스 · 편집 바)
├── styles.css            Genesis 1:1 다크 UI (반응형)
├── app.js                히어로 슬라이더 · 필터 · 컨피규레이터 · 견적 · 헤리티지 · 숨김 관리자/편집
├── data/cars.json        차량 32대 + 브랜드 + categories + heritage
├── data/configurator.json 컨피규레이터 데이터 (트림·컬러·휠·옵션·photoVariants)
├── photos/               공장 화보 64 · JPEG 저장본 · variants/ 323 · variants/c/ 384 · variants/r/ 270 · variants/rc/ 384 · heritage/ 6 · heroes/ 32 (다이나믹 야외 화보 + JPG)
├── thumbs/               썸네일 32 (보존)
├── CREDITS.md            화보·브랜딩·라이선스
└── README.md
```

---

## 🛠 로컬 실행

WebP·JSON을 상대경로로 불러오므로 `file://` 대신 로컬 서버나 GitHub Pages에서 여세요.

```bash
python3 -m http.server 8000
# http://localhost:8000/
```

---

## 🧩 새 차량 추가하기

1. 화보 2장을 `photos/{slug}_front.webp` · `photos/{slug}_rear.webp`로 넣습니다.
2. `data/cars.json`의 `cars` 배열에 항목 추가 (`slug`, `name`, `badge`, `category`, `year`, `defaultColorHex`, `paintFinish`, `dims`, `description`, `quote`, `thumbPath`, `photoFront`, `photoRear`, `photoFrontJpg`, `photoRearJpg`).
3. `data/configurator.json`의 해당 차량에 `photoVariants: { paints, wheels, trims, trimRears, combos, rearPaints, rearWheels, rearCombos }`를 추가하면 변형 화보 전환이 자동으로 붙습니다.
4. 전기차는 `configurator.json`의 `fuelType: "ELECTRIC"`을 주면 `전기 ELECTRIC` 탭에 자동 포함됩니다.

---

## 📄 라이선스

- **GMS GLOBAL** 로고·문구·화보·쇼룸 UI: © GMS GLOBAL (사용자 제작 팬 컨셉 스터디)
- 외부 차량 모델·스테이지·런타임 라이브러리 없음 (전부 제거됨 · [CREDITS.md](./CREDITS.md) 참고)
- UI 타이포그래피는 방문자 시스템 폰트만 사용 (웹 폰트 로드 0, 외부 요청 0)
- 본 쇼룸은 팬 컨셉이며 제조사 공식 자료가 아닙니다.
