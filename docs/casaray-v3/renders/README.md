# CasaRay V3: 3D isometric renders (V3-038)

Status: **prompts and overlay templates only, not wired into any board.**
The images do not exist yet. Generate them, save them to
`/config/www/casaray/renders/` on Green, then copy an overlay below into a
board as a `picture-elements` card. Nothing here controls a device: every
element opens more-info on tap, so an overlay adds no device control of its own.

Every entity ID below is already used by a V3 board, so it has passed the
validator against `docs/live/entity_ids_2026-11-29.txt`.

## Shared style (append to every prompt)

> Isometric 3D render, 30 degree axonometric camera, cutaway with no ceiling,
> soft global illumination, matte clay materials, dark navy background
> (#0B1220), warm 2700K interior light pools, no people, no text, no logos,
> 16:10 aspect, 2560x1600, generous empty margin so labels can sit on top.

Keep the camera identical across rooms so overlays line up the same way.

## 1. Living room  (`living-room.png`)

Prompt: "Open-plan living room in a Melbourne family home: 65-inch wall TV on
the left wall, L-shaped fabric sofa facing it, four ceiling spot lights in a
row, a tall air purifier beside the sofa, a glass sliding door to the
backyard on the right, front entry door at the back with a small video
doorbell." + shared style.

```yaml
type: picture-elements
image: /local/casaray/renders/living-room.png
elements:
  - {type: state-icon, entity: light.living_room_hue_ambiance_spot_1, style: {top: 18%, left: 34%}}
  - {type: state-icon, entity: light.living_room_hue_ambiance_spot_2, style: {top: 18%, left: 44%}}
  - {type: state-icon, entity: light.living_room_hue_ambiance_spot_3, style: {top: 18%, left: 54%}}
  - {type: state-icon, entity: light.living_room_hue_ambiance_spot_4, style: {top: 18%, left: 64%}}
  - {type: state-icon, entity: media_player.living_room_tv_samsung_q9_series_65, style: {top: 45%, left: 14%}}
  - {type: state-label, entity: sensor.living_room_air_purifier_pm2_5, prefix: "PM2.5 ", style: {top: 62%, left: 78%}}
  - {type: state-icon, entity: binary_sensor.f_contact_sensor_door, style: {top: 30%, left: 50%}}
  - {type: state-icon, entity: binary_sensor.living_room_living_room_motion_2, style: {top: 70%, left: 40%}}
  - {type: state-label, entity: sensor.living_room_living_hue_hue_sensor_temperature, style: {top: 8%, left: 8%}}
```

## 2. Parents' room  (`parents-room.png`)

Prompt: "Main bedroom: queen bed centred against the back wall, split-system
air conditioner high on the wall above the bed, a roller blind on the window
to the right, a 55-inch TV on a low unit facing the bed, two small
bedside emergency buttons on the side tables." + shared style.

```yaml
type: picture-elements
image: /local/casaray/renders/parents-room.png
elements:
  - {type: state-icon, entity: light.parents_room_parents_room, style: {top: 15%, left: 50%}}
  - {type: state-icon, entity: climate.bedroom_parents_room_ac, style: {top: 22%, left: 50%}}
  - {type: state-icon, entity: cover.aqara_roller_shade_driver_e1_6, style: {top: 35%, left: 82%}}
  - {type: state-icon, entity: media_player.55_qled_4k_ai_qa55q7faawxxy_2, style: {top: 70%, left: 50%}}
  - {type: state-icon, entity: binary_sensor.m_contact_sensor_door, style: {top: 55%, left: 10%}}
  - {type: state-label, entity: sensor.bedroom_motion_sensor_temperature, style: {top: 8%, left: 8%}}
  - {type: state-label, entity: sensor.bedroom_motion_sensor_humidity, style: {top: 8%, left: 20%}}
```

## 3. Kitchen  (`kitchen.png`)

Prompt: "Galley kitchen: tall two-door fridge on the left, stone bench with a
coffee machine and two small appliances on plugs, a ceiling motion sensor."
+ shared style.

```yaml
type: picture-elements
image: /local/casaray/renders/kitchen.png
elements:
  - {type: state-icon, entity: binary_sensor.lg_fridge_door, style: {top: 45%, left: 15%}}
  - {type: state-label, entity: sensor.kitchen_electrolux_fridge_temperature, style: {top: 30%, left: 15%}}
  - {type: state-icon, entity: switch.k_coffee_p100, style: {top: 50%, left: 55%}}
  - {type: state-icon, entity: switch.k_top_p100, style: {top: 50%, left: 68%}}
  - {type: state-icon, entity: switch.k_bot_p100, style: {top: 62%, left: 68%}}
  - {type: state-icon, entity: binary_sensor.k_motion_sensor_motion, style: {top: 12%, left: 50%}}
```

Tapping a plug icon opens more-info, and the toggle there is HA's own: the
overlay adds no service call.

## 4. Garage  (`garage.png`)

Prompt: "Single garage with a chest freezer against the back wall on a smart
plug, tools on a pegboard, roller door closed." + shared style.

```yaml
type: picture-elements
image: /local/casaray/renders/garage.png
elements:
  - {type: state-icon, entity: switch.g_monitor_freezer_p110m, style: {top: 55%, left: 45%}}
  - {type: state-label, entity: sensor.g_monitor_freezer_p110m_current_consumption, style: {top: 45%, left: 45%}}
  - {type: state-icon, entity: binary_sensor.g_monitor_freezer_p110m_overloaded, style: {top: 45%, left: 58%}}
```

## Putting one on a board

Add an `overlay` section to the room's view under `src/casaray_v3/views/`
as a raw card, run the four gates, and check on the iPad that the icons sit
on the right objects (positions above are first guesses). A `card_mod`
style with `--state-icon-active-color` keeps the active colour on brand.
