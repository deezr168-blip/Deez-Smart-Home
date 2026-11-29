#!/usr/bin/env python3
"""Which entity IDs does the V3 dashboard use that the Green does not have?

Read-only, stdlib only, no network. It compares three things:

  * every entity ID in the four generated dashboard files (en, yue, zh-Hans, km);
  * the old export, docs/live/states_export_2026-09-05.txt;
  * the fresh ID list, the newest docs/live/entity_ids_*.txt.

An ID the dashboards use, that the old export knew and the fresh list does not, is
**stale**: the entity was renamed, removed or disabled. For each one the report suggests a
replacement from the fresh list. A suggestion is NOT proof (see CLAUDE.md, CR-190): it is a
prefix, suffix or shared-tail change on the same domain, and the report shows how many other stale
IDs changed the same way, which is the evidence that a device was renamed as a whole. A name-only
match is never offered (an iPhone is not the iPad with a similar name). Confirm anything that
controls a device or watches a camera before relying on it.

    python3 scripts/v3/entity_diff.py            # prints the report
    python3 scripts/v3/entity_diff.py --out docs/live/ENTITY_DIFF.md
    python3 scripts/v3/entity_diff.py --json     # machine-readable
"""
from __future__ import annotations

import argparse
import collections
import difflib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DASHBOARDS = [
    "dashboards/casaray_v3.yaml",
    "dashboards/casaray_v3/dist/casaray_v3_yue.yaml",
    "dashboards/casaray_v3/dist/casaray_v3_zh-hans.yaml",
    "dashboards/casaray_v3/dist/casaray_v3_km.yaml",
]
OLD_EXPORT = "docs/live/states_export_2026-09-05.txt"
ID_RE = re.compile(r"^[a-z_]+\.[a-z0-9_]+$")
# Words after a domain that are service names, not entities (light.turn_on, button.press ...).
SERVICE_OBJECTS = {"turn_on", "turn_off", "toggle", "press", "reload", "set_value", "select_option",
                   "trigger", "open_cover", "close_cover", "set_temperature", "set_hvac_mode"}
# Domains where an ID is a control or a security surface: confirm these by hand.
SENSITIVE = {"light", "switch", "cover", "climate", "siren", "lock", "fan", "media_player",
             "camera", "alarm_control_panel", "button", "scene", "script", "remote"}


def read_old(path: Path) -> dict[str, str]:
    out = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        parts = line.split("|")
        if parts and ID_RE.match(parts[0]):
            out[parts[0]] = parts[1] if len(parts) > 1 else ""
    return out


def read_fresh(path: Path) -> list[str]:
    return [l.strip() for l in path.read_text(encoding="utf-8").splitlines()
            if l.strip() and not l.startswith("#") and ID_RE.match(l.strip())]


def newest_fresh(root: Path) -> Path:
    files = sorted((root / "docs" / "live").glob("entity_ids_*.txt"))
    if not files:
        raise SystemExit("no docs/live/entity_ids_*.txt: export the entity IDs first")
    return files[-1]


def references(root: Path, domains: set[str]) -> collections.Counter:
    rx = re.compile(r"\b(" + "|".join(sorted(domains, key=len, reverse=True)) + r")\.([a-z0-9_]+)\b")
    refs: collections.Counter = collections.Counter()
    for rel in DASHBOARDS:
        for m in rx.finditer((root / rel).read_text(encoding="utf-8")):
            if m.group(2) in SERVICE_OBJECTS:
                continue
            refs[m.group(0)] += 1
    return refs


def tail_len(a: list[str], b: list[str]) -> int:
    n = 0
    while n < min(len(a), len(b)) and a[-1 - n] == b[-1 - n]:
        n += 1
    return n


def suggest(missing: str, fresh_by_domain: dict[str, list[str]]):
    """(candidate, kind, change) or None. kind is 'prefix', 'suffix', 'tail' or 'similar'."""
    d, o = missing.split(".", 1)
    ot = o.split("_")
    best = None
    for n in fresh_by_domain.get(d, []):
        no = n.split(".", 1)[1]
        if no == o:
            continue
        nt = no.split("_")
        if no.endswith("_" + o):
            cand = (n, "prefix", "added " + no[: -len(o)].rstrip("_") + "_", 100 + len(ot))
        elif re.fullmatch(re.escape(o) + r"_\d+", no):
            cand = (n, "suffix", "added " + no[len(o):], 90)
        elif o.endswith("_" + no):
            cand = (n, "prefix", "removed " + o[: -len(no)].rstrip("_") + "_", 80 + len(nt))
        else:
            tl = tail_len(ot, nt)
            if tl >= 3 and tl >= min(len(ot), len(nt)) - 2:
                cand = (n, "tail", f"{'_'.join(ot[:len(ot)-tl])}_ -> {'_'.join(nt[:len(nt)-tl])}_", 50 + tl)
            else:
                continue
        if best is None or cand[3] > best[3]:
            best = cand
    if best:
        return best[:3]
    names = [n.split(".", 1)[1] for n in fresh_by_domain.get(d, [])]
    close = difflib.get_close_matches(o, names, n=1, cutoff=0.8)
    if close:
        return (f"{d}.{close[0]}", "similar", "name only")
    return None


def analyse(root: Path = ROOT, fresh_path: Path | None = None) -> dict:
    old = read_old(root / OLD_EXPORT)
    fresh_path = fresh_path or newest_fresh(root)
    fresh = read_fresh(fresh_path)
    fresh_set = set(fresh)
    domains = {e.split(".")[0] for e in fresh} | {e.split(".")[0] for e in old}
    refs = references(root, domains)
    stale = sorted((e for e in refs if e not in fresh_set and e in old), key=lambda e: (-refs[e], e))
    unknown = sorted((e for e in refs if e not in fresh_set and e not in old), key=lambda e: (-refs[e], e))
    by_dom: dict[str, list[str]] = collections.defaultdict(list)
    for e in fresh:
        by_dom[e.split(".")[0]].append(e)
    rows = []
    for e in stale:
        s = suggest(e, by_dom)
        rows.append({"id": e, "uses": refs[e], "friendly": old.get(e, ""),
                     "suggestion": s[0] if s else None, "kind": s[1] if s else "none",
                     "change": s[2] if s else "", "sensitive": e.split(".")[0] in SENSITIVE})
    # how many stale IDs changed the same way: the evidence that a device was renamed as a whole
    pat = collections.Counter(r["change"] for r in rows if r["kind"] in ("prefix", "suffix", "tail"))
    # A name-only match is a guess about a device (an iPhone is not the iPad with a similar name).
    # Never offer it as a replacement: keep it only as "closest name". Do this FIRST, so that a
    # guess cannot make a genuine rename look like a collision.
    for r in rows:
        r["closest"] = None
        if r["kind"] == "similar":
            r["closest"], r["suggestion"], r["kind"], r["change"] = r["suggestion"], None, "none", ""
    # how many stale IDs changed the same way: the evidence that a device was renamed as a whole
    pat = collections.Counter(r["change"] for r in rows if r["kind"] in ("prefix", "suffix", "tail"))
    target = collections.Counter(r["suggestion"] for r in rows if r["suggestion"])
    for r in rows:
        r["same_change_count"] = pat[r["change"]] if r["kind"] in ("prefix", "suffix", "tail") else 0
        # two stale IDs pointing at one replacement cannot both be right
        r["collision"] = bool(r["suggestion"]) and target[r["suggestion"]] > 1
    return {"fresh_file": str(fresh_path.relative_to(root)), "old_count": len(old), "fresh_count": len(fresh),
            "referenced": len(refs), "present": len(refs) - len(stale) - len(unknown),
            "stale": rows, "unknown": [{"id": e, "uses": refs[e]} for e in unknown]}


def render(r: dict) -> str:
    L = ["# Entity IDs the V3 dashboards use that the Green does not have", "",
         f"Generated by `scripts/v3/entity_diff.py` from `{r['fresh_file']}` ({r['fresh_count']} IDs), the old export "
         f"({r['old_count']} IDs) and the four generated dashboards.", "",
         f"- The dashboards reference **{r['referenced']}** distinct entity IDs.",
         f"- **{r['present']}** exist on the instance now.",
         f"- **{len(r['stale'])} are stale:** known to the 05/09 export, absent now (renamed, removed or disabled).",
         f"- **{len(r['unknown'])}** are in neither list (see the end).", "",
         "A suggestion is a prefix, suffix or shared-tail change on the same domain. It is **not proof**: "
         "`CLAUDE.md` (CR-190) warns that look-alike IDs can be different devices. The *same change* column "
         "counts how many other stale IDs changed the same way; a whole device renamed at once is the best "
         "evidence there is. Anything marked **confirm** controls a device or watches a camera. **collision** "
         "means two stale IDs point at the same replacement, so at most one of them is right.", ""]
    groups = [("Renamed: a prefix, suffix or shared tail changed", lambda x: x["kind"] in ("prefix", "suffix", "tail")),
              ("No reliable counterpart on the instance (a closest name is shown only for the owner to judge)",
               lambda x: x["kind"] == "none")]
    for title, pred in groups:
        rows = [x for x in r["stale"] if pred(x)]
        L += [f"## {title} ({len(rows)})", ""]
        if not rows:
            L += ["None.", ""]
            continue
        L += ["| Uses | Stale ID | Suggested replacement | Change | Same change | Confirm |", "|---:|---|---|---|---:|:-:|"]
        for x in rows:
            L.append(f"| {x['uses']} | `{x['id']}` | " + (f"`{x['suggestion']}`" if x["suggestion"]
                     else ("none (closest name `" + x["closest"] + "`, a name-only guess: not offered)" if x.get("closest") else "none"))
                     + f" | {x['change']} | {x['same_change_count'] or ''} | "
                     + ("**collision** " if x["collision"] else "") + ("**confirm**" if x["sensitive"] else "") + " |")
        L.append("")
    if r["unknown"]:
        L += ["## In neither list", "", "Not in the old export and not on the instance. Check each: a typo, a helper "
              "created after 05/09 and since removed, or text that only looks like an ID.", ""]
        L += [f"- `{x['id']}` ({x['uses']} uses)" for x in r["unknown"]] + [""]
    return "\n".join(L)


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--out", help="write the Markdown report here")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--root", default=str(ROOT))
    a = ap.parse_args(argv)
    root = Path(a.root)
    res = analyse(root)
    text = json.dumps(res, indent=1, ensure_ascii=False) if a.json else render(res)
    if a.out:
        Path(a.out).write_text(text + "\n", encoding="utf-8")
        print(f"wrote {a.out}: {len(res['stale'])} stale of {res['referenced']} referenced")
    else:
        print(text)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
