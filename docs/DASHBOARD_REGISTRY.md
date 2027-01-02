# Dashboard registry

## Active mappings — verified 2 January 2027

| Board | Platform | Home Assistant path | Role |
|---|---|---|---|
| **CasaRay PC** | PC | `casa-v4` | Live, stored in Home Assistant; 45 views at the baseline |
| **CasaRay iPad** | iPad | `casaray-ipad` | Separate live board; 45 views at the baseline |
| **CasaRay · Living House** | Cross-device | `casaray-living-house` | Separate board; work paused |

## Terminated dashboards — 2 January 2027

Deleted from Home Assistant at the owner's request ("Remove atlas ledger/ atlas pc", "Delete them",
"And solstice"). Do not recreate them, link to them or write to their paths.

| Board | Former path | Views when deleted | Rollback copy (hidden, admin-only) |
|---|---|---|---|
| **Atlas PC** | `halo-preview-pc` | 46 | `rollback-deleted-halo-preview-pc-2027-01-02` |
| **Atlas Ledger** | `atlas-ledger` | 3 | `rollback-deleted-atlas-ledger-2027-01-02` |
| **Solstice** (Home Command) | `casaray-v3` | 61 | `rollback-deleted-casaray-v3-2027-01-02` |

Each copy was read back identical before the delete. Just before it, the house's default dashboard was
`casa-v4` and no remaining board (rollback copies not checked) linked to any of the three. Anything below
that describes these boards as live is history. The generated V3 files in `dashboards/casaray_v3*` stay
in the repository, but no live board uses them.

The two live CasaRay configurations are authoritative as-is. The private GitHub layout exports
are a reference, not deployable or restorable configurations. GitHub alignment must not change
Home Assistant. Read the exact board path before any approved live edit. See [AGENTS.md](../AGENTS.md)
for approval rules. PR #93 is deferred; keep the live bin calendar and reminders unchanged.

## Earlier Atlas / Halo / Casa framework — historical

The notes below describe the earlier framework, not the source of truth for the active CasaRay boards.
Atlas used `halo-preview-pc`; Halo used `halo-preview-ipad`. On 18 December 2026 `casa-v4` was used
for Casa iPhone; **it now serves CasaRay PC**. Do not infer a current iPhone write target from
the older slug, historical exceptions or readbacks.

### Who maintains what

The working split recorded in the dashboard handoff is Codex for Atlas, and Claude for Halo and
Casa. Home Command has no single maintainer on record. Claim a dashboard in the coordination log
before writing to it.

### What is in Git

- **Atlas, Halo and Casa are not in this repository.** They are stored in Home Assistant, and
  their exports are kept privately because they contain household data.
- **Home Command** is generated here as `dashboards/casaray_v3.yaml`, but the live copy has been
  edited directly since. Some of its pages exist only in Home Assistant, so pasting the generated
  file over it would erase them (see the [deploy pack](casaray-v3/DEPLOY_PACK_2026-12-15.md)).
- So a merge into any branch changes nothing on the household's screens.

## Known gaps between the rules and what is live

These are the differences on record when the rules were set. They are listed so nobody reports
the dashboards as aligned when they are not. Closing one on Atlas, Halo or Casa is a production
change and needs approval.

| # | Gap | What the records show | What it needs |
|---|---|---|---|
| G1 | Home Command is not yet isolated (closed 02/01/2027: the board was terminated) | On 14/12/2026 the owner approved a production cutover that put the Atlas boards on Home Command. The 17/12/2026 rule makes it the test environment instead | Owner to confirm that no household device still uses it every day. On 17/12/2026 it was still Home Assistant's default dashboard for the whole house, and five other dashboards linked to it, so its path must not be renamed or removed |
| G6 | Second language | Each dashboard has its own switch. Atlas's is labelled EN/YUE (Cantonese). Halo and Casa use Simplified Chinese with pinyin | Owner to confirm whether this should be the same everywhere |
| G7 | Visual independence | All three use the same `CasaRay V3` and `CasaRay` themes, and Casa began as a port of Halo. See [design standards](DESIGN_STANDARDS.md) | Separate styling before either look changes |
| G10 | Unpaid bills on two old pages | `sensor.bills_unpaid_count` has been unavailable since 12/12/2026, so no unpaid bill could show. The four Home boards were fixed on 17/12/2026 and now count the same six paid switches as the Bills boards. Home Command's older `v2-home` page and the hidden `home-command-preview` dashboard still read the dead sensor | Same fix on those two pages, or retire them |

G2 (menu position), G3 (menu contents) and G5 (Scenes page) were closed on 17/12/2026 for Halo and Casa.
G4 (bills) and G9 (Casa Home cards) were closed by the owner the same day, as exceptions E4 and E3. How
each was checked is in the [changelog](../CHANGELOG.md).

## Owner exceptions

An exception here is deliberate, not drift. Do not "fix" it during a sync.

| # | Dashboard | Exception | Date |
|---|---|---|---|
| E1 | Halo, Casa | No Cameras buttons on the room boards | 09/12/2026 |
| E2 | All | The language a device is set to is the owner's choice. If you switch it for a check, put it back | 17/12/2026 |
| E3 | Casa | Casa's Home shows the cards in the owner's Casa design photos, in the photos' order, not Atlas's card list. The menu still lists Atlas's boards in Atlas's order | 17/12/2026 |
| E4 | Halo, Casa | Bills stay as 11 pages inside each board, with their own small bills menu. "Bills" sits in the main menu where Atlas has "Atlas Ledger". Atlas Ledger's bill list runs only on the owner's PC, so an iPad or iPhone cannot open it | 17/12/2026 |

## Not part of the four

- `casaray-v2` and `deez-smart-home` are frozen: reference and recovery only (AGENTS.md section 1).
- **`casa-v4` became Casa on 18/12/2026**, at the owner's request. It keeps its own Home and six room
  pages, and now also holds the 36 other pages that used to live only on `halo-preview-iphone` (Bills and
  its sub-pages, Cameras, Security, Energy and the rest), so none of its links leave the board. Sidebar
  name "Casa · iPhone", phone icon. The old board, `halo-preview-iphone`, was deleted on 18/12/2026 with
  the owner's yes ("Delete it now"). Rollback copies:
  `rollback-casa-v4-18-12` and `rollback-casa-iphone-18-12` (hidden, admin-only).
  The 36 carried-over pages were restyled to the `casa-v4` look on 18/12/2026; rollback copy of the
  board just before that: `rollback-casa-iphone-restyle-18-12` (hidden, admin-only).
  On 19/12/2026 Casa got the owner's mock-up layout for wide screens (sidebar and multi-column grid from
  800px, phone layout unchanged) with `scripts/casa_v4_mockup_layout.js`; rollback copy of the board just
  before that: `rollback-casa-v4-mockup-19-12` (hidden, admin-only). Casa now holds no links into any other
  board.
- `casaray-v3-next`, the side-by-side copy from the 15/12/2026 deploy pack, was deleted from Home
  Assistant on 17/12/2026 at the owner's request. A private backup was checked first. The deploy
  pack still describes it.
- `casaray-atlas-review` and `home-command-preview` are hidden, administrator-only test dashboards.
- The release rehearsal and mockup preview dashboards were retired on 12/12/2026. Older documents
  still mention them.
- **Terminated 02/01/2027:** Atlas Ledger. Before that: Atlas Ledger (`atlas-ledger`) and the family safety dashboards are separate dashboards. Since 19/12/2026
  Atlas Ledger holds its own Water and Subscriptions bills pages and links to no other board; its bill buttons
  open the Windows Bill Inbox app on the owner's PC. Rollback copy: `rollback-own-pages-atlas-ledger-19-12`.
- **CasaRay · Living House** (`casaray-living-house`) holds its own copies of the 18 Atlas pages its house card
  opens (since 19/12/2026) and links to no other board. Rollback copy: `rollback-own-pages-living-house-19-12`.
- **Solstice Room Preview** (`solstice-room-preview`, sidebar "Solstice Room QA"; no longer in Home Assistant
  when read on 02/01/2027, removed before this change) was a preview board of copied
  Parents' room and weather pages. Since 19/12/2026 its menus list only its own pages and it links to no other
  board. Rollback copy: `rollback-own-pages-solstice-room-preview-19-12`.
- `navbar-card-templates` is navbar-card's shared template store, hidden, not a board; do not delete it. Its one
  template is unused and has no routes into any board since 19/12/2026. Rollback copy:
  `rollback-own-pages-navbar-card-templates-19-12`.

## Keeping this file true

Update it in the same pull request as any change to a name, path, role, gap or exception. When a
gap closes, move it to [CHANGELOG.md](../CHANGELOG.md) with the date and how it was checked.
