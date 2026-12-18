# CasaRay V3 Preview — deployment runbook

**Status: NOT DEPLOYED** (02/11/26). Ray has repaired `configuration.yaml` and reports the preview
imported. It counts as deployed only after F verifies it.

- The pre-V3 backup has completed and has been downloaded outside Home Assistant (both
  confirmed by Ray).
- A second copy off the laptop and a size match are not yet confirmed.
- Theme file: Ray uploaded it by hand to `/config/themes` and reports `ha core check`
  passing afterwards. His screenshot confirmed its location; Claude has not seen it.
- **The file's hash has not reached this session**, so E2 is not complete. A folder
  listing and hash were mentioned on 02/11/26 as attached, but no attachment arrived in
  the message or in the session's upload folders.
- A theme reload has been instructed; whether it ran is unconfirmed. Whether
  `CasaRay V3` is loaded is unknown.
- **The dashboard:** Ray reports `CasaRay V3 Preview` imported at `/casaray-v3`, with 46
  views (02/11/26). That matches the candidate's 46. Claude has not seen it, and F has not been run.
- **Front-end resources are absent.** Ray reports `/config/custom_components` (HACS included) and
  `/config/www/community` missing (02/11/26), so the carried and `v2-*` views stay degraded as
  described above. Their recovery is a separate track: `scripts/recovery/FILES_RECOVERY_PLAN_2026-11.md`
  on `recovery/phase0-diagnostics`.
Live state and the restart answer are in the two sections after the browser-only path.

**Update approved, not yet applied (14/11/26):** the V3-013 Home upgrade. The owner approved
the design, the merge (`7f16e79`) and deploying it. Steps U1–U4 are in the next section. It
counts as deployed only after Ray reports U4 from the wall iPad.

**Route B candidate (28/11/26), prepared, not approved for deployment:** the build branch at
merge `32af19e` (PR #31: #24, #26 and #29 on top of #16). Its short, current runbook, with the
pinned links, hashes, preflight, device checks and rollback, is
`docs/casaray-v3/DEPLOY_PACK_ROUTE_B_2026-11-28.md`. It is TASK-029 in the register, blocked
on TASK-027. It counts as deployed only after the owner reports the on-device result.

Ray approved deploying V3 as a separate preview beside V2
(01/11/26). The first attempt stopped at step 2, live access, because the session that
picked it up runs in Anthropic's cloud, not on Ray's laptop:

- The session record reads `environment_kind: anthropic_cloud`.
- The container has no `/config`, no `ha` command, no SSH client and no route to
  the home network.
- No computer is connected to that session through Remote Control.
- Its Home Assistant connector is the voice-assistant API, which reads entity
  states and runs intents. It cannot create backups, list or register
  dashboards, write files or reload themes.

Nothing on the Green was read for configuration or changed.

**Superseded 01/11/26 by the browser-only path below; kept for the record.** To proceed:
run Claude Code on the laptop itself, in this repository at the
candidate below, on the same network as the Green and with an existing
authorised credential available to it. Alternatively, connect the laptop to the
cloud session through Remote Control. Steps 3–9 are written for that session,
and for Ray to follow by hand if preferred.

## Update 14/11/26 — V3-013 Home (owner-approved; Ray applies it in the browser)

This replaces the stored config of the one dashboard already imported at `/casaray-v3`. It
needs no restart and no theme change, and it touches no other dashboard. Only the Home view
differs from what is live. That was checked in all four locale outputs against `7aaff9e`, whose
dashboard file is byte-identical to the `8f1ec33` file imported on 02/11/26.

| File | Pinned raw link | sha256 | Parsed config, canonical JSON (prefix) |
|---|---|---|---|
| New: dashboard (English), 46 views, 997,569 bytes | https://raw.githubusercontent.com/deezr168-blip/Deez-Smart-Home/7f16e79b06492f0fb1f9df93da9ac8029812769a/dashboards/casaray_v3.yaml | `dff3399dc5ecdc6b68766bea48e45b63273e16a6faaa9ee2ec91fac6576b2ab7` | `10550f25b91e1edc` |
| Rollback: what is live now, 46 views | the `8f1ec337…` link in the next section | `04a214e4783d3dec8498edc340c51009cc54d6df096a70b94a99ef1cc4bbf25d` | `d92ec791c7f5bd02` |

The new link was fetched without a login on 14/11/26 and matched the commit byte for byte.

| # | Screen | Changes anything? | Status |
|---|---|---|---|
| U1 | Read only: Settings → Dashboards (is `CasaRay V3 Preview` at `casaray-v3` still listed; which dashboard is default) · Settings → System → Storage (disk used and total) · Settings → System → Backups (newest backup's date and size) | no | given 14/11/26 |
| U2 | Rollback copy: Raw configuration editor → select all → copy into a text file on the laptop → close without saving. Then a backup, sized to the free space U1 reports (on 03/11 Ray reported about 0.6 GB free; a full backup was about 1.18 GB) | the backup only | after U1 |
| U3 | Raw configuration editor → select all → paste the new file from the pinned link → Save | that dashboard only | after U2 |
| U4 | On the wall iPad: Home's bands at full width, room lines, a room tile opens its room, More boards four across, other views as before; then the same on the iPhone. Look only: no One tap button, siren, switch or helper is pressed | no | after U3 |

**Rollback (exact, restart-free):** the same Raw configuration editor → select all → paste the
U2 text file, or the `8f1ec337…` file → Save. The backup is the last resort only.

## Browser-only path (chosen 01/11/26: the laptop cannot run Claude Code)

Ray performs every step in the Home Assistant web UI. Claude guides one screen
at a time and records what Ray reports. Deployment is claimed only after Ray
confirms the live result.

Direct downloads, pinned to the verified commit. Both were checked
byte-identical to the commit on 01/11/26:

| File | Pinned raw link | sha256 |
|---|---|---|
| Dashboard (English) | https://raw.githubusercontent.com/deezr168-blip/Deez-Smart-Home/8f1ec337e28e1cdd86154668175e1b9f903f22c4/dashboards/casaray_v3.yaml | `04a214e4783d3dec8498edc340c51009cc54d6df096a70b94a99ef1cc4bbf25d` |
| Theme `CasaRay V3` | https://raw.githubusercontent.com/deezr168-blip/Deez-Smart-Home/8f1ec337e28e1cdd86154668175e1b9f903f22c4/src/casaray_v3/themes/casaray_v3.yaml | `17a51b9015d115e56ce7da7801625f1d1183da781059063c1641d9f40a574e21` |

Screens, in the order now being followed. Each is reported back before the next one is
given. The theme and dependency screens (E1–E3) come before the dashboard (C, D),
because they decide whether the theme can be loaded without losing anything.

| # | Screen | Changes anything? | Status 01/11/26 |
|---|---|---|---|
| A | Settings → Dashboards: list, default, `/casaray-v3` free?, V2 present? Its theme and resource checks moved to E1 | no | given; results not yet reported. Needed before C |
| B | Settings → System → Backups: confirm the pre-V3 backup completed, note its locations, then download it to a place outside the Green | no (download only) | **completed and downloaded outside Home Assistant** (both confirmed by Ray). Second off-laptop copy and size match not confirmed. Locations and contents not reported. **The laptop copy may be decrypted**: for an encrypted backup, the UI saves a decrypted copy when the stored key matches (frontend 20260826.7). Whether this copy is encrypted is unchecked; `scripts/recovery/backup_check.html` on `recovery/phase0-diagnostics` reads it locally |
| E1 | Read-only: `ls -laR /config/themes`. The Profile theme list and the Resources list are already known from earlier observations (see the live-state table) | no | output not received. The listing is repeated in E3's first check |
| E2 | Studio Code Server terminal: fetch the pinned theme, check its sha256, place it as `/config/themes/casaray_v3.yaml`, then check it in place and run `ha core check`. Exact steps below | one new file, inert until E3 | **file uploaded by hand** (Ray, fallback path). Location confirmed by Ray's screenshot. `ha core check` passed afterwards (Ray). **Hash not received, so not complete** |
| E3 | Hash gate, then a Profile look, then Developer tools → Actions → `frontend.reload_themes`, then a Profile look. Exact steps below | theme reload; no restart | a reload was instructed; completion unconfirmed |
| C | Settings → Dashboards → Add dashboard → from scratch: `CasaRay V3 Preview`, URL `casaray-v3`, not default | adds one dashboard | **done** (Ray, 02/11/26); default not reported |
| D | open it → Edit → Raw configuration editor → replace all with the pinned dashboard file → Save | that dashboard only | **done**, 46 views (Ray, 02/11/26); readback hash not checked |
| F | verify: load, rail and More boards, each "Classic V2 view" button, carried pages, missing-card or template errors; protected tiles looked at, not tapped | no | not started |

The native views work without the theme, in the default look. The carried and
`v2-*` views need `card-mod`, `webrtc-camera` and theme `CasaRay` to look and
behave as V2 does.

## Live state, 01/11/26 — reported by Ray, not seen by Claude

The session's tools run in Anthropic's cloud. Everything in this table comes from Ray's
report.

| Item | State |
|---|---|
| `/config` before the repair | held only hidden folders, with no `configuration.yaml` |
| `configuration.yaml` | recreated by Ray: `default_config:`, `frontend: themes: !include_dir_merge_named themes`, `automation:` / `script:` / `scene:` includes. This is Home Assistant's own default file (`DEFAULT_CONFIG` in `homeassistant/config.py`, 2026.10.1) |
| Include files | were missing; Ray created them. Their contents are not recorded here |
| `/config/themes/` | exists. What it contains is checked at E1 |
| `ha core check` | passed twice |
| Core | **not restarted**. Version **2026.9.2**, from `ha core info` earlier. Upstream, that release pins frontend `20260826.7` |
| Pre-V3 backup (taken 01/11/26 after the repair) | **completed**, and **downloaded outside Home Assistant** (both confirmed by Ray). Second copy off the laptop and size match **not confirmed** |
| Profile → Theme list | earlier observation (Ray): **no custom themes**, only Home Assistant's own |
| Settings → Dashboards → ⋮ → Resources | earlier observation (Ray): **empty**. So `card-mod`, `webrtc-camera` and every other front-end resource are not registered |
| Theme file `/config/themes/casaray_v3.yaml` | uploaded by hand 02/11/26 (Ray). Location confirmed by Ray's screenshot (not seen by Claude). `ha core check` passed after the upload (Ray). **sha256 not yet received** |
| V3 | not deployed. Theme load unconfirmed, no dashboard |

**What the two earlier observations mean for the preview:**

- **Theme reload.**
  - No custom theme is loaded now, so a reload cannot remove one.
  - At start-up Core resets a backend default theme whose theme is not loaded (`_async_setup_themes`), so the backend default is necessarily `default`.
  - Nothing reloads themes except `frontend.reload_themes` or a restart, and neither has run. E1 therefore only needs the folder listing, plus one more look at the Profile list just before E3.
- **What works without the resources:**
  - The 18 native views use native cards only.
  - The V3 theme has no `card-mod` keys; checked on the pinned file.
- **What degrades on the 28 carried and `v2-*` views:**
  - Their `card_mod` styling is expected to be ignored.
  - Their `theme: CasaRay` is not loaded, so they fall back to the default look.
  - The six camera stream pages are expected to show "Custom element doesn't exist: webrtc-camera".
  - F records what actually happens.
- **Registering resources is outside the preview.**
  - The Resources list applies to every dashboard on the instance.
  - The files those resources would load may be among what went missing from `/config`.
  - It is an owner decision on the recovery track.

## Restarts and reloads — Home Assistant 2026.9.2 source (the installed version)

Read from `homeassistant/components/frontend/__init__.py`, `homeassistant/bootstrap.py`
and `homeassistant/config.py` at tag **`2026.9.2`**, the version `ha core info` reported.
The first reading on 01/11/26 used `2026.10.1`, before the installed version was known.

Diffing the two releases:

- `_async_setup_themes`, which includes `reload_themes`, differs only in the
  validation-library rename (`vol` → `probatio`). Its behaviour is the same.
- `DEFAULT_CONFIG` is identical in both.
- `frontend` is in `DEFAULT_INTEGRATIONS` in both.

The editor write path (`homeassistant/components/config/view.py`) was read at `2026.10.1`
only.

**Loading a theme: reload, no restart.**

- `frontend` is in Core's `DEFAULT_INTEGRATIONS`. It is set up at every start except in
  recovery mode, whatever `configuration.yaml` says, so its `reload_themes` action already
  exists in the running Core.
- `frontend.reload_themes` re-reads `configuration.yaml` from disk and takes
  `frontend: themes:` from it. So the `themes:` line Ray has just written takes effect on a
  reload, even though Core was started without it.
- **The reload replaces the set of loaded themes; it does not add to it.**
  - A theme that is loaded now but has no file in `/config/themes` disappears from the
    running Core.
  - If the backend default theme (`frontend.set_theme`) is not in the new set, it falls back
    to `default`.
  - The earlier Profile observation rules both out (see the live-state table), and E3
    re-checks it.
- Corrected 01/11/26: a theme failure does not always stop the reload.
  - These make the whole reload fail, and nothing changes:
    - `configuration.yaml` or a theme file cannot be read as YAML;
    - a theme's values are not plain text (a list or an empty value).
  - A theme whose `modes:` has neither `light` nor `dark` is logged as invalid and left
    out; the rest load.
  - The pinned `casaray_v3.yaml` (sha256 `17a51b90…`) passes these rules, checked offline
    with the 2026.9.2 schema mirrored. It has 16 shared variables, `dark` and `light` with
    60 variables between them, no `card-mod` keys, and one theme, `CasaRay V3`.

**Read only when Core starts, so a change needs a restart.** The preview needs none of these:

- `default_config:` and the integrations it brings in;
- `frontend: extra_module_url`;
- YAML-mode `lovelace: dashboards:`. The preview is a storage-mode dashboard created in the
  UI, so it needs no restart.

**`automation:`, `script:` and `scene:` includes.**

- Core reads them at start-up, and again when each one's own reload action runs.
- The UI editors read the file, change one entry, write the whole file back, then reload.
- The include files were recreated just now. Whether they hold what the running Core
  loaded is unknown.
- Until the recovery track settles that, during this preview:
  - run no automation, script or scene reload;
  - run no "All YAML configuration" reload;
  - save nothing in those three editors.

**Restart hazard (recovery track, not part of the preview).** A Core restart now would start
from what is on disk. Anything the running Core loaded from files that have since gone
missing would not come back.

## Theme install, exact steps (prepared 02/11/26)

### E1 — read-only

Run in the Studio Code Server terminal:

```sh
ls -laR /config/themes
```

E1's output is reviewed before E2 runs.

**What a theme reload reads.** Core 2026.9.2 pins `annotatedyaml` 1.0.2, which provides
`!include_dir_merge_named`. Its `_find_files` and `_include_dir_merge_named_yaml`, read
02/11/26:

- It loads every `*.yaml` file in `/config/themes` and its sub-folders, in sorted order.
- It skips:
  - files and folders whose names start with `.`;
  - `.yml` files;
  - `secrets.yaml`;
  - any file whose content is not a mapping. An empty file is skipped.
- If two files define the same theme name, the later file's definition wins.

| E1 shows | Next |
|---|---|
| empty (`.` and `..` only) | E2 as written |
| `casaray_v3.yaml` already there | E2 stops by itself. Send its `sha256sum` first |
| other `*.yaml` files | E2 as written. Before E3, their theme names are needed, because the reload loads them too |
| `No such file or directory` | stop and report it |

### E2 — adds one file, inert until E3

Paste into the Studio Code Server terminal:

```sh
(
F=/config/themes/casaray_v3.yaml
URL=https://raw.githubusercontent.com/deezr168-blip/Deez-Smart-Home/8f1ec337e28e1cdd86154668175e1b9f903f22c4/src/casaray_v3/themes/casaray_v3.yaml
WANT=17a51b9015d115e56ce7da7801625f1d1183da781059063c1641d9f40a574e21
T=$(mktemp) || exit 1
trap 'rm -f "$T"' EXIT
if [ ! -d /config/themes ]; then echo "STOP: /config/themes is not a folder. Nothing changed."
elif [ -e "$F" ]; then echo "STOP: $F already exists. Nothing changed."
elif ! curl -fsSL "$URL" -o "$T"; then echo "STOP: download failed. Nothing changed."
elif [ "$(sha256sum "$T" | cut -d' ' -f1)" != "$WANT" ]; then echo "STOP: hash does not match. Nothing changed."
elif cp "$T" "$F" && chmod 644 "$F"; then echo "INSTALLED: $F"
else echo "STOP: copy failed."; rm -f "$F"
fi
)
```

What the block does:

- It downloads the pinned file to a temporary file and checks its sha256.
- It copies the file into place only when all four hold: the folder exists, the target
  does not, the download worked, and the hash matches.
- Otherwise it prints `STOP: …` and changes nothing. The temporary file is always removed.
- The Studio Code Server image ships `curl` and the `ha` CLI (its Dockerfile, read
  01/11/26).

**Dry run (Claude, 02/11/26), in the cloud session against a stand-in folder.**

- The exact text above, with only the folder path substituted, installed into an empty
  folder: 4119 bytes, mode 644, hash `17a51b90…`.
- On a second run it refused, because the file existed.
- It stopped with nothing changed for a missing folder, a wrong file and a failed download.
- It behaves the same under `sh`, `bash` and `zsh`, interactive `zsh` included. `zsh` was
  added 02/11/26: the add-on's terminal runs it, because its Dockerfile sets root's shell
  to `/bin/zsh`. Ray did not use this block; he took the upload fallback.
- E3's hash gate was also run under `zsh`, against three files:
  - an exact copy: `OK`;
  - a copy with Windows line endings: `FAILED`;
  - a missing file: `FAILED open or read`.
- On the same day the pinned link served exactly 4119 bytes, hash `17a51b90…`,
  byte-identical to commit `8f1ec33`.

**Hash check in place:**

```sh
sha256sum /config/themes/casaray_v3.yaml
ls -l /config/themes/casaray_v3.yaml
ha core check
```

Expected results:

- `17a51b9015d115e56ce7da7801625f1d1183da781059063c1641d9f40a574e21  /config/themes/casaray_v3.yaml`
- a size of `4119`
- `ha core check` completing successfully. It validates the themes folder with the
  installed Core's own frontend schema and changes nothing.

**Fallback if the Green cannot reach GitHub.**

1. Open the pinned link in the laptop's browser and save the file as `casaray_v3.yaml`.
2. Drag it onto `themes` in Studio Code Server's Explorer.
3. Run the same three checks.
4. On a wrong hash: `rm /config/themes/casaray_v3.yaml`, then report it.

**Undo, before E3:** `rm /config/themes/casaray_v3.yaml`. Nothing has loaded it. Until E3,
only a theme reload, `ha core check` or a Core restart reads the folder, and no restart is
planned.

### E3 — hash gate, then the reload and the Profile check (given 02/11/26)

A theme reload was instructed before the hash was known, and whether it ran is
unconfirmed. These steps settle both questions in order, and repeat no installation step.

**1. Hash gate (read-only).** Paste into the Studio Code Server terminal:

```sh
sha256sum /config/themes/casaray_v3.yaml
echo "17a51b9015d115e56ce7da7801625f1d1183da781059063c1641d9f40a574e21  /config/themes/casaray_v3.yaml" | sha256sum -c -
ls -laR /config/themes
```

- The second command prints `/config/themes/casaray_v3.yaml: OK` only when all 64
  characters match.
- Its output, pasted as text, is what lets this session verify the full hash. A screenshot
  is not used for this.
- The listing repeats E1. The reload reads every `*.yaml` file shown.

| Gate result | Next |
|---|---|
| `OK`, and `casaray_v3.yaml` is the only `.yaml` file | E2 complete. Go on to 2 |
| `OK`, with other `.yaml` files | stop; their theme names are needed first |
| `FAILED`, or `No such file or directory` | stop. **Do not delete or overwrite the file.** Send the output. The cause is worked out read-only (line endings, size, name) before anything changes |

**2. Profile, before the reload (read-only).** Open Profile and the **Theme** list.

- If **`CasaRay V3` is already listed**, the reload instructed earlier did run. Skip 3.
- If it is not listed, go on to 3.
- Either way, note whether any other custom theme appears. The earlier observation was
  none.

**3. Reload.** Developer tools → **Actions** tab:

1. Choose **`frontend.reload_themes`**, shown as *Home Assistant Frontend: Reload themes*.
2. It has no fields. Select **Perform action**.

Constraints:

- Use the Actions tab only, **not the YAML tab**. That tab's *All YAML configuration*
  reload would also reload automations, scripts and scenes, and it also offers a
  restart.
- An error such as `Failed to reload themes: …` means nothing changed. Send its text.

**4. Profile, after the reload (read-only).**

- **`CasaRay V3` must be listed.** That is the evidence the theme loaded.
- **Leave it unselected.**
  - The V3 dashboard sets `theme: CasaRay V3` on its 18 native views itself.
  - Choosing it in Profile would restyle every dashboard in that browser.
- If it is not listed, look under Settings → System → Logs for `Theme CasaRay V3 is invalid`
  or `Failed to reload themes`, and send what is there.

E3 is complete when step 1 printed `OK` and step 4 lists `CasaRay V3`. Then the dashboard
screens follow: A's dashboard checks, then C.

## Candidate

| Item | Value |
|---|---|
| Source commit | `8f1ec337e28e1cdd86154668175e1b9f903f22c4` (`feature/casaray-v3-build`) |
| Dashboard to deploy (English) | `dashboards/casaray_v3.yaml`, sha256 `04a214e4783d3dec8498edc340c51009cc54d6df096a70b94a99ef1cc4bbf25d`, 46 views |
| Parsed config, canonical JSON | sha256 prefix `d92ec791c7f5bd02` (`json.dumps(yaml.safe_load(f), sort_keys=True, ensure_ascii=False, separators=(",",":"))`) — compare a readback against this, since storage mode does not keep YAML formatting |
| V3 theme | `src/casaray_v3/themes/casaray_v3.yaml`, sha256 `17a51b9015d115e56ce7da7801625f1d1183da781059063c1641d9f40a574e21`, theme `CasaRay V3` (dark, light) |
| V2 theme (carried and classic views) | `themes/deez_your_name.yaml`, sha256 `ef7dc9fb2445a6baa2f597fc143927b6da2a60142aef2d0f76dc211f79fdb614`, theme `CasaRay` |
| Other locales (not part of the preview unless asked) | `dashboards/casaray_v3/dist/casaray_v3_{yue,km,zh-hans}.yaml`, at `/casaray-v3-yue`, `/casaray-v3-km`, `/casaray-v3-zh` |

**The preview URL must be `casaray-v3`.** Every internal link in the English
build is `/casaray-v3/<view>`. A different URL needs a rebuild with a different
`url_base` in `src/casaray_v3/manifest.yaml`.

**Dependencies:**

- The 18 native views use native cards only.
- The carried views and the `v2-*` fallback views use `card_mod` (216 uses in the English build),
  `custom:webrtc-camera` (the six camera stream pages) and the V2 theme
  `CasaRay`.
- Without those, the native views still work; the carried and fallback views
  show card errors or default styling.

## HACS cards the working dashboards use (V3-027 to V3-029, 21/11/26)

The working V3 dashboards are native except for the cards below: four approved by the owner
on 20/11 (V3-026) and added on 21/11 (V3-027), then Navbar card (V3-028) and Clock Weather
Card (V3-029) at the owner's request. **None is installed by this repository.** Each is
installed on the Green through HACS (HACS → search the name → Download), then the browser
on the wall iPad is refreshed. Repositories as verified in
`design/casaray-v3/hacs/HACS_RECOMMENDATIONS_2026-11-20.md` (on `casaray-v3-design`), and for
the last two, in each card's own repository:

| Card | HACS repository | Where V3 uses it | If it is not installed |
|---|---|---|---|
| Power Flow Card Plus | `flixlix/power-flow-card-plus` | Energy → Power flow | "Custom element doesn't exist" in that band; every reading above still works |
| ApexCharts Card | `RomRider/apexcharts-card` | Energy → Power flow | the same; the native "Last 24 hours" graph above shows the same two sensors |
| auto-entities | `thomasloven/lovelace-auto-entities` | House health → Not answering now | "Custom element doesn't exist" in that band; the counts and devices above still work |
| WallPanel | `j-a-n/lovelace-wallpanel` | dashboard level (screensaver) | ignored; no screensaver |
| Navbar card (V3-028) | `joseluis9595/lovelace-navbar-card` | the foot of every native page | "Custom element doesn't exist" at the foot; the native top bar on the same page still navigates |
| Clock Weather Card (V3-029) | `pkissling/clock-weather-card` | Home → Weather | "Custom element doesn't exist" in that band; the chip strip's Outside reading still works |

**Install status, as reported by the owner, not seen by the agent.** From the owner's HACS list
on 21/11 (`docs/casaray-v3/HACS_INSTALLED.md` on PR #21's branch): Power Flow Card Plus,
auto-entities, Navbar card and Clock Weather Card were installed. On 27/11 the owner reported
in chat that ApexCharts and WallPanel are now installed too, so all six are reported
installed. Nothing here has been read from the Green: confirm it with step 1 below before
relying on it. Options for Navbar card and Clock Weather Card were read from each card's own
repository; see V3-028 and V3-029.

**Weather (V3-029).** Home's Weather band is Clock Weather Card on `weather.forecast_home`.
Before relying on it, open Settings → Entities and confirm that `weather.forecast_home` is
the weather entity that answers (the phone dashboard showed 23 °C Sunny on 21/11; the
connector cannot see weather entities, so which one it uses is unconfirmed).

**Rubbish collection (V3-031).** The page reads four sensors from the Waste Collection
Schedule integration (HACS, installed), whose Greater Dandenong City Council source the owner
set up in the Home Assistant UI on 29/11/26. The property address lives only there. Each
sensor's value template must be `{{ value.date.strftime('%Y-%m-%d') }}`; any other state reads
"No data" on the page. The page says "Preview" until the owner has compared each bin's date
with the council's Find my Bin Day.

**How to verify, read-only, after installing:**

1. **Resources:** Settings → Dashboards → ⋮ → Resources lists one JavaScript module per card.
   HACS writes these entries itself when a card is downloaded; this repository does not record
   their exact URLs, so do not type one by hand.
2. **Energy:** the Power flow band shows the flow and today's chart instead of an error.
3. **House health:** the Not answering now band shows four lists, or each list's "Nothing of
   this kind reports unavailable" line.
4. **WallPanel:** leave the wall iPad untouched for two minutes. The screensaver needs photos
   in Media → My media; a touch returns to the dashboard.
5. **Home weather:** the Weather band shows the time over DD/MM/YY, the hourly strip and five
   days, and its temperature matches the Outside reading in the chip strip above.
6. **Rubbish collection:** each of the four bins shows a weekday and a DD/MM/YY date, not
   "No data", and each matches Find my Bin Day for the property.

**Not on the working dashboards:** Kiosk Mode (removed after the kiosk mode lockout; the
owner's call, V3-027) and Bubble Card / Advanced Camera Card (waiting on six entity IDs). The
separate design preview (`casaray-v3-mockup`, PR #26) uses all seven.

## 1. Read-only pre-checks (record each result)

1. **Version:** Settings → About shows the Home Assistant Core and frontend versions.
   - The Green reports Core **2026.9.2**, from `ha core info` earlier. Upstream, that
     release pins frontend `20260826.7`; the frontend actually loaded is to be confirmed
     on Settings → About.
   - This line used to say V3 was written against frontend `20260930.3` / Core 2026.10.1.
     That is the newer pairing, not the installed one.
   - Checked on `20260826.7` (01/11/26): a tile's default actions are details on tap, and
     on the icon a toggle only for fan, input_boolean, light, switch, group, automation,
     humidifier, valve, button, input_button and scene. This is the table the V3 gate
     assumes, so the three siren tiles, whose icon action is left unset, do nothing on an
     icon tap.
   - Other card features on 2026.9.2 are verified only by F.
2. **Dashboards:** Settings → Dashboards. Confirm that `/casaray-v3` is **not
   in use**. Record which dashboard is the default, and whether CasaRay V2
   (`/casaray-v2`) is registered and opens. On 30/10 it was not registered;
   see `scripts/recovery/RUNBOOK_2026-10-30.md` on `recovery/phase0-diagnostics`.
3. **Resources:** Settings → Dashboards → ⋮ → Resources. Note whether
   `card-mod` and `webrtc-camera` are listed, and the four cards in "HACS cards the
   working dashboards use" above.
4. **Themes:** Profile → Theme lists the installed themes. Note whether
   `CasaRay` and `CasaRay V3` are present.

Stop if `/casaray-v3` is already taken. That is not a preview-scope decision.

## 2. Backup (before any change)

Settings → System → Backups → **Create backup** (full, including the
database). Wait until it shows as completed, then **download** it to the
laptop, separately from the Cloud copy. Record only its name, date and size
here, never its contents or the encryption key.

On 01/11/26 the pre-V3 backup was taken after the
`configuration.yaml` repair.

- **Ray reports it completed (01/11/26) and downloaded outside Home Assistant (02/11/26).**
- Still open: a second copy off the laptop, and a check that the downloaded file's size
  matches the size Home Assistant shows. Its locations and contents have not been reported.
- **The laptop copy may hold every credential in plain form.** For an encrypted backup, Home Assistant's Download
  saves a decrypted copy when the stored key matches, with no prompt (frontend 20260826.7,
  `backup/helper/download_backup.ts`). Keep that copy on the laptop's own disk, not in a synced folder.
  `scripts/recovery/backup_check.html` (recovery branch) reports whether the copy is encrypted and complete,
  locally in the browser.
- These items do not block E2: E2 adds one inert file that one command removes. They stay
  open in the deployment record.

The list should show:

- a completion date and time;
- a size, not a few KB;
- its locations;
- its contents: Home Assistant settings and history, and which add-ons and folders.

Downloading it to the laptop, plus a second copy kept off the laptop, completes this step.

**This backup holds the repaired state.** It is the rollback point for the preview. It is not
a copy of the files that went missing from `/config`. The older backups are what might hold
those, so keep them. Automatic backups can be rotated out by the retention setting. A
downloaded copy is the safe one; do not change the setting for this.

## 3. Deploy — restart-free

A UI-created (storage-mode) dashboard needs no restart. A YAML-mode
registration in `configuration.yaml` would; do not use it for the preview.

1. Settings → Dashboards → **Add dashboard** → *New dashboard from scratch*.
   - Title: `CasaRay V3 Preview`
   - URL: `casaray-v3`
   - Icon: `mdi:home-heart`
   - Show in sidebar: on
   - Admin only: Ray's choice
   - **Do not set it as the default.**
2. Open it → ⋮ → **Edit dashboard** → ⋮ → **Raw configuration editor**.
   Replace everything with the full contents of `dashboards/casaray_v3.yaml`
   (about 990 KB) and save.
3. Install the theme, recommended for the look but not needed for function:
   - copy `src/casaray_v3/themes/casaray_v3.yaml` to `/config/themes/casaray_v3.yaml`
     (Studio Code Server or the Terminal & SSH add-on);
   - run the `frontend.reload_themes` action (no restart). It re-reads
     `configuration.yaml`, so a `themes:` line added since Core started is
     honoured. It **replaces** the loaded themes, so first confirm that every
     theme loaded now has its file in `/config/themes` (screen E1).
   - The default `configuration.yaml` has
     `frontend: themes: !include_dir_merge_named themes`. Ray reports it present
     on 01/11/26. If it were missing, adding it would be a configuration change:
     report that instead of making it.
4. **Optional:** if the `CasaRay` theme is missing, it comes from
   `themes/deez_your_name.yaml`, verified by the hash above. It is the same
   hash that `register_casaray.sh` on `recovery/phase0-diagnostics` pins and installs.

A scripted session may do steps 1–2 over the WebSocket API
(`lovelace/dashboards/create`, then `lovelace/config/save` with
`url_path: casaray-v3`). Check the message fields against the installed version
before sending.

## 4. Verify (no device is switched, no siren, button or helper is touched)

- `/casaray-v3/home` opens. Open each native view from the rail and More
  boards: home, lighting, climate, cameras, energy, security, network, rooms,
  living-room, kitchen, dining, parents-room, ray-bedroom, garage, guest-room,
  house-health, alerts, people.
- On each native view, follow its "Classic V2 view" button and confirm the
  `v2-<path>` page opens. Follow the carried pages: bills, bills-details,
  automations, entertainment, and the six camera stream pages.
- Look for red "Custom element doesn't exist" or "Configuration error" cards,
  and template errors in Settings → System → Logs. Expected only where a
  resource above is missing, and only on carried / classic views.
- **Read only, do not tap:** confirm that the protected tiles do not offer a
  toggle. These are: the camera privacy, detection and alert switches; the
  socket strips; the freezer and kitchen plugs; the sensing switches; the
  bulb-power wall switches; the air-con; and the Core, Supervisor and OS
  updates. The filter reset must ask before acting, so do not confirm it.
- **Readback:** fetch the saved config and compare its canonical JSON hash
  with the one above.
- Check that `/casaray-v2`, if registered, and the default dashboard still open
  as before.
- Viewport checks (iPad 1180 × 820, iPhone 390 × 844) in a desktop browser are
  simulations. Say so, and do not report them as device checks.

## 5. Rollback (exact)

1. Settings → Dashboards → `CasaRay V3 Preview` → **Delete**. This removes only
   that dashboard and its own stored config. V2, the legacy dashboard and the
   default are not touched.
2. If the theme was installed: delete `/config/themes/casaray_v3.yaml`, then
   run `frontend.reload_themes`.
3. No restart is needed for either step. The backup from step 2 is the last
   resort, and is not needed for a preview rollback.

## 6. Deployment record (fill in when done)

| Field | Value |
|---|---|
| Deployed at (local time) | |
| Deployed by (session) | |
| Home Assistant Core / frontend version | |
| URL | `/casaray-v3` |
| Source commit | |
| Readback canonical-JSON sha256 matches candidate | |
| Theme installed (`CasaRay V3`) | file uploaded by hand 02/11/26 (Ray); `ha core check` passed (Ray). sha256 not yet verified; load (listed in Profile) not yet confirmed |
| Backup (date, size; downloaded to laptop) | the pre-V3 backup: completed 01/11/26 and downloaded outside Home Assistant 02/11/26 (Ray). Second off-laptop copy, size match, size and locations not yet confirmed |
| Default dashboard unchanged | |
| V2 status before / after | |
| Defects found and fixed | |
| Device checks still outstanding | wall iPad and iPhone rendering, live entity availability, camera streams |

**Record note (03/11/26).** Earlier versions of this file named the pre-V3 backup. Backup
identifiers stay out of the repository (the recovery-triage skill's rule), so the name has been
removed. Published history still holds it; it is not a secret.
