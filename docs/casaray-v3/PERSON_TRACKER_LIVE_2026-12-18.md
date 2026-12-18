# Person Tracker Card: live on four boards (V3-048)

**Applied 18/12/26, about 22:30 Melbourne,** after the owner answered "4 boards - CasaRay, Halo, Atlas,
Solstice". Applied through the Home Assistant frontend in the owner's own Chrome (`lovelace/config/save`),
one board at a time. Each board was read fresh immediately before its save, because other tasks were
editing the same boards that evening, and read back after. Casa (`halo-preview-iphone`, Dot's) was not
touched. Person Tracker Card 1.4.21 was already installed through HACS; no HACS or setting was changed.

| Board (sidebar name) | Path | What was added | Before (config SHA-256, first 16) |
|---|---|---|---|
| Solstice (was Home Command) | `casaray-v3` | One section on People, before the summary row (index 5 of 10) | whole `f1c1bb72a8d14327`, People `09b68e10ca1cb66c` |
| Atlas PC | `halo-preview-pc` | One section on People, before the closing note (index 2 of 4) | whole `3a4099c11a84ea5f`, People `eb3dc3f2f8415079` |
| Halo · iPad | `halo-preview-ipad` | One section on People, before the navbar (index 3 of 5) | whole `e9af23a64f292bfe`, People `1dafeef4bff2fb97` |
| CasaRay · Living House | `casaray-living-house` | A second page, People (`/casaray-living-house/people`); its panel Home page is unchanged | whole `cb6ab6c01db49bf3` |

The Living House board was one panel page holding only `custom:living-house-card`, which cannot share the
page, so the cards went on a page of their own. Home Assistant now shows two tabs at the top of that board.

## What each section holds

A heading, the three cards and a note, in a `column_span: 2` section: two cards across on the wall, one
across on a phone.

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

Remove the section whose cards are `custom:person-tracker-card` from the People page of `casaray-v3`,
`halo-preview-pc` and `halo-preview-ipad`, and remove the `people` page from `casaray-living-house`. The
page then hashes back to the "Before" value above.
