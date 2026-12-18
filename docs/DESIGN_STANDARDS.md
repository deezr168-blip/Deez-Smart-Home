# Design standards

What keeps Atlas, Halo and Casa visually separate, and the layout rules all of them meet. What
counts as structure is in the [dashboard architecture](DASHBOARD_ARCHITECTURE.md). The tokens for
the generated V3 build are in [casaray-v3/DESIGN_SYSTEM.md](casaray-v3/DESIGN_SYSTEM.md) and are
not repeated here.

## Each dashboard has its own look

| Dashboard | Design source on record | State on 17/12/2026 |
|---|---|---|
| Atlas | The Atlas board designs applied on 14/12/2026 | Own layout and artwork, shared theme |
| Halo | The owner's Halo board designs, applied from 08/12/2026 | Own layout, shared theme |
| Casa | The owner's 20 Casa design photos of 17/12/2026 | Live since 18/12/2026: `casa-v4`; the old Casa pages it carried over were restyled to its look on 18/12/2026; shared theme |
| Home Command | Undecided | Carries Atlas boards from the 14/12/2026 cutover |

**Casa's look comes from the owner's photos.** They show a near-black blue background, glass cards
with thin borders, uppercase section headings, blue for the selected item, and a photo behind each
room. The photos decide how Casa looks. Atlas still decides which boards exist and their order. The
photos are kept privately because they show household details, so ask the owner for them.

The photos also show devices this house does not have, such as an alarm panel, a car charger and a
dishwasher. Leave those out; never draw a status for a device that is not there.

## Keeping a visual change on one dashboard

1. **Do not edit the `CasaRay V3` or `CasaRay` theme to change one dashboard's look.** All three
   production dashboards use both themes, so the edit would restyle all of them.
2. Put the change in that dashboard's own configuration. A separate theme for each dashboard is the
   cleaner long-term answer, but installing or reloading a theme needs the owner's approval
   (AGENTS.md section 4).
3. Custom card files and other dashboard resources are also loaded by every dashboard. Adding or
   changing one needs approval and a check of all four.
4. When a framework change reaches Halo or Casa, rebuild it with that dashboard's own fonts, colours,
   card style and spacing. Do not paste Atlas's card styling across.

The "put surface treatment in the theme" advice in the root `CLAUDE.md` is a V2 convention. It
applies to the V2 file only.

## Responsive layout

| | Atlas | Halo | Casa |
|---|---|---|---|
| Size to check | 1440 × 900 | 1180 × 820, landscape | 390 × 844, portrait |
| Main columns | As its design needs, proven by a screenshot | Up to two | One |
| Navigation | Left side | Left side | Left side |

- **Keep the logical card order.** When columns stack, they follow Atlas's reading order: left to
  right, then top to bottom.
- **Casa's menu slides out from the left** (owner, 17/12/2026), because a full menu does not fit beside
  content at 390 px. Its button stays in view at the top of every page. Casa and `casa-v4` both have it.
- **Halo's menu is a bar fixed on the left**, always visible, with groups that open beside it. It takes
  76 px of the page width, so check Halo pages at 1180 px with the Home Assistant sidebar showing.
- Touch targets are at least 44 × 44 px on Halo and Casa, and nothing depends on hovering.
- Nothing essential is smaller than 13 px, and no label is cut off in either language.
- No page scrolls sideways. A wide table scrolls inside its own card.
- An unavailable device stays in its place and says "No data" or "Offline".
- Card widths follow the measured limits in the root `CLAUDE.md` (`DR-012` and `DR-013`). The wall
  iPad has shown two columns where three were expected, so only a screenshot from the device proves
  a third.

## Common to every dashboard

Status colour meanings, the rule against claiming a reassuring state that cannot be seen, and the
language conventions are shared framework. They are defined once, in the root
[CLAUDE.md](../CLAUDE.md).
