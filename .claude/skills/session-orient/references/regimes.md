# Rule sets the orientation tool knows

`scripts/orient.py` carries these as data (`REGIMES`). This file is the human
copy, with the source of each line. If the two disagree, the instruction files
named in the *Source* column win, and both this file and the tool need fixing.

**Since 29/11/26 `AGENTS.md` is the single rule set for every agent and wins over every
file named below** (owner-merged, TASK-036). The regimes now carry its rules: one
integration branch (`feature/casaray-v3-build`), short-lived agent branches that reach it by
pull request, the authority tiers, and V2 frozen. Every regime lists `AGENTS.md` first in
*must read*.

## Branch to rule set

| Branch pattern | Key | Rule set |
|---|---|---|
| `casaray-v3-design` | `v3-integrator` | V3 legacy design branch (not the integration branch any more) |
| `casaray-v3/agent-*` | `v3-specialist` | V3 short-lived agent branch: the build-line rules |
| `feature/casaray-v3-build` | `v3-build` | V3 offline Lovelace build, build branch |
| `feature/casaray-v3-*` (any other) | `v3-build-feature` | V3 build, feature branch (`-home-mockup`, `-cameras-layout`) |
| `ha-deploy` | `v2-deploy` | CasaRay V2 deployment branch, **frozen** (recovery work only) |
| `claude/*` | `v2-session` | Session branch; push target **not stated** |
| `recovery/*` | `recovery` | Owner-gated; no rule file checked out |
| anything else (`main`, `autonomous/*`, `casaray-v3/hardening-1`, detached) | `unknown` | **Ask.** Do not assume V2 or V3 |

The first match wins, in that order. `claude/ha-dashboard-upgrades-wui7ig` is
named in the root rules as the V2 mirror but matches `claude/*`, so a session on
it still gets "confirm the target": being the mirror and being the working branch
are different things.

## V3: `v3-integrator` (legacy design branch)

| Item | Rule | Source |
|---|---|---|
| May write | `design/casaray-v3/` only; anything else needs the owner | `AGENTS.md` sections 3 and 4 |
| Push | `origin casaray-v3-design`. It is no longer the integration branch: open pull requests into `feature/casaray-v3-build` | `AGENTS.md` section 2 |
| Never | commit, merge, rebase, push or open a PR against `ha-deploy`; deploy, sync, reload or restart; change device or configuration state | `design/casaray-v3/CLAUDE.md`, *Hard boundaries* |
| Never | force-push, history rewrite | `.claude/settings.json` deny list |
| Gates | `verify_entities.py`; the Playwright harness `test_and_capture.cjs`; `ha_validate.sh` only if anything outside the V3 tree changed | `design/casaray-v3/README.md` *Checks* |
| Owner review | show a render or screenshot at each design milestone before building on it | `design/casaray-v3/CLAUDE.md`, *Workflow* step 5 |

Drift needles: `One integration branch: `feature/casaray-v3-build`` (`AGENTS.md`),
`No changes to `ha-deploy``, `casaray-v3/agent-*` (V3 `CLAUDE.md`). Matching ignores line wraps.

## V3 build: `v3-build`, `v3-build-feature` and `v3-specialist`

These branches exist because the owner directed a build (`DECISIONS.md` V3-009, 01/11/26).
`casaray-v3/agent-*` (`v3-specialist`) uses the same rules since 29/11/26: `AGENTS.md`
section 2 makes it a short-lived branch that reaches the build branch by pull request.

| Item | Rule | Source |
|---|---|---|
| May write | `design/casaray-v3/`, `src/casaray_v3/`, `scripts/v3/`, `tests/v3/`, `docs/casaray-v3/`, generated `dashboards/casaray_v3*.yaml`, and `docs/project-tasks/` (the register). Anything else, any rule file, the guard, a workflow or a deploy script needs the owner | `AGENTS.md` sections 1, 3 and 4; V3-009; TASK-016 |
| Never | deploy, sync, register, reload or restart; live writes **until the host pull deploy exists and the owner has accepted it**; any change to `ha-deploy` or a recovery branch | `AGENTS.md` sections 4 and 6; V3-009 |
| Never | apply a dashboard to the Green without the owner (today, by hand) | `AGENTS.md` section 6; `DECISIONS.md` V3-013, V3-014 |
| Push | own branch only, then a pull request into `feature/casaray-v3-build`. You may merge your own PR when all four gates pass on the merge result, CI is green and no Tier 3 item is touched | `AGENTS.md` sections 2 and 3 |
| Gates | `build_dashboard.py --check`, `validate_dashboard.py`, `python3 -m unittest discover -s tests/v3`, `ha_validate.sh` | `AGENTS.md` section 8; `docs/casaray-v3/VALIDATION.md` |
| Importing is not deploying | the owner's hand import of V3 does not deploy any later change; the live dashboard is diffed against the pinned commit before an update | `docs/casaray-v3/PREVIEW_DEPLOYMENT.md` |

Drift needles: `One integration branch: `feature/casaray-v3-build`` (`AGENTS.md`), `V3 becomes a
Lovelace build target`, `no deployment, no `ha-deploy` or recovery-branch change` (both in
`DECISIONS.md`), `No changes to `ha-deploy`` (V3 `CLAUDE.md`). These exist only on the build
line, so a branch without them never resolves to these rule sets and is never checked against
them.

## Contradictions the tool reports

`AGENTS.md` settles C1 (push target), C5 (reading `PROJECT_STATE.md`) and C9 (V3 branch model), so
they are reported **only on a branch that does not have `AGENTS.md` yet** (with **C11**, "AGENTS.md
missing: merge the build branch"). Once it is present the tool instead reports **C10**,
*superseded rule text*, whenever a statement `AGENTS.md` replaced reappears in an instruction
file (`SUPERSEDED` in `orient.py`). That is the guard against two rule sets drifting apart again.

## V2: `v2-deploy`

| Item | Rule | Source |
|---|---|---|
| Frozen | change `ha-deploy` only for recovery work the owner names; V3 is the build target | `AGENTS.md` section 1 |
| Push (recovery work) | `origin ha-deploy` **and** `origin ha-deploy:claude/ha-dashboard-upgrades-wui7ig`, every batch | root `CLAUDE.md`, *Working rules* |
| Fast-forward first | local `ha-deploy` must be fast-forwarded, or the push reports "Everything up-to-date" and never deploys | same |
| Gate | `bash scripts/ha_validate.sh`, exit 0 or do not push; `verify_change.sh` for a structural and render diff | same; `improve-system` |
| Stamping | commit with a placeholder, then a one-line `docs: stamp` commit; never amend; a rebase invalidates a stamp (`86ec579`) | same |
| Legacy | `dashboards/deez_smart_home.yaml`: do not modify | same |
| Not live until | the owner runs `scripts/sync_casaray_to_config.sh` | same, *Deployment* |

## Protected paths (all rule sets)

`classify()` in `orient.py` blocks these whatever the rule set, and no flag overrides it.

| Paths | Source |
|---|---|
| `secrets.yaml`, `configuration.yaml`, `automations.yaml`, `scripts.yaml`, `scenes.yaml`, `known_devices.yaml`, `ip_bans.yaml`, `auth_provider.*`, `.storage/` (any depth), `.env*` except `.env.example` | `scripts/ha_validate.sh` section 4; `MAINTENANCE.md` *Protected* |
| `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.token`, `id_rsa`, `id_ed25519`, `known_hosts`, `authorized_keys` | `scripts/ha_validate.sh` section 5 |
| `scripts/deploy_env.sh`, `scripts/deploy_askpass.sh`, `scripts/deploy_diagnose.sh`, `DEPLOY_AUTH.md` | root `CLAUDE.md`, *Do not touch without an explicit instruction* |
| `.claude/settings.json`, `scripts/deny_device_control.py` | `MAINTENANCE.md`: the device-control guard is part of the recovery path |
| `dashboards/deez_smart_home.yaml` | root `CLAUDE.md`, *legacy* |

One deliberate difference from the gate: `.storage/` is blocked at any depth,
not only at the root.

## What is intentionally not in the table

- **Whether the integration branch may open a pull request.** Superseded: `AGENTS.md`
  section 2 says the build branch is the integration branch and work reaches it by pull request.
- **Whether `PROJECT_STATE.md` is read in full.** Settled: selectively (root `CLAUDE.md` session
  start, `AGENTS.md` section 9). C5 is only reported on a branch without `AGENTS.md`.
- **Who may push `feature/casaray-v3-build`.** Settled: nobody pushes it directly; agents open a
  pull request from their own branch (`AGENTS.md` section 2).
- **Whether `casaray-v3/hardening-1` is a V3 specialist branch.** It does not match
  `casaray-v3/agent-*`, so it is `unknown`. Its content is V3 (the HVAC contract, V3-008), but
  the branch is unmerged and unmapped, so the tool asks instead of guessing.
- **Anything about the live instance.** The tool reads git and text files only.

## Adding or changing a rule set

1. Edit the entry in `REGIMES` and the table above in the same commit.
2. Record in `sources` the literal text the entry was written from.
3. Add a branch case and, if paths are involved, a classification case to
   `--selftest`, and run it.
