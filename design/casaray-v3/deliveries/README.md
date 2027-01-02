# CasaRay Deliveries page

Status: **built and previewed with made-up parcels. Not installed.** Owner approved the design and preview on 03/01/2027; the live install needs a separate yes. Start at [HANDOVER.md](HANDOVER.md). Reasons and limits are in [DESIGN.md](DESIGN.md).

| File | What it is |
|---|---|
| `casaray-deliveries-card.js` | The page. Uses only Home Assistant's 17TRACK actions: read, add, archive |
| Six `.webp` pictures | AI-generated artwork (Figma, 03/01/2027), no logos. The main picture follows the most urgent parcel |
| `index.html`, `sample-parcels.json` | Preview with made-up parcels |
| `casaray-deliveries-setup.js` | Check, Install and Undo, one board at a time |
| `alerts_automation.yaml` | Phone alert, one per status change |
| `deliveries_view.yaml` | The page definition, for reference |
| `deliveries.test.mjs`, `setup.test.mjs`, `check_alerts.py` | Tests |

## Preview and tests

Serve this folder with any local web server and open `index.html`. The menu at the top switches between parcels, empty, not set up, unavailable and failed adds.

```
node --test design/casaray-v3/deliveries/deliveries.test.mjs design/casaray-v3/deliveries/setup.test.mjs
python design/casaray-v3/deliveries/check_alerts.py
```

Never commit real tracking numbers, household names, 17TRACK logins or live helper names here. This repository is public.
