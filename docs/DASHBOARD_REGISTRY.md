# Dashboard registry

The official list of CasaRay dashboards: what each one is called, where it lives and what
role it plays. Owner rule, 17/12/2026. The rules themselves are in
[AGENTS.md](../AGENTS.md) section 11.

## The four dashboards

| Name | Platform | Environment | Framework role | Visual identity | Home Assistant path |
|---|---|---|---|---|---|
| **Atlas** | PC | Production | Master reference | Independent | `halo-preview-pc` |
| **Halo** | iPad | Production | Inherits Atlas structure | Independent | `halo-preview-ipad` |
| **Casa** | iPhone | Production | Inherits Atlas structure | Independent | `halo-preview-iphone` |
| **Home Command** | Cross-device | Live test / development | Experimental | Undecided | `casaray-v3` |

Deploying to Atlas, Halo or Casa needs the owner's approval. So does moving anything from
Home Command into production.

**The paths do not match the names.** `halo-preview-pc` is Atlas, not Halo, and
`halo-preview-iphone` is Casa. Check this table before every write. Renaming a path breaks every
link inside that dashboard, so it is a separate piece of work that needs the owner's approval.

### How sure each mapping is

The first version came from the coordination log, the dashboard handoff and stored-configuration
backups dated 08/12 to 17/12/2026. The Casa row, the Home Command links in G1 and the list of other
dashboards were checked in live Home Assistant on 17/12/2026.

| Name | Evidence |
|---|---|
| Atlas | Log entries named `atlas-pc-*` from 14/12 and 15/12/2026 all target `halo-preview-pc` |
| Halo | Stored title on 16/12/2026 was "Halo · iPad" |
| Casa | Confirmed by the owner on 17/12/2026. Its stored title still says "Halo · iPhone" (G8) |
| Home Command | Stored title on 14/12/2026 was "Home Command" |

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
| G1 | Home Command is not yet isolated | On 14/12/2026 the owner approved a production cutover that put the Atlas boards on Home Command. The 17/12/2026 rule makes it the test environment instead | Owner to confirm that no household device still uses it every day. On 17/12/2026 it was still Home Assistant's default dashboard for the whole house, and five other dashboards linked to it, so its path must not be renamed or removed |
| G2 | Navigation position | Atlas Home has a left-side menu. Halo and Casa have a button menu under each board | A framework change on Halo and Casa. Casa v4 has a menu that slides out from the left (owner's choice, 17/12/2026) |
| G3 | Navigation contents | Atlas lists Rooms, Cameras and Rate comparison. The Halo and Casa board menus list Security and leave those three out | Agree one list, with Atlas as the reference |
| G4 | Bills | Atlas opens a separate "Atlas Ledger" dashboard. Halo and Casa keep 11 bills pages of their own | Owner to choose which model is the framework |
| G5 | Scenes page | Atlas has one. Halo and Casa had none on 16/12/2026 | Assess for Halo and Casa |
| G6 | Second language | Each dashboard has its own switch. Atlas's is labelled EN/YUE (Cantonese). Halo and Casa use Simplified Chinese with pinyin | Owner to confirm whether this should be the same everywhere |
| G7 | Visual independence | All three use the same `CasaRay V3` and `CasaRay` themes, and Casa began as a port of Halo. See [design standards](DESIGN_STANDARDS.md) | Separate styling before either look changes |
| G8 | Names | The stored titles above still say Halo on the iPhone | Rename the title only, with approval |
| G10 | Unpaid bills on two old pages | `sensor.bills_unpaid_count` has been unavailable since 12/12/2026, so no unpaid bill could show. The four Home boards were fixed on 17/12/2026 and now count the same six paid switches as the Bills boards. Home Command's older `v2-home` page and the hidden `home-command-preview` dashboard still read the dead sensor | Same fix on those two pages, or retire them |

G9 (Casa Home cards) was closed by the owner on 17/12/2026. It is now exception E3.

## Owner exceptions

An exception here is deliberate, not drift. Do not "fix" it during a sync.

| # | Dashboard | Exception | Date |
|---|---|---|---|
| E1 | Halo, Casa | No Cameras buttons on the room boards | 09/12/2026 |
| E2 | All | The language a device is set to is the owner's choice. If you switch it for a check, put it back | 17/12/2026 |
| E3 | Casa | Casa's Home shows the cards in the owner's Casa design photos, in the photos' order, not Atlas's card list. The menu still lists Atlas's boards in Atlas's order | 17/12/2026 |

## Not part of the four

- `casaray-v2` and `deez-smart-home` are frozen: reference and recovery only (AGENTS.md section 1).
- **`casa-v4` is the next version of Casa, in preview.** The owner asked for it on 17/12/2026. It is a
  separate dashboard, visible to administrators only, with Home, Rooms, Living room, Parents' room,
  Kitchen, Ray's room and Dining built so far. Its menu follows Atlas's board order, and boards not
  built yet open on `halo-preview-iphone`. Casa stays `halo-preview-iphone` until the owner approves
  the change-over. The two share one language switch. Like the other three, its configuration is
  kept privately, not here.
- `casaray-v3-next`, the side-by-side copy from the 15/12/2026 deploy pack, was deleted from Home
  Assistant on 17/12/2026 at the owner's request. A private backup was checked first. The deploy
  pack still describes it.
- `casaray-atlas-review` and `home-command-preview` are hidden, administrator-only test dashboards.
- The release rehearsal and mockup preview dashboards were retired on 12/12/2026. Older documents
  still mention them.
- Atlas Ledger and the family safety dashboards are separate dashboards that the four link to.

## Keeping this file true

Update it in the same pull request as any change to a name, path, role, gap or exception. When a
gap closes, move it to [CHANGELOG.md](../CHANGELOG.md) with the date and how it was checked.
