# The Lotto: handover to Codex (TASK-048)

Handed over by Claude at the owner's request, 01/01/2027. Codex owns integration from here.
**Nothing has been applied to a live board.**

## The job

The owner asked for "The Lotto" on both CasaRay PC (`casa-v4`) and CasaRay iPad (`casaray-ipad`), as
menu section 14, and then asked for it to be handed to Codex to integrate.

## Check first: the iPad board fault

On 01/01/2027 at about 1:56 pm the owner reported CasaRay iPad "blank or won't load" with "red or error
cards", while CasaRay PC was fine. He had not touched the Lotto installer, and Claude made no live write.
The cause is **unknown**; a stale frontend cache on the iPad is only a guess.

1. Read `casaray-ipad` and the resource list. Keep a private copy and hash of both boards, outside Git.
2. Open `/casaray-ipad/home` in a PC browser. If it loads, the fault is on the iPad. If not, it is the board
   or a card resource.
3. Resolve that before adding The Lotto to the iPad, so the two are not confused. Any live repair beyond
   adding The Lotto needs its own owner approval.

## What is in this folder

| File | Use |
|---|---|
| `casaray-lotto-card.js` | The page, as one read-only custom card. Artwork is embedded, about 750 KB |
| `results.json` | The draws it shows |
| `check_results.py` | Must print OK before `results.json` is committed |
| `lotto_view.yaml` | The page definition, without the board's shared header and menu |
| `casaray-lotto-setup.js` | Optional tap-to-run installer; also a reference for the edit |
| `index.html` | Standalone preview |

## Integrate

1. **Resource.** Add the card as a JavaScript module, either from `/config/www` as
   `/local/casaray-lotto-card.js?v=3`, or from jsDelivr pinned to a full commit SHA. Resources load on every
   board, so check all of them afterwards.
2. **Page.** Add a panel view, path `lotto`, title `The Lotto`, to each board separately. Use that board's own
   header and menu, with the card from `lotto_view.yaml` as the content.
3. **Menu.** Add entry `14 The Lotto` after `13 Alerts`, icon `mdi:ticket-confirmation-outline`, linking to
   `/casa-v4/lotto` or `/casaray-ipad/lotto`. In the sanitized layouts of 25/12/2026 the 13-entry menu is
   repeated on 41 of 46 pages per board; re-count on live. Entries 01 to 13 keep their numbers.
4. **Read back** both boards and compare with what was sent. Record hashes, not the raw configuration.
5. **Document** the new page and number in `docs/NAVIGATION.md` and the layouts of
   `CasaRay-Dashboard-Private`, only after they are live.

Rollback: restore each saved board, and remove the card resource.

## Things to know

- **Keep this branch.** The card reads `results.json` from `casaray-v3/agent-lotto-20270101` through
  raw.githubusercontent.com. Deleting or renaming the branch stops the page. To move the feed, change
  `source` in both views **and** the nightly task.
- **A nightly Claude task writes here.** It is set for about 10:40 pm Melbourne and commits only
  `results.json`. Its first run had not happened at handover. Pull before you push, and leave that file to it.
- **Language.** The card follows `input_boolean.chinese_dashboard`, taken from
  `design/casaray-v3/ENTITY_MAPPING.md`. It was **not** confirmed on live. Check what each board's Translate
  button really switches, and set `language_entity` to match. If it is wrong, the page stays in English.
- **The installer is tested on mock boards only.** They were built from the sanitized layouts with invented
  menu labels. It refuses a board whose real menu differs, so a refusal is expected behaviour, not a fault.
- **Chinese text** was written by Claude and has not been checked by a reader.
- **Data gaps.** Full prize tables exist for the latest draw of the five main games. Missing figures read "not
  recorded". Keno is not covered. Cash 3 is WA only.
- Artwork is AI-generated. There are no lottery logos, and the page sells nothing.

## Evidence

- Card: rendered in Chrome at 1180 x 820 and 390 x 844 with no script errors and no sideways scroll.
- Installer: install, restore after a failed save, and undo all passed on the mock boards.
- `scripts/ha_validate.sh` passed. `dashboards/`, `src/` and `scripts/` are identical to the build branch, so
  `tests/v3` was not run.
- Stored config verified: **no**. Device acceptance verified: **no**.

## Acceptance, for the owner on each device

Open the menu and tap **14 The Lotto**. PASS if the page opens with the Powerball moon picture, all ten games
show a picture, and the other 13 menu entries still work.
