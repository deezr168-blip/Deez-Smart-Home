# CasaRay Lotto page

**Integration is with Codex: start at [HANDOVER.md](HANDOVER.md).**

Status: **built and previewed; install approved, not yet applied.** Owner request, 01/01/2027.

- `casaray-lotto-card.js`: read-only custom card. No HACS dependency, no service calls.
  Ten realistic scenes, one per game, are AI-generated (Figma, 01/01/2027) and embedded as WebP;
  no separate image files or lottery logos.
- `results.json`: the draws shown, checked by `check_results.py`. A missing figure reads "not recorded".
- `lotto_view.yaml`: the page. `index.html`: standalone preview.

## Install

Owner approved 01/01/2027: both `casa-v4` and `casaray-ipad`, menu entry 14, "The Lotto". **Not applied yet.**

`casaray-lotto-setup.js` is a tap-to-run installer card for an administrator. Add it as a JavaScript module
resource from jsDelivr, pinned to a commit, put `type: custom:casaray-lotto-setup` on a spare dashboard,
then tap Check and Install. It adds the page, entry 14 after Alerts on every page with the menu, and the card
resource. It refuses a board whose menu is not the expected shape, puts both boards back if a save fails, and
Undo removes only what it added. Tested on mock boards built from the sanitized layouts, not on live.

Optional Home tile: same card with `compact: true` and `navigation_path: /casa-v4/lotto`
(or `/casaray-ipad/lotto`).

Rollback: tap Undo in the installer.

## Results feed

The card re-reads `source` every 30 minutes. A nightly Claude task (owner-approved 01/01/2027, about 10:40 pm
Melbourne) updates `results.json` on this branch and must pass `check_results.py` before it pushes.
After 30 hours without an update the page says so. Keno is not covered.
`input_boolean.chinese_dashboard` comes from `design/casaray-v3/ENTITY_MAPPING.md`; re-check it live.
