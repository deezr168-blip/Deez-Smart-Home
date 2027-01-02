"""Checks the alert rules in alerts_automation.yaml with made-up parcels. Needs PyYAML and Jinja2.

This runs the template in plain Jinja2. Home Assistant's own template tool is still to be used before install.
"""
import ast
import hashlib
import pathlib

import jinja2
import yaml

doc = yaml.safe_load(pathlib.Path(__file__).with_name("alerts_automation.yaml").read_text(encoding="utf-8"))
env = jinja2.Environment(undefined=jinja2.StrictUndefined)
env.filters["sha256"] = lambda s: hashlib.sha256(s.encode()).hexdigest()
steps = doc["actions"]
template = env.from_string(next(s["variables"]["result"] for s in steps if "variables" in s))


def run(memory, *parcels):
    found = {"packages": [dict(zip(("tracking_number", "status", "friendly_name", "timestamp"), p)) for p in parcels]}
    return ast.literal_eval(template.render(found=found, memory=memory))


SHOES, LAMP = "A · Australia Post · Shoes", "B · Sendle · Lamp · tall"
T, R, D, N = "In Transit", "Ready to be Picked Up", "Delivered", "Not Found"

first = run("", ("FAKE1111", T, SHOES), ("FAKE2222", D, LAMP))
assert first["alerts"] == [] and len(first["memory"]) == 18, "the first run is silent"
assert "FAKE" not in first["memory"], "no tracking number in the helper"

same = run(first["memory"], ("FAKE1111", T, SHOES), ("FAKE2222", D, LAMP))
assert same == first, "no change means no alert"

moved = run(first["memory"], ("FAKE1111", R, SHOES), ("FAKE2222", D, LAMP))
assert moved["alerts"] == [{"item": "Shoes", "status": "Ready to collect"}], moved
assert run(moved["memory"], ("FAKE1111", R, SHOES), ("FAKE2222", D, LAMP))["alerts"] == [], "no repeat"

new = run(first["memory"], ("FAKE1111", T, SHOES), ("FAKE2222", D, LAMP), ("FAKE3333", T, LAMP))
assert new["alerts"] == [], "a newly added parcel is recorded silently"
assert run(new["memory"], ("FAKE1111", T, SHOES), ("FAKE2222", D, LAMP), ("FAKE3333", D, LAMP))["alerts"] == [{"item": "Lamp · tall", "status": "Delivered"}]

lost = run(first["memory"], ("FAKE1111", N, SHOES))
assert lost["alerts"] == [] and run(lost["memory"], ("FAKE1111", T, SHOES))["alerts"] == [], "tracking dropping out and back does not alert"
assert run(first["memory"], ("FAKE1111", "Something new", SHOES))["alerts"] == [], "an unknown status does not alert"
assert run(first["memory"], ("FAKE1111", D, None))["alerts"] == [{"item": "Unnamed parcel", "status": "Delivered"}]
assert run(first["memory"], ("FAKE1111", D, "It's \"here\" {{ 1 }}"))["alerts"][0]["item"] == "It's \"here\" {{ 1 }}", "odd names survive"

many = [(f"FAKE{i:04}", D, SHOES, f"2027-01-{i % 28 + 1:02}T00:00:00+00:00") for i in range(40)] + [("FAKE9999", T, LAMP)]
full = run("", *many)
assert full["over"] and len(full["memory"]) == 252 <= 255, "the helper never overflows"
assert hashlib.sha256(b"FAKE9999").hexdigest()[:8] in full["memory"], "parcels still on the way are kept first"
assert run(full["memory"], *many)["alerts"] == []

# Order of steps: read, work out, stop if empty, remember, then send.
kinds = [next(k for k in ("action", "variables", "condition", "if", "repeat") if k in s) for s in steps]
assert kinds == ["action", "variables", "condition", "action", "if", "repeat"], kinds
assert steps[3]["action"] == "input_text.set_value" and doc["trace"]["stored_traces"] == 0
assert "tracking_number" not in yaml.safe_dump(steps[4:]), "no message mentions the number"
print("alerts: all checks passed")
