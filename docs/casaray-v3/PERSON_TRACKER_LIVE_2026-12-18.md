# Person Tracker Card: live on four boards (V3-048)

**Applied 18/12/26, about 22:30 Melbourne,** after the owner answered "4 boards - CasaRay, Halo, Atlas,
Solstice". Applied through the Home Assistant frontend in the owner's own Chrome (`lovelace/config/save`),
one board at a time. Each board was read fresh immediately before its save, because other tasks were
editing the same boards that evening, and read back after. Casa (`halo-preview-iphone`, Dot's) was not
touched. Person Tracker Card 1.4.21 was already installed through HACS; no HACS or setting was changed.

First placed on each board's People page (before-hashes: Solstice whole `f1c1bb72a8d14327`, People
`09b68e10ca1cb66c`; Atlas whole `3a4099c11a84ea5f`, People `eb3dc3f2f8415079`; Halo whole `e9af23a64f292bfe`,
People `1dafeef4bff2fb97`; Living House whole `cb6ab6c01db49bf3`).

**Moved to Home, 18/12/26 about 22:50 Melbourne,** after the owner asked "Move the person tracker to the home
page aka overall page". The People-page sections were removed (each People page is back to its original
content) and the cards now sit on each board's Home page:

| Board (sidebar name) | Path | Where it sits on Home |
|---|---|---|
| Solstice (was Home Command) | `casaray-v3` | Main column, after the solar, grid and bin row and before the nav buttons (index 4): a label in the board's own "03 / PEOPLE" style, then three cards across, each in the light card style (`#fffaf0`, border `#ded7c7`). Whole config before the move `492868101668a43a` (other tasks had saved since the first pass). |
| Atlas PC | `halo-preview-pc` | Home stack, after the two-column grid (index 3): a "03 / PEOPLE" label, then three cards across. |
| Halo · iPad | `halo-preview-ipad` | Home section, just before the navbar: a heading, then three full-width cards. |
| CasaRay · Living House | `casaray-living-house` | The Home panel is now a vertical stack: the house card first, three cards across under it. The separate People page was removed; the Laundry page added by another task stays. |

## What each card holds

Solstice, Atlas and Living House use a three-across grid; Halo keeps `grid_options` full width.

```yaml
type: custom:person-tracker-card
entity: person.raymond          # then person.vinh_du, person.ai_q_huang
layout: compact                 # Classic drew 330 px with an empty middle (no person pictures)
tap_action:
  action: more-info
state:
  - {value: home, name: Home}
  - {value: not_home, name: Away}
  - {value: unknown, name: No data}
  - {value: unavailable, name: Offline}
grid_options:
  columns: 12
  rows: auto
```

| Board | Heading | State words (home / away / unknown / unavailable) |
|---|---|---|
| Solstice | 人物追蹤 · Person tracker | 喺屋企 Home / 出咗街 Away / 冇數據 No data / 離線 Offline |
| Atlas | 人员追踪 · Rényuán zhuīzōng · Person tracker | 在家 Home / 外出 Away / 无数据 No data / 离线 Offline |
| Halo | Person tracker, then 人员追踪 rényuán zhuīzōng | as Atlas |
| Living House | Person tracker | Home / Away / No data / Offline |

Each heading follows the style the board's own People headings already use.

## Checked after saving

- Each board read back with the section in place, and the People page with that section removed hashed the
  same as before the save, so nothing else on the page changed.
- Each page drew three cards, 115 px high, with no error card from this change: Raymond Home, Vinh Du and
  Ai Q Huang No data (their phones are not reporting).
- Solstice's People page already showed eight "Entity not found" tiles under Device status before this
  change; they are not from this card.

## Undo

Remove the cards whose type is `custom:person-tracker-card` (and the label or heading placed with them) from
the Home page of `casaray-v3`, `halo-preview-pc` and `halo-preview-ipad`. On `casaray-living-house`, set the
Home panel's single card back to the `custom:living-house-card` that is now the first card of its stack.
Nothing else on those pages was changed by this move.
