"""Deterministic unit tests for evals/dspy_agy_lm.py (no live agy calls required)."""

from __future__ import annotations

import os
import stat
import sys
import tempfile
import unittest
from pathlib import Path

import dspy

EVALS_DIR = Path(__file__).resolve().parent
if str(EVALS_DIR) not in sys.path:
    sys.path.insert(0, str(EVALS_DIR))

from dspy_agy_lm import AgyLM  # noqa: E402


class TestAgyLM(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory(prefix="test-agy-lm-")
        self.stub_path = Path(self._tmp.name) / "fake_agy.py"
        self.args_log = Path(self._tmp.name) / "args.txt"
        self.stub_path.write_text(
            "#!/usr/bin/env python3\n"
            "import json, pathlib, sys\n"
            f"log = pathlib.Path({str(self.args_log)!r})\n"
            "with log.open('a', encoding='utf-8') as f:\n"
            "    f.write(json.dumps(sys.argv[1:]) + '\\n')\n"
            "print('[[ ## answer ## ]]\\nOK_FROM_STUB\\n[[ ## completed ## ]]')\n",
            encoding="utf-8",
        )
        self.stub_path.chmod(self.stub_path.stat().st_mode | stat.S_IEXEC)

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def test_effort_omitted_for_suffixed_model_and_kept_for_unsuffixed(self) -> None:
        suffixed = AgyLM(model="gemini-4-hydrogen-low", effort="low", agy_bin=str(self.stub_path))
        self.assertNotIn("--effort", suffixed._build_args("hello"))

        unsuffixed = AgyLM(model="gemini-pro-orchestrator", effort="medium", agy_bin=str(self.stub_path))
        args = unsuffixed._build_args("hello")
        self.assertIn("--effort", args)
        self.assertEqual(args[args.index("--effort") + 1], "medium")

    def test_dspy_predict_and_cache_and_copy(self) -> None:
        lm = AgyLM(model="gemini-4-hydrogen-low", agy_bin=str(self.stub_path), cache=True)
        with dspy.context(lm=lm):
            pred = dspy.Predict("question -> answer")
            r1 = pred(question="Ping?")
            r2 = pred(question="Ping?")

        self.assertEqual(r1.answer.strip(), "OK_FROM_STUB")
        self.assertEqual(r2.answer.strip(), "OK_FROM_STUB")
        # Second identical call hits in-memory cache so fake_agy runs once.
        lines = self.args_log.read_text(encoding="utf-8").strip().splitlines()
        self.assertEqual(len(lines), 1)
        self.assertIn("--disable-slash-commands", lines[0])

        # copy() with a new rollout_id bypasses cache cleanly (required by GEPA).
        lm_copy = lm.copy(rollout_id=2)
        with dspy.context(lm=lm_copy):
            r3 = pred(question="Ping?")
        self.assertEqual(r3.answer.strip(), "OK_FROM_STUB")
        self.assertEqual(len(self.args_log.read_text(encoding="utf-8").strip().splitlines()), 2)


if __name__ == "__main__":
    unittest.main()
