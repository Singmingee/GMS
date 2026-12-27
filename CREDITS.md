# GMS GLOBAL Virtual Showroom — Credits & Licenses

This showroom is a personal fan concept study for the **GMS GLOBAL** lineup. It does not claim affiliation with any vehicle manufacturer.
Every 3D vehicle and showroom stage below is a real, third-party `.glb` model redistributed under its original license.
For use here the models were only **re-coloured** (body paint / accent / caliper tint per GMS car), **normalised** (nose facing +Z, grounded at y = 0, length scaled to the GMS spec) and displayed inside the showroom stage — geometry and original credits are unchanged.

## Base Vehicles (`models/base/*.glb`)

| Base file | GMS cars using it | Original title | Author / Source | License |
|---|---|---|---|---|
| `hyundai_ioniq_9.glb` | `safte`, `elactro7` | Hyundai Ioniq 9 (2026) | geyges · sketchfab.com/geyges (user-provided 2026-12-28) | Sketchfab Standard license (per model metadata) |
| `mercedes_g63_amg.glb` | `tarak` | Mersedes-Benz G63 AMG | Black Snow · sketchfab.com/BlackSnow02 (user-provided 2026-12-28) | CC BY 4.0 |
| `cadillac_escalade.glb` | `gx`, `sta`, `no1` | Cadillac Escalade Premium | RPMRender · sketchfab.com/RPMRender (user-provided 2026-12-28) | Sketchfab Standard license (per model metadata) |
| `dg_macan.glb` | `gms11`, `safteneo` | Porsche Macan | Chen931222 / dream-car-garage · github.com/Chen931222/dream-car-garage | CC BY 4.0 |
| `toyota_corolla_2020.glb` | `compote` | Toyota Corolla 2020 | Sketchfab CC BY 4.0 asset pack | CC BY 4.0 |
| `hyundai_ioniq_5_n.glb` | `elactro5`, `elactro1` | 2024 Hyundai Ioniq 5 N | 007 / tangwang920 · sketchfab.com | CC BY 4.0 |
| `kia_ev6_gt_line.glb` | `evc`, `smoote` | 2022 Kia EV6 GT-Line | Nazh Design · sketchfab.com | CC BY 4.0 |
| `dg_cx5.glb` | `g5` | Mazda CX-5 2020 | ItsDiyor (via Chen931222/dream-car-garage) | CC BY 4.0 |
| `dg_gt43.glb` | `speaka` | AMG GT 4-Door Coupe (X290) | ZapupaNekra · sketchfab.com | CC BY 4.0 |
| `hyundai_ioniq_6.glb` | `g6` | 2023 Hyundai Ioniq 6 | Sketchfab CC BY 4.0 asset pack | CC BY 4.0 |
| `toyota_gr_yaris_2021.glb` | `smalter` | 2021 Toyota GR Yaris | 007 / tangwang920 · sketchfab.com | CC BY 4.0 |
| `kia_stinger.glb` | `compotere` | Kia Stinger (2018) | MattDoesBlender · sketchfab.com | CC BY 4.0 |
| `hyundai_veloster_n.glb` | `smalter88` | 2022 Hyundai Veloster N | Sketchfab CC BY 4.0 asset pack | CC BY 4.0 |

> **License notes**
> - `hyundai_ioniq_9.glb` (geyges) and `cadillac_escalade.glb` (RPMRender) carry the **Sketchfab Standard license** per their embedded glTF metadata; they were supplied by the GMS owner on 2026-12-28 for this personal fan showroom. Re-check the Sketchfab terms before any redistribution or commercial use.
> - `mercedes_g63_amg.glb` is **CC BY 4.0** (Black Snow / BlackSnow02).
> - All other base vehicles are **CC BY 4.0**.
> - `dg_x5.glb` and `audi_sport_quattro.glb` were retired when the dedicated G63 / Escalade / Ioniq 9 bases arrived (2026-12-28).

### Optimization applied to the 3 user-uploaded GLBs (2026-12-28)
To keep GitHub Pages and iPhone/iPad Safari memory safe, the three uploads were re-packed **without any mesh decimation** (same triangles, silhouettes, UVs and normals):
- all triangle primitives Draco-compressed (`KHR_draco_mesh_compression`) — positions 14-bit, normals 10-bit, UV 12-bit
- unused vertex attributes removed (TANGENT, duplicate TEXCOORD_1..7 — every material uses texCoord 0)
- embedded textures re-encoded to max **1024 px** (JPEG q88 / PNG for alpha)
- the Ioniq 9's demo door-open animations were stripped (static showroom)

| Upload | Original | Optimised (`models/base/`) |
|---|---|---|
| `mersedes-benz_g63_amg-…glb` | 40.85 MB | `mercedes_g63_amg.glb` **4.39 MB** |
| `hyundai_ioniq_9_2026-…glb` | 22.52 MB | `hyundai_ioniq_9.glb` **3.50 MB** |
| `cadillac_escalade_premium-…glb` | 16.36 MB | `cadillac_escalade.glb` **2.26 MB** |

## Showroom Stages (`stages/*.glb`)

| File | Stage | Original title | Author | License |
|---|---|---|---|---|
| `showroom_cinematic_garage.glb` | `스튜디오` (default) | Realistic Car Garage – Cinematic Automotive | Sagar Modi | CC BY 4.0 |
| `showroom_studio_v1.glb` | `무드` | Studio V1 For Car | Velocity Motion | CC BY 4.0 |

Both stages were taken from the SPRINT asset pack (`showroom_*.glb`); the demo car inside the garage was removed upstream. In the `무드` mode the tunnel is widened ×2.2 and its materials simplified for the dark studio look.

## Fonts & Branding
- GMS GLOBAL zigzag **S** emblem and wordmark: original vector artwork by the GMS owner (sketch `IMG_8867`).
- UI typography uses the visitor's system fonts (no web fonts loaded, zero external requests).
- Floor decal ring (`GMS GLOBAL · VIRTUAL SHOWROOM · 19 MODELS`) is generated at runtime with Canvas 2D.

## Runtime Libraries (`vendor/`)
| Library | Version | License |
|---|---|---|
| three.js (`three.module.min.js`, `GLTFLoader`, `DRACOLoader`, `BufferGeometryUtils`) | r160 | MIT |
| Google Draco decoder (`vendor/libs/draco/gltf/*`) | — | Apache-2.0 |

Everything is served locally — the showroom makes **zero external/CDN requests**.
