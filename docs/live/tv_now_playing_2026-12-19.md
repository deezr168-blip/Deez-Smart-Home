# TV now-playing cards (live, 19/12/2026)

Asked for by the owner on 19/12/2026: "I want to have cards that show what the tv is watching".
These cards live in the Home Assistant dashboards CasaRay, Halo, Atlas and Solstice. Those
dashboards are edited in Home Assistant, not built from this repository, so this file is the
record of what was saved.

## What the TVs report

Checked against live states and 10 days of history on 19/12/2026.

| TV | Main entity (Samsung LAN) | Also read for a title | Reports |
|---|---|---|---|
| Living room Q9 65" | `media_player.living_room_tv_samsung_q9_series_65` | `media_player.tv_samsung_q9_series_65` (DLNA) | on/off, volume, mute |
| Parents' room 55" Q7F | `media_player.55_qled_4k_ai_qa55q7faawxxy_2` | `media_player.q70f8036` (Cast, "Dad's Samsung Tv"), `media_player.dads_samsung_tv` (DLNA) | on/off, volume, mute |
| Ray's room 55" Q7F | `media_player.rays_samsung_tv_qa55q7faawxxy_2` | `media_player.rays_samsung_tv` (Cast), `media_player.rays_samsung_tv_2` (DLNA) | on/off, volume, mute |

- No TV entity reported `app_name`, `media_title` or `source` in the 10 days checked. The Samsung LAN
  link gives on/off, volume and mute only.
- A show or app name appears only when something is cast or DLNA-played to the TV; the Cast and DLNA
  entities then carry `media_title` and `app_name`, and the card shows them.
- `media_player.55_qled_4k_ai_qa55q7faawxxy` (without `_2`) does not exist. `media_player.q70f8036` is
  the Parents' room TV, not Ray's.
- The SmartThings TV entities stay unavailable (paid API plan declined on 18/12/2026), so they are not used.

## What each card shows

| TV state | Heading | Line under it |
|---|---|---|
| A Cast or DLNA feed is playing or paused | Now playing / Paused | title · app |
| On, nothing cast | On | The TV doesn't share its app or channel |
| Off, idle or standby | Off | The TV is off or on standby |
| Unavailable or unknown | — (CasaRay: 无数据 · Not reporting) | Home Assistant can't reach the TV |

Volume (and "Muted") is shown when the TV is on and reports it; it is never shown as 0 when missing.

## Where the cards are

| Board | Page | Change |
|---|---|---|
| Solstice (`casaray-v3`) | Entertainment, top section | Living and Parents+Ray status cards replaced by three per-TV cards. The "In use" card now reads the Parents' TV as `..._2` and Ray's TV as `media_player.rays_samsung_tv_qa55q7faawxxy_2`. Language: `input_boolean.chinese_dashboard`. |
| Halo (`halo-preview-ipad`) | Entertainment, top section | Living and Parents+Ray cards replaced by three per-TV cards; the In use card and the three TV cards take a quarter of the row each. Chinese with pinyin via `input_boolean.halo_ipad_chinese`. |
| Atlas (`halo-preview-pc`) | Entertainment | One now-playing line under each TV's 01/02/03 heading. The summary pill now counts Ray's TV by `media_player.rays_samsung_tv_qa55q7faawxxy_2` instead of the Parents' Cast entity. Chinese (Traditional + pinyin) via `input_boolean.halo_pc_chinese`. |
| CasaRay (`casaray-living-house`) | New subview `tv` | Three cards with inline 中文 · English labels, a status-only note and a Living House button. A "TV" shortcut was added to the right side panel of the Living House card. |

Casa · iPhone (`casa-v4`) was not changed.

## Rollback

A hidden admin-only copy of each board was saved first and read back identical:
`rollback-nowplaying-casaray-v3`, `rollback-nowplaying-halo-preview-ipad`,
`rollback-nowplaying-halo-preview-pc`, `rollback-nowplaying-casaray-living-house`
(titled "Rollback · <board> · before now-playing 19/12"). To undo, copy that dashboard's raw
config back over the board.

## Template (Solstice, Living room)

The other TVs change only `tv` and `feeds`. Halo swaps the Chinese words for pinyin ruby;
Atlas uses the same logic in one line; CasaRay drops the language switch and shows both languages.

```jinja
{%- set cn = is_state('input_boolean.chinese_dashboard','on') -%}
{%- set tv = 'media_player.living_room_tv_samsung_q9_series_65' -%}
{%- set feeds = ['media_player.tv_samsung_q9_series_65'] -%}
{%- set s = states(tv) -%}
{%- set ns = namespace(t='', a='', p=false, live=false) -%}
{%- for f in feeds if not ns.live and states(f) in ['playing','paused','buffering'] -%}{%- set ns.live = true -%}{%- set ns.t = (state_attr(f,'media_title') or '') | string -%}{%- set ns.a = (state_attr(f,'app_name') or '') | string -%}{%- set ns.p = states(f) == 'paused' -%}{%- endfor -%}
{%- if not ns.live and s not in ['off','idle','standby','unavailable','unknown'] -%}{%- set ns.t = (state_attr(tv,'media_title') or '') | string -%}{%- set ns.a = (state_attr(tv,'source') or '') | string -%}{%- set ns.p = s == 'paused' -%}{%- endif -%}
{%- set ns.t = ns.t | replace('9Ur5IzDKqV.TizenYouTube','YouTube') -%}
{%- set what = (ns.t ~ (' · ' ~ ns.a if ns.a not in ['', ns.t] else '')) if ns.t else ns.a -%}
{%- if ns.live or what -%}{%- set mode = 'paused' if ns.p else 'playing' -%}{%- elif s in ['unavailable','unknown'] -%}{%- set mode = 'dark' -%}{%- elif s in ['off','idle','standby'] -%}{%- set mode = 'off' -%}{%- else -%}{%- set mode = 'on' -%}{%- endif -%}
{%- set vol = state_attr(tv,'volume_level') -%}
{%- set muted = state_attr(tv,'is_volume_muted') == true -%}
{%- set vtxt = ((vol * 100) | round(0) | int ~ '%') if vol is number else '' -%}
**{{ '客厅电视' if cn else "Living Room TV" }}**
{% if mode in ['playing','paused'] %}## {% if mode == 'paused' %}{{ '已暂停' if cn else "Paused" }}{% else %}{{ '播放中' if cn else "Now playing" }}{% endif %}
{{ what if what else ('' if cn else '') }}{% if not what %}{{ '电视没有提供应用或频道' if cn else "The TV doesn't share its app or channel" }}{% endif %}{% elif mode == 'on' %}## {{ '已开机' if cn else "On" }}
{{ '电视没有提供应用或频道' if cn else "The TV doesn't share its app or channel" }}{% elif mode == 'off' %}## {{ '已关闭' if cn else "Off" }}
{{ '电视处于关闭或待机' if cn else "The TV is off or on standby" }}{% else %}## —
{{ '电视无数据' if cn else "Home Assistant can't reach the TV" }}{% endif %}

{% if mode not in ['off','dark'] %}{{ '音量' if cn else "Volume" }} **{{ vtxt if vtxt else '—' }}**{% if muted %} · {{ '静音' if cn else "Muted" }}{% endif %}{% endif %}
```
