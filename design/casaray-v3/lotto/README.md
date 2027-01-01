# CasaRay Lotto page

Status: **built and previewed, not installed on any live board.** Owner request, 01/01/2027.

- `casaray-lotto-card.js`: read-only custom card. No HACS dependency, no service calls.
- `results.json`: the draws shown, written by `make_results.py`. A missing figure reads "not recorded".
- `lotto_view.yaml`: the page. `index.html`: standalone preview.

## Install (Tier 3, needs owner approval for each board)

1. Copy the card to `/config/www/casaray-lotto-card.js`.
2. Settings > Dashboards > Resources: add `/local/casaray-lotto-card.js?v=1` as a JavaScript module.
3. Add the view to `casa-v4`, then to `casaray-ipad`, inside each board's own header.
4. Add a Lotto entry to the slide-out menu. Suggested: Daily group, number 14, so 01 to 13 do not move.

Optional Home tile: same card with `compact: true` and `navigation_path: /casa-v4/lotto`
(or `/casaray-ipad/lotto`).

Rollback: remove the view, the menu entry and the resource. Nothing else is touched.

## Results feed

The card re-reads `source` every 30 minutes. Something must update `results.json` after each draw; that
job is **not set up yet**. After 30 hours without an update the page says so. Keno is not covered.
`input_boolean.chinese_dashboard` comes from `design/casaray-v3/ENTITY_MAPPING.md`; re-check it live.
