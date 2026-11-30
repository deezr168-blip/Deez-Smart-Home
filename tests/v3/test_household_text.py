"""The household sees the dashboard's words, so they carry no internal reference codes.  DEVELOPMENT ONLY.

A string like "no verified source (V3-003)" is a note to the developers: it names a decision record
the household cannot open, and the Parents' room board is meant to use plain words with no jargon
(design/casaray-v3/CLAUDE.md, Rooms). The codes belong in comments, DECISIONS.md and the register.

    python3 -m unittest discover -s tests/v3 -v

No network, no Home Assistant: these read the string catalogues and the generated dashboards.
"""
import glob
import re
import sys
import unittest
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "v3"))

import build_dashboard as B  # noqa: E402

MAN = B.load_yaml(B.SRC / "manifest.yaml")
CODE = re.compile(r"\b(V3-\d+|CR-V3-\d+|CR-\d+|TASK-\d+|DR-\d+|DEC-\d+)\b")
CATALOGUES = sorted(glob.glob(str(ROOT / "src/casaray_v3/**/i18n/*.yaml"), recursive=True))


class HouseholdText(unittest.TestCase):
    def test_there_are_catalogues_to_check(self):
        self.assertGreaterEqual(len(CATALOGUES), 6)

    def test_no_string_in_any_catalogue_carries_an_internal_code(self):
        for path in CATALOGUES:
            with open(path, encoding="utf-8") as fh:
                d = yaml.safe_load(fh) or {}
            hits = {k: CODE.findall(v) for k, v in d.items() if isinstance(v, str) and CODE.search(v)}
            self.assertEqual(hits, {}, Path(path).relative_to(ROOT))

    def test_no_markdown_a_card_shows_carries_one_either(self):
        """The catalogues are the main source, but a template can also hold a literal: look at what the
        built dashboards would actually show. Jinja comments and HTML comments are not shown, so they
        are stripped first; entity IDs and navigation paths are not text and never match."""
        for loc in MAN["locales"]:
            d = B.load_yaml(ROOT / loc["output"])
            for v in d["views"]:
                if v["path"] not in set(MAN["native"]) | set(MAN.get("new_views") or []):
                    continue    # carried V2 views are verbatim: V2's own wording
                for s in v.get("sections", []):
                    for c in s.get("cards", []):
                        if c.get("type") != "markdown":
                            continue
                        text = re.sub(r"<!--.*?-->|\{#.*?#\}", "", c.get("content", ""), flags=re.S)
                        self.assertEqual(CODE.findall(text), [], (loc["code"], v["path"]))

    def test_the_guard_does_catch_a_code(self):
        self.assertEqual(CODE.findall("no verified source (V3-003)"), ["V3-003"])
        self.assertEqual(CODE.findall("what they count is unverified (CR-213)"), ["CR-213"])
        self.assertEqual(CODE.findall("until the V3-008 control contract"), ["V3-008"])
        self.assertEqual(CODE.findall("sensor.casa_monitored_power and /casaray-v3/home"), [])


if __name__ == "__main__":
    unittest.main()
