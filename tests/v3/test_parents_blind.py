"""TASK-038 / V3-033: the Parents' room blind (owner-approved 29/11/26).  DEVELOPMENT ONLY.

The Parents' room has a second Aqara roller shade driver, cover.aqara_roller_shade_driver_e1_6.
Its band has the same open, close and position controls as Ray's blind, plus battery, charge
and config status, a chip, and low-battery entries. The motor-reverse switch is never shown.

    python3 -m unittest discover -s tests/v3 -v

No network, no Home Assistant: these check the generated YAML.
"""
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "v3"))

sys.path.insert(0, str(ROOT / "scripts"))

import build_dashboard as B  # noqa: E402
import validate_dashboard as V  # noqa: E402
import reconcile_entities as R  # noqa: E402
import render_check as RC  # noqa: E402

MAN = B.load_yaml(B.SRC / "manifest.yaml")
COVER = "cover.aqara_roller_shade_driver_e1_6"
RAY_COVER = "cover.aqara_roller_shade_driver_e1"
REVERSE = ["switch.aqara_roller_shade_driver_e1_reverse_motor_direction",
           "switch.aqara_roller_shade_driver_e1_reverse_motor_direction_2"]
READINGS = ["sensor.aqara_roller_shade_driver_e1_battery_6",
            "sensor.aqara_roller_shade_driver_e1_battery_charge_state_6",
            "binary_sensor.aqara_roller_shade_driver_e1_configuration_status_6"]


def dash(code):
    loc = next(x for x in MAN["locales"] if x["code"] == code)
    return B.load_yaml(ROOT / loc["output"])


def view(code, path):
    return next(v for v in dash(code)["views"] if v["path"] == path)


def walk(node):
    if isinstance(node, list):
        for x in node:
            yield from walk(x)
    elif isinstance(node, dict):
        yield node
        for v in node.values():
            yield from walk(v)


def tiles(v):
    return [c for c in walk(v) if c.get("type") == "tile"]


LOCALES = [loc["code"] for loc in MAN["locales"]]


class ParentsBlind(unittest.TestCase):
    def test_the_blind_has_the_same_controls_as_rays_blind_in_every_locale(self):
        for code in LOCALES:
            mine = [t for t in tiles(view(code, "parents-room")) if t.get("entity") == COVER]
            ray = [t for t in tiles(view(code, "ray-bedroom")) if t.get("entity") == RAY_COVER]
            self.assertEqual(len(mine), 1, code)
            self.assertEqual(len(ray), 1, code)
            self.assertEqual(mine[0]["features"], ray[0]["features"], code)
            self.assertEqual([f["type"] for f in mine[0]["features"]], ["cover-open-close", "cover-position"], code)
            # same behaviour: the tap opens details, the icon does nothing
            self.assertEqual(mine[0]["tap_action"], {"action": "more-info"}, code)
            self.assertEqual(mine[0]["icon_tap_action"], {"action": "none"}, code)

    def test_its_battery_charge_and_config_are_shown_read_only(self):
        for code in LOCALES:
            by = {t["entity"]: t for t in tiles(view(code, "parents-room")) if t.get("entity") in READINGS}
            self.assertEqual(sorted(by), sorted(READINGS), code)
            for t in by.values():
                self.assertEqual(t["icon_tap_action"], {"action": "none"}, code)
                self.assertNotIn("features", t, code)

    def test_rays_blind_is_untouched(self):
        for code in LOCALES:
            self.assertTrue(any(t.get("entity") == RAY_COVER for t in tiles(view(code, "ray-bedroom"))), code)

    def test_no_reverse_motor_switch_appears_on_any_view_in_any_locale(self):
        for code in LOCALES:
            text = (ROOT / next(x for x in MAN["locales"] if x["code"] == code)["output"]).read_text(encoding="utf-8")
            self.assertNotIn("reverse_motor", text, code)

    def test_the_validator_would_refuse_a_reverse_motor_switch(self):
        for e in REVERSE:
            self.assertTrue(V.protected_switch(e), e)
        self.assertFalse(V.protected_switch("switch.mainroomlight_switch_2"))

    def test_the_cover_is_not_a_switch_so_needs_no_manifest_control_entry(self):
        self.assertNotIn(COVER, MAN.get("controls", {}))

    def test_the_battery_is_watched_on_home_alerts_and_house_health(self):
        battery = "sensor.aqara_roller_shade_driver_e1_battery_6"
        for path in ("home", "alerts", "house-health"):
            for code in LOCALES:
                self.assertIn(battery, str(view(code, path)), f"{path} {code}")

    def test_the_parents_chip_strip_names_the_blind(self):
        for code in LOCALES:
            md = [c for c in walk(view(code, "parents-room")) if c.get("type") == "markdown"
                  and COVER in str(c.get("content", ""))]
            self.assertTrue(md, code)

    def test_every_new_entity_exists_on_the_green(self):
        ex = B.load_export(ROOT / MAN["entity_authority"])
        for e in [COVER] + READINGS:
            self.assertIn(e, ex, e)
            self.assertNotEqual(ex[e]["availability"], "absent", e)

    def test_the_ha_validate_reconciler_also_knows_the_fresh_list(self):
        """ha_validate section 3 reads reconcile_entities. It must accept an ID that only the fresh
        list has (the _6 blind entities) and still flag one that neither list has."""
        live = R.load_export(str(ROOT / MAN["entity_authority"]))
        for e in [COVER] + READINGS:
            self.assertIn(e, live, e)
            self.assertEqual(live[e][2], "n/a", e)
        self.assertNotIn("cover.no_such_blind_anywhere", live)
        # the old export's own rows are untouched
        self.assertIn(RAY_COVER, live)

    def test_the_render_scenarios_carry_the_blind_and_only_with_ids_from_the_fresh_list(self):
        fresh = {l.strip() for l in (ROOT / "docs/live/entity_ids_2026-11-29.txt").read_text(encoding="utf-8").splitlines()
                 if l.strip() and not l.startswith("#")}
        self.assertEqual(sorted(RC.FRESH_ONLY), sorted([COVER] + READINGS))
        self.assertTrue(set(RC.FRESH_ONLY) <= fresh)
        normal, _ = RC.scenarios()["normal"]
        dark, _ = RC.scenarios()["dark"]
        for e in RC.FRESH_ONLY:
            self.assertNotIn(normal[e], ("unavailable", "unknown"), e)
            self.assertEqual(dark[e], "unavailable", e)


if __name__ == "__main__":
    unittest.main()
