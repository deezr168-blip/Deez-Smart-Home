# Deez Smart Home — project rules

Permanent rules and architecture for this repository.

**Read `AGENTS.md` first.** It is the single rule set for every agent, GPT and
Claude: the authority tiers, when to stop and ask, the standing approval for
live promotions, and the rules worth keeping. **Where this file disagrees with
`AGENTS.md`, `AGENTS.md` wins.** This file keeps the two standing rules below
(*Context First*, *Owner Decisions*) and the V2 design conventions, which apply
when the owner names V2 work. Resume from the recorded state; do not re-audit
from scratch.

## Dashboard governance — mandatory (owner rule, 17/12/2026)

**"One shared framework, three unique visual identities, one dedicated live-testing
environment."**

**Before modifying a dashboard, determine whether the requested change concerns shared
framework functionality or an individual dashboard's visual identity.**

1. **Atlas (PC) is the master production structural reference**: structure, functionality,
   navigation and card hierarchy. It governs structure, not looks.
2. **Halo (iPad) must remain structurally aligned with Atlas.**
3. **Casa (iPhone) must remain structurally aligned with Atlas.**
4. **Home Command is the dedicated live-testing environment**, isolated from production. New
   experimental features are developed and reviewed there first.
5. **Structural changes must consider all three production dashboards.** Record the impact on each,
   even when it is "not affected".
6. **Visual changes stay on the dashboard they were asked for**, unless the owner explicitly asks
   otherwise.
7. **Production deployment requires the owner's approval**, for the named change on the named
   dashboard.
8. **Structural synchronisation is never permission to overwrite another dashboard's visual
   identity.**

Full rules: `AGENTS.md` section 11. Before any dashboard work, read
[the registry](docs/DASHBOARD_REGISTRY.md), because the Home Assistant paths do not match
the names. Then use [the architecture](docs/DASHBOARD_ARCHITECTURE.md),
[design standards](docs/DESIGN_STANDARDS.md) and
[development workflow](docs/DEVELOPMENT_WORKFLOW.md) as the task needs.

The V2 design conventions further down (iPad first, surface treatment in the theme) apply to
the frozen V2 file. They do not set the structure or the look of Atlas, Halo or Casa.

## What this repository is

**CasaRay V3 is the build target** (owner decision 01/11/2026,
`design/casaray-v3/DECISIONS.md` V3-009; `AGENTS.md` section 1). `ha-deploy` is
the V2 deployment branch and is **frozen**: it changes only for recovery work
the owner names. The V2 line carries **two** dashboards, both now reference and
rollback material, and they have different jobs.

### `dashboards/casaray_v2.yaml` — V2, frozen: reference, rollback and recovery

**Superseded 01/11/2026.** The 2026-09-05 decision that this file is where
CasaRay is built no longer applies: CasaRay is built on the V3 line (V3-009), and
V2's dashboard registration was lost with `configuration.yaml` in September.
Change this file only for recovery work the owner names. The description and
conventions below still apply to it and to the legacy dashboard.

Identity: url_path **`casaray-v2`** — Home Assistant requires the hyphen in a
YAML dashboard key (all 124 internal links are `/casaray-v2/<view>`; mounted
anywhere else, navigation breaks), 28 views (7 subviews), native-first —
one custom card type (`custom:webrtc-camera`), no Mushroom, surface treatment from the
theme, and `card_mod` only where a native card provably cannot reach the
mockup: the tinted surface on alert cards (since `color:` paints a tile's icon
and the renders tint the whole card), the state-driven dashed treatment on
offline tiles, the pill radius on every view's chip strip, and right-aligning
the clock. Bilingual on `input_boolean.chinese_dashboard`; see *Bilingual
conventions* below.

**Home carries the design system.** It was rebuilt against the 14/09 wall
render on 2026-09-15, corrected twice against the live iPad, and reordered on
2026-09-20 against the approved MOBILE render, and is the reference every
other view follows as it is rebuilt in turn. Nine bands, top to bottom:
**top bar** (wordmark and clock over a row of six nav icons) ·
**chip strip** (one full-width card) · **Needs attention** ·
**One tap** (full width) · **Rooms | Shopping list** ·
**Right now | Who's home** · **Security** (full width) ·
**Energy now | Recent activity** · **More boards** (full width).

**One tap and Rooms sit directly under Needs attention, and that is
deliberate** — `docs/mockups/2026-09-14_mobile_home.png` puts the controls
you actually touch there, and before the reorder One tap was about two and a
half screens down on a phone. `CVA-004`. Moving Rooms without Shopping list
would strand both as lone `column_span: 1` sections, so the three move
together; the YAML's `BAND n` comments are numbered in this order.
Two columns, horizontal bands, not vertical stacks — see the geometry rules
below for why, and do not raise `max_columns` without a live screenshot.
Navigation lives **in the page**, not in Home Assistant's
chrome — `kiosk_mode` hides the sidebar and header, so Home's icon rail and
its named More boards index are the only way around the dashboard. Do not
remove either.

### `dashboards/deez_smart_home.yaml` — legacy, and the reference baseline

The older production dashboard. It is **not** the target for new CasaRay work.
It remains valuable and stays exactly where it is, as:

- a reference for **confirmed working entity IDs**,
- a source of **proven templates and logic** worth reusing,
- the **rollback / reference baseline**,
- formerly the running system. What is live now is the V3 preview, and which
  version of it is unconfirmed (TASK-027).

**Do not delete, overwrite, merge into, or materially restructure it.** Do not
rebuild v2 features in it. Touch it only for a genuine regression in it, or on
an explicit owner instruction.

Identity: url_path `deez-smart-home`, title **Deez Smart Home**, 36 views
(16 subviews), Mushroom + card_mod + kiosk_mode, five per-view themes, the same
language toggle.

### Deployment

**This section describes the V2 line only.** For V3, follow `AGENTS.md`
section 6 and [the shared workflow](docs/casaray-v3/WORKFLOW.md).

`CFG-003` is **RESOLVED**: pushes reach the host clone at `/config/deez_repo`,
and CasaRay has been deployed and seen rendering.

Delivery is still **not automatic for CasaRay**.
`/config/deploy_deez_dashboard.sh` syncs the legacy dashboard only; CasaRay
reaches `/config/dashboards/` when the owner runs
`scripts/sync_casaray_to_config.sh`. So "committed in Git" and "live in Home
Assistant" remain different things and must never be reported as the same one
— the reason is now a manual step, not a broken bridge.

## The chip strip — every view has one, and no view has badges

As of 2026-09-18 all 28 CasaRay views carry the mockups' pill row: **one
full-width `markdown` card**, section 2, directly under the top bar, with the
pill radius from `card_mod`. Three to five readings, ` · ` between them, the
label dim and the value bold.

**Never add a `badges:` block to `casaray_v2.yaml`.** Home Assistant renders
badges above the sections and CasaRay's first section IS the top bar, so a
badge row lands on top of the wordmark (`DR-011`). `dashboard_check.py`
check 15b fails the build on one. The legacy dashboard is out of scope — its
views have no top bar, so badges sit correctly there.

The strip is a card rather than badges for a second reason worth keeping in
mind when writing one: **most of what the mockups put in a pill is not any
entity's state.** `Movement Quiet, 22 min` is elapsed time from
`last_changed`; `Unpaid 3 of 6` is a count across six helper pairs;
`Warnings 3 (+2 unknown)` re-evaluates the conditions the alert cards fire
on. A badge can show a state. It cannot show a computation, and it has
nowhere to put the third branch every one of those computations needs.

Three rules for a new chip, all of them learned by getting one wrong:

1. **A denominator is what ANSWERED, not the length of the list.** Five of
   the fourteen cloud sensors are unavailable on this instance; `9/14` would
   read as five dead devices rather than five that are not reporting.
2. **A count of zero is only claimed when something was measured.** `Overdue
   0` across six unpaid bills that all lack a due date is a reassurance built
   on nothing — it says `No data`. So does `Lights on` when no light is in a
   known state, and `Offline` when the gate sensor that would say so is
   itself dark.
3. **Render it before committing it**, across a live-shaped state set and a
   fully dark one, in both languages. That is what caught all three of the
   above. A passing validation run proves the Jinja compiles and the entities
   exist; it cannot read what the card says.

## Bilingual conventions — mandatory

These apply to `casaray_v2.yaml` and to any new bilingual work. They are
requirements, not preferences.

1. **Clock date format is `DD/MM/YY`**, produced by
   `now().strftime('%d/%m/%y')`. Never `%Y`. The time sits above the date.
2. **Chinese is Simplified**, matching the legacy dashboard's established
   vocabulary. Grep it for an existing term before inventing one.
3. **Proper nouns and device names may stay Latin** — CasaRay, Hue, Fronius
   Primo, eero, Lovelace, WAN, Ray, Pogo.
4. **Chinese enumerations use `、`**, not `,`.
5. **Bilingual:** page titles, section headings, room summaries, interpreted
   status text, alerts, warnings, explanatory text, and any other user-facing
   dynamic summary.
6. **Never translated:** entity IDs, internal identifiers, YAML keys,
   navigation paths, implementation metadata.

Headings use two `heading` cards with `visibility` conditions rather than a
templated string — the native `heading` card does not render templates. The
English card uses `state_not: 'on'`, so it also shows if the toggle helper ever
goes unavailable and a section never loses its label.

## Session start

1. Read `AGENTS.md`, then this file. Load `PROJECT_STATE.md` **selectively**:
   it is V2 history (about 45k tokens) and carries the V2 routine startup
   profiles, so take only the sections your task needs, per its Context Loading
   Strategy. Do not read it end to end.
2. On the V3 line: `git fetch origin feature/casaray-v3-build`,
   `git log --oneline -15 origin/feature/casaray-v3-build`, confirm the tree is
   clean. For V2 recovery work, `ha-deploy` instead.
3. Load everything else **selectively**, per the Context Loading Strategy and
   Routine Startup Profiles in `PROJECT_STATE.md`. Do not read
   `DASHBOARD_PROGRESS.md` or `archive/` end to end as a matter of course.
4. Check open issues and the active backlog **before** planning new work.
   High-severity regressions come before cosmetic improvement.

## Standing Rule — Context First, Questions Last

Before asking the user:

1. Identify the active project and objective.
2. Search trusted existing project records.
3. Check prior decisions and task history.
4. Verify repository, branch and file paths.
5. Reuse confirmed information.
6. Resolve safe ambiguities independently.
7. Ask only for genuinely missing information or required authorisation.
8. Batch remaining questions into one message.
9. Record verified facts with source and date.
10. Never assume missing information is consent.
11. Distinguish confirmed, estimated, outdated and unknown information.
12. Preserve existing working configurations.

If no clarification is needed, execute the safe task without additional
questions.

This adds to the rules around it and relaxes none of them:

- **Required authorisation (item 7) is every approval gate already in this
  repository** — the *Do not touch* list below, the protected and HIGH-risk
  classes in `MAINTENANCE.md`, and the owner approvals named in
  `design/casaray-v3/CLAUDE.md`. "Safe" in the closing line excludes anything
  those gates cover.
- **A conflict between two governing instructions is not a "safe ambiguity"
  (item 6).** `design/casaray-v3/CLAUDE.md` already says to stop and ask the
  owner when it does not settle one, and that still applies.
- **Records (item 9) go where this repository already keeps them:**
  `PROJECT_STATE.md` for V2 work, `design/casaray-v3/DECISIONS.md` for V3 work
  (V3 does not edit the V2 tracking documents). Item 3 reads the same places.
  Records never hold credentials — the no-secrets rule below applies.

## Standing Rule — Owner Decisions and Task Tracking

Outstanding tasks and the owner's decisions live in one place, so a session resumes
from them instead of asking again. The `owner-decisions` skill
(`.claude/skills/owner-decisions/`) runs it; this rule binds whether or not the
skill is loaded. Full rules: its `references/lifecycle.md`.

1. **Where.** `docs/project-tasks/TASK_REGISTER.md` holds the current state of each
   task (ID, project, priority, status, gate, evidence, decision, next action);
   `docs/project-tasks/DECISION_HISTORY.md` is the append-only log of every change.
   It is an **index**: a task that already has a home record (a backlog item,
   `DECISIONS.md`, an audit, a PR) keeps its detail there and the register points at
   it. Do not copy detail across and do not start another registry. Facts still go
   where *Context First* item 9 says; the register tracks the state of the decision.
2. **"Update me"** means: `python3 .claude/skills/owner-decisions/scripts/tasks.py update`.
   It names the project the branch identifies, lists what is outstanding ranked by
   priority, shows blockers and paused context, and offers the next actions as a
   selection. If the branch identifies no project, ask which; do not guess.
3. **Asking.** When owner input is genuinely required, make it a task and put it as
   **Approve / Deny / Pause** (`AskUserQuestion`, from `tasks.py ask`), batched with
   the rest. Look first (`tasks.py lookup`): a recorded decision is reused, and a
   denied task is not raised again without new evidence (`reopen`).
4. **Recording.** Record only what the owner actually answered. No answer is not a
   decision (*Context First* item 10). The tool refuses an owner decision written by
   anyone else.
5. **General approval never bypasses safety.** A `safety`, `external` or `protected`
   task needs a specific, single-use approval naming the exact action; "approve all"
   skips it. A **standing approval** (`AGENTS.md` section 6) is the one exception to
   single-use: a specific approval for a named class of repeated action, with its
   conditions and its stop-and-ask triggers written into its scope. It never covers a
   Tier 3 item and ends when the owner pauses, denies or reopens it. The register
   records consent; it grants no authority. The *Do not touch*
   list, the V3 hard boundaries and `MAINTENANCE.md` still bind whoever carries the
   action out, and no deploy, restart, device action, purchase, payment, message,
   upload or share happens on the strength of a register entry.
6. **Never fabricate completion.** A task is `DONE` only on `VERIFIED` evidence the
   tool can check, or the owner's word. Work that is deployed but not yet seen on the
   wall iPad stays `IN_PROGRESS`.
7. **Keep what was said.** Denied tasks and paused context are never deleted or
   rewritten; correct a mistake with a later `NOTE` row.
8. **End of a session.** Follow [the shared workflow](docs/casaray-v3/WORKFLOW.md)
   for the PR handoff. When a register decision changes, run `tasks.py handover`
   and commit the register and history with the work.
9. **Weekly audit.** The Routine's *Items requiring approval* comes from
   `tasks.py digest`. It reports and records new needs; it never decides.
10. **Writing the register.** Writing `docs/project-tasks/` and the Control Center
    snapshot is allowed on V3 and build-line branches without a fresh approval each
    time (`AGENTS.md` section 9; TASK-016, DEC-132). V3 design decisions themselves are
    recorded in `design/casaray-v3/DECISIONS.md`; the register tracks their state.

## Working rules

- Small, controlled batches. One meaningful improvement per batch.
- Inspect the current YAML before changing it. Never edit blind.
- **Never invent entity IDs.** The authority is
  `docs/live/states_export_2026-09-05.txt` — 970 entities with exact IDs,
  friendly names, areas and availability. Grep it before writing any ID;
  `ha_validate.sh` section 3 fails the build on one that is not there.
  Name similarity is not proof: this instance has stale duplicates that
  look right and are dead (see `CR-190`). If no entity exists, say so on the
  card rather than faking status — the established convention is a grey icon
  and an honest secondary ("no status entity", "Wi-Fi module not integrated
  yet"). **The export is stale:** six IDs the working V3 dashboard uses were
  reported missing from the instance on 20/11 (listed in the deploy pack). A
  fresh export is an open task; until then verify new IDs against this file and
  say on the card or in the PR that the export is the old one.
- Preserve: entity IDs, navigation paths, `/deez-smart-home/` links, the
  language toggle, kiosk mode, subviews, camera functionality, energy
  calculations, room controls, themes, popups.
- Never `| float(0)`, `| float(100)` or `| float(9999)` as a fallback for a
  missing reading. A sentinel renders as a real measurement. Guard with an
  explicit `unavailable / unknown / none` branch, or test `is number`.
- Never let a card assert a reassuring state it cannot see. "Closed",
  "Clear", "Normal", "Up to date" all need a third branch. This also rules
  out a *summary sensor* whose inputs are down: `sensor.open_doors_count`
  reads `0` when the contact sensors are `unavailable`, so it is a sentinel
  wearing a number's clothes and is deliberately on no board. (The three
  contact sensors were all dark when the 05/09 export was taken and were
  reporting again on 19/09 — the sensor is no less dangerous for that. It
  still cannot tell you the difference between "no doors open" and "no doors
  answering", which is the whole objection.)
- **The export's availability column is a snapshot, and it goes stale.**
  `docs/live/states_export_2026-09-05.txt` is authoritative for which entity
  IDs *exist* and what they are called. It is NOT authoritative for what is
  answering today: by 19/09 the three contact sensors, both Tapo C420 camera
  streams and the South Wall privacy switch had all come back while the
  export still called them `unavailable`. Check the live instance before
  writing a card around a device being dead — and before concluding from
  `unavailable` that an ID is the wrong one of a pair.
- A `markdown` card must not start with four or more spaces of output. A
  `{% set %}` preamble emits the spaces between its tags, and four of them
  make CommonMark render the whole card as a grey code block. End preamble
  tags with `-%}`. Gated by `dashboard_check.py`.
- Run `bash scripts/ha_validate.sh` after every batch. Exit 0 or do not push.
  On the V3 line the four gates in `AGENTS.md` section 8 apply.
- If validation fails, fix or revert before pushing. Never force-push, never
  rewrite published history.
- **V2 recovery work only:** push to `ha-deploy` **and**
  `claude/ha-dashboard-upgrades-wui7ig`. Local `ha-deploy` must be
  fast-forwarded before pushing it, or the push reports "Everything
  up-to-date" and the commit silently never deploys. **On the V3 line never push
  to either:** open a pull request into `feature/casaray-v3-build`
  (`AGENTS.md` section 2).
- Commit tracking-document updates together with the dashboard change they
  describe.
- **V2 batches only.** A commit cannot contain its own hash. Write the batch's dashboard change
  and its tracking entries in one commit with the SHA left as a placeholder,
  then stamp the real SHA in a one-line `docs: stamp` commit immediately
  after. Do not amend to insert it — amending changes the hash again.

## Do not touch without an explicit instruction

The deployment bridge and its authentication: `/config/deploy_deez_dashboard.sh`,
`scripts/deploy_env.sh`, `scripts/deploy_askpass.sh`, `scripts/deploy_diagnose.sh`,
`DEPLOY_AUTH.md`, the deployment automation, Git remote configuration and
onboarding infrastructure. See `MAINTENANCE.md` for the wider protected list
(secrets, auth, users, tokens, network gear, supervisor operations) and for
the prohibition on device control.

The rule files (`AGENTS.md`, this file, `design/casaray-v3/CLAUDE.md`,
`MAINTENANCE.md`), the device-control guard (`.claude/settings.json`,
`scripts/deny_device_control.py`), workflows and any deploy script are Tier 3
(`AGENTS.md` section 3): change them only on the owner's say.

No passwords, tokens, credentials or private Home Assistant URLs in any
tracked file, tracking documents included. The validation gate fails the
build if one appears.

## Design direction

**The 14/09 mockups are the current visual target.** Seven owner-supplied
renders live in `docs/mockups/`, transcribed in
`docs/CASARAY_MOCKUPS_2026-09-14.md`. Where they disagree with anything below
or with `DESIGN_REFERENCE.md`, they win. What they settle so far:

- **Sentence case everywhere** — page titles, section headings, KPI labels.
  No uppercase transform; the theme no longer applies one.
- **The semantic colour system, owner-approved 14/09 (CR-232 closed, amber
  wins; blue does not appear in the mockups at all):**
  **green** healthy, secure, connected, closed, normal ·
  **amber** active, running, currently on, selected ·
  **red** fault, urgent issue, needs attention ·
  **grey** unavailable, offline, unknown, no data.
  An alert card's colour follows what its condition *means*: a flat battery
  or a dead link is red; a door that is simply open is amber; an inverter
  that is not answering is grey.
- **Unavailable is drawn, never hidden**: muted card, a "no data" or "offline"
  note, and it keeps its place in the layout.
- **Controls are tile features** — a light's brightness bar, a fan's speed —
  not custom cards.

**Cinematic, calm, premium, and still native to Home Assistant.** Cards are
frosted glass — translucent, light-bordered, no heavy shadows.

**The background is CSS, not the photograph, as of 2026-09-15.** The Your Name
night-sky frame is still what the LEGACY dashboard uses and its five themes are
untouched. CasaRay's is four stacked gradients — vignette, one soft blue bloom
centred above the viewport, a vertical lift, a base colour. The reason is
measurement, not taste: a canvas readback of all three approved wall renders
returns a flat `#0d1114` body and `#0f1418` top edge at every background probe,
with no image detail anywhere, and the mockups win where they disagree with
this section. `DR-014`. Restoring the photograph is one commented line in the
`CasaRay` theme's `lovelace-background`.

**Every CasaRay surface colour is sampled, and lives in a token.** The renders
give `#0d1114` page, `#161b1f` card, `#1a1f25` elevated, `#201615` alert red.
One glass tint at three alphas reproduces all of them, so cards *lighten what
is behind them* rather than being painted a fixed colour. The tokens are
`--casaray-*` in `themes/deez_your_name.yaml`; the dashboard carries **no
hardcoded colour at all** — 138 rgba literals were replaced by `var()` on
2026-09-15. Retune from the theme; never reintroduce a literal into a card_mod
block.

Global first: put surface treatment in the theme so future cards inherit it,
rather than adding a `card_mod` block per card. Reach for a native Tile or
Section treatment before custom CSS.

**Every card declares its own geometry.** A card with no `grid_options`
takes whatever width the renderer gives it, which goes ragged beside sized
siblings — and only on the device you were not looking at. `dashboard_check.py`
check 13 fails the build on an unsized card in `casaray_v2.yaml`.

The width follows the section, and that is the page's visual hierarchy:

- **A body column** (`column_span: 1`) is a detail list. Tiles, buttons and
  conditionals take `columns: 6` (two across); prose, graphs, media, rooms and
  thermostats take `columns: 12`.
- **A page-level band** (`column_span` equal to the view's `max_columns`) is
  the top bar, the chip strip, Needs attention, Quick actions, media blocks,
  the footer. Tiles take `columns: 2`, `3` or `4`, chosen so the card count
  divides evenly and no row is left with an orphan.

Two deliberate exceptions, both full-width-of-a-half-section: the Security
sirens and the Ray Bedroom overload alarm. Long names, and controls that must
not be mis-tapped. If you normalise them to 6 columns you have made the page
worse, not more consistent.

**The wall iPad resolves TWO columns. This is measured, not chosen.** Home
was set to `max_columns: 3` on 2026-09-15 to match the 14/09 render's three
equal body columns. Live — with `kiosk_mode` hiding both the sidebar and the
header, so nothing was stealing width — the wall iPad still resolved the
sections view as **two** columns. `column_span: 3` clamped to 2, and every
group meant for a third column dropped onto a row of its own with a hole
beside it. Home is now `max_columns: 2` and every view on this dashboard is
two. See `DR-013`.

Do not raise `max_columns` above 2 on any view without a live screenshot
proving the extra column resolves. A passing validation run cannot see it, the
geometry arithmetic here was wrong twice, and the failure mode is silent:
the YAML is valid, the page just grows holes.

**Compose for two, in explicit horizontal bands.** A section is a grid item;
sections in a row top-align and the row is as tall as its tallest member, so
a lone `column_span: 1` section leaves half a row empty. Every band is either
a pair of comparable height or one full-width group:

| Band | Layout |
|---|---|
| top bar | full width — wordmark(6) + clock(6), then six nav icons at 2 each |
| chip strip | full width — one card |
| Needs attention | full width — alert cards at `columns: 6`, two across |
| One tap | full width — four scene cards at `columns: 3`, four across |
| Rooms \| Shopping list | one column each |
| Right now \| Who's home | one column each |
| Security | full width |
| Energy now \| Recent activity | one column each |
| More boards | full width |

**A row of buttons that must not reflow should sum to exactly 12.** Four at
`columns: 3` fill the grid, so the renderer cannot pack five onto a row or
spread them to eight — eight would need 24 columns of 12. That is how More
boards holds its four-across shape and how One tap holds its scene bar. Do not
rely on wrapping.

**`columns` is a fraction of the RENDERED width, and this environment cannot
measure it.** The 2026-09-15 Home rebuild assumed a full-width band on an iPad
in landscape is about 1150px, so `columns: 3` would be ~280px. Live it was far
less — enough that a 3/12 markdown card came out narrower than a markdown
card's own minimum height and drew a circle instead of a pill, and `columns: 1`
broke the word `CasaRay` vertically. See `DR-012`. The floors that came out of
that, for `casaray_v2.yaml`:

- **Nothing below `columns: 2`**, ever — a 1/12 cell is not a usable card.
- **No text-bearing card below `columns: 3`.** A button whose label is longer
  than `Bills` wants 3; `Entertainment` proved 2 is not enough.
- **A single wide card beats several narrow ones** for a row of readings. The
  chip strip is one full-width markdown card, not four pills, because one card
  is always wider than it is tall whatever the container does.
- **`white-space: nowrap`** on any card whose text must not break — the
  wordmark and the clock carry it. It is a guarantee; a `columns` value is a bet.

**Rows are as tall as their tallest member.** Sections placed side by side are
CSS grid items: the short one does not shrink the row, it leaves a hole under
itself. Pair groups of comparable height across a band, and give an
under-filled card an explicit `rows:` rather than leaving it `auto` beside a
tall neighbour. Home's bands (top bar · chips · Needs attention · One tap ·
Rooms/Shopping · Right now/Who's home · Security · Energy/Recent ·
More boards) are arranged on exactly that principle.

**A lone `column_span: 1` section leaves half a row empty, and this is now
gated.** A section does not stretch to fill its row; it sits in half of it.
The 2026-09-18 audit found that shape on seven views besides Home — Kitchen,
Dining, Ray Bedroom, Energy, Bills, Automations, Entertainment. `check 15` in
`dashboard_check.py` fails the build on any new one. The fix is always a
`column_span` edit, never moving a card between sections.

**One exception is allowed, and it is in the gate's own list:** Security's
sirens stay half-width. They are controls that must not be mis-tapped, and a
full-page-width siren button is a *bigger* accidental-tap surface, not a
smaller one. Adding another exception means editing `ALLOWED_HALF_ROWS` and
saying why.

Still true from the previous direction: calm, minimal, Apple-like.
Sections layout with `grid_options`, not nested `grid` cards. One `heading`
card per section; the single `mushroom-title-card` is the page title and
comes first. Restrained amber for active state. Consistent 18px radius glass
surface. iPad landscape is the primary target — `max_columns` must match the
width a view actually fills, and no label should truncate.

## What cannot be verified from here

The build environment has no `/config`, no supervisor, no route to the
instance. YAML parsing, templates, navigation and structure are checkable;
Lovelace schema, entity existence and anything visual are not. A passing
validation run never means a card renders. See `DEPLOYMENT_BLOCKERS.md`.
