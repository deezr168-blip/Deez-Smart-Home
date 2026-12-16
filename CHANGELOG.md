# Changelog

Changes to the dashboard framework, the rules and production releases. Newest first.

This file starts on 17/12/2026. Earlier history is in `design/casaray-v3/DECISIONS.md` (V3),
`docs/project-tasks/DECISION_HISTORY.md` (owner decisions) and `DASHBOARD_PROGRESS.md` (V2).

**Before modifying a dashboard, determine whether the requested change concerns shared framework
functionality or an individual dashboard's visual identity.**

## 17/12/2026

### [CASA] Casa v4: slide-out menu, photo-led Home, Parents' room and Kitchen

Decision record: V3-042. Changed on the `casa-v4` preview only.

- Replaced the icon strip with a menu that slides out from the left. It lists Atlas's boards in
  Atlas's order.
- Home now shows the cards in the owner's Casa photos (exception E3 in the registry).
- Added the Parents' room and the Kitchen. They use only controls the live iPhone dashboard already has.
- Checked at 390 × 844 in both languages: nothing cut off, no sideways scrolling, no error cards. The
  stored copy matched the build. Not yet checked on the iPhone itself.
- Found gap G10: Home and Bills read different gas bill switches on the live dashboards. Not fixed.
- Atlas, Halo, Casa and Home Command: not affected, stored configuration identical before and after.

### [CASA] Casa confirmed, its design source recorded, and Casa v4 started

Decision record: V3-041.

- The owner confirmed that Casa is the iPhone dashboard, `halo-preview-iphone`, and supplied the
  photos its look must follow.
- Added `casa-v4` to Home Assistant as a separate, administrator-only preview with Home, Rooms and
  Living room. The stored copy matched the build, and it was checked at 390 × 844 in both languages:
  nothing cut off, no sideways scrolling, no error cards. Not yet checked on the iPhone itself.
- Deleted `casaray-v3-next` from Home Assistant at the owner's request, after a checked backup.
- Atlas: not affected, not opened for writing. Halo: not affected, not opened for writing. Casa: not
  affected, stored configuration identical before and after. Home Command: not affected, stored
  configuration identical after the deletion.

### [DOCS] Atlas-led shared framework and independent visual identities

Documentation and rules only. No live dashboard was changed. Decision record: V3-040.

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

- The live dashboards do not meet every rule yet. The registry lists nine gaps, including navigation
  position, the bills pages and the shared theme.
