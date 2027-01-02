# Dashboard development workflow

> **Current scope (24 December 2026):** The [dashboard registry](DASHBOARD_REGISTRY.md) identifies the live
> CasaRay PC (`casa-v4`) and iPad (`casaray-ipad`) boards. Their separate Home Assistant
> configurations are authoritative. Git alignment is documentation-only and does not deploy to
> either board. Home Command / Solstice (`casaray-v3`), Atlas PC and Atlas Ledger were terminated on
> 02/01/2027, so there is no live test lane. References below to them, to Atlas/Halo/Casa or `ha-deploy` describe the earlier framework or legacy recovery, not the
> deployment path or approval for either active CasaRay board.

How a dashboard change is classified, tested, approved, released and recorded. Claiming tasks,
handing over between agents and pull request format are in
[casaray-v3/WORKFLOW.md](casaray-v3/WORKFLOW.md). Who may approve what is in
[AGENTS.md](../AGENTS.md).

**Before modifying a dashboard, determine whether the requested change concerns shared framework
functionality or an individual dashboard's visual identity.**

## 1. Classify the change

Every change carries one of these labels in its pull request and its coordination log entry.

| Label | Use it for | Before it is released |
|---|---|---|
| `[FRAMEWORK]` | Shared structure or core functionality | Impact assessment for Atlas, Halo and Casa |
| `[ATLAS]` | PC appearance or presentation only | Proof that Halo and Casa are unchanged |
| `[HALO]` | iPad appearance or presentation only | Proof that Atlas and Casa are unchanged |
| `[CASA]` | iPhone appearance or presentation only | Proof that Atlas and Halo are unchanged |
| `[LIVE TEST]` | An experiment in Home Command | Nothing in production changes |
| `[FIX]` | A bug correction | A check for the same bug on the other dashboards |
| `[RELEASE]` | An approved production deployment | The owner's approval and a rollback copy |
| `[DOCS]` | Documentation and governance | Links and rule checks pass |

The [architecture](DASHBOARD_ARCHITECTURE.md) has the full list of what is shared. A change that is
both framework and visual is split in two.

## 2. Test in Home Command first

1. **Build** the new feature in Home Command. Keep production untouched.
2. **Review** it there, in both languages, with devices reporting and not reporting. Do not operate
   real devices.
3. **Assess** the impact on all three production dashboards, using the block below.
4. **Ask** the owner to approve the release, naming the change and each dashboard it will reach.
5. **Release** to Atlas first, then to Halo and Casa in their own styles.
6. **Check** each one, then record the result.

Bug fixes and visual changes to an existing card may go straight to their own dashboard once the
owner approves. New features may not.

```text
Change / label:
Atlas: changed / not affected, because ...
Halo:  changed / not affected, because ...
Casa:  changed / not affected, because ...
Shared theme, resources, helpers or automations touched: none / list
Registry gaps or exceptions affected: none / G or E numbers
```

## 3. Production approval

- Every deployment to Atlas, Halo or Casa needs the owner's approval. A request from the owner that
  names the change and the dashboard is that approval.
- Approval for one dashboard does not cover the others, and it does not cover later changes.
- Merging a pull request is not approval to deploy, and it changes nothing on the live dashboards.
- The standing approval in AGENTS.md section 6 covers `casaray-v3` only, which is now Home Command.
  It never covers production.

**For each release:** claim the dashboard in the coordination log, confirm the path in the
[registry](DASHBOARD_REGISTRY.md), save a private rollback copy, confirm the stored version has not
changed since the review, save, then read it back. Home Assistant drops a dashboard save over 4 MiB,
so check the size first. If the check fails, restore the rollback copy and say so.

## 4. Cross-platform regression checks

Run these on every production dashboard a `[FRAMEWORK]` or `[FIX]` change reaches, at the sizes in
the [design standards](DESIGN_STANDARDS.md):

- [ ] Every page opens, and every menu link leads to a page on the same dashboard
- [ ] Pages, menu order and card order match Atlas, apart from recorded exceptions
- [ ] The same cards read the same entities, with no "Entity not found" cards added
- [ ] Controls and their confirmation steps are present (checked by reading, not by pressing)
- [ ] Both languages work, and the device's own language setting was put back
- [ ] Missing data still shows "No data" or "Offline"
- [ ] Nothing is cut off and no page scrolls sideways
- [ ] The dashboard's own look is unchanged

For a visual change, also confirm that the stored versions of the other two dashboards are the same
before and after.

Record two results separately: **stored configuration verified** (read back after saving) and
**checked on the device** (seen on the real PC, iPad or iPhone). One does not prove the other.

## 5. Branches

The existing branches were reviewed on 17/12/2026 and kept. The recommended model maps onto them:

| Recommended | What this repository uses | Why |
|---|---|---|
| `main` for approved production configurations | No equivalent yet | `main` holds only starter files and shares no history with the build line, so neither can be merged into the other. The production dashboards are not stored in Git at all |
| `develop` | `feature/casaray-v3-build` | It is already the one integration branch (AGENTS.md section 2). A second would compete with it |
| `feature/*` | `casaray-v3/agent-*` or `feature/casaray-v3-*` | `session-orient` recognises these names and stops on others |
| `fix/*` | `casaray-v3/agent-fix-*` | Same reason |
| `release/*` | None yet. `release/casaray-v3` is reserved by the [host pull design](../design/casaray-v3/HOST_PULL_DEPLOY_DESIGN.md) | Create it when that path exists |
| `hotfix/*` | `casaray-v3/agent-fix-*`, with `[FIX]` and `[RELEASE]` | Production is corrected in Home Assistant, not by a merge |

`ha-deploy` stays frozen for V2 recovery. Home Command is kept apart from production by its separate
dashboard path, whatever the branches are called.

## 6. Commit messages

`type(scope): what changed`, in the imperative, on one line. Explain why in the body.

| Label | Type and scope | Example |
|---|---|---|
| `[FRAMEWORK]` | `feat(framework)` | `feat(framework): align shared room control hierarchy` |
| `[ATLAS]` | `feat(atlas)` | `feat(atlas): update desktop visual styling` |
| `[HALO]` | `feat(halo)` | `feat(halo): refine tablet navigation appearance` |
| `[CASA]` | `feat(casa)` | `feat(casa): optimise mobile card presentation` |
| `[LIVE TEST]` | `test(home-command)` | `test(home-command): prototype new energy monitoring card` |
| `[FIX]` | `fix(<dashboard>)` or `fix(framework)` | `fix(casa): correct room control card placement` |
| `[RELEASE]` | `release` | `release: deploy approved dashboard framework update` |
| `[DOCS]` | `docs` or `docs(<area>)` | `docs: establish dashboard identity and alignment rules` |

Use these from 17/12/2026. Do not rewrite older commits to match. Never force-push.

## 7. Records

Add framework changes, releases and rule changes to [CHANGELOG.md](../CHANGELOG.md). Update the
registry when a name, path, gap or exception changes. Dashboard exports, rollback copies, tokens and
household data never go into Git.
