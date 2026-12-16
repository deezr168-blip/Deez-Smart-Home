# Changelog

Changes to the dashboard framework, the rules and production releases. Newest first.

This file starts on 17/12/2026. Earlier history is in `design/casaray-v3/DECISIONS.md` (V3),
`docs/project-tasks/DECISION_HISTORY.md` (owner decisions) and `DASHBOARD_PROGRESS.md` (V2).

**Before modifying a dashboard, determine whether the requested change concerns shared framework
functionality or an individual dashboard's visual identity.**

## 17/12/2026

### [DOCS] Atlas-led shared framework and independent visual identities

Documentation and rules only. No live dashboard was changed. Decision record: V3-036.

**Added**

- Official names and platforms: Atlas (PC), Halo (iPad), Casa (iPhone), and Home Command for live
  testing. See the [registry](docs/DASHBOARD_REGISTRY.md).
- Atlas as the authority for structure, with lists of what is shared and what is independent. See the
  [architecture](docs/DASHBOARD_ARCHITECTURE.md).
- Rules for keeping each look separate, and responsive layout standards. See the
  [design standards](docs/DESIGN_STANDARDS.md).
- The Home Command testing steps, production approval, cross-platform regression checks, change
  labels and commit conventions. See the [development workflow](docs/DEVELOPMENT_WORKFLOW.md).
- `AGENTS.md` section 11 and a matching section in `CLAUDE.md`, so every agent reads the rules.

**Changed**

- Every deployment to Atlas, Halo or Casa now needs the owner's approval. The standing approval for
  routine upgrades covers Home Command only.
- The V3 design rules no longer put the iPad first for structure or let each device set its own
  hierarchy.

**Known gaps**

- The live dashboards do not meet every rule yet. The registry lists eight gaps, including navigation
  position, the bills pages and the shared theme.
