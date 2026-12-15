# Act III — remaining work (pointer)

The Act III story and structure are already specified. **The second account writes and implements the remaining Act III content from these sources of truth**; this file only lists what's left.

**Sources of truth (read in this order):**
1. [docs/ACT3-BUILD-SPEC.md](../ACT3-BUILD-SPEC.md) — architecture, milestones M1–M7, assets, QA, Bobby's approved decisions (§12).
2. [docs/ACT3.md](../ACT3.md) — the Act III story bible (beats per night/day, plates, notes 15–22, radio, H9–H12, cliffhanger, Coming Soon text, charter §0).
3. [docs/story/](../story/README.md) — the full story archive: [ACT3.md](../story/ACT3.md) (incl. "M1/M2/M3 as built"), CHARACTERS, HISTORY, LOCATIONS, ITEMS-AND-RULES, TIMELINE, DECISIONS, ACT4-HOOKS, and the 13 known source conflicts in its README.
4. [docs/ACT3-REVIEW.md](../ACT3-REVIEW.md) — H9–H12 review text (approved Dec 14, 2026, 3:26 PM ET; H10 = the 11-name list).
5. Dev logs: docs/dev-logs/ACT3-M1/M2/M3-PROGRESS.md.

**Built (hidden behind test mode):** M1 Tuesday night; M2 Wednesday night systems + Tuesday daytime; M3 walkable days + records room + H9 gate (PR #16, open, not merged).

## Remaining milestones
- **M4 — Thursday "The Quilt and the Register" (6–8%).** Mt. Zion side room; Mother Ruth, the older register and the quilt (original 2D props), Corinne Shorter Bell; H10/H11; note 19; the gate (not `ruthPushed` + church trust) and the sealed-envelope fallback; Thursday night (Tamika's plate, Shelf Crawler, Cold Caller, the haint-blue bonus on Open Mouths reflections). Spec §5, §11 M4; bible §4 Th.
- **M5 — Friday "The Warm Ground" (7–10%).** Creek-zone line variant (boundary stones, steam, warm ground); Bernie, Boone, Tyler at the line; the slow, local, costly dig branch; H12; notes 20–21; Bernie voice line 3; playoff night (Dess's plate via DeMarcus, 2:40 dead-air bed); Friday report with pay short. Spec §6, §11 M5; bible §4 F, §0 charter.
- **M6 — "THE NAME ON THE CLOCK" (3–5%).** Saturday-dawn cliffhanger and variants; Bernie voice line 4 ("It's started to include you."); END OF ACT III card; `#act3-end` and `#act4-soon` ("ACT IV: WHAT STAYS PUT — Coming Soon", text in bible §9); Act IV handoff `Ledger.d.act3.act4`; Continue/replay wiring. **Act IV itself stays unwritten.**
- **M7 — Polish, QA, credits, README, enable Act III (3–4%).** Full matrix (TESTING.md), perf, CREDITS, README "Act III complete", story archive "as built", then turn on the BEGIN ACT III entry for players.

Remaining total ≈ 19–27% of a weekly limit.

## Needs Bobby's approval before shipping
1. **The narration of what's under the foundation** (Friday at the line). Write it from bible §4 F and charter §0; mark it **"DRAFT — REQUIRES BOBBY'S APPROVAL BEFORE SHIP"**; ship only after he approves (keep it behind the history gate / `reviewed:false` until then).
2. **The register and quilt captions** (Thursday). Same rule.
3. The exact text of Bernie voice lines 3 and 4 before recording (lines are approved in principle: H12 at the line; "It's started to include you." at dawn).
4. Any creature from CREATURES.md appearing in Act III Story mode (proposed canon).

Rules that always apply: README.md in this folder (quality bar, ship process, never merge without approval, never touch PR #3, never use deploy dpl_2U8SFsqEGQAx5z9VSR1rTQe8w8oQ).
