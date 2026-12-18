# Atlas broken-card audit, 18/12/2026

**Board:** Atlas PC, Home Assistant path `halo-preview-pc` (check the [registry](../DASHBOARD_REGISTRY.md):
the path says "halo" but this is Atlas).
**Asked for by:** the owner, 18/12/2026, replying "You pick" to a list of Atlas upgrades. The pick was
"fix every Atlas card that shows Entity not found, No data, unavailable or a dead link".
**Task:** TASK-047. **Status: audit done, nothing written to Atlas.** Every change below is a
production edit to Atlas (Tier 3, `AGENTS.md` section 4) and waits for the owner's yes.

## How it was checked

Read-only, in the owner's signed-in Chrome on his PC, 18/12/2026 about 00:00 to 00:30 Melbourne.

1. Stored config read with `lovelace/config` (`halo-preview-pc`): 41 pages (views), about 2,650
   cards, config SHA-256 first 16 `56efed29a4c0c123`. Read twice, same hash both times.
2. Every `domain.object_id` string in the config (tile entities, conditions, Jinja and button-card
   templates) checked against the live state list and the entity registry: 303 distinct IDs.
3. Each of the 41 pages opened in turn and the drawn page searched for "Entity not found",
   "Configuration warning/error", "Custom element doesn't exist" and "No data".
4. All 17 custom card types used are loaded. All 29 `navigation_path` links resolve to an Atlas page
   or an existing dashboard. No dead links.

Nothing was saved, no device was touched, and the language switch was left as found (E2).

## What is broken

### A. Cards that show "Entity not found" (5 cards on 4 visible pages, plus 1 hidden page)

| # | Page | Card | Missing entity | Live finding |
|---|---|---|---|---|
| A1 | Parents' room | Main light tile (EN and 中文 copies) | `switch.mainroomlight_switch_1` | Gone from the registry. No light or switch in the Parent area replaces it. Last seen LIVE in `docs/entity_inventory.md` |
| A2 | Lighting | "Parents' room · wall switch" tile (both copies) | same | same |
| A3 | Energy | Fossil fuel share tile (化石占比) | `sensor.electricity_maps_grid_fossil_fuel_percentage_2` | Gone. `sensor.electricity_maps_grid_fossil_fuel_percentage` (Electricity Maps, `co2signal`) is live, 57 % |
| A4 | Automations | Hue "Coming home" tile | `switch.hue_bridge_automation_coming_home` | Gone. The Hue integration now exposes no bridge-automation switches at all |
| A5 | Parents' room (V2), hidden sub-page | Main light tile (both copies) | `switch.mainroomlight_switch_1` | as A1 |

### B. Language switch half-broken: 23 card pairs always English

Atlas's language switch is `input_boolean.halo_pc_chinese` (829 references, "Halo PC Chinese",
currently **on**). 64 references still point at `input_boolean.chinese_dashboard`, whose YAML is gone
(restored, `unavailable`). The 23 conditional pairs use `state: "on"` for Chinese and
`state_not: "on"` for English, so they show English while the rest of Atlas is in Chinese. The 18
template references fall back to English the same way.

| Page | References |
|---|---|
| Automations (visible) | 8 |
| Security (V2), hidden | 14 |
| Kitchen (V2), hidden | 11 |
| House health (V2), hidden | 18 |
| Dining (V2), hidden | 13 |

### C. "No data" readings with a dead source

| # | Page | Reading | Cause |
|---|---|---|---|
| C1 | Automations header | "Local No data" | Its three automations (`automation.gas_meter_pulse_counter`, `automation.bills_reset_ytd_totals`, `automation.deploy_deez_dashboard_updates`) lost their YAML: restored, `unavailable` |
| C2 | Automations header | "Hue No data" | A4 |
| C3 | Cameras, Security, Home | North wall "No data · no stream entity" and every camera count | The North Wall C425 lost its camera, siren, privacy and notifications entities. Its battery, signal, LED and detection switches are still live. The card is honest; the camera needs re-adding in the Tapo integration |
| C4 | Alerts | Battery checks count one source as "not reporting" | `sensor.living_room_ringring_battery` is gone. The front door battery (`sensor.front_door_battery`, 39 %) is the only Ring battery left |
| C5 | People | Guest mode | `input_boolean.guest_mode` lost its YAML: restored, `unavailable` |
| C6 | House health (V2), hidden | "House No data · Offline No data" | `sensor.house_status`, `sensor.casa_offline_devices`, `sensor.active_rooms_count`, `sensor.house_lights_on`: template sensors whose YAML is gone |
| C7 | Kitchen (V2), hidden | Fridge temperature | `sensor.kitchen_electrolux_fridge_temperature` is gone. The LG fridge only offers a set-point (`number.lg_fridge_fridge_temperature`), not a measured temperature, so it is not a substitute |

C1, C5 and C6 belong to the wider loss of about 83 helpers and template sensors found on 18/12/2026.
Their fix is restoring that YAML, not a dashboard edit.

### D. Honest "Unavailable" or "No data", not dashboard faults

These cards are doing their job (`AGENTS.md` section 7: never show a reassuring state you cannot see).

- Fronius solar (`sensor.primo_5_0_1_1_*`, `binary_sensor.casa_solar_online`): inverter offline,
  read at night.
- Living room Hue spots 1–4, dining lights 1–2, Kogan TV, Pogo, the tracked-device power plugs.
- Miele washer (Laundry, Rooms): unreachable, as recorded when the Laundry page went live.
- Water and gas meters on Energy: labelled "unverified" by design.
- Parents' AC target on Climate while the AC is off; Ray's ceiling light "Not installed".
- Scenes and buttons reading `unknown` (they have never been pressed since the last restart).
- Network page's Tapo H200 row showed "No data" once during a brief Home Assistant disconnect and
  "Reporting" after reconnecting. Its button-card has no `triggers_update`, so it can lag; minor.

## The proposed fix (waits for the owner's yes)

One save to `halo-preview-pc`, done the same way as the Laundry and Person Tracker changes: re-read the
board, copy it to a hidden admin-only `rollback-atlas-cards-18-12` dashboard, check the copy, save,
read back, then open each changed page.

| Fix | Edit | Risk |
|---|---|---|
| F1 (A3) | Fossil fuel tile entity `…_percentage_2` → `sensor.electricity_maps_grid_fossil_fuel_percentage` | None: same integration, live |
| F2 (B) | All 64 `input_boolean.chinese_dashboard` → `input_boolean.halo_pc_chinese` | Low: matches the other 829 references; display only |
| F3 (C4) | Drop `sensor.living_room_ringring_battery` from the two Alerts battery lists | Low: removes a source that can never answer |
| F4 (A4, C2) | Remove the Hue "Coming home" tile and the Hue chip from the Automations header | Removes a feature; the owner chooses |
| F5 (A1, A2, A5) | Main-light tiles: depends on whether the wall switch still exists | Owner's answer needed |

Not proposed here: restoring the lost helpers (C1, C5, C6), re-adding the North Wall camera (C3) and
the old fridge sensor (C7). Each needs Home Assistant configuration, not a dashboard edit.

## Applied 18/12/2026 (owner: "All 4 fixes")

F1 to F4 were saved live to `halo-preview-pc` on 18/12/2026 through the owner's Chrome.

- Board read back unchanged before the save: hash `56efed29a4c0c123`.
- Rollback copy: hidden, admin-only dashboard `rollback-atlas-cards-18-12`, read back with the same hash.
- Saved and read back: hash `b7450b9cdb7c86d5`, 41 pages. No references left to `chinese_dashboard`,
  `living_room_ringring_battery`, `fossil_fuel_percentage_2` or `hue_bridge_automation_coming_home`.
- F3 also changed the two Alerts summaries to expect 6 checks instead of 7, so "All checks answered" and
  "No data" still mean what they say.
- F4 removed the whole "02 / Hue automations" block (heading, tile, note) and the Hue chip with its counting
  lines from the Automations header.
- Render check after a page reload: Energy, Automations, Alerts, V2 Security, V2 Kitchen, V2 House health and
  V2 Dining show 0 error cards and 0 "Entity not found"; Chinese text shows on all seven; Alerts reads
  "All 6 checks".
- The Atlas switcher change another agent made earlier the same day ("Casa · iPhone" to `/casa-v4`) is kept.
- F5 not applied. The owner says the parents' room main-light switch is still on the wall but faulty, so its
  three tiles still show "Entity not found". Asked whether to hide them, the owner chose "Leave them
  showing" (18/12/2026), so the error stays as a reminder until the switch is fixed.

## Impact on the other boards

Structural fixes start from Atlas (`AGENTS.md` section 11). Halo, Casa, `casa-v4` and Home Command
were not read in this audit and were not changed. F1 to F4 are Atlas-only binding repairs; whether the
same dead IDs sit on the other boards is a follow-up check, not part of this change.
