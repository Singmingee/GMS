# GMS GLOBAL — 내 차 만들기 · Build & Price (19 Cars · 스튜디오 화보 471장)

**Live:** https://singmingee.github.io/GMS/

**GMS GLOBAL 19대**의 실사 스튜디오 화보 **38장(앞 3/4 · 뒤 3/4)**과 자동차 공식 홈페이지식 **「내 차 만들기 / Build & Price」 컨피규레이터**입니다.
트림·외장 컬러·파워트레인·휠·내장·옵션 패키지를 고르면 **스튜디오 화보가 실제 화보로 바뀌고**(19대 전 컬러·전 휠·전 트림 100% — 변형 화보 205장 + **컬러 × 휠 조합 화보 228장 = 399/399 조합** ) 견적·취등록세·월 납입금이 바로 계산됩니다. 필요할 때만 **3D 베이스 뷰어**(Three.js r160)를 불러옵니다.
컬러 합성용 마스크·캔버스 틴팅은 완전히 제거했습니다 — 유리·스튜디오 배경이 얼룩지는 인공 합성은 더 이상 쓰지 않습니다.
외부 CDN 의존 0 — 모든 화보·썸네일·`.glb`·Three.js가 저장소 안에서 로컬로 로드됩니다.

---

## ✨ 주요 기능

| 기능 | 설명 |
| --- | --- |
| **19대 스튜디오 화보 갤러리** | 각 카드에 실제 GMS 컨셉의 앞 3/4 스튜디오 화보(640×360) · 배지 · 연식 · 이름 · 한마디 · 컬러 도트 · `스튜디오 화보 · 3D` 태그 |
| **내 차 만들기 (Build & Price)** | 차량마다 3~4 트림 · 6~7 외장 컬러(트림 전용 컬러 포함) · 2~3 파워트레인 · 2~3 휠 · 3 내장 테마 · 5 옵션 패키지 (`data/configurator.json`) |
| **전 옵션 100% 스튜디오 변형 화보** | 19대 전 차량의 **컬러 6종 · 휠 2종 · 상위 트림 2~3종** 전용 스튜디오 화보 205장(`photos/variants/`) + **컬러 × 휠 조합 화보 228장**(`photos/variants/c/`) — 19대 × 7 컬러 × 3 휠 = **399/399 조합**이 모두 정확한 실제 화보로 전환 |
| **컬러 × 휠 조합 유지** | `crimson_red` 같은 컬러를 고른 뒤 `w1 → w2 → w3` 로 휠을 바꿔도 **컬러가 공장색으로 되돌아가지 않고** 휠·캘리퍼만 바뀐 조합 화보를 표시 |
| **뒤 3/4 안내** | 뒤 3/4는 공장 화보 1장만 있어 외관 옵션이 선택된 상태에서는 `뒤 3/4 화보는 기본 외관 기준입니다` 안내를 표시. 앞 3/4로 돌아오면 선택된 변형 화보가 그대로 복원 |
| **앞/뒤 한 쌍 휠 통일** | 앞·뒤 3/4 휠 디자인이 달랐던 5대(`gx`, `tarak`, `g6`, `smalter`, `safteneo`)의 뒤 3/4 화보를 앞 화보 휠에 맞춰 재생성 → 19대 모두 앞·뒤 휠 일치 |
| **트림 연동 옵션 상태** | 트림을 바꾸면 옵션이 `기본 포함`(잠금 체크) ↔ `선택 가능 +N만 원` ↔ `상위 트림 전용`(원클릭 업그레이드)으로 자동 동기화·가격 재계산 |
| **실시간 견적 바 · 견적서** | 하단 고정 `실시간 견적` 바(총액 + 트림/컬러/옵션 내역) → `견적서 보기` 모달: 항목별 내역 · 취등록세 참고(7%, 전기차 감면) · 월 납입금 계산기(선수금 0/20/30/50% · 36/48/60개월 · 연 4.9% 예시) · 견적 복사 · 견적서 JSON 저장 |
| **화보 저장 · 크게 보기** | 지금 스테이지에 보이는 실사 화보를 1344×756 JPEG(q92)로 저장(캔버스 내보내기), 라이트박스에서 확대 |
| **3D 컬러 동기화** | 3D 베이스 뷰어도 컨피규레이터에서 고른 컬러/피니시를 그대로 사용 (`applyPaint(hex, finish)`) |
| **필터 탭** | `전체 (19)` / `SUV` / `세단` / `컴팩트` / `오프로더` / `스페셜` (실시간 카운트) |
| **쇼케이스 모달 · 실사 화보 탭** | `앞 3/4 ↔ 뒤 3/4` 토글 · 좌우 스와이프 · 부드러운 크로스페이드 |
| **크게 보기 (라이트박스)** | 화보 탭(Tap-to-zoom 2.1× 확대) |
| **화보 저장** | `앞 화보 저장` / `뒤 화보 저장` (1344×756 JPEG q92) — TRELLIS.2 등 3D 생성 도구에 바로 투입 |
| **3D 베이스 뷰어 탭 (지연 로드)** | 탭을 처음 누를 때만 `viewer.js` + Three.js + `.glb`를 불러와 360° 회전 · 카메라 프리셋 · 컬러 스와치 · 턴테이블 · 조명 토글 · `.glb` 다운로드 제공 |
| **`‹ / ›` 차량 전환** | 모달 안에서 19대 연속 탐색 (키보드 ←/→, Esc 닫기) |
| **문구 직접 편집 모드** | 헤더/슬로건/푸터 문구와 차량별 이름·배지·카테고리·연식·설명·한마디를 화면에서 **클릭해 바로 수정** → `localStorage` 자동 저장(`저장됨` 토스트) → `JSON 복사` · `cars.json 다운로드` · `초기화` |
| **반응형** | iPhone 세로 `390×844`, 가로 `844×390`, iPad `1024×768`, 데스크톱 `1440×900` (safe-area 대응, 가로 넘침 0) |

---

## 🎨 컨피규레이터 데이터 · 실사 화보 변형

- `data/configurator.json` — 19대 트림·컬러·파워트레인·휠·내장·옵션 패키지, 금융 예시(연 4.9%), 취등록세 기준
- 차량마다 `photoVariants` 맵:
  - `paints`: `{ [paint_id]: "photos/variants/{slug}_paint_{paint_id}.webp" }` — 공장 기본 컬러를 제외한 컬러 6종 전량
  - `wheels`: `{ [wheel_id]: "photos/variants/{slug}_wheel_{wheel_id}.webp" }` — 기본 `w1`을 제외한 휠 2종 전량
  - `trims`: `{ [trim_id]: "photos/variants/{slug}_trim_{trim_id}.webp" }` — STANDARD를 제외한 상위 트림 전량 (`prestige`·`exclusive`·`signature`, 3트림 차량은 `black_edition`·`signature`)
  - `combos`: `{ ["{paint}__{wheel}"]: "photos/variants/c/{slug}__{paint}__{wheel}.webp" }` — Wave 1 컬러 6종 × 휠 2종(`w2`·`w3`) = 차량당 12장, 19대 **228장** (2026-12-29)
  - 향후 Wave 2~4에서 트림별 조합을 추가할 때는 키를 `"{paint}__{wheel}__{trim_id}"`로 넣으면 자동으로 최우선 적용됩니다
- **화보 우선순위 (앞 3/4 — 클릭 순서와 무관한 결정적 매트릭스)**:
  1. `paint × wheel × trim` 조합 화보 (`combos["{paint}__{wheel}__{trim}"]`, Wave 2~4 예정)
  2. `paint × wheel` 조합 화보 (`combos["{paint}__{wheel}"]`, Wave 1 — 399/399)
  3. 단일 축 화보 — 트림 (`paint=factory`·기본 휠일 때만) / 휠 (`paint=factory`) / 컬러 (기본 휠)
  4. 공장 기본 화보
- 상위 트림에서 조합·단일 축 화보를 표시할 때는 `{트림명} 트림 전용 외관은 기본 컬러·기본 휠 화보 기준입니다` 안내가 한 줄 표시됩니다 (STANDARD 트림에서는 안내 없음).
- **뒤 3/4**는 공장 뒤 화보(앞 휠과 일치시킨 5대 포함)만 있으며, 다른 외관 옵션이 섞여 있으면 `뒤 3/4 화보는 기본 외관 기준입니다` 안내가 표시됩니다.
- 컬러·휠·트림의 모든 조합은 3D 베이스 뷰어 탭에서 실시간으로 확인할 수 있습니다.
- 모든 가격·견적·월 납입금은 예시입니다.

---

## 🖼 화보 소스

- 38장의 실사 화보는 GMS GLOBAL 19대를 스튜디오에서 새로 렌더한 화보입니다.
- `photos/{slug}_front.webp` · `photos/{slug}_rear.webp` — 표시용 공장 화보 WebP (1344×756). 뒤 화보 5대(`gx`, `tarak`, `g6`, `smalter`, `safteneo`)는 앞 3/4 휠 디자인에 맞춰 재생성
- `photos/{slug}_front.jpg` · `photos/{slug}_rear.jpg` — 저장용 JPEG (1344×756, 뒤 5대는 q90)
- `photos/variants/{slug}_{paint|wheel|trim}_{id}.webp` — 변형 화보 205장 (1344×756, WebP q85, 합계 ~19 MB)
- `photos/variants/c/{slug}__{paint}__{wheel}.webp` — 컬러 × 휠 조합 화보 228장 (1344×756, WebP q82, 합계 ~14 MB). `앞 화보 저장`·라이트박스는 이 WebP를 캔버스로 내보내 JPEG q92로 저장하므로 별도 JPEG를 두지 않습니다
- `thumbs/{slug}.jpg` — 갤러리 썸네일 640×360 (앞 3/4 화보에서 추출)
- `photos/masks/` — 삭제됨 (캔버스 컬러 합성용 마스크 38장 제거, 인공 틴팅 없음)

---

## 🚀 문구 직접 편집 모드 사용법

1. 헤더 오른쪽(또는 쇼케이스 사이드바 아래)의 **`✏️ 편집 모드`** 버튼을 누릅니다.
2. 노란 점선이 표시된 **브랜드 제목 · 부제 · 슬로건 · 푸터 문구**, 그리고 각 차량의 **이름 · 배지 · 카테고리 · 연식 · 설명 · 한마디**를 클릭해 그 자리에서 수정합니다.
3. 입력이 멈추거나 포커스를 벗어나면 브라우저 `localStorage`(`gms-showroom-edits-v1`)에 저장되고 **`저장됨`** 토스트가 뜹니다. 새로고침해도 유지됩니다.
4. 편집 도구 막대의 버튼들:
   - **`JSON 복사`** — 편집본을 `cars.json` 형식 그대로 클립보드에 복사
   - **`cars.json 다운로드`** — 편집본을 `cars.json` 파일로 저장 → 저장소의 `data/cars.json`에 덮어쓰고 푸시하면 **모든 기기·방문자에게 영구 반영**
   - **`초기화`** — 한 번 더 누르면 확인 후 모든 편집을 지우고 기본 문구로 복원

---

## 📁 구조

```
gms-showroom/
├── index.html            쇼룸 페이지 (헤더 · 히어로 · 갤러리 · 쇼케이스 모달 · 라이트박스 · 편집 도구)
├── styles.css            다크 모터쇼 UI (반응형 · 실사 화보 스테이지 · 3D 스테이지)
├── app.js                갤러리/필터/쇼케이스/라이트박스 · 실사 변형 화보 전환 · 인라인 편집 · 3D 지연 로드
├── viewer.js             Three.js r160 엔진 (스테이지 · 차량 로더 · 도색 · 카메라) — 3D 탭에서만 import
├── data/cars.json        차량 19대 + 브랜드 문구 + 화보 경로 단일 소스
├── data/configurator.json 컨피규레이터 데이터 (트림·컬러·휠·옵션·photoVariants)
├── photos/*.webp|*.jpg   실사 공장 화보 38장 (앞/뒤 3/4, 1344×756)
├── photos/variants/*.webp 스튜디오 컬러·휠·트림 변형 화보 205장 (1344×756)
├── photos/variants/c/*.webp 컬러 × 휠 조합 화보 228장 (1344×756, WebP q82)
├── thumbs/*.jpg          갤러리 썸네일 19장 (640×360, 실사 화보에서 추출)
├── models/base/*.glb     실사 차량 베이스 13종 (Draco, 라이선스·크레딧은 CREDITS.md)
├── stages/*.glb          실사 쇼룸 스테이지 2종 (시네마틱 가라지 · 스튜디오 터널)
├── vendor/               three.js r160 + GLTFLoader + DRACOLoader + Draco 디코더 (MIT/Apache-2.0)
├── CREDITS.md            베이스 차량 · 스테이지 라이선스 및 크레딧
└── README.md
```

### 3D 베이스 뷰어 안내

3D 탭에 보이는 차량은 **임시 베이스 차량**(CC BY / Sketchfab Standard `.glb`)입니다. 실제 GMS 전용 `.glb`를 TRELLIS.2 같은 도구로 만들어 `models/base/`에 넣고 `viewer.js`의 `BASE_MODELS` · `cars.json`의 `baseModel`만 바꾸면 같은 슬롯에 바로 교체됩니다.

### 같은 베이스로 만든 파생 모델
| 베이스 | GMS 모델 |
| --- | --- |
| `hyundai_ioniq_9` (2026, 박스형 전동 SUV) | `safte` · `elactro7` |
| `mercedes_g63_amg` (박스형 오프로더) | `tarak` |
| `cadillac_escalade` (플래그십 대형 SUV) | `gx` · `sta` · `no1` |
| `dg_macan` | `gms11` · `safteneo` |
| `hyundai_ioniq_5_n` | `elactro5` · `elactro1` |
| `kia_ev6_gt_line` | `evc` · `smoote` |
| `dg_cx5` | `g5` |
| `toyota_corolla_2020` | `compote` |
| `dg_gt43` | `speaka` |
| `hyundai_ioniq_6` | `g6` |
| `toyota_gr_yaris_2021` | `smalter` |
| `kia_stinger` | `compotere` |
| `hyundai_veloster_n` | `smalter88` |

---

## 🛠 로컬 실행

WebP·JSON·GLB을 상대경로로 불러오므로 `file://` 대신 로컬 서버나 GitHub Pages에서 여세요.

```bash
python3 -m http.server 8000
# http://localhost:8000/
```

---

## 🧩 새 차량 추가하기

1. 화보 2장을 `photos/{slug}_front.jpg|webp`, `photos/{slug}_rear.jpg|webp`로, 썸네일을 `thumbs/{slug}.jpg`(640×360)로 넣습니다. (앞·뒤 휠 디자인이 같은지 확인)
2. `data/cars.json`의 `cars` 배열에 항목 추가 (`slug`, `name`, `badge`, `category`, `year`, `defaultColorHex`, `paintFinish`, `baseModel`, `dims`, `description`, `quote`, `modelPath`, `thumbPath`, `photoFront`, `photoRear`, `photoFrontJpg`, `photoRearJpg`).
3. `data/configurator.json`의 해당 차량에 `photoVariants: { paints, wheels, trims, combos }`를 추가하면 변형 화보 전환이 자동으로 붙습니다 (없으면 공장 화보로 표시).
4. 필요하면 `.glb`을 `models/base/`에 넣고 `viewer.js`의 `BASE_MODELS`에 파일명·yaw·길이·paint/accent 머티리얼명·크레딧 추가.
5. `CREDITS.md`에 원본 모델의 라이선스·크레딧 기재.

---

## 📄 라이선스

- **GMS GLOBAL** 로고·문구·화보·쇼룸 UI: © GMS GLOBAL (사용자 제작 팬 컨셉 스터디)
- **차량 `.glb` · 스테이지 `.glb`**: 각 원작자 라이선스 — 자세한 내용은 [CREDITS.md](./CREDITS.md) 참고 (Ioniq 9 · Escalade는 Sketchfab Standard, G63은 CC BY 4.0)
- **three.js r160 / Draco**: MIT / Apache-2.0 (`vendor/`)
- 본 쇼룸은 팬 컨셉이며 제조사 공식 자료가 아닙니다.
