# Room comfort card (Temperature & Humidity Card)

`custom:temperature-humidity-card` shows one room's temperature, with humidity when the room has a
humidity sensor, on a circular gauge. Under it are the last 24 hours' lowest and highest readings with a
small trend line, and a state label: Cold, Warm, Dry, Humid or the unavailable label. It reads sensors
only and has no controls.

Added 18/12/26 at the owner's request ("Swap out the temp and humidity cards for these in every
room", with a picture of the card). The card is **already installed through HACS** on the instance
(resource `/local/community/temperature-humidity-card/temperature-humidity-card.js`, checked live on
18/12/26), so nothing needs adding. An earlier draft built a copy of the card in this repo; the owner
chose the installed card instead ("Switch to installed card", 18/12/26) and that copy was removed.
Decision: `design/casaray-v3/DECISIONS.md` V3-049.

- **Unavailable readings:** an unavailable temperature reads "—°C" with the unavailable label (tested
  live 18/12/26). It is never drawn as a number.
- **Language:** the title and the five state labels are set per language. "Humidity", "Min" and "Max"
  are drawn by the card itself and stay in English.
- **Size:** the card defaults to 12 columns and needs at least 6.

## Where it is used

| Board | Rooms | State |
|---|---|---|
| Home Command (`casaray-v3`, in this repo) | Living room, Parents' room, Dining | Generated in all four languages; not deployed from here |
| Solstice (live `casaray-v3`) | Parents' room | Live since 18/12/26 (bilingual labels) |
| Halo · iPad (`halo-preview-ipad`) | Ray's room, Parents' room | Live since 18/12/26 (EN/ZH by `input_boolean.halo_ipad_chinese`) |
| Atlas PC (`halo-preview-pc`) | Ray's room, Parents' room | Live since 18/12/26, top of Room controls (EN/ZH by `input_boolean.halo_pc_chinese`) |
| CasaRay · Living House | — | Unchanged: its readings are inside the house map card |
| Casa iPhone (`halo-preview-iphone`) | — | Left unchanged on purpose: another agent owns it |

Rooms not given the card in Home Command, and why:

- **Ray's room:** Home Command has no temperature card there. The FP300 sensor
  (`sensor.aqara_presence_multisensor_fp300_temperature` / `_humidity`) reads live and is used on Halo
  and Atlas, but it is not yet in Home Command's verified list.
- **Kitchen:** its temperature and humidity are the fridge's, not the room's.
- **Climate:** not a room; its page already shows each air-con's own reading.
- **Master bedroom Hue sensor:** listed in `src/casaray_v3/absent_entities.yaml` (no data).

## Snippet

```yaml
type: custom:temperature-humidity-card
title: Parents' room
icon: mdi:bed-king-outline
temperature_entity: sensor.bedroom_motion_sensor_temperature
humidity_entity: sensor.bedroom_motion_sensor_humidity
cold_label: Cold
warm_label: Warm
dry_label: Dry
humid_label: Humid
unavailable_label: Unavailable
grid_options: {columns: 12, rows: auto}
```

## Options used

These are the card's own editor fields. Others the card offers (thresholds, gauge range, history hours,
battery entity, colours) are left at the card's defaults: gauge 5–35 °C, cold below 16, warm above 26,
dry below 35 %, humid above 65 %, 24 hours of history.

| Option | Meaning |
|---|---|
| `title`, `icon` | Header |
| `temperature_entity` | Temperature sensor (required) |
| `humidity_entity` | Humidity sensor (optional) |
| `cold_label`, `warm_label`, `dry_label`, `humid_label`, `unavailable_label` | State words, per language |

## Rolling back the live boards

Before the 18/12/26 edits, a copy of each live board's configuration was saved in Chrome on the owner's
PC (IndexedDB `casaray-rollback`, store `copies`, keys `<url_path>@2026-12-18-comfort-card`). The copies
are not in this repository.
