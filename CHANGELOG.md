# Changelog

Changes to the dashboard framework, the rules and production releases. Newest first.

This file starts on 17/12/2026. Earlier history is in `design/casaray-v3/DECISIONS.md` (V3),
`docs/project-tasks/DECISION_HISTORY.md` (owner decisions) and `DASHBOARD_PROGRESS.md` (V2).

**Before modifying a dashboard, determine whether the requested change concerns shared framework
functionality or an individual dashboard's visual identity.**

## 03/01/2027

### [RELEASE] CasaRay PC and iPad: room pictures on Home brought to one brightness; pictures moved into files

Asked by the owner on 03/01/2027 ("brighten the artworks so they're roughly same brightness"), and the
owner chose to move the pictures into files when saving failed.

- **Why the move:** all 126 pictures were embedded in the boards as base64, making `casa-v4` 8.4 MB and
  `casaray-ipad` 8.1 MB. Home Assistant dropped the websocket on every save of either board ("Connection
  lost"), so no edit could be saved from a browser. Each picture was uploaded through Home Assistant's own
  image upload (`/api/image/upload`, served at `/api/image/serve/<id>/original`), checked byte for byte, and
  the boards now point at those files. Boards are now about 3.2 MB and save normally. Four CSS selectors
  that matched `img[src^="data:image/"]` now match `img[src*="/api/image/serve/"]`.
- **Brightness:** the eight Home room cards (Living room, Kitchen, Parents' room, Ray's room, Dining, Garage,
  Guest room, Laundry) now share one treatment (picture opacity .98, the lighter left-to-right shade) with a
  per-picture `brightness()` chosen so each card's picture side averages the same level (about 70 of 255):
  1.84, 1.8, 0.69, 2.09, 1.85, 2.3, 1.48, 1.26. Before, they ranged from 33 (Dining) to 102 (Parents' room).
  Same values on both boards. Rooms and the room pages are unchanged apart from the file move.
- **Rollback:** hidden `rollback-brightness-casaray-ipad-03-01` and `rollback-brightness-casa-v4-03-01` hold
  each board as it was before the brightness change (already using the image files). Verified by reading
  back both boards and checking every picture loads on Home, Rooms and two room pages.
- **Not verified:** how it looks on the wall iPad itself; owner to confirm.

## 02/01/2027

### [RELEASE] Atlas PC, Atlas Ledger and Solstice terminated

Asked by the owner on 02/01/2027 ("Remove atlas ledger/ atlas pc", "Delete them", "And solstice").

- **Deleted from Home Assistant:** Atlas PC (`halo-preview-pc`, 46 views), Atlas Ledger (`atlas-ledger`, 3 views)
  and Solstice, also called Home Command (`casaray-v3`, 61 views). Nothing else was deleted.
- **Rollback copies** (hidden, admin-only, read back identical before the delete):
  `rollback-deleted-halo-preview-pc-2027-01-02`, `rollback-deleted-atlas-ledger-2027-01-02`,
  `rollback-deleted-casaray-v3-2027-01-02`. Older rollback copies of these boards were left in place.
- **Checked:** the house default dashboard is `casa-v4`. No remaining board linked to the three (rollback copies
  not checked), and neither did any automation or script whose configuration could be read. 18 automations and
  scripts could not be read this way.
- **Consequence:** Solstice was the V3 live test lane, so V3 builds now have no live board to go to. The generator,
  its outputs and its tests are unchanged.

## 28/12/2026

### [FIX] V3 build: dead Dining motion group taken off Security and four other pages

Asked by the owner on 28/12/2026 ("Fix motion tile").

- **Why:** `binary_sensor.sensor_group_motion` no longer exists in Home Assistant, so its tile showed
  "Entity not found". The live instance (read through the Home Assistant connector, 28/12/2026) shows
  motion sensors for the kitchen and the parents' room but none for the Dining room, so nothing replaces it.
- **Changed in `src/casaray_v3/`:** Security (motion chip count, Dining tile, 12-hour history), Home (Dining room
  tile), Rooms (Dining motion), Dining (motion chip and tile) and House health (movement count). Parents' motion
  tile on Security and the light-level tile on Dining widened so their rows still fill. The manifest records the
  group as `blocked` with the reason.
- **Not changed:** the frozen V2 pages carried verbatim inside the build, and every live board. This is a
  repository fix only; CasaRay PC, CasaRay iPad and Home Command were not read or written.

## 19/12/2026

### [FIX] Casa: the other eight pages back to Simplified Chinese

Approved by the owner on 19/12/2026 ("Change all eight").

- **Guest room, Garage, Lighting, Climate, Cameras, Security, North wall camera and Weather:** 407 Traditional
  characters changed to Simplified. With the five rooms in the entry below, all of Casa is Simplified again.
- **Unchanged:** pinyin, English, layout, entities and actions. **Removed:** nothing. Read back after saving.
- **For every agent:** Casa and Halo use Simplified Chinese. Do not convert text to Traditional unless the owner
  changes that choice.

### [FIX] Casa: five rooms back to Simplified Chinese

Approved by the owner on 19/12/2026 ("Save Casa"), following the owner's 18/12/2026 choice of Simplified.

- **Living room, Parents' room, Kitchen, Ray's room and Dining:** 293 Traditional characters changed to
  Simplified. Pinyin, English, layout, entities and actions are unchanged. Read back after saving.
- **Not changed:** eight other Casa pages (Guest room, Garage, Lighting, Climate, Cameras, Security, North wall
  camera and Weather) were put into Traditional by another writer on 19/12/2026. They wait for the owner's answer.
- **Please do not convert Casa text to Traditional** unless the owner changes that choice.
- **Removed:** nothing.

### [FIX] Halo: Weather page back to the Halo design

Approved by the owner on 19/12/2026 ("Save Weather").

- **Weather (iPad):** the purple "Rainwatch" page is replaced by the earlier blue Halo page: weather now, hourly
  and daily forecasts, sunrise and sunset, and the next bin day. The newer BoM rain radar is kept.
- **Languages:** each view keeps to its own language again: English, or Simplified Chinese with pinyin. The radar
  card's own layer menu is in English only.
- **Removed:** the Rainwatch title card and its purple section cards. **Unchanged:** every other page. Read back
  after saving.

### [FIX] Halo: East and South wall cameras, Security, Laundry and Dining

Approved by the owner on 19/12/2026 ("Save both").

- **East wall and South wall (iPad):** both pages showed "stream not found". They now use the same live picture
  card as the North wall page, with the same cameras.
- **Security:** the two North wall tiles said there was no video. They now use the same live check as the
  Cameras page.
- **Laundry:** now has the Halo header and the language button, like the other pages.
- **Dining:** "Pet feeder privacy" is now "Feeder privacy".
- **Removed:** nothing. **Unchanged:** the same pages, entities and actions. Read back after saving.

### [FIX] Solstice Room Preview and the navbar template store get their own pages

Owner rule, 18/12/2026: "Each board should have its own same build for each page they shouldnt be pullung page
from othrr build". Asked whether to fix the last two dashboards that still linked to other boards, the owner
answered "Yes, fix them" (19/12/2026). Saved live through the owner's Chrome on 19/12/2026, about 08:55 Melbourne,
with `scripts/own_pages_room_preview_navbar_templates.js`. Each dashboard was re-read just before saving and read
back identical.

- **Solstice Room Preview** (`solstice-room-preview`, a preview board, not a household screen): its pages are
  copies of other boards' pages (Solstice's Parents' room, the four boards' Weather pages and four weather
  rollbacks), and each copy kept its home board's menu. Every borrowed menu (Solstice's button list on three
  pages, Casa's side list and top bar on one, Atlas's navbar on Atlas Weather) now lists only this board's own
  pages: Parents' room, Atlas weather, Halo weather, Casa weather, Solstice weather, in the same button style and
  on the same EN/中文 switch. Weather cards open this board's copy of that board's weather page.
- **Copied in:** Solstice's air-con page (`v2-parents-room`) as a sub-page with a back arrow to Parents' room, since
  the 20 Parents' room air-con tiles and buttons open it. Its "All rooms" and "Cameras" sections, which only opened
  Solstice, were left out. Casa's four button templates (`casa_menu`, `casa_plain`, `casa_tile`, `casa_side_item`)
  were copied in, so the Casa weather rollback page now renders.
- **Removed:** the "All rooms" and "Cameras" buttons (EN and 中文) on Parents' room, which only opened Solstice.
  The bin-day card on the Halo weather rollback opens its own details instead of Halo's bin page.
- **Navbar Card templates** (`navbar-card-templates`, navbar-card's shared template store): its one template,
  "Navbar template", had Home and Devices routes into Solstice. No navbar on any dashboard uses it (Atlas and Halo
  use their own YAML templates, checked on all 32 dashboards), so those two routes were removed; Automations,
  Settings and More stay. Atlas's and Halo's menus checked after saving: unchanged.
- **Entities:** the copy adds two IDs, both in live HA: `input_boolean.chinese_dashboard` (the V2 page's language
  switch, unavailable today, so the page shows English) and `media_player.dads_samsung_tv` (offline today).
- **Left as found:** two weather rollback pages name Atlas's and Halo's menu templates, which only load on those
  boards, so they show no menu here and lead nowhere.
- **Rollback copies** (hidden, admin-only, read back identical): `rollback-own-pages-solstice-room-preview-19-12`,
  `rollback-own-pages-navbar-card-templates-19-12`.
- **Atlas, Halo, Casa, Solstice:** not changed.

### [FIX] Atlas Ledger and CasaRay · Living House get their own pages

Owner rule, 18/12/2026: "Each board should have its own same build for each page they shouldnt be pullung page
from othrr build". Asked "Should I give each of them its own pages too?", the owner answered "You decide"
(19/12/2026). Saved live through the owner's Chrome on 19/12/2026, about 08:40 Melbourne, with
`scripts/own_pages_ledger_living_house.js`. Each board was re-read just before saving and read back identical.

- **Atlas (PC):** checked, no change. Its menu and every link already stay on Atlas.
- **Atlas Ledger** (`atlas-ledger`, an HA dashboard): its two "details" links opened Solstice's Water and
  Subscriptions bills pages. Those two pages are now copied into the Ledger (`/atlas-ledger/bills-water`,
  `/atlas-ledger/bills-subscriptions`) and the links point there. In the copies, Solstice's 11-page bills menu
  is replaced by a "Back to Ledger" button (EN/中文 on the same language switch), the weather card opens its
  own details instead of Solstice's weather page, and the label reads "Ledger / Money". The "Back to Atlas PC"
  button was removed, since it opened another board. "Open Atlas Ledger" and "Scan or log a bill" still open
  the Windows Bill Inbox app on the owner's PC (`127.0.0.1:8767`); that app is not in HA or this repository and
  was not changed.
- **CasaRay · Living House** (`casaray-living-house`): its menu and side panels opened six Atlas pages and
  Solstice's Home. It now holds its own copies of the 18 Atlas pages those links reach (House map, Energy,
  Dining, Garage, Ray's room, Parents' room, Living room, Kitchen, Guest room, Water bills, the six classic room
  pages, the Front door and Pet feeder cameras, Network), as sub-pages with a back arrow to the house card.
  Atlas's left menu was left out of the copies (it is Atlas's own menu); links to Atlas's Home now go to the
  Living House home. The "Home Command" menu button, which only opened Solstice, was removed.
- **Entities:** every entity on the copied pages exists in live HA except two already broken on Atlas:
  `switch.mainroomlight_switch_1` and `sensor.kitchen_electrolux_fridge_temperature` (inside a guarded
  template, shows as no reading). 24 are unavailable today, as on Atlas.
- **Rollback copies** (hidden, admin-only, read back identical): `rollback-own-pages-atlas-ledger-19-12`,
  `rollback-own-pages-living-house-19-12`.
- **Still linking out, not in this change:** `solstice-room-preview` (a preview board) and
  `navbar-card-templates` (navbar-card's template store, not a household board). Fixed the same day (entry above).

### [FIX] Halo: Person tracker follows the language button

Approved by the owner on 19/12/2026 ("Save it").

- **Halo (iPad):** the three Person tracker cards on Home showed mixed labels (Chinese and English together) in
  both modes. Each is now an English card (Home, Away, No data, Offline) and a Chinese card with pinyin, shown
  by the language button like the rest of the board. The cards' "1 hour ago" line follows Home Assistant's own
  language and stays English.
- **Built on the current board:** the iPad had been changed again by another agent (layout on Kitchen,
  Lighting, Bills, Entertainment and Alerts) with no coordination entry; that work was kept.
- **Removed:** nothing. **Unchanged:** the same pages, entities and actions. Read back after saving.

### [LIVE TEST] TV now-playing cards on CasaRay, Halo, Atlas and Solstice

Asked for by the owner on 19/12/2026 ("I want to have cards that show what the tv is watching"). Saved live
through the owner's Chrome on 19/12/2026, about 01:30 Melbourne. Full record, entity table and template:
`docs/live/tv_now_playing_2026-12-19.md`.

- **What the TVs report:** the three Samsung TVs give Home Assistant on/off, volume and mute only. No app,
  channel or title was reported in 10 days of history. A title shows only when something is cast or
  DLNA-played to the TV, and the cards read those Cast/DLNA entities for it.
- **Cards:** one card per TV (Living room, Parents' room, Ray's room) showing Now playing / Paused with the
  title, or On / Off / not reporting, plus volume. Unavailable is shown as not reporting, never as Off or 0.
- **Solstice and Halo:** the Entertainment status cards for Living and Parents+Ray were replaced by the three
  per-TV cards. Solstice's "In use" card pointed at a Parents' TV entity that does not exist and counted the
  Parents' Cast entity as Ray's TV; both now use the live Samsung entities.
- **Atlas:** a now-playing line under each TV heading on Entertainment; the summary pill counts Ray's TV by its
  own entity.
- **CasaRay:** new TV subview and a TV shortcut on the Living House side panel.
- **Not changed:** Casa · iPhone, English/Chinese behaviour, skins, navigation and the TV control cards. No
  entity, helper, integration or install was added. A hidden admin-only rollback copy of each board was saved
  first (`rollback-nowplaying-<url_path>`) and matched; each board was re-read right before saving and read back after.
- **Follow-up, not done:** the Solstice source (`src/casaray_v3/manifest.yaml`, `views/network.yaml`) and
  `dashboards/casaray_v2.yaml` still use `media_player.55_qled_4k_ai_qa55q7faawxxy` and treat
  `media_player.q70f8036` as Ray's TV.

### [CASA] Casa · iPhone: mock-up layout on wide screens, own pages only

Follows the owner's 16 CasaRay mock-ups ("Get my casa board looking like that mock up") and the rule "Each board
should have its own same build for each page they shouldnt be pullung page from othrr build". Saved live to
`casa-v4` through the owner's Chrome on 19/12/2026, about 01:05 Melbourne, after the live config read back
identical to the rollback copy. Read back after saving: identical to what was saved. All 43 pages kept.

- **Rollback copy first:** hidden, admin-only dashboard `rollback-casa-v4-mockup-19-12` ("Rollback · Casa iPhone ·
  before mock-up layout 19/12") holds the exact board from before this change (read back, identical).
- **Layout:** `scripts/casa_v4_mockup_layout.js` rebuilds every page's body. Below 800px wide (iPhone) the page is
  the same single column as before. From 800px the page widens to 1680px and its sections flow into 2 columns
  (3 from 1400px, 4 from 1800px). Home follows the mock-up rows: greeting, attention and people chips; house
  power, climate, security, sunlight and favourites; rooms; energy, attention, activity and cameras; weather,
  forecast, next bill and Assist (two panels a row between 800px and 1399px).
- **Sidebar:** from 1100px a sticky CasaRay sidebar (new `casa_side_item` template) lists Home, Rooms, Energy,
  Security, Cameras, Climate, Entertainment, Bills, Automations, People, House Health and Alerts, all `/casa-v4/`
  pages, plus an Assist button. English and Chinese follow `input_boolean.halo_iphone_chinese`; the current
  section is highlighted.
- **Own pages only:** removed the unused `halo_left_menu` template, the only thing on Casa that linked to Atlas,
  Halo or Solstice. Casa now has no links into another board.
- **Entities repaired:** purifier tiles moved from the dead SmartThings purifier to the live LocalThings one
  (`fan.living_air_purifier`, `switch.living_air_purifier_power`, `sensor.living_air_purifier_dust`,
  `_fine_dust`, `_super_fine_dust`); 12 Hue power and energy tiles moved to their re-registered `_2` sensors.
- **Left out of the mock-ups, no device in Home Assistant:** home battery, alarm panel, door lock, garage door, EV
  charger, a bathroom page, water and gas usage meters, network speed test.
- **Still broken, not changed:** `camera.tapo_c425_north_wall_hd_stream_direct` (camera entity missing),
  `switch.mainroomlight_switch_1` (missing), `sensor.living_room_ringring_battery` (missing),
  `sensor.living_room_air_purifier_pm2_5_health_concern` (SmartThings, no LocalThings equivalent).
- **Other boards, report only:** Atlas Ledger links to Solstice; CasaRay · Living House links to Solstice and Atlas;
  Atlas links to Solstice and Atlas Ledger; `navbar-card-templates` links to Solstice. Left unchanged.
- Impact: Atlas, Halo, Solstice not affected. No theme changed.

### [HALO] [FIX] Halo: live page check, clipped labels and removed devices

Asked for by the owner on 19/12/2026 ("Check live pages"). Every Halo page was opened at the wall iPad's
sizes (1180 × 820 with and without the sidebar, and 820 × 1180 portrait). No page showed an error card,
a missing-entity warning or sideways scrolling.

- **Lighting:** the Living room and Dining scene groups each took a third of the row, so names were cut off
  ("Concen…", "Midwin…"). Both are now full width with six buttons a row, the same as Ray's room scenes.
- **Bills (Electricity, Gas, Water, Car insurance):** the "Update bill record" card sat alone in a third of the
  row, so "Due date" read "D…". The section now takes two thirds of the row and the card fills it. Council
  and VicRoads already share their row and are unchanged.
- **Alerts:** the RingRing doorbell battery no longer exists in Home Assistant, so it was always counted as
  "not reporting". It is removed from both battery checks, the all-dark total goes from 8 to 7 and Warnings
  now reads "All 7 checks answered", as on Atlas on 18/12/2026.
- **Kitchen:** the "Fridge · No data" reading pointed at the old fridge's temperature sensor, which no longer
  exists. The new fridge reports no temperature, so the reading is removed rather than repointed.
- **Left as they are:** the parents' room main-light tiles (owner decision of 18/12/2026), the north wall
  camera (its stream entity is missing in the camera integration, and the page says so), the Powercalc
  estimates that show "No reading", and the unavailable Hue scenes and solar readings.
- **Not changed:** English/Chinese behaviour, the skin and the navigation. No entity, helper or action was
  added. A hidden admin-only rollback copy was saved first and matched, and the board was read back after
  saving. Portrait still crowds some headers and room shortcuts; that is reported, not changed.

### [ATLAS] Atlas PC: 05 Needs attention heading matches 02 to 04

Follows the owner's "05 will be needs attention" task. Saved live to the Home view of `halo-preview-pc` through
the owner's Chrome on 19/12/2026, about 00:50 Melbourne, after the live config read back unchanged since the
reorder above (hash `582f66747da84050`). Read back after saving: hash `7773850ca62fe32c`; every other page is
byte-for-byte unchanged.

- **Rollback copy first:** hidden, admin-only dashboard `rollback-atlas-05-head-18-12` ("Rollback · Atlas PC ·
  before 05 heading 18/12") holds the exact board from before this change (read back, same hash).
- **Heading:** 05 now has its own navy heading card, styled like 04: small label "05 / NEEDS ATTENTION"
  (需要留意 · Xūyào liúyì) over the title "House checks" (家居检查 · Jiājū jiǎnchá · House checks), following
  `input_boolean.halo_pc_chinese`.
- **Checks card:** the same card as before, under the heading, with only its old bold "05 / Needs attention" title
  line taken out. Its 17 checks, wording and style are unchanged.
- **Removed:** nothing. Checked after saving: the Home page reads 02, 03, 04, 05 in order with no error cards.

### [ATLAS] Atlas PC: Home page sections reordered (People 02, Room control 03, Utility 04, Needs attention 05)

Asked for by the owner on 18/12/2026 ("Atlas home page move the person tracker to upper right as 02/ people
make room control 03/ utility 04 move energy to 04", then "05 will be needs attention"). Saved live to the Home
view of `halo-preview-pc` through the owner's Chrome on 19/12/2026, about 00:30 Melbourne, after the live config
was read back unchanged since the broken-card repairs (hash `b7450b9cdb7c86d5`). Read back after saving: hash
`582f66747da84050`; every other page is byte-for-byte unchanged.

- **Rollback copy first:** hidden, admin-only dashboard `rollback-atlas-home-order-18-12` ("Rollback · Atlas PC ·
  before home reorder 18/12") holds the exact board from before this change (read back, same hash). To roll back,
  paste its raw config into `halo-preview-pc`.
- **Right-hand column, top to bottom:** 02 People (the person tracker block, moved up from below the house map,
  where it was 03), 03 Room control (new heading over the existing Lighting and Climate tiles), 04 Utility (new
  heading over the existing Energy tile), 05 Needs attention (was 02; its checks are unchanged).
- **Left-hand column:** 01 House at a glance and the house map, unchanged.
- **Headings:** the 02, 03 and 04 headings use the 01 heading's navy card style; the new headings follow
  `input_boolean.halo_pc_chinese` like the rest of Atlas (房间控制 · Fángjiān kòngzhì / ROOM CONTROL,
  公用事业 · Gōngyòng shìyè / UTILITY).
- **Removed:** nothing. **Unchanged:** every card, entity, tap action, the navbar, header band, theme and the
  phone-width rule that puts the right-hand column first. Checked after saving: the Home page renders with no
  error cards on the PC screen.
- **Halo and Casa:** not changed. Their Home pages keep their own order until the owner asks to carry this over.

### [FIX] Halo and Casa: both languages finished on Laundry, pinyin above on Casa

Approved by the owner on 18/12/2026 ("Carry it to casa-v4", then "Save both").

- **Halo (iPad):** the Laundry page now has separate English and Chinese cards, like the rest of the board.
  In Chinese mode the washer tiles show pinyin above the names and Chinese washer states, and the note is
  in Mandarin. The Home page's Person tracker heading, the Rooms page's laundry tile and the two room
  temperature cards (title, humidity, min and max labels) also read correctly in Chinese with pinyin.
- **Casa (iPhone, `casa-v4`):** the pinyin work drafted for the old iPhone board was carried over. In Chinese
  mode, pinyin now sits above 16 section headings, the 6 camera buttons' names and status lines, and 3 chart
  titles, instead of beside them. The Energy solar totals show kWh. English mode is unchanged, and the new
  heading style another agent gave Casa on 18/12/2026 is kept.
- **Built on the current boards:** both boards had been changed by another agent since the drafts, without a
  coordination entry, so both were rebuilt on the live versions and that work was kept.
- **Removed:** nothing. **Unchanged:** the same pages, entities and actions. Read back after saving.

## 18/12/2026

### [LIVE TEST] Home Command: SmartThings tiles swapped or removed

Asked for by the owner on 18/12/2026 ("Swap and tidy"). SmartThings is over its API limit and all of its
entities are unavailable.

- **Living room:** the air purifier tiles now use the LocalThings entities (`fan.living_air_purifier` and
  its PM1, PM2.5, PM10 and odour sensors). The CAQI air-quality and three health-concern tiles are gone, the
  top strip's air-quality chip now reads PM2.5, and the purifier lamp tile is gone (V2 has no toggle for
  the new display-light switch). The power board boot setting widens to fill the row.
- **Parents' room:** the TV's SmartThings info tiles (power, energy, channel, light sensor) are gone. TV
  control stays on the Samsung LAN media player.
- **Migration map:** the retired SmartThings IDs are recorded as `blocked` with the reason.
- **Live boards (outside the repo, 18/12/2026, owner's word):** CasaRay, Halo, Atlas and Solstice had the
  same swap, plus the two Living room Hue motion sensors and the night light moved to their live Hue
  copies. Hidden admin-only rollback copies `rollback-smartthings-<path>` were saved first. Casa iPhone
  (`casa-v4`) is not touched.

### [PRODUCTION] Atlas PC: four broken-card repairs

Approved by the owner on 18/12/2026 ("All 4 fixes"), after the broken-card audit below. Saved live to
`halo-preview-pc` through the owner's Chrome on 18/12/2026, after the live config was read back unchanged
(hash `56efed29a4c0c123`). Read back after saving: hash `b7450b9cdb7c86d5`, 41 pages. Task TASK-047.

- **Rollback copy first:** hidden, admin-only dashboard `rollback-atlas-cards-18-12` holds the exact board from
  before this change (read back, same hash). To roll back, paste its raw config into `halo-preview-pc`.
- **Energy:** the fossil fuel share tile now reads `sensor.electricity_maps_grid_fossil_fuel_percentage`
  (the `_2` copy no longer exists).
- **Language:** 64 references to the dead `input_boolean.chinese_dashboard` (Automations and four hidden V2
  pages) now read Atlas's own `input_boolean.halo_pc_chinese`, so those cards follow Atlas's language.
- **Alerts:** the RingRing doorbell battery check is gone from both alert summaries, since that sensor no longer
  exists; their "all checks answered" and "No data" counts now expect 6 checks, not 7.
- **Automations:** the Hue "Coming home" tile and its "02 / Hue automations" block are removed, with the Hue chip
  in the page header. The Hue bridge no longer offers any automation switch.
- **Not changed:** the parents' room main-light tiles; the owner says the switch is faulty and chose "Leave them
  showing"; the Atlas
  dashboard switcher change made earlier today by another agent is kept; Halo, Casa, `casa-v4` and Home Command
  untouched.

---

### [PRODUCTION] Casa · iPhone: carried-over pages restyled to the Casa v4 look

Asked for by the owner on 18/12/2026 ("Update casa board alot seems to look like the halo or old pages"). Done live
through the owner's browser on 18/12/2026, about 23:20 to 23:55 Melbourne. The owner then pointed to their CasaRay
mock-ups in Google Drive (folder "CasaRay Mockups"); a second pass matched the pages to them (see "Mock-up pass" below).

- **Rollback first:** the whole `casa-v4` board was copied to `rollback-casa-iphone-restyle-18-12` (hidden,
  admin-only) and read back identical (43 pages). To undo one page, copy that page back from it.
- **36 carried-over pages** (every page except Home and the six Casa v4 room pages, which are unchanged): each now
  opens with the Casa header (slide-out menu with the current page lit, CASARAY mark, time, 中文/EN switch) and a
  Back button with the page title and icon, in English and Chinese with pinyin. The old Halo side menu, Halo title
  blocks, the "NN / CASA RAY" hero and Local time cards were removed. Sections pages became single-column Casa pages
  (panel view, CasaRay V3 theme, Casa background); cards that sat half width are kept two to a row.
- **Colours and shapes:** Halo navy cards, borders, text and accent colours were mapped to the Casa v4 palette, corners
  to 14 px, 10.5 px labels to 12 px, on the pages and in the `halo_look_*` button-card templates. The now unused
  `halo_left_menu` template was left in place.
- **Back buttons:** the old full-width arrow buttons were removed; the Casa Back button now goes where they went
  (Garage, Guest room, House health to Rooms; Security and the six camera pages to Cameras).
- **Checks:** every save re-read the live board first, saved one page, and was read back identical; no entity was lost
  on any page. All 43 pages were opened at phone width: no error cards and no sideways scrolling on any restyled page.
  The one error card on the board is on the untouched Parents' room page (an entity that no longer exists).
- **Mock-up pass (about 23:30 to 23:55 Melbourne):** section titles on 11 pages (Garage, Security, Bill details,
  Council bills, Gold Coast council, Entertainment, House health, People, Automations, Guest room, Scenes) now read as
  the mock-ups do: small uppercase labels with a blue icon, without the old "01 /" numbers. Plain Home Assistant cards
  on all 36 carried-over pages now use the Casa card look (navy gradient, thin border, 14 px corners, Casa text colours)
  through card variables on each page. The old "CASA / room / time / weather" card was removed from Garage and Guest
  room (the header already shows the time). Same checks as above; every page saved ok and read back identical.

### [PRODUCTION] Casa v4 is now Casa, the iPhone board

Asked for by the owner on 18/12/2026: "Casa v4 shall be the main true casa board please remove casa iphone and
make the casa v4 the new casa iphone". Done live through the owner's browser on 18/12/2026, about 23:00 Melbourne.

- **Rollback first:** both boards were copied to hidden, admin-only dashboards and checked identical:
  `rollback-casa-v4-18-12` and `rollback-casa-iphone-18-12`. Atlas PC was copied to
  `rollback-casa-switch-halo-preview-pc-18-12` before its one-link change.
- **`casa-v4` (now "Casa · iPhone"):** keeps its own Home and six room pages unchanged. The 36 pages it lacked were
  copied from `halo-preview-iphone` as they were (Garage, Guest room, Lighting, Climate, Cameras and the six camera
  pages, Security, Energy, Bills and its nine sub-pages, Entertainment, House health, Network, Alerts, House map,
  Weather, Bin day, Family, People, Automations, Tracked devices, Scenes), with the 18 button-card templates they use
  (no name clashes). Every `/halo-preview-iphone/...` link on the board, 127 on Casa v4's own pages included, now
  points at `/casa-v4/...`; none is left. Pages its Home menu links to became sub-pages with a back arrow to Home;
  Entertainment and Scenes stay as tabs because nothing links to them. Dashboard title and sidebar name "Casa · iPhone",
  phone icon, visible to all users. Saved after a fresh re-read, then read back identical. Checked at 390 px: Home,
  Bills and the side menu open, and the menu stays on `casa-v4`.
- **`halo-preview-iphone`:** deleted from Home Assistant on 18/12/2026 at about 23:15 Melbourne, on the owner's yes
  ("Delete it now"). Just before, its live configuration was checked identical to `rollback-casa-iphone-18-12`, and no
  other dashboard still linked to it. To restore it, create a dashboard at that path and paste the rollback copy in.
- **Atlas PC:** its dashboard switcher entry "Halo · iPhone" (`/halo-preview-iphone`) now reads "Casa · iPhone" and
  opens `/casa-v4`. No other dashboard, automation or script on record links to the old path. Home Assistant's
  default dashboard is still Solstice. Which board the owner's phone app opens is set on the phone itself.
- Languages: both boards already used the same Simplified Chinese switch; nothing changed there.

---
### [ATLAS] [DOCS] Broken-card audit of Atlas, nothing changed live

Asked for by the owner on 18/12/2026 ("You pick"). Read-only audit of `halo-preview-pc` in the owner's Chrome;
no save. Full record: `docs/casaray-v3/ATLAS_CARD_AUDIT_2026-12-18.md`, task TASK-047.

- **Checked:** 41 pages, about 2,650 cards, 303 entity IDs against the live state list and registry; every page
  opened and searched for error cards and "No data"; 17 custom card types loaded; 29 navigation links resolve.
- **Broken:** 5 cards show "Entity not found" (Parents' room and Lighting main light, Energy fossil fuel share,
  Automations Hue "Coming home", plus the hidden V2 Parents' room). 23 language card pairs (Automations and four
  hidden V2 pages) read the dead `input_boolean.chinese_dashboard`, so they stay English when Atlas is in Chinese.
- **Proposed, waiting for the owner:** four binding repairs and one choice about the parents' room main light.
- **Atlas, Halo, Casa, `casa-v4`, Home Command:** not changed. Halo, Casa and `casa-v4` were not read.

### [LIVE TEST] Home Command: room comfort card

Asked for by the owner on 18/12/2026. Not deployed from this repo.

- **Card:** the Temperature & Humidity Card (`custom:temperature-humidity-card`), already installed through
  HACS. The owner chose it over a copy first built in this repo ("Switch to installed card"), so that copy
  and its node checks are gone. Gauge with temperature, humidity where the room has a sensor, 24-hour min and
  max with a trend line, and a Cold, Warm, Dry, Humid or unavailable label. Reads sensors only.
- **Rooms:** Living room, Parents' room and Dining, in English, Cantonese, Khmer and Simplified Chinese. The
  old temperature and humidity tiles are gone from those pages; the top strip and history graphs stay.
  The card draws "Humidity", "Min" and "Max" in English.
- **Live boards (outside the repo, 18/12/2026, owner's word):** Solstice parents' room; Halo Ray's room and
  parents' room; Atlas Ray's room and parents' room. CasaRay Living House unchanged. Rollback copies are in
  Chrome on the owner's PC, not here. See `docs/casaray-v3/COMFORT_CARD.md`.
- **Checks:** a gate rule for the card (V3-049) and a unittest file.
### [DOCS] CLAUDE.md brought up to date

Asked for by the owner on 18/12/2026 ("Improve claude.md file"). Rule files are Tier 3, so this waits on the
owner's merge.

- **Root `CLAUDE.md`:** cut from 522 to about 290 lines. It now opens with the dashboards and their Home
  Assistant paths (Home Command shows as Solstice in the sidebar; CasaRay · Living House listed), a repository map and the V3 commands and gates. Entity rules point at the current lists (the
  manifest's supplements and the 29/11 ID list) instead of only the 05/09 export. Language rules cover the four V3
  locales and what each live board shows. Rules added from the owner's standing instructions: unavailable never
  shows as 0 W, Off or Closed; validate before any approved reload and prefer a subsystem reload; native cards
  first; kiosk changes are Tier 3. The V2 geometry and chip-strip conventions are kept as short rules with their
  DR and check numbers, marked V2-only.
- **`design/casaray-v3/CLAUDE.md`:** the entity, current-dashboard and language facts updated, and the commit
  check now names the build-line paths in `AGENTS.md` section 1 instead of `design/casaray-v3/` alone.
- **Unchanged:** both standing rules (Context First item numbering kept, since skills cite it), the *Do not
  touch* list, every approval gate, and `AGENTS.md`. No dashboard, script or source file changed.

### [LIVE TEST] Home Command: Laundry page with the Miele washer, status only

**Live 18/12/2026, with the owner's yes ("4 boards: CasaRay, Halo, Atlas, Solstice"):** the Laundry page was
added straight to four live boards through the owner's browser, as one new hidden sub-page each, not by pasting
the generated file. Before each save the board was re-read, copied to a hidden admin-only rollback dashboard
(`rollback-laundry-<board>`), checked against that copy, then saved and read back.

| Board (sidebar name) | HA path | Way in |
|---|---|---|
| Solstice (the live Home Command) | `casaray-v3` | Laundry tile in the Rooms status grid, after Fridge door |
| Halo · iPad | `halo-preview-ipad` | Laundry / 洗衣房 tiles after Guest room on Rooms |
| Atlas PC | `halo-preview-pc` | the existing "Laundry · Miele TwinDos" heading on Rooms now opens it |
| CasaRay · Living House | `casaray-living-house` | Laundry in the card's left side panel |

Each live page uses native heading, tile, markdown and button cards only, the board's own theme, header and
menu, and shows the washer as Unavailable while HA cannot reach it. Casa iPhone was not touched. To undo one
board, save its `rollback-laundry-*` copy back over it, but re-read first: other agents edited these boards
the same night.

Requested by the owner on 18/12/2026 ("Add miele washer card to laundry room"). The notes below describe the repo change; the live boards are covered above.

- **Added:** a new Laundry page on Home Command (`casaray-v3`, all four language builds) showing the washer's
  status, program, time remaining, finish time, program phase, door, fault and temperature, plus a chip strip
  with status, time left and door. A Laundry tile on the Rooms board opens it.
- **Status only:** the washer's start and stop buttons and its power switch are not on the page.
- **Unavailable shown honestly:** native tiles show Home Assistant's own Unavailable, and the chips say Offline
  or No data. Every washer entity was `unavailable` in the 05/09/2026 export; today's state was not checked.
- **Entities:** all eight are in the 05/09/2026 export and the owner's 29/11/2026 entity list.
- **Atlas, Halo, Casa:** not affected. Their configurations are not in this repository and none was changed;
  Casa (`halo-preview-iphone`) is left to its own agent. Carrying the page to them is a production change that
  needs the owner's approval.
- **Strings:** Cantonese and Khmer are drafts that need a native reader, like the rest of those catalogues.
### [PRODUCTION] Person Tracker Card live on Solstice, Atlas, Halo and CasaRay · Living House

Asked for by the owner on 18/12/2026; he named the four boards for the live change. V3-048.

- **What:** a Person Tracker Card for Raymond, Vinh and Ai Q, Compact layout, with a heading and a note
  that names the card. In Git it is a new band at the end of Home Command's People page, in all four
  language builds.
- **Solstice (`casaray-v3`, Home Command's sidebar name now):** one section added live on People.
- **Atlas:** one section added live on People (not stored in Git).
- **Halo:** one section added live on People, before the navbar (not stored in Git).
- **CasaRay · Living House:** a new People page, since its Home page is a single full-screen card.
- **Casa:** not affected. Maintained by Dot; left unchanged.
- **Raymond's ID:** `person.raymond`. The Git build's older People tiles still use the dropped
  `person.raymond_du`; live Solstice already uses `person.raymond`.
- **Checked:** build check, validator, `ha_validate.sh`, the V3 tests, and each live board read back and
  viewed (three cards, no error card from this change). Before-hashes and undo steps are in
  `docs/casaray-v3/PERSON_TRACKER_LIVE_2026-12-18.md`.

### [FIX] Halo: solar totals in kWh; Casa part held

Approved by the owner on 18/12/2026 ("Save both rounds").

- **Halo (iPad):** on Energy, the solar "this year" and "lifetime" tiles show kWh (for example 7,537 kWh)
  instead of a long raw Wh number, in English and Chinese. Nothing else changed: the board had been changed
  by another agent since the draft (Laundry page, Person Tracker), so the change was rebuilt on the current
  board and that work was kept. Read back after saving.
- **Casa (iPhone): not saved.** The drafted Casa changes (pinyin moved above headings, buttons, camera
  buttons and text cards in Chinese mode; the purifier tile's pinyin) were for `halo-preview-iphone`, which
  was merged into `casa-v4` and removed on 18/12/2026 before the save. They wait for the owner's decision.
- **Removed:** nothing. **Unchanged:** the same pages, entities and actions.

### [FIX] Halo and Casa: rows that fit, Entertainment tidied

Approved by the owner on 18/12/2026 ("Save both") after seeing a before-and-after picture.

- **Why:** Home Assistant makes a tile at least half a row wide, so tiles set narrower were pushed onto rows
  of their own. A sweep of the pages found five that needed fixing.
- **Halo (iPad):** the Entertainment status row fills the width again, sockets sit in a 2x2 grid, the Garage
  power readings line up, and three long Chinese state words wrap instead of being cut off.
- **Casa (iPhone):** on Entertainment, TV controls and Power share a row and the app buttons sit in one row.
- **Removed:** six TV app buttons on Casa that did nothing when tapped.
- **Unchanged:** the same pages, entities and actions; both were read back after saving.

### [FIX] Halo and Casa: Chinese state words, tidier room pages

Approved by the owner on 18/12/2026 ("Save both") after seeing a before-and-after picture.

- **State words in Chinese:** in Chinese mode, tiles that showed Home Assistant's English state words (On, Off,
  Unavailable) now show Chinese with pinyin, on both dashboards.
- **Pinyin above names:** Casa tile names that had the pinyin on the same line, and were often cut off, now show
  it small above the characters, as Halo does; long names wrap.
- **Removed:** TV app buttons that did nothing when tapped and only said Unavailable or Not supported.
- **Hidden while offline:** cards for devices that had been offline for 14 days hide until the device is back.
  The House health, Tracked devices and Alerts pages still show them.
- **Unchanged:** the same pages, entities and actions; both were read back after saving.

### [FIX] Halo and Casa: Simplified Chinese, and one language at a time

Approved by the owner on 18/12/2026 ("Simplified", then "Save both") after seeing before-and-after pictures.

- **Simplified Chinese:** all Chinese on both dashboards now uses Simplified characters.
- **One language at a time:** English mode shows English only; Chinese mode shows Chinese with pinyin and no
  English. Labels written as "Chinese · pinyin · English" now have an English copy and a Chinese copy.
- **Names fit:** on the room pages, tile names that were cut off now wrap, and in Chinese the pinyin sits small
  above the characters.
- **Hidden while missing:** cards for a ceiling switch that no longer exists in Home Assistant are hidden until
  it is back.
- **Unchanged:** the same pages, entities and actions; both were read back after saving. Home Assistant's own
  words (On, Off, "4 hours ago") still follow the signed-in user's language.

## 17/12/2026

### [HALO] Halo iPad: room standard, both languages, and all eight Classic pages retired

Asked for by the owner on 17/12/2026: bring Halo up to the Atlas PC and Casa v4 structure, keep Halo's look.
Live board `halo-preview-ipad` only. Atlas, Casa, `casa-v4` and Home Command were read for comparison and not
changed. Reusable helpers are in `src/halo/` (no entity IDs, no live config).

- **Rooms:** Living room, Parents' room, Ray's room, Dining, Kitchen, Guest room and Garage use "01 / Room"
  artwork with readings on the image and "02 / Room controls" beside it. Rooms without a sensor leave the
  reading blank. The Garage freezer stays read-only.
- **TVs:** Living room, Dad's, Ray's and the guest TV share one layout with power on the right and a
  YouTube, Netflix and Prime row, using the action each TV supports. The guest TV shows disabled slots.
- **Language switch:** English mode shows English; Chinese mode shows Traditional Chinese, Pinyin and
  English across headings, cards and settings. View titles stay bilingual because HA cannot switch them.
- **Home, Rooms, House Map, Weather and Energy:** bin reminder in the top bar, duplicate cards removed.
- **Details sections:** plug settings, air purifier, scenes and device information moved from Classic pages.
  Parents' room gains its LED strip, as on Atlas.
- **Classic pages retired:** Kitchen, Living room, Ray's room, Parents' room and House health on 17/12, then
  Garage, Dining and Security on 18/12 with the owner's yes, after every incoming link was moved and a rollback
  copy made. Garage Details holds the freezer readings and plug settings, all read-only, and the freezer tiles
  no longer open anything. Dining Details holds the pet feeder settings. Security and Cameras open each
  camera switch's own controls in place, and Security now lists the entrance and parents' door sensors. The
  north wall camera's privacy, notification, siren and direct-stream entities no longer exist in Home
  Assistant, so there was nothing to move for them. The left menu's More list lost its eight Classic links.
- **Checked in a browser:** every page in English mode at iPad landscape and portrait width, with no
  sideways scrolling, and the Chinese twins by a local preview. Not yet checked on the iPad itself. No device
  was operated.
- **Rollback:** three full copies of the board were saved on the owner's PC, the last one just before the
  final three Classic pages were retired.

### [FIX] Halo and Casa: leftover Overview button removed

Approved by the owner on 17/12/2026. On the Classic Parents' room page an old Overview button opened Home
Assistant's own Overview page, outside the dashboard, and on Casa it sat partly under the Menu button. It is
removed from both dashboards. Nothing else changed, and both were read back after saving.

### [FRAMEWORK] The iPhone dashboard is now named Casa

Approved by the owner on 17/12/2026. Closes registry gap G8.

- **Name:** Home Assistant's sidebar and the stored title now say "Casa · iPhone" instead of "Halo · iPhone".
- **Labels:** the small HALO label at the top of 36 pages now says CASA. Nothing else on those pages changed.
- **Address unchanged:** it is still `halo-preview-iphone`, so links and bookmarks keep working.
- **Stored configuration verified:** read back after each save. Only the title, those labels and one picture description differ.

### [FIX] Halo and Casa: small layout fixes

Approved by the owner on 17/12/2026 after seeing a before-and-after picture. Styling and card sizes only: no
card, device or link changed.

- **Both:** the last degree sign in the weather cards no longer fades out. The weather word on Climate fits.
- **Casa:** on the Classic Security page the fridge door card no longer runs under the graph. Four names there
  and one date on Home subscriptions now fit.
- **Halo:** the house picture on Home sits higher. The door cards and graph on Classic Security fill the width,
  and a long Chinese status on Classic House health fits.
- **Stored configuration verified:** both boards were read back after saving and match the approved drafts.
- **Checked in a browser:** 25 live pages per board, in the language each device uses. Nothing is cut off.
- **Not yet checked on the devices:** the owner's iPad and iPhone.
- Atlas, Home Command and `casa-v4`: not changed.

### [FRAMEWORK] Halo and Casa: Atlas's menu on the left, and a Scenes page

Decision record: V3-047. Closes registry gaps G2, G3 and G5. G4 (bills) became exception E4. The owner saw
the drafts and approved saving both boards on 17/12/2026.

- **Menu position (G2).** Halo has a bar fixed on the left. Casa has a Menu button at the top of every page,
  and the menu slides out from the left. Each keeps its own colours, shape and icons.
- **Menu contents (G3).** The same destinations in the same order and groups as Atlas: Home, House Map,
  Rooms, Controls, Security, Utilities, Weather, Bin Day, Bills, Family and More. "Edit dashboard" shows to
  administrators only, as on Atlas. The registry's note about a "Rate comparison" entry was out of date:
  Atlas's menu no longer has one.
- **Scenes page (G5).** The 29 scenes on Atlas's Scenes page, in the same four groups. Each asks for
  confirmation first, as on Atlas.
- **Bills (G4).** Owner's choice: Halo and Casa keep their own 11 bills pages (E4).
- **Removed from both boards:** the old button menu under 39 pages, and Home's second strip (Online safety,
  People, Automations, Tracked devices). All of those pages are in the new menu.
- **Kept:** no Cameras buttons on the room boards (E1; Cameras is in the menu's Security group), each
  device's language (E2) and the language switches (G6).
- **Halo spacing:** the menu takes 76 px of width, so headers, some status tiles, the climate forecast and
  the scene buttons were tightened. No card was removed and no page reads a different device.
- **Stored configuration verified:** both boards were read back after saving and match the approved drafts.
- **Checked in a browser, before saving:** all 51 pages of each board, at 1180 x 820 and 390 x 844, in
  English and Chinese. No page scrolls sideways, every page has the menu, and the change cuts off no text.
  One scene was pressed on Casa with device commands blocked: it asked first, then sent that scene only.
- **Not yet checked on the devices:** the owner's iPad and iPhone.
- Atlas, Home Command and `casa-v4`: not changed.

### [FIX] Casa v4: pages no longer open without their layout

Changed on the `casa-v4` preview only. Approved by the owner on 17/12/26.

- Cause: `card-mod` only styles cards that load after it, and Home Assistant does not wait for it. When it
  was late, the outermost card stayed unstyled until the page was reopened.
- Fix: every page now sits inside `custom:mod-card`, which is part of `card-mod`. Home Assistant holds the page
  back until that card exists, so the page is drawn once and fully styled. Nothing else on the pages changed.
- Checked by delaying `card-mod` on purpose. The old pages lost their layout at 0.4 and 1.5 seconds. The new
  ones came up fully styled at every delay tried, from 0.4 to 6 seconds, and all seven pages were covered.
- Known: if `card-mod` takes more than 2 seconds, Home Assistant shows its own "Configuration error" card
  until it arrives, then the page appears. Without `card-mod` installed, the pages would not open.
- Not yet checked on the iPhone itself. Atlas, Halo, Casa and Home Command: not changed by this fix.

### [CASA] Casa v4: "All off" in Ray's room and Dining

Decision record: V3-046. Changed on the `casa-v4` preview only.

- Each room has a full-width "All off" at the top of Quick actions. It turns off that room's lights only:
  never the desk plug, TV, shade or pet feeder.
- It names the lights it can reach, and does nothing when none of them answer.
- Checked at iPhone size in English and Chinese: no error cards, nothing cut off. Each button was pressed
  with device commands blocked and sent one command, for that room's lights. Not yet tried on the real lights.
- Known, and older than this change: a Casa v4 page sometimes opens without its side margins and top bar
  layout, because the `card-mod` styling arrives late. It stayed that way in 1 of 16 fresh loads on a PC.
  Reopening the page clears it. Fixed later the same day, see the entry above.
- Atlas, Halo, Casa and Home Command: not affected, stored configuration identical before and after.

### [CASA] Casa v4: Ray's room and Dining

Decision record: V3-045. Changed on the `casa-v4` preview only.

- Added both rooms from the owner's photos. Their cards on Home and Rooms now open in Casa v4.
- Ray's room quick actions: Focus, Reading, Sleep and Night. Dining: Dinner, Bright, Clean and Night. Each
  one uses a light scene that is already on the live iPhone dashboard.
- Left out because no real device exists: Ray's air-con, speaker and timers, and Dining's sockets, speaker,
  air-con, timers and room sensors. "All off" is in the photos but is a new control, so it waits for the owner.
- Checked at iPhone size in English and Chinese: no error cards, nothing cut off. Buttons were pressed with
  device commands blocked. Not yet tried on the real lights or on the iPhone itself.
- Known: names and states on Home Assistant's own tiles, such as "Ceiling light", stay in English.
- Atlas, Halo, Casa and Home Command: not affected, stored configuration identical before and after.

### [FIX] Atlas Ledger: editing and saving an existing bill works again

Atlas Ledger is the bills app that Atlas links to. It runs on the owner's PC only. Its code and data are
kept out of this public repository, so this entry is the only record of the change here.

- **Cause:** the app makes a new page key each time it starts. A page opened before a restart kept the old
  key, so every save was refused before it reached the bill.
- **Fix:** an open page now gets the current key from the app and saves normally. Only the fields that were
  changed are written, always to the same record.
- The Edit form now holds every bill, payment, discount, source and notes field. "Amount we paid" sits
  beside the payment status, shows in the register and counts in totals and charts.
- The form says when changes are unsaved, saving, saved or failed, and asks before closing with unsaved edits.
- With the owner's approval, one real bill was edited, saved, reloaded and put back. No other bill changed.
- Atlas, Halo, Casa and Home Command: not affected. Halo and Casa have no copy of this register.

### [CASA] Casa v4: Good night also turns off the ceiling lights

Decision record: V3-044. Changed on the `casa-v4` preview only.

- Good night on Home now also turns off the ceiling lights in Ray's room, the Parents' room and the
  dining room. It already turned off the Hue lights in the living room, dining room and Ray's room.
- It leaves the Parents' light strip alone, because the Sleep button uses it as a night light.
- The button was pressed with device commands blocked, and sent one command to those six lights. Not yet
  tried on the real lights or on the iPhone itself.
- Atlas, Halo, Casa and Home Command: not affected, stored configuration identical before and after.

### [FIX] Unpaid bills show on Home again

Decision record: V3-043. A fix to shared behaviour. No dashboard's look changed.

- **Cause:** "Needs attention" took its total from `sensor.bills_unpaid_count`, which has been
  unavailable since 12/12/2026. Gap G10 first blamed an old gas switch. That was wrong.
- **Fix:** Home counts the same six paid switches as the Bills boards. If a switch is missing, it counts
  as not reporting, never as paid.
- Home Command was changed and checked first. Then Atlas, Halo and Casa, with the owner's approval.
- Atlas, Halo, Casa and Home Command: one template changed on each Home board, each stored copy matched
  the build, and each page now shows the unpaid bill. Backups were taken first.

### [CASA] Casa v4: quick actions in the Parents' room

Decision record: V3-043. Changed on the `casa-v4` preview only.

- Added All off, Relax, Sleep and Reading, as in the owner's photo. They control the ceiling light and
  the light strip only, and a button does nothing while its light is offline.
- Each button was pressed with device commands blocked, and sent one command to the right lights. Not
  yet tried on the real lights or on the iPhone itself.
- Atlas, Halo, Casa and Home Command: not affected by this change.

### [CASA] Casa v4: slide-out menu, photo-led Home, Parents' room and Kitchen

Decision record: V3-042. Changed on the `casa-v4` preview only.

- Replaced the icon strip with a menu that slides out from the left. It lists Atlas's boards in
  Atlas's order.
- Home now shows the cards in the owner's Casa photos (exception E3 in the registry).
- Added the Parents' room and the Kitchen. They use only controls the live iPhone dashboard already has.
- Checked at 390 × 844 in both languages: nothing cut off, no sideways scrolling, no error cards. The
  stored copy matched the build. Not yet checked on the iPhone itself.
- Found gap G10: Home on the live dashboards misses the unpaid gas bill. Fixed the same day, above.
- Atlas, Halo, Casa and Home Command: not affected, stored configuration identical before and after.

### [CASA] Casa confirmed, its design source recorded, and Casa v4 started

Decision record: V3-041.

- The owner confirmed that Casa is the iPhone dashboard, `halo-preview-iphone`, and supplied the
  photos its look must follow.
- Added `casa-v4` to Home Assistant as a separate, administrator-only preview with Home, Rooms and
  Living room. The stored copy matched the build, and it was checked at 390 × 844 in both languages:
  nothing cut off, no sideways scrolling, no error cards. Not yet checked on the iPhone itself.
- Deleted `casaray-v3-next` from Home Assistant at the owner's request, after a checked backup.
- Atlas: not affected, not opened for writing. Halo: not affected, not opened for writing. Casa: not
  affected, stored configuration identical before and after. Home Command: not affected, stored
  configuration identical after the deletion.

### [DOCS] Atlas-led shared framework and independent visual identities

Documentation and rules only. No live dashboard was changed. Decision record: V3-040.

**Added**

- Official names and platforms: Atlas (PC), Halo (iPad), Casa (iPhone), and Home Command for live
  testing. See the [registry](docs/DASHBOARD_REGISTRY.md).
- Atlas as the authority for structure, with lists of what is shared and what is independent. See the
  [architecture](docs/DASHBOARD_ARCHITECTURE.md).
- Rules for keeping each look separate, and responsive layout standards. See the
  [design standards](docs/DESIGN_STANDARDS.md).
- The Home Command testing steps, production approval, cross-platform regression checks, change
  labels and commit conventions. See the [development workflow](docs/DEVELOPMENT_WORKFLOW.md).
- `AGENTS.md` section 11 and a matching section in `CLAUDE.md`, so every agent reads the rules.

**Changed**

- Every deployment to Atlas, Halo or Casa now needs the owner's approval. The standing approval for
  routine upgrades covers Home Command only.
- The V3 design rules no longer put the iPad first for structure or let each device set its own
  hierarchy.

**Known gaps**

- The live dashboards do not meet every rule yet. The registry lists nine gaps, including navigation
  position, the bills pages and the shared theme.
