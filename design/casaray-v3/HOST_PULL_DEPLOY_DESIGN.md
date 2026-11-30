# Host pull deploy (Path D) — design

**Status: DRAFT DESIGN, 29 November 2026. Nothing here is installed, written to the Green or run.**
Owner decision of 29/11/2026 (TASK-034): Path D is the target way for agents (GPT and Claude) to
get dashboard changes onto the live Green. Until it is installed and the owner has accepted it,
the approved live fallback is the owner's hand paste (Path A, the deploy pack, TASK-029).
MCP dashboard access is now verified for preview and read-back. Its use for live promotion
would require a new TASK-034 decision. The current coordination and release workflow is
linked from `AGENTS.md`. Approving this design authorises writing it, not installing it.

## 1. Goal and non-goals

**Goal.** Agents change the repository. A process **on the Green** promotes a released change to
the live `/casaray-v3` dashboard with validation, a rollback copy, a read-back check and automatic
rollback. The host-pull operator needs no direct agent connection to Home Assistant.

**Non-goals.** Device control. Restarting Core. Installing or changing HACS resources or themes.
Editing `configuration.yaml`, authentication, users or backups. Deploying V2. Deciding when a
dashboard is "good enough" without a rule written down first (section 4).

This closes the gap in `MAINTENANCE.md` ("nothing here can observe the live instance"): the host
can, and it can report the result somewhere an agent can read (section 3, step 9).

## 2. Shape

```
agents ──PR──► feature/casaray-v3-build ──gates──► release/casaray-v3 ──pull──► host script ──► Green
 (GPT, Claude)      (integration)                   (fast-forward only)      (on the Green)
```

- **The host pulls, the cloud never pushes in.** The repository is public, so the host can fetch
  over HTTPS with no credential.
- **One release ref.** The host reads only `release/casaray-v3`, never the build branch. A branch,
  not a tag, because the agents' git proxy does not accept tag refs (`MAINTENANCE.md`).
- **Fast-forward only.** The host refuses a release commit that is not a descendant of the last
  one it applied.
- **Who may advance the release ref:** the owner at any time; an agent only under the standing
  approval in `AGENTS.md` (Tier 2), which needs everything in section 4.
- **A release commit carries `release_manifest.json`:** the candidate commit, each dashboard file
  with its sha256 and parsed-config sha256, view count, the required card resources, the gates run
  and their results, and `promote: preview` or `promote: live`.

## 3. What the host script does

Run on the Green, on a schedule or a trigger (section 6). Every step stops the run on failure and
leaves the live dashboard untouched.

1. **Fetch** `release/casaray-v3`. Stop if it is not a fast-forward of the last applied commit.
2. **Manifest check.** Recompute the sha256 of each file; stop on any mismatch with the manifest.
3. **Validate.** YAML parses; view count equals the manifest; no secret-shaped strings; size within
   a sane band of the last release; every card resource the manifest names is registered in
   Lovelace resources. **A missing resource stops the run**: the dashboard would draw
   "Custom element doesn't exist".
4. **Preflight.** Free disk above a threshold. Last full backup not older than N days (read-only).
5. **Rollback copy.** Read the current config of the target dashboard and store it, timestamped
   with its hash, on the host. Keep the last N.
6. **Apply to the preview dashboard first** (`casaray-v3-preview`, a separate non-default
   dashboard). Then read it back and compare its parsed-config hash with the manifest.
7. **Health check** on the preview (section 4, preview acceptance).
8. **Promote to live** only if the manifest says `promote: live` and the conditions in section 4
   hold. Apply, read back, compare the hash. **Any mismatch: re-save the rollback copy at once.**
9. **Report.** Write the outcome (applied commit, hashes, pass or fail, the rollback hash) to a
   read-only status sensor and a notification to the owner. If the status sensor is exposed to the
   Home Assistant connector, an agent can read "did it deploy?", which it cannot today.

The script has a **dry-run mode** that prints what it would do and changes nothing. It is
installed in dry-run first.

## 4. When may a release go live without the owner

This is the standing approval the owner chose on 29/11 (TASK-035), written as conditions the
script and the agent can both check:

- all four V3 gates passed on the release tree (`build --check`, `validate_dashboard`,
  `tests/v3`, `ha_validate`);
- preview applied, read back and **accepted** (below);
- a rollback copy saved and the live read-back hash equals the manifest;
- automatic rollback is working (proved in the dry run and the first owner-approved promotions);
- **none of the stop-and-ask triggers applies:** a new custom card or resource, a new control or
  service call on a tile, an HVAC, alarm, lock or camera-privacy surface, an entity ID not verified
  against a fresh entity export, a failed preflight, or any theme or kiosk change.

**Preview acceptance is not defined yet. It is an open decision (D-2 below), and until the owner
approves a definition, no promotion to live is autonomous.**

## 5. Decisions the owner still has to make

These touch tokens, restarts and the live dashboard, so each is a major-risk choice with options.

### D-1. How does the host write the dashboard?

**Option 1 — Add-on using the Supervisor proxy (no long-lived token).**
An add-on with Home Assistant API access calls the core WebSocket API through the Supervisor.
- Pros: no stored token; storage-mode dashboard kept; no restart; read-back and rollback work.
- Cons: you need a small custom add-on built and installed; the add-on has broad API access while
  it runs; the exact add-on options must be confirmed against current Home Assistant docs first.

**Option 2 — A long-lived token held only on the host.**
The script runs in an SSH or shell add-on and calls the WebSocket API with a token you create.
- Pros: simplest to build; storage-mode kept; no restart.
- Cons: a long-lived token is admin-wide; it lives on the host forever until revoked; it must
  never be committed or given to an agent, so it is one more secret to look after.

**Option 3 — YAML mode: copy the file into `/config/dashboards/`.**
No API at all. `casaray-v3` is registered in `configuration.yaml` as a YAML dashboard.
- Pros: no token; the simplest rollback (copy the previous file back); git-native; it is what V2
  did; YAML dashboards cannot drift because they cannot be edited in the UI.
- Cons: edits `configuration.yaml`, which was lost once and is a lockout-risk file; needs one
  restart or reload; the live storage-mode `casaray-v3` has the same path and would have to be
  replaced (deleting a dashboard is protected); you can no longer edit it from the UI.

**Recommendation:** Option 1 if you are happy to run one small add-on; otherwise Option 2. Option 3
is the fallback if the recovery work restores `configuration.yaml` reliably first.

### D-2. What counts as "preview acceptance" when no agent can see a device?

**Option 1 — Host checks only** (read-back hash, loads through the API, resources present).
- Pros: fully automatic. Cons: proves the config saved, not that it renders on the wall iPad.

**Option 2 — Host checks plus a soak** (the preview sits for 24 hours with no new Lovelace or
frontend errors in the log).
- Pros: catches some runtime faults, still automatic. Cons: it still cannot see a missing tile or
  a layout fault.

**Option 3 — Host checks plus one tap from you** (a notification with Approve or Deny) for the
first few promotions, then Option 1 or 2.
- Pros: a human sees the iPad while trust is built. Cons: keeps you in the loop for those releases.

**Recommendation:** Option 3 for the first three promotions, then Option 2.

### D-3. What starts a run?

**Option 1 — Manual:** a button you press (or a command you run) after you see a release is ready.
- Pros: you control timing; lowest surprise. Cons: you are still the bottleneck.

**Option 2 — Poll the release ref on a schedule.**
- Pros: hands-off once trusted. Cons: a release lands whenever it lands, so keep it to a quiet
  window and keep the dry-run and preview stages.

**Recommendation:** Option 1 until the first live promotions have gone well, then Option 2 in a
fixed quiet window.

## 6. What you would install, once (all of it is yours to do)

1. The host script, reviewed by you, in dry-run mode.
2. Whatever D-1 needs (an add-on, or a token created and kept on the host only).
3. A separate non-default dashboard, `casaray-v3-preview`, created in the UI.
4. A read-only status sensor, and the choice of exposing it to the connector.
5. The trigger from D-3.

Nothing in this list is in the repository except the script and its tests. **No token, URL or host
address is ever committed.**

## 7. Failure modes

| Fault | What stops it |
|---|---|
| Bad dashboard config | Read-back mismatch, then automatic rollback |
| Missing card resource | Step 3 stops the run before anything is written |
| Tampered or out-of-order release | Fast-forward only, plus the manifest hashes |
| Script bug | Dry-run first; offline tests against a fake Home Assistant; owner review |
| Two agents release at once | One release ref, one open release candidate (`AGENTS.md`) |
| Disk full | Step 4 preflight |
| Kiosk-style lockout of the wall iPad | Theme and kiosk changes are never autonomous |
| Stale view on the wall iPad | Refresh the page; report it as a known step in the pack |

## 8. Rollout

| Stage | What happens | Who |
|---|---|---|
| S0 (now) | Hand paste with the deploy pack; settle TASK-027 | owner |
| S1 | Install the host script in dry-run, create the preview dashboard | owner |
| S2 | Agents promote to **preview** automatically | agents |
| S3 | Live promotions, each confirmed by the owner | owner and agents |
| S4 | Standing approval for routine upgrades (section 4) | agents, within the triggers |

## 9. Tests before install

Offline tests with a fake Home Assistant WebSocket server cover: fast-forward refusal, manifest
mismatch, missing resource, read-back mismatch with rollback, and dry-run making no write. They
live in the repository and run in CI. Nothing in them touches a real instance.
