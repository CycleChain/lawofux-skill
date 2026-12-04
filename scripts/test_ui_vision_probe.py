#!/usr/bin/env python3
"""Deterministic unit tests for scripts/ui_vision_probe.py (stdlib unittest + cv2 + numpy only)."""

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import cv2
import numpy as np

SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import ui_vision_probe as probe  # noqa: E402


def _hex_to_bgr(hex_color: str) -> tuple[int, int, int]:
    h = hex_color.lstrip("#")
    return (int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16))


def _draw_bordered_box(
    img: np.ndarray,
    x1: int,
    y1: int,
    x2: int,
    y2: int,
    border_bgr: tuple[int, int, int],
    thickness: int = 2,
    fill_bgr: tuple[int, int, int] | None = None,
) -> None:
    if fill_bgr is not None:
        img[y1:y2, x1:x2] = fill_bgr
    img[y1 : y1 + thickness, x1:x2] = border_bgr
    img[y2 - thickness : y2, x1:x2] = border_bgr
    img[y1:y2, x1 : x1 + thickness] = border_bgr
    img[y1:y2, x2 - thickness : x2] = border_bgr


def _build_synthetic_ui_image() -> np.ndarray:
    """Create a deterministic 800x600 UI screenshot exercising all 4 visual decomposition layers."""
    img = np.full((600, 800, 3), _hex_to_bgr("#FFFFFF"), dtype=np.uint8)

    # 1. Top 56px header chrome bar (#F3F4F6) with 2px bottom divider (#D1D5DB).
    img[0:56, :] = _hex_to_bgr("#F3F4F6")
    img[54:56, :] = _hex_to_bgr("#D1D5DB")
    # Small header brand block inside topBar.
    img[18:38, 24:124] = _hex_to_bgr("#111827")

    border = _hex_to_bgr("#CBD5E1")
    ink = _hex_to_bgr("#111827")
    cta = _hex_to_bgr("#2563EB")

    # 2. Left card C1: x=40..380, y=90..420 (2px border -> inner x=42..378, y=92..418; 24px padding).
    _draw_bordered_box(img, 40, 90, 380, 420, border, thickness=2)
    img[116:132, 66:354] = ink  # Heading text bar
    img[148:160, 66:310] = ink  # Body text bar

    # Nested sub-card inside C1 (depth = 1), bottom at y=394 (24px bottom padding inside C1).
    _draw_bordered_box(img, 66, 190, 354, 394, border, thickness=2)
    img[216:230, 92:328] = ink  # Nested text bar 1
    img[246:258, 92:280] = ink  # Nested text bar 2

    # 3. Right card C2: x=410..760, y=90..420 (30px gap from C1; 24px inner padding).
    _draw_bordered_box(img, 410, 90, 760, 420, border, thickness=2)
    img[116:132, 436:734] = ink  # Heading text bar
    img[148:160, 436:680] = ink  # Body text bar

    # Two cramped 16x16 dark buttons separated by 4px inside C2.
    img[200:216, 436:452] = ink
    img[200:216, 456:472] = ink

    # Vibrant high-saturation primary CTA button (150x40) inside C2.
    img[354:394, 436:586] = cta

    return img


class TestUiVisionProbe(unittest.TestCase):
    def setUp(self) -> None:
        self._tmpdir = tempfile.TemporaryDirectory()
        self.tmp_path = Path(self._tmpdir.name)
        self.img_path = self.tmp_path / "synthetic_ui.png"
        cv2.imwrite(str(self.img_path), _build_synthetic_ui_image())

    def tearDown(self) -> None:
        self._tmpdir.cleanup()

    def test_chrome_top_bar_and_background_detection(self) -> None:
        report = probe.analyze_screenshot(self.img_path, dpr=1.0)
        self.assertEqual(report["evidenceLevel"], "visual-pixel-measurement")
        self.assertFalse(report["viewport"]["dprAssumed"])
        self.assertEqual(report["chrome"]["backgroundHex"], "#FFFFFF")

        top_bar = report["chrome"]["topBar"]
        self.assertIsNotNone(top_bar)
        self.assertAlmostEqual(top_bar["y"], 0.0, delta=1.0)
        self.assertAlmostEqual(top_bar["height"], 56.0, delta=3.0)
        self.assertGreaterEqual(top_bar["coverage"], 0.95)
        self.assertIsNone(report["chrome"]["bottomBar"])
        self.assertIsNone(report["chrome"]["leftSidebar"])
        self.assertIsNone(report["chrome"]["rightSidebar"])

    def test_bordered_containers_nesting_padding_and_sibling_gap(self) -> None:
        report = probe.analyze_screenshot(self.img_path, dpr=1.0)
        containers = report["containers"]

        # Exactly 3 deduplicated containers: C1, C2, and nested sub-card inside C1.
        self.assertEqual(containers["count"], 3)
        self.assertGreaterEqual(containers["maxNestingDepth"], 1)
        self.assertEqual(containers["excessiveNestingCount"], 0)

        top_level = [c for c in containers["items"] if c["depth"] == 0]
        nested = [c for c in containers["items"] if c["depth"] == 1]
        self.assertEqual(len(top_level), 2)
        self.assertEqual(len(nested), 1)

        left_card, right_card = sorted(top_level, key=lambda c: c["bbox"]["x"])
        self.assertEqual(nested[0]["parentId"], left_card["id"])

        # Inter-card gap between C1 (x=40..380) and C2 (x=410..760) is ~30px.
        self.assertIsNotNone(left_card["nearestSiblingGapPx"])
        self.assertAlmostEqual(left_card["nearestSiblingGapPx"], 30.0, delta=3.0)
        self.assertAlmostEqual(right_card["nearestSiblingGapPx"], 30.0, delta=3.0)

        # Inner padding for C1 and C2 should be near 24px on all four sides.
        for card in (left_card, right_card):
            self.assertIsNotNone(card["padding"])
            for side in ("top", "right", "bottom", "left"):
                self.assertAlmostEqual(card["padding"][side], 24.0, delta=4.0)

    def test_content_blocks_assigned_to_enclosing_containers(self) -> None:
        report = probe.analyze_screenshot(self.img_path, dpr=1.0)
        containers_by_id = {c["id"]: c for c in report["containers"]["items"]}
        nested_id = next(c["id"] for c in containers_by_id.values() if c["depth"] == 1)
        right_card_id = max(
            (c for c in containers_by_id.values() if c["depth"] == 0),
            key=lambda c: c["bbox"]["x"],
        )["id"]

        blocks = report["contentBlocks"]["items"]
        self.assertGreaterEqual(len(blocks), 7)

        # Nested text bars must attach to the deepest enclosing container (nested sub-card), not outer C1.
        nested_blocks = [b for b in blocks if b["containerId"] == nested_id]
        self.assertEqual(len(nested_blocks), 2)
        self.assertTrue(all(b["kind"] == "text-line-or-heading" for b in nested_blocks))

        # Right card contains heading, body, 2 tiny buttons, and CTA control.
        right_blocks = [b for b in blocks if b["containerId"] == right_card_id]
        self.assertGreaterEqual(len(right_blocks), 5)

    def test_tiny_cramped_widgets_flagged_and_dpr_scaled(self) -> None:
        rep_1x = probe.analyze_screenshot(self.img_path, dpr=1.0)
        vc_1x = rep_1x["visualCandidates"]
        self.assertGreaterEqual(vc_1x["smallTargetsAaCount"], 2)
        self.assertGreaterEqual(vc_1x["tightSpacingCount"], 1)

        tiny_1x = [t for t in vc_1x["smallTargets"] if abs(t["bbox"]["width"] - 16.0) <= 2.0]
        self.assertEqual(len(tiny_1x), 2)
        for item in tiny_1x:
            self.assertEqual(item["severity"], "aa-below-24px")
            self.assertAlmostEqual(item["minDimPx"], 16.0, delta=2.0)
            self.assertIsNotNone(item["nearestCandidateGapPx"])
            self.assertAlmostEqual(item["nearestCandidateGapPx"], 4.0, delta=2.0)

        pair_1x = next(p for p in vc_1x["tightSpacingPairs"] if p["gapPx"] <= 6.0)
        self.assertAlmostEqual(pair_1x["gapPx"], 4.0, delta=2.0)

        # Same raw screenshot interpreted at dpr=2.0 scales logical dimensions and gaps by 0.5x.
        rep_2x = probe.analyze_screenshot(self.img_path, dpr=2.0)
        self.assertEqual(rep_2x["viewport"]["logicalWidth"], 400.0)
        self.assertEqual(rep_2x["viewport"]["logicalHeight"], 300.0)
        vc_2x = rep_2x["visualCandidates"]
        tiny_2x = [t for t in vc_2x["smallTargets"] if abs(t["bbox"]["width"] - 8.0) <= 1.5]
        self.assertEqual(len(tiny_2x), 2)
        for item in tiny_2x:
            self.assertAlmostEqual(item["minDimPx"], 8.0, delta=1.5)
            self.assertAlmostEqual(item["nearestCandidateGapPx"], 2.0, delta=1.5)

    def test_salience_hotspot_detects_accent_cta(self) -> None:
        report = probe.analyze_screenshot(self.img_path, dpr=1.0)
        hotspots = report["metrics"]["salienceHotspots"]
        self.assertGreaterEqual(hotspots["count"], 1)
        primary = hotspots["items"][0]
        self.assertEqual(primary["reason"], "high-chroma")
        self.assertAlmostEqual(primary["bbox"]["x"], 436.0, delta=4.0)
        self.assertAlmostEqual(primary["bbox"]["y"], 354.0, delta=4.0)
        self.assertAlmostEqual(primary["bbox"]["width"], 150.0, delta=5.0)
        self.assertAlmostEqual(primary["bbox"]["height"], 40.0, delta=5.0)
        self.assertGreater(report["metrics"]["whitespaceRatio"], 0.5)
        self.assertGreater(report["metrics"]["edgeDensity"], 0.0)

    def test_cli_end_to_end_outputs_and_error_handling(self) -> None:
        script = SCRIPTS_DIR / "ui_vision_probe.py"
        out_dir = self.tmp_path / "out"

        proc = subprocess.run(
            [sys.executable, str(script), str(self.img_path), "--out-dir", str(out_dir), "--crop"],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(proc.returncode, 0, msg=proc.stderr)
        stdout_report = json.loads(proc.stdout)
        self.assertTrue(stdout_report["viewport"]["dprAssumed"])
        self.assertTrue(any("DPR" in msg for msg in stdout_report["unverified"]))

        report_json = out_dir / "report.json"
        annotated_png = out_dir / "annotated.png"
        crops_dir = out_dir / "crops"
        self.assertTrue(report_json.is_file())
        self.assertTrue(annotated_png.is_file())
        crop_pngs = sorted(crops_dir.glob("*.png"))
        self.assertGreaterEqual(len(crop_pngs), 3)

        saved_report = json.loads(report_json.read_text(encoding="utf-8"))
        self.assertEqual(saved_report["containers"]["count"], stdout_report["containers"]["count"])
        annotated_img = cv2.imread(str(annotated_png))
        self.assertIsNotNone(annotated_img)
        self.assertEqual(annotated_img.shape[:2], (628, 800))

        # Missing image, corrupt empty image, invalid --dpr, and --crop without --out-dir must exit non-zero.
        corrupt_path = self.tmp_path / "empty.png"
        corrupt_path.write_bytes(b"")
        for bad_args in (
            [str(self.tmp_path / "does_not_exist.png")],
            [str(corrupt_path)],
            [str(self.img_path), "--dpr", "0"],
            [str(self.img_path), "--crop"],
        ):
            res = subprocess.run(
                [sys.executable, str(script), *bad_args],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertNotEqual(res.returncode, 0, msg=f"Expected failure for {bad_args}")
            self.assertTrue(res.stderr.strip())

    def test_edge_cases_blank_image_sidebar_and_excessive_nesting(self) -> None:
        blank_path = self.tmp_path / "blank.png"
        cv2.imwrite(str(blank_path), np.full((200, 300, 3), 255, dtype=np.uint8))
        blank_rep = probe.analyze_screenshot(blank_path)
        self.assertEqual(blank_rep["containers"]["count"], 0)
        self.assertEqual(blank_rep["contentBlocks"]["count"], 0)
        self.assertEqual(blank_rep["metrics"]["whitespaceRatio"], 1.0)

        # TopBar + LeftSidebar + BottomBar structural chrome layout.
        chrome_img = np.full((600, 800, 3), _hex_to_bgr("#FFFFFF"), dtype=np.uint8)
        chrome_img[0:56, :] = _hex_to_bgr("#F3F4F6")
        chrome_img[54:56, :] = _hex_to_bgr("#D1D5DB")
        chrome_img[552:600, :] = _hex_to_bgr("#F3F4F6")
        chrome_img[552:554, :] = _hex_to_bgr("#D1D5DB")
        chrome_img[56:552, 0:180] = _hex_to_bgr("#F8FAFC")
        chrome_img[56:552, 178:180] = _hex_to_bgr("#CBD5E1")
        chrome_path = self.tmp_path / "chrome_layout.png"
        cv2.imwrite(str(chrome_path), chrome_img)
        chrome_rep = probe.analyze_screenshot(chrome_path, dpr=1.0)
        self.assertIsNotNone(chrome_rep["chrome"]["topBar"])
        self.assertIsNotNone(chrome_rep["chrome"]["bottomBar"])
        self.assertIsNotNone(chrome_rep["chrome"]["leftSidebar"])
        self.assertAlmostEqual(chrome_rep["chrome"]["leftSidebar"]["width"], 180.0, delta=3.0)
        self.assertAlmostEqual(chrome_rep["chrome"]["bottomBar"]["height"], 48.0, delta=3.0)

        # Four concentric bordered boxes -> depths 0, 1, 2, 3 -> excessiveNestingCount == 1.
        nested_img = np.full((400, 500, 3), 255, dtype=np.uint8)
        border = _hex_to_bgr("#94A3B8")
        for pad in (20, 55, 90, 125):
            _draw_bordered_box(nested_img, pad, pad, 500 - pad, 400 - pad, border, thickness=2)
        nested_path = self.tmp_path / "deep_nest.png"
        cv2.imwrite(str(nested_path), nested_img)
        nest_rep = probe.analyze_screenshot(nested_path, dpr=1.0)
        self.assertEqual(nest_rep["containers"]["maxNestingDepth"], 3)
        self.assertEqual(nest_rep["containers"]["excessiveNestingCount"], 1)


if __name__ == "__main__":
    unittest.main()
