"""Validates results.json. Run after every update; do not commit unless it prints OK."""
import json, datetime as dt, pathlib
p = pathlib.Path(__file__).with_name("results.json"); R = json.loads(p.read_text())
SIZE = {"powerball": (7, 35, 1), "ozlotto": (7, 47, 3), "saturday": (6, 45, 2), "windfall": (6, 45, 2), "setforlife": (7, 44, 2)}
ORDERED = {"strike": 4, "super66": 6, "cash3": 3, "superjackpot": 3, "megajackpot": 3}
WEEKDAY = {"powerball": {3}, "ozlotto": {1}, "saturday": {5}, "super66": {5}, "windfall": {0, 2, 4}}
DIVS = {"powerball": 9, "ozlotto": 7, "saturday": 6, "windfall": 6, "setforlife": 8}
seen = set(); dt.datetime.fromisoformat(R["checked"])
for r in R["draws"]:
    g, m, e = r["game"], r["main"], r["extra"]; day = dt.date.fromisoformat(r["date"])
    assert g in SIZE or g in ORDERED, r
    assert (g, r["draw"]) not in seen, ("duplicate", r); seen.add((g, r["draw"]))
    assert g not in WEEKDAY or day.weekday() in WEEKDAY[g], ("wrong weekday", r)
    if g in SIZE:
        k, top, x = SIZE[g]
        assert len(m) == len(set(m)) == k and len(e) == len(set(e)) == x and all(type(n) is int and 1 <= n <= top for n in m), r
        if g == "powerball": assert 1 <= e[0] <= 20, r
        else: assert not set(m) & set(e) and all(1 <= n <= top for n in e), r
    else: assert len(m) == ORDERED[g] and not e, r
    if r["pool"] and r["each"] and r["winners"]: assert abs(r["pool"] - r["each"] * r["winners"]) < 1, ("pool mismatch", r)
    if r.get("table"):
        assert len(r["table"]) == DIVS[g], r
        if r["each"]: assert r["table"][0]["each"] == r["each"] and r["table"][0]["winners"] == r["winners"], r
for n in R["next"]: dt.date.fromisoformat(n["date"]); assert n["game"] in SIZE or n["game"] in ORDERED
print("OK", len(R["draws"]), "draws")
