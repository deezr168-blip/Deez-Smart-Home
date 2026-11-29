"""V3-031: the bin schedule on the Rubbish Collection page, as a preview.
DEVELOPMENT ONLY.

    python3 -m unittest discover -s tests/v3 -v

The owner set up Waste Collection Schedule (Greater Dandenong City Council
source) on 29/11/26; its four sensors were confirmed from the owner's Entities
list and read live through the read-only connector. They postdate the 05/09
states export, so they enter the entity authority through a dated,
owner-confirmed supplement that may only ADD IDs.

Offline: nothing here proves the page renders on a device, or that the dates
match the council's Find my Bin Day. The page says it is a preview until the
owner checks that.
"""
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "v3"))

import build_dashboard as B  # noqa: E402

MAN = B.load_yaml(B.SRC / "manifest.yaml")
BINS = ["sensor.waste_collection_schedule_bin_garbage", "sensor.waste_collection_schedule_bin_recycling",
        "sensor.waste_collection_schedule_bin_garden", "sensor.waste_collection_schedule_bin_street_sweep"]


class Authority(unittest.TestCase):
    def test_the_four_bins_are_owner_confirmed_and_not_in_the_export(self):
        base = B.load_export(ROOT / MAN["entity_authority"])
        full = B.load_authority(MAN)
        for e in BINS:
            self.assertNotIn(e, base, e)
            self.assertIn(e, full, e)
            self.assertEqual(full[e]["source"], MAN["entity_supplements"][0])
        self.assertEqual(set(full) - set(base), set(BINS), "the supplement adds exactly the four bins")
        for e in base:   # no export row is restated or changed
            self.assertEqual(full[e], base[e], e)

    def supplement(self, text):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        f = Path(d.name) / "sup.txt"
        f.write_text(text, encoding="utf-8")
        man = dict(MAN, entity_supplements=[str(f)])
        return man

    def test_a_supplement_may_not_restate_an_export_id(self):
        man = self.supplement("# IDs: x\n# States: y\nweather.forecast_home|Forecast Home|-|ok\n")
        with self.assertRaises(SystemExit) as cm:
            B.load_authority(man)
        self.assertIn("repeats IDs already in the export", str(cm.exception))

    def test_a_supplement_must_say_where_its_ids_came_from(self):
        man = self.supplement("sensor.made_up|Made up|-|ok\n")
        with self.assertRaises(SystemExit) as cm:
            B.load_authority(man)
        self.assertIn("does not say where", str(cm.exception))

    def test_an_empty_supplement_is_refused(self):
        man = self.supplement("# IDs: x\n# States: y\n")
        with self.assertRaises(SystemExit):
            B.load_authority(man)

    def test_without_supplements_the_authority_is_the_export(self):
        man = {k: v for k, v in MAN.items() if k != "entity_supplements"}
        self.assertEqual(B.load_authority(man), B.load_export(ROOT / MAN["entity_authority"]))

    def test_the_supplement_is_rows_and_provenance_only(self):
        """Comments and entity rows, nothing else: no URL or host of any kind."""
        text = (ROOT / MAN["entity_supplements"][0]).read_text(encoding="utf-8")
        for line in text.splitlines():
            self.assertTrue(line.startswith("# ") or line.count("|") == 3, line)
        for word in ("http", "://", "192.168.", ".local", "nabu.casa"):
            self.assertNotIn(word, text.lower(), word)


if __name__ == "__main__":
    unittest.main()
