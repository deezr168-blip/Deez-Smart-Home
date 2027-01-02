# CasaRay V3 shared workflow

[AGENTS.md](../../AGENTS.md) defines authority. The [task register](../project-tasks/TASK_REGISTER.md)
holds priorities, dependencies and owner decisions. The existing task pull
request holds the current owner and working state. Use those two records.

## Claim and hand off work

1. Fetch `feature/casaray-v3-build` and search open PRs for the task ID.
   Resume its branch if ownership has been handed over. Otherwise review
   the existing change or pick a distinct task whose prerequisites are met.
2. Claim work in that PR, or open one draft PR for an unclaimed task.
   Keep generated artifacts with the source changes that produced them.
3. Before handing off, commit and push the work and update that same PR.
   The receiving agent checks the branch head and dirty state before editing.
   Review can run in parallel. Only the named owner edits the task branch.
   If two claims appear, the first published claim stands unless both agents agree to transfer it.

Keep this block in the PR description and replace it as the task changes.

```text
Task / agent / phase: TASK-nnn / Codex or Claude / build, review, preview, or release
Branch / commit: <branch and full SHA>
Scope: <one sentence plus files or views>
Evidence: <passing and failing checks, preview path and hash if relevant>
Next action / blocker: <one concrete step or decision, with owner>
```

## Build and preview

Edit the V3 source, verify entity IDs, and regenerate the outputs. Run targeted
tests while iterating. Run the four integration gates on the final merge
candidate once and share the exact SHA and results in the PR. Reuse those results
when the tree is unchanged. Review tasks should report findings on the existing PR.

The CasaRay V3 validation workflow is proposed as the shared runner for those
gates. It checks relevant PR merge candidates, reports the tested tree SHA and
cancels superseded runs. The workflow has read-only repository access and
does not connect to Home Assistant. Rule-only edits keep using the existing
rule-consistency workflow.

The release candidate uses the build branch and TASK-029. Only one agent
operates on a given preview or live dashboard during a release. Claim that
step in the release PR before writing and hand it off there after a fresh read.

For an eligible preview under AGENTS.md, record the target URL path and
candidate commit, read the full stored configuration, and keep a private copy
and its Home Assistant configuration hash. Use the current hash as the write
precondition where supported. If the hash changes, read again and resolve
the concurrent change before saving. Apply the generated candidate to the
preview and read the full config back to verify the version. Record the
before and after hashes in the release PR. Keep dashboard snapshots and MCP
credentials out of Git.

Record device acceptance separately. Check Home and navigation on the wall
iPad and a phone, plus every changed view and custom card. Check labels,
missing-data states, and that expected views open without error. Use read-only
inspection for device controls unless the owner separately authorizes a test.

## Promote and recover

> **Home Command (`casaray-v3`) was terminated on 02/01/2027.** There is no live test board to promote to
> until the owner names one. See the [registry](../DASHBOARD_REGISTRY.md).

Here "live" means `casaray-v3`, which is Home Command, the live test environment. Releases to
Atlas, Halo and Casa are production: follow the
[dashboard development workflow](../DEVELOPMENT_WORKFLOW.md), and get the owner's approval for each.

TASK-034 specifies the live write path and TASK-035 scopes standing approval.
MCP supports read-back today. Until the owner adopts an eligible automated
path and accepts the preview criteria, live promotion follows the existing
owner-approved procedure. The coverage gaps identified by TASK-037 still
hold the current candidate.

The release record needs the exact candidate SHA, affected dashboard path,
preview acceptance, live baseline hash, expected applied hash, and release
operator. Before a live write, confirm the target path and current baseline
again. After applying, read back the stored config and record the observed
hash. If validation fails after a write, restore the saved baseline using
the observed current hash as a precondition. Read back and confirm the
baseline hash. If a concurrent edit is detected, stop and reconcile it with
the other operator before restoring.

Use `stored config verified` and `device acceptance verified` as separate
status fields. A successful write is evidence of the first only after read-back.
