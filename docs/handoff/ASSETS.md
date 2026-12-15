# Assets (handoff)

Free and open-source only: CC0 (Quaternius rigs and props, Poly Haven HDRIs/textures), MIT (three.js, esbuild), and sound/voice made with Bobby's own ElevenLabs Starter plan. Every asset must be listed in `CREDITS.md` with source and license in the same PR that adds it. No paid asset stores, no ripped assets, no AI-generated imitation of real quilts or real people's photos.

## 1. Budgets
| Type | Format | Budget |
|---|---|---|
| Character rig (desktop) | GLB, meshopt/Draco | ≤ 1.5 MB, ≤ 12k tris, 1 material + 1 texture ≤ 1024 |
| Character rig (mobile) | `-mobile.glb` | ≤ 600 KB, ≤ 5k tris, texture ≤ 512 |
| Animal (Familiar) | GLB | ≤ 400 KB, ≤ 2k tris |
| Prop | packed into props-<tier>-N.glb | ≤ 1k tris typical, shared atlas |
| Canvas-generated textures (records, signs, register, quilt) | runtime canvas | ≤ 1024×1024 per atlas, one atlas per interior |
| Creature kit | faces atlas 256×256 webp (8 cards), silhouette 128×256 webp | ≤ 60 KB total |
| SFX | mono mp3 96 kbps | ≤ 150 KB each |
| Voice (Bernie) | mono mp3 64–96 kbps | ≤ 250 KB per line |
| Music beds | mono/stereo mp3 96 kbps | ≤ 600 KB |
| Screenshots in docs | webp | ≤ 150 KB each |

## 2. Needed assets (by work item)
| Item | Asset | Source | Status |
|---|---|---|---|
| Creature kit (CREATURES.md §2) | `assets/creatures/faces-256.webp`, `assets/creatures/silhouette-128.webp` | drawn procedurally (canvas, exported) or hand-made by the team | needed |
| Creature stings | 3–5 SFX (low drop, breath stop, wet crack, paper tear, coin fall) | ElevenLabs sound effects (Bobby's plan) | needed, cheap |
| The Familiar | one low-poly dog (and optionally crow) | Quaternius CC0 animal pack | needed |
| Act III M4 side room | register, quilt (original pattern art), side room interior | canvas + boxes (no downloads) | per docs/ACT3-BUILD-SPEC.md |
| Act III M5 line | boundary stones, steam sprite pool | procedural | per spec |
| Bernie line 3 (M5, H12 at the line) and line 4 (M6, dawn "It's started to include you.") | `assets/audio/bernie-a3-3.mp3`, `bernie-a3-4.mp3` | ElevenLabs, voice **Kelli LaShae** (`Z5JpFCNFIz8Nhe4KEikq`), model **eleven_v3**, same settings as `bernie-a3-1/2` (see docs/dev-logs/ACT3-M1-PROGRESS.md and ACT3-M2-PROGRESS.md for the exact settings used) | needed (lines approved; final text from the spec/story) |
| Beard fit | none (procedural + `assets/noise.png`) | — | — |
| Mobile compression | re-export chars2k/cars2k/monsters2k/era2k with gltf-transform (meshopt + KTX2) | free CLI | needed (PERFORMANCE.md §6) |

## 3. Inventory (generated from the repo at the time of writing)
| Path | Count | Size | Files |
|---|---|---|---|
| assets/LICENSE-pass3.txt | file | 0.00 MB | |
| assets/audio/ | 16 files | 1.7 MB | bernie-1.mp3, bernie-10.mp3, bernie-11.mp3, bernie-2.mp3, bernie-3.mp3, bernie-4.mp3, bernie-5.mp3, bernie-6.mp3, bernie-7.mp3, bernie-8.mp3, bernie-9.mp3, bernie-a3-1.mp3 … |
| assets/cars2k/ | 24 files | 11.1 MB | compact-hatch-2000s-mobile.glb, compact-hatch-2000s.glb, crossover-suv-modern-mobile.glb, crossover-suv-modern.glb, electric-gt-modern-mobile.glb, electric-gt-modern.glb, estate-2000s-mobile.glb, estate-2000s.glb, kenney-sedan-sports-modern-mobile.glb, kenney-sedan-sports-modern.glb, kenney-suv-luxury-modern-mobile.glb, kenney-suv-luxury-modern.glb … |
| assets/chars/ | 3 files | 0.9 MB | farmer.glb, man.glb, woman.glb |
| assets/chars2k/ | 6 files | 8.7 MB | female-clerk.glb, female-denim.glb, female-tracksuit.glb, male-clerk.glb, male-hoodie.glb, male-trucker.glb |
| assets/env/ | 1 files | 1.7 MB | moonless_golf_1k.hdr |
| assets/era2k/ | 5 files | 0.0 MB | 2d, dvr, logo, props, tex |
| assets/favicon.svg | file | 0.00 MB | |
| assets/fonts/ | 12 files | 0.2 MB | 5h1aiZUrOngCibe4TkHLQg.woff2, 5h1aiZUrOngCibe4Tk_LQlS7.woff2, OFL-ShareTechMono.txt, OFL-Silkscreen.txt, ShareTechMono-Regular.woff2, Silkscreen-Bold.woff2, Silkscreen-Regular.woff2, XLYgIZbkc4JPUL5CVArUVL0ntn4OSEFt.woff2, XLYgIZbkc4JPUL5CVArUVL0ntnAOSA.woff2, pxiKyp0ihIEF2isQFJXGdg.woff2, pxiKyp0ihIEF2isRFJXGdg.woff2, pxiKyp0ihIEF2isfFJU.woff2 |
| assets/logo-broken.svg | file | 0.08 MB | |
| assets/logo-emissive.webp | file | 0.04 MB | |
| assets/logo.svg | file | 0.08 MB | |
| assets/monsters2k/ | 10 files | 8.4 MB | breaker-eater.glb, cold-caller.glb, echo-trucker.glb, glass-widow.glb, lot-lurker.glb, manifest.json, name-badge-2005-template.png, night-manager.glb, pressed-salesman.glb, static-man.glb |
| assets/noise.png | file | 0.05 MB | |
| assets/palette.css | file | 0.01 MB | |
| assets/props-hi-0.glb | file | 3.55 MB | |
| assets/props-hi-1.glb | file | 3.56 MB | |
| assets/props-lo-0.glb | file | 0.99 MB | |
| assets/props-lo-1.glb | file | 1.00 MB | |
| assets/tex-hi.glb | file | 4.53 MB | |
| assets/tex-lo.glb | file | 0.33 MB | |
| assets/tex2k/ | 8 files | 0.3 MB | camcorder-osd-overlay.png, canopy-fascia-2005.png, dvr-osd-overlay.png, name-badge-2005-template.png, price-sign-2005.png, pump-face-2005-premium.png, pump-face-2005-regular.png, store-sign-2005.png |

Release copies only what tools/release.sh lists (e.g. 6 of the chars2k rigs, selected tex2k PNGs); anything new must be added to that script.


## Score (Dec 14, 2026)
Nine ElevenLabs Music tracks in `assets/audio/music/` (6.2 MB total, lazy-loaded). Full track list, loop/loudness method, prompts and licensing: [MUSIC.md](MUSIC.md). Masters (48 kHz stereo MP3, 192 kbps) are kept off-repo in /workspace/hc-music/raw on the box. Generation cost about 4,500 ElevenLabs credits (per-node charges: 450 per 60 s track, 675 per 90 s, 225 for the 30 s ending). Licensing: generated on Bobby's Starter plan; no third-party samples.
| File | Cue | Length | Size |
|---|---|---|---|
| hc-theme-dark.mp3 | title (desktop, stereo) | 140 s | 1.40 MB |
| hc-theme-dark-radio.mp3 | title (phones, mono) and the radio bleed-in | 140 s | 1.12 MB |
| hc-night-counter.mp3 | night shifts (mono) | 86 s | 861 KB |
| hc-night-tense.mp3 | tension layer (mono) | 56 s | 561 KB |
| hc-town-day.mp3 | Act II town by day | 88 s | 1.06 MB |
| hc-records.mp3 | Act III days | 86 s | 1.03 MB |
| hc-ending.mp3 | ending / cliffhanger (one-shot) | 30 s | 361 KB |
| hc-radio-whcr.mp3, hc-radio-wghc.mp3, hc-radio-wsol.mp3 | diegetic radio (mono) | 58 s | 469 KB each |

Dark theme: 1,050 ElevenLabs credits, one take; hc-title.mp3 was removed (the original master is in /workspace/hc-music/raw).
