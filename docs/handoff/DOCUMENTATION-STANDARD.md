# Documentation standard (from Dec 14, 2026 on)

Bobby's rule: **everything goes to GitHub**, and everything about the story, down to the smallest detail, is saved in the repo. A second agent must be able to continue from the repo alone.

## 1. Every change ships with
| Doc | Where | When |
|---|---|---|
| Design doc | `docs/design/<feature>.md` (new folder) | before building any new system or creature batch |
| Implementation notes / dev log | `docs/dev-logs/<MILESTONE>-PROGRESS.md` (existing pattern, e.g. ACT3-M3-PROGRESS.md) | during and after the work |
| Asset list | the dev log's "Assets" section + `CREDITS.md` + ASSETS.md if budgets change | when assets change |
| Code structure update | `docs/handoff/CODE-MAP.md` | when files/functions/systems are added, moved or renamed |
| Testing notes | the dev log's "Tests" section (template in TESTING.md §7) | every milestone |
| CHANGELOG | `docs/CHANGELOG.md` (newest first, dated ET) | every PR |
| README | `README.md` progress/status table and the act section | every PR |
| Story archive | `docs/story/` (the act file, CHARACTERS, CREATURES, LOCATIONS, ITEMS-AND-RULES, TIMELINE, MYSTERIES, DECISIONS, HISTORY as relevant) | any change to story text, characters, creatures, rules or decisions — including as-built wording |

Rules:
- As-built text is copied verbatim from the data files into docs/story/ (not paraphrased).
- New lore is marked **"proposed canon, pending Bobby's approval"** until he approves; then move it to approved and log the decision (date, time ET) in docs/story/DECISIONS.md.
- Conflicts between sources are listed in docs/story/README.md "Known conflicts", never silently fixed.
- Times in docs are America/New_York with "ET".

## 2. Templates

### 2.1 Design doc
```markdown
# <Feature> — design
Status: draft | approved (<date ET>, by Bobby) | built
Owner: <agent>   Estimate: <low–high % of weekly usage>
## Goal (one paragraph)
## Player experience (what the player sees/does, step by step)
## Rules and numbers (timings, costs, thresholds)
## Data (JSON shape, files touched)
## Code (modules, functions, integration points)
## Assets (list with budgets and licenses)
## Performance impact (draw calls, tris, Δprog, memory)
## Risks and mitigations
## Acceptance criteria (checklist)
## Test plan (suites, viewports, manual checks)
## Open questions for Bobby (if any; nothing ships until answered)
```

### 2.2 Dev log (implementation notes)
```markdown
# <MILESTONE> progress
Branch: <name> · Base: <commit> · Started: <date time ET>
## Done
- <what, files, functions>
## Decisions made while building (and why)
## Assets added (file, size, source, license)
## Tests (TESTING.md §7 template)
## Perf (before → after per scene)
## Deploy (rollback id, new deploy id, sha1 verify, live suite)
## Usage spent (% before → after)
## Left / known issues
```

### 2.3 CHANGELOG entry
```markdown
## <Title> — <Mon DD, YYYY>
- **Built:** ...
- **Fixes:** ...
- **Docs:** ...
- Hidden from players: yes/no · Deploy: <id> · PR: #<n>
```

### 2.4 README progress row
`| <Milestone> | <status: planned / built (hidden) / live> | <date> | <PR> |`

### 2.5 docs/story entry
```markdown
## <Scene/creature/item> (<as built | design | proposed canon, pending Bobby's approval>)
Source: <file path + key>   Added: <date ET>
<verbatim text / full description>
Links: <related characters, locations, notes>
```

## 3. PR checklist (paste into every PR body)
- [ ] Code + data
- [ ] Dev log with tests (0 errors, 0 missing, 3 viewports)
- [ ] CHANGELOG, README row
- [ ] docs/story/ updated (verbatim as-built text)
- [ ] CODE-MAP / ASSETS / CREDITS updated if affected
- [ ] Rollback deploy recorded; live sha1 verified (if deployed)
- [ ] Not merged without Bobby's approval
