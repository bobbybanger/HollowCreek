# GRAVE SHIFT — art direction delta, October 2005 (2D layers)

Replaces the *date and look* lines of round-1 `ART_DIRECTION.md` (untouched). Everything else in that doc (readability rules, colourblind-safe decision panel, "no gore on children", tells) still applies.

- **Mood:** Hollow Creek, Georgia, **October 2005**. The fear is fluorescent, bureaucratic, and slightly wrong — now seen through a cheap **4-channel DVR** (teal-grey, 8x8 macroblocks, burned-in timestamp) instead of VHS. No scanlines, no phosphor bloom, no tracking bar.
- **Light:** cool CFL `#c8c4a8` inside, sodium `#c8641f` on the lot, monitor glow `#4b6e8a`. Tokens: `../palette-2000s.css`.
- **Type:** Barlow Condensed (signage, notices, price cards), IBM Plex Mono / Share Tech Mono (OSD, LCD). Monoton is retired (the 70s neon sign). Logo: `../logo/logo-2005.svg`.
- **Props that date the room:** flip phones, a lottery terminal, a CRT security monitor with a DVR, DVD rentals, energy drinks, ATM surcharge, "prepay after 10 PM", a clerk who can't open the safe.
- **Customers:** same layered 2D anatomy (round-1 `body-base`, `hair-default`, `faces/*`, `hands/*` are era-neutral and unchanged); clothes/hats are replaced by `clothes/*-2005.svg`. Adults only.
- **Horror rules:** unchanged. No children appear in any 2D asset here, horror or otherwise; the reveal frame is the adult "serve-a-monster" face from round 1, recoloured.

## What replaced what
| Round-1 file | 2005 file |
|---|---|
| `counter-backdrop.svg` | `counter-backdrop-2005.svg/.png` (1280x720) |
| `logo-broken.svg` (bad-ending sting) | `logo-broken-2005.svg/.png` (NO SIGNAL) |
| `customers/clothes/shirt-70s.svg`, `jacket-70s.svg` | `clothes/flannel-2005`, `hoodie-2005`, `denim-jacket-2005`, `clerk-polo-2005` (+ `trucker-cap-2005` hat slot) |
| `customers/clothes/fedora.svg`, `suit-1940s.svg` | KEEP (deliberately out of time, the pressed salesman) |
| `silhouettes/*-phosphor.svg` | `silhouettes/*-dvr.svg/.png` (teal + OSD bar) |
| `monster-silhouette.svg` | KEEP (flat black `#050805`, era-neutral) |
| `reveal/reveal-serve-monster.svg` + `reveal.css` | `reveal/reveal-serve-monster-2005.svg/.png` + `reveal-2005.css` |
| `3d/loading.html` + `loading.css` (VHS card) | `loading-2005.html` + `loading-2005.css` (DVR boot card; `GSLoading.set(p, msg)` kept; `loading-2005.html#demo` plays a fake load) |
| (none in round 1) | `posters/*` (notices, posters, calendar, 16 price cards + atlas, tobacco price rail), `ui-frames/*` |

`customers/body-base.svg`, `hair-default.svg`, `faces/*`, `hands/*` : KEEP (era-neutral).
