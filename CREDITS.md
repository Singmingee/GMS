# GMS GLOBAL Virtual Showroom — Credits & Licenses

This showroom is a personal fan concept study for the **GMS GLOBAL** lineup. It does not claim affiliation with any vehicle manufacturer.
Every 3D vehicle and showroom stage below is a real, third-party `.glb` model redistributed under its original license.
For use here the models were only **re-coloured** (body paint / accent / caliper tint per GMS car), **normalised** (nose facing +Z, grounded at y = 0, length scaled to the GMS spec) and displayed inside the showroom stage — geometry and original credits are unchanged.

## Base Vehicles (`models/base/*.glb`)

| Base file | GMS cars using it | Original title | Author / Source | License |
|---|---|---|---|---|
| `dg_macan.glb` | `safte`, `gms11`, `safteneo` | Porsche Macan | Chen931222 / dream-car-garage · github.com/Chen931222/dream-car-garage | CC BY 4.0 |
| `toyota_corolla_2020.glb` | `compote` | Toyota Corolla 2020 | Sketchfab CC BY 4.0 asset pack | CC BY 4.0 |
| `hyundai_ioniq_5_n.glb` | `elactro5`, `elactro1` | 2024 Hyundai Ioniq 5 N | 007 / tangwang920 · sketchfab.com | CC BY 4.0 |
| `kia_ev6_gt_line.glb` | `evc`, `smoote` | 2022 Kia EV6 GT-Line | Nazh Design · sketchfab.com | CC BY 4.0 |
| `dg_x5.glb` | `gx`, `sta`, `no1` | 2015 BMW X5 (F15) xDrive35i | Ddiaz Design (via Chen931222/dream-car-garage) | CC BY-NC-SA 4.0 |
| `audi_sport_quattro.glb` | `tarak` (best available base until a dedicated boxy off-roader `.glb` is supplied) | 1984 Audi Sport Quattro | 007 / tangwang920 · sketchfab.com | CC BY 4.0 |
| `dg_cx5.glb` | `elactro7`, `g5` | Mazda CX-5 2020 | ItsDiyor (via Chen931222/dream-car-garage) | CC BY 4.0 |
| `dg_gt43.glb` | `speaka` | AMG GT 4-Door Coupe (X290) | ZapupaNekra · sketchfab.com | CC BY 4.0 |
| `hyundai_ioniq_6.glb` | `g6` | 2023 Hyundai Ioniq 6 | Sketchfab CC BY 4.0 asset pack | CC BY 4.0 |
| `toyota_gr_yaris_2021.glb` | `smalter` | 2021 Toyota GR Yaris | 007 / tangwang920 · sketchfab.com | CC BY 4.0 |
| `kia_stinger.glb` | `compotere` | Kia Stinger (2018) | MattDoesBlender · sketchfab.com | CC BY 4.0 |
| `hyundai_veloster_n.glb` | `smalter88` | 2022 Hyundai Veloster N | Sketchfab CC BY 4.0 asset pack | CC BY 4.0 |

> **License notes**
> - `dg_x5.glb` is licensed **CC BY-NC-SA 4.0** — non-commercial fan-project use only, share-alike. If this showroom is ever used commercially, replace it with a permissive `.glb`.
> - All other base vehicles are **CC BY 4.0** (attribution above).
> - Models were Draco-compressed (`KHR_draco_mesh_compression`) in their source pack; no geometry was modified here.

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
