# CasaRay comfort card

`custom:casaray-comfort-card` shows one room's temperature, with humidity when the room has a
humidity sensor, on a circular gauge. Under it are today's lowest and highest readings with a small
trend line, and a chip that says Cold, Warm, Dry, Humid, a mix of two, or Unavailable. A comfortable
room shows no chip. It reads sensors only and has no controls.

Added 18/12/26 at the owner's request ("Swap out the temp and humidity cards for these in every
room", with a picture of a "Temperature & Humidity Card"). No published card matching that picture
was found (searched HACS and GitHub on 18/12/26), so this card is built in the repository.
Decision: `design/casaray-v3/DECISIONS.md` V3-048.

- **File:** `src/casaray_v3/cards/casaray-comfort-card.js` (no dependencies, no build step).
- **Tests:** `node tests/v3/comfort_card_test.js` (also run by `tests/v3/test_comfort_card_v3_048.py`).
- **Honesty:** an unavailable, unknown or non-numeric reading is never drawn as a number. The gauge
  goes grey, the value reads "—" and the chip says Unavailable. Humidity that is missing reads
  "No data". Min and max come only from readings Home Assistant recorded since midnight, and read
  "—" when there are none.

## Installing it (owner step, Tier 3)

Nothing here has been installed. Until these two steps are done, the comfort bands show
"Custom element doesn't exist" and the readings in each page's top strip keep working.

1. Copy `src/casaray_v3/cards/casaray-comfort-card.js` to `/config/www/casaray-comfort-card.js`.
2. Settings → Dashboards → ⋮ → Resources → Add resource: URL `/local/casaray-comfort-card.js?v=1.0.0`,
   type **JavaScript module**. Reload the browser (on the wall iPad, pull to refresh).

Bump the `?v=` number when the file changes, so the iPad and iPhone fetch the new copy.

## Where it is used

| Board | Rooms | State |
|---|---|---|
| Home Command (`casaray-v3`, in this repo) | Living room, Parents' room, Dining | Generated in all four languages; not deployed |
| Atlas, Halo, Casa v4 | — | Stored only in Home Assistant, so not changed from here. Snippets below |
| Casa iPhone (`halo-preview-iphone`) | — | Left unchanged on purpose: another agent owns it |

Rooms not given the card in Home Command, and why:

- **Ray's room:** Home Command has no temperature card there. The FP300 sensor
  (`sensor.aqara_presence_multisensor_fp300_temperature` / `_humidity`) reads live, but its IDs are only
  in `docs/live/entity_ids_2026-11-29.txt`, not yet in the verified list. Confirm them first.
- **Kitchen:** its temperature and humidity are the fridge's, not the room's.
- **Climate:** not a room; its page already shows each air-con's own reading.
- **Master bedroom Hue sensor:** listed in `src/casaray_v3/absent_entities.yaml` (no data).

## Snippets for boards kept in Home Assistant

Paste into the room's section in the raw configuration editor, in place of its temperature and
humidity tiles. Entity IDs are the ones Home Command uses, checked against
`docs/live/states_export_2026-09-05.txt`. Check each reads live before saving.

```yaml
# Living room (English board)
type: custom:casaray-comfort-card
name: Living room
icon: mdi:sofa-outline
temperature: sensor.living_room_living_hue_hue_sensor_temperature
```

```yaml
# Parents' room (English board)
type: custom:casaray-comfort-card
name: Parents' room
icon: mdi:bed-king-outline
temperature: sensor.bedroom_motion_sensor_temperature
humidity: sensor.bedroom_motion_sensor_humidity
```

```yaml
# Dining (English board)
type: custom:casaray-comfort-card
name: Dining
icon: mdi:table-chair
temperature: sensor.living_room_living_room_temperature
```

For a board with a language switch, add the second language. Halo's switch is
`input_boolean.halo_ipad_chinese` according to `src/halo/README.md`; it is not in the September export,
so confirm it live first. Simplified Chinese example:

```yaml
language_entity: input_boolean.halo_ipad_chinese
name_on: 客厅
labels_on: {cold: 冷, warm: 热, dry: 干燥, humid: 潮湿, unavailable: 离线, humidity: 湿度,
            min: 最低, max: 最高, no_data: 无数据}
```

For a Cantonese board (Atlas's EN/YUE switch), use Home Command's `yue` words: 凍, 熱, 乾, 潮濕,
離線, 最低, 最高.

## Options

| Option | Default | Meaning |
|---|---|---|
| `temperature` | required | Temperature sensor |
| `humidity` | none | Humidity sensor |
| `name`, `icon` | sensor name, `mdi:thermometer` | Header |
| `thresholds` | `{cold: 18, warm: 26, dry: 35, humid: 65}` | Below cold / above warm, below dry / above humid |
| `gauge` | `{min: 10, max: 35}` | Range of the arc |
| `show_trend` | `true` | Today's trend line |
| `labels`, `colors` | English, calm palette | Any subset |
| `language_entity`, `name_on`, `labels_on` | none | Second language while the entity is `on` |
