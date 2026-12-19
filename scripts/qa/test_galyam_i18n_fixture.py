#!/usr/bin/env python3
"""Regression contract: only the exact local synthetic HTML fixture is exempt."""
import pathlib
import shutil
import subprocess
import sys
import tempfile
import unittest

AUDIT = pathlib.Path(__file__).resolve().parents[1] / "audit_i18n_pairs.py"

class FixtureBoundary(unittest.TestCase):
    def run_audit(self, files):
        with tempfile.TemporaryDirectory() as d:
            root = pathlib.Path(d)
            (root / "scripts").mkdir()
            shutil.copyfile(AUDIT, root / "scripts/audit_i18n_pairs.py")
            for name, contents in files.items():
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(contents, encoding="utf-8")
            return subprocess.run([sys.executable, str(root / "scripts/audit_i18n_pairs.py")],
                                  capture_output=True, text=True)

    def test_exact_fixture_only_and_valid_canonical(self):
        result = self.run_audit({
            "scripts/qa/galyam-prototype/index.html": '<html lang="fr"><meta name="robots" content="noindex,nofollow">',
            "index.html": '<html lang="fr"><link rel="canonical" href="https://enertchad.com/">',
        })
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("1 pages", result.stdout)

    def test_missing_noindex_rejected(self):
        result = self.run_audit({
            "scripts/qa/galyam-prototype/index.html": '<html lang="fr"><meta name="robots" content="index">',
        })
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("fixture requires noindex", result.stderr)

    def test_public_missing_canonical_rejected(self):
        result = self.run_audit({"page.html": '<html lang="en"><meta name="robots" content="noindex">'})
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("canonical=", result.stderr)

    def test_other_qa_path_not_exempt(self):
        result = self.run_audit({"scripts/qa/other/index.html": '<html lang="fr"><meta name="robots" content="noindex">'})
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("canonical=", result.stderr)

if __name__ == "__main__":
    unittest.main()
