# Dashboard architecture

> **Current scope (24 December 2026):** The [dashboard registry](DASHBOARD_REGISTRY.md) identifies the live
> CasaRay PC (`casa-v4`) and iPad (`casaray-ipad`) boards. Their separate Home Assistant
> configurations are authoritative. Git alignment is documentation-only and does not deploy to
> either board. Home Command (`casaray-v3`) is a separate test lane. References below to
> Atlas/Halo/Casa or `ha-deploy` describe the earlier framework or legacy recovery, not the
> deployment path or approval for either active CasaRay board.

> "One shared framework, three unique visual identities, one dedicated live-testing environment."
> — owner rule, 17/12/2026

**Before modifying a dashboard, determine whether the requested change concerns shared framework
functionality or an individual dashboard's visual identity.**

This file says what is shared and what is not. Names, paths and current gaps are in the
[registry](DASHBOARD_REGISTRY.md). Looks and screen sizes are in the
[design standards](DESIGN_STANDARDS.md). The steps for making a change are in the
[development workflow](DEVELOPMENT_WORKFLOW.md). How the V3 files are generated is in
[casaray-v3/ARCHITECTURE.md](casaray-v3/ARCHITECTURE.md).

## How the four fit together

```
Home Command (live test)
        |  reviewed, then approved by the owner
        v
Atlas (PC): master for structure, function and card hierarchy
        |  each framework change is assessed for both
        +------------------+
        v                  v
   Halo (iPad)        Casa (iPhone)
   own look           own look
```

- **Atlas governs structure, not looks.** Halo and Casa are not visual copies of it.
- **Assessed does not mean copied.** A framework change reaches Halo and Casa rebuilt in their own
  style, after the owner approves it for that dashboard.
- **Nothing flows upwards by accident.** A structural idea that starts on Halo or Casa goes to
  Home Command first, then Atlas.

## Shared framework: must stay aligned

| Component | Aligned means |
|---|---|
| Page hierarchy and availability | The same pages exist, under the same parents |
| Navigation hierarchy | The same destinations in the same order |
| Navigation placement | On the left side |
| Card placement and grouping | The same groups, read in the same order |
| Feature availability | What you can see or do on Atlas, you can see or do on Halo and Casa |
| Entity mappings | The same card reads the same entity everywhere |
| Device controls | The same control does the same thing, with the same confirmation step |
| Status colour semantics | Green, amber, red and grey keep their meaning (defined in [CLAUDE.md](../CLAUDE.md), *Design direction*) |
| Translation | Every page has the language switch and every label has both languages |
| Integration logic | The same templates, thresholds and calculations |
| Conditional visibility | A card appears and hides under the same conditions |
| Core functionality | The "No data" and "Offline" treatment, camera behaviour and safety confirmations |

## Independent visual identity: must stay separate

Theme, colour palette, backgrounds, typography, card appearance, decorative assets, visual
effects, animations, navigation styling, icon styling, responsive spacing, device-specific
presentation and visual density.

A visual change to Atlas must not change how Halo or Casa looks, and the same is true in every
other direction.

## Cases that look like both

| Case | Shared part | Independent part |
|---|---|---|
| Navigation | Position, destinations, order | Colours, shape, icon style, width |
| Status colours | What each colour means | The exact shade, if the meaning stays obvious |
| Card layout | Groups and reading order | Number of columns, gaps, card size |
| Language | The switch, and complete translations | Text size and line spacing |
| A new card | What it shows, its entity, its place | How it is drawn |
| The shared Home Assistant theme | — | Editing it restyles every dashboard at once. See the [design standards](DESIGN_STANDARDS.md) |

If a request covers both, split it: one `[FRAMEWORK]` change and one change for the dashboard whose
look is affected. If it is still unclear, ask the owner.

## When Halo or Casa cannot match Atlas

1. Keep the page, the feature and the order. Change only the presentation, for example stacking
   columns or scrolling a wide table inside its own card.
2. If that is not enough, ask the owner. Record the answer as an exception in the registry.
3. Never drop a feature, page or control silently to make a screen fit.

## Home Command

- Home Command may differ from Atlas, because that is its purpose. A difference there is not drift.
- **It is isolated as a dashboard, not as a house.** Its buttons are connected to the real lights,
  locks, sirens and heating. The rule that no agent operates a device (AGENTS.md section 7) applies
  there in full.
- Helpers and automations are shared by all four dashboards. An experiment that changes one
  affects production, so it needs approval even though it started in Home Command.
