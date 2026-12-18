# Person Tracker Card: ready for Atlas and Halo (V3-048)

**Not applied.** Atlas (`halo-preview-pc`) and Halo (`halo-preview-ipad`) are stored only in Home
Assistant, so adding this is a live, Tier 3 change that needs the owner's yes for the named board.
Casa (`halo-preview-iphone`) is maintained by Dot and is left alone.

This is the same card the Home Command build uses (`scripts/v3/components.py`, `person_tracker`).
Add one per person, after the board's own Who's home readings, with a short note that names the card.

```yaml
type: custom:person-tracker-card
entity: person.raymond          # then person.vinh_du, person.ai_q_huang
layout: classic
tap_action:
  action: more-info
state:
  - {value: home, name: Home}
  - {value: not_home, name: Away}
  - {value: unknown, name: No data}
  - {value: unavailable, name: Offline}
grid_options:
  columns: 6
  rows: auto
```

State words for the board's second language, from the V3 catalogues:

| State | English | Cantonese (Atlas EN/YUE) | Simplified Chinese (Halo) |
|---|---|---|---|
| home | Home | 喺屋企 | 在家 |
| not_home | Away | 出咗街 | 外出 |
| unknown | No data | 冇數據 | 无数据 |
| unavailable | Offline | 離線 | 离线 |

Each board's language switch and pinyin style is its own, so the second-language copy is shown with that
board's visibility condition when it is applied. Check after applying: three cards, Raymond at home,
Vinh and Ai Q reading No data while their phones are not reporting (18/12/26).
