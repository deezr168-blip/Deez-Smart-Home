"""V3-048: Person Tracker Card on the People page of the working dashboards.
DEVELOPMENT ONLY.

    python3 -m unittest tests.v3.test_person_tracker_v3_048 -v

The owner asked on 18/12/26 to "Add person tracker to dashboards" after installing
Person Tracker Card v1.4.21 through HACS. These tests pin what the generated card
may do: one per household person, read-only, in a band after every native reading,
with not reporting said in the board's own words and never as Away.

Offline: nothing here proves the card loads or how it looks on a device.
"""
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "v3"))

import build_dashboard as B  # noqa: E402
import components as C  # noqa: E402
import validate_dashboard as V  # noqa: E402

MAN = B.load_yaml(B.SRC / "manifest.yaml")
PEOPLE = ["person.raymond", "person.vinh_du", "person.ai_q_huang"]


def trackers(view):
    return [c for c in V.walk_cards(view) if c.get("type") == C.PERSON_TRACKER]


class PersonTracker(unittest.TestCase):
    def test_raymond_is_the_id_the_green_has_now(self):
        full = B.load_authority(MAN)
        self.assertEqual(full["person.raymond"]["availability"], "ok")
        self.assertTrue(full["person.raymond"]["source"].endswith("verified_entities_2026-12-18.txt"))
        self.assertEqual(full["person.raymond_du"]["availability"], "absent")

    def test_every_locale_has_one_card_per_person_on_people_only(self):
        for loc in MAN["locales"]:
            dash = B.load_yaml(ROOT / loc["output"])
            for v in dash["views"]:
                cards = trackers(v)
                if v["path"] == "people":
                    self.assertEqual([c["entity"] for c in cards], PEOPLE, loc["code"])
                else:
                    self.assertFalse(cards, f"{loc['code']}: {v['path']} carries a person tracker")

    def test_cards_only_read_and_say_no_data_not_away(self):
        for loc in MAN["locales"]:
            dash = B.load_yaml(ROOT / loc["output"])
            people = next(v for v in dash["views"] if v["path"] == "people")
            for c in trackers(people):
                self.assertLessEqual(set(c), V.PTC_KEYS, loc["code"])
                self.assertEqual(c["tap_action"], {"action": "more-info"})
                self.assertNotIn("maps_provider", c)
                names = {s["value"]: s["name"] for s in c["state"]}
                self.assertEqual(names["unknown"], V.loc_t(loc, "s.no_data"))
                self.assertEqual(names["unavailable"], V.loc_t(loc, "s.offline"))
                self.assertNotEqual(names["unknown"], names["not_home"])
            self.assertFalse(V.working_custom_problems(people), loc["code"])

    def test_the_gate_refuses_an_unreviewed_option(self):
        card = {"type": C.PERSON_TRACKER, "entity": "person.vinh_du", "layout": "classic",
                "state": [{"value": v, "name": "x" + v} for v, _ in C.PERSON_TRACKER_STATES],
                "tap_action": {"action": "call-service"}, "maps_provider": "google",
                "grid_options": {"columns": 12, "rows": "auto"}}
        bad = V.custom_problems({"sections": [{"cards": [card]}]}, label_ok=V.nonempty)
        self.assertTrue(any("unreviewed options" in b for b in bad), bad)
        self.assertTrue(any("tap_action" in b for b in bad), bad)


if __name__ == "__main__":
    unittest.main()
