#!/usr/bin/env python3
"""Deterministic unit tests for scripts/ui_vision_probe.py (stdlib unittest + cv2 + numpy only)."""

from __future__ import annotations

import json
import struct
import subprocess
import sys
import tempfile
import unittest
import zlib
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

    def test_real_rendered_text_no_false_containers_or_small_targets(self) -> None:
        img = np.full((420, 960, 3), _hex_to_bgr("#FAFAF9"), dtype=np.uint8)
        ink = _hex_to_bgr("#111827")
        body = _hex_to_bgr("#374151")
        cv2.putText(
            img,
            "Evidence-Grounded UX & Auditing",
            (40, 90),
            cv2.FONT_HERSHEY_SIMPLEX,
            1.25,
            ink,
            3,
            cv2.LINE_AA,
        )
        cv2.putText(
            img,
            "All 30 Laws of UX, 35+ studies & live DOM probe.",
            (40, 160),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            body,
            1,
            cv2.LINE_AA,
        )
        cv2.putText(
            img,
            "Toggle between a flawed UI and its add 30 UX I check.",
            (40, 210),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.55,
            body,
            1,
            cv2.LINE_AA,
        )
        cv2.putText(img, "UX", (40, 270), cv2.FONT_HERSHEY_SIMPLEX, 0.6, ink, 2, cv2.LINE_AA)

        text_path = self.tmp_path / "real_text.png"
        cv2.imwrite(str(text_path), img)
        report = probe.analyze_screenshot(text_path, dpr=1.0)

        self.assertEqual(report["containers"]["count"], 0)
        self.assertEqual(report["visualCandidates"]["smallTargetsAaCount"], 0)
        self.assertEqual(report["visualCandidates"]["smallTargets"], [])
        self.assertEqual(report["visualCandidates"]["tightSpacingCount"], 0)
        self.assertGreaterEqual(report["contentBlocks"]["count"], 3)

    def test_dark_cool_neutral_cta_detected_in_salience_hotspots(self) -> None:
        img = np.full((320, 640, 3), _hex_to_bgr("#FAFAF9"), dtype=np.uint8)
        cta_bgr = _hex_to_bgr("#111827")  # Tailwind gray-900: HSV S >= 110 and V < 80
        img[130:174, 220:400] = cta_bgr
        cv2.putText(
            img,
            "Get Started",
            (252, 158),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.65,
            (255, 255, 255),
            2,
            cv2.LINE_AA,
        )
        cta_path = self.tmp_path / "dark_cta.png"
        cv2.imwrite(str(cta_path), img)

        report = probe.analyze_screenshot(cta_path, dpr=1.0)
        hotspots = report["metrics"]["salienceHotspots"]
        self.assertGreaterEqual(hotspots["count"], 1)
        hc = [h for h in hotspots["items"] if h["reason"] == "high-contrast-block"]
        self.assertGreaterEqual(len(hc), 1)
        self.assertAlmostEqual(hc[0]["bbox"]["x"], 220.0, delta=6.0)
        self.assertAlmostEqual(hc[0]["bbox"]["y"], 130.0, delta=6.0)
        self.assertAlmostEqual(hc[0]["bbox"]["width"], 180.0, delta=8.0)
        self.assertAlmostEqual(hc[0]["bbox"]["height"], 44.0, delta=8.0)

        # Verify RGBA dark-mode screenshot with transparent corners composites onto dark border, not white.
        rgba = np.full((120, 160, 4), (*cta_bgr, 255), dtype=np.uint8)
        rgba[:6, :6, 3] = 0
        rgba_path = self.tmp_path / "dark_rgba.png"
        cv2.imwrite(str(rgba_path), rgba)
        rgba_rep = probe.analyze_screenshot(rgba_path, dpr=1.0)
        self.assertEqual(rgba_rep["chrome"]["backgroundHex"], "#111827")

    def test_png_phys_chunk_auto_detects_retina_dpr(self) -> None:
        raw_png = self.img_path.read_bytes()
        self.assertTrue(raw_png.startswith(b"\x89PNG\r\n\x1a\n"))
        # Insert a valid pHYs chunk (5669 px/m ~= 144 DPI, unit=1 meters) right after the 25-byte IHDR chunk.
        phys_data = struct.pack(">IIB", 5669, 5669, 1)
        phys_crc = zlib.crc32(b"pHYs" + phys_data) & 0xFFFFFFFF
        phys_chunk = struct.pack(">I", len(phys_data)) + b"pHYs" + phys_data + struct.pack(">I", phys_crc)
        retina_path = self.tmp_path / "retina_144dpi.png"
        retina_path.write_bytes(raw_png[:33] + phys_chunk + raw_png[33:])

        rep = probe.analyze_screenshot(retina_path)
        self.assertEqual(rep["viewport"]["dpr"], 2.0)
        self.assertFalse(rep["viewport"]["dprAssumed"])
        self.assertEqual(rep["viewport"]["dprSource"], "png-phys")
        self.assertEqual(rep["viewport"]["logicalWidth"], 400.0)
        self.assertEqual(rep["viewport"]["logicalHeight"], 300.0)

        # Explicit CLI/API dpr overrides pHYs.
        rep_override = probe.analyze_screenshot(retina_path, dpr=1.0)
        self.assertEqual(rep_override["viewport"]["dpr"], 1.0)
        self.assertEqual(rep_override["viewport"]["dprSource"], "cli-flag")

    def test_low_contrast_text_detected_in_candidates_and_findings(self) -> None:
        self.assertEqual(probe._contrast_ratio(np.array([0, 0, 0]), np.array([255, 255, 255])), 21.0)
        self.assertAlmostEqual(
            probe._contrast_ratio(np.array([176, 176, 176]), np.array([255, 255, 255])),
            2.17,
            delta=0.02,
        )

        img = np.full((260, 640, 3), _hex_to_bgr("#FFFFFF"), dtype=np.uint8)
        cv2.putText(
            img,
            "High contrast readable heading",
            (40, 80),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            _hex_to_bgr("#111827"),
            2,
            cv2.LINE_AA,
        )
        cv2.putText(
            img,
            "Very faint light gray caption text",
            (40, 150),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.65,
            _hex_to_bgr("#B0B0B0"),
            2,
            cv2.LINE_AA,
        )
        lc_path = self.tmp_path / "low_contrast.png"
        cv2.imwrite(str(lc_path), img)

        report = probe.analyze_screenshot(lc_path, dpr=1.0)
        lc_items = report["visualCandidates"]["lowContrastBlocks"]
        self.assertEqual(report["visualCandidates"]["lowContrastCount"], 1)
        self.assertEqual(len(lc_items), 1)
        self.assertLess(lc_items[0]["contrastRatio"], 3.0)
        self.assertEqual(lc_items[0]["threshold"], 4.5)
        self.assertIn("pixel-estimated", lc_items[0]["estimationNote"].lower())

        lc_findings = [f for f in report["findings"] if f["rule"] == "wcag-1.4.3-contrast-estimated"]
        self.assertEqual(len(lc_findings), 1)
        self.assertEqual(lc_findings[0]["evidenceLevel"], "visual-pixel-measurement")
        self.assertEqual(lc_findings[0]["target"], lc_items[0]["blockId"])

    def test_compare_cli_diff_and_normalized_findings_schema(self) -> None:
        before_img = _build_synthetic_ui_image()
        # Add a low-contrast #B0B0B0 caption line below the cards in the before image.
        cv2.putText(
            before_img,
            "Muted low contrast caption line",
            (40, 490),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            _hex_to_bgr("#B0B0B0"),
            2,
            cv2.LINE_AA,
        )
        before_path = self.tmp_path / "before.png"
        cv2.imwrite(str(before_path), before_img)

        # Build improved after image: remove nested sub-card (-1 container), enlarge tiny buttons to 44x44
        # (-2 AA targets), and darken caption to #111827 (-1 low-contrast block).
        after_img = np.full((600, 800, 3), _hex_to_bgr("#FFFFFF"), dtype=np.uint8)
        after_img[0:56, :] = _hex_to_bgr("#F3F4F6")
        after_img[54:56, :] = _hex_to_bgr("#D1D5DB")
        after_img[18:38, 24:124] = _hex_to_bgr("#111827")
        border = _hex_to_bgr("#CBD5E1")
        ink = _hex_to_bgr("#111827")
        cta = _hex_to_bgr("#2563EB")
        _draw_bordered_box(after_img, 40, 90, 380, 420, border, thickness=2)
        after_img[116:132, 66:354] = ink
        after_img[148:160, 66:310] = ink
        _draw_bordered_box(after_img, 410, 90, 760, 420, border, thickness=2)
        after_img[116:132, 436:734] = ink
        after_img[148:160, 436:680] = ink
        after_img[200:244, 436:480] = ink
        after_img[200:244, 496:540] = ink
        after_img[354:394, 436:586] = cta
        cv2.putText(
            after_img,
            "Muted low contrast caption line",
            (40, 490),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            ink,
            2,
            cv2.LINE_AA,
        )
        after_path = self.tmp_path / "after.png"
        cv2.imwrite(str(after_path), after_img)

        script = SCRIPTS_DIR / "ui_vision_probe.py"
        proc = subprocess.run(
            [sys.executable, str(script), str(before_path), "--dpr", "1", "--compare", str(after_path)],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(proc.returncode, 0, msg=proc.stderr)
        report = json.loads(proc.stdout)

        self.assertEqual(report["schemaVersion"], "1.0")
        self.assertGreaterEqual(len(report["findings"]), 3)
        required_keys = {"id", "severity", "rule", "evidenceLevel", "target", "measured", "threshold", "bbox"}
        for finding in report["findings"]:
            self.assertEqual(set(finding.keys()), required_keys)
            self.assertEqual(finding["evidenceLevel"], "visual-pixel-measurement")

        comp = report["comparison"]
        self.assertEqual(comp["containersDelta"], -1)
        self.assertEqual(comp["smallTargetsAaDelta"], -2)
        self.assertEqual(comp["lowContrastDelta"], -1)
        self.assertIsInstance(comp["whitespaceRatioDelta"], float)
        self.assertIsInstance(comp["salienceHotspotsDelta"], int)

    def test_gradient_banner_text_flagged_as_ambiguous_not_low_contrast(self) -> None:
        img = np.full((320, 720, 3), _hex_to_bgr("#FFFFFF"), dtype=np.uint8)
        bx1, by1, bx2, by2 = 40, 60, 680, 220
        grad_row = np.linspace(24, 236, bx2 - bx1, dtype=np.float32)
        banner = np.repeat(np.repeat(grad_row[None, :, None], by2 - by1, axis=0), 3, axis=2).astype(np.uint8)
        img[by1:by2, bx1:bx2] = banner
        cv2.putText(
            img,
            "White Hero Text",
            (64, 150),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.85,
            (255, 255, 255),
            2,
            cv2.LINE_AA,
        )
        cv2.putText(
            img,
            "Dark Hero Text",
            (390, 150),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.85,
            _hex_to_bgr("#111827"),
            2,
            cv2.LINE_AA,
        )
        grad_path = self.tmp_path / "gradient_banner.png"
        cv2.imwrite(str(grad_path), img)

        report = probe.analyze_screenshot(grad_path, dpr=1.0)
        vc = report["visualCandidates"]
        self.assertEqual(vc["lowContrastCount"], 0)
        self.assertEqual(vc["lowContrastBlocks"], [])
        self.assertGreaterEqual(vc["ambiguousContrastCount"], 1)
        self.assertEqual(len(vc["ambiguousContrastBlocks"]), vc["ambiguousContrastCount"])

        blocks_by_id = {b["id"]: b for b in report["contentBlocks"]["items"]}
        for item in vc["ambiguousContrastBlocks"]:
            self.assertEqual(item["reason"], "non-uniform-background-gradient-or-photo")
            self.assertGreater(item["bgLuminanceStd"], 0.0)
            self.assertIn("estimatedContrastRatio", item)
            self.assertTrue(item["estimationNote"])
            self.assertTrue(blocks_by_id[item["blockId"]].get("nonUniformBackground"))
        self.assertTrue(any(item["bgLuminanceStd"] >= 0.08 for item in vc["ambiguousContrastBlocks"]))

        ambig_findings = [f for f in report["findings"] if f["rule"] == "visual-non-uniform-bg-contrast"]
        self.assertEqual(len(ambig_findings), vc["ambiguousContrastCount"])
        for finding in ambig_findings:
            self.assertEqual(finding["severity"], "info")
            self.assertEqual(finding["evidenceLevel"], "visual-pixel-measurement")
        self.assertFalse(any(f["rule"] == "wcag-1.4.3-contrast-estimated" for f in report["findings"]))
        self.assertTrue(
            any(
                f"{vc['ambiguousContrastCount']} content block(s)" in msg and "non-uniform" in msg.lower()
                for msg in report["unverified"]
            )
        )

    def test_low_contrast_muted_grey_text_on_solid_white_card(self) -> None:
        img = np.full((320, 640, 3), _hex_to_bgr("#F1F5F9"), dtype=np.uint8)
        _draw_bordered_box(
            img,
            40,
            40,
            600,
            260,
            _hex_to_bgr("#CBD5E1"),
            thickness=2,
            fill_bgr=_hex_to_bgr("#FFFFFF"),
        )
        cv2.putText(
            img,
            "Readable Card Heading",
            (72, 110),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            _hex_to_bgr("#111827"),
            2,
            cv2.LINE_AA,
        )
        cv2.putText(
            img,
            "Muted low contrast card subtitle",
            (72, 175),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            _hex_to_bgr("#B0B0B0"),
            2,
            cv2.LINE_AA,
        )
        card_path = self.tmp_path / "solid_card_low_contrast.png"
        cv2.imwrite(str(card_path), img)

        report = probe.analyze_screenshot(card_path, dpr=1.0)
        vc = report["visualCandidates"]
        self.assertEqual(vc["ambiguousContrastCount"], 0)
        self.assertEqual(vc["ambiguousContrastBlocks"], [])
        self.assertEqual(vc["lowContrastCount"], 1)
        self.assertEqual(len(vc["lowContrastBlocks"]), 1)
        self.assertLess(vc["lowContrastBlocks"][0]["contrastRatio"], 3.0)

        blocks_by_id = {b["id"]: b for b in report["contentBlocks"]["items"]}
        lc_block = blocks_by_id[vc["lowContrastBlocks"][0]["blockId"]]
        self.assertFalse(lc_block.get("nonUniformBackground", False))
        self.assertNotIn("nonUniformBackground", lc_block)
        self.assertFalse(any(f["rule"] == "visual-non-uniform-bg-contrast" for f in report["findings"]))
        self.assertEqual(
            len([f for f in report["findings"] if f["rule"] == "wcag-1.4.3-contrast-estimated"]),
            1,
        )


if __name__ == "__main__":
    unittest.main()
