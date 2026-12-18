# Automation review, 12 Dec 2026 (V3-038)

Scope: `packages/casaray_automation.yaml`, the only Home Assistant
automations in this repo (13 automations, all notification-only).
Automations made in the HA UI live in Green's `automations.yaml`, which this
repo does not hold and the live connector does not list, so they are not
covered here.

## What is already right

- Every automation is `mode: single` with `max_exceeded: silent`, which is
  correct for "raise or clear one notification": no queue, no loop.
- Nothing here switches, opens or unlocks anything. The only side effects
  are persistent notifications and the two shell commands (health check,
  safe deploy), and the deploy is gated by `input_boolean.casaray_auto_deploy`.
- Flapping is handled: internet down waits 2 min, a silent WAN sensor 5 min,
  energy staleness 5 min on top of its own 20-min window, out-of-sync 10 min,
  unavailable-entity spike 15 min.
- Unknown and unavailable are reported as their own state ("Internet state
  unknown"), not as down or as fine.
- The unavailable-entity spike is disarmed while its threshold helper is 0.

## Findings

| # | Finding | Risk | Suggested change |
|---|---------|------|------------------|
| A-1 | State triggers with `for:` only fire on a change. If HA restarts while the internet is already down, energy is already stale, the repo is already out of sync or the entity count is already high, no notification is raised until the state flips again. Recent HA versions also drop persistent notifications on restart, so an open one disappears. | Missed alert after a restart | Add a `homeassistant: start` trigger to each of the four raise automations, plus a condition that the problem sensor is in its problem state after a 10-min delay. Left for the owner because it changes when alerts fire. |
| A-2 | `casaray_low_battery_daily` fires once at 09:00. A battery that goes low at 09:05 waits a day. | Low | Acceptable by design (one message a day). No change. |
| A-3 | `casaray_internet_restored` dismisses on any change to `on`, including the first state after a restart. Dismissing a notification that is not there is harmless. | None | No change. |
| A-4 | `casaray_offline_spike_clear` never fires while the threshold is 0. | None | Correct: the raise side is disarmed too. |

## Not done here

No automation was added. Candidates that need the owner's word because they
reach devices or people: a nightly "lights left on" reminder (notification
only), a freezer-plug off alert for `switch.g_monitor_freezer_p110m`
(a notification, never an auto-on), and a fridge-door-open alert on
`binary_sensor.lg_fridge_door` after 3 minutes.

## Follow-up 13/12/2026: fridge and freezer alerts added

The owner picked the fridge and freezer candidates. Both are in
`packages/casaray_automation.yaml` as watchdogs 7 and 8, notification only:

- `casaray_fridge_door_open`: `binary_sensor.lg_fridge_door` on for 3 minutes.
  Unknown and unavailable never match, so a dropped ThinQ link stays silent.
  `casaray_fridge_door_closed` dismisses it.
- `casaray_freezer_plug_off`: `switch.g_monitor_freezer_p110m` off for 1 minute,
  plus a start check (2 minutes after Home Assistant starts, alert if the plug
  is really off) so an off that happened during a restart is not missed.
  Unavailable never alerts. Nothing switches the plug back on.
  `casaray_freezer_plug_on` dismisses it.

Each raises a persistent notification (fixed id, so repeats replace) and pushes
to `notify.deez` (Ray's phone, live notify entity "Deez") with
`notify.send_message`. The lights-left-on reminder is still not added.
