# CasaRay Lotto page

Status: **built and previewed, not installed on any live board.** Owner request, 01/01/2027.

- `casaray-lotto-card.js`: read-only custom card. No HACS dependency, no service calls.
  Ten realistic scenes, one per game, are AI-generated (Figma, 01/01/2027) and embedded as WebP;
  no separate image files or lottery logos.
- `results.json`: the draws shown, checked by `check_results.py`. A missing figure reads "not recorded".
- `lotto_view.yaml`: the page. `index.html`: standalone preview.

## Install (Tier 3, needs owner approval for each board)

1. Copy the card to `/config/www/casaray-lotto-card.js`.
2. Settings > Dashboards > Resources: add `/local/casaray-lotto-card.js?v=3` as a JavaScript module.
3. Add the view to `casaray-ipad` first (owner's choice, 01/01/2027), then `casa-v4`, each inside its own header.
4. Add a Lotto entry to the slide-out menu. Suggested: Daily group, number 14, so 01 to 13 do not move.

Optional Home tile: same card with `compact: true` and `navigation_path: /casa-v4/lotto`
(or `/casaray-ipad/lotto`).

Rollback: remove the view, the menu entry and the resource. Nothing else is touched.

## Results feed

The card re-reads `source` every 30 minutes. A nightly Claude task (owner-approved 01/01/2027, about 10:40 pm
Melbourne) updates `results.json` on this branch and must pass `check_results.py` before it pushes.
After 30 hours without an update the page says so. Keno is not covered.
`input_boolean.chinese_dashboard` comes from `design/casaray-v3/ENTITY_MAPPING.md`; re-check it live.
