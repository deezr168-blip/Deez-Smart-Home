"""V3-048: the room comfort card (Temperature & Humidity Card, installed via HACS).
DEVELOPMENT ONLY.

    python3 -m unittest discover -s tests/v3 -v

Checks that the generated Home Command uses the card only where V3-048 put it, with
verified sensors and every state label in each language. No network, no Home Assistant.
"""
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "v3"))

import build_dashboard as B  # noqa: E402
import components as C  # noqa: E402

EXPECTED = {
    "living-room": ("sensor.living_room_living_hue_hue_sensor_temperature", None),
    "parents-room": ("sensor.bedroom_motion_sensor_temperature", "sensor.bedroom_motion_sensor_humidity"),
    "dining": ("sensor.living_room_living_room_temperature", None),
}
DIST = {
    "en": ROOT / "dashboards" / "casaray_v3.yaml",
    "yue": ROOT / "dashboards" / "casaray_v3" / "dist" / "casaray_v3_yue.yaml",
    "km": ROOT / "dashboards" / "casaray_v3" / "dist" / "casaray_v3_km.yaml",
    "zh-Hans": ROOT / "dashboards" / "casaray_v3" / "dist" / "casaray_v3_zh-hans.yaml",
}


def walk(node):
    if isinstance(node, dict):
        yield node
        for v in node.values():
            yield from walk(v)
    elif isinstance(node, list):
        for v in node:
            yield from walk(v)


class Generated(unittest.TestCase):
    def test_card_only_on_v3_048_rooms(self):
        for lang, path in DIST.items():
            dash = B.load_yaml(path)
            found = {}
            for view in dash["views"]:
                for node in walk(view):
                    if node.get("type") == C.COMFORT:
                        found.setdefault(view["path"], []).append(node)
            self.assertEqual(set(found), set(EXPECTED), lang)
            for path_, cards in found.items():
                self.assertEqual(len(cards), 1, (lang, path_))
                card = cards[0]
                temp, hum = EXPECTED[path_]
                self.assertEqual(card["temperature_entity"], temp, (lang, path_))
                self.assertEqual(card.get("humidity_entity"), hum, (lang, path_))
                self.assertTrue(all(str(card.get(k, "")).strip() for k in C.COMFORT_LABELS), (lang, path_))
                self.assertTrue(str(card.get("title", "")).strip(), (lang, path_))

    def test_old_temperature_tiles_gone(self):
        dash = B.load_yaml(DIST["en"])
        for view in dash["views"]:
            if view["path"] not in EXPECTED:
                continue
            temp, hum = EXPECTED[view["path"]]
            tiles = [n for n in walk(view) if n.get("type") == "tile" and n.get("entity") in (temp, hum)]
            self.assertEqual(tiles, [], view["path"])


if __name__ == "__main__":
    unittest.main()
