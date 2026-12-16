# CasaRay V3 — deploy pack, 15 December 2026

**Status: NOT DEPLOYED. Preparation only.** The owner does every step below by hand. Nothing
here restarts Home Assistant, and nothing changes the dashboard you use today. It counts as live
only after you report the result from the wall iPad.

This replaces `DEPLOY_PACK_ROUTE_B_2026-11-28.md` (pinned to `3e1a25e`, now stale).

## 1. What is waiting to go live

The candidate is `feature/casaray-v3-build` at **`b8ee37d0b938b38b4f9655e7bddb3e5320a9efeb`**.
None of this is confirmed live: TASK-027 (which version is live) was never answered, so the
Route B pack of 28/11 may not have been applied either.

| Merged | What you get | Where it lands |
|---|---|---|
| Route B + V3-030 (`3e1a25e`, 27–29/11) | Named top bar, Navbar, Clock Weather, Power flow, Not answering now, WallPanel, cameras two across | dashboard |
| PR 39 (12/12) | 33 renamed entity IDs fixed (cameras, Living and Dining lights, weather, Parents' sockets); 41 IDs the Green no longer has drawn as **No data** | dashboard |
| PR 40 (30/11) | Parents' room blind tile | dashboard |
| PR 21 (30/11) | Weather and Rubbish Collection pages | dashboard |
| PR 49 (12/12) | Rooms and Security laid out on the full iPad width | dashboard |
| PR 50 (12/12) | All 16 boards full width on the iPad, the **Easy Home** page, the read-only **Bills** page | dashboard |
| PR 51 (13/12) | Fridge door left open (3 min) and freezer plug off (1 min) alerts, notification only | automations (section 6) |
| PR 52 (13/12) | Four 3D room pictures | files only (section 7) |

**Not in it:** the "rooms first" Home change (PR 53, V3-028) was merged on 14/12 into
`casaray-v3-design`, the prototype branch, not into the build, so it is not part of this
dashboard. Kiosk mode stays off. The room pictures are not placed on any board yet.

**Checked for this pack (15/12):** build `--check` up to date, `validate_dashboard.py`
2340 passed / 0 failed, `ha_validate.sh` passed (repository-side only). No new custom card since
the 28/11 pack (the same six plus WebRTC Camera), no `kiosk_mode`, no new tile control.
The 37 entity IDs added since `3e1a25e` are all in the owner's 29/11 entity list; spot checks
through the read-only connector found the fridge door, freezer plug, Parents' sockets, bin
schedule and the `Deez` notify target live. The connector cannot see weather entities.

## 2. The one decision: side by side, or over the top

The live `/casaray-v3` board has **49 views**, and some of them exist only in Home Assistant:
House Map, Network Health, the Solar boards, bilingual headers and icon states added there
directly (UI_AUDIT UIA-010). The build has 50 views and none of those. **Pasting the build over
`/casaray-v3` would erase them.**

**Recommended: side by side.** Add the build as a new dashboard, `casaray-v3-next`. The board you
use today stays exactly as it is. Look at the new one on the iPad and phone, and switch over only
when you are happy. Rollback is "stop using it".

Over the top (section 5, route R) is only for when you have decided the live-only views can go.

## 3. Files

Repository is public; links work without a login.

| Use | Raw link | Bytes | sha256 (file) |
|---|---|---|---|
| **Side by side (paste this)** | `https://raw.githubusercontent.com/deezr168-blip/Deez-Smart-Home/d8aff1aac313e769bb2bea8f4d7b3a0b28bd04b6/dashboards/casaray_v3/next/casaray_v3_next.yaml` | 1,100,004 | `95725b24ebdcb81c0ed27bba04be04d6599c90ae5864b15c472e0a32cf3d7707` |
| Over the top (route R only) | `https://raw.githubusercontent.com/deezr168-blip/Deez-Smart-Home/b8ee37d0b938b38b4f9655e7bddb3e5320a9efeb/dashboards/casaray_v3.yaml` | 1,095,140 | `a80d4ae7514ec58c8092e05010ff27db15c0bf30eaeb2db438593feb9e240682` |

The side-by-side file is the build byte for byte, except its 955 navigation links point at
`/casaray-v3-next/` so the buttons stay inside the new board.

Check a download on the PC: Windows `certutil -hashfile <file> SHA256`, Mac `shasum -a 256 <file>`.
A different hash means do not paste.

Parsed-config sha256, for a read-back after saving: next
`3d05ba986679c6bea35ad6eb80b53afcdc22864e927694e200c40e49f58867f3`, build
`1fc6b3bfcfcfa7cf24afe775c59131c085622aac97751a83a40f9586ef0465b1`.

## 4. Before you start (look only; note each answer)

1. **Dashboards.** Settings → Dashboards: which is the default, and how many views the CasaRay V3
   board at `casaray-v3` has (expected 49).
2. **Room for a backup.** Settings → System → Storage (free space), and Settings → System →
   Backups (newest backup, its date and size).
3. **Cards.** Settings → Dashboards → ⋮ → Resources: one entry each for Power Flow Card Plus,
   ApexCharts, auto-entities, WallPanel, Navbar card, Clock Weather Card and WebRTC Camera.
4. **Alerts package.** Settings → Automations & scenes, search `CasaRay`. Is "CasaRay — internet
   down" listed? That means the CasaRay package is installed (section 6 route P). Not listed means
   route U.
5. **Weather.** Settings → Entities, search `weather.forecast_home_2`: does it exist and show a
   forecast?

**Stop and do not paste if** a file hash does not match, the Resources list is missing a card,
storage has no room for the backup, or Home Assistant shows a repair or update in progress.

## 5. Backup and deploy the dashboard

No restart, and no reload of themes, resources or YAML, is needed for any of this.

| # | Step | Changes anything? |
|---|---|---|
| B1 | Settings → System → Backups → **Backup now** (full). Download it to the PC when it finishes | the backup only |
| B2 | Open the current CasaRay V3 board → ⋮ → Edit → ⋮ → **Raw configuration editor**. Select all, copy into a text file on the PC named `casaray-v3_live_2026-12-15.yaml`. Close **without saving** | no |
| D1 | Download the side-by-side file (section 3) on the PC and check its sha256 | no |
| D2 | Settings → Dashboards → **Add dashboard** → New dashboard from scratch. Title `CasaRay V3 Next`, URL `casaray-v3-next`, Show in sidebar on. Do **not** set it as default | adds one empty dashboard |
| D3 | Open CasaRay V3 Next → ⋮ → Edit dashboard (if it offers to take control of the empty board, accept) → ⋮ → Raw configuration editor → select all → paste the file → **Save** | that new dashboard only |
| D4 | Refresh the page, then check section 8 on the wall iPad (landscape) and then the iPhone | no |

**Route R (over the top), only after you decide the live-only views can go:** do B1 and B2, then
on the existing CasaRay V3 board: Raw configuration editor → select all → paste the
**over the top** file → Save. Its links already point at `/casaray-v3/`.

## 6. Fridge and freezer alerts

Both only raise a notification and push to the `Deez` phone. Nothing switches the freezer or
anything else. Do **not** install the whole package for this if it is not already there: it also
carries a nightly 03:30 deploy that starts switched on.

**Route P (package already installed, section 4 item 4 is yes)**

1. File editor (or Studio Code Server): copy `/config/packages/casaray_automation.yaml` to
   `/config/casaray/backups/casaray_automation_2026-12-15.yaml`.
2. Replace `/config/packages/casaray_automation.yaml` with the build's copy:
   `https://raw.githubusercontent.com/deezr168-blip/Deez-Smart-Home/b8ee37d0b938b38b4f9655e7bddb3e5320a9efeb/packages/casaray_automation.yaml`
3. Developer tools → YAML → **Check configuration**. It must say valid. If not, put the backup
   from step 1 back and stop.
4. Developer tools → YAML → YAML configuration reloading → **Automations**. Not a restart.

**Route U (package not installed)**

Settings → Automations & scenes → Create automation → Create new automation → ⋮ →
Edit in YAML → replace everything with one block below → Save. Four times, one per block.

```yaml
alias: CasaRay — fridge door left open
description: Fridge door open for three minutes. Notification only.
mode: single
max_exceeded: silent
triggers:
  - trigger: state
    entity_id: binary_sensor.lg_fridge_door
    to: "on"
    for: "00:03:00"
actions:
  - action: persistent_notification.create
    data:
      notification_id: casaray_fridge_door
      title: Fridge door open
      message: The fridge door has been open for three minutes.
  - action: notify.send_message
    target:
      entity_id: notify.deez
    data:
      title: Fridge door open
      message: The fridge door has been open for three minutes.
```

```yaml
alias: CasaRay — fridge door closed
mode: single
triggers:
  - trigger: state
    entity_id: binary_sensor.lg_fridge_door
    to: "off"
actions:
  - action: persistent_notification.dismiss
    data:
      notification_id: casaray_fridge_door
```

```yaml
alias: CasaRay — freezer plug off
description: Freezer plug off for one minute, or found off after a restart. Never switches it on.
mode: single
max_exceeded: silent
triggers:
  - trigger: state
    entity_id: switch.g_monitor_freezer_p110m
    to: "off"
    for: "00:01:00"
  - trigger: homeassistant
    event: start
actions:
  - if:
      - condition: template
        value_template: "{{ trigger.platform == 'homeassistant' }}"
    then:
      - delay: "00:02:00"
  - condition: state
    entity_id: switch.g_monitor_freezer_p110m
    state: "off"
  - action: persistent_notification.create
    data:
      notification_id: casaray_freezer_plug
      title: Freezer plug is off
      message: >-
        The garage freezer plug is switched off. Check it was meant to be.
        Nothing will switch it back on automatically.
  - action: notify.send_message
    target:
      entity_id: notify.deez
    data:
      title: Freezer plug is off
      message: The garage freezer plug is switched off. Check it was meant to be.
```

```yaml
alias: CasaRay — freezer plug back on
mode: single
triggers:
  - trigger: state
    entity_id: switch.g_monitor_freezer_p110m
    to: "on"
actions:
  - action: persistent_notification.dismiss
    data:
      notification_id: casaray_freezer_plug
```

**Test without touching the freezer:** open "CasaRay — fridge door left open" → ⋮ →
**Run actions**. A notification appears in Home Assistant and on the phone. Then run "CasaRay —
fridge door closed" the same way to clear it. If the push reaches a different phone, `notify.deez`
is not Ray's phone: say so and it gets corrected. Do not switch the freezer off to test.

## 7. Room pictures (no visible change yet)

Nothing on a board uses these yet, so this only puts the files in place for a later step.

1. Download the four PNGs from the repository folder `docs/mockups/casaray-v3-renders/`
   (`garage.png`, `kitchen.png`, `living-room.png`, `parents-room.png`).
2. File editor or Studio Code Server: make `/config/www/casaray/renders/` and upload the four.
3. Check one at `http://<home-assistant>:8123/local/casaray/renders/kitchen.png`. If `/config/www`
   did not exist before step 2, `/local/` only starts working after Home Assistant's next restart.
   Leave that for the next routine restart: nothing depends on it yet.

sha256 of the repository files (commit `b8ee37d`):

- garage `2e572335384253fac5d8dd055a01ab0822aa79b35a046db3015f9030fdaeaa69`
- kitchen `aad3537f4327e1ff1f751a454a30e7a5ea15aad37a81caffc61cf4e753229b6e`
- living-room `ef75e36e2c7c2439d23bfd56efe84127cdff10115f1fba8b53734ae03ef8a5a2`
- parents-room `4e623a585da489e4ddd4a29246fd1a015ba9c5a2789041c23f89ebade07c0d96`

## 8. What to check on the device

Press nothing that acts (One tap, sirens, switches, the blind). A single fail means roll back.

| # | Check | Pass looks like |
|---|---|---|
| 1 | Top bar and Navbar | Named buttons, current page amber; Navbar at the foot; every button stays inside CasaRay V3 Next (address bar shows `/casaray-v3-next/`) |
| 2 | Home | Full-width bands on the iPad, room tiles open their rooms |
| 3 | Easy Home | Opens from the Navbar (second button) and from More boards on Home |
| 4 | Bills | Read-only list, no payment buttons |
| 5 | Rooms and Security | Full iPad width, no half-width cards |
| 6 | Parents' room | Blind tile shows its position (do not move it) |
| 7 | Weather and Rubbish Collection | Weather shows a forecast; bins show the next dates (Garbage and Garden 17/12 on 15/12) |
| 8 | Energy → Power flow | Flow and chart, not "Custom element doesn't exist" |
| 9 | Cameras | Six slots; North wall says No data; cameras that are down say Offline |
| 10 | No data | Missing devices say No data or Offline, never a made-up value |
| 11 | WallPanel | Two minutes idle on the iPad shows photos; a touch returns |

## 9. Rollback

| What | Undo |
|---|---|
| Side-by-side dashboard | Nothing to undo on your current board. Hide CasaRay V3 Next from the sidebar, or delete it in Settings → Dashboards when you are sure |
| Route R (over the top) | Existing board → Raw configuration editor → select all → paste `casaray-v3_live_2026-12-15.yaml` from B2 → Save |
| Alerts, route P | Put `/config/casaray/backups/casaray_automation_2026-12-15.yaml` back, Check configuration, reload Automations |
| Alerts, route U | Disable or delete the four "CasaRay — fridge/freezer" automations |
| Room pictures | Delete `/config/www/casaray/renders/` |
| Anything else | The B1 backup, as the last resort only |

Never restart Core to apply or undo a dashboard change.

## 10. Report back

Section 4 answers, pass or fail for each row in section 8, whether the alert test reached your
phone, and a screenshot of anything that looked wrong. The register records TASK-027 and TASK-029
from your word only. Switching the wall iPad to the new board, and what to do with the live-only
views, are your calls afterwards.

## Known gaps

- `weather.forecast_home_2` is unchecked live (the connector cannot see weather).
- `notify.deez` being Ray's phone is from the entity name, not a test.
- 40 IDs the Green no longer has are drawn as No data by design (owner decision 29/11, DEC-146).
- Cameras stay Offline while the Tapo stream fault (TASK-030) stands.
- Alert finding A-1 (other CasaRay alerts not re-raised after a restart) is still open.
