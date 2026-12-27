# GMS GLOBAL — 19-Car Virtual Showroom

**Live:** https://singmingee.github.io/GMS/

19대의 **GMS GLOBAL** 라인업을 실제 PBR 3D 차량 모델과 실사 스튜디오 무대 위에서 360°로 둘러보는 정적 웹 쇼룸입니다.
외부 CDN 의존 0 — Three.js r160, Draco 디코더, 차량 `.glb`, 스테이지 `.glb`, 썸네일까지 전부 저장소 안에서 로컬로 로드됩니다.

---

## ✨ 주요 기능

| 기능 | 설명 |
| --- | --- |
| **19대 갤러리** | 실사 3D 렌더 썸네일 카드 (차량명 · 배지 · 연식 · 카테고리 · 바디 컬러) |
| **필터 탭** | `전체 (19)` / `SUV` / `세단` / `컴팩트` / `오프로더` / `스페셜` (실시간 카운트) |
| **360° 3D 스튜디오 뷰어** | 드래그/한 손가락 회전(관성), 휠/핀치 확대, 두 번 탭/더블클릭 리셋 |
| **카메라 프리셋** | `3/4 앞` · `앞` · `뒤` · `측면` · `3/4 뒤` · `하이앵글` |
| **스튜디오 무대 + 조명 토글** | `조명 · 스튜디오`(시네마틱 가라지) ↔ `조명 · 무드`(LED 스튜디오 터널) |
| **턴테이블** | 자동 회전 토글 |
| **컬러 스와치** | 실시간 바디 도색 변경 (8가지 GMS 스튜디오 컬러 + 모델 기본값) |
| **.prev / next** | 뷰어 안에서 19대를 연속으로 넘겨보기 (키보드 ←/→, Esc 닫기) |
| **`.glb` 다운로드** | 현재 차량의 실제 `.glb` 파일 내려받기 |
| **문구 직접 편집 모드** | 헤더/슬로건/푸터 문구와 차량별 이름·배지·카테고리·연식·설명·한마디를 화면에서 **클릭해 바로 수정** → `localStorage` 자동 저장 → `JSON 복사` · `cars.json 다운로드` · `초기화` |
| **반응형** | iPhone 세로 `390×844`, 가로 `844×390`, iPad `1024×768`, 데스크톱 `1440×900` (safe-area 대응, 가로 넘침 0) |

---

## 🚀 문구 직접 편집 모드 사용법

1. 헤더 오른쪽(또는 뷰어 패널)의 **`✏️ 편집 모드`** 버튼을 누릅니다.
2. 노란 점선이 표시된 **브랜드 제목 · 부제 · 슬로건 · 푸터 문구**, 그리고 각 차량의 **이름 · 배지 · 카테고리 · 연식 · 설명 · 한마디**를 클릭해 그 자리에서 수정합니다.
3. 입력이 멈추면 자동으로 브라우저 `localStorage`(`gms-showroom-edits-v1`)에 저장되고 **`저장됨`** 토스트가 뜹니다. 새로고침해도 유지됩니다.
4. 편집 도구 막대의 버튼들:
   - **`JSON 복사`** — 편집본을 `cars.json` 형식 그대로 클립보드에 복사
   - **`cars.json 다운로드`** — 편집본을 `cars.json` 파일로 저장 → 저장소의 `data/cars.json`에 덮어쓰고 푸시하면 **모든 기기·방문자에게 영구 반영**
   - **`초기화`** — 한 번 더 누르면 확인 후 모든 편집을 지우고 기본 문구로 복원

---

## 📁 구조

```
gms-showroom/
├── index.html            쇼룸 페이지 (헤더 · 갤러리 · 3D 뷰어 · 편집 도구)
├── styles.css            다크 오토모티브 스튜디오 UI (반응형)
├── app.js                갤러리/필터/뷰어 제어 · 인라인 편집(#43724) · localStorage
├── viewer.js             Three.js r160 엔진 (스테이지 · 차량 로더 · 도색 · 카메라)
├── data/cars.json        차량 19대 + 브랜드 문구 단일 소스
├── models/base/*.glb     실사 차량 베이스 13종 (Draco, 라이선스·크레딧은 CREDITS.md)
├── stages/*.glb          실사 쇼룸 스테이지 2종 (시네마틱 가라지 · 스튜디오 터널)
├── thumbs/*.jpg          갤러리 썸네일 19장 (640×400, 실제 3D 씬에서 렌더)
├── vendor/               three.js r160 + GLTFLoader + DRACOLoader + Draco 디코더 (MIT/Apache-2.0)
├── CREDITS.md            베이스 차량 · 스테이지 라이선스 및 크레딧
└── README.md
```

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

각 GMS 모델은 `cars.json`의 `defaultColorHex` · `paintFinish`(gloss/metallic/pearl/satin/matte) · `accentHex` · `wheelAccentHex` · `plateText`로 구분됩니다.

> **2026-12-28 업데이트**: 사용자가 직접 업로드한 실사 `.glb` 3종(G63 AMG → `tarak`, Cadillac Escalade → `gx`·`sta`·`no1`, Hyundai Ioniq 9 → `safte`·`elactro7`)을 Draco + 1024px 텍스처로 무손실 압축(메시 데시메이션 없음)해 적용했습니다. 원본 40.9 / 22.5 / 16.4 MB → **4.39 / 3.50 / 2.26 MB**. 기존 `dg_x5`·`audi_sport_quattro` 베이스는 퇴역했습니다.

---

## 🛠 로컬 실행

GLB·JSON을 상대경로로 불러오므로 `file://` 대신 로컬 서버나 GitHub Pages에서 여세요.

```bash
cd gms-showroom
python3 -m http.server 8000
# http://localhost:8000/
```

---

## 🧩 새 차량 추가하기

1. `.glb`을 `models/base/`에 넣고 (필요 시 `viewer.js`의 `BASE_MODELS`에 파일명·yaw·길이·paint/accent 머티리얼명·크레딧 추가)
2. `data/cars.json`의 `cars` 배열에 항목 추가 (`slug`, `name`, `badge`, `category`, `year`, `defaultColorHex`, `paintFinish`, `baseModel`, `dims`, `description`, `quote`, `modelPath`, `thumbPath`, …)
3. 필요하면 `thumbs/{slug}.jpg`(640×400) 추가
4. `CREDITS.md`에 원본 모델의 라이선스·크레딧 기재

---

## 📄 라이선스

- **GMS GLOBAL** 로고·문구·쇼룸 UI: © GMS GLOBAL (사용자 제작 팬 컨셉 스터디)
- **차량 `.glb` · 스테이지 `.glb`**: 각 원작자 라이선스 — 자세한 내용은 [CREDITS.md](./CREDITS.md) 참고 (Ioniq 9 · Escalade는 Sketchfab Standard, G63은 CC BY 4.0)
- **three.js r160 / Draco**: MIT / Apache-2.0 (`vendor/`)
- 본 쇼룸은 사용자 스케치를 바탕으로 한 팬 컨셉이며 제조사 공식 자료가 아닙니다.
