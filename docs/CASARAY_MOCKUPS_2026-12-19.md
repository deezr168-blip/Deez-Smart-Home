# CasaRay mockups, 19 December 2026 (owner-supplied)

Fifteen screens the owner uploaded on 19/12/2026 (Sydney time). They are stored in
`docs/mockups/2026-12-19_casaray/`, re-saved as 256-colour PNGs (about 0.7 to 0.9 MB each) at the
original pixel size so the repository stays light. Nothing here is wired into any board yet.

These are **visual targets, not entity truth**. The devices, people, bills and numbers drawn in them
(for example "Samsung QN90C", "Denon AVR-X3800H", "Parent 1", "$482.15", "AQI 23", a 6-camera grid)
are illustrative. Before any of them reaches a card, each must be matched to a verified entity
(`CLAUDE.md`, *Working rules*); where none exists, the card shows that honestly.

## Screens

| File | Screen | Notes |
|---|---|---|
| `home_a.png` | Home (date as `12/09/26`) | Greeting, attention pill, power, indoor climate, security, sunlight, favourites, rooms row, energy today, attention, recent activity, cameras |
| `home_b.png` | Home (long date line, 1536x1024) | Same layout as `home_a`, date written out in the header |
| `living_room_a.png` | Living room (`12/09/26`) | Status chips, hero photo, quick actions, lights with sliders, outlets, entertainment (TV + AVR), climate dial, clock/timers, sensors, Back/Home/All rooms bar |
| `living_room_b.png` | Living room (long date) | Same as `_a`, clock card shows the full date |
| `kitchen_a.png` | Kitchen (`12/09/26`) | Adds appliances/status (dishwasher, rangehood, kettle, oven) |
| `kitchen_b.png` | Kitchen (long date) | Same as `_a`, full date on the clock card |
| `dining_a.png`, `dining_b.png` | Dining | Near-identical pair; sensors in a full-width bottom band |
| `parents_room.png` | Parents' room | Large tiles and plain labels (fits the Parents' room accessibility rule) |
| `bathroom.png` | Bathroom | Ventilation/fan speed card, shower and fan timers |
| `garage.png` | Garage | Garage door, camera, freezer and utility status |
| `cameras.png` | Cameras | Large live grid, recent motion, camera health, alerts, storage |
| `people_mapping.png` | People | Live map, zones, recent movement, location alerts, presence history |
| `bills.png` | Bills | Totals, spending trend, all-bills table, recent payments, savings, breakdown, upcoming |
| `overview_9_pages.png` | Contact sheet | Bills, Automations, People, Lighting studio, Media hub, Network, House health, Water & gas, Notifications |

## Shared shell drawn in every screen

- Left sidebar: Home, Rooms, Energy, Security, Cameras, Climate, Entertainment, Bills, Automations,
  People, House health, Settings, with a "CasaRay Assist · Tap to speak" button at the foot.
- Header: page title, a few status pills (people home, internet online, attention count), clock.
- Footer band: weather now, rain, wind, tomorrow, Saturday, and "Next bill" with amount and a mic.
- Room pages share one grid: status chips, hero photo, then Quick actions · Lights · Power outlets ·
  Entertainment, then Climate · Clock/timer · Sensors.

## Where these differ from the standing rules (needs an owner call, not changed here)

1. **Uppercase card headings** ("QUICK ACTIONS", "LIGHTS"). The 14/09 rule is sentence case everywhere.
2. **A persistent sidebar.** Kiosk boards hide HA's sidebar, so this would be an in-page nav card;
   any kiosk or header change is Tier 3.
3. **Which board.** The registry has three production identities (Atlas PC, Halo iPad, Casa iPhone);
   these are landscape 16:9 screens, which fits Atlas or Halo rather than Casa.
4. **Invented state.** Air quality, sound level, battery, storage and several devices may have no
   entity in this home; those tiles would be grey "no data", not hidden.
