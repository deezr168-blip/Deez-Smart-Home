# CasaRay V3: 3D isometric renders (V3-038)

Status: **images made 13/12/2026, not yet copied to Home Assistant, not wired
into any board.** The four pictures are in `docs/mockups/casaray-v3-renders/` (`living-room.png`,
`parents-room.png`, `kitchen.png`, `garage.png`); that folder is one the
binary-file gate allows. Each is a 1264x848 PNG in 256 colours,
160 to 200 KB, generated in Figma (model `gemini-3.1-flash-lite-image`) from the
prompts below. Copy them to `/config/www/casaray/renders/` on Green (steps at
the end), then copy an overlay below into a board as a `picture-elements` card. Nothing here controls a device: every
element opens more-info on tap, so an overlay adds no device control of its own.

Every entity ID below is already used by a V3 board, so it has passed the
validator against `docs/live/entity_ids_2026-11-29.txt`.

## Shared style (append to every prompt)

> Isometric 3D render, 30 degree axonometric camera, cutaway with no ceiling,
> soft global illumination, matte clay materials, dark navy background
> (#0B1220), warm 2700K interior light pools, no people, no text, no logos,
> 16:10 aspect, 2560x1600, generous empty margin so labels can sit on top.

The model returned 1264x848 (about 3:2) for a 1600x1000 request; the overlays
below use percentages, so the size does not matter.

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
  - {type: state-icon, entity: light.living_room_hue_ambiance_spot_1, style: {top: 14%, left: 50%}}
  - {type: state-icon, entity: light.living_room_hue_ambiance_spot_2, style: {top: 17%, left: 55%}}
  - {type: state-icon, entity: light.living_room_hue_ambiance_spot_3, style: {top: 19%, left: 59%}}
  - {type: state-icon, entity: light.living_room_hue_ambiance_spot_4, style: {top: 22%, left: 64%}}
  - {type: state-icon, entity: media_player.living_room_tv_samsung_q9_series_65, style: {top: 41%, left: 29%}}
  - {type: state-label, entity: sensor.living_room_air_purifier_pm2_5, prefix: "PM2.5 ", style: {top: 80%, left: 40%}}
  - {type: state-icon, entity: binary_sensor.f_contact_sensor_door, style: {top: 40%, left: 59%}}
  - {type: state-icon, entity: binary_sensor.living_room_living_room_motion_2, style: {top: 66%, left: 36%}}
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
  - {type: state-icon, entity: light.parents_room_parents_room, style: {top: 36%, left: 53%}}
  - {type: state-icon, entity: climate.bedroom_parents_room_ac, style: {top: 21%, left: 41%}}
  - {type: state-icon, entity: cover.aqara_roller_shade_driver_e1_6, style: {top: 22%, left: 68%}}
  - {type: state-icon, entity: media_player.55_qled_4k_ai_qa55q7faawxxy_2, style: {top: 61%, left: 67%}}
  - {type: state-icon, entity: binary_sensor.m_contact_sensor_door, style: {top: 47%, left: 23%}}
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
  - {type: state-icon, entity: binary_sensor.lg_fridge_door, style: {top: 55%, left: 33%}}
  - {type: state-label, entity: sensor.kitchen_electrolux_fridge_temperature, style: {top: 30%, left: 30%}}
  - {type: state-icon, entity: switch.k_coffee_p100, style: {top: 52%, left: 41%}}
  - {type: state-icon, entity: switch.k_top_p100, style: {top: 48%, left: 52%}}
  - {type: state-icon, entity: switch.k_bot_p100, style: {top: 46%, left: 57%}}
  - {type: state-icon, entity: binary_sensor.k_motion_sensor_motion, style: {top: 24%, left: 50%}}
```

In the picture the two small appliances are a kettle and a toaster. Which
plug (`k_top` or `k_bot`) feeds which is not recorded, so the overlay puts
`k_top` on the kettle and `k_bot` on the toaster; swap the two positions if
that is wrong.

Tapping a plug icon opens more-info, and the toggle there is HA's own: the
overlay adds no service call.

## 4. Garage  (`garage.png`)

Prompt: "Single garage with a chest freezer against the back wall on a smart
plug, tools on a pegboard, roller door closed." + shared style.

```yaml
type: picture-elements
image: /local/casaray/renders/garage.png
elements:
  - {type: state-icon, entity: switch.g_monitor_freezer_p110m, style: {top: 32%, left: 45%}}
  - {type: state-label, entity: sensor.g_monitor_freezer_p110m_current_consumption, style: {top: 42%, left: 46%}}
  - {type: state-icon, entity: binary_sensor.g_monitor_freezer_p110m_overloaded, style: {top: 50%, left: 53%}}
```

## Putting one on a board

Add an `overlay` section to the room's view under `src/casaray_v3/views/`
as a raw card, run the four gates, and check on the iPad that the icons sit
on the right objects. Positions above were read off the generated pictures
on 13/12/2026, so they should be close, but they are not checked on a device. A `card_mod`
style with `--state-icon-active-color` keeps the active colour on brand.

## Copying the pictures to Home Assistant

1. On the iPad, open each `.png` in `docs/mockups/casaray-v3-renders/` on GitHub and use
   **Download raw file** (or open it and save it to Files).
2. In Home Assistant, open **File editor** or **Studio Code Server**
   (Settings, Add-ons) and make the folder `/config/www/casaray/renders/`.
3. Upload the four files into it, keeping the names `living-room.png`,
   `parents-room.png`, `kitchen.png` and `garage.png`.
4. Check one in a browser at `http://<home-assistant>:8123/local/casaray/renders/kitchen.png`.
   If `/config/www` did not exist before step 2, Home Assistant only starts
   serving `/local/` after one restart.

Nothing on a board points at these files yet, so copying them changes nothing
you can see until an overlay is added.
