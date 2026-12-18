# Deez Smart Home — Claude rules

**Read `AGENTS.md` first.** It is the single rule set for every agent (GPT and Claude):
authority tiers, when to stop and ask, branches, gates and the dashboard rules. **Where this file
disagrees with `AGENTS.md`, `AGENTS.md` wins.** This file adds the repository map, the commands,
the two standing rules below, and the content conventions every dashboard change must keep.
`design/casaray-v3/CLAUDE.md` adds the V3 design rules for that directory. Resume from the
recorded state; do not re-audit from scratch.

## The dashboards

Owner rule, 17/12/2026: **"One shared framework, three unique visual identities, one dedicated
live-testing environment."** **Before modifying a dashboard, determine whether the requested change
concerns shared framework functionality or an individual dashboard's visual identity.**

| Name | Device | Role | Home Assistant path | In this repo? |
|---|---|---|---|---|
| **Atlas** | PC | Production, master structural reference | `halo-preview-pc` | No, stored in HA |
| **Halo** | iPad (wall) | Production, follows Atlas's structure, own look | `halo-preview-ipad` | No, stored in HA |
| **Casa** | iPhone | Production, follows Atlas's structure, own look | `casa-v4` (sidebar "Casa · iPhone") | No, stored in HA |
| **Home Command** | Any | Live test environment; sidebar name "Solstice" | `casaray-v3` | Generated here, but the live copy has drifted |
| **CasaRay · Living House** | Any | Live board, one full-screen house card on Home | `casaray-living-house` | No, stored in HA |

- **The paths do not match the names.** `halo-preview-pc` is Atlas, not Halo. Check
  [the registry](docs/DASHBOARD_REGISTRY.md) before every write; it also holds the known gaps
  (G-numbers) and the owner exceptions (E-numbers), which are deliberate and are not "fixed" in a sync.
- **`casa-v4` is Casa** since 18/12/2026 (owner's change-over). The old Casa, `halo-preview-iphone`, shows as
  "Casa · iPhone (old)" until the owner decides whether to delete it; nothing links to it any more.
- **Bills / Atlas Ledger:** Atlas Ledger's bill list runs only on the owner's PC and is not in this
  repository. Halo and Casa keep their own 11 Bills pages (E4).
- **Frozen:** `casaray-v2` (`dashboards/casaray_v2.yaml`) and the legacy `deez-smart-home`
  (`dashboards/deez_smart_home.yaml`) are reference, rollback and recovery only (`AGENTS.md` section 1).
  Do not delete, overwrite or restructure the legacy file; it is the reference for confirmed entity IDs.
- A merge changes nothing on a household screen. Deploying to Atlas, Halo or Casa is Tier 3 and needs
  the owner's approval for the named change on the named dashboard (`AGENTS.md` sections 4 and 11).
- Structural changes start from Atlas and record the impact on Atlas, Halo and Casa, even "not
  affected". Visual changes stay on the dashboard they were asked for. All three share the same HA
  themes, so never edit a theme to restyle one of them.

Deeper reading as the task needs it: [architecture](docs/DASHBOARD_ARCHITECTURE.md),
[design standards](docs/DESIGN_STANDARDS.md), [development workflow](docs/DEVELOPMENT_WORKFLOW.md),
[shared V3 workflow](docs/casaray-v3/WORKFLOW.md).

## Repository map

| Path | What it is |
|---|---|
| `src/casaray_v3/` | V3 sources: `manifest.yaml`, `views/*.yaml`, `i18n/{en,yue,zh-Hans,km}.yaml`. **Edit here** |
| `dashboards/casaray_v3.yaml`, `dashboards/casaray_v3/` | Generated V3 dashboards (one per locale). **Never edit by hand** |
| `scripts/v3/`, `tests/v3/` | V3 generator, gate and regression tests |
| `docs/casaray-v3/` | V3 architecture, deploy packs, build status, workflow |
| `design/casaray-v3/` | V3 design record and prototype (own `CLAUDE.md`) |
| `docs/project-tasks/` | Task register and decision history (via `tasks.py`) |
| `docs/live/` | Entity authority files (see *Working rules*) |
| `scripts/ha_validate.sh`, `scripts/dashboard_check.py` | Repository gate |
| `CHANGELOG.md` | Framework, rule and production changes since 17/12/2026, newest first |
| `PROJECT_STATE.md`, `DASHBOARD_*.md`, `archive/` | V2 history. Load selectively, never end to end |

## Commands

```sh
python3 .claude/skills/session-orient/scripts/orient.py          # branch regime, must-read list, conflicts
python3 .claude/skills/owner-decisions/scripts/tasks.py update   # "Update me": what is outstanding

python3 scripts/v3/build_dashboard.py           # regenerate every locale from src/
python3 scripts/v3/build_dashboard.py --check   # gate 1: committed outputs equal a fresh build
python3 scripts/v3/validate_dashboard.py        # gate 2: structure, entities, safety, honesty
python3 -m unittest discover -s tests/v3        # gate 3: regression tests (about 18 minutes)
bash scripts/ha_validate.sh                     # gate 4: repository gate, exit 0 or do not push
python3 -m unittest discover -s tests -p 'test_rule_consistency.py'   # after any rule-file edit
```

A docs-only change may skip gate 3 when `dashboards/`, `src/` and `scripts/` are byte-identical to the
last gated commit; say so in the PR. Register changes also need `tasks.py check` (`AGENTS.md` section 8).

## Session start

1. Read `AGENTS.md`, then this file. Run `orient.py`.
2. `git fetch origin feature/casaray-v3-build`, `git log --oneline -15 origin/feature/casaray-v3-build`,
   confirm the tree is clean, and list open PRs before claiming work (`AGENTS.md` section 2).
3. For dashboard work read the registry. Load `PROJECT_STATE.md` **selectively**: it is V2 history
   (about 45k tokens); take only the sections your task needs, per its Context Loading Strategy.
4. Check the register, open issues and the backlog **before** planning new work. High-severity
   regressions come before cosmetic improvement.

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

If no clarification is needed, execute the safe task without additional questions.

This adds to the rules around it and relaxes none of them:

- **Required authorisation (item 7) is every approval gate in this repository**: Tier 3 in
  `AGENTS.md` section 4, the *Do not touch* list below, the protected and HIGH-risk classes in
  `MAINTENANCE.md`, and the V3 hard boundaries in `design/casaray-v3/CLAUDE.md`. "Safe" in the closing
  line excludes anything those gates cover.
- **A conflict between two governing instructions is not a "safe ambiguity" (item 6).** If neither
  file settles it, stop and ask the owner.
- **Records (item 9) go where this repository already keeps them:** `design/casaray-v3/DECISIONS.md`
  for V3 design, `docs/project-tasks/` for decision state, `CHANGELOG.md` for framework, rule and
  production changes, `PROJECT_STATE.md` for V2 only. Item 3 reads the same places. Records never hold
  credentials.

## Standing Rule — Owner Decisions and Task Tracking

Outstanding tasks and the owner's decisions live in one place, so a session resumes from them instead
of asking again. The `owner-decisions` skill (`.claude/skills/owner-decisions/`) runs it; this rule
binds whether or not the skill is loaded. Full rules: its `references/lifecycle.md`.

1. **Where.** `docs/project-tasks/TASK_REGISTER.md` holds each task's current state;
   `docs/project-tasks/DECISION_HISTORY.md` is the append-only log. The register is an **index**: a
   task with a home record (backlog item, `DECISIONS.md`, audit, PR) keeps its detail there. Do not
   copy detail across or start another registry.
2. **"Update me"** means `tasks.py update`. If the branch identifies no project, ask which; do not guess.
3. **Asking.** When owner input is genuinely required, make it a task and put it as
   **Approve / Deny / Pause** (`AskUserQuestion`, from `tasks.py ask`), batched. Look first
   (`tasks.py lookup`): a recorded decision is reused, and a denied task is not raised again without
   new evidence (`reopen`).
4. **Recording.** Record only what the owner actually answered. No answer is not a decision. The tool
   refuses an owner decision written by anyone else.
5. **General approval never bypasses safety.** A `safety`, `external` or `protected` task needs a
   specific, single-use approval naming the exact action; "approve all" skips it. A **standing
   approval** (`AGENTS.md` section 6) is the one exception: a named class of repeated action with its
   conditions and stop-and-ask triggers in its scope. It never covers Tier 3 and ends when the owner
   pauses, denies or reopens it. The register records consent; it grants no authority. No deploy,
   restart, device action, purchase, payment, message, upload or share happens on the strength of a
   register entry.
6. **Never fabricate completion.** `DONE` needs `VERIFIED` evidence or the owner's word. Deployed but
   not yet seen on the device stays `IN_PROGRESS`.
7. **Keep what was said.** Denied tasks and paused context are never deleted or rewritten; correct a
   mistake with a later `NOTE` row.
8. **End of a session.** Follow [the shared workflow](docs/casaray-v3/WORKFLOW.md) for the PR handoff.
   When a register decision changes, run `tasks.py handover` and commit the register with the work.
9. **Weekly audit.** The Routine's *Items requiring approval* comes from `tasks.py digest`. It reports
   and records; it never decides.
10. **Writing the register** is Tier 0 on V3 and build-line branches (`AGENTS.md` section 9; TASK-016,
    DEC-132).

## Working rules

- Small, controlled batches. Inspect the current YAML before changing it. Never edit blind.
- **Never invent entity IDs.** The V3 build's authority is the 05/09/2026 export
  `docs/live/states_export_2026-09-05.txt` plus the supplements listed in `src/casaray_v3/manifest.yaml`
  (`owner_confirmed_entities_2026-11-29.txt`, `verified_entities_2026-12-12.txt`). The instance's own
  ID list of 29/11/2026 is `docs/live/entity_ids_2026-11-29.txt`; 73 IDs the V3 dashboards used were
  missing from it (`docs/live/ENTITY_DIFF_2026-11-29.md`, TASK-037). For Atlas, Halo and Casa, which
  are not in Git, verify against live Home Assistant (read-only MCP) before writing an ID. If you
  cannot verify an ID, record it as a blocker; do not guess.
- **Name similarity is not proof.** This instance has stale duplicates that look right and are dead
  (`CR-190`). If no entity exists, say so on the card (grey icon, honest secondary such as
  "no status entity") rather than faking status.
- **The export's availability column is a snapshot, and it goes stale.** It proves an ID *exists*,
  not that it answers today. Check the live instance before building a card around a device being dead.
- **Unavailable is shown truthfully**, never as `0 W`, Off, Closed or Clear. No `| float(0)`,
  `| float(100)` or other sentinel fallback: guard with an explicit `unavailable / unknown / none`
  branch or `is number`. "Closed", "Clear", "Normal", "Up to date" all need a third branch. A summary
  sensor whose inputs are down is a sentinel too: `sensor.open_doors_count` reads `0` when the contact
  sensors are `unavailable`, so it stays off every board. A count says what **answered**.
- Preserve: entity IDs, navigation paths, the language switch, kiosk behaviour, subviews, cameras,
  energy calculations, room controls, themes and popups. Prefer native Home Assistant cards; add a
  custom card only when it is already installed (`docs/casaray-v3/HACS_INSTALLED.md`) and a native
  one provably cannot do the job.
- **Easy Home** (`src/casaray_v3/views/easy-home.yaml`) and the Parents' room are for elderly family
  members: large targets, plain words, state in words as well as colour (`design/casaray-v3/CLAUDE.md`,
  *Rooms*).
- **Kiosk mode** hides the HA header and sidebar, so in-page navigation (Home and Back) is the only
  way around. Any kiosk, header, sidebar or theme change can lock the household out and is Tier 3.
- A `markdown` card must not start with four or more spaces of output: end `{% set %}` preamble tags
  with `-%}`, or CommonMark renders the card as a code block. Gated by `dashboard_check.py`.
- Before any reload or restart the owner approves, validate first and prefer reloading the affected
  subsystem to a full restart. Never leave Home Assistant in an invalid state.
- Run the gates (*Commands*) on every batch. If one fails, fix or revert before pushing. Never
  force-push or rewrite published history.
- **V3 line:** work on `casaray-v3/agent-*` or `feature/casaray-v3-*` and open a PR into
  `feature/casaray-v3-build`. Label commits and PRs `[FRAMEWORK]`, `[ATLAS]`, `[HALO]`, `[CASA]`,
  `[LIVE TEST]`, `[FIX]`, `[RELEASE]` or `[DOCS]`, and add a `CHANGELOG.md` entry for framework, rule
  and production changes. Update the registry in the same PR as any change to a name, path, gap or
  exception.
- **V2 recovery work only** (owner-named): run `bash scripts/ha_validate.sh`, then push to
  `ha-deploy` **and** `claude/ha-dashboard-upgrades-wui7ig`. Fast-forward local `ha-deploy` first or
  the push reports "Everything up-to-date" and never deploys. V2 batches stamp their SHA in a separate
  `docs: stamp` commit; never amend. **On the V3 line never push to either.**
- Commit tracking records with the change they describe.

## Do not touch without an explicit instruction

The deployment bridge and its authentication: `/config/deploy_deez_dashboard.sh`,
`scripts/deploy_env.sh`, `scripts/deploy_askpass.sh`, `scripts/deploy_diagnose.sh`, `DEPLOY_AUTH.md`,
the deployment automation, Git remote configuration and onboarding infrastructure. See
`MAINTENANCE.md` for the wider protected list (secrets, auth, users, tokens, network gear, supervisor
operations) and the prohibition on device control.

The rule files (`AGENTS.md`, this file, `design/casaray-v3/CLAUDE.md`, `MAINTENANCE.md`), the
device-control guard (`.claude/settings.json`, `scripts/deny_device_control.py`), workflows and any
deploy script are Tier 3 (`AGENTS.md` section 3): change them only on the owner's say.

No passwords, tokens, credentials, private Home Assistant URLs, `.env` or `secrets.yaml` content in
any tracked file, screenshot or tracking document. This repository is public. The validation gate
fails the build on a secret.

## Bilingual conventions — mandatory

The V3 build generates one dashboard per locale: `en` (`casaray-v3`), `yue` Cantonese in Traditional
script, `zh-Hans` and `km` Khmer. On the live boards Atlas switches EN/YUE, and Halo and Casa show
Simplified Chinese with pinyin (gap G6). The language a device is set to is the owner's choice: if you
switch it for a check, put it back (E2).

1. **Clock date format is `DD/MM/YY`** (`now().strftime('%d/%m/%y')`, never `%Y`). Time above date.
2. **Chinese terms are reused, not invented.** Grep the dashboards and `src/casaray_v3/i18n/` for an
   existing term first. `zh-Hans` and the V2 files use Simplified; `yue` uses Traditional.
3. **Proper nouns and device names may stay Latin**: CasaRay, Hue, Fronius Primo, eero, Ray, Pogo.
4. **Chinese enumerations use `、`**, not `,`.
5. **Translate every user-facing string:** titles, headings, summaries, status text, alerts, warnings,
   explanations. A new V3 string goes in `i18n/en.yaml` first, then every other catalogue; a missing
   one falls back to English and is listed in the build report.
6. **Never translate** entity IDs, internal identifiers, YAML keys, navigation paths or metadata.
7. Khmer has no spaces between words and needs more line height and width: no fixed-width text
   containers. Check that no label truncates in any language.

In the V2 files the switch is `input_boolean.chinese_dashboard`. Headings there are two `heading` cards
with `visibility` conditions (the native heading card does not render templates); the English one uses
`state_not: 'on'` so a section keeps its label if the helper goes unavailable.

## Design direction

**The 14/09/2026 mockups** (`docs/mockups/`, transcribed in `docs/CASARAY_MOCKUPS_2026-09-14.md`) set
the CasaRay look; each production dashboard now keeps its own identity on top of it
(`docs/DESIGN_STANDARDS.md`). Calm, premium, native to Home Assistant.

- **Sentence case everywhere.** No uppercase transforms.
- **Semantic colour** (owner-approved 14/09, CR-232): **green** healthy, secure, connected, closed,
  normal · **amber** active, running, on, selected · **red** fault, urgent, needs attention · **grey**
  unavailable, offline, unknown, no data. Colour follows what a state *means*.
- **Unavailable is drawn, never hidden**: muted card, a "no data" or "offline" note, same place in the
  layout.
- **Controls are tile features** (a light's brightness bar, a fan's speed), not custom cards.
- **Colour lives in tokens** (`--casaray-*` in `themes/deez_your_name.yaml`). No literal colours in a
  `card_mod` block. Put surface treatment in the theme, not per card.
- **Touch targets ≥ 44 px**; nothing essential below 13 px on the wall iPad.

### V2 file conventions (`dashboards/casaray_v2.yaml` only)

Measured on the live wall iPad and gated by `dashboard_check.py`. They do not set Atlas, Halo or Casa.

- **Two columns.** The wall iPad resolved the sections view to two columns even with kiosk on
  (`DR-013`). Do not raise `max_columns` above 2 without a live screenshot.
- **Every card declares `grid_options`** (check 13). Body columns: tiles and buttons `columns: 6`;
  prose, graphs, media and thermostats `12`. Page-level bands: tiles at 2, 3 or 4 so rows divide
  evenly. Nothing below `columns: 2`; no text-bearing card below 3 (`DR-012`). A row that must not
  reflow sums to exactly 12.
- **No lone `column_span: 1` section** (check 15). The one allowed exception, Security's sirens, stays
  half-width so it is hard to mis-tap; another needs an entry in `ALLOWED_HALF_ROWS` and a reason.
- **No `badges:` block** (check 15b, `DR-011`): it lands on top of the wordmark. Each view's chip strip
  is one full-width `markdown` card. A chip's denominator is what answered; a zero is claimed only
  when something was measured; render it live-shaped and fully dark, in both languages, before
  committing.
- Home's bands, top to bottom: top bar · chip strip · Needs attention · One tap · Rooms | Shopping
  list · Right now | Who's home · Security · Energy now | Recent activity · More boards (`CVA-004`).
- The background is CSS gradients, not the photograph (`DR-014`). The legacy dashboard keeps its
  photograph and five themes.

### Deployment (V2 line)

For V3 follow `AGENTS.md` section 6 and the shared workflow. On the V2 line,
`/config/deploy_deez_dashboard.sh` syncs the legacy dashboard only; CasaRay V2 reaches `/config` only
when the owner runs `scripts/sync_casaray_to_config.sh`. Committed in Git and live in Home Assistant
are never the same thing; never report them as one.

## What cannot be verified from here

The build environment has no `/config`, no supervisor and no route to the instance. Repository gates
check YAML, templates, navigation and structure; they cannot show that a card renders. Sessions with
the Home Assistant MCP connector can read stored dashboard configuration (`AGENTS.md` section 1),
which proves what is saved, not how it looks. On-device acceptance is separate evidence. See
`DEPLOYMENT_BLOCKERS.md`.
