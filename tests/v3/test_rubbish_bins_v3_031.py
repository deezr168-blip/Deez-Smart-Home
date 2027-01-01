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

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "v3"))

import build_dashboard as B  # noqa: E402
import datetime as dt  # noqa: E402
import render_check as R  # noqa: E402
import validate_dashboard as V  # noqa: E402

MAN = B.load_yaml(B.SRC / "manifest.yaml")
LOCS = {l["code"]: l for l in MAN["locales"]}
BINS = ["sensor.waste_collection_schedule_bin_garbage", "sensor.waste_collection_schedule_bin_recycling",
        "sensor.waste_collection_schedule_bin_garden", "sensor.waste_collection_schedule_bin_street_sweep"]


class Authority(unittest.TestCase):
    def test_the_four_bins_are_owner_confirmed_and_not_in_the_export(self):
        raw = B.read_rows(ROOT / MAN["entity_authority"])        # the 05/09 export as written
        base = B.load_export(ROOT / MAN["entity_authority"])     # merged with the fresh list (30/11)
        full = B.load_authority(MAN)
        for e in BINS:
            self.assertNotIn(e, raw, e)
            self.assertEqual(full[e]["source"], MAN["entity_supplements"][0])
            # the fresh list only knows the ID exists ("n/a"); the supplement adds its name and state
            self.assertEqual(full[e]["availability"], "ok", e)
            if e in base:
                self.assertEqual(base[e]["availability"], "n/a", e)
        self.assertTrue(set(BINS) <= set(full))
        for e in base:   # no export row is restated or changed (a later supplement adds its own rows)
            if e not in BINS and full[e].get("source") not in MAN["entity_supplements"][1:]:
                self.assertEqual(full[e], base[e], e)

    def test_reading_a_supplement_does_not_pull_in_the_fresh_list(self):
        """The fresh list sits in the same folder as the supplement. Reading the supplement as an export
        once merged all of it in, so the supplement looked like it repeated hundreds of IDs."""
        rows = B.read_rows(ROOT / MAN["entity_supplements"][0])
        self.assertEqual(sorted(rows), sorted(BINS))

    def test_a_supplement_may_restate_an_id_only_the_fresh_list_has(self):
        d = tempfile.TemporaryDirectory()
        self.addCleanup(d.cleanup)
        f = Path(d.name) / "sup.txt"
        f.write_text("# IDs: x\n# States: y\n" + BINS[0] + "|Garbage bin|-|ok\n", encoding="utf-8")
        full = B.load_authority(dict(MAN, entity_supplements=[str(f)]))
        self.assertEqual((full[BINS[0]]["name"], full[BINS[0]]["availability"]), ("Garbage bin", "ok"))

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


def page(code="en"):
    d = B.load_yaml(ROOT / LOCS[code]["output"])
    return next(v for v in d["views"] if v["path"] == "rubbish-collection")


def bin_cards(code="en"):
    return [c for s in page(code)["sections"] for c in s.get("cards", [])
            if c.get("type") == "markdown" and "strftime('%d/%m/%y')" in c.get("content", "") and "waste_collection_schedule_bin_" in c.get("content", "")]


def say(code, key):
    return V.loc_t(LOCS[code], key)


# the live states read through the connector on 29/11/26 (a Sunday), recycling
# still on the sensor's default wording
LIVE = {BINS[0]: "2026-12-03", BINS[1]: "Recycling in 11 days", BINS[2]: "2026-12-03", BINS[3]: "2026-12-08"}
SUNDAY = dt.datetime(2026, 11, 29, 10, 44)


def render(card, states, now=SUNDAY):
    env = R.env_for(states, {})
    env.globals["now"] = lambda: now
    return env.from_string(card["content"]).render()


class Page(unittest.TestCase):
    def test_four_bins_in_order_under_the_preview_note_in_every_locale(self):
        for code in LOCS:
            band = next(s for s in page(code)["sections"]
                        if s["cards"] and s["cards"][0].get("heading") == say(code, "h.rubbish_collection"))
            cards = band["cards"][1:]
            self.assertIn(say(code, "rubbish.preview"), cards[0]["content"], code)
            self.assertEqual(cards[0]["grid_options"]["columns"], "full")
            bins = cards[1:]
            self.assertEqual([next(e for e in BINS if e in c["content"]) for c in bins], BINS, code)
            self.assertEqual({c["grid_options"]["columns"] for c in bins}, {6})   # four across on the wall, two on a phone
            self.assertEqual(band["column_span"], 2)

    def test_the_page_reads_only_the_four_bins(self):
        for code in LOCS:
            self.assertEqual(set(B.entities_in(page(code))), set(BINS), code)

    def test_not_connected_wording_is_gone_and_the_caveat_is_there(self):
        for code in ("en", "yue", "km"):
            text = str(page(code))
            self.assertNotIn("not connected", text)
            self.assertIn(say(code, "rubbish.caveat"), text, code)

    def test_dates_are_dd_mm_yy(self):
        for c in bin_cards():
            self.assertIn("strftime('%d/%m/%y')", c["content"])
            self.assertNotIn("%Y", c["content"].replace("%Y-%m-%d", ""))


class Calendar(unittest.TestCase):
    def card(self, code="en"):
        return next(c for s in page(code)["sections"] for c in s.get("cards", [])
                    if c.get("type") == "markdown" and "ns.dates" in c.get("content", ""))

    def test_two_months_and_multiple_bins_on_same_date(self):
        now = dt.datetime(2026, 12, 20, 12)
        out = render(self.card(), {BINS[0]: "2026-12-24", BINS[1]: "2026-12-24",
                                   BINS[2]: "2026-12-31", BINS[3]: "2027-01-12"}, now)
        self.assertIn("**12/2026**", out)
        self.assertIn("**01/2027**", out)
        self.assertIn("**24**<br>🔴<br>🟡", out)
        self.assertIn("31<br>🟢", out)
        self.assertIn("12<br>🟦", out)
        self.assertIn("**20** •", out)

    def test_invalid_and_stale_states_not_marked(self):
        now = dt.datetime(2026, 12, 20, 12)
        out = render(self.card(), {BINS[0]: "2026-12-19", BINS[1]: "Recycling in 4 days",
                                   BINS[2]: "unavailable", BINS[3]: "unknown"}, now)
        self.assertIn("**No data:** Garbage, Recycling, Garden, Street sweep", out)
        self.assertNotIn("<br>", out)

    def test_calendar_renders_in_every_locale(self):
        for code in LOCS:
            card = self.card(code)
            out = render(card, LIVE)
            self.assertIn(say(code, "rubbish.calendar"), out)
            self.assertIn(say(code, "rubbish.calendar_note"), out)
            self.assertIn("**11/2026**", out)
            self.assertIn("**12/2026**", out)


class Render(unittest.TestCase):
    def test_the_live_states_of_29_11(self):
        out = [render(c, LIVE) for c in bin_cards()]
        self.assertEqual(out, ["**Garbage**<br>Thu 03/12/26 · in 4 days",
                               "**Recycling**<br>No data",          # the sensor's own wording is not a date
                               "**Garden**<br>Thu 03/12/26 · in 4 days",
                               "**Street sweep**<br>Tue 08/12/26 · in 9 days"])

    def test_today_and_tomorrow(self):
        c = bin_cards()[0]
        self.assertEqual(render(c, {BINS[0]: "2026-11-29"}), "**Garbage**<br>Sun 29/11/26 · Today")
        self.assertEqual(render(c, {BINS[0]: "2026-11-30"}), "**Garbage**<br>Mon 30/11/26 · Tomorrow")

    def test_nothing_reassuring_without_a_date(self):
        c = bin_cards()[0]
        for st in ("unavailable", "unknown", "", "2026", "1764374400", "2026-11-28", "Waste in 4 days", "2026/12/03",
                   # parsable as a date, but not the YYYY-MM-DD the sensor's template writes: the
                   # shape guard refuses it. (Home Assistant also reads a bare number as a UNIX
                   # timestamp; the offline renderer does not model that, the guard covers it.)
                   "20261203"):
            self.assertEqual(render(c, {BINS[0]: st}), "**Garbage**<br>No data", st)

    def test_cantonese_and_khmer(self):
        yue = [render(c, LIVE) for c in bin_cards("yue")]
        self.assertEqual(yue[0], "**一般垃圾**<br>星期四 03/12/26 · 4 日後")
        self.assertEqual(yue[1], "**回收**<br>冇數據")
        km = [render(c, LIVE) for c in bin_cards("km")]
        self.assertEqual(km[3], "**បោសសម្អាតផ្លូវ**<br>អង្គារ 08/12/26 · 9 ថ្ងៃទៀត")

    def test_never_starts_with_four_spaces(self):
        for code in LOCS:
            for c in bin_cards(code):
                for st in (LIVE, {}):
                    self.assertFalse(render(c, st).startswith("    "), code)


if __name__ == "__main__":
    unittest.main()
