"""scripts/v3/entity_diff.py: stale entity IDs are found, renames are suggested only on evidence,
and a name-only guess is never offered. Offline, builds a throwaway repository layout."""
import importlib.util
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("entity_diff_under_test", ROOT / "scripts" / "v3" / "entity_diff.py")
ed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ed)

OLD = """camera.cam_east|East|x|ok
camera.cam_north|North|x|ok
light.hall|Hall|x|ok
sensor.iphone_battery|Phone|x|ok
switch.a_door|A|x|ok
switch.b_door|B|x|ok
weather.home|Home|x|ok
sensor.kept|Kept|x|ok
"""
FRESH = """# fresh
camera.out_door_cam_east
camera.out_door_cam_south
light.hall_hall
sensor.ipad_battery
switch.door
weather.home_2
sensor.kept
"""
DASH = """views: []
x: [camera.cam_east, camera.cam_north, light.hall, sensor.iphone_battery, switch.a_door, switch.b_door,
    weather.home, sensor.kept, light.turn_on, ghost.thing]
"""


class EntityDiff(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        (self.root / "docs/live").mkdir(parents=True)
        (self.root / "docs/live/states_export_2026-09-05.txt").write_text(OLD)
        (self.root / "docs/live/entity_ids_2026-11-29.txt").write_text(FRESH)
        for rel in ed.DASHBOARDS:
            p = self.root / rel
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(DASH)
        self.r = ed.analyse(self.root)
        self.by = {x["id"]: x for x in self.r["stale"]}

    def tearDown(self):
        self.tmp.cleanup()

    def test_counts(self):
        self.assertEqual(self.r["referenced"], 8)             # service names and non-entities excluded
        self.assertEqual(self.r["present"], 1)                # sensor.kept
        self.assertEqual(len(self.r["stale"]), 7)

    def test_a_prefix_rename_is_suggested_with_its_evidence(self):
        x = self.by["camera.cam_east"]
        self.assertEqual((x["suggestion"], x["kind"]), ("camera.out_door_cam_east", "prefix"))
        self.assertTrue(x["sensitive"])

    def test_a_numbered_suffix_is_suggested(self):
        self.assertEqual(self.by["weather.home"]["suggestion"], "weather.home_2")

    def test_two_stale_ids_pointing_at_one_replacement_collide(self):
        self.assertEqual(self.by["switch.a_door"]["suggestion"], "switch.door")
        self.assertTrue(self.by["switch.a_door"]["collision"] and self.by["switch.b_door"]["collision"])

    def test_a_name_only_match_is_never_offered(self):
        x = self.by["sensor.iphone_battery"]
        self.assertIsNone(x["suggestion"])
        self.assertEqual(x["kind"], "none")

    def test_no_counterpart_is_reported_as_none(self):
        self.assertIsNone(self.by["camera.cam_north"]["suggestion"])

    def test_a_rejected_name_only_guess_does_not_make_a_real_rename_look_like_a_collision(self):
        """The bug in the report merged in PR 38: a name-only guess that pointed at the same ID as a genuine
        rename counted toward 'collision', so the South wall camera and floodlight were wrongly flagged."""
        with tempfile.TemporaryDirectory() as t:
            root = Path(t)
            (root / "docs/live").mkdir(parents=True)
            (root / "docs/live/states_export_2026-09-05.txt").write_text(
                "camera.cam_east|East|x|ok\ncamera.out_door_cam_eas|Typo|x|ok\n")
            (root / "docs/live/entity_ids_2026-11-29.txt").write_text("camera.out_door_cam_east\n")
            for rel in ed.DASHBOARDS:
                p = root / rel
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_text("x: [camera.cam_east, camera.out_door_cam_eas]\n")
            by = {x["id"]: x for x in ed.analyse(root)["stale"]}
        real, guess = by["camera.cam_east"], by["camera.out_door_cam_eas"]
        self.assertEqual((real["suggestion"], real["kind"]), ("camera.out_door_cam_east", "prefix"))
        self.assertFalse(real["collision"])
        self.assertIsNone(guess["suggestion"])
        self.assertEqual(guess["closest"], "camera.out_door_cam_east")   # kept only as the closest name
        self.assertFalse(guess["collision"])

    def test_the_report_is_written_and_names_every_stale_id(self):
        text = ed.render(self.r)
        for e in self.by:
            self.assertIn(f"`{e}`", text)
        self.assertIn("not proof", text)


if __name__ == "__main__":
    unittest.main()
