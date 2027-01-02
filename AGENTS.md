# AGENTS.md — operating rules for every agent (GPT and Claude)

**Status: shared workflow proposed for adoption under TASK-036.** Codex and Claude
work on the same V3 release line. TASK-034 and TASK-035 govern live promotion.

This is the one file an agent reads first. It is short on purpose. Where older text elsewhere
disagrees with it, **this file wins** and the older text is being removed (section 10).

## 1. What this repository is now

- **CasaRay V3 is the build target.** It is built by a generator into `dashboards/casaray_v3*`,
  gated by tests and released through section 6. Authorised paths on the
  build line: `design/casaray-v3/`, `src/casaray_v3/`, `scripts/v3/`, `tests/v3/`,
  `docs/casaray-v3/`, `dashboards/casaray_v3*`, plus the register under `docs/project-tasks/`.
- **V2 and the legacy dashboard are frozen.** They are reference, rollback baseline and recovery
  work only. Do not rebuild V3 features in them. `ha-deploy` and `recovery/*` change only for
  recovery work the owner names.
- **Home Assistant MCP is the dashboard access path for equipped sessions.** Verify tools
  in the current session. Codex has verified dashboard reads and a reversible write to
  `casaray-v3-mockup-preview`. Dashboard access does not grant host or device permissions.
- **Live CasaRay PC and iPad are separate Home Assistant boards.** The owner-approved baseline
  (24/12/2026) is the live state of `casa-v4` (CasaRay PC) and `casaray-ipad` (CasaRay iPad),
  not a generated V3 build. Section 11 distinguishes these from the older board scheme.

## 2. Branches and pull requests

- **One integration branch: `feature/casaray-v3-build`.** Work on a short-lived branch
  (`casaray-v3/agent-*` or `feature/casaray-v3-*`) and open a PR into it.
- Never force-push or rewrite published history. Resolve a conflict by merging the base in. Roll back
  with a revert.
- **Before opening a PR:** fetch the build branch and list the open PRs. Do not open a second PR for
  work another PR already carries. Parallel agents have already produced two V3-024 records, three
  competing integration PRs and a decision-ID collision.
- **One release candidate at a time.** The candidate is the one named in TASK-029. Do not open a
  rival.
- **One agent owns each active task.** Before editing, check the register and open PRs by
  task ID. Claim the task in the existing PR or open one draft from a task branch.
  Put the current agent, scope, branch and next action in the PR description. The other
  agent can review or work a distinct task. Transfer ownership in that same PR after
  pushing the handoff commit. See [the shared workflow](docs/casaray-v3/WORKFLOW.md).
- **Numbers.** Decision IDs come from `tasks.py` and nothing else. A `V3-nnn` number is the next
  one free across **all** open branches (`git grep` them), not on yours alone.
- Commit tracking records with the work they describe.

## 3. Authority tiers — who decides

| Tier | What | Who decides |
|---|---|---|
| **0** | Docs, tests, generator and gate changes, previews, the register, opening PRs, and merging your own PR into the build branch when **all four gates pass on the merge result and CI is green** and no Tier 3 item is touched | **The agent acts; report afterwards** |
| **1** | Applying a build to a separate **preview** dashboard (never the live one), once a deploy path exists | **The agent acts; report afterwards** |
| **2** | Promoting to the live `casaray-v3` dashboard (Home Command, the live test environment) | **Standing approval for routine upgrades** (section 6). The agent stops and asks on any trigger there |
| **3** | Anything in section 4, including every deployment to Atlas, Halo or Casa | **Stop and ask the owner**, with options and pros and cons |

Merging a PR is Tier 0 only for paths in section 1. **The rule files themselves, the device-control
guard, workflows and any deploy script are Tier 3 whoever wrote the change**, because they decide
what every agent may do.

## 4. Tier 3: stop and ask

Always ask the owner, whatever the task, before:

- **deploying any change to a live production dashboard**, including CasaRay PC, CasaRay iPad,
  Atlas, Halo or Casa (section 11). A request from the owner that names
  the change and the dashboard is that approval;
- touching authentication, users, tokens, `secrets.yaml`, SSH or Git credentials, remote access,
  router, DNS or firewall, backups, HA OS or supervisor operations, Zigbee or Matter credentials;
- creating, storing or requesting a Home Assistant token for any purpose;
- restarting Core, reloading themes or resources, installing or changing a HACS card or resource,
  or editing `configuration.yaml`;
- **controlling a device** (lights, locks, alarms, sirens, covers, heating or cooling, media,
  appliances), or adding a control or service call to a tile;
- deleting integrations, devices, entities or dashboards, or renaming entities in bulk;
- **anything that could lock the household out**, above all `kiosk_mode`, header or sidebar hiding,
  and theme changes;
- exposing Home Assistant publicly, spending money, or sending any message, email, upload or post;
- any HVAC, alarm, lock or camera-privacy surface, or any action that lowers protection;
- anything irreversible, or whose rollback you cannot state.

**Dashboards are not devices.** Changing what a dashboard shows is Tier 0 to 2. Making a dashboard do
something to the house is Tier 3.

## 5. How to ask (the major-risk protocol)

Ask once, in one batch, as a selection (`AskUserQuestion`). Every question carries:

1. **What and why** in two lines, the risk in plain words, and what is not affected.
2. **At least two pathways**, each with **dot points of pros and cons**.
3. **A recommendation** and the reason.
4. **What happens if there is no answer: nothing.** Silence is not consent.

Record the answer with `tasks.py` (Approve, Deny or Pause, scope stated). Do not ask again what the
register already records. A denied item is not raised again without new evidence.

## 6. Standing approval for live promotions (Tier 2)

The owner chose this on 29/11/2026 (TASK-035). **It takes effect only when this file is merged, a
deploy path exists (`design/casaray-v3/HOST_PULL_DEPLOY_DESIGN.md`) and preview acceptance has been
defined and approved.** Until then nothing goes live without the owner, by hand, using the deploy pack.

**Scope since 17/12/2026:** this standing approval names `casaray-v3` only, which is now Home
Command. It never covers Atlas, Halo or Casa.

MCP can shorten preview and read-back work now. Replacing the approved live Path D
with MCP requires an explicit update to TASK-034. Read and write capability alone
does not activate standing approval. Follow the [shared workflow](docs/casaray-v3/WORKFLOW.md)
for the release record, preview checks and rollback procedure.

An agent may promote a routine upgrade to the live dashboard only when **all** hold:

- all four gates passed on the release tree;
- the change was applied to the preview, read back and **accepted**;
- a rollback copy is saved and the live read-back hash equals the manifest;
- automatic rollback is in place.

**Stop and ask (a trigger) if the change brings:** a new custom card or resource; a new control or
service call on a tile; an HVAC, alarm, lock or camera-privacy surface; an entity ID not verified
against a fresh entity export; a failed preflight; or any theme or kiosk change.

## 7. Rules worth keeping (all agents)

- **Never invent an entity ID.** Verify changed bindings against live Home Assistant or
  a current registry export. The September export is historical. The November comparison
  is tracked by TASK-037. Similar names alone do not establish device identity.
- **Never show a reassuring state you cannot see.** "Closed", "Clear", "Normal" need a third
  branch. No `float(0)` or other sentinel as a fallback. A count says what **answered**.
- **No secrets** in any tracked file, document or screenshot. The gate fails the build on one.
- **No device control by any agent.** For Claude this is enforced by `.claude/settings.json` and the
  hook. **A GPT or other agent is not covered by that file**: the rule binds it by instruction, and
  the owner should set the equivalent restriction in that product.
- **History is append-only.** Fix a decision record with a `NOTE`, never an edit.
- **Record apply and render evidence separately.** A fresh MCP read-back verifies
  stored configuration. On-device acceptance verifies layout and interaction.
  Repository checks verify neither.
- **Preserve what works:** entity IDs, navigation, the language toggle, camera behaviour and the
  honest "No data / Offline" treatment.
- **Truth about state:** keep repository evidence apart from what the owner reported about the live
  system, and label which is which.
- **Say when a rule has gone stale.** If changes you make render a set of instructions in
  `AGENTS.md` irrelevant or obsolete, notify the user about it and recommend how it should be
  updated. Put it in your report and in the PR description. `AGENTS.md` is a rule file (section 3),
  so the edit itself stays the owner's call.

## 8. Gates

Before merging any build-line change: `python3 scripts/v3/build_dashboard.py --check`,
`python3 scripts/v3/validate_dashboard.py`, `python3 -m unittest discover -s tests/v3` (about 18
minutes), `bash scripts/ha_validate.sh`. For register changes also `tasks.py check`, the append-only
check against the build branch, and the Control Center build and tests. A docs-only change may skip
`tests/v3` if `dashboards/`, `src/` and `scripts/` are byte-identical to the last gated commit; say so.

## 9. Records

- **Decisions and tasks:** `docs/project-tasks/` through
  `python3 .claude/skills/owner-decisions/scripts/tasks.py`. The rules in root `CLAUDE.md` (*Context
  First, Questions Last* and *Owner Decisions and Task Tracking*) stay in force. Only the owner
  records an owner decision.
- **Design decisions:** `design/casaray-v3/DECISIONS.md`. **V2 tracking** (`PROJECT_STATE.md`) is
  for V2 only: it is about 45k tokens, so load only the sections your task needs (its Context
  Loading Strategy) and never read it end to end.
- **Hand-over:** run `tasks.py handover` when register decisions changed. Commit the
  work and update the existing task PR with the handoff fields in the shared workflow.
- Writing the register and its history is Tier 0 once this file is merged (this resolves TASK-016).

## 10. What this file replaces

These older statements were superseded and removed from the rule files (V3-032). They are
listed so that, if one reappears, it is recognised as stale:

- root `CLAUDE.md`: V2 is the canonical target; push to `ha-deploy` and the `claude/` mirror (C1);
  read `PROJECT_STATE.md` in full (C5);
- `design/casaray-v3/CLAUDE.md`: V3 is "not a deployment", no live deployment, only the integrator
  commits to `casaray-v3-design`, "outside `design/casaray-v3/` needs Ray's approval" (C9);
- `MAINTENANCE.md`: the V2 deploy bridge and 03:30 auto-deploy as the deployment path;
- the `improve-system` skill's V2 push rule (TASK-007);
- `design/casaray-v3/CLAUDE.md`: landscape iPad is the primary display for every decision, and the
  information hierarchy is decided again for each device. Atlas now sets structure (section 11).

Kept unchanged: the protected list, the device-control prohibition, the validation pipeline, the
bilingual and geometry conventions (V2 conventions apply to V2 files), and the register's
Approve / Deny / Pause rules.

**Drift guard.** `session-orient` reports **C10** when a superseded statement reappears in a rule
file, and `tests/test_rule_consistency.py` fails the build on the same check and on any rule file
that stops pointing here. Fix the stale file; do not edit the check to match it.

## 11. Dashboards: one framework, three identities, one test environment

Owner rule, 17/12/2026: **"One shared framework, three unique visual identities, one dedicated
live-testing environment."**

**Before modifying a dashboard, determine whether the requested change concerns shared framework
functionality or an individual dashboard's visual identity.**

**Current CasaRay rule (24/12/2026):** For the active PC and iPad boards, the live Home Assistant
configuration is authoritative, separately for each board. Update Git documentation from live, not
live from Git. Report a discrepancy and get a separate owner decision before any live edit, merge,
deploy or branch deletion. Home Command (`casaray-v3`) is the V3 test lane only; its rules and any
standing approvals do not extend to either live CasaRay board. The bin calendar PR #93 is deferred.
Living House is paused; do not change it to align the active boards.

**Terminated 02/01/2027, at the owner's request:** Atlas PC (`halo-preview-pc`), Atlas Ledger
(`atlas-ledger`) and Home Command / Solstice (`casaray-v3`). Do not recreate them or write to those
paths. There is no live test lane until the owner names a new one, so the standing approval in
section 6 has no target.

The rules below describe the older Atlas/Halo/Casa framework, not paths or sync authority for the
active CasaRay PC and iPad boards. Confirm old board mappings in Home Assistant before any action.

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

Label every change `[FRAMEWORK]`, `[ATLAS]`, `[HALO]`, `[CASA]`, `[LIVE TEST]`, `[FIX]`, `[RELEASE]`
or `[DOCS]`.

- [Registry](docs/DASHBOARD_REGISTRY.md): paths, roles, known gaps and owner exceptions. **Check the
  path before every write:** `halo-preview-pc` is Atlas, not Halo.
- [Architecture](docs/DASHBOARD_ARCHITECTURE.md): what is shared and what is independent.
- [Design standards](docs/DESIGN_STANDARDS.md): visual separation and screen sizes. All three
  production dashboards use the same Home Assistant themes, so never edit a theme to restyle one.
- [Development workflow](docs/DEVELOPMENT_WORKFLOW.md): testing, approval, regression checks,
  branches and commit messages.

The live dashboards do not meet all of these rules yet. The registry lists the gaps. Report a gap;
do not close it on a production dashboard without approval. A recorded owner exception is not a gap.
