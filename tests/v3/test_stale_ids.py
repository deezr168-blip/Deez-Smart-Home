"""TASK-037: entity IDs the Green renamed or dropped (owner decisions, 29/11/26).  DEVELOPMENT ONLY.

The Green's entity list (docs/live/entity_ids_2026-11-29.txt) showed 73 IDs the V3 dashboards used that
the Green no longer has. The owner chose: apply the 28 renames (manifest `entity_renames`), draw the
rest as No data (src/casaray_v3/absent_entities.yaml), draw the North wall camera as "No camera entity".

    python3 -m unittest discover -s tests/v3 -v

No network, no Home Assistant: these check the sources and the generated YAML.
"""
import copy
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "v3"))

import build_dashboard as B  # noqa: E402
import components as C  # noqa: E402
import render_check as R  # noqa: E402
import validate_dashboard as V  # noqa: E402

MAN = B.load_yaml(B.SRC / "manifest.yaml")
REN = MAN["entity_renames"]
ABSENT = B.load_yaml(B.SRC / "absent_entities.yaml")["entities"]
FRESH = {l.strip() for l in sorted((ROOT / "docs/live").glob("entity_ids_*.txt"))[-1].read_text(encoding="utf-8").splitlines()
         if l.strip() and not l.startswith("#")}
# IDs confirmed gone after that export (src/casaray_v3/entity_removals_<date>.txt, read by build_dashboard.load_export)
FRESH -= {e for e, row in B.load_export(ROOT / "docs/live/states_export_2026-09-05.txt").items()
          if row["availability"] == "absent"}
OLD = {l.split("|")[0] for l in (ROOT / "docs/live/states_export_2026-09-05.txt").read_text(encoding="utf-8").splitlines()
       if "|" in l}
EN = {"en": B.load_yaml(B.SRC / "i18n" / "en.yaml")}
LOCALES = [x["code"] for x in MAN["locales"]]


def ctx():
    c = B.Ctx({"code": "en"}, EN, {}, "casaray-v3")
    c.absent = dict(ABSENT)          # an instance attribute: no global state is touched
    return c


def dash(code="en"):
    loc = next(x for x in MAN["locales"] if x["code"] == code)
    return B.load_yaml(ROOT / loc["output"])


class Sources(unittest.TestCase):
    def test_there_are_33_renames_and_41_dropped_ids(self):
        self.assertEqual((len(REN), len(ABSENT)), (33, 41))

    def test_every_rename_goes_from_an_id_the_green_dropped_to_one_it_has(self):
        for old, new in REN.items():
            self.assertIn(old, OLD, old)             # V2 knew it
            self.assertNotIn(old, FRESH, old)        # the Green no longer has it
            self.assertIn(new, FRESH, new)           # the Green has the new one
            self.assertEqual(old.split(".")[0], new.split(".")[0], (old, new))   # a rename never changes the domain

    def test_no_rename_chains_and_no_two_renames_share_a_target(self):
        self.assertEqual(set(REN) & set(REN.values()), set())
        self.assertEqual(len(set(REN.values())), len(REN), "two old IDs renamed to one new ID cannot both be right")

    def test_the_dropped_list_holds_only_ids_the_green_does_not_have(self):
        self.assertEqual(sorted(e for e in ABSENT if e in FRESH), [])
        self.assertEqual(sorted(e for e in ABSENT if e in REN), [], "an ID is renamed or dropped, not both")
        for e, v in ABSENT.items():
            self.assertTrue(v.get("label"), e)

    def test_nothing_that_controls_a_house_is_renamed_onto_a_protected_class(self):
        # a rename must not turn a read-only reading into a protected switch, or the other way about
        for old, new in REN.items():
            if old.startswith("switch."):
                self.assertEqual(V.protected_switch(old), V.protected_switch(new), (old, new))


class RenameEntities(unittest.TestCase):
    def test_whole_tokens_only(self):
        ren = {"light.dining": "light.dining_dining", "sensor.x_battery": "sensor.x_battery_2"}
        self.assertEqual(B.rename_entities("light.dining", ren), "light.dining_dining")
        self.assertEqual(B.rename_entities("light.dining_room", ren), "light.dining_room")   # a longer ID is another entity
        self.assertEqual(B.rename_entities("sensor.x_battery_2", ren), "sensor.x_battery_2")  # no double rename
        self.assertEqual(B.rename_entities("{{ states('light.dining') }}/{{ states('sensor.x_battery') }}", ren),
                         "{{ states('light.dining_dining') }}/{{ states('sensor.x_battery_2') }}")
        self.assertEqual(B.rename_entities({"a": ["light.dining", {"b": "light.dining"}], "n": 3}, ren),
                         {"a": ["light.dining_dining", {"b": "light.dining_dining"}], "n": 3})

    def test_an_empty_map_changes_nothing(self):
        node = {"a": "light.dining"}
        self.assertIs(B.rename_entities(node, {}), node)

    def test_no_view_in_any_locale_still_names_an_old_id(self):
        old = set(REN)
        for code in LOCALES:
            text = re.sub(r"<!-- absent: [a-z_.0-9]+ -->", "", yaml_text(code))
            self.assertEqual(sorted(e for e in B.entities_in(text) if e in old), [], code)

    def test_the_renamed_ids_are_used_by_their_new_names(self):
        text = yaml_text("en")
        for new in REN.values():
            self.assertIn(new, text, new)


def yaml_text(code):
    loc = next(x for x in MAN["locales"] if x["code"] == code)
    return (ROOT / loc["output"]).read_text(encoding="utf-8")


class AbsentCards(unittest.TestCase):
    def test_a_tile_for_a_dropped_entity_is_one_static_no_data_card(self):
        c = ctx()
        for make in (lambda e: C.readonly_tile(c, e, None, 6), lambda e: C.sensor_tile(c, e, None, 6),
                     lambda e: C.light_tile(c, e, None, 6), lambda e: C.control_tile(c, e, None, 6),
                     lambda e: C.person_tile(c, e)):
            e = "sensor.living_room_ringring_battery"
            card = make(e)
            self.assertEqual(card["type"], "markdown")
            body = card["content"]
            self.assertIn("**No data**", body)
            self.assertIn("<!-- absent: " + e + " -->", body)
            # nothing is claimed and no entity is named outside the comment: no state, number or template
            visible = re.sub(r"<!-- absent: [a-z_.0-9]+ -->", "", body)
            self.assertEqual(B.entities_in(visible), set())
            self.assertNotIn("{{", visible)
            self.assertNotIn("{%", visible)
            for word in ("Closed", "Open", "Online", "Offline", "Clear", "Normal", "%"):
                self.assertNotIn(word, visible, word)
            self.assertNotIn("entity", card)
            self.assertNotIn("visibility", card)

    def test_a_camera_slot_says_there_is_no_stream(self):
        c = ctx()
        e = "camera.tapo_c425_north_wall_hd_stream_direct"
        card = C.camera_card(c, e, "room.north_wall", columns=12, rows=4, full_screen="more-info")
        self.assertEqual(card["type"], "markdown")
        self.assertIn("North wall", card["content"])
        self.assertIn(EN["en"]["cam.no_stream"], card["content"])
        self.assertEqual(card["grid_options"]["columns"], 12)
        self.assertEqual(card["grid_options"]["rows"], 4)

    def test_an_entity_the_green_has_is_still_a_real_tile(self):
        c = ctx()
        t = C.readonly_tile(c, "sensor.front_door_battery", None, 6)
        self.assertEqual((t["type"], t["entity"]), ("tile", "sensor.front_door_battery"))

    def test_the_slot_keeps_its_place_in_the_migration_accounting(self):
        c = ctx()
        e = "sensor.living_room_ringring_battery"
        C.sensor_tile(c, e, None, 6)
        self.assertIn(e, c.used)

    def test_history_leaves_a_dropped_entity_out_and_a_fully_dropped_graph_is_no_data(self):
        c = ctx()
        g = C.history(c, ["binary_sensor.f_contact_sensor_door", "binary_sensor.b_contact_sensor_door"], 24, 3)
        self.assertEqual([x["entity"] for x in g["entities"]], ["binary_sensor.b_contact_sensor_door"])
        none = C.history(c, ["binary_sensor.f_contact_sensor_door", "binary_sensor.m_contact_sensor_door"], 24, 3)
        self.assertEqual(none["type"], "markdown")
        self.assertIn("**No data**", none["content"])

    def test_a_dropped_siren_is_a_no_data_card_of_the_v2_tiles_size(self):
        c = ctx()
        v2 = yaml_load_v2()
        c.v2_views = {v["path"]: v for v in v2["views"]}
        c.rewrite = lambda n: n
        cards = C.v2_verbatim(c, "security", ["siren.tapo_h200", "siren.tapo_c425_north_wall_siren"])
        self.assertEqual(cards[0]["type"], "tile")                       # a siren the Green has: the V2 tile, byte for byte
        self.assertEqual(cards[1]["type"], "markdown")                   # the one it dropped: No data
        self.assertEqual(cards[1]["grid_options"], cards[0]["grid_options"])


def yaml_load_v2():
    import yaml
    return yaml.safe_load((ROOT / MAN["baseline"]["file"]).read_text(encoding="utf-8"))


class Gates(unittest.TestCase):
    def test_the_validator_refuses_a_native_card_for_a_dropped_entity(self):
        d = dash("en")
        export = B.load_export(ROOT / MAN["entity_authority"])
        gone = lambda e: export.get(e, {}).get("availability") == "absent"
        # native views and the pages with no V2 equivalent (`new_views`, PR 21): both are covered by the gate
        native = [v for v in d["views"] if v["path"] in set(MAN["native"]) | set(MAN.get("new_views") or [])]
        self.assertEqual(sorted({e for v in native for e in V.card_entities(v) if gone(e)}), [])   # the real build is clean
        bad = copy.deepcopy(native[0])
        bad["sections"][-1]["cards"].append({"type": "tile", "entity": "person.raymond_du"})
        self.assertEqual(sorted(e for e in V.card_entities(bad) if gone(e)), ["person.raymond_du"])
        cond = copy.deepcopy(native[0])
        cond["sections"][-1]["cards"].append({"type": "markdown", "content": "x", "visibility": [
            {"condition": "state", "entity": "camera.tapo_c425_north_wall_hd_stream_direct", "state": "idle"}]})
        self.assertEqual(sorted(e for e in V.card_entities(cond) if gone(e)),
                         ["camera.tapo_c425_north_wall_hd_stream_direct"])

    def test_the_weather_page_names_the_renamed_weather_entity(self):
        """PR 21's Weather page was written against weather.forecast_home, which the Green renamed. The gate
        only helps if it looks at pages with no V2 equivalent too: this one is in new_views, not native."""
        self.assertIn("weather", MAN.get("new_views") or [])
        for code in LOCALES:
            weather = next(v for v in dash(code)["views"] if v["path"] == "weather")
            ents = V.card_entities(weather)
            self.assertIn("weather.forecast_home_2", ents, code)
            self.assertNotIn("weather.forecast_home", ents, code)

    def test_a_template_that_reads_a_dropped_entity_is_not_a_card(self):
        # states() of an entity the Green does not have reads 'unknown', which a template draws honestly
        node = {"type": "markdown", "content": "{{ states('person.raymond_du') }}"}
        self.assertEqual(V.card_entities(node), set())

    def test_the_absent_note_is_stripped_before_the_old_id_check(self):
        self.assertEqual(V.ABSENT_NOTE.sub("", "a <!-- absent: sensor.x_y --> b"), "a  b")

    def test_every_bulb_relay_and_power_strip_socket_is_protected_under_both_ids(self):
        for e in ("switch.bedroomlight_switch_1", "switch.rays_room_bedroomlight_switch",
                  "switch.dinning_light_switch_1", "switch.dining_room_dinning_light_switch",
                  "switch.genio_power_board_with_usb_livingroom_socket_1", "switch.living_room_channel_1_socket",
                  "switch.master_bedroom_power_point_socket_1", "switch.parents_room_channel_1_socket"):
            self.assertTrue(V.protected_switch(e), e)

    def test_no_dashboard_has_a_tile_for_a_protected_switch_that_acts(self):
        for code in LOCALES:
            for v in dash(code)["views"]:
                if v["path"] not in MAN["native"]:
                    continue
                for card in V.walk_cards(v):
                    if card.get("type") == "tile" and V.protected_switch(card.get("entity", "")):
                        self.assertFalse(V.acting(card), (code, v["path"], card["entity"]))


class RenderFixture(unittest.TestCase):
    def test_a_renamed_entity_answers_as_it_did_under_its_old_id(self):
        old_fixture = R.json.loads((ROOT / "docs/live/fixture_states.json").read_text(encoding="utf-8"))
        now = R.load_fixture()
        for old, new in REN.items():
            if old in old_fixture:
                self.assertEqual(now[new], old_fixture[old], (old, new))

    def test_a_camera_pair_shows_one_card_under_the_new_ids(self):
        # both visibility twins hide when the fixture lacks the ID: the 48-cell hole the first build had
        states = R.scenarios()["normal"][0]
        for e in ("camera.out_door_tapo_c420_east_wall_hd_stream_direct", "camera.dining_room_smart_pet_feeder"):
            self.assertIn(e, states)


if __name__ == "__main__":
    unittest.main()
