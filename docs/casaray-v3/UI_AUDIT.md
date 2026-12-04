# CasaRay V3 — UI/UX audit and polish pass

Started 04/12/26 by Claude (lead, UI/UX and implementation), under the owner's brief
"Live Dashboard UI/UX Polish and Functional Integration". This file is the pass's one working
record: the Phase 0 findings, the issue list, what each batch changed, and the work that needs
Codex or the owner. Decisions go in `design/casaray-v3/DECISIONS.md` (V3-035 onward); the state of
each owner decision goes in `docs/project-tasks/TASK_REGISTER.md`. This pass's tasks are TASK-042 to
TASK-046, added on PR #47's branch so their IDs do not collide with it.

**Everything measured here is SIMULATED.** It comes from the offline renderer
(`scripts/v3/preview_view.py`), which uses fixture data and the frontend's layout arithmetic
(`scripts/v3/ha_layout.py`, frontend 20260826.7). It is not a screenshot of Home Assistant. Per the
brief, screenshot-based validation is **not complete**: this session has no browser route to the
instance (Phase 0, item 3).

## Phase 0 — what this session can and cannot reach (04/12/26)

1. **Repository.** `deezr168-blip/Deez-Smart-Home`, build line `feature/casaray-v3-build` at
   `62d366b`. This pass works on `casaray-v3/agent-ui-audit-20261204`, which is stacked on PR #39
   (TASK-037, head `01d6c8e`). PR #39 rewrites the same Security and Rooms lines (stale-ID renames,
   the fridge contact), and stale IDs come before layout.
2. **Open PRs that bear on this pass.**
   - #39: TASK-037 stale IDs. Gated green; the owner merges it (Tier 3).
   - #48: visual-polish wording, generated files only.
   - #47: the register entries for D-1 to D-3.
   - #35: release gate docs.
3. **Home Assistant access from this session.** The Assist connector only: entity names, states and
   areas of exposed entities (no entity IDs), the date, the shopping list and media search. It has
   **no** dashboard read or write, no registry and no browser route. So this session cannot:
   - read the live `casaray-v3` configuration;
   - take or verify a rollback copy;
   - screenshot any live view.

   Codex holds the dashboard MCP (`AGENTS.md` section 1), so that work is listed under *Work for
   Codex* below.
4. **The live dashboard is not the repository.** Live `casaray-v3` is a storage-mode dashboard with
   49 views; this build has 48. Codex's House Map, Network Health and Solar boards, the bilingual
   headers, the icon states and the display-only Home repair (PR #44) exist only in Home Assistant.
   A hand paste of this build would erase them. **No batch here is promoted to live** until the
   owner settles how the two come back together (see *Owner decisions*).
5. **Rollback.** No verified rollback copy of the live dashboard exists in this session's reach. One
   is a precondition for any promotion. It is Codex's to take, and it stays out of Git, per
   `WORKFLOW.md`.
6. **Live observations through the connector (04/12, names only, REPORTED).**
   - The Front Door, East Wall, South Wall, Stockroom and Smart Pet Feeder cameras answer `idle`.
     The East and South walls were `unavailable` in the 05/09 export.
   - The Living room and Dining light groups answer; Dining is on at 10 %.
   - These individual lights are `unavailable`:
     - Hue ambiance spots 1 to 4;
     - Living Room Inner and Outer, left and right;
     - Dining 1 and 2, and Dining Light Left and Right;
     - the Kogan TV light.

   Mapping these names to IDs and classifying them is Codex's entity audit. Nothing here changes a
   card on the strength of a name.

### Where the brief's `.casaray/` files already live

The brief asks to reuse existing files rather than duplicate them. Each one it names already has a
home:

| Brief's file | Kept in |
|---|---|
| `CURRENT_STATE` | `docs/casaray-v3/BUILD_STATUS.md` and `docs/project-tasks/TASK_REGISTER.md` |
| `AGENT_HANDOFF` | the PR description's handoff block (`docs/casaray-v3/WORKFLOW.md`) |
| `TASK_QUEUE` | `docs/project-tasks/TASK_REGISTER.md`, plus *Queue* below for this pass's batches |
| `DESIGN_SYSTEM` | `docs/casaray-v3/DESIGN_SYSTEM.md` |
| `ENTITY_AUDIT` | `docs/live/ENTITY_DIFF_2026-11-29.md` and `docs/casaray-v3/ENTITY_MATRIX.md` |
| `UI_AUDIT` | this file |
| `CHANGELOG` | `design/casaray-v3/DECISIONS.md` and the Git history |
| `VALIDATION` | `docs/casaray-v3/VALIDATION.md` |
| rollback copies | outside Git, per `WORKFLOW.md`; never committed |

## Phase 1 — the offline audit (04/12/26)

**Scope.** The 21 native and new views, at the build line's `62d366b`. The 10 carried and 18
classic V2 views are V2 copies, out of scope for a layout pass.

**Method.** `preview_view.py --shots` measured each view 20 ways, 426 measurements in all:

- three locales: en, zh-Hans and yue;
- two fixture scenarios: normal and dark, where every device is unavailable;
- four viewports:
  - the wall iPad, 1180 × 820;
  - an iPad with Home Assistant's header and sidebar, 924 × 764;
  - a desktop browser, 1184 × 844 content area;
  - a phone, 390 × 844.

Each measurement records:

- holes between paired sections;
- clipped and wrapped labels;
- fixed-height cards that overflow;
- tap targets under 44 px;
- whether the footer covers content.

**Results, wall iPad, en, normal** (the shape holds across locales and scenarios unless noted):

| View | Page px | Holes ≥ 24 px between paired sections | Labels |
|---|---|---|---|
| Home | 3124 | 43, 32 | — |
| Rooms | 1041 | — | "Classic V2 view" wraps on the phone |
| Living room | 2541 | 163, 328 | same |
| Kitchen | 1995 | 124 | same |
| Dining | 1788 | 96 | same |
| Parents' room | 2455 | 227, 32, 204 | same |
| Ray's room | 1889 | 132, 200 | same |
| Garage | 1371 | 111 | same |
| Guest room | 1057 | 132 | same |
| Lighting | 2098 | 35 | "Concentrate" clipped; "All lights off", "Amber bloom", "Baby's breath" wrap; plus the phone wrap |
| Climate | 1254 | 110 | "Classic V2 view" wraps on the phone |
| Energy | 2023 | 50, 131 | same |
| Security | 2094 | 50 | same |
| Cameras | 2325 | — | — |
| People | 1351 | 43, 103 | same |
| House health | 2401 | 205 | same |
| Network | 1552 | — | same |
| Alerts | 935 | — (36 px in the dark scenario) | same |
| Weather | 888 | — | — |
| Rubbish collection | 820 | — | — |

No view had a tap target under 44 px, and no footer covered content at rest.

## Issues

Severity follows the brief: P0 broken, P1 high, P2 medium, P3 low, P4 cosmetic. "Responsible" is
who does the work; the owner decides anything Tier 3.

| ID | View | Sev | Finding (evidence) | Proposed fix | Responsible | Status |
|---|---|---|---|---|---|---|
| UIA-001 | 18 native and new views | P1 | Not on `band_grid: 24`. A two-column band has 24 units on the iPad (V3-023), so headings sit beside their cards, `columns: 12` draws half the band, and tiles asked for 4 are clamped to 6. The validator counts these per view; it found 0 to 29 clamped cards a view, with Lighting 29, Security 21 and Living room 20 the worst. | Opt each view in with its own review, as V3-013 did for Home and V3-014 for Cameras. | Claude | Rooms and Security done (V3-035); 16 to go |
| UIA-002 | see the table | P2 | Holes of 24 to 328 px beside a shorter paired section. | Pair sections of comparable height; give an under-filled card a fixed `rows`. | Claude | Security 50 → 8 and 7 px (V3-035) |
| UIA-003 | 16 views | P3 | "Classic V2 view" wraps on the phone. More boards is three across at 12 units. | `more_boards` `band24`, two across on a phone, as part of each opt-in. | Claude | Rooms, Security done |
| UIA-004 | Lighting | P2 | "Concentrate" clipped; three scene names wrap. | Wider scene buttons in Lighting's opt-in. | Claude | queued |
| UIA-005 | Home | P2 | The Weather band always shows an install note ("This band uses the HACS card Clock Weather Card…"): developer text on the household's page. | Drop the note once Codex confirms the card's resource is loaded live; until then it is the only explanation of an error card. | Codex check, then Claude | blocked on the resource check |
| UIA-006 | Security | P3 | Three detection names are cut off at a quarter band ("Front door motion detecti…"). This is not new: they drew at this width before V3-035. | A shorter English `det.*` wording: "{name} motion" and "{name} person". The heading already says Detection settings. zh-Hans falls back to it; yue and km were already short. | Claude | done (V3-035, PR #49) |
| UIA-007 | Home | P2 | Needs attention and the camera list are plain bullets: no red, amber or grey, against the design system's semantic colour. | Alert tiles carrying the meaning colour, as the 14/09 mockups do. | Claude | queued; needs a design review |
| UIA-008 | every native view, phone | P3 | The top rail takes about 248 px, half the first screen, and repeats the navbar. | Owner's call (see *Owner decisions*); the rail is gated on every native view. | Owner | open |
| UIA-009 | zh-Hans dashboard | P3 | Partial by design: 164 of 529 keys, so most of the page reads English. yue is complete. | Owner's call: complete zh-Hans, or point Chinese readers to yue. | Owner | open |
| UIA-010 | all | P1 | Live and repo differ (49 views and 48; live-only MCP edits). | Owner's reconciliation decision, then Codex ports the live-only views into `src/`. | Owner, then Codex | open |
| UIA-011 | Living room | P3 | Sensors repeats three tiles: the Hue motion, temperature and light level appear twice, under two names (`src/casaray_v3/views/living-room.yaml`). | Keep the first set and drop the Other motion copies; every entity stays on the page. Do it in Living room's band_grid batch. | Claude | queued |

## Batches

Tracked as TASK-044.

| Batch | Decision | What | Status |
|---|---|---|---|
| 1 | V3-035 | Rooms and Security on the 24-unit band; Security's pairs levelled; the detection names (UIA-006) | PR #49, gates pass; stacked on PR #39; not deployed |

### Queue, in the brief's order

1. Remaining room boards, one review each: Living room, Kitchen, Dining, Parents' room, Ray's
   room, Garage and Guest room (UIA-001 to UIA-003).

   **Living room, as the gate found it with `band_grid: 24` set (trial, 04/12, reverted).**
   - **Headings not full width:** sections 2, 7 and 9. These are the Scenes and Settings
     subtitles and More boards.
   - **Rows not whole:** the chip strip (12 empty cells) and the power board.
   - **Clamped cards:** the four spots (3 draws 6) and the scene buttons (rows 1 draws 2).
   - **Two findings beyond sizing:**
     - **Duplicate tiles.** Sensors shows the Hue motion, temperature and light-level sensors
       twice, once at the top and again under Other motion (same entity IDs, different names).
       That is UIA-011, a clutter decision. Removing the second set keeps every entity on the page.
     - **Pairing.** Entertainment (one media card) beside Front door (camera plus four tiles) is
       the 328 px hole, so the pairs need redesigning, not just resizing.
2. Climate, then Energy, then Weather, then People, House health, Network and Alerts.
3. Lighting (UIA-004) with its scene buttons.
4. Home's alert colour (UIA-007), after a design review against the 14/09 renders.

## Work for Codex

Tracked as TASK-043. Codex has the dashboard MCP; this session does not. Each item ends in a PR or a handoff note, never
a live write outside the preview dashboard.

1. **Live entity audit.** For every entity the V3 sources name, record the brief's class: VALID,
   UNAVAILABLE, UNKNOWN, MISSING, DISABLED, RENAMED, INCORRECT_DOMAIN, INCORRECT_ATTRIBUTE,
   DUPLICATE or INTEGRATION_FAILURE. Rules:
   - A sleeping or offline device is UNAVAILABLE, not MISSING.
   - Start from `docs/live/ENTITY_DIFF_2026-11-29.md`, which is #39's input.
   - Map the 04/12 connector names in Phase 0 item 6 to their IDs.
2. **Rollback copy.** Read the live `casaray-v3` configuration and record its view count and a
   hash. Keep the copy out of Git; record only the hash and date in the handoff.
3. **Lovelace resources.** Confirm which of these are loaded live:
   - navbar-card, clock-weather-card, webrtc-camera;
   - apexcharts-card, power-flow-card-plus, auto-entities;
   - WallPanel.

   UIA-005 waits on clock-weather-card.
4. **Port the live-only views.** Bring House Map, Network Health, the Solar boards, the bilingual
   headers and the icon states into `src/`, if the owner chooses that route (UIA-010).
5. **Review and preview.** Review each batch's PR, and apply the build to
   `casaray-v3-mockup-preview` so the owner can see it on the iPad. That is a reversible write,
   Tier 1.

## Owner decisions

1. **How live and the repository come back together (UIA-010, TASK-042).**
   - **Port the live-only work into `src/` (recommended).** It keeps one source of truth and
     makes every later batch deployable.
   - **Apply repo changes to live through MCP, view by view.** It keeps live edits but leaves the
     repo behind.
   - **Replace live with the build.** It is simplest, but it loses Codex's live-only boards.
2. **zh-Hans (UIA-009, TASK-045):** complete it, or point Chinese readers to yue.
3. **The phone rail (UIA-008, TASK-046):** keep it, shrink it on phones, or rely on the navbar there.
4. **PR #39** first, since this pass is stacked on it.
