# CasaRay V3 — decision log

Dated design decisions for V3, newest first. Each entry says what was decided,
why, and whether the owner has approved it. V2 (`dashboards/casaray_v2.yaml`)
and `ha-deploy` are unaffected by everything here.

---

## V3-049 · 18/12/26 · Room comfort card on Home Command's rooms

**Status:** owner asked for it on 18/12/26 ("Swap out the temp and humidity cards for these in every room",
with a picture of a "Temperature & Humidity Card"). Draft PR. The same card went live the same evening on
Solstice, Halo and Atlas at the owner's word ("4 boards - CasaRay - Halo - Atlas - Solstice"), outside this repo.

- **The installed card, not a repo copy.** The card in the picture is already installed through HACS
  (`custom:temperature-humidity-card`). A first draft built a look-alike in `src/casaray_v3/cards/`; the owner
  chose the installed card ("Switch to installed card") and the copy and its node checks were removed.
  Details and options: `docs/casaray-v3/COMFORT_CARD.md`.
- **Rooms:** Living room, Parents' room and Dining. Their temperature (and Parents' humidity) tiles are
  replaced by the card in a band of its own after every native reading, with a note naming the product
  (V3-027 rules). The chip strip at the top of each page keeps the same readings natively, so the page still
  answers if the card is missing. The 24-hour history graphs stay.
- **Language:** title and the five state labels come from the catalogue in all four languages. The card draws
  "Humidity", "Min" and "Max" in English; the band's note says so.
- **Gate:** `validate_dashboard.py` allows the card on those three views only, checks its options, that its
  entities are sensors and that every state label is set. `C.WORKING_CUSTOM` (V3-027's adopted set) is unchanged.
- **Not changed:** Ray's room (no temperature card in Home Command, FP300 IDs not in the verified list),
  Kitchen (fridge readings), Climate (not a room), and Casa iPhone (owned by another agent).
## V3-048 · 18/12/26 · Person Tracker Card on People (Home Command)

**Status:** owner request on 18/12/26: "Add person tracker to dashboards", with a photo of HACS showing
Person Tracker Card v1.4.21 installed and added to the dashboard resources. Built in Git for Home Command
only. Atlas, Halo and Casa are not in this repository, so they are not changed here; the live boards were
changed by hand the same evening (below).

**Live, 18/12/26 (owner's yes: "4 boards - CasaRay, Halo, Atlas, Solstice").** Applied from the owner's
PC Chrome, one board at a time, each read fresh immediately before its save and read back after. Recorded in
[PERSON_TRACKER_LIVE_2026-12-18.md](../../docs/casaray-v3/PERSON_TRACKER_LIVE_2026-12-18.md): Solstice
(`casaray-v3`), Atlas (`halo-preview-pc`) and Halo (`halo-preview-ipad`) each gained one section on People;
CasaRay · Living House (`casaray-living-house`, a single panel page) gained a People page. Casa iPhone untouched.

- **One card per person, three people.** `person.raymond`, `person.vinh_du` and `person.ai_q_huang`, the
  IDs the Green has now (live lookup 18/12/26). `person.chatgpt` is left out: it is not a household member.
- **`person.raymond`, not `person.raymond_du`.** The Green dropped `person.raymond_du` by 29/11/26 and a
  live lookup by ID on 18/12/26 found only `person.raymond` (state home). It enters the authority through
  `docs/live/verified_entities_2026-12-18.txt`. The native tiles above it still name `person.raymond_du`
  and draw it as No data; renaming those is a separate decision (ENTITY_DIFF_2026-11-29 declined a
  name-only guess).
- **Its own band, after every native reading,** as V3-027 does for other HACS cards, with a note that names
  the card. Two across on the wall, one across on a phone; three across left the phone with empty cells.
- **Read-only, few options.** Compact layout (Classic was tried live first: with no person pictures in
  Home Assistant it drew a 330 px card with an empty middle; Compact is 115 px), `tap_action` more-info, and a `state:`
  list that names home, away, unknown and unavailable in the board's language. Not reporting reads No data
  or Offline, never Away. No map link, weather or extra chips. The card finds each phone's battery and
  activity sensors from the person's own trackers, so no sensor ID is written.
- **Languages.** The card translates its own words into en, it, fr, de and nl only, so times such as
  "2 hours ago" stay English on the Cantonese, Khmer and Simplified Chinese builds; the note says so.

**Gate:** `validate_dashboard.py` allows the card on People only, with these options only
(`tests/v3/test_person_tracker_v3_048.py`).

**Open, for the owner:** applying it to Home Command; whether Atlas and Halo get the same card (a live,
Tier 3 change); and whether the People tiles move to `person.raymond`. Casa stays with Dot.

## V3-047 · 17/12/26 · Halo and Casa get Atlas's menu and a Scenes page

**Status:** owner approved on 17/12/26, after seeing the drafts: save both boards, and keep the bills pages
inside each board.

- **One menu list, Atlas's.** Same destinations, order and groups. Halo shows it as a fixed bar on the left.
  Casa slides it out from the left, because a full menu does not fit beside content on an iPhone.
- **Bills stay inside Halo and Casa** (exception E4). Atlas Ledger's bill list runs only on the owner's PC,
  so linking to it would give the iPad and iPhone a page they cannot open.
- **Scenes ask first on the Scenes page only.** The same scenes on the Lighting page still run on one tap,
  which is how Atlas works too.
- **The language switch stays at the top of each page,** not in the menu as on Atlas (G6 is still open).

**Open, for the owner:** a tap-through on the real iPad and iPhone.

## V3-046 · 17/12/26 · Casa v4: "All off" in Ray's room and Dining

**Status:** owner approved on 17/12/26: "yes add all off to ray's room and dining". It answers the first
open point in V3-045.

- **It turns off that room's lights only.** In Ray's room, the ceiling light and the night light, never the
  desk plug, TV or shade. In Dining, the ceiling light and the dining lights, never the pet feeder.
- **It sits first in Quick actions, full width.** The photos put it first. The four buttons already there
  were kept, so a fifth in two columns would have left a gap.
- **It names the lights it can reach.** With Dining's Hue lamps offline it reads "Ceiling light".

**Open, for the owner:** when Casa v4 replaces the live iPhone dashboard.

## V3-045 · 17/12/26 · Casa v4 gets Ray's room and Dining

**Status:** owner approved on 17/12/26: "now build ray's room then dining", then "yes save ray's room and
dining to casa-v4".

- **Both rooms follow the owner's photos**, on the `casa-v4` preview only. Cards in the photos with no real
  device behind them are left out, not faked.
- **Quick actions use only scenes the live iPhone dashboard already has.** Dining's do nothing, and say
  "Lights offline", while its Hue lamps are not answering.
- **Ray's desk plug is shown, not switched.** Tapping it opens the live Ray's room controls.

**Open, for the owner:** whether to add the photos' "All off" to both rooms; and when Casa v4 replaces the
live iPhone dashboard.

## V3-044 · 17/12/26 · Good night on Casa v4 includes the ceiling lights

**Status:** owner approved on 17/12/26: "yes make good night turn off the ceiling lights too". It answers
the first open point in V3-043.

- **Good night turns off the three ceiling lights** (Ray's room, the Parents' room, the dining room) as
  well as the Hue lights it already covered. This is a new control, on the `casa-v4` preview only.
- **The Parents' light strip is left alone.** The owner was asked about ceiling lights only, and Sleep
  uses the strip as a night light.

**Open, for the owner:** when Casa v4 replaces the live iPhone dashboard.

## V3-043 · 17/12/26 · Home counts unpaid bills itself, and Casa v4 gets the Parents' room quick actions

**Status:** owner approved both on 17/12/26: "yes add the quick actions and fix the gas bill".

- **Home counts the six paid switches that the Bills boards use.** It relied on
  `sensor.bills_unpaid_count`, a template sensor that nothing has provided since the 12/12/26 restart. The
  owner had been told the cause was an old gas switch. The fix was widened to the real cause, so every
  unpaid bill shows, not only gas.
- **Applied to Home Command first, then Atlas, Halo and Casa.** It is shared behaviour, so the same
  template went to all four. Their looks did not change.
- **The Parents' room quick actions are new controls**, limited to the ceiling light and the light strip.
  "All off" never touches the sockets or the air-con. Sleep uses the Hue Nightlight scene.

**Open, for the owner:** whether Good night on Casa v4 also turns off the ceiling lights; and when Casa
v4 replaces the live iPhone dashboard.

## V3-042 · 17/12/26 · Casa v4 has a slide-out menu, and its Home follows the photos

**Status:** owner decision. It answers the first two open points in V3-041.

- **The menu slides out from the left.** It replaces the icon strip and gives the cards the full width
  of the phone.
- **Casa's Home shows the cards in the owner's photos**, not Atlas's card list. This is exception E3 in
  `docs/DASHBOARD_REGISTRY.md`. Atlas still sets the boards and their order.
- **The Parents' room and then the Kitchen were built next**, at the owner's request. Cards in the photos
  with no real device behind them are left out, not faked.

**Open, for the owner:** the Parents' room quick actions in the photo (all off, relax, reading, sleep),
which would be new controls; and when Casa v4 replaces the live iPhone dashboard.

## V3-041 · 17/12/26 · Casa is the iPhone dashboard, and its look follows the owner's photos

**Status:** owner decision.

- **Casa is `halo-preview-iphone`.** The mapping in V3-040 was inferred; the owner has now confirmed it.
- **Casa's look follows the 20 photos the owner supplied.** Atlas still sets the boards and their order.
  The photos stay out of this repository because they show household details.
- **Built as Casa v4**, a separate dashboard (`casa-v4`), so the live iPhone dashboard is untouched.
  Home, Rooms and Living room come first.
- **`casaray-v3-next` is deleted.** The owner chose it from the V3 dashboards offered. Home Command
  (`casaray-v3`) was not part of that choice.

**Open, for the owner:** the narrow icon strip or a menu that opens from the left; whether Casa Home
follows the photos' cards or Atlas's; and when Casa v4 replaces the live iPhone dashboard.

## V3-040 · 17/12/26 · Four named dashboards: Atlas leads structure, each keeps its own look, Home Command is for testing

**Status:** **owner instruction, 17/12/26.** Rules and documents only: no dashboard was changed.

- **Decided.** Atlas (PC) is the master for structure, functionality and card hierarchy. Halo (iPad)
  and Casa (iPhone) follow that structure and keep their own looks. Home Command is the live test
  environment. Production deployment needs the owner's approval.
- **Replaces.** The iPad-first rule, and the rule that each device decides its own information
  hierarchy, in this folder's `CLAUDE.md`. It also replaces Home Command's role as a production
  dashboard, which the owner had approved in the 14/12/26 Atlas cutover.
- **Narrows.** The TASK-035 standing approval names `casaray-v3` only, so it never reaches Atlas,
  Halo or Casa. The 12/12/26 instruction that let agents approve upgrades themselves (V3-036) does
  not cover deploying to those three either, because this rule is newer.
- **Branches.** The recommended `main` / `develop` model was compared with the existing one, and the
  existing one was kept. Reasons: `docs/DEVELOPMENT_WORKFLOW.md` section 5.
- **Still open.** The live dashboards do not meet every rule yet. Gaps G1 to G8 are in
  `docs/DASHBOARD_REGISTRY.md`.
- **Register.** No task or decision row was added here. Unmerged branches already use later `DEC`
  numbers than this one can see, so a new row would collide. Add it once they merge.

## V3-039 · 12/12/26 · Bills rebuilt natively, read-only; wall mode stays WallPanel

Decided: Bills joins `native:`. The new page shows each of the six bills
(paid or not, due date, amount, saving) and this year's totals, read-only;
every tile opens the classic Bills view, where V2's six "Record a payment"
scripts stay (manifest `migration.bills`, status retained), because recording
a payment changes the year-to-date totals and the owner already uses it there.
Every entity is an input helper from V2's Bills view in the owner's 29/11 ID
list. Wall mode: no new page. Home is already composed against the wall
render (V3-013), every board now fills the iPad (V3-036), and WallPanel's
screensaver is on the working root (V3-027). Kiosk Mode stays off (lockout
risk, owner's call).
Owner: Ray, 12/12/26, "Finish the rest" on the list that named the bills view
and wall mode.

---

## V3-038 · 12/12/26 · 3D render prompts and overlays; automation review

Decided: the 3D isometric renders ship as prompts plus `picture-elements`
overlay templates in `docs/casaray-v3/renders/README.md`, not as board
cards, because the images do not exist yet and a card pointing at a missing
image would show a broken frame. Overlays use only entities already on V3
boards and open more-info on tap, so they add no device control.
Automation review in `docs/casaray-v3/AUTOMATION_REVIEW_2026-12-12.md`:
no change made; finding A-1 (alerts do not re-raise after a restart) is left
for the owner because it changes when alerts fire.
Owner: Ray asked for the full upgrade on 12/12/26 (see V3-036).

---

## V3-037 · 12/12/26 · Easy Home, the parents' page; new pages get the band gate

**Status:** agent change under the owner's instruction of 12/12/26 (see V3-036), on
`casaray-v3/agent-upgrade-20261212`. DEVELOPMENT ONLY — NOT DEPLOYED.

1. **Easy Home (`easy-home`, a new view).** One screen for the parents, in plain words with
   large targets: who's home, the weather now, the Parents' room (its Hue room light, the blind
   with open and close only, the temperature, the air-con in words, read-only), the front door
   camera, and four big buttons to Parents' room, Cameras, Weather and Rubbish collection. Every
   card but the room light copies one already on a V3 board, with the same entity and control.
   English, Cantonese and Khmer strings; Simplified Chinese has the title and falls back to English
   for the intro.
2. **One new entity: `light.parents_room_parents_room`.** Its ID is in the owner's 29/11 ID list,
   and it answered live through the connector on 12/12 as "Parents Room", area Parents Room, off.
   It is added through a new supplement, `docs/live/verified_entities_2026-12-12.txt`, with the
   same two kinds of evidence V3-031 asks for. A light tile is a new control on a new page; the
   owner's 12/12 instruction covers it, and the light is a Hue group (no bulb-power switch).
3. **Reachable from everywhere.** Easy Home is the second Navbar route (after Home), and the first
   of Home's More boards, which also gains Parents' room, Living room and Kitchen so the band stays
   four whole rows. Weather and Rubbish collection link to it.
4. **New pages now get the band_grid 24 gate.** The build report had no `band_grid` for a
   `new_views` page, so the gate never ran on Weather or Rubbish collection. It does now, and it
   found a part-row More boards on each (fixed with one more link) and Rubbish collection's bins
   already sized for 24 (`scaled: true` keeps them four across).

## V3-036 · 12/12/26 · Every native board on the 24-unit band; the Living room's duplicate sensors removed

**Status:** agent change (Tier 0: generator, sources and gates), on
`casaray-v3/agent-upgrade-20261212`, stacked on PR #49 (V3-035) and PR #39 (TASK-037).
The owner's instruction of 12/12/26 ("Do all upgrade the dashboard ... no need for owner
approval, unless really need to ... your authorized to approve things yourself") covers the
whole 15-item upgrade list. DEVELOPMENT ONLY — NOT DEPLOYED.

1. **`band_scale: 2`.** A new opt-in view key, valid only with `band_grid: 24`. The build doubles
   every card width in the view's two-column sections (12 to full, 6 to 12, 4 to 8, 3 to 6),
   widens their sub-headings to full and draws More boards in its 24-unit shape. In a scaled view
   every card's `grid_options` states the size it actually draws (a button with an icon and a
   name is two rows whatever `rows: 1` says). Entities, actions, links and visibility do not
   change. Rooms and Security (written for 24 by hand in V3-035) do not use it.
2. **Sixteen views opted in:** Living room, Kitchen, Dining, Parents' room, Ray's room, Garage,
   Guest room, Lighting, Climate, Energy, People, House health, Network, Alerts, Weather and
   Rubbish collection. Every native view is now on the 24-unit band (UIA-001 to UIA-003).
3. **Hand fixes the gate asked for** so every band packs into whole rows on the wall iPad (24) and
   a phone (12):
   - six-scene rows (Living room, Dining, Ray's room, Lighting's Dining set) one row of six on the
     iPad, three across on a phone;
   - Lighting's fifteen Ray's room scenes: fourteen four across, the last full width;
   - Kitchen's plug settings one plug per row (LED | auto-off | turn off in);
   - Living room's power board four sockets then socket 5 | child lock;
   - Parents' air-con maintenance: the reset-filter button full width at the end;
   - Dining's light and wall switch side by side at half width, its nine sensors four across;
   - single trailing tiles widened (House health, Lighting's wall switches).
4. **UIA-011 closed.** Living room's Sensors showed the Hue motion, temperature and light level
   twice. The Other motion copies are gone; every entity is still on the page.
5. **Gates.** `build --check`, `validate_dashboard.py` (0 failed), `tests/v3` and
   `ha_validate.sh`. Simulated layout only: no screenshot of the device.

## V3-035 · 04/12/26 · Rooms and Security on the 24-unit band; the first batch of the UI polish pass

**Status:** agent change (Tier 0: generator source and a preview), prepared on
`casaray-v3/agent-ui-audit-20261204`. It is **stacked on PR #39** (TASK-037, head `01d6c8e`):
#39 rewrites the same Security and Rooms lines (camera renames, the fridge contact, No data for
IDs the Green dropped), and stale IDs come before layout. Merge it after #39.
DEVELOPMENT ONLY — NOT DEPLOYED. Nothing here reaches the live `casaray-v3` dashboard until the
live/repo reconciliation is settled: the live board carries 49 views and MCP edits that this
repository does not hold (`docs/casaray-v3/UI_AUDIT.md`).

1. **Why these two.** The offline audit of 04/12 (`docs/casaray-v3/UI_AUDIT.md`, 426 simulated
   measurements) found that every native view except Home and Cameras still lays its two-column
   bands out as if they had 12 units. Home Assistant gives them 24 (V3-023), so a heading sits
   beside its cards, `columns: 12` draws half the band, and tiles asked for 4 are clamped to 6.
   The brief's order is Home, then rooms, then cameras and security. Home and Cameras were done
   in V3-013 and V3-014. Rooms is the room index, and Security had the most clamped cards (21) of
   any view in that group.
2. **Rooms.** `band_grid: 24`. The chip strip and Room conditions go full width. The eight room
   tiles stay at 6, so they run four across on the wall iPad and two on a phone. More boards takes
   Home's four-across shape. `room_conditions` gains an optional `columns`; its default is
   unchanged, so no other view's output moves.
3. **Security.** `band_grid: 24`. Chips, Needs attention and the detection note go full width,
   and the twelve detection tiles take 6, so they run four across in three full rows. Two pairs
   of half-width sections replace the full-width Doors band and the full-width Camera health
   band. Neither band could pack into whole rows on both 24 and 12: three door tiles, or six
   camera tiles a quarter wide, leave a gap on one of them.
   - **Doors | Camera health:** the doors one per row over their 24-hour history, beside the
     camera summary over the six camera tiles, two across. The history and the summary are fixed
     at 4 rows, so each section is a heading and seven rows. The pair ends level whatever font the
     device draws, which an `auto` markdown height cannot promise.
   - **Motion | Sirens:** unchanged except that the siren note takes `rows: 2`, so the pair ends
     level. `note` gains an optional `rows`; its default is unchanged.
4. **Measured (simulated, fixture data; not the device).** Against PR #39's own build:

   | | Wall iPad, before | Wall iPad, after | Phone, before | Phone, after |
   |---|---|---|---|---|
   | Security | 2147 px, one 50 px hole | 2022 px, gaps of 8 and 7 px | 3320 px, "Classic V2 view" wraps | 3562 px, nothing wraps |
   | Rooms | 1041 px | 1050 px | 1443 px, "Classic V2 view" wraps | 1571 px, nothing wraps |

   The iPad gaps are the same in en, yue and zh-Hans, normal and dark, and on the iPad with
   Home Assistant's chrome. No label is clipped and no fixed-height card overflows.

   **The phone pages are taller.** The doors run one per row; two heights are fixed rather than
   `auto`; More boards goes two across, as on Home, which is what stops its label wrapping. The
   wall iPad in landscape is the primary target, so I took that trade. It is the owner's to
   reverse.
5. **What did not change.** On both views, every entity, tap action, navigation path and
   visibility condition is the same as on #39's head. The Security source keeps the same multiset
   of entity IDs: lines moved and sizes changed, no ID was edited. The sirens are still the V2
   tiles byte for byte, in a half-width section (`test_sirens_are_the_v2_tiles_byte_for_byte` and
   CLAUDE.md's exception). The camera-switch tiles are still read-only and still lead to the
   classic Security view. Nothing is added that arms, disarms or sounds anything.
6. **Gate.** Both views join the `reviewed` list in
   `tests/v3/test_home_layout.py::test_other_views_are_untouched_by_the_option`. The validator's
   band-24 checks now cover them: headings full width; whole rows on 24 and 12 in every band
   scenario; no card drawn at a size its YAML does not state.
7. **Detection names (UIA-006), fixed in the same PR.** At a quarter of the band, three
   detection names were cut off, for example "Front door motion detecti…". They drew at that width
   before this change as well, since 4 was clamped to 6. The English `det.motion` and `det.person`
   are now "{name} motion" and "{name} person"; the section heading already says Detection
   settings.
   - zh-Hans has no `det.*` keys, so it takes the English and is fixed with it.
   - yue's wording was already short, and so was km's. No new translation was needed, and none was
     written.
   - Dining uses only `det.privacy` and `det.alarm`, which are unchanged.

---

## V3-034 · 30/11/26 · A rule for every agent: say when a change makes an AGENTS.md instruction stale

**Status:** **owner instruction, 30/11/26** ("Add another rule: If changes you make render a set of
instructions in AGENTS.md irrelevant or obsolete, notify the user about it and recommend how it
should be updated."). Rules only: nothing is deployed, installed or run. It adds one bullet to
`AGENTS.md` section 7, so it is a rule-file change (Tier 3): the owner merges it.

1. **Why.** The rule set is shared by Claude and Codex, and the repository changes faster than the
   rules are edited. One statement was already stale a day after the consolidation: section 8 says the
   V3 tests take "about 18 minutes", but with the LibYAML loader (PR #42) they take about 4 minutes
   locally, and the shared CI workflow runs all four gates in about 5. Nothing asked an agent to say
   so when that happened.
2. **Decided.** An agent whose change makes a set of `AGENTS.md` instructions irrelevant or obsolete
   tells the user and recommends the update, in its report and in the PR description. It does not
   edit the rule file on its own: section 3 makes that the owner's call.
3. **Not decided here.** What to do about any particular stale statement. The ones found so far are
   listed in the PR that carries this rule, with a recommended wording for each.

---

## V3-033 · 29/11/26 · The Parents' room gets its blind (cover.aqara_roller_shade_driver_e1_6)

**Status:** **owner decision, 29/11/26** (TASK-038, DEC-143). The owner reported the Parents'
room board had no blind; picked the entity and the control set from a selection. Repository only:
**this does not authorise applying it to the Green** (TASK-029), and no other new control.
It adds a control to a tile, so it is Tier 3 (`AGENTS.md` section 4): the owner merges it.

1. **Why.** The repository and the 05/09 export knew one blind driver, in Ray's room. The fresh
   entity list (`docs/live/entity_ids_2026-11-29.txt`) has a second, `cover.aqara_roller_shade_driver_e1_6`,
   with `_6` battery, charge-state and configuration-status entities. The owner confirmed it is the
   Parents' room blind.
2. **Decided.**
   - A full-width **Blind** band on the Parents' room board: one cover tile with the same
     `cover-open-close` and `cover-position` features as Ray's blind, then battery, charge state and
     configuration status as read-only tiles.
   - A **blind chip** on the Parents' room chip strip (open, closed, opening, closing; an
     unavailable driver reads Offline and an unknown one State unknown, never a guessed position).
   - **Low-battery entries** for `sensor.aqara_roller_shade_driver_e1_battery_6` on Home (below 20),
     Alerts (below 30) and House health, named for the Parents' room.
3. **Never shown, never controlled.** `switch.aqara_roller_shade_driver_e1_reverse_motor_direction_2`
   and the first driver's reverse-motor switch flip a motor's direction; one wrong tap sends the blind
   the wrong way. The validator's protected-switch pattern now includes `reverse_motor`, so a tile for
   either fails the gate, and a test asserts the word appears in no dashboard in any locale.
4. **Generator.** `load_export()` now merges the newest `docs/live/entity_ids_*.txt` with the 05/09
   export: an ID only the fresh list has gets availability `n/a` and passes the existence check; an
   ID in the old export but absent from the fresh list is marked `absent`. Without this the
   `_6` entities, which the old export does not have, could not be used. `scripts/reconcile_entities.py`
   (section 3 of `ha_validate.sh`) takes the same additive merge: it failed this change at first,
   calling the four `_6` IDs missing, until it learned the fresh list. It only adds knowledge; an ID
   neither list has is still flagged. `scripts/reconcile_entities.py`
   (section 3 of `ha_validate.sh`) takes the same additive merge: it failed this change at first,
   calling the four `_6` IDs missing, until it learned the fresh list. It only adds knowledge; an ID
   neither list has is still flagged.
   The offline render scenarios (`scripts/v3/render_check.py`) carry the four `_6` entities in a small
   `FRESH_ONLY` overlay, shape-only values like the fixture's own: without them the new battery check
   read "not reporting" and four `test_v3` tests failed. The House health count in `test_v3` moved
   from 14 of 15 to 15 of 16 reporting because the list gained an item.
5. **Not done.** Not applied to the Green. PR #39 (the stale-ID fix, a draft) touches the same view
   files; whichever merges second takes the build tip in.

---

## V3-032 · 29/11/26 · One rule set for every agent: AGENTS.md, authority tiers, and the host pull deploy as the target

**Status:** **owner decision, 29/11/26** (selections recorded as TASK-034 and TASK-035;
the merge instruction as TASK-036 and TASK-016). `AGENTS.md` and the Path D design merged as
PR #36 (`4dc02ef`). This entry belongs to the follow-up that aligns the older rule files.
Rules and documents only: nothing is deployed, installed or run. (V3-031 is on PR #21's branch.)

1. **Why.** Parallel agents (GPT and Claude) collided: two records numbered V3-024, three
   competing integration PRs, a decision-ID collision in the register, and two release
   documents pinned to different commits. The rule files also contradicted each other (C1 push
   target, C5 reading `PROJECT_STATE.md`, C9 the V3 branch model), and the root file still called
   V2 the canonical target. The device-control guard covers Claude only.
2. **Decided.**
   - `AGENTS.md` is the single rule set. Where another file disagrees, it wins.
   - Authority tiers: 0 act and report (docs, tests, previews, register, merging your own PR when
     all four gates pass and CI is green); 1 preview dashboard; 2 live promotion under a standing
     approval; 3 stop and ask (with options and pros and cons).
   - **Deploy path D** (a host-side pull deploy), hand paste (Path A) until it is installed and the
     owner has accepted it. Design only: `HOST_PULL_DEPLOY_DESIGN.md`. D-1, D-2 and D-3 are open.
   - **Standing approval** for routine live promotions, with the owner's stop-and-ask triggers:
     a new custom card or resource, a new control or service call on a tile, an HVAC, alarm, lock
     or camera-privacy surface, an entity ID not verified against a fresh export, a failed
     preflight, any theme or kiosk change. It takes effect only when a deploy path exists and
     preview acceptance is defined.
   - Writing the register is allowed on build-line branches without a fresh approval (TASK-016).
3. **Aligned (this change).** Root `CLAUDE.md` (V2 no longer canonical; V2 push rule scoped to
   recovery; selective `PROJECT_STATE.md`; standing approvals; register writes), `design/casaray-v3/CLAUDE.md`
   (V3 is the build target; branches and approvals point at `AGENTS.md`), `MAINTENANCE.md`
   (every agent; deployment section is V2 only), `README.md`, the `improve-system` skill (regime
   check, TASK-007), the `owner-decisions` skill (standing approvals), `session-orient` 0.4.0
   and `SKILL_REGISTRY.md`.
4. **Kept unchanged.** The protected list, the device-control prohibition and the guard
   (`.claude/settings.json` and `scripts/deny_device_control.py` are not touched), the validation
   pipeline, the bilingual and geometry conventions, and the register's Approve / Deny / Pause rules.
5. **So it cannot drift again.** `session-orient` now reports **C10** when a superseded
   statement reappears in a rule file, and `tests/test_rule_consistency.py` fails the build on the
   same check.
6. **Not done, still open.** D-1, D-2 and D-3; the equivalent of the guard in the GPT product (the
   owner sets it); folding PR #35 into the deploy pack; keep-or-close for PRs #3, #5, #10, #12 and
   #13; a fresh entity export.

---

## V3-031 · 29/11/26 · The bin schedule on Rubbish Collection, as a preview; the Route B build merged into PR #21

**Status:** owner decisions, 29/11/26.
- The source is the City of Greater Dandenong's Find my Bin Day.
- "Keep the schedule as a preview feature until the dates and bin types are verified."
- Asked where to build it, the owner chose **PR #21's Rubbish Collection page**.

(V3-030 is PR #32's, so this is V3-031.) Draft PR #21: not merged, not deployed.

1. **Source: checked before anything was built.**
   - Find my Bin Day's own script queries the council's IntraMaps map service. It uses the
     same endpoint, the same two forms and the same public web key as Waste Collection
     Schedule's `greaterdandenong_vic_gov_au` source, so the integration reads the council's
     own data.
   - That source was added on 07/04/26, first released in v2.18.0, and has no open bug
     reports.
   - The council's page returns:
     - a weekday for garbage;
     - one next date each for recycling and garden (fortnightly);
     - a street-sweep date.
   - The glass bin and the FOGO expansion were deferred by the council in June 2026.
   - The map service refused connections from the cloud session, so nothing was tested
     from here.
2. **Set up by the owner, in the Home Assistant UI.**
   - The property address is entered only there and is in no tracked file.
   - Four sensors, one per bin type. Each has the value template
     `{{ value.date.strftime('%Y-%m-%d') }}`, so its state is the bin's next date.
   - IDs (from the owner's Entities list):
     - `sensor.waste_collection_schedule_bin_garbage`
     - `sensor.waste_collection_schedule_bin_recycling`
     - `sensor.waste_collection_schedule_bin_garden`
     - `sensor.waste_collection_schedule_bin_street_sweep`
   - States read live through the read-only connector, 29/11:

     | Bin | State |
     |---|---|
     | Garbage | `2026-12-03` |
     | Garden | `2026-12-03` |
     | Recycling | `Recycling in 11 days` (template not yet applied) |
     | Street sweep | `2026-12-08` |

   - The garbage sensor's icon still showed two bins on one day, so its type filter is to be
     re-checked.
3. **Entity authority widened by exactly these four IDs.**
   - They postdate the 05/09 export, so they enter through
     `docs/live/owner_confirmed_entities_2026-11-29.txt`, listed under the manifest's new
     `entity_supplements:`.
   - `build_dashboard.load_authority()` and `scripts/reconcile_entities.py` (the repository
     gate) accept a supplement only if:
     - it says where its IDs and states came from;
     - it only **adds** IDs. Restating an export row fails the build.
4. **The page** (`components.bin_card`), top to bottom:
   - a full-width Preview note: not yet checked against Find my Bin Day;
   - the four bins, four across on the wall iPad and two by two on a phone. Each shows its
     weekday, the DD/MM/YY date and today / tomorrow / in N days, or **No data**;
   - a caveat: only each bin's next date is the council's; later dates are projected, so
     public-holiday changes don't show.

   What reads No data, and why:
   - anything that is not a `YYYY-MM-DD` date: unavailable, unknown, the sensor's default
     wording, a bare number (which Home Assistant would read as a timestamp);
   - a date already past.

   Days are counted date minus date, so a naive date never meets Home Assistant's
   timezone-aware `now()`. The text is in en, yue and km (km a draft); zh-Hans falls back as
   elsewhere.
5. **Route B merged into PR #21** (`0d3cb3d`). Where both sides changed the same thing, the
   build wins, because it is the owner-approved candidate.
   - The build's version is kept for the top bar (V3-024, "Preview" marker), Home and the
     More boards sizing.
   - PR #21 keeps `new_views`, `header_title` and the Weather and Rubbish Collection pages.
   - Home gains four links (Lighting, Weather, Rubbish Collection, Rooms): 12 cells, whole
     rows.
   - V3-028's Navbar is now also on the two new pages.
   - PR #21's V3-023 Home wording (the air-con's name, the footnote inside the plugs card)
     is dropped with its unused options and strings. PR #32 ports that work onto the build.
   - PR #21's own V3-024 and V3-025 keep their numbers. A note above them says so.
6. **Still open:**
   - **Verification against the council.** The owner compares each bin's date and type with
     Find my Bin Day for the property. Until then the page stays a preview.
   - **The two sensor fixes:** the recycling template, and the garbage type filter.
   - The Home reminder (`docs/casaray-v3/proposals/rubbish_reminder_automation.yaml`) stays
     unwired on its placeholder entity.
   - More boards on this page (two links in the build's sizing) leaves half a row empty on
     the wall; to tidy separately.
   - Nothing has been seen on a device.

**30/11/26 addendum.** The owner said the V3 preview is missing the bin schedule and some features
compared with V3. This PR is the route for the bin schedule, so the build is merged into it and the
Route B scope guards in `test_release_extras_v3_030.py` are restated rather than loosened: the Weather
and Rubbish pages are now *required* (in every locale, linked from Home), More boards is twelve cards
instead of eight (still whole rows at 6 units on the wall and the phone), and the reminder automation
must still not appear under `packages/`. The pages stay a **preview** until the owner has compared each
bin's date and type with Find my Bin Day. The Weather page names `weather.forecast_home`, which the Green
renamed to `weather.forecast_home_2` (TASK-037): it must take that ID before this reaches the Green.

---

---

## V3-030 · 27/11/26 · PR #25's extras ported onto PR #24's release preview; PR #25 to close

**Status:** **owner decision, 27/11/26** (asked as a selection: "Keep #24, port #25
extras"). Prepared on `feature/casaray-v3-release-preview-extras`, branched from PR #24's
head `0f90277`. **Rebased 28/11/26 onto `feature/casaray-v3-build`** after Route B
(PR #31) merged PR #24, #26 and #29 there; PR #32 now targets the build branch (item 8).
Items 2 and 4 to 6 describe the first version on PR #24's base; item 8 is the candidate.
DEVELOPMENT ONLY — NOT DEPLOYED. No merge without a separate owner approval.

1. **Why this entry exists.** On 18/11/26 two sessions opened integration PRs a minute
   apart, both numbering their record V3-024:
   - PR #24 (this branch's base): PR #16, PR #23's gate document, and one named top bar;
   - PR #25: PR #16, the same named top bar, and PR #21's Home work.

   PR #26 (V3-025) and PR #29 (V3-027 to V3-029) are built on PR #24, so the owner kept
   PR #24 and asked for PR #25's extras as one follow-up. **V3-024 means PR #24's entry
   below.** PR #25's own V3-024 stays on its branch for the record. (Other numbers collide
   too: PR #21 now carries its own V3-024 and V3-025, PR #26 has V3-026, and so does
   PR #29. This entry takes V3-030, the next number free on every open branch.)
2. **Ported from PR #25:**
   - **Home spacing** (V3-023): room lines at auto height, Shopping list five rows,
     people two rows, Parents' occupancy two rows, the monitored footnote inside the
     plugs card, and Solar expected today in Energy now (returned to Right now in
     item 8). V3-014's equal room heights (rooms two rows, list eight, occupancy three)
     are superseded.
   - **Climate now** names the air-con at auto height, and shows all four room
     temperatures (Dining, and Ray's room's FP300, which was `unavailable` in the
     export and draws No data). The two extra tiles are dropped in item 8.
   - **One tap air-con** names its device: Parents' air-con / 爸媽房冷氣機 / 父母房空调,
     then mode and room temperature on one line.
   - **Cantonese** `nav.climate` 冷氣同天氣 → 氣候.
   - **Camera `unknown`:** the same-size card also covers `unknown` and says "State
     unknown". `hui-image.ts` still fetches an unknown camera's image. A camera entity
     that does not exist at all only reaches this card on frontend 20260826.7, which
     reads it as `unknown`; the newer frontend seen on the Green (V3-025) hides both
     cards, and Camera health still names it (corrected in item 8).
3. **Kept from PR #24 unchanged:** its top bar, `topbar_problems` gate,
   `test_topbar_v3_024.py`, More boards at 4 units off the band views, its Alerts-test
   fix, and the gate document's integration record.
4. **Measured on PR #24's base, 27/11** with `preview_view.py --shots` (simulated, not a device). Wall holes
   are the three paired bands: rooms · right now · energy.

   | | PR #24 | With V3-030 |
   |---|---|---|
   | Home, wall / phone page, en | 2,630 / 4,807 px | 2,439 / 4,401 px |
   | Home, wall / phone page, yue | 2,608 / 4,807 px | 2,396 / 4,357 px |
   | Home wall holes, yue | 0 · 13 · 4 px | 21 · 31 · 11 px |
   | Home wall holes, en | 0 · 13 · 26 px | 43 · 31 · 32 px |

   - **The trade, stated plainly:** PR #24's equal heights leave smaller gaps between
     paired sections. PR #21's spacing makes Home about 200 px shorter on the wall and
     about 410 px shorter on a phone, with gaps of up to 43 px. The V3 rule asks Home for
     minimal scrolling on the wall iPad. The owner chose the port with the height saving
     in front of them; **the larger gaps were not stated at the time** and are flagged
     for the owner's review here and in the pull request. Reverting is a few lines in
     `home.yaml`.
   - Home and Cameras in all four locales: no clipped label, no overflowing card, no tap
     target under 44 px.
   - Khmer "Pet feeder" wraps on a phone on Cameras; it already does on PR #24.
5. **Entity audit against PR #24 (`0f90277`), all four locales** (27/11; see item 8):
   - the same 46 views;
   - no entity removed or substituted;
   - one added on Home, `sensor.presence_multi_sensor_fp300_temperature`, which is in
     the export.
6. **Gates at `51e2e1c`:** `build_dashboard.py --check` current; `validate_dashboard.py`
   1509 passed / 0 failed; `tests/v3` **126 tests, 0 failures** (PR #24: 114);
   `ha_validate.sh` passed, 470 warnings as on PR #24. Hashes are in the gate document's
   V3-030 section.
7. **Not done here:** the register has no row for PR #24, #25 or #32. Writing it from a
   V3 branch needs the owner's approval (TASK-016).
8. **Rebased onto the Route B build, 28/11/26.** PR #31 merged PR #24, #26 and #29 into
   `feature/casaray-v3-build` at 15:15 on 27/11, six minutes before PR #32 was opened
   against PR #24's branch. Its later fetch had not been made, so that was missed at the
   time. The build was merged in (`0f80be7`) and PR #32 retargeted at it.
   - **Conflicts.** This log and Home's comments only. Both sides had chosen two-row
     people and occupancy. The generated Cantonese file was rebuilt.
   - **Re-measured**, because V3-028 had moved the weather card out of Right now.
     Three viewports (1180 × 820, 924 × 764, 390 × 844), four locales, simulated.
     - Taken as merged: the Right now | Who's home gap was 81 px on the wall.
     - Solar expected today **back in Right now**, where the 14/09 render has it, closes
       that gap to 14 px. V3-023 had moved it out only because Right now ran tall.
     - With Solar back, Climate now's two balancing tiles from V3-022 overshot Energy
       now (Cantonese, 57 px), so **they are dropped**. Ray's FP300 is no longer added.

     | Home | Route B build | With V3-030 |
     |---|---|---|
     | Wall page, yue / en | 3,152 / 3,173 px | 2,953 / 2,996 px |
     | Phone page, yue / en | 5,263 / 5,263 px | 4,874 / 4,917 px |
     | Wall gaps, yue (rooms · right now · energy) | 0 · 28 · 4 px | 21 · 14 · 10 px |
     | Wall gaps, en | 0 · 28 · 26 px | 43 · 14 · 32 px |

     The trade is still a shorter Home for a larger Rooms | Shopping gap (21 px in
     Cantonese, 43 px in English). It is smaller now than on PR #24's base.
   - **Tests adjusted for what Route B changed, not loosened.**
     - The camera-safety test allows V3-028's Navbar "More" popup only as plain url, icon
       and label navigation entries.
     - The camera test pins both frontend behaviours for a missing camera entity, and
       that Camera health still names the camera.
   - **Entity audit against the build (`32af19e`), all four locales:** no view or entity
     added, removed or substituted.
   - **Gates at `0f80be7`:** `--check` current; `validate_dashboard.py` 1754 passed /
     0 failed; `tests/v3` **211 tests, 0 failures** (the build: 199); `ha_validate.sh`
     passed, 492 warnings as on the build. Hashes: the gate document's V3-030 section.
## V3-029 · 21/11/26 · Clock Weather Card is Home's Weather band

**Status:** owner instruction (21/11/26): "switch weather band to clock weather and i install
the apex to pr 29". Same branch as V3-027/028 (draft PR #29). Not merged, not deployed.

1. **Clock Weather Card** (`pkissling/clock-weather-card`) replaces the two native
   `weather-forecast` cards V3-028 put in Home's Weather band. Installed on the instance: the
   owner's HACS list (`docs/casaray-v3/HACS_INSTALLED.md`, on PR #21's branch) names it.
   Options read from the card's own README, CHANGELOG and CONTRIBUTING at main (3.1.0,
   01/11/26), the v3 `sections` schema (v3.0.0, 25/10/26 moved every display option there):
   - `entity: weather.forecast_home`, the entity Home already reads;
   - `sections.header.rows`: the card's documented default rows, with two patterns set:
     `time_pattern: HH:mm` over `date_pattern: dd/MM/yy` (Luxon tokens; the house's
     DD/MM/YY, time above date);
   - `forecast_strip` (hourly, sunrise and sunset) and `forecast_list` (daily, five days) are
     left to the card's defaults; tap opens more-info, the card's default;
   - `locale` per dashboard: `en-au`, `zh-hant` (Cantonese), `zh-hans`, `km`. The card ships
     text in English, Traditional and Simplified Chinese only; for Khmer it falls back to
     English words while dates still format in Khmer.
2. **Fallback.** A full-width note under the card names it (en, yue, km; zh-Hans falls back to
   English). If the card is missing, that band alone shows "Custom element doesn't exist", and
   the chip strip's native Outside reading on the same entity still answers at the top. That
   is why this band is exempt from V3-027's "custom bands after every native reading" rule; the
   exemption is Home and this card only.
3. **Gate** (`validate_dashboard.py`): the card is allowed on Home only, with reviewed options,
   header segments (icon, weather, spacer, time, date), locales and patterns; a four-digit year
   or a 12-hour clock fails the build. 18 tests in `test_clock_weather_v3_029.py`, nine of them
   proving a rule fails on the shape it stops.
4. **Simulated preview:** the band is full width with no hole on the wall iPad or a phone; the
   card is drawn as a labelled approximation, forecasts not simulated.
5. **Still unverified:** that `weather.forecast_home` is the entity showing 23 °C Sunny. The
   connector cannot see weather entities. The owner confirms it in an isolated preview on Home
   Assistant before the weather is called verified.
6. **HACS install status** (the owner's list): Power Flow Card Plus, auto-entities, Navbar card
   and Clock Weather Card are installed. **ApexCharts** is not listed; the owner is installing
   it, and it stays in PR #29. **WallPanel** is not listed: Home Assistant ignores the
   dashboard's `wallpanel:` key until it is installed, so it stays and does nothing meanwhile.

---

## V3-028 · 21/11/26 · A navbar on every page; weather with hourly and daily forecasts on Home

**Status:** owner request (21/11/26, with three phone screenshots): "Add in navbar for
navigation, i want weather card and forecast cards in home page", then "Add in rubbish
collection scheduler as well". Same local branch as V3-027. Not pushed, not deployed.

1. **Navbar card** (`joseluis9595/lovelace-navbar-card`). Installed on the instance: the
   owner's "Add to dashboard → By card" lists it, which only happens once its resource loads.
   PR #27 had rated it "not now" because its option docs were unreachable; this session read
   them from the card's own repository (`docs/content/docs/configuration/*.md`,
   `advanced/custom-actions.md`, main, 21/11/26). Used: `routes` (url, icon, label), a More
   route with `tap_action: open-popup` and `popup`, `desktop.show_labels`,
   `mobile.show_labels`, `mobile.safe_area`, `layout.reflect_child_state`. Nothing else.
   - On all 18 native pages, last card; routes Home, Rooms, Energy, Cameras, then More
     (Security, Lighting, Climate, Network, House health, Alerts, Bills), the V3 order; URLs
     from `ctx.link()`, labels from each catalogue; a route is selected when its URL is the
     page, More while one of its pages is open.
   - **The native top bar stays** on every page as the fallback: if the card fails to load,
     the page still navigates and Home Assistant shows "Custom element doesn't exist" at its
     foot. Removing the top bar is a separate owner decision.
   - Carried and classic V2 views are unchanged.
2. **Home weather.** A full-width Weather band after Rooms | Shopping list (One tap and Rooms
   stay under Needs attention, CVA-004): two native `weather-forecast` cards on
   `weather.forecast_home`, current with the hourly forecast beside the daily forecast. Both
   three rows in the frontend's own sizing, so the band is level. `forecast_type` values
   checked against the pinned frontend (20260826.7 `data/weather.ts`). Right now's
   current-weather card moved into the band. **Not verified:** the connector cannot see
   weather entities, so whether the owner's phone dashboard (23 °C Sunny) uses
   `weather.forecast_home` is unconfirmed; it is the entity Home already read and is in the
   05/09 export. If it is dark, the native card says so itself.
3. **Who's home re-measured** against the shorter Right now: people and the occupancy tile
   3 → 2 rows. Simulated wall iPad, Cantonese: band gaps 13 · 4 px → 28 · 4 px (no whole-row
   count closes it); phone: no gaps, no clipped label.
4. **Preview tool** draws forecasts (labelled, no invented numbers) and the navbar (a
   labelled approximation); every image from it is a simulation.
5. **Rubbish collection scheduler: not built.** No rubbish, bin, waste or collection entity
   exists (connector, 21/11/26; 05/09 export), and the Rubbish Collection page is on PR #21's
   branch, not this one. A scheduler needs a data source the owner chooses: a council
   integration (address entered in Home Assistant, never in this repository), a fixed-weekday
   package, or dates set by hand in helpers. Each is a live configuration change. Waiting on
   the owner's choice and the collection days.
6. **Noted, not changed here:** this line's Cantonese `nav.climate` still reads 冷氣同天氣;
   PR #21 corrected it to 氣候. It now also shows in the navbar's More list.

---

## V3-027 · 21/11/26 · Four of the approved custom cards on the working dashboards

**Status:** owner brief (21/11/26): bring the working V3 dashboards in line with the custom
cards implemented for the preview (V3-026, where the owner chose **"Adopt cards in V3"**),
keeping them reliable and easy to recover. Built on a branch stacked on PR #26. Not pushed,
not merged, not deployed; nothing installed.

1. **Used, and where.** Each in its own band, after every native reading on its page:
   - **Energy → "Power flow":** Power Flow Card Plus and ApexCharts on the two verified
     sensors the page already reads, `sensor.primo_5_0_1_1_ac_power` (solar) and
     `sensor.powerpal_gateway_powerpal_power` (grid import), with the preview's caveat that
     the card's "Home" is a sum (no export or consumption sensor, V3-003).
   - **House health → "Not answering now":** four auto-entities lists (lights, cameras,
     switches, sensors and binary sensors) whose state is `unavailable`, each with an `else`
     card that speaks only for its kind.
   - **Dashboard level:** WallPanel with the preview's reviewed options (photos after 120 s
     idle; time over DD/MM/YY, the parents' room temperature, the front door; header and
     sidebar left alone). Dark, it says No data / Offline, never Open or Closed.
2. **Safe handling when a card is not installed.** Home Assistant draws "Custom element
   doesn't exist" in place of a missing custom card, and has no way for a dashboard to test
   whether a resource loaded. So nothing native was replaced: each band is additive, sits
   below the page's readings, controls and links, and ends with a note naming the card(s)
   it needs (the `cam.live_note` pattern of V3-014). WallPanel is ignored until installed.
   The gate enforces all three (`working_custom_problems`).
3. **Not used, and why:**
   - **Kiosk Mode.** The working dashboards carry no `kiosk_mode` because it was removed
     after the "kiosk mode lockout" (ARCHITECTURE.md, Dependencies), and "restoring it is an
     owner decision". V3-026 applied it to the separate preview, where the working dashboard
     stays reachable. Putting it back on a working dashboard is left to the owner; the
     generator refuses it and the gate fails on it.
   - **Bubble Card** (Rooms pop-ups) and **Advanced Camera Card** (Cameras): bound to
     `light.living_room`, `light.dining` and four camera IDs that are not on the instance
     (V3-025 item 13). Blocked until the real IDs are confirmed in Settings → Entities.
4. **Scope, all four locales:** 44 views byte-identical; Energy and House health each gain
   one section, every existing section identical and in order; one new dashboard key,
   `wallpanel`; the preview dashboard unchanged. Proven by building with and without the
   additions (`tests/v3/test_working_hacs_v3_027.py`, 15 tests, including six that break each
   rule on purpose).
5. **Strings:** en; yue from the preview's own catalogue; km drafted (awaiting native review,
   as every km string); zh-Hans falls back to English by its documented convention.
6. **Needs the owner:** install Power Flow Card Plus, ApexCharts, auto-entities and WallPanel
   through HACS (`docs/casaray-v3/PREVIEW_DEPLOYMENT.md`, "HACS cards the working dashboards
   use"); decide Kiosk Mode on the working dashboards; confirm the six entity IDs. Nothing
   here was seen on a device.

---

## V3-026 · 20/11/26 · Seven custom cards approved for the preview, and built into it

**Status: owner decision (20/11/26).** Asked what "Approve" covered, the owner chose
**Adopt cards in V3** and **Merge PR #27**, and for the cards **"Six plus WallPanel"**:
Kiosk Mode, Bubble Card, Advanced Camera Card, auto-entities, ApexCharts, Power Flow Card
Plus and WallPanel. PR #27 (the verified recommendation,
`hacs/HACS_RECOMMENDATIONS_2026-11-20.md`) was merged into `casaray-v3-design` as
`de983d9`. Built on the preview branch only; the working dashboards stay native and
byte-identical.

1. **What the preview now uses, and where:**
   - **Kiosk Mode** (dashboard level): `kiosk_mode: {hide_header: true, hide_sidebar: true}`,
     the legacy dashboard's settings. Add `?disable_km` to the URL to get the chrome back.
   - **WallPanel** (dashboard level): after 120 s idle, the photos in Home Assistant's
     media folder (`media-source://media_source/`) with an info box: time over DD/MM/YY,
     the parents' room temperature, the front door. `hide_toolbar`/`hide_sidebar` false,
     so chrome is Kiosk Mode's job alone.
   - **Bubble Card** (Rooms): Living room, Dining and Ray room open as pop-ups
     (`#living-room`, `#dining`, `#ray-room`) over the page. Lights are sliders, the same
     light controls as Lighting. Readings are `button_type: state` with more-info taps.
     The other four rooms still open their working pages.
   - **Advanced Camera Card** (Cameras): one card, the same six cameras in the same order,
     live in a grid three across at most. A camera whose entity is unavailable errors in its
     own cell (`always_error_if_entity_unavailable`). It replaces V3-025's six native slots;
     Home's front-door slot stays native.
   - **Power Flow Card Plus + ApexCharts** (new Energy page, under More): solar
     (`sensor.primo_5_0_1_1_ac_power`) and grid import
     (`sensor.powerpal_gateway_powerpal_power`). The flow card's Home is the card's sum; the
     caveat sits under it in both languages.
   - **auto-entities** (new House health page, under More): lights, switches, cameras and
     sensors whose state is `unavailable`, each with an `else` card when none is.
2. **Gate:** `validate_dashboard.py` allows exactly these five custom types plus the native
   `entities` card that auto-entities fills (`PREVIEW_TYPES`). `custom_problems()` holds each
   to what was reviewed:
   - sliders only on lights; readings only read;
   - every pop-up linked from its page and every `#` link to a pop-up;
   - bilingual labels;
   - auto-entities filters on domain and state only.

   `root_problems()` holds Kiosk Mode and WallPanel to the reviewed options. The layout
   model counts a closed pop-up as taking no space.
3. **Tests:** `tests/v3/test_preview_hacs_v3_026.py` (15); V3-025's camera tests now cover
   Home's front-door slot, plus one that pins the camera card to the same six cameras.
4. **What makes it work on the Green (the owner's, not done here):**
   - Install the seven through HACS: NemesisRE/kiosk-mode, Clooos/Bubble-Card,
     dermotduffy/advanced-camera-card, thomasloven/lovelace-auto-entities,
     RomRider/apexcharts-card, flixlix/power-flow-card-plus, j-a-n/lovelace-wallpanel. Then
     reload the browser.
   - On 02/11 the Resources list was empty. Until each card is installed, Home Assistant draws
     "Custom element doesn't exist" in its place. Kiosk Mode and WallPanel are simply ignored.
   - WallPanel needs photos in Media → My media.
   - The six entity IDs of V3-025 item 13 must be confirmed: the Living room and Dining
     sliders and four camera cells depend on them.
5. **Not verified:** nothing was seen on a device; every option is from the cards' own docs
   (PR #27).
6. **Task register:** the owner-decisions register (`docs/project-tasks/`) is outside
   `design/casaray-v3/` and was not written. This entry is the record.

---

## V3-025 · 19/11/26 · The bilingual mockups as a separate preview dashboard: Home, Rooms, Lighting, Climate, Cameras

**Status:** owner brief (19/11/26): use the supplied bilingual mockups as the
design reference for native CasaRay V3; compare Home, Rooms, Lighting, Climate
and the Cameras overview with V3; prepare a separate preview; House Map is a
follow-up. Issue #22 and the hosted Home artifact are parked; PR #21 keeps its
own scope. Branch `casaray-v3/agent-mockup-preview-20261119`, from draft PR #24
(`0f90277`). DESIGN PREVIEW — NOT DEPLOYED; no live change.

1. **Reference.** Five sheets, 20 screens: `docs/mockups/2026-11-19_bilingual_*.png`
   (PNG because the repository gate allows only PNG there; re-encoded losslessly).
   Element-by-element comparison and entity check:
   `design/casaray-v3/MOCKUP_COMPARISON_2026-11-19.md`.
2. **Separate, so the working dashboard stays available.** A manifest
   `preview:` key builds one more file, `dashboards/casaray_v3/preview/casaray_v3_mockup_preview.yaml`
   (url_path `casaray-v3-mockup`), from `src/casaray_v3/preview/`. The working
   dashboards are byte-identical (`dashboards/casaray_v3.yaml` is still
   `f6c9c307…`, PR #24's candidate), and a test builds them with and without the
   preview to prove it.
3. **Two languages on one screen**, as the mockups draw: `BiCtx` gives every
   label as 中文 strong over English small, and a live value in both. The
   preview uses the mockups' own words (已開 / 已關 / 無資料) through a
   `vocabulary:` alias, so the shared honesty components keep one code path and
   the working catalogue's words (燈開咗 / 冇數據) are untouched. Which
   register the household keeps is the owner's call.
4. **Native only, each trick read in the pinned frontend (20260826.7):** the
   tab bar is the sections view's own sticky `footer` (one grid card of the five
   tabs); the current tab is the button's `color: accent`; the header is a
   markdown `table[role=presentation]`; the door banner is a GitHub alert block
   (`[!WARNING]`, the theme's amber); icons are `<ha-icon>`. The HACS cards in the
   owner's sheet (Navbar, Clock Weather, Bubble...) are not used: V3 is native by
   gate, and the Green's HACS resources were last seen missing.
5. **Departures from the mockups, each for a stated reason:**
   - Badge: 設計預覽 · 未部署 / Design preview · not deployed, not 「示例數據」:
     on a device the preview reads live entities.
   - Date: `18/11/26`, the repository's DD/MM/YY rule; the weekday is added.
   - Tab label 鏡頭 Camera (not Cameras): 67 px in a 66 px phone tab.
   - Rooms: Kitchen, Garage and Guest show what they report (motion, freezer,
     printer), because none has a light entity.
   - Lighting: Normal and Daytime say 「未設定」; Night is the existing,
     owner-approved action (three lights to 10%).
   - Climate: no "clean in about 30 days" (no interval entity); the
     needs-cleaning flag and the days since the last reset instead. The timer
     is the air-con's own (`switch.…_timer`, end time while on).
   - Home: the lights are read-only (a tap opens Lighting), as V3 Home's gate
     requires. Home's chips, Needs attention, One tap, Shopping list, Who's
     home, Security summary, Energy and More boards are not on the mockup; they
     stay on the working dashboard, and dropping them is the owner's decision.
   - More: Climate plus eleven working boards; the working Home is not listed,
     because a working link that shares a preview page's name makes the
     repository gate read every working link as internal (reverted `28799de`).
6. **Mockup controls with no verified entity:** Kitchen, Garage and Guest
   lights; the Normal and Daytime modes and which mode is selected
   (`input_select.lighting_scene` exists, but its options are not in git and it
   is not exposed to the read-only connector); the filter countdown.
7. **Gate and tests.** `validate_dashboard.py` `preview_problems()` (+64
   checks) and `tests/v3/test_preview_v3_025.py` (17). The preview's strings live in `src/casaray_v3/preview/i18n/` (en, yue), not the working
   catalogues: those must hold every key in en, yue and km, and the first full run caught the
   86 missing Khmer keys. The working catalogues are byte-identical to `0f90277`. Offline renders
   (`preview_view.py --sample design/casaray-v3/preview_samples/mockup_2026-11-19.yaml`)
   carry the mockups' values and photos, captioned 示例數據 / 示例圖片 Sample;
   the same pages rendered fully dark say 無資料 / Offline and nothing reassuring.
8. **House Map: follow-up only.** The supplied floorplan is not committed (it
   prints the street address). Its rooms (Bedroom 1 / 2, Laundry, two
   bathrooms, Hallway, Closet, "Other") do not match V3's (no Dining, Garage or
   Guest), openings beyond the scanned door swings are unconfirmed, and an area
   says which room a device is in, not where. The owner's room mapping and
   device positions come first; nothing interactive is placed on a map before.
9. **Scope note.** `session-orient --scope` classes this branch under the
   design-track rule (write only under `design/casaray-v3/`) and lists 22 paths
   outside it: the build track's source, generator, tests and generated outputs,
   which the brief names as targets, and the supplied mockups. No protected or
   credential-shaped path.
10. **Not verified:** nothing was seen in Home Assistant. Typography, the sticky
    footer's look, the amber tab and every height come from the pinned source
    and a simulation. The yue wording of the new strings wants a native read.
11. **Live trial approved (owner, 19/11/26).** Import as a separate dashboard,
    title *CasaRay V3 Mockup Preview*, url_path `casaray-v3-mockup`, for visual checks
    only: no GitHub merge, no restart, no activation of device controls; the default
    dashboard and `/casaray-v3` stay as they are. The file supplied for import is
    `2914b09`'s output with one edit: the header badge reads 設計預覽 / Design preview
    instead of 設計預覽 · 未部署 · Design preview · not deployed, on all six pages (six
    lines; everything else byte-identical). The repository still builds the 2914b09
    wording until the trial's result says which to keep. Import and device checks
    are the owner's: this session has no route to the instance. Live controls in the
    file: the four Lighting tiles (icon toggles, brightness slider) and the Night card
    (one tap, no confirmation), the same lights and action as the working dashboard.
12. **Live trial findings (owner, 20/11/26), fixed in the preview only.** The owner
    reported three things from the wall iPad; the photos did not reach this session, so
    each fix rests on the pinned frontend source and a trial-shaped simulation
    (`design/casaray-v3/preview_samples/trial_2026-11-20.yaml`), not on the photos.
    - **Missing light tiles.** A tile whose entity ID the instance lacks draws Home
      Assistant's warning card, and that card's text shows to admins only
      (`hui-error-card.ts`): to the wall iPad it is an empty tinted box. The read-only
      connector shows lights named "Living room" and "Dining" (both off, 20/11) but not
      their IDs, so `light.living_room` and `light.dining` stay unconfirmed live. Every
      tile on Home, Lighting and Climate is now a pair: the tile while its entity
      answers, otherwise a named No data card of the same size (`preview_tile`,
      `preview_nodata`). The frontend reads a missing entity as `unknown`
      (`validate-condition.ts`), so `state_not: [unavailable, unknown]` covers it.
      The Home weather card names itself (天氣 Weather · 無資料 No data); the live
      Living Room temperature read `unknown` on 20/11 and now shows its No data card.
    - **Uneven camera slots.** 2914b09 split each camera into a 4-unit name cell and an
      8-unit picture; with mixed states the halves drew a picture, a broken image, the
      warning card or text. Now one slot per camera (12 units × 3 rows: two across on
      the iPad, one on a phone, about the mockup's 2.6 : 1 frame): the picture, or a
      named card in words, Offline or State unknown (which covers a missing camera).
      The picture claims no state — an idle entity is not proof that the stream plays;
      only the camera dialog shows that.
    - **Footer.** Home Assistant's footer is sticky in the page's flow, so the last cards
      clear it at the end of the scroll (8 px simulated, 32 px where the page fits).
      While the page is at rest it covers the bottom of the last cards on the trial's
      iPad view (Home Assistant's header and sidebar showing): Lighting 33 / 40 px,
      Cameras 64 px; on the kiosk iPad Lighting fits and Cameras is 11 px over.
      Nothing changed for it: the light tiles need two rows for their brightness bar,
      and the camera frame was chosen over a fit with letterboxed pictures.
    - **Unchanged:** the working dashboards and catalogues, the Night card and its
      three targets (until their live IDs are confirmed), every control.
13. **Second trial: the owner's photos (20/11/26 07:29-07:30, `7370ad7` imported).**
    Five wall-iPad photos (Home, Rooms, Lighting, Climate, Cameras). Most of item 12
    held on the device: the weather card named itself, the living-room temperature
    showed its No data card, Rooms and Climate read honestly, the tab bar sat at the
    bottom. Two things did not:
    - **Cards vanished instead of saying No data.** Home and Lighting lost the Living
      room and Dining lights entirely (no tile, no No data card); Cameras showed only
      Front door and Stockroom. **Cause:** this instance's frontend sends visibility
      conditions to Home Assistant Core (`subscribe_condition`;
      `condition-evaluator-controller.ts` on the frontend's dev branch). Core errors
      on an entity it does not have, and the frontend then hides the card whichever
      way the condition is written. 20260826.7, read for item 12, evaluated them in
      the browser and read a missing entity as `unknown`. So every card that must
      speak for a missing entity is now **self-hiding** instead: a markdown card with
      `show_empty: false` whose template renders only in the dark case
      (`_self_hiding`; templates read a missing entity as `unknown` in both
      versions). That covers the No data cards, the camera Offline / State unknown
      cards and the door's "not reporting" banner. Tiles and pictures keep their
      conditions: a missing ID hides them in both versions, which is wanted.
      `ha_layout.visible()` models both behaviours (`missing="hide"` by default, as
      seen on the Green); the tests run both, and the trial-shaped sample now follows
      the photos — the 7370ad7 render reproduces them.
    - **Entity IDs not on the instance.** Rooms says 無資料 for `light.living_room` and
      `light.dining` while the read-only connector reads lights named "Living room"
      and "Dining" as off, and the East wall, South wall and Pet feeder cameras as
      idle: those devices exist under other IDs. North wall is not exposed to the
      connector. Six IDs to confirm in Settings → Entities: the two lights and four
      cameras. The 05/09 export is still the authority for what this repository may
      write; it is stale for these six. Night's three targets are unchanged until the
      owner confirms them; meanwhile it reaches only Ray's room light.
    - **Also:** picture names drop "· 點擊查看畫面 Tap to view" for a chevron (it was cut
      off on the trial iPad).
    - **Working dashboards, not changed here:** `components.camera_card` (PR #16's
      Offline twin) uses the same condition pair, so on this instance a working
      camera slot whose ID is missing vanishes the same way. Recorded for the owner.

## V3-024 · 18/11/26 · Release preview integration: PR #16's cameras with one named, readable top bar

**Status:** owner brief (18/11/26, "CasaRay V3 release preparation"), against the gate
document of PR #23 (`docs/casaray-v3/RELEASE_PREVIEW_GATE_2026-11-19.md`). Built on the isolated
branch `feature/casaray-v3-release-preview`, from `feature/casaray-v3-build` at `116c043`.
DEVELOPMENT ONLY — NOT DEPLOYED. Not merged; merging and any deployment each need a separate
owner approval. Numbered after PR #21's V3-020–023 so both logs stay unique.

1. **What was integrated, and how.**
   - PR #16 (`97e9bce`, V3-014) merged whole: the camera slots, the same-size Offline cards,
     the native full-screen tap, the Cameras `band_grid: 24` layout and the Home sizing. No
     file it touches had changed on the build since its base, so the merge was clean, and
     all four gates passed at the merge (`5407cd2`): build `--check` current,
     `validate_dashboard.py` 1437 / 0, `tests/v3` 105 OK, `ha_validate.sh` PASSED.
   - PR #23 (`e413aaa`) merged: the gate document only.
   - From PR #21, **one tooling commit only**, cherry-picked with provenance: `fd0b3df`, the
     preview's button and markdown metrics read from the pinned frontend. Without it the
     preview drew labels at 14 px with padding and under-reported clipping. Its markdown
     hunk conflicted with PR #16's identical correction; PR #16's side was kept.
   - **Not integrated:** PR #21's Weather and Rubbish pages, its reminder proposal, its
     `header_title` key, its Home changes (V3-023 4), and its new-page generator.
2. **Navigation: the conflict between PR #16 and PR #21, settled for this release.**
   PR #16's bar was six icon-only buttons, so no destination had a word. Every other native
   view still had the older bar, where only the current page was named and was twice the
   height of the rest. Measured before the change (offline preview, all four locales):
   "Lighting" clipped on a phone in its own rail, and the Khmer header overflowed its
   56 px cell on Home and Cameras.
   - **One bar on every native view** (`components.topbar`), re-implemented here from
     V3-023's measured geometry, not copied. A text-only header (6 units × 2 rows: title,
     then the time over `DD/MM/YY`, then "Preview"), then six named buttons at 3 units ×
     2 rows. On the wall iPad that is one 120 px row; on a phone, two 120 px rows. Every
     cell is one height, so Home sits in the same place on every page.
   - **The current page is marked**, not only inert: `color: accent` on its button. Read
     from the pinned frontend (`20260826.7`, `hui-button-card.ts` `_computeColor`; and
     `compute-color.ts`): with no entity, `color` sets `--state-color`, which tints the
     icon, and `accent` resolves to `var(--accent-color)`. The V3 theme maps that to
     `--v3-accent`, amber, "selected". No theme or card_mod change.
   - **More boards** on the 16 views not on `band_grid: 24`: 4 units (it was 3) and the 2
     rows a named button draws anyway. Six across on the wall, three on a phone at about
     119 px. At 3 units, "Entertainment" clipped on a phone. Home and Cameras keep PR #16's
     6 units.
3. **Measured** (`preview_view.py --shots`: the frontend's grid, approximated card
   interiors, fixture states, Khmer OS for Khmer, WenQuanYi for Han; **not a device**):

   | | PR #16 (before) | V3-024 (after) |
   |---|---|---|
   | Rail labels on Home and Cameras | none (icons only) | all six named, every locale |
   | Rail button width, wall / phone | 79 / 56 px | 122 / 88 px |
   | Top bar height on the 18 native views, wall | 56 px (Home, Cameras), 96–120 px elsewhere | 120 px everywhere |
   | Top bar height, phone | 120 px (Home, Cameras), 160–262 px elsewhere | 248 px everywhere |
   | Rail labels clipped or wrapped, 18 views × 4 locales × 2 devices | "Lighting" (en, phone); km "ថាមពល" (phone) | **none** |
   | Header overflow | km Home and Cameras | **none** |
   | Tap targets under 44 px | none | none |
   | Home page height, en, wall / phone | 2,566 / 4,679 px | 2,630 / 4,807 px |
   | Cameras page height, en, wall / phone | 2,161 / 3,971 px | 2,225 / 4,099 px |
   | Band holes under the bar (Home, Cameras) | unchanged | unchanged |

   The cost is the labels' height: +64 px on the wall and +128 px on a phone for Home and
   Cameras. Elsewhere the bar was 96–120 px on the wall (now up to 24 px taller) and
   160–262 px on a phone (now 248 px: shorter on Lighting and Energy in km, taller on Rooms).
4. **Scope, checked by script against the integration head:** in all four locales 28 views
   are byte-identical; on the 18 native views only section 0 (the top bar) changed, plus
   the More boards buttons' `grid_options` on 16 of them — nothing else in those cards.
   No camera card, entity ID, navigation path, safety rule or locale string changed.
5. **Gate and tests.**
   - `validate_dashboard.topbar_problems` runs on every native view in every locale (+72
     checks, 1509 passed). It checks the time over `DD/MM/YY`, six rail buttons in order,
     each named and at least 3 units, one cell height, whole rows on 24 and 12 units,
     exactly one inert amber button on a rail destination and none elsewhere, and every
     other button navigating to its own page.
   - `tests/v3/test_topbar_v3_024.py` (12 tests): the gate on every view, one bar shape
     everywhere, labels from each locale's own catalogue, the marked page, the row
     arithmetic, the header, More boards sizing. It also plants PR #16's icon-only bar,
     the older named-current-only bar, an unmarked current page, a wrong link and a
     four-digit year, and checks that the gate rejects each one.
   - PR #16's `CompactTopBar` tests asserted the icon-only design and were retired with it.
     Two Alerts tests picked rendered cards by position; they now skip however many cards
     the top bar emits, with every assertion unchanged.
   - `preview_view.py` now also reports wrapped labels, tap targets under 44 px, the top
     bar's height and the rail widths.
   - At `c97db94`: `tests/v3` **114 tests, 0 failures** (533 s); `ha_validate.sh` PASSED with
     the same 470 warnings as the merge; a fresh build in a clean worktree is byte-identical
     to the committed outputs in all four locales.
6. **Found, not changed here (outside navigation):**
   - Lighting's scene buttons on a phone: "Concentrate" clips, and five two-word scene names
     wrap.
   - "Classic V2 view" wraps at a word boundary on a phone (en, zh-Hans, km). It is
     readable, but not a single line.
   - The km strings remain a draft awaiting a native reader.
7. **Still needs a device:** label fit with Home Assistant's own fonts, the amber icon on the
   current page, and the header at the frontend's real type sizes. Each is from the pinned
   source and a simulation, not a screenshot. See the gate document's preflight.

---

> **Numbering (merge of the Route B build into PR #21, 29/11/26):** the build and PR #21 each
> recorded their own V3-024 and V3-025. PR #21's two are kept as written, directly below;
> refer to them as PR21/V3-024 and PR21/V3-025. Every other number is unique.

## V3-025 · 21/11/26 · HACS installed list recorded as an agent source reference

**Status:** owner request (21/11/26). Documentation only; no dashboard, theme or
gate change. DEVELOPMENT ONLY — NOT DEPLOYED.

1. Six owner screenshots of HACS → Installed are stored in
   `docs/mockups/hacs_installed/` (the one docs path `ha_validate.sh` allows
   images in) and transcribed in `docs/casaray-v3/HACS_INSTALLED.md`: 40
   installed rows, plus four not-installed "New" items (Energy Horizon Card
   among them).
2. **Inventory, not approval.** V3-native stays native-only; `ALLOWED_CUSTOM`
   in `validate_dashboard.py` is unchanged. Using any listed card needs its own
   recorded decision.
3. **Unverified from here.** "Installed" does not prove a card is a registered
   Lovelace resource or an integration is configured. The screenshots carry no
   date.
4. **Two conflicts flagged, not resolved:** `PREVIEW_DEPLOYMENT.md` (02/11/26:
   HACS directories reported missing) and `CASARAY_MAPPING_PACK.md` B4
   (`auto-entities` not installed) both disagree with the screenshots.
5. Pointer added under Dependencies in `docs/casaray-v3/ARCHITECTURE.md`.

---
## V3-024 · 20/11/26 · PR #16 meets PR #21: the labelled top bar stays, Home re-measured on the combination

**Status:** owner decision (20/11/26, "Approve"): bring the updated
`feature/casaray-v3-build` (PR #16 merged 20/11, PR #20 merged 18/11) into
PR #21 and keep V3-023's large, labelled navigation. PR #21 stays draft.
DEVELOPMENT ONLY — NOT DEPLOYED; no merge, no live change.

1. **Top bar.** PR #16 (V3-014) gave the `band_grid: 24` views (Home,
   Cameras) a compact icon-only rail; PR #21 (V3-023) gave every page a header
   cell and six named buttons. V3-023's rail is now on every page, Home and
   Cameras included; `topbar(compact=…)` and its `app.preview_banner` string
   are gone. Everything else V3-014 did stays: the Offline camera slots, the
   native full-screen tap, Cameras on the 24-unit grid, named privacy tiles,
   rooms of one height.
2. **Two heights changed, because each side was measured against a Home the
   other side had since changed.** Simulated preview, pinned frontend
   metrics (`preview_view.py --shots`), wall iPad 1180 × 820:

   | Pair | V3-023 alone (yue) | Merged as resolved | After |
   |---|---|---|---|
   | Rooms · Shopping list | 21 px | 192 px | **0 px** |
   | Right now · Who's home | 31 px | 33 px | **31 px** |
   | Energy now · Climate now | 11 px | 11 px | **11 px** |

   - Shopping list **8 rows** (V3-014's value). V3-023's 5 were measured
     against rooms of automatic height; with V3-014's two-row rooms they left
     192 px, exactly three rows.
   - Parents' room occupancy tile back to **2 rows**. V3-014 raised it to 3 to
     match a Right now that also held Solar expected; V3-023 moved that tile
     to Energy now, so 3 overshot by 33 px. 2 reproduces V3-023's own 31 px.
     No integer row count closes it (64 px a row).
   - Climate now keeps V3-023's version (named air-con plus two real
     temperature tiles), not V3-014's `rows: 2`; the 11 px is V3-023's figure.
3. **Measured result.** Wall: en 0 · 31 · 32 px, yue 0 · 31 · 11 px,
   zh-Hans 0 · 31 · 32 px; page 2588 px (en), 2566 px (yue). Phone
   (390 × 844): no holes, no clipped label, no overflowing card in any of the
   three; page 4698 px, **128 px taller** than with the 5-row list (the list
   shows three more rows on a phone). Khmer not previewed (no Khmer font
   here). All simulated; nothing seen on a device.
4. **Tests.** The two `CompactTopBar` tests that pinned the icon-only rail
   now assert the same properties of the labelled one on Home and Cameras;
   replacing the rail with icon-only buttons still fails them (mutation run).
   No test was skipped or removed.
5. **Still outstanding:** the HA schema validation of
   `docs/casaray-v3/proposals/rubbish_reminder_automation.yaml`; a live check
   of `weather.forecast_home`; every height above on the wall iPad and an
   iPhone.

## V3-023 · 18/11/26 · PR #21: regression on the new head; top bar and Home, measured against the frontend's own rules

**Status:** owner brief (18/11/26): finish PR #21's validation round, then
the already-authorised Home visual items — large labelled navigation,
consistent alignment and spacing, readable Cantonese-first labels, compact
everyday controls. Same `feature/casaray-v3/weather-rubbish` branch, PR #21
still draft. DEVELOPMENT ONLY — NOT DEPLOYED; no merge, no live change.

1. **Regression, both heads, run here.** The earlier session's background
   result was not reachable from this container, so the full suite was run
   again: `56c0405` — **105 tests, 0 failures, exit 0** (512.7 s), clean tree.
   While it ran, a parallel session pushed `69b5164` (V3-022). That head was
   re-run in a clean worktree pinned to exactly `69b5164`: **105 tests,
   0 failures, exit 0** (604.5 s); `build_dashboard.py --check` current;
   `validate_dashboard.py` 1569 passed / 0 failed; `ha_validate.sh` PASSED.
2. **Built on V3-022, not redone.** V3-022 had already named every rail
   button, corrected `nav.climate` (氣候) and balanced Climate now. The
   preview it was judged in drew button labels at 14 px with side padding;
   the pinned frontend (20260826.7) draws them at `--ha-font-size-l`, 16 px,
   unpadded and clipped, never ellipsised. Corrected (`fd0b3df`, tooling
   only), the same build measured: four of six English rail labels clipped
   on a phone (2-unit buttons, ~55 px), "Cameras" clipped on the wall, the
   wall row two heights again (auto wordmark and clock, ~87 px, beside
   120 px buttons), and — with every button named — no visible mark on the
   current destination (V3 CLAUDE.md: "always marked in the navigation").
3. **Shared top bar** (`components.topbar`, every native view):
   - Header cell (6 units, 2 rows) + six named buttons at 3 units, 2 rows:
     one 120 px row on the wall (buttons ~132 px wide, up from ~77), two
     equal rows on a phone (~87 px, up from 55). Every cell one height.
   - Header: title, then the time above the `DD/MM/YY` date, then a short
     development marker, `app.dev_short` — in each locale an exact part of
     its own `app.dev_banner` (en "Not deployed", yue/zh-Hans 未部署,
     km កំណែអភិវឌ្ឍន៍), so no new vocabulary. Khmer uses the banner's
     first half because its second half wraps the line on a phone.
   - Current destination: inert, as before, and its icon tinted with the
     button card's own `color: accent` — read from the pinned source: it
     applies with no entity, and `accent` resolves to `var(--accent-color)`,
     which the installed CasaRay V3 theme maps to `--v3-accent` (amber,
     "selected"). No theme file change, so nothing to re-install.
   - `header_title` (optional view key, generator commit on its own): a
     shorter key for the header only. Used once, Rubbish collection (181 px
     of title in a 151 px cell); the page keeps its full name everywhere
     else. Without the key the output is unchanged.
4. **Home** (`src/casaray_v3/views/home.yaml`):
   - One tap's air-con slot keeps V3-007's role (state in words, a tap opens
     Climate) and now says which air-con it is: 「爸媽房冷氣機」 / "Parents'
     air-con", then mode and room temperature on one line, V3-007's own
     "Off · room 23.3°" form. It read only 「而家：冷氣」 before, and it
     overran its cell in Khmer. Climate now gets the same name line. The
     name reuses each catalogue's own words (爸媽房 + 冷氣機; V2's 父母房空调).
   - People at two rows, the vertical tile's minimum and the render's
     ~115 px; three rows left each card about half empty.
   - The "monitored" footnote moves inside the plugs card it qualifies.
   - Solar expected today moves from Right now to Energy now, beside Solar
     now and Solar today. **Departs from the 14/09 render**, which keeps it in
     its left column: with people compacted, it made Right now ~100 px
     taller than Who's home beside it. Still on Home (the V3-013 migration
     test only pins presence).
   - Shopping list at five rows: level with Rooms in Cantonese, the priority
     locale. Room lines are auto-height, so the list can only trade the gap
     between locales: English now has 43 px under Shopping, Cantonese 21 px.
   - More boards at 4 units: six across on the wall (two rows, not three),
     three on a phone (four rows, not six). At 6 units each icon drew
     ~100 px, the largest glyph on the page.
5. **Measured, simulated** (`preview_view.py --shots`, frontend geometry,
   approximated card interiors, fixture states; not a device):

   | | 69b5164 | V3-023 |
   |---|---|---|
   | Wall band holes, yue (rooms · right now · energy) | 43 · 77 · 36 px | 21 · 31 · 11 px |
   | Wall band holes, en | 21 · 77 · 14 px | 43 · 31 · 32 px |
   | Wall page height, yue / en | 2,644 / 2,644 px | 2,396 / 2,439 px |
   | Phone page height, yue / en | 4,738 / 4,803 px | 4,357 / 4,401 px |
   | Clipped labels on a phone, en / yue | 4 / 0 | 0 / 0 |
   | Top bar on all 20 native pages × 3 locales | not measured | wall: no fault; phone: only km Living room and Parents' room (title wraps) |

6. **Scope, checked:** in all four locales 28 views are byte-identical to
   `69b5164`, 19 native views differ only in the top bar section, and Home.
   Every changed card was rendered against the normal and the fully dark
   fixture in English and Cantonese: dark reads 「離線 · 冇數據」 / "Offline ·
   No data", never a stale temperature.
7. **Overlap with PR #16 (open, awaiting the owner, TASK-028):** PR #16 made
   the top bar icon-only to hold one row; this brief asks for named
   buttons, and V3-022 already named them. The two conflict in
   `components.topbar`; whichever merges second must choose. PR #16's equal
   room heights (rows 2) were not copied: by the frontend's row arithmetic
   (four 120 px rows against ~85 px auto lines) they would add roughly
   140 px on a phone, for alignment the Shopping list already gives in
   Cantonese. An estimate, not a measurement.
8. **Gated, so it cannot regress silently.** `band_problems()` skips the
   top bar by design ("not the spec's to size"), which is how V3-022's row
   passed. `validate_dashboard.py` now runs `topbar_problems()` on every
   native page in every locale (+80 checks, 1649 passed): whole rows on the
   wall and a phone, one cell height, every rail button named and at least
   3 units, and on a rail page exactly one inert, tinted button (none
   elsewhere). `tests/v3/test_topbar_home_v3_023.py` (12 tests) pins it,
   including a test that the gate rejects V3-022's bar on all three counts.
   The full suite on the gated commit (`7fbc394`) then failed two Alerts
   tests (117 run, 2 failures): they picked rendered cards by position
   (`outs[2]` the strip, `outs[3:6]` the lists) and the top bar now emits one
   markdown card where it emitted two. The Alerts board is byte-identical
   apart from its top bar. Fixed in the tests, not the board: they skip past
   however many cards the top bar emits (`past_top_bar`), every assertion
   unchanged, and pass against both V3-022's bar and this one.
9. **Still open — needs a device or the owner:**
   - Nothing here was seen in Home Assistant. Typography, the amber icon,
     the header fit and every height above are from the pinned source and a
     simulation.
   - Khmer (draft, awaiting native review): the Living room and Parents'
     room titles wrap the header on a phone; "Automations" may clip in More
     boards on a phone; កំណែអភិវឌ្ឍន៍ fits by 4 px.
   - Tile states, the to-do card's "Add item" and the weather words are
     Home Assistant's own text, in the HA user's profile language, not this
     catalogue's. A Cantonese wall needs that user set to Chinese.
   - From the pinned sanitiser: markdown accepts `<ha-icon icon=…>`, so the
     room lines could carry the render's room icons (V3-013 listed this as
     unverified). Not done here.
   - The rubbish reminder automation proposal (V3-021) is still **not**
     checked by a Home Assistant schema validator.

## V3-022 · 18/11/26 · PR #21 full-suite validation; Home visual pass against the 14/09 wall render

**Status:** owner-relayed round, implemented on the same
`feature/casaray-v3/weather-rubbish` branch, same PR #21 (still draft, no
merge, no live changes). DEVELOPMENT ONLY — NOT DEPLOYED.

1. **Full-suite regression, run to completion.** `python3 -m unittest
   discover -s tests/v3` — **105 tests, 0 failures, exit 0, 679.990s**,
   against commit `56c0405` (the V3-021 review-fix commit). No file edits
   occurred between launching that run and `56c0405` landing, so the tree the
   suite tested is exactly that commit's tree. Not re-run a second time for
   this round's own changes below — a *targeted* `unittest discover` was run
   instead (same command, full `tests/v3` package, just not re-described as
   "the full-suite round" a second time) after the Home edits, and is logged
   under point 4.
2. **Home compared against the established mockup.** `docs/mockups/2026-09-14_wall_home.png`
   (= "CasaRay Wall Panel.pdf" p.1), the reference V3-013 already built Home
   against — no new mockup was supplied this round. Rendered the current
   build offline with `scripts/v3/preview_view.py` (real Home Assistant
   sections-view grid geometry at frontend 20260826.7, hand-approximated
   card interiors, fixture data — **not a Home Assistant screenshot**) at
   iPad landscape (1180×820) and iPhone (390×844) before any change, to
   compare against like for like rather than from memory.
3. **Four visual fixes, each tied to something the offline render actually
   showed, not a stylistic guess:**
   - **Large, labelled navigation.** The in-page rail (`topbar()`,
     `scripts/v3/components.py`) showed a name only on the current page's
     icon; the other five were unlabelled dots, and — because a
     `button` card draws one row icon-only and two rows once it shows a
     name (`ha_layout.py` `element_grid`) — the row was two different
     heights at once. Changed to `show_name=True` for every rail button, not
     just the current page's. Same six `columns: 2` slots (2×6=12, plus the
     12 the wordmark and clock already take = the full 24-unit band), now
     all two rows tall and all labelled.
   - **Cantonese-first label correction.** `nav.climate` in `yue.yaml` read
     "冷氣同天氣" ("air-con and weather", 5 characters) — materially longer
     than every sibling rail label (2–4 characters) and not what
     `climate.yaml`'s page actually is (climate/AC control; weather is its
     own separate page, CR-V3-20). Replaced with "氣候", the Traditional
     form of the term `zh-Hans.yaml` already uses for the same destination
     ("气候") — grepped the existing vocabulary first per `CLAUDE.md`, not
     invented.
   - **Climate now vs. Energy now, an oversized empty area.** The paired
     Band 8 sections packed to visibly different heights in the offline
     render — Energy now: 4 tiles + a note; Climate now: 1 markdown card +
     2 tiles — leaving a real gap under Climate now, the same "a lone short
     section leaves a hole beside it" failure mode `CLAUDE.md` documents for
     Home's own bands, just between two paired sections instead of within
     one. First attempt sized the two existing tiles to `columns: 4` to fit
     a third in one row; `validate_dashboard.py` correctly failed it — a
     native `tile` card's own minimum is `columns: 6`
     (`ha_layout.py` `element_grid`), so it always draws 6 wide regardless
     of what is asked, which would have shipped the same hole plus a
     "draws larger than grid_options" fault. Fixed instead with two more
     REAL readings at the tile's real minimum width: Dining
     (`sensor.living_room_living_room_temperature`, already used by the
     Dining room_tile above) and Ray's room
     (`sensor.presence_multi_sensor_fp300_temperature`, Ray Bedroom —
     reported `unavailable` in the 05/09 export per
     `docs/entity_inventory.md`'s "device is down" note, drawn honestly as
     "No data" rather than hidden or omitted). Four tiles at `columns: 6`
     now fill two full rows, matching Energy now's own 2×2 grid, with no
     invented filler.
   - **Consistent alignment**, largely a side effect of the nav-rail fix
     above (one row height instead of two) — no other card-alignment fault
     was found in the offline render; the "One tap" row's three action
     buttons and the `ac_summary` tile already draw at the same `rows: 2`.
4. **Re-validated after the change, not re-run blind.** `python3 scripts/v3/build_dashboard.py`
   (0 missing, 0 unexpected fallback deltas) → `python3 scripts/v3/validate_dashboard.py`
   (first attempt: 8 failures, exactly the `columns: 4` mistake above, on
   `home` in all 4 locales; after the fix: **1569 passed, 0 failed**, same 33
   pre-existing NOTEs) → `python3 -m unittest discover -s tests/v3` (targeted
   re-run, warranted by an actual change, not a blind repeat of point 1).
5. **Before/after previews delivered**, iPad landscape and iPhone, each
   pair composited side by side with `preview_view.py --side-by-side` and
   captioned in the image itself: *"Offline preview, not a Home Assistant
   screenshot: layout from Home Assistant's sections-view CSS (frontend
   20260826.7); card interiors approximated; fixture states, not live
   readings."* Icons render as plain dots in every shot — the preview's
   Material Design Icons folder (`--icons`) was not supplied this round;
   that is a limitation of this offline tool, not evidence about the
   dashboard, and is said so to the owner rather than left to look like a
   missing-icon bug.
6. **Outstanding, restated:** the rubbish reminder automation proposal
   (`docs/casaray-v3/proposals/rubbish_reminder_automation.yaml`, corrected
   in V3-021) is still **not** covered by an actual Home Assistant schema
   validator — no `hass` CLI, no reachable instance in this environment. It
   rests on documented HA automation-config behaviour only, and that gap
   does not close until there is a real instance to check it against.

---

## V3-021 · 18/11/26 · PR #21 review fixes (ChatGPT review on the V3-020 diff)

**Status:** owner-relayed review, implemented on the same
`feature/casaray-v3/weather-rubbish` branch, same PR #21 (still draft, no
merge). DEVELOPMENT ONLY — NOT DEPLOYED.

1. **Automation schema correction.** `docs/casaray-v3/proposals/rubbish_reminder_automation.yaml`
   used `enabled: false` on both automations. That is not a key the
   automation schema reads — Home Assistant does not reject an unknown key
   on an automation item, so this would have been silently ignored rather
   than erroring, and neither automation would actually have started off.
   Replaced with `initial_state: false`, the schema's real supported
   mechanism for a default-off YAML automation's startup/reload state. The
   header's explanation was rewritten to describe what that key actually
   does (startup/reload state only) versus the separate, independent
   `input_boolean` condition gate, rather than conflating the two.
   **Not covered by an actual HA schema validator** — this environment has
   no `hass` CLI and no reachable instance (`ha_validate.sh` section 8 is a
   standing SKIP for exactly this reason), so the correction rests on
   documented Home Assistant automation-config behaviour, not a live or
   CLI-run schema check. That check still needs to happen once there is a
   reachable instance, before this file is ever installed.
2. **Exact-equality rewrite of the "unchanged when unconfigured" test.**
   The original `test_empty_new_views_yields_unchanged_output` checked that
   every line of a `new_views`-stripped build appeared, in order, somewhere
   in the real build — a subsequence check. That passes even when a card
   was duplicated or an extra one silently inserted into an existing view,
   because every original line is still present, just with extras
   interleaved. Rewritten to parse both builds and compare per-view dict
   structures for exact equality, plus an independently-derived expected
   view count (from `len(v2_views) + len(native)` computed directly off
   `dashboards/casaray_v2.yaml` and the manifest, not from running the
   generator a second time). A new test,
   `test_exact_comparison_rejects_duplicated_or_inserted_card`, proves the
   new check has teeth: it duplicates one card in a cloned `home` view and
   confirms the same comparison helper raises, rather than merely asserting
   `!=` on hand-built dicts.
3. **Cantonese correction.** `weather.unverified_note` in `yue.yaml` had an
   actual bug — two English words ("answering") left embedded mid-sentence
   from an earlier draft — not a style issue. Fixed, and all three
   family-facing strings (`weather.unverified_note`, `rubbish.not_configured`,
   `rubbish.setup_path`) shortened across en/yue/km: what the household sees
   on the dashboard is now a short, plain sentence with no entity IDs, dates
   or technical reasoning in it. That detail — `weather.forecast_home`, the
   05/09/26 export, the entity contract — stays in this file, the view
   source comments and the automation proposal's header, which is where an
   implementer needs it and a family member reading the dashboard does not.
4. **Rubbish wording.** `rubbish.not_configured` changed to "Collection
   schedule not connected or verified." (and the matching yue/km
   translations), replacing a sentence that stated — in the user-facing
   string — that no entity exists, which is an inference from a single
   stale export, not a current fact a family-facing card should assert.
   The page's source-file comments still state plainly, as documentation,
   that no such entity was found in the 05/09/26 export; only the
   dashboard string itself was softened to not overclaim from that.
5. **`weather_detail()` no longer trusts a dark entity's leftover
   attributes.** It read `state_attr(entity, 'temperature')` /
   `...'humidity')` and showed them whenever the ATTRIBUTE value itself
   was numeric, on the documented assumption (`deg_expr()`'s own docstring)
   that Home Assistant always clears attributes once an entity goes
   unavailable/unknown. That is not guaranteed, and the condition word
   (`word_expr()`) was already gated on the entity's own state first,
   which temperature/humidity were not — an inconsistency between two
   readings on the same card. Both readings now check
   `states(entity) not in ['unavailable','unknown','none','']` before ever
   looking at the attribute, matching the pattern `word_expr()` already
   uses. Two new regression tests
   (`test_weather_detail_suppresses_stale_attributes_when_entity_dark` and
   its positive control) render the card with the entity `unavailable` but
   the attributes still carrying plausible numbers (21.3°, 55%) and confirm
   "No data" is shown for both — this is an offline Jinja render
   (`scripts/v3/render_check.py`), proof of what the template says, not
   proof of how the live card draws.

None of this changes scope, the entity contract, the more_boards padding
reasoning, or the task-register scope conflict recorded under V3-020 above —
those stand as written. Build/validate/test run again clean after these
fixes: `build_dashboard.py` (48 views × 4 locales, 0 missing), 
`validate_dashboard.py` (1569 passed, 0 failed), `python3 -m unittest
discover -s tests/v3` (full suite, including the rewritten and two new
cases), `ha_validate.sh` (VALIDATION PASSED, 8 sections).

## V3-020 · 18/11/26 · Generator extended for pages with no V2 equivalent; Weather and Rubbish Collection added

**Status:** owner instruction (18/11/26), implemented on
`feature/casaray-v3/weather-rubbish`, branched from `feature/casaray-v3-build`
at `777f836`. DEVELOPMENT ONLY — NOT DEPLOYED.

**Evidence-handling correction, carried forward from this point on.** The
owner corrected two framings in an earlier reply this same session: repository
deployment notes (e.g. `docs/casaray-v3/BUILD_STATUS.md` saying V3 "is not
registered, synced, reloaded or seen on any device") cannot disprove the
owner's own report that a V3 dashboard is live on a device — both are stated
as independently unverified from this offline session, never as one
disproving the other. Likewise `weather.forecast_home`'s presence, with
availability `ok`, in `docs/live/states_export_2026-09-05.txt` proves only
that it existed on 05/09/26; it is not evidence of today's availability or of
which forecast types it serves. Both caveats are written into
`src/casaray_v3/i18n/en.yaml`'s `weather.unverified_note` (and its yue/km
drafts) and onto the Weather page itself, not only here.

1. **Generator extended with a `new_views:` manifest key.** Until now
   `scripts/v3/build_dashboard.py` could only ever rebuild a path that already
   existed in `dashboards/casaray_v2.yaml` — a `native:` entry for a
   non-existent V2 path would silently never be emitted; there was no code
   path for a genuinely new page. `new_views:` (manifest.yaml) lists paths
   with no V2 equivalent; the build validates each one up front (must have a
   source file, must not collide with an existing V2 path, must not also be
   in `native:`, must not start with the reserved `v2-` prefix, no
   duplicates) and appends them last, per locale, so existing output is
   byte-identical when the key is empty or absent — proved by
   `tests/v3/test_new_views.py::test_empty_new_views_yields_unchanged_output`,
   which rebuilds with the key stripped and checks every line of the
   unconfigured build appears, in order, in the real one.
   `scripts/v3/validate_dashboard.py`'s safety/geometry/honesty gate filter
   (`native = [...]`) was broadened to include `new_views` paths too — a new
   page is not a lower-trust path through that gate; missing this would have
   silently excluded Weather and Rubbish Collection from every HVAC,
   protected-switch, native-card-type and band-packing check the existing
   boards get.
2. **Weather page** (`src/casaray_v3/views/weather.yaml`): current
   conditions and daily forecast only, both from `weather.forecast_home`
   (provisional — see the evidence-handling note above). HA core's fixed
   `ATTR_CONDITION_*` vocabulary is translated (`weather.cond.*`, 15 keys),
   not invented; `weather_detail()` (new in `scripts/v3/components.py`) reads
   unavailable/unknown as explicit branches rather than trusting the native
   `weather-forecast` card's own rendering. No radar, UV or any other reading
   — no entity exists for them. A build-time bug in this component double
   translated every condition word (pre-resolving the key, then passing the
   resolved text back into `word_expr()`, which translates its own values) —
   harmless in the rendered output but it logged 15 false "missing" keys per
   locale in the build report; fixed by passing the keys through untouched.
3. **Rubbish Collection page** (`src/casaray_v3/views/rubbish-collection.yaml`):
   no entity of any kind exists in the states export for a bin, a collection
   day or a council schedule, so the page states "not configured" and nothing
   else — no invented sensor ID, date, bin service or weekday. The future
   entity contract (one entity reporting the next collection date, optionally
   which bin) is documented on the page itself and is the same contract the
   proposed Home reminder (below) is written against.
4. **No conditional Home reminder was wired in.** `shown_when()` already
   exists and is the right component for "a card that appears only when valid
   data exists," but wiring it needs a real entity, and none exists. Rather
   than invent one or leave the requirement half-done, the entity contract is
   documented (point 3) and a reminder automation is drafted but not
   installed: `docs/casaray-v3/proposals/rubbish_reminder_automation.yaml`,
   two `time`-triggered automations (18:00 the evening before, 07:00 the
   collection morning, both evaluated in Home Assistant's own configured
   Australia/Melbourne timezone) gated by a default-off `input_boolean` and
   `enabled: false`, both reading the hypothetical
   `sensor.rubbish_collection_next_date` with unavailable/unknown treated as
   "do nothing." It lives under `docs/casaray-v3/`, not `design/casaray-v3/`
   or `packages/` — the latter is auto-included by Home Assistant's own
   `packages: !include_dir_named packages`, and a drafted-not-installed file
   has no business sitting in a directory that loads itself.
5. **Translations.** `en.yaml` is the reference catalogue (all keys land
   there). `yue.yaml` (priority — Traditional, HK Cantonese) and `km.yaml`
   got full draft translations for every new key, pending owner or
   native-speaker review — flagged here rather than presented as verified.
   `zh-Hans.yaml` was deliberately left to its existing English-fallback
   convention: that file's own header says it is "partial on purpose,"
   reusing only vocabulary already established in
   `dashboards/casaray_v2.yaml`, and V2 has no weather or rubbish-collection
   page to borrow a Simplified term from — inventing one would depart from
   the file's own stated convention, not follow it.
6. **Home's `more_boards` band needed four real links, not two, to stay
   valid — this was a real gate, not a style note.** Linking only the two new
   pages took the band from 8 items (7 existing + the V2 classic-copy link, a
   clean multiple of four) to 10, and `validate_dashboard.py`'s band-packing
   check — a literal simulation of Home Assistant's own CSS grid packing
   (`scripts/v3/ha_layout.py`, read from the pinned frontend source, the same
   method behind V3-013) — failed on all four locales with a genuine 24-cell
   hole in the last row. Rather than pad with an invented filler tile (a
   blank clickable-to-nothing button would itself be dishonest content), two
   more *real, already-existing* boards were added: `lighting` (which turned
   out to have no other Home navigation target at all — One tap only fires
   lighting scenes, it never opens the Lighting board itself, a genuine
   pre-existing gap this surfaced) and `rooms` (duplicates the "All rooms"
   room_tile the same way `alerts.yaml`'s own `more_boards` already duplicates
   links — security, energy, network — that Home also reaches elsewhere; an
   established pattern in this codebase, not an invented one). 11 items +
   classic_of = 12, a clean multiple of four; the validation gate now passes
   with 0 failures on all four locales.
7. **`entity_matrix()` left native-only, deliberately.** It is not extended
   to cover `kind: "new"` rows; Weather and Rubbish Collection have no V2
   migration to track (there is nothing to migrate from), so there is nothing
   for that report to usefully say about them. `view_inventory()` and the
   `unverified`/`dark_at_export` reporting, which are generic, do cover the
   two new pages correctly.
8. **Scope conflict surfaced, not resolved.** The owner's standing
   instruction to "update the established task register" names
   `docs/project-tasks/TASK_REGISTER.md` / `DECISION_HISTORY.md`, but
   `session-orient --scope` on this branch reports those paths outside
   `feature/casaray-v3/weather-rubbish`'s `MAY WRITE` scope. Per the root
   `CLAUDE.md`'s own Standing Rule ("a conflict between two governing
   instructions is not a safe ambiguity to resolve unilaterally"), this is
   reported to the owner rather than silently written to or silently
   skipped.

Build and validation, this batch: `python3 scripts/v3/build_dashboard.py`
(48 views × 4 locales, 0 fallback for en/yue/km, 0 missing keys for every
locale); `python3 scripts/v3/validate_dashboard.py` (1569 passed, 0 failed,
33 notes — all pre-existing `band_grid`-24 and dark-at-export notes, in the
same shape every other non-Home native view already carries);
`python3 -m unittest discover -s tests/v3` (full suite, including nine new
`tests/v3/test_new_views.py` cases); `bash scripts/ha_validate.sh`
(VALIDATION PASSED, 8 sections — the zh-Hans bilingual-heading warnings on
the two new pages are the same pre-existing WARN class every other zh-Hans
view already carries from its English-fallback convention, not a new one).

## V3-014 · 15/11/26 · Camera slots that say Offline, a native full-screen tap, and a one-height top bar

**Status:** owner request (15/11/26), prepared on `feature/casaray-v3-cameras-layout`, branched
from `feature/casaray-v3-build` at `1a669a3`. DEVELOPMENT ONLY — NOT DEPLOYED. Waiting for the
owner's approval before anything goes to the Green.

1. **Baseline.** The live dashboard configuration could not be read from this session. No
   computer is connected through Remote Control, and the Home Assistant connector reads entity
   states, not dashboards. Neither the live export nor `casaray-v3-before-home-upgrade.yaml`
   reached the session. The baseline is the repo at `7f16e79`. Before any deploy, the live
   export is diffed against it, so edits made on the Green are not overwritten.
2. **Camera audit.** Entity IDs and names come from the 05/09 export. "Live" means read
   through the connector on 15/11; that gives state only, never playback.

   | Slot | Entity (unchanged) | 05/09 export | Live 15/11 |
   |---|---|---|---|
   | Front door | `camera.front_door_live_view` (Ring) | ok | idle; battery 66 % |
   | North wall | `camera.tapo_c425_north_wall_hd_stream_direct` (Tapo Control) | ok | idle; its battery and privacy entities unavailable |
   | East wall | `camera.tapo_c420_east_wall_hd_stream_direct` (Tapo Control) | unavailable | unavailable |
   | South wall | `camera.tapo_c420_south_wall_hd_stream_direct` (Tapo Control) | unavailable | unavailable |
   | Stockroom | `camera.tapo_c200_stockroom_hd_stream_direct` (Tapo Control) | ok | idle |
   | Pet feeder | `camera.smart_pet_feeder` | ok | not exposed to the connector, so unread |

   - **No camera is remapped. No replacement entity exists.**
   - Each C420 has a second device record. For East wall it is `tapo_camera_bcca_*`; for
     South wall it uses the same name prefix.
   - That record answers live: its battery reads 100 %, and its detection switches respond.
   - In the export it has **no camera entity**, so there is nothing to stream from.
   - The cameras answer, but Tapo Control's streams do not. The cause is not established
     from here.
3. **Full screen.**
   - Every camera tap used to open its V2 page, which streams through `custom:webrtc-camera`.
     That needs the WebRTC Camera integration from HACS and its front-end resource. On 02/11
     Ray reported `/config/custom_components` missing and the Resources list empty.
   - Tapo Control's cameras answer live now, so some custom components are back; whether
     WebRTC Camera is among them is unknown.
   - A tap now opens Home Assistant's own camera dialog. Its live view needs no custom card,
     and its video can go full screen.
   - The six V2 camera pages stay one tap away under More boards, with a note saying what
     they need.
4. **Offline in words, same size.**
   - The installed frontend draws an unavailable camera as a broken image or a spinner, with
     no state word (`hui-image.ts`, 20260826.7).
   - Each camera slot is now a picture shown while the camera is not `unavailable`, plus a
     same-size card shown only while it is. The card reads "*Name* · Offline", "No stream
     from Home Assistant" and the camera's battery reading, or "No battery reading".
   - An idle camera shows its picture.
5. **Compact top bar** (views on `band_grid: 24`: Home, Cameras).
   - A button showing an icon and a name is at least two rows. The current page's named rail
     button was twice the height of the rest, which made the iPhone's oversized Home tile
     and the gap before the chip strip.
   - Now the rail is six icon-only buttons; the current one is inert, and the title names the
     page.
   - The title and clock are text-only markdown, each one heading split by a line break, so
     no margin overflows the row.
   - The result is one 56 px row on the wall iPad and two on a phone, every cell the same
     height.
   - The clock keeps the time above `DD/MM/YY`.
   - The banner reads "Preview": it is the V3 Preview on the Green.
   - Other views keep their top bar until they are reviewed.
6. **Tightened against the preview**, measured on the frontend's own grid:
   - Rooms are all two rows, and the shopping list is eight rows to match.
   - Parents' room occupancy is three rows, and the air-con summary in Climate now is two,
     closing the gaps beside Right now and Energy now.
   - Cameras: two across on the wall iPad, one on a phone, Front door first.
   - Camera health sits beside the batteries, and the privacy tiles are named by camera (the
     friendly names were cut off).
   - In the preview, with no horizontal scroll, clipped label or overflowing card on either
     size: Home's paired sections end within 0, 12 and 25 px of each other, and Cameras'
     within 1 px.
7. **Gate.** On `band_grid: 24` views, packing is now checked with visibility applied, in
   three states: the fixture, everything answering and everything dark. The compact top bar
   is checked too. A test proves a half-size Offline card is caught.
8. **Needs action on the Green** (not done from here):
   - **East and South wall streams:** in Settings → Devices & services → Tapo Control, read
     each C420 entry's error. That decides re-authentication, a new address, or re-adding the
     camera through its hub.
   - **The V2 camera pages:** they need the WebRTC Camera integration (HACS) and its resource.
     Install it only if the owner wants those pages back.
   - **North wall:** its battery and privacy entities went unavailable after 05/09 while its
     camera still answers.

---

## V3-013 · 14/11/26 · Home against the 14/09 wall render; two-column bands sized for the grid Home Assistant draws

**Status:** owner request (14/11/26), implemented on
`feature/casaray-v3-home-mockup`, branched from `feature/casaray-v3-build` at
`7aaff9e`. DEVELOPMENT ONLY — NOT DEPLOYED. Waiting for the owner's review of
the side-by-side preview; nothing goes to the Green without that approval.

1. **Home follows the wall render.** `docs/mockups/2026-09-14_wall_home.png`,
   which is page 1 of *CasaRay Wall Panel.pdf*, is the reference. It was drawn
   for the wall iPad in landscape, in the language V3 uses: sentence case,
   amber for active, and cards that say one interpreted line. *Casa Ray
   Dashboard.pdf* (`2026-09-14_dash_home.png`) is not used for Home. Its
   uppercase section titles break the owner's sentence-case rule (14/09), and
   its content already exists on Home: room status and the camera row. Its
   three columns fold into two (DR-013).
2. **Finding: the installed frontend sizes two-column bands on 24 units.**
   This was read from home-assistant/frontend at `20260826.7`, the version
   Core 2026.9.2 pins; it was not seen on a device.
   - `hui-sections-view.ts` hands each section `--column-span`, clamped to the
     columns that resolve.
   - `hui-grid-section.ts` gives the section 12 × that span units.
   - On the wall iPad a `column_span: 2` band therefore has 24 units, and V3's
     `columns: 12` cards fill half of it.
   - `hui-card.ts` merges a card's own minimums under the YAML. A tile asked
     for 3 columns draws 6, and a button with an icon and a name asked for 1
     row draws 2.
   - Before this change, Home's chip strip filled half its band. The Needs
     attention, One tap and Security headings sat beside their cards. The
     Security band left 48 empty cells.
   - The finding is consistent with DR-012's live observation: a "3/12" pill
     drew as a circle, and `columns: 1` broke "CasaRay" vertically. On 24
     units those cells are about 120 px and 35 px wide.
   - It applies to every V3 native view, and to V2.
3. **What changed on Home** (`src/casaray_v3/views/home.yaml`, opted in with
   `band_grid: 24`):
   - **Chip strip:** the render's four pills — Outside (the weather entity's
     temperature), Inside (living-room sensor), Home (three people, what
     answered), **Two monitored plugs**. These are the four V2 Home showed.
     The plug total is shown only while both plugs it adds up answer;
     otherwise it says No data and "1 of 2 reporting". Lights on, Cameras
     online, House now and Solar now left the strip. Each is still on Home
     below: in the room lines, the Security summary and the Energy band.
   - **Bands at full width:** the chip strip, Needs attention, One tap (four
     across on the wall, two by two on a phone), Security and More boards
     (four across, at the two rows a named button really takes).
   - **Room tiles:** each room is one markdown card. It shows the name over
     one line of what its sensors say, and a tap opens the room. These are V2
     Home's room cards, ported with V2's Simplified Chinese vocabulary. A dark
     reading is counted ("1 not reporting"), never shown. A room where
     nothing answers says No data.
   - **Right now** carries the render's left column: the weather, sunrise and
     sunset, the two-plug card ("garage freezer and Ray's desk"), Solar
     expected today, and the footnote on what monitored means.
   - **Who's home** carries the people and the Parents' room occupancy card
     (state and time since change), as V2 and the render do.
   - Eleven of the sixteen V2-Home entities that V3 had moved elsewhere are
     on Home again. Their migration rows are removed. They stay on the boards
     they moved to.
4. **Kept as they were:**
   - Every entity ID, navigation path and view path.
   - The three lighting actions, byte for byte.
   - The air-con as navigation (V3-007), and every tile read-only.
   - The four-language build.
   - Recent activity stays on House health (V3-007). Neither render shows it
     on Home.
   - Whole-house scenes stay on Lighting (V3-007, CR-233).
   - The shared top bar is not changed.
   - Every other view is unchanged: none opts in to `band_grid`, and a test
     says so.
5. **Gate:**
   - `scripts/v3/ha_layout.py` holds the frontend's rules.
   - For a `band_grid: 24` view, `validate_dashboard.py` fails a band heading
     that is not full width, a band that leaves empty cells on the 24-unit or
     the 12-unit grid, and a card drawn at another size than its YAML says.
   - Every other native view gets a note giving its count of half-width and
     clamped cards.
   - The dark-state reassurance check now keys on the longest literal part of
     each reassurance string. Its first word, "All", matched any "All rooms"
     label. A test pins that the check still sees the real sentence.
6. **Preview, not device:**
   - `scripts/v3/preview_view.py` lays a view out with the frontend's
     sections CSS at 1180 × 820 and 390 × 844. It draws approximate card
     interiors with fixture values.
   - Measured there, Home's page height went from 2,340 to 2,492 px on the
     wall iPad and from 3,568 to 4,454 px on a phone. The room lines and full
     band headings account for it.
   - Nothing in this entry was seen on the wall iPad or a phone.
7. **Left for a second pass:**
   - The shared top bar: the current destination's button is named, so it
     draws two rows tall, and the clock is not at the right edge.
   - The other native views' bands (their gate notes count the cards).
   - Room icons: there is no verified way to draw one in a markdown card.
   - Amber emphasis on the active part of a room line.
   - Tinted alert cards: the native card cannot, and V3 has no card_mod.
   - "Home 2 of 3" wording: V3 says "Home 2" and adds a reporting count.
   - The forecast row, which is on Climate (V3-007).
   - The render's Evening, Goodnight and Movie scenes, which still need
     owner-defined scripts (CR-233).
   - The yue and km strings for the room lines are new and want a native
     speaker's read.

---

## V3-012 · 01/11/26 · House health, Alerts and People rebuilt natively; presence never inferred

**Status:** owner instruction CR-V3-19 (01/11/26), implemented on
`feature/casaray-v3-build`. DEVELOPMENT ONLY — NOT DEPLOYED. V3-011's main-light
question stays open: Parents' main light remains read-only until its load is
verified.

1. **Presence is only what a person entity says.** A silent person is "not
   reporting a location", never "away". "Nobody is home" is said only when
   all three people answered and none is home. V2 said it with two of three
   silent, so this is a departure, recorded. With some people silent and none
   home, V3 says "Nobody confirmed at home".
2. **`zone.home` is native on People.** Its migration row moved from
   `carried` to `native`. It sits beside the people, never as a bare tile,
   because a bare tile would show a 0 the people cannot back. A zero is
   stated only while all three people answer; otherwise it says "Not
   confirmed" and how many are silent. The zone-versus-people comparison
   is shown only while everyone answers. V2 said "agrees with the count by
   person" when both were 0 only because nobody answered.
3. **Alerts keeps V2's conditions, severities and thresholds** (batteries
   under 30%), as three lists plus a count strip built from the same check
   semantics, so they cannot disagree.
   - **The internet link and both emergency buttons are "only on is fine"**
     (V2: `state_not: on`). Off is "not connected"; dark or any unexpected
     state is "cannot be confirmed", raised as an alert and never folded
     into a count.
   - **Read-only:** V2 has no acknowledge, dismiss or quiet-hours action,
     and neither has V3; V2's note on why carries over.
4. **House health keeps the unavailable-entity count, with V2's caveat that
   it counts entities, not devices (CR-200).**
   - **Retained on the classic view:** `sensor.house_status`,
     `sensor.active_rooms_count` and `sensor.house_lights_on`. Their
     definitions are unverified (CR-213), and a summary count reads 0
     while its inputs are dark.
   - **Counted from verified entities instead:** lights on and rooms with
     movement, each stating what answered.
5. **New protected class: Home Assistant Core, Supervisor and OS updates.**
   They are read-only, and a tap opens the classic view. An install from a
   wall panel restarts the house system. The air-con firmware keeps V2's
   tile, as on Parents' room.
6. **Helper toggles are gated like switches.** `input_boolean.guest_mode`
   keeps V2's tile behaviour only as a manifest `controls` entry; removing it
   fails the gate.
7. **Frozen V2 claims reworded:** "Ai's iPhone location sensors are currently
   not reporting" and "Hue bridge not answering" (inferred from one spot).
   V3 states what the board shows: which phone reports distance, and which
   spot is offline.

---

## V3-011 · 01/11/26 · The room boards rebuilt natively; which room switches stay read-only

**Status:** owner instruction CR-V3-18 (01/11/26), implemented on
`feature/casaray-v3-build`. DEVELOPMENT ONLY — NOT DEPLOYED. Item 3 needs the
owner's review.

1. **Rooms index, Living room, Kitchen, Dining, Parents' room and Garage are
   native.** Every V2 entity of each is on its rebuild, apart from one:
   `zone.home`, which stays on the carried People board (item 4).
2. **The allowlist grew only by ordinary settings.** These are the kitchen and
   freezer plug LEDs, the fridge's express mode, the TV light-sensor setting
   and the pet feeder's video timestamp. Each keeps V2's exact tile behaviour.
3. **Read-only on native views, and gated as protected classes so the
   allowlist cannot unlock them.** Their V2 controls are unchanged on each
   room's classic subview:
   - the freezer plug and its auto-off: a critical load, and a mis-tap
     thaws it;
   - the coffee machine and both bench plugs, and their auto-offs: appliance
     power whose loads are not recorded;
   - every power-strip socket, and the board's child lock;
   - the Hue / dining sensors' motion and light sensing switches: turning one
     off silently stops what relies on it;
   - Climate React and the AC timer: air-con behaviour, V3-008;
   - the pet feeder's night-vision and detection-sensitivity selects, and
     the doorbell chime volume: camera and alerting.

   **Owner call:** the parents' main light is `switch.mainroomlight_switch_1`,
   a bulb-power switch. It is read-only, as on V3 Lighting, so native
   Parents' room has no light control; the control is one tap away on the
   classic view. If those bulbs are not smart bulbs, the switch is the light,
   and it should probably be a control.
4. **`zone.home` is not used on native Rooms.** A zone count reads 0 while the
   people it counts are dark, which would be a fabricated zero. Native Rooms
   counts the three people instead (what answered). The entity keeps its
   place on the carried People board, a verified migration row.
5. **Climate's "Air-con controls (classic)" button now opens
   `v2-parents-room`.** Parents' room is native with read-only HVAC, so V2's
   thermostat lives on its classic copy. This is the only change to an
   earlier native view, and it is tested.
6. **V2 statements that nothing measures were reworded, not copied.** V2
   Garage said "running normally" when the plug was on and not overloaded;
   V3 says just that. V2 Parents' room said the button-press entities "are
   currently not reporting", a claim frozen in text; V3 states what the page
   shows and does not show. The filter-reset button keeps V2's action and
   asks first, now in each language.

---

## V3-010 · 01/11/26 · Security, Network and two rooms rebuilt natively; how controls carry over

**Status:** owner instruction CR-V3-17 (01/11/26), implemented on
`feature/casaray-v3-build`. DEVELOPMENT ONLY — NOT DEPLOYED. Items 4 and 5
need the owner's review.

1. **Sirens are carried, not rebuilt.** The owner asked that siren operation
   be preserved exactly, so native Security holds the three V2 siren tiles
   copied byte for byte from the pinned baseline (`v2_verbatim`). Behaviour, read
   from the frontend source (`tile-card-helpers.ts`, fetched 01/11/26): tap
   opens details; an unset icon tap does nothing for `siren`. A siren sounds
   only from the control inside Home Assistant's own details dialog. No
   arming, disarming or emergency action was added. The gate refuses any
   siren tile that differs from V2's.
2. **Room switches keep V2's behaviour only from an allowlist.** V3-native
   views remain read-only for switches by default. The nine room device
   switches that V2 lets you toggle (desk plug, grow unit, printer plug and
   their LED / auto-off / auto-update settings) are listed in the manifest's
   `controls` and keep V2's exact tile behaviour. Everything else is refused.
3. **Protected classes stay read-only whatever the list says.** These are
   camera privacy, detection, notification, chime and alarm switches, and
   bulb-power wall switches. Their V2 controls stay on the classic subviews,
   which are unchanged and one tap away.
4. **Finding, for the owner:** on V2 Security today an icon tap on a camera
   privacy, detection or alert tile toggles it in one tap. The tiles set only
   `tap_action: more-info`, and Home Assistant toggles a `switch` on an unset
   icon tap. V2's note says the tiles open details. V3 does not reproduce
   this; the classic `v2-security` subview does, because it is V2 verbatim.
5. **Open against this file's Cameras and security rule ("any action that
   sounds one is confirmed").** Preserving V2 exactly means sounding a siren
   from the details dialog is not confirmed by CasaRay; Home Assistant's
   dialog has no confirmation step. Adding one means changing the siren
   tiles, so it is the owner's call.
6. **Sensor tiles open their details again.** A V3 reading without a
   navigation target now opens more-info on tap, as a V2 tile does (history;
   read-only domains only). This touched 37 tiles on the earlier native views.

---

## V3-009 · 01/11/26 · V3 becomes a Lovelace build target, offline, on its own branch

**Status:** owner instruction (01/11/26), implemented on `feature/casaray-v3-build`.
DEVELOPMENT ONLY — NOT DEPLOYED.

The owner directed a complete offline Lovelace build of V3 on a dedicated
branch, `feature/casaray-v3-build`, with paths outside `design/casaray-v3/`
(`src/casaray_v3/`, `scripts/v3/`, `tests/v3/`, `docs/casaray-v3/`, generated
`dashboards/casaray_v3*.yaml`). That instruction is the approval this file's
*Hard boundaries* require for both. Everything else in those boundaries stands:
no deployment, no `ha-deploy` or recovery-branch change, no live writes,
CR-T01 / CR-T02 paused.

Decided in the build (each recorded in `docs/casaray-v3/ARCHITECTURE.md`):

1. **Baseline pinned:** `ha-deploy@18a4e5d` `casaray_v2.yaml`, sha256
   `77a49916…6c`. The build refuses to run on drift.
2. **No silent loss:** V2 views not yet rebuilt are carried verbatim (links
   rewritten); each rebuilt view keeps its V2 original as a `v2-<path>` subview.
3. **Languages:** English, Cantonese (`yue`, Traditional HK script) and Khmer,
   built per locale at build time, because a three-way runtime switch needs a
   new helper and helpers are out of scope. This departs from *Language:
   English and Chinese (Khmer later)* above: Cantonese is the owner's new
   requirement, and Simplified Chinese is kept as a fourth, partial locale
   (`zh-Hans`, V2 vocabulary) for parity. `yue` and `km` are unreviewed drafts.
4. **HVAC read-only** in V3-native views until V3-008's production gate is met.
5. **"All lights off"** no longer cuts `switch.mainroomlight_switch_1` (bulb
   power) in V3-native views. Departure from V2, owner rule on bulb power.
6. **Back = Home** on top-level views: Lovelace has no history-back action.

---

## V3-007 · 05/10/26 · Owner review of PR #4: air-con is navigation, Home is shorter

**Status:** owner decisions, recorded and applied in the prototype.

**1. Parents' air-con is not approved as an Off ↔ Cool toggle.**
`climate.bedroom_parents_room_ac` is not a switch. Restoring "on" needs a
target temperature, a fan mode, a swing mode and a decision about which HVAC
mode (Cool, Heat, Dry, Auto) was meant. The earlier toggle was acceptable as
a demo and must not become production behaviour.

- Home's fourth One tap slot stays, and still shows the state in words
  ("Off · room 23.3°") and the no-data card. It is now **navigation**: a tap
  opens the Parents' room page, where the climate controls are. Home issues
  no HVAC change. The demo power handler is deleted, not hidden.
- A direct power control may return only as a defined preset, for example
  "Parents Comfort": Cool, 23 °C, Auto fan, a known swing setting. That is
  **not built and not approved**; it needs the owner to define it.

**2. About three screens is too long for Home.**
Home is current state plus immediate action. Detail, history and
configuration belong on other boards. Target: zero scrolling for the
glanceable first screen, and a full page of about 1.5–2 wall-iPad screens
(preferred ≤ about 1,640 px).

| Removed from Home | Now lives on |
|---|---|
| Whole-house scenes (proposed): Evening, Goodnight, Movie, All lights off | **Lighting**, as "Whole-house scenes (proposed)", each still marked Proposed (CR-233) |
| Recent activity | **House health** |
| Four-day forecast | **Climate** (Home keeps the current reading) |
| Monitored power with its 12-hour bars | **Energy** (Home keeps a one-line tile that says two circuits, not the whole house) |

Nothing was deleted. The proposal, its strings and its gap captions are
intact. Home's first-screen hierarchy is unchanged.

**Measured at 1180 × 820** (full-page `scrollHeight`; QA re-measured the
After columns on 05/10/26; the outage row was re-measured on 11/10/26 after the occupancy tile stopped hiding):

| Scenario | Before (English) | After (English) | After (中文) |
|---|---|---|---|
| Evening (4 alerts) | 2,353 px | 1,722 px | 1,683 px |
| Concept review snapshot | 2,250 px | 1,619 px | 1,599 px |
| Everyone away (5 alerts) | 2,326 px | 1,695 px | 1,672 px |
| Device outage | 2,024 px | 1,657 px | 1,608 px |

The two worst days sit slightly above the preferred 1,640 px because the
alert cards grow with the number of alerts, not because Home grew. Rooms stay
(two across, three rows). If Home must get shorter still, the next candidates
are the Security summary row and More boards, which duplicates the rail.

**Addendum · 05/10/26 · owner decision after QA of PR #4.** The QA verdict
was *pass with non-blocking recommendations* (commit `1aef726`). The owner
decided:

- **Keep the current Home as built in `1aef726`.** No further Home
  compression in PR #4. **Keep the Security summary. Keep More boards for
  now. Keep the dense-alert truncation** (from five alerts: three across, one
  line of detail, still one tap to the board).
- **≤ 1,640 px is a preferred target, not a blocking requirement.** Evening
  and Everyone away sit slightly over it because of genuine alert growth, and
  that is accepted. First-viewport hierarchy is not traded for page height.
- Hiding More boards where the persistent rail is visible stays a **future
  design candidate only**.

**Hardening, as decided on 11/10/26.** The owner moved four of the eight
follow-ups out of "post-merge" and into PR #4: they were fixed on this branch
before approval (see *Fixed before merge* below). Three stay post-merge and one
is documentation.

1. **Post-merge:** review whether the Parents' room and Climate HVAC mode
   controls need the same safeguards as Home. A hard gate before any build.
2. **Fixed before merge (11/10/26):** the green "Nothing needs attention" card
   when one or more checks are unanswered.
3. **Fixed before merge (11/10/26):** overdue-bill alerts turning a missing
   amount into A$0.00.
4. **Fixed before merge (11/10/26):** the Parents' room occupancy tile
   disappearing when its sensor cannot answer.
5. **Fixed before merge (11/10/26):** interactive targets under 44 × 44 px.
6. **Post-merge:** the slight layout inconsistency of Lighting's "All lights
   off" card.
7. ~~Reconcile the documented 133 entity count with the verifier's 136.~~
   **Resolved in documentation, 10/10/26** (`ENTITY_MAPPING.md` §1): 133 is
   the prototype's own IDs, 136 adds three IDs the notes name as unused.
8. **Post-merge:** conditional More boards visibility, desktop and kiosk
   versus phone.

**Merged 11/10/26.** PR #4 was merged into `casaray-v3-design` at `3eed6ca`
(owner approval; design-branch integration only; nothing deployed, nothing
verified live). The three post-merge items above stay open and are unchanged.

**V3 backlog: latent truthfulness fallbacks (found in the final PR #4
review, 11/10/26).** All three are inherited from Concept D, none is reachable
in a shipped scenario (every real motion and occupancy sensor carries an `ago`,
and the demo data always supplies brightness and position), and **none is
fixed**. Each needs its own authorisation, and each must come with a regression
check like the four hardening fixes above.

9. **`dur(ago || 0)` must not fabricate elapsed time.** When `ago` is absent a
   quiet sensor reads "Quiet · 1 min". It should say no data, or omit the
   duration. In `prototype/app.js`: the Kitchen movement tile (~line 427), the
   Movement chip (~line 571) and the Home occupancy tile (~line 729).
10. **`brightness ?? 0` must not fabricate zero brightness.** A light that
    answers without a brightness attribute gets a 0 % bar (~line 328). It should
    draw no value.
11. **`position ?? 0` must not imply a cover is closed.** A cover that answers
    without a `position` reads "Blind closed", whatever its state (~lines 402
    and 468). It should use the cover's own state, or say no data.

**QA note, 10/10/26 (merge-readiness check of PR #4 at `0d2a241`).** No code
changed. The harness (108/108) and verifier (136/136) were re-run and pass.
The eight follow-ups above were each reproduced against the prototype, and
all of them are **inherited from Concept D at `58c7fdb`**; PR #4 did not
introduce them. Findings (items 2–5 were then fixed, see below):

1. *HVAC safeguards.* Home has **no** HVAC control. The Parents' room page and
   Climate board still offer Off / Cool / Heat / Fan and ±0.5° steps. They
   change mock state only (the prototype makes no network call) and `acCard` is
   byte-identical to the base. A hard gate before any build.
2. *Green all-clear.* Reproduced: with no alerts and one unanswered check, the
   card is still green with a check icon and reads "Nothing needs attention",
   while the heading says "1 check could not answer" and the hero sentence is
   correct ("Nothing is flagged, but 1 check could not answer"). The words are
   qualified; the tone is not.
3. *A$0.00.* Reproduced: with `input_number.gas_bill_amount` unavailable the
   overdue alert reads "Gas A$0.00" (`num(b.amt) || 0`). No shipped scenario
   makes a bill amount unavailable.
4. *Occupancy.* Reproduced: with the Parents' room occupancy sensor unavailable
   the tile is omitted from Right now, not drawn as no data. It happens in the
   Device outage scenario.
5. *Touch targets.* Measured: shopping-list checkboxes are 24 × 24 px (rows
   are 44 px tall, but only the box is a button); the top-bar language, theme
   and demo buttons are 40 px tall.
6. *Lighting "All lights off".* The tile's detail wraps to two lines, so its
   icon sits higher than the other three. Size is identical (251 × 177 px).
7. *133 vs 136.* Resolved above.
8. *More boards.* A design choice, not a defect.

**Fixed before merge, 11/10/26.** Code and tests only; no entity ID was added.

- **All-clear (2).** With no alerts and at least one unanswered check, the card
  is grey with an information icon, titled "Not every check answered", and
  reads "Nothing is flagged, but 1 check could not answer." The green check
  card and "Nothing needs attention" appear only when every check answered.
- **Bill amounts (3).** `num(b.amt) || 0` is gone. A real `0` reads A$0.00;
  an unavailable or unknown amount reads "(amount: no data)", on the Home
  alert and on the Bills board (which also used to drop a real 0). The overdue
  state is still shown, because it comes from the due date and the paid flag.
- **Occupancy (4).** The Parents' room tile stays in Right now. With the
  sensor unavailable or unknown it is a dashed grey "No data" tile; occupied
  and quiet are unchanged. Device outage Home therefore grows from 1,582 to
  1,657 px in English (1,563 to 1,608 px in Chinese).
- **Touch targets (5).** Every button, switch, checkbox and range input is at
  least 44 × 44 px, at wall, portrait and phone sizes, in both languages, on
  every board, the demo panel and the phone More sheet: top-bar language, theme
  and demo buttons (44 px tall), the shopping-list checkbox (a 44 px button
  around the same 24 px box), light and plug icon buttons, the tile name
  buttons, segment buttons, brightness bars, switches, Back and the Mark paid
  buttons. The drawn checkbox and switch track are unchanged in size.

New regression checks cover 0 alerts + 1 unanswered check (grey, and green
only when everything answered), a real zero, an unavailable, an unknown and a
normal bill amount, occupied / quiet / unavailable / unknown occupancy, and a
44 px sweep of every board. Run against the previous prototype they fail 19
times, so they do detect the defects. Harness 140/140.

---

## V3-005 · 05/10/26 · Home direction — OWNER-CONFIRMED

**Status:** selected, then **explicitly confirmed by the owner on 05/10/26**
after QA of PR #4. The confirmation settles the provenance question QA raised;
V3-005 is neither open nor inferred. This is a deliberate hybridisation of
approved elements, **not a new independent concept** and **not a wholesale
merge of all four concepts**. The V3-007 decisions remain authoritative.

**Owner confirmation (05/10/26).**

- **Concept D is the primary CasaRay V3 design base.**
- **Concept C shapes the Home-page information hierarchy and presentation.**
- **Concepts A and B may be used as supporting design patterns where they
  improve usability without conflicting with D and C.**
- This does **not** mean wholesale merging of all four concepts.
- Existing V3-007 decisions remain authoritative.

**What that covers.**

- **Concept D is the architectural base:** system shell, design tokens,
  responsive architecture, room templates, component architecture, test
  harness.
- **Concept C shapes Home:** Home-screen hierarchy, plain-language household
  status, large controls, people first, wall-iPad usability.
- **Concept A's energy truth strip** is used as a supporting pattern:
  measured, unavailable, unknown and no-source readings never share a look.
- **Concept B's four-state camera presentation** is a supporting pattern for
  later. It is **not** built in this sprint.

**Rationale.** D has the strongest scalability and maintainability: the only
candidate that covers all boards, rooms, themes and breakpoints, on V2's
sampled tokens, with a 68-check harness. C has the strongest wall-iPad and
household usability: a sentence in plain words, 52 px+ controls, people
first. A makes the energy gaps (no export source, V3-003) visible instead of
hiding them. B keeps *offline* and *unknown* apart for cameras.

**Not adopted:** B's icon-only navigation; B's dense custom power-flow as
Home; A's thin type and gold accent; C's ten-label bottom bar; D's old
2.6-screen Home.

**First visual sprint (Home first screen only).** The first 1180 × 820
viewport now holds, in this order: greeting and a status sentence built from
the Needs-attention checks (Level 1), Needs attention, Who's home beside the
Energy truth strip (Level 2), and four large One tap controls that say state
*and* action ("On — tap to turn off"). Details are in `DESIGN_SPEC.md` §4a.

- Navigation is unchanged apart from legibility: rail labels 11.5 → 12.5 px,
  clock 22 → 28 px, tool buttons 13 → 14 px.
- Home's chip strip is gone; Outside and Inside moved into the hero, Home
  count into the people cards, Monitored into its own section below.
- The four whole-house scripts (CR-233) first stayed on Home as a second,
  quieter row labelled *proposed*; V3-007 moved them to Lighting. One tap's
  row uses controls that exist today:
  `light.living_room`, `light.dining`, `fan.living_room_air_purifier`,
  `climate.bedroom_parents_room_ac`.
- No entity ID was introduced. Export has no source: V3-003 still applies.
- Other boards, Security and Cameras are untouched.

**Both open questions were answered in V3-007.** The air-con is navigation,
not a toggle; Home is cut to about two screens, and the whole-house row and
Recent activity moved off it.

---

## V3-006 · 25/09/26 · Parallel prototype registered as Concept D (reconciled)

**Status:** reconciled by owner instruction on 25/09/26. **This does not
choose a concept.** V3-005 stays reserved for the owner's selection among
A, B, C and D, or a mix of them. *(Resolved 05/10/26: see V3-005.)*

A second Claude session, working from a direct owner request made before this
workspace's `CLAUDE.md` existed, built a complete interactive prototype in
parallel (`prototype/`, `FEATURE_INVENTORY.md`, `DESIGN_SPEC.md`,
`ENTITY_MAPPING.md`, `tools/`). It was first logged here as unreconciled.

**Owner decision (25/09/26):** the prototype is registered as **Concept D —
V2 continuation**, a fourth design candidate beside A, B and C. It is **not**
an approved production implementation, and it is not the chosen direction.

What changed to reconcile it:

- `CLAUDE.md` design review gate lists four concepts. D's location is
  recorded, and the gate still blocks building other destinations in a
  chosen style until V3-005.
- `concepts/README.md` indexes D. `concepts/COMPARISON.md` compares A–D on
  one snapshot at 1180 × 820: navigation, Home layout, room access, energy,
  security, usability, and features that combine whatever is chosen.
- D gained a **Concept review** scenario carrying A–C's exact snapshot, so
  all four compare on the same data. It also got one fix: its weather card
  now follows the entity's condition instead of always saying "Cloudy". The
  prototype was not rebuilt, and its 68 checks still pass.
- Concepts A, B and C are byte-identical. SHA-256 was checked before and
  after.

Where D departs from the V3-001 rules still stands, and is set out in
`concepts/COMPARISON.md`:

- **Navigation:** a different set of destinations, and Back appears only on
  room pages.
- **Home length:** Home scrolls (2.6 screens) rather than fitting the wall
  iPad.
- **Cameras:** no separate *unknown* state.
- **Language:** a two-state switch, not Khmer-ready.
- **Type and icons:** three type families, and filled rather than stroke
  icons.
- **Sirens:** a three-across tile rather than the large treatment.
- **Names:** tokens and file names differ from `--v3-*`, `SPEC.md` and
  `FEATURE_PARITY.md`.

These matter only if D, or part of it, is chosen.

It also found an error that applies whichever concept is chosen: V2 calls
Powerpal "whole-house", but it is grid import (V3-003 agrees).

## V3-004 · 25/09/26 · Home concept review — awaiting owner selection (closed by V3-005)

**Status:** closed 05/10/26 by V3-005 (owner-confirmed). Kept as the record of
the review; it was open and blocking when written.

Three Home concepts are drawn at iPad landscape (1180 × 820), using the same
mock data built on the same real entity IDs:

- **A — Minimal architectural.** Typography and whitespace carry the page.
  Hairline rules instead of card fills, one accent, nav as a text rail.
- **B — Modern dark control centre.** A dense tile grid on deep surfaces, a
  live power-flow strip, a camera status matrix, nav as an icon rail.
- **C — Balanced premium family dashboard.** Softer glass cards, larger
  friendly type, people-first, a status sentence in plain words, big scene
  buttons for parents.

The canvas is the design artifact linked in the session. `concepts/` in this
directory holds the same artboard sources. **No concept is chosen until the
owner picks one** (or asks for a mix); the choice will be recorded here as
V3-005.

## V3-003 · 25/09/26 · Energy: export and whole-house consumption have no verified source

**Status:** open finding, needs owner input before the Energy board is built.

The states export has Fronius *inverter* entities
(`sensor.primo_5_0_1_1_ac_power`, `sensor.primo_5_0_1_1_energy_day`,
`sensor.solarnet_power_photovoltaics`) and Powerpal *meter* entities
(`sensor.powerpal_gateway_powerpal_power`,
`sensor.powerpal_gateway_powerpal_daily_energy`,
`sensor.powerpal_gateway_powerpal_total_energy`). It has **no Fronius smart
meter power entity** (no `power_grid` / `power_load` sensor) and no export
energy sensor.

Consequences:

- **Grid import** → Powerpal power. Verified.
- **Solar production** → Primo AC power / energy day. Verified.
- **Export** → no source entity. Drawn as "no source entity" in every concept.
- **Consumption** (import + solar − export) cannot be computed honestly
  without export. The concepts show import and solar, and label consumption
  as unavailable rather than summing two of three terms.
- **Battery** → none installed; a separate "Future battery" section reads
  "not installed".

Open question for the owner: is a Fronius Smart Meter fitted but not
integrated, or does Powerpal read a net (bidirectional) meter? Either would
unlock export.

## V3-002 · 25/09/26 · Live instance mostly dark at the time of design

**Status:** recorded; does not change the design.

A read-only live check on 25/09/26 returned `unavailable` for all three
`person.*` entities, `weather.forecast_home`, four of six camera streams and
most individual lights; `climate.bedroom_parents_room_ac` answered (`off`,
23.2 °C). The Fronius and Powerpal sensors are not exposed to the assistant
API, so their live values could not be read.

The concepts therefore use **mock values** on real entity IDs (a normal
evening), with the cameras that are known to be offline drawn offline — and
each concept states "mock data" on the page. The degraded scenario that the
prototype must include (see `CLAUDE.md`) is essentially today's live state.

## V3-001 · 25/09/26 · Requirements extended before development

**Status:** owner instruction.

Added to `CLAUDE.md`: visual identity; ten-destination navigation with Home
and Back on every screen; Home priorities with minimal scrolling on the wall
iPad; consistent room layout and simple parents' controls; Energy from
verified Fronius and Powerpal data with a separate future battery section;
four distinct camera/security states; consolidated House health; mobile and
desktop hierarchies redesigned rather than scaled; Khmer readiness; and the
three-concept design review gate.

Chinese navigation labels reuse V2 terms; "灯光工作室" (Lighting studio) is
new and provisional.

Khmer: the prototype's language switch is designed as a list. Home Assistant
currently has only the binary `input_boolean.chinese_dashboard`; a third
language would need a successor helper (e.g. an `input_select`). That is an
implementation decision for later, not made here.

## V3-000 · 25/09/26 · V3 workspace established

**Status:** owner instruction.

`design/casaray-v3/CLAUDE.md` created: V3 is a design and prototyping track on
`casaray-v3-design`; no deployment, no changes to `ha-deploy`, no
authentication or backup changes; V2 stays the canonical dashboard.
