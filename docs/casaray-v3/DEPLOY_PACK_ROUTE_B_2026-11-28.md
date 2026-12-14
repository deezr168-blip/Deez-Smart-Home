# CasaRay V3 — deploy pack, Route B plus V3-030 (28 November 2026, refreshed 29 November)

> **Superseded on 15/12/2026** by `DEPLOY_PACK_2026-12-15.md`. Kept for the record; do not paste from it.

**Status: NOT DEPLOYED. Preparation only.** This pack authorises nothing. Applying a dashboard
to the Green is TASK-029 in `docs/project-tasks/TASK_REGISTER.md`: protected, blocked, and not
approved. The owner does every step below by hand in the Home Assistant web UI. The agent that
wrote this cannot reach the Green, cannot read the live dashboard and cannot deploy. It counts
as deployed only after the owner reports the on-device result from the wall iPad.

Read `docs/casaray-v3/PREVIEW_DEPLOYMENT.md` for the longer background. This file is the
short, current version for the Route B candidate.

## 1. What this puts on `/casaray-v3`

The candidate is `feature/casaray-v3-build` at **`3e1a25e`**. It is Route B (PR #31, `32af19e`:
PR #24, #26 and #29 on top of PR #16) **plus V3-030** (PR #32: PR #25's extras, an owner decision
of 27/11, merged into the build branch afterwards). Offline gates on exactly this tree:
build `--check` up to date, `validate_dashboard.py` 1754 passed / 0 failed, `ha_validate.sh`
PASSED, and `tests/v3` 211 tests OK. Offline only: nothing here has been seen in Home Assistant or on
a device.

An earlier version of this pack pinned `32af19e`. That commit and its links still work, but the
English file there (sha256 `29743023…`) is **not** the candidate any more.

| You get | Where |
|---|---|
| A named, readable top bar on all 18 native pages. One row on the wall iPad, two on a phone. The current page is inert and amber | every native page |
| A Navbar card at the foot: Home, Rooms, Energy, Cameras, More. The top bar stays as the fallback | every native page |
| Clock Weather Card: temperature and condition, time over `DD/MM/YY`, hourly strip, five days | Home → Weather |
| Power Flow Card Plus and ApexCharts. The card's "Home" figure is a sum because no export sensor exists | Energy → Power flow |
| "Not answering now": four lists of lights, cameras, switches and sensors that report unavailable | House health |
| WallPanel: a photo screensaver after 120 s idle, from Media → My media | dashboard level |
| Cameras from PR #16: two across on the iPad, Front door first, a same-size card that says Offline in words, a tap opens Home Assistant's own camera dialog | Cameras, Home |
| **V3-030:** Home's rooms at auto height, Shopping list five rows, the monitored footnote inside the plugs card with Solar expected today under it in Right now, Climate now names the air-con, and the One tap air-con names its device (爸媽房冷氣機) | Home |
| **V3-030:** the camera card also covers an `unknown` state and says "State unknown"; Cantonese 氣候 for Climate | Cameras, Home |

**A trade to look at (V3-030 item 4, simulated, not measured on a device):** Home is about 200 px
shorter on the wall iPad (2,630 → 2,439 px, English) and about 410 px shorter on a phone, in
exchange for larger gaps between paired sections, up to 43 px. The earlier equal-height layout is
gone. Reverting it is a few lines in `home.yaml`.

**Not in it:** Weather and Rubbish Collection pages (PR #21, deferred), Kiosk Mode (removed after
the lockout; the owner's call), Bubble Card and Advanced Camera Card (they need six entity IDs
the instance does not have), and working camera streams. The Tapo stream fault (TASK-030) is
unresolved, so cameras still show Offline whatever this dashboard does.

## 2. The files

Pinned to commit `3e1a25eb21b4050219ebd5c145c6e27dc27f4107`. The repository is public. All
four raw links were fetched **without a login on 29/11/2026 and matched the commit byte for
byte** (sha256 compared), and the hashes below match the V3-030 table in
`docs/casaray-v3/RELEASE_PREVIEW_GATE_2026-11-19.md`, which was computed independently.

Raw link prefix:
`https://raw.githubusercontent.com/deezr168-blip/Deez-Smart-Home/3e1a25eb21b4050219ebd5c145c6e27dc27f4107/`

| Locale | Path (after the prefix) | Bytes | Views | sha256 (file) |
|---|---|---|---|---|
| **en — paste this one** | `dashboards/casaray_v3.yaml` | 1,040,789 | 46 | `db89d2ab07c6612228e971790b9c463e4103584864490411696603ba61f06f32` |
| yue (Cantonese) | `dashboards/casaray_v3/dist/casaray_v3_yue.yaml` | 1,042,779 | 46 | `f3941c1e49a9778b187116ae8227cd81b17ec6ecb3570095aa84b4fe84a214f3` |
| zh-Hans | `dashboards/casaray_v3/dist/casaray_v3_zh-hans.yaml` | 1,043,061 | 46 | `f88a6a37f632e46221dfc6aa0b086cf7fd389980d0c43193cb7e157042ca9efc` |
| km (draft) | `dashboards/casaray_v3/dist/casaray_v3_km.yaml` | 1,099,354 | 46 | `3d0f2f876a321f48078fac32847e51e0afde7427f927d60494b362a4487d129b` |

The English file is the one for the existing `/casaray-v3` dashboard, as in the earlier
deployment. The other three are the same dashboard in other languages and are not pasted.

Parsed-config hash, for comparing a read-back (storage mode does not keep YAML formatting, so
the file hash cannot be compared after saving). It is the sha256 of
`json.dumps(yaml.safe_load(file), sort_keys=True, ensure_ascii=False, separators=(",",":"))`:

| Locale | sha256 (parsed config) |
|---|---|
| en | `49f3b38fc24dd2662da7479f8bc7e7a0600e83dcd54fe5e87c69aabfdd7bdf96` |
| yue | `e715e6371dfce126d21623a2805c2ddf39cfdc237e45a513fb1955e5bf709e76` |
| zh-Hans | `625b183d8248048870172280814e7c8b529c9eee0d49f04e40bb84c11b9a6ade` |
| km | `d0359e5f1d06d55cc8cd248b262e3d18fa72284d1ffe9634532c9085ec47bd17` |

**Optional, separate:** the bilingual mockup preview from PR #26 is its own file and its own
dashboard (`casaray-v3-mockup`). It is not part of this deploy and is not needed for it.
`dashboards/casaray_v3/preview/casaray_v3_mockup_preview.yaml`, 77,900 bytes, 8 views, sha256
`712ff67bb0985771e039b7d620cfd29664ecfab3c76c398ced47314744773e1f`.

Before pasting, you can check your downloaded copy on the laptop with `shasum -a 256 <file>`
and compare it with the table.

## 3. Before you start (read-only; record each answer)

Report these back; they are what TASK-027 is waiting for.

1. **Which version is live.** Settings → Dashboards: is `CasaRay V3 Preview` listed at
   `casaray-v3`, and which dashboard is the default (it must **not** be this one, and V2 must
   still be listed)? Note its number of views. It should be 46.
2. **Which layout is live.** The 02/11 import (`8f1ec33`, file sha256 `04a214e4…`) or the 14/11
   Home upgrade (`7f16e79`, file sha256 `dff3399d…`)? If it matches neither, someone edited it
   on the Green: do not paste over it until you have kept a copy (step 4 below).
3. **Storage and backup.** Settings → System → Storage (used and total) and Settings → System →
   Backups (newest backup's date and size). On 03/11 about 0.6 GB was free against a full
   backup of about 1.18 GB. These numbers are old; read them again.
4. **Resources.** Settings → Dashboards → ⋮ → Resources lists one JavaScript module for each
   of: Power Flow Card Plus, ApexCharts, auto-entities, WallPanel, Navbar card, Clock Weather
   Card. The owner reports all six installed (21/11 and 27/11); this session has not seen the
   list. HACS writes these entries itself, so do not type one by hand.
5. **Weather entity.** Settings → Entities: confirm `weather.forecast_home` is the weather
   entity that answers. The agent's connector cannot see weather entities.
6. **Photos.** Media → My media holds the photos WallPanel should show.
7. **The entity IDs (checked 29/11 against the fresh entity list).** **73 of the 433 IDs the
   dashboards use are not on the instance.** The ones you would notice:
   - `weather.forecast_home`: Home's Weather band and the Outside chip. The instance has
     `weather.forecast_home_2`.
   - `light.living_room` and `light.dining`: the instance has `light.living_room_living_room`
     and `light.dining_dining`.
   - The East and South wall cameras: renamed with an `out_door_` prefix. The Pet feeder camera:
     a `dining_room_` prefix.
   - The **North wall camera has no camera entity at all** (only its battery, signal and four
     switches remain).
   - The F and M door sensors, three phone batteries, and the Genio and master-bedroom sockets.

   Full list, with a suggested replacement and the evidence for each:
   `docs/live/ENTITY_DIFF_2026-11-29.md` (made by `scripts/v3/entity_diff.py`). A tile whose ID is
   missing shows an empty box on the wall iPad, and a camera slot whose ID is missing disappears
   instead of saying Offline. **Do not paste this dashboard until the IDs are corrected.**
   This is the existing behaviour of the dashboard, not something Route B introduced. Correcting
   the camera and light renames needs your confirmation.

**STOP, and do not paste, if:** you cannot make the rollback copy in step 4, the live dashboard
is not the one you expected and you do not understand why, storage is too low for the backup
you want, Home Assistant is not reachable or a recovery step is pending, or the file you
downloaded does not match the sha256 above.

## 4. Steps

| # | Step | Changes anything? |
|---|---|---|
| P1 | Do section 3 | no |
| P2 | **Rollback copy.** Open the `/casaray-v3` dashboard → ⋮ → Edit → ⋮ → Raw configuration editor. Select all, copy into a timestamped text file **outside Home Assistant** (on the laptop, and a second copy elsewhere). Close the editor **without saving** | no |
| P3 | Take a backup if section 3 says there is room for one | the backup only |
| P4 | Download the English file from the raw link, and check its sha256 against the table | no |
| P5 | **Paste.** Raw configuration editor → select all → paste the English file → **Save**. Only the `/casaray-v3` dashboard changes | that dashboard only |
| P6 | **Look.** Section 5, on the wall iPad (landscape) and then the iPhone. Press nothing that acts: no One tap button, siren, switch or helper | no |

Do not restart Home Assistant. Do not reload themes, resources or automations. Do not touch V2,
`ha-deploy`, the theme or any other dashboard. Replacing a storage-mode dashboard needs none of
those.

## 5. What to check on the device

Mark each pass or fail. A single fail is a reason to roll back (section 6), not to carry on.

| # | Check | Pass looks like |
|---|---|---|
| 1 | Top bar | Six named buttons in one row on the iPad, two on the phone, every cell one height, no label cut off, current page amber and not tappable |
| 2 | Home | Bands at full width, room lines, a room tile opens its room, More boards four across |
| 3 | Navbar | Home, Rooms, Energy, Cameras, More at the foot of the page, and the top bar still navigates |
| 4 | Weather | Time over `DD/MM/YY`, hourly strip with sunrise and sunset, five days; the temperature matches the Outside reading in the chip strip |
| 5 | Energy → Power flow | Flow and today's chart, not "Custom element doesn't exist" |
| 6 | House health → Not answering now | Four lists, or each list's "Nothing of this kind reports unavailable" |
| 7 | Cameras | Two across on the iPad, Front door first, **all six slots visible**, each a picture or an Offline card in words; a tap opens Home Assistant's own camera dialog. A slot whose camera entity does not exist on this instance disappears instead of saying Offline (seen in the 20/11 preview trial), so count the slots against section 3, item 7 |
| 8 | WallPanel | Leave the iPad untouched for two minutes: photos appear; a touch returns to the dashboard |
| 9 | Dark readings | A reading that is unavailable says No data or Offline, never Open, Closed or a made-up number |
| 10 | Other views | Views you did not expect to change look as they did |

Expect Offline cards on the cameras that are down (TASK-030). That is the dashboard being
honest, not a fault in it.

## 6. Rollback (exact, restart-free)

Raw configuration editor → select all → paste the text file from P2 → Save. If the P2 copy is
missing, paste the baseline that matches what you saw in section 3: the `8f1ec33` file
(sha256 `04a214e4783d3dec8498edc340c51009cc54d6df096a70b94a99ef1cc4bbf25d`, link in
`PREVIEW_DEPLOYMENT.md`) or the `7f16e79` file (sha256
`dff3399dc5ecdc6b68766bea48e45b63273e16a6faaa9ee2ec91fac6576b2ab7`). The backup is the last
resort only. Never restart Core to apply or undo a dashboard change.

## 7. What to report back

Reply with: the section 3 answers, pass or fail for each row in section 5, and anything that
looked wrong (a screenshot is best). The agent records the result in the register on the
owner's word only: TASK-027 for the live version, TASK-029 for the deployment. Offline tests
and this document do not prove a deployment.

## 8. Known gaps

- Every card install is the owner's report; nothing was seen by the agent.
- `weather.forecast_home` is unconfirmed (section 3, item 5).
- **73 stale entity IDs** (section 3, item 7). They were found on 29/11 by comparing the dashboards
  with the fresh entity list. Until they are corrected, expect missing light tiles, an empty
  Weather band and missing camera slots whatever dashboard is pasted. The count is only as good
  as the list: it was transcribed from a chat paste, and its header says how to check the count.
- The 14/11 Home approval (`7f16e79`) does not cover this candidate. Deploying it needs the
  owner's own approval at the time.
