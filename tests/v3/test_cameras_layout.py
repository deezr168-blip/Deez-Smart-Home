"""V3-014: camera slots and bands that pack with visibility applied (the top
bar's tests moved to test_topbar_v3_024.py).  DEVELOPMENT ONLY.

V3-030: the Offline card also covers `unknown`, where it says "State
unknown" instead (ported from PR #25).

    python3 -m unittest discover -s tests/v3 -v

No network, no Home Assistant: these check the generated YAML and what its
templates say, not whether a stream plays.
"""
import copy
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "v3"))

import build_dashboard as B  # noqa: E402
import ha_layout as L  # noqa: E402
import render_check as R  # noqa: E402
import validate_dashboard as V  # noqa: E402

MAN = B.load_yaml(B.SRC / "manifest.yaml")
CAMS = ["camera.front_door_live_view", "camera.tapo_c425_north_wall_hd_stream_direct",
        "camera.out_door_tapo_c420_east_wall_hd_stream_direct", "camera.out_door_tapo_c420_south_wall_hd_stream_direct",
        "camera.tapo_c200_stockroom_hd_stream_direct", "camera.dining_room_smart_pet_feeder"]
# The North wall has no camera entity on the Green (docs/live/entity_ids_2026-11-29.txt, owner decision 29/11):
# its slot is one static No data card that names no entity, so it is not a picture and has no visibility pair.
NORTH = "camera.tapo_c425_north_wall_hd_stream_direct"
LIVE = [e for e in CAMS if e != NORTH]


def view(path, code="en"):
    loc = next(x for x in MAN["locales"] if x["code"] == code)
    return next(v for v in B.load_yaml(ROOT / loc["output"])["views"] if v["path"] == path)


def cards(v, kind=None):
    return [c for s in v["sections"] for c in s.get("cards", []) if kind is None or c.get("type") == kind]


def grid_section(v):
    return next(s for s in v["sections"] if any(c.get("type") == "picture-entity" for c in s["cards"]))


class CameraSlots(unittest.TestCase):
    states = R.scenarios()["normal"][0]

    def test_front_door_first_and_no_camera_remapped(self):
        pics = [c["entity"] for c in cards(view("cameras"), "picture-entity")]
        self.assertEqual(pics, LIVE)
        for code in [x["code"] for x in MAN["locales"]]:
            sec = grid_section(view("cameras", code))
            slot = [c for c in sec["cards"] if c["type"] == "markdown" and "<!-- absent: " + NORTH + " -->" in c["content"]]
            self.assertEqual(len(slot), 1, code)
            self.assertNotIn("visibility", slot[0], code)   # always shown: there is nothing to switch between
            self.assertEqual(L.effective(slot[0]), (12, 4), code)
            self.assertIn("<!-- absent: " + NORTH + " -->", slot[0]["content"], code)
            self.assertEqual(slot[0]["content"].count("\n"), 2, code)   # the name and No data, the no-stream line, the note
            # second in the grid, as on V2: right after the front door's pair
            first = next(i for i, c in enumerate(sec["cards"]) if c["type"] == "picture-entity")
            self.assertEqual(sec["cards"].index(slot[0]), first + 2, code)

    def test_every_slot_is_a_picture_and_an_offline_card_of_one_size(self):
        for path in ("cameras", "home"):
            sec = grid_section(view(path))
            pics = [c for c in sec["cards"] if c["type"] == "picture-entity"]
            for pic in pics:
                e = pic["entity"]
                i = sec["cards"].index(pic)
                twin = sec["cards"][i + 1]
                self.assertEqual(twin["type"], "markdown", e)
                self.assertEqual(pic["visibility"], [{"condition": "state", "entity": e,
                                                      "state_not": ["unavailable", "unknown"]}])
                self.assertEqual(twin["visibility"], [{"condition": "state", "entity": e,
                                                       "state": ["unavailable", "unknown"]}])
                self.assertEqual(L.effective(pic), L.effective(twin), e)

    def test_exactly_one_of_each_pair_shows(self):
        sec = grid_section(view("cameras"))
        for st in ("idle", "streaming", "unknown", "unavailable"):
            shown = [c for c in sec["cards"] if c["type"] in ("picture-entity", "markdown")
                     and c.get("visibility") and L.visible(c, {e: st for e in CAMS})]
            self.assertEqual(len(shown), len(LIVE), st)   # one of each live pair; the North wall's card has no pair
        idle = {e: "idle" for e in CAMS}
        self.assertTrue(all(c["type"] == "picture-entity" for c in sec["cards"]
                            if c.get("visibility") and L.visible(c, idle)), "an idle camera is available")
        for st in ("unavailable", "unknown"):
            dark = {e: st for e in CAMS}
            self.assertTrue(all(c["type"] == "markdown" for c in sec["cards"]
                                if c.get("visibility") and L.visible(c, dark)), f"a {st} camera shows words")
        # A camera entity that does not exist (V3-030, both frontend behaviours,
        # ha_layout.visible): frontend 20260826.7 reads it as `unknown`, so the
        # slot shows words; the newer frontend seen on the Green on 20/11/26
        # sends the condition to Core, which errors, so BOTH cards hide and the
        # slot vanishes. Then Camera health below still names the camera.
        shown = [c for c in sec["cards"] if c.get("visibility") and L.visible(c, {}, missing="unknown")]
        self.assertEqual(len(shown), len(LIVE))
        self.assertTrue(all(c["type"] == "markdown" for c in shown))
        self.assertEqual([c for c in sec["cards"] if c.get("visibility") and L.visible(c, {}, missing="hide")], [])
        E = "camera.tapo_c200_stockroom_hd_stream_direct"
        gone = {k: v for k, v in self.states.items() if k != E}
        health = "\n".join(R.render_view(view("cameras"), gone, {}))
        self.assertRegex(health, r"Stockroom — \*\*State unknown\*\*")

    def test_unknown_camera_says_state_unknown_not_offline(self):
        """V3-030: offline and unknown are different states with different
        words (V3 rule: four camera states, never colour alone)."""
        E = "camera.tapo_c200_stockroom_hd_stream_direct"
        for code, word, wrong in (("en", "State unknown", "Offline"), ("yue", "狀態未知", "離線"),
                                  ("zh-Hans", "状态未知", "离线"), ("km", "មិនដឹងស្ថានភាព", "ដាច់បណ្ដាញ")):
            twin = next(c for c in grid_section(view("cameras", code))["cards"]
                        if c["type"] == "markdown" and c.get("visibility") and E in str(c["visibility"]))
            out = R.env_for(dict(self.states, **{E: "unknown"}), {}).from_string(twin["content"]).render()
            self.assertIn("· **" + word + "**", out, code)
            self.assertNotIn(wrong, out, code)
            out = R.env_for(dict(self.states, **{E: "unavailable"}), {}).from_string(twin["content"]).render()
            self.assertIn("· **" + wrong + "**", out, code)

    def test_a_tap_opens_the_native_live_view(self):
        for path in ("cameras", "home"):
            for pic in cards(view(path), "picture-entity"):
                self.assertEqual(pic["tap_action"], {"action": "more-info"}, pic["entity"])
                self.assertEqual(pic["hold_action"], {"action": "none"})

    def test_the_v2_camera_pages_stay_one_tap_away(self):
        targets = {n.split("/")[2] for n in V.nav_paths(view("cameras"))}
        for p in ("camera-front-door", "camera-north-wall", "camera-east-wall", "camera-south-wall",
                  "camera-stockroom", "camera-pet-feeder"):
            self.assertIn(p, targets)

    def test_offline_card_says_offline_and_what_the_battery_says(self):
        s = dict(self.states, **{"camera.out_door_tapo_c420_east_wall_hd_stream_direct": "unavailable",
                                 "sensor.tapo_camera_bcca_battery": "100"})
        out = "\n".join(R.render_view(view("cameras"), s, {}))
        self.assertIn("**East wall** · **Offline**\nNo stream from Home Assistant · Battery 100%", out)
        out = "\n".join(R.render_view(view("cameras"), R.scenarios()["dark"][0], {}))
        self.assertIn("**East wall** · **Offline**\nNo stream from Home Assistant · No battery reading", out)
        self.assertIn("**Stockroom** · **Offline**\nNo stream from Home Assistant", out)
        self.assertNotIn("Battery 0%", out)

    def test_privacy_tiles_are_named_and_read_only(self):
        tiles = [c for c in cards(view("cameras"), "tile") if c["entity"].startswith("switch.")]
        self.assertEqual(len(tiles), 5)   # the North wall's privacy switch is not on the Green: a No data card
        self.assertTrue([c for c in cards(view("cameras"), "markdown")
                         if "<!-- absent: switch.tapo_c425_north_wall_privacy -->" in c["content"]])
        for t in tiles:
            self.assertTrue(t.get("name"), t["entity"])
            self.assertLess(len(t["name"]), 30, t["name"])
            self.assertEqual(V.C.effective_tile_actions(t)[1], "none", t["entity"])


# The V3-014 compact top bar (six icon-only buttons) was superseded for the
# release preview by one shared, named top bar on every native view (V3-024):
# see test_topbar_v3_024.py, which also proves the gate rejects the icon-only bar.


class BandsWithVisibility(unittest.TestCase):
    def test_cameras_passes_every_band_rule(self):
        spec = B.load_yaml(B.SRC / "views" / "cameras.yaml")
        self.assertEqual(spec.get("band_grid"), 24)
        self.assertEqual(V.band_problems(view("cameras"), spec), ([], [], []))

    def test_a_twin_of_another_size_is_caught(self):
        spec = B.load_yaml(B.SRC / "views" / "cameras.yaml")
        v = copy.deepcopy(view("cameras"))
        twin = next(c for c in grid_section(v)["cards"] if c["type"] == "markdown" and c.get("visibility"))
        twin["grid_options"]["columns"] = 6
        self.assertTrue(V.band_problems(v, spec)[1], "a half-size Offline card went unseen")


if __name__ == "__main__":
    unittest.main()
