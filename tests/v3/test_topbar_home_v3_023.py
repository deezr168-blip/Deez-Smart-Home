"""V3-023 (PR #21): the shared top bar, and Home's compaction and alignment pass.
DEVELOPMENT ONLY.

29/11/26, the Route B build merged into PR #21 (owner's choice to put the bin
schedule on PR #21's Rubbish Collection page): the build's top bar (V3-024)
and Home are kept, because Route B is the owner-approved candidate. What
PR #21 adds on top of it is tested here: the gate on every page, new pages
included; one-height geometry; the current page marked; `header_title`; and
the More boards band that links the new pages. V3-023's Home wording (the
air-con's name, the footnote inside the plugs card) is not on the build; PR
#32 (V3-030) ports that work there, so its tests were retired with it.

    python3 -m unittest discover -s tests/v3 -v

No network, no Home Assistant. Geometry is ha_layout.py's arithmetic (read
from frontend 20260826.7); wording is an offline Jinja render
(render_check.py). Neither is proof of how a device draws the card.
"""
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "v3"))

import build_dashboard as B  # noqa: E402
import components as C  # noqa: E402
import ha_layout as L  # noqa: E402
import render_check as R  # noqa: E402
import validate_dashboard as V  # noqa: E402

MAN = B.load_yaml(B.SRC / "manifest.yaml")
CODES = [x["code"] for x in MAN["locales"]]
PAGES = list(MAN["native"]) + list(MAN.get("new_views") or [])
RAIL = {p for p, _, _ in C.RAIL}
AC = "climate.bedroom_parents_room_ac"


def dash(code="en"):
    loc = next(x for x in MAN["locales"] if x["code"] == code)
    return B.load_yaml(ROOT / loc["output"])


def view(d, path):
    return next(v for v in d["views"] if v["path"] == path)


def spec(path):
    return B.load_yaml(B.SRC / "views" / f"{path}.yaml")


def catalogue(code):
    return B.load_yaml(B.SRC / "i18n" / f"{code}.yaml")


class TopBar(unittest.TestCase):
    def test_every_page_in_every_locale_passes_the_gate(self):
        for code in CODES:
            d = dash(code)
            for p in PAGES:
                self.assertEqual(V.topbar_problems(view(d, p)), [], (code, p))
    # The bars this gate must reject (V3-014's icon-only rail, 69b5164's mixed
    # heights) are proved rejected by the build's test_topbar_v3_024.py.

    def test_one_row_on_the_wall_two_on_a_phone(self):
        bar = view(dash(), "home")["sections"][0]
        sizes = [L.effective(c) for c in bar["cards"]]
        self.assertEqual(L.place(sizes, 24)[1:], (2, 0))   # one 2-row band, no holes
        self.assertEqual(L.place(sizes, 12)[1:], (4, 0))   # two of them on a phone

    def test_header_keeps_time_above_a_ddmmyy_date_and_the_marker(self):
        for code in CODES:
            head = view(dash(code), "home")["sections"][0]["cards"][0]["content"]
            self.assertLess(head.index("strftime('%H:%M')"), head.index("strftime('%d/%m/%y')"), code)
            self.assertNotIn("%Y", head, code)
            self.assertIn(catalogue(code)["app.preview_banner"], head, code)   # the build's marker (V3-024)

    def test_current_destination_is_marked_on_rail_pages_only(self):
        for code in CODES:
            d = dash(code)
            for p in PAGES:
                buttons = [c for c in view(d, p)["sections"][0]["cards"] if c["type"] == "button"]
                marked = [b for b in buttons if b.get("color") == "accent"]
                self.assertEqual(len(marked), 1 if p in RAIL else 0, (code, p))
                for b in marked:
                    self.assertEqual(b["tap_action"], {"action": "none"}, (code, p))

    def test_header_title_shortens_only_the_header(self):
        en = catalogue("en")
        page = view(dash(), "rubbish-collection")
        self.assertEqual(page["title"], en["nav.rubbish"])                       # the page keeps its name
        head = page["sections"][0]["cards"][0]["content"]
        self.assertTrue(head.startswith("## " + en["nav.rubbish_short"] + "\n"), head)
        self.assertEqual(view(dash(), "weather")["sections"][0]["cards"][0]["content"].split("\n")[0],
                         "## " + en["nav.weather"])                              # no key, no change


class HomeV3023(unittest.TestCase):
    normal, attrs = R.scenarios()["normal"]
    dark = R.scenarios()["dark"][0]

    def test_people_at_the_vertical_tile_minimum(self):
        # person.raymond_du is not on the Green (29/11): its place is a No data card of the same size
        people = [c for s in view(dash(), "home")["sections"] for c in s.get("cards", [])
                  if c.get("entity", "").startswith("person.") or "<!-- absent: person." in c.get("content", "")]
        self.assertEqual(len(people), 3)
        self.assertEqual({L.effective(c) for c in people}, {(4, 2)})

    def test_more_boards_links_the_new_pages_in_whole_rows(self):
        """The build's band (6 units, four across on the wall, two on a phone)
        with PR #21's four links: 11 boards + the classic link = 12 cells."""
        band = next(s for s in view(dash(), "home")["sections"]
                    if any(c.get("type") == "button" and "rubbish-collection" in str(c.get("tap_action"))
                           for c in s.get("cards", [])))
        buttons = [c for c in band["cards"] if c["type"] == "button"]
        self.assertEqual(len(buttons), 16)   # V3-037: + Easy Home, Parents, Living room, Kitchen
        self.assertEqual({L.effective(c) for c in buttons}, {(6, 2)})
        self.assertEqual(L.section_holes(band, 24), 0)
        self.assertEqual(L.section_holes(band, 12), 0)
        targets = " ".join(str(c["tap_action"]) for c in buttons)
        for p in ("weather", "rubbish-collection", "lighting", "rooms"):
            self.assertIn(f"/{p}'", targets, p)

    def test_new_strings_exist_in_every_written_catalogue(self):
        for code in ("en", "yue", "km"):
            for key in ("app.preview_banner", "nav.rubbish_short"):
                self.assertIn(key, catalogue(code), (code, key))


if __name__ == "__main__":
    unittest.main()
