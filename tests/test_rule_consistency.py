"""Rule-file consistency: AGENTS.md is the single rule set, and nothing may quietly contradict it.

Stdlib only, no network, reads files. Run:
    python3 -m unittest discover -s tests -p 'test_rule_consistency.py' -v

It fails when
  * AGENTS.md is missing or loses a section the other files point at;
  * a rule file stops pointing at AGENTS.md;
  * a statement AGENTS.md superseded reappears in a rule file (the same list session-orient
    reports as C10);
  * the build-line path list in AGENTS.md and the one session-orient enforces disagree;
  * a session-orient regime stops listing AGENTS.md first in "must read".

Fix the stale file. Do not edit this check to match it.
"""
import importlib.util
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ORIENT = ROOT / ".claude" / "skills" / "session-orient" / "scripts" / "orient.py"

POINTS_AT_AGENTS = [
    "CLAUDE.md",
    "design/casaray-v3/CLAUDE.md",
    "MAINTENANCE.md",
    "README.md",
    ".claude/skills/improve-system/SKILL.md",
    ".claude/skills/session-orient/SKILL.md",
    ".claude/skills/owner-decisions/SKILL.md",
]
AGENTS_SECTIONS = [
    "## 1. What this repository is now",
    "## 2. Branches and pull requests",
    "## 3. Authority tiers",
    "## 4. Tier 3: stop and ask",
    "## 5. How to ask",
    "## 6. Standing approval",
    "## 7. Rules worth keeping",
    "## 8. Gates",
    "## 9. Records",
    "## 10. What this file replaces",
]


def _load_orient():
    keep = sys.dont_write_bytecode
    sys.dont_write_bytecode = True
    try:
        spec = importlib.util.spec_from_file_location("orient_for_rule_test", ORIENT)
        mod = importlib.util.module_from_spec(spec)
        sys.modules["orient_for_rule_test"] = mod
        spec.loader.exec_module(mod)
        return mod
    finally:
        sys.dont_write_bytecode = keep


def _squash(s):
    return " ".join(s.split())


class RuleConsistency(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.orient = _load_orient()
        cls.agents = (ROOT / "AGENTS.md").read_text(encoding="utf-8")

    def test_agents_md_has_every_section(self):
        for heading in AGENTS_SECTIONS:
            self.assertIn(heading, self.agents, f"AGENTS.md lost its section: {heading}")

    def test_every_rule_file_points_at_agents_md(self):
        for rel in POINTS_AT_AGENTS:
            text = (ROOT / rel).read_text(encoding="utf-8")
            self.assertIn("AGENTS.md", text, f"{rel} no longer points at AGENTS.md")

    def test_no_superseded_statement_has_reappeared(self):
        for rel, needle, now in self.orient.SUPERSEDED:
            text = (ROOT / rel).read_text(encoding="utf-8")
            self.assertNotIn(_squash(needle), _squash(text),
                             f"{rel} again says '{needle}'. AGENTS.md wins: {now}")

    def test_session_orient_reports_no_contradiction_on_the_real_files(self):
        for branch in ("feature/casaray-v3-build", "casaray-v3/agent-x", "feature/casaray-v3-x"):
            regime = self.orient.resolve_regime(branch)
            found = self.orient.conflicts(ROOT, regime)
            self.assertEqual(found, [], f"{branch}: {found}")

    def test_build_line_paths_agree_between_agents_md_and_session_orient(self):
        bullet = next(l for l in self.agents.splitlines() if l.lstrip("- ").startswith("**CasaRay V3 is the build target"))
        # the bullet continues on the next lines: take until the next bullet
        lines = self.agents.splitlines()
        start = lines.index(bullet)
        block = [bullet]
        for l in lines[start + 1:]:
            if l.startswith("- ") or l.startswith("## "):
                break
            block.append(l)
        found = set(re.findall(r"`([^`]*(?:/|\*))`", " ".join(block)))
        found = {p.rstrip("*").rstrip("/") for p in found}
        expected = {p.rstrip("*").rstrip("/") for p in self.orient.V3_BUILD_PATHS}
        self.assertEqual(found, expected,
                         "AGENTS.md section 1 and session-orient's V3_BUILD_PATHS disagree")

    def test_every_regime_lists_agents_md_first(self):
        for regime in list(self.orient.REGIMES) + [self.orient.UNKNOWN]:
            self.assertEqual(regime.must_read[0], "AGENTS.md", f"{regime.key}: {regime.must_read}")

    def test_the_guard_files_are_still_tier_3_in_session_orient(self):
        regime = self.orient.resolve_regime("feature/casaray-v3-build")
        for rel in (".claude/settings.json", "scripts/deny_device_control.py"):
            self.assertEqual(self.orient.classify(rel, regime, [])[0], "BLOCKED", rel)
        for rel in ("AGENTS.md", "CLAUDE.md", "MAINTENANCE.md"):
            self.assertEqual(self.orient.classify(rel, regime, [])[0], "OUTSIDE", rel)


if __name__ == "__main__":
    unittest.main()
