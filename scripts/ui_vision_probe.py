#!/usr/bin/env python3
"""OpenCV UI visual decomposer for UX audits (Law of Common Region, Proximity, Pragnanz, Von Restorff).

Decomposes a UI screenshot into four pixel-measured layers:
1. Dominant background, outer safe margins, and structural chrome bands.
2. Bordered containers/cards with nesting depth, inner padding, and sibling gaps.
3. Content/ink blocks and small/cramped visual target candidates.
4. Whitespace ratio, edge density, and visual salience hotspots.

Dependencies: Python stdlib + cv2 (OpenCV) + numpy only.
"""

from __future__ import annotations

import argparse
import json
import math
import os
import sys
from pathlib import Path
from typing import Any

import cv2
import numpy as np

COLOR_DELTA_L1 = 24
CANNY_LOW = 25
CANNY_HIGH = 80
CONTAINER_MIN_W = 36
CONTAINER_MIN_H = 24
CONTAINER_MAX_AREA_RATIO = 0.92
CONTAINER_FILL_MIN = 0.72
DOUBLE_BORDER_IOU = 0.85
CONTENT_MIN_DIM = 8
AA_TARGET_PX = 24.0
AAA_TARGET_PX = 44.0
TIGHT_GAP_PX = 8.0


def _to_logical(px: float, dpr: float) -> float:
    return round(float(px) / dpr, 1)


def _bbox_logical(box: tuple[int, int, int, int], dpr: float) -> dict[str, float]:
    x, y, w, h = box
    return {
        "x": _to_logical(x, dpr),
        "y": _to_logical(y, dpr),
        "width": _to_logical(w, dpr),
        "height": _to_logical(h, dpr),
    }


def _box_iou(a: tuple[int, int, int, int], b: tuple[int, int, int, int]) -> float:
    ax1, ay1, aw, ah = a
    bx1, by1, bw, bh = b
    ax2, ay2 = ax1 + aw, ay1 + ah
    bx2, by2 = bx1 + bw, by1 + bh
    ix1, iy1 = max(ax1, bx1), max(ay1, by1)
    ix2, iy2 = min(ax2, bx2), min(ay2, by2)
    inter = max(0, ix2 - ix1) * max(0, iy2 - iy1)
    if inter <= 0:
        return 0.0
    union = aw * ah + bw * bh - inter
    return inter / float(union) if union > 0 else 0.0


def _box_gap(a: tuple[int, int, int, int], b: tuple[int, int, int, int]) -> float:
    ax1, ay1, aw, ah = a
    bx1, by1, bw, bh = b
    dx = max(0, max(ax1 - (bx1 + bw), bx1 - (ax1 + aw)))
    dy = max(0, max(ay1 - (by1 + bh), by1 - (ay1 + ah)))
    return math.hypot(dx, dy)


def _contains_box(outer: tuple[int, int, int, int], inner: tuple[int, int, int, int], min_ratio: float = 0.9) -> bool:
    ox1, oy1, ow, oh = outer
    ix1, iy1, iw, ih = inner
    if iw * ih <= 0 or iw * ih >= ow * oh:
        return False
    cx, cy = ix1 + iw * 0.5, iy1 + ih * 0.5
    if not (ox1 <= cx <= ox1 + ow and oy1 <= cy <= oy1 + oh):
        return False
    inter_w = max(0, min(ox1 + ow, ix1 + iw) - max(ox1, ix1))
    inter_h = max(0, min(oy1 + oh, iy1 + ih) - max(oy1, iy1))
    return (inter_w * inter_h) / float(iw * ih) >= min_ratio


def _bgr_to_hex(bgr: np.ndarray) -> str:
    b, g, r = (int(v) for v in bgr)
    return f"#{r:02X}{g:02X}{b:02X}"


def _load_bgr_image(image_path: str | os.PathLike[str]) -> np.ndarray:
    path = Path(image_path)
    if not path.is_file():
        raise FileNotFoundError(f"Image file not found: {path}")
    raw = cv2.imread(str(path), cv2.IMREAD_UNCHANGED)
    if raw is None or raw.size == 0:
        raise ValueError(f"Could not decode image: {path}")

    if raw.dtype != np.uint8:
        if raw.dtype == np.uint16:
            raw = (raw >> 8).astype(np.uint8)
        else:
            raw = np.clip(raw, 0, 255).astype(np.uint8)

    if raw.ndim == 2:
        bgr = cv2.cvtColor(raw, cv2.COLOR_GRAY2BGR)
    elif raw.shape[2] == 4:
        # Composite semi-transparent screenshots onto white so background detection stays stable.
        alpha = raw[:, :, 3:4].astype(np.float32) / 255.0
        rgb = raw[:, :, :3].astype(np.float32)
        bgr = np.clip(rgb * alpha + 255.0 * (1.0 - alpha), 0, 255).astype(np.uint8)
    elif raw.shape[2] == 3:
        bgr = raw
    else:
        raise ValueError(f"Unsupported channel count ({raw.shape[2]}) in image: {path}")

    h, w = bgr.shape[:2]
    if h < 4 or w < 4:
        raise ValueError(f"Image dimensions too small ({w}x{h}): {path}")
    return bgr


def _estimate_border_background(img: np.ndarray) -> np.ndarray:
    top = img[:2, :].reshape(-1, 3)
    bottom = img[-2:, :].reshape(-1, 3)
    left = img[2:-2, :2].reshape(-1, 3)
    right = img[2:-2, -2:].reshape(-1, 3)
    frame = np.concatenate([top, bottom, left, right], axis=0)
    return np.median(frame, axis=0).round().astype(np.uint8)


def _l1_diff_mask(region: np.ndarray, ref_bgr: np.ndarray, threshold: int = COLOR_DELTA_L1) -> np.ndarray:
    diff = np.abs(region.astype(np.int16) - ref_bgr.astype(np.int16)).sum(axis=2)
    return diff > threshold


def _longest_run(mask_1d: np.ndarray, max_gap: int = 4) -> tuple[int, int, int]:
    """Return (length, start, end_exclusive) of the longest True run tolerating small gaps."""
    idx = np.flatnonzero(mask_1d)
    if idx.size == 0:
        return 0, 0, 0
    best_len, best_s, best_e = 1, int(idx[0]), int(idx[0]) + 1
    run_s = int(idx[0])
    prev = int(idx[0])
    for pos in idx[1:]:
        p = int(pos)
        if p - prev - 1 > max_gap:
            cur_len = prev - run_s + 1
            if cur_len > best_len:
                best_len, best_s, best_e = cur_len, run_s, prev + 1
            run_s = p
        prev = p
    cur_len = prev - run_s + 1
    if cur_len > best_len:
        best_len, best_s, best_e = cur_len, run_s, prev + 1
    return best_len, best_s, best_e


def _cluster_indices(indices: list[int], max_step: int = 4) -> list[list[int]]:
    if not indices:
        return []
    clusters: list[list[int]] = [[indices[0]]]
    for idx in indices[1:]:
        if idx - clusters[-1][-1] <= max_step:
            clusters[-1].append(idx)
        else:
            clusters.append([idx])
    return clusters


def _detect_chrome_bands(
    img: np.ndarray,
    blurred_bgr: np.ndarray,
) -> dict[str, tuple[int, int, int, int, float] | None]:
    """Detect outer topBar, bottomBar, leftSidebar, rightSidebar via contiguous edge seams."""
    h, w = img.shape[:2]
    # Max channel gradient catches both luminance and pure-chroma structural seams.
    gx = np.max(np.abs(cv2.Sobel(blurred_bgr, cv2.CV_32F, 1, 0, ksize=3)), axis=2)
    gy = np.max(np.abs(cv2.Sobel(blurred_bgr, cv2.CV_32F, 0, 1, ksize=3)), axis=2)
    h_edge = (gy >= 20.0) & (gy >= gx * 0.9)
    v_edge = (gx >= 20.0) & (gx >= gy * 0.9)

    def scan_horizontal(y_start: int, y_end: int, from_top: bool) -> tuple[int, int, int, int, float] | None:
        if y_end <= y_start:
            return None
        row_runs: dict[int, tuple[int, int, int]] = {}
        min_span = int(round(0.55 * w))
        for y in range(y_start, y_end):
            length, rs, re = _longest_run(h_edge[y], max_gap=4)
            if length >= min_span:
                row_runs[y] = (length, rs, re)
        if not row_runs:
            return None

        best: tuple[float, int, float] | None = None
        for cluster in _cluster_indices(sorted(row_runs)):
            # Pick boundary on the side facing the main canvas so band thickness includes the divider.
            best_row = max(cluster, key=lambda r: row_runs[r][0])
            length, rs, re = row_runs[best_row]
            cov = length / float(w)
            touches_edge = rs <= int(0.05 * w) or re >= int(0.95 * w)
            # Snap boundary off any 1px Sobel blur halo that already matches the adjacent canvas.
            if from_top:
                band_med = np.median(img[: max(1, cluster[0]), :], axis=(0, 1))
                canvas_slice = img[min(h - 1, cluster[-1] + 2) : min(h, cluster[-1] + 24), :]
                canvas_med = np.median(canvas_slice, axis=(0, 1)) if canvas_slice.size else band_med
                boundary = cluster[-1]
                while boundary > cluster[0]:
                    row_med = np.median(img[boundary, :], axis=0)
                    if float(np.abs(row_med - canvas_med).sum()) <= 10.0:
                        boundary -= 1
                    else:
                        break
            else:
                band_med = np.median(img[min(h - 1, cluster[-1] + 1) :, :], axis=(0, 1))
                canvas_slice = img[max(0, cluster[0] - 24) : max(1, cluster[0] - 2), :]
                canvas_med = np.median(canvas_slice, axis=(0, 1)) if canvas_slice.size else band_med
                boundary = cluster[0]
                while boundary < cluster[-1]:
                    row_med = np.median(img[boundary, :], axis=0)
                    if float(np.abs(row_med - canvas_med).sum()) <= 10.0:
                        boundary += 1
                    else:
                        break
            color_shift = float(np.abs(band_med - canvas_med).sum())

            if not (touches_edge or cov >= 0.85 or color_shift >= 12.0):
                continue
            score = cov + (0.15 if touches_edge else 0.0) + (0.15 if color_shift >= 12.0 else 0.0)
            if best is None or score > best[0]:
                best = (score, boundary, cov)

        if best is None:
            return None
        _, boundary, cov = best
        if from_top:
            band_h = boundary + 1
            return (0, 0, w, band_h, round(cov, 3))
        band_y = boundary
        return (0, band_y, w, h - band_y, round(cov, 3))

    min_bar_h = max(20, int(0.03 * h))
    top_bar = scan_horizontal(min_bar_h, int(0.18 * h), from_top=True)
    bottom_bar = scan_horizontal(int(0.85 * h), h - min_bar_h, from_top=False)

    y_lo = top_bar[3] if top_bar is not None else 0
    y_hi = bottom_bar[1] if bottom_bar is not None else h
    eff_h = max(1, y_hi - y_lo)

    def scan_vertical(x_start: int, x_end: int, from_left: bool) -> tuple[int, int, int, int, float] | None:
        if x_end <= x_start or eff_h < 40:
            return None
        col_runs: dict[int, tuple[int, int, int]] = {}
        min_span = int(round(0.55 * h))
        for x in range(x_start, x_end):
            length, rs, re = _longest_run(v_edge[y_lo:y_hi, x], max_gap=4)
            if length >= min_span:
                col_runs[x] = (length, rs + y_lo, re + y_lo)
        if not col_runs:
            return None

        best: tuple[float, int, float] | None = None
        for cluster in _cluster_indices(sorted(col_runs)):
            best_col = max(cluster, key=lambda c: col_runs[c][0])
            length, rs, re = col_runs[best_col]
            cov = length / float(h)
            touches_edge = rs <= y_lo + int(0.05 * eff_h) or re >= y_hi - int(0.05 * eff_h)
            if from_left:
                band_med = np.median(img[y_lo:y_hi, : max(1, cluster[0])], axis=(0, 1))
                canvas_slice = img[y_lo:y_hi, min(w - 1, cluster[-1] + 2) : min(w, cluster[-1] + 24)]
                canvas_med = np.median(canvas_slice, axis=(0, 1)) if canvas_slice.size else band_med
                boundary = cluster[-1]
                while boundary > cluster[0]:
                    col_med = np.median(img[y_lo:y_hi, boundary], axis=0)
                    if float(np.abs(col_med - canvas_med).sum()) <= 10.0:
                        boundary -= 1
                    else:
                        break
            else:
                band_med = np.median(img[y_lo:y_hi, min(w - 1, cluster[-1] + 1) :], axis=(0, 1))
                canvas_slice = img[y_lo:y_hi, max(0, cluster[0] - 24) : max(1, cluster[0] - 2)]
                canvas_med = np.median(canvas_slice, axis=(0, 1)) if canvas_slice.size else band_med
                boundary = cluster[0]
                while boundary < cluster[-1]:
                    col_med = np.median(img[y_lo:y_hi, boundary], axis=0)
                    if float(np.abs(col_med - canvas_med).sum()) <= 10.0:
                        boundary += 1
                    else:
                        break
            color_shift = float(np.abs(band_med - canvas_med).sum())

            if not (touches_edge or cov >= 0.85 or color_shift >= 12.0):
                continue
            score = cov + (0.15 if touches_edge else 0.0) + (0.15 if color_shift >= 12.0 else 0.0)
            if best is None or score > best[0]:
                best = (score, boundary, cov)

        if best is None:
            return None
        _, boundary, cov = best
        if from_left:
            return (0, y_lo, boundary + 1, eff_h, round(cov, 3))
        return (boundary, y_lo, w - boundary, eff_h, round(cov, 3))

    min_side_w = max(48, int(0.06 * w))
    left_sidebar = scan_vertical(min_side_w, int(0.28 * w), from_left=True)
    right_sidebar = scan_vertical(int(0.72 * w), w - min_side_w, from_left=False)

    return {
        "topBar": top_bar,
        "bottomBar": bottom_bar,
        "leftSidebar": left_sidebar,
        "rightSidebar": right_sidebar,
    }


def _compute_safe_margins(fg_mask: np.ndarray, dpr: float) -> dict[str, float]:
    h, w = fg_mask.shape
    ys, xs = np.nonzero(fg_mask)
    if ys.size == 0:
        return {
            "top": _to_logical(h, dpr),
            "right": _to_logical(w, dpr),
            "bottom": _to_logical(h, dpr),
            "left": _to_logical(w, dpr),
        }
    return {
        "top": _to_logical(int(ys.min()), dpr),
        "right": _to_logical(w - 1 - int(xs.max()), dpr),
        "bottom": _to_logical(h - 1 - int(ys.max()), dpr),
        "left": _to_logical(int(xs.min()), dpr),
    }


def _border_perimeter_density(edge_mask: np.ndarray, box: tuple[int, int, int, int]) -> tuple[float, float]:
    """Return (min_side_coverage, mean_side_coverage) along a 3px perimeter band of box."""
    h, w = edge_mask.shape
    x, y, bw, bh = box
    x2, y2 = min(w, x + bw), min(h, y + bh)
    band = 2
    top = edge_mask[y : min(y2, y + band + 1), x:x2].any(axis=0).mean() if x2 > x else 0.0
    bot = edge_mask[max(y, y2 - band - 1) : y2, x:x2].any(axis=0).mean() if x2 > x else 0.0
    left = edge_mask[y:y2, x : min(x2, x + band + 1)].any(axis=1).mean() if y2 > y else 0.0
    right = edge_mask[y:y2, max(x, x2 - band - 1) : x2].any(axis=1).mean() if y2 > y else 0.0
    sides = (float(top), float(bot), float(left), float(right))
    return min(sides), sum(sides) / 4.0


def _estimate_container_bg(img: np.ndarray, box: tuple[int, int, int, int]) -> np.ndarray:
    x, y, bw, bh = box
    inset = min(5, max(2, min(bw, bh) // 6))
    inner = img[y + inset : y + bh - inset, x + inset : x + bw - inset]
    if inner.size == 0:
        inner = img[y : y + bh, x : x + bw]
    return np.median(inner.reshape(-1, 3), axis=0).round().astype(np.uint8)


def _measure_border_thickness(img: np.ndarray, box: tuple[int, int, int, int], local_bg: np.ndarray) -> tuple[int, int, int, int]:
    """Measure 0..4px border stroke thickness on (top, right, bottom, left) sides."""
    x, y, bw, bh = box
    max_stroke = min(4, bw // 4, bh // 4)
    if max_stroke <= 0:
        return (0, 0, 0, 0)

    def side_stroke(slices: list[np.ndarray]) -> int:
        stroke = 0
        for line in slices:
            if line.size == 0:
                break
            med = np.median(line.reshape(-1, 3), axis=0)
            if float(np.abs(med - local_bg.astype(np.float32)).sum()) > COLOR_DELTA_L1:
                stroke += 1
            else:
                break
        return stroke

    top_s = side_stroke([img[y + d, x + max_stroke : x + bw - max_stroke] for d in range(max_stroke)])
    bot_s = side_stroke([img[y + bh - 1 - d, x + max_stroke : x + bw - max_stroke] for d in range(max_stroke)])
    left_s = side_stroke([img[y + max_stroke : y + bh - max_stroke, x + d] for d in range(max_stroke)])
    right_s = side_stroke([img[y + max_stroke : y + bh - max_stroke, x + bw - 1 - d] for d in range(max_stroke)])
    return (top_s, right_s, bot_s, left_s)


def _is_solid_control_not_container(
    img: np.ndarray,
    hsv: np.ndarray,
    box: tuple[int, int, int, int],
    global_bg: np.ndarray,
) -> bool:
    """Reject solid-filled buttons/chips/media swatches so they stay contentBlocks, not containers."""
    x, y, bw, bh = box
    h, w = img.shape[:2]
    local_bg = _estimate_container_bg(img, box)
    dist_from_global = float(np.abs(local_bg.astype(np.int16) - global_bg.astype(np.int16)).sum())
    if dist_from_global <= 40.0:
        return False

    inset = min(4, max(1, min(bw, bh) // 6))
    inner_hsv = hsv[y + inset : y + bh - inset, x + inset : x + bw - inset]
    inner_bgr = img[y + inset : y + bh - inset, x + inset : x + bw - inset]
    if inner_hsv.size == 0 or inner_bgr.size == 0:
        return True

    med_sat = float(np.median(inner_hsv[:, :, 1]))
    med_val = float(np.median(inner_hsv[:, :, 2]))
    # High-chroma button/pill (e.g. primary CTA); require V >= 80 so near-black neutral surfaces stay eligible.
    if med_sat >= 95.0 and med_val >= 80.0 and bh <= 64 and bw <= 360 and (bw * bh) < 0.08 * w * h:
        return True

    # Uniformly solid filled rectangle with no distinct border stroke and no internal ink.
    strokes = _measure_border_thickness(img, box, local_bg)
    inner_ink = _l1_diff_mask(inner_bgr, local_bg, COLOR_DELTA_L1)
    if sum(strokes) == 0 and float(inner_ink.mean()) < 0.01 and (bw * bh) < 0.08 * w * h:
        return True
    return False


def _snap_box_off_bg_halo(
    img: np.ndarray,
    box: tuple[int, int, int, int],
    ref_bg: np.ndarray,
) -> tuple[int, int, int, int]:
    """Trim 1px Canny/Gaussian outer halo rows/columns that still match the surrounding background."""
    x, y, bw, bh = box
    if bw <= 8 or bh <= 8:
        return box

    def is_bg_line(line: np.ndarray) -> bool:
        med = np.median(line.reshape(-1, 3), axis=0)
        return float(np.abs(med - ref_bg.astype(np.float32)).sum()) <= 10.0

    for _ in range(2):
        if bh > CONTAINER_MIN_H and is_bg_line(img[y, x + 2 : x + bw - 2]):
            y += 1
            bh -= 1
        if bh > CONTAINER_MIN_H and is_bg_line(img[y + bh - 1, x + 2 : x + bw - 2]):
            bh -= 1
        if bw > CONTAINER_MIN_W and is_bg_line(img[y + 2 : y + bh - 2, x]):
            x += 1
            bw -= 1
        if bw > CONTAINER_MIN_W and is_bg_line(img[y + 2 : y + bh - 2, x + bw - 1]):
            bw -= 1
    return (x, y, bw, bh)


def _detect_containers(
    img: np.ndarray,
    hsv: np.ndarray,
    edges: np.ndarray,
    global_bg: np.ndarray,
    chrome_bands: dict[str, tuple[int, int, int, int, float] | None],
) -> list[dict[str, Any]]:
    h, w = img.shape[:2]
    viewport_area = float(w * h)
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (3, 3))
    closed = cv2.morphologyEx(edges, cv2.MORPH_CLOSE, kernel)

    contours, _ = cv2.findContours(closed, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)
    chrome_boxes = [b[:4] for b in chrome_bands.values() if b is not None]

    candidates: list[tuple[int, int, int, int]] = []
    for cnt in contours:
        x, y, bw, bh = cv2.boundingRect(cnt)
        if bw < CONTAINER_MIN_W or bh < CONTAINER_MIN_H:
            continue
        bbox_area = float(bw * bh)
        if bbox_area >= CONTAINER_MAX_AREA_RATIO * viewport_area:
            continue

        fill_ratio = cv2.contourArea(cnt) / bbox_area
        min_side, mean_side = _border_perimeter_density(closed, (x, y, bw, bh))
        is_rect = fill_ratio >= CONTAINER_FILL_MIN or (min_side >= 0.65 and mean_side >= 0.78)
        if not is_rect:
            continue

        box = (x, y, bw, bh)
        if any(_box_iou(box, cb) >= 0.80 for cb in chrome_boxes):
            continue
        if _is_solid_control_not_container(img, hsv, box, global_bg):
            continue
        candidates.append(box)

    # Sort outermost (largest area) first so double-border deduplication always keeps outer strokes.
    candidates.sort(key=lambda b: b[2] * b[3], reverse=True)
    kept: list[tuple[int, int, int, int]] = []
    for box in candidates:
        if any(_box_iou(box, prev) >= DOUBLE_BORDER_IOU for prev in kept):
            continue
        kept.append(box)

    # Geometric containment tree (independent of filtered RETR_TREE indices).
    parent_idx: list[int | None] = [None] * len(kept)
    for i, box in enumerate(kept):
        best_parent: int | None = None
        best_area = float("inf")
        for j, outer in enumerate(kept):
            if i == j:
                continue
            outer_area = outer[2] * outer[3]
            if outer_area < best_area and _contains_box(outer, box, min_ratio=0.90):
                best_parent = j
                best_area = float(outer_area)
        parent_idx[i] = best_parent

    depths: list[int] = [0] * len(kept)
    for i in range(len(kept)):
        d = 0
        cur = parent_idx[i]
        seen = {i}
        while cur is not None and cur not in seen:
            seen.add(cur)
            d += 1
            cur = parent_idx[cur]
        depths[i] = d

    # Deterministic reading order grouped by nesting depth so parent IDs precede children.
    order = sorted(range(len(kept)), key=lambda i: (depths[i], kept[i][1] // 16, kept[i][0]))
    id_by_orig = {orig_i: f"C{rank + 1}" for rank, orig_i in enumerate(order)}

    records: list[dict[str, Any]] = []
    bg_by_id: dict[str, np.ndarray] = {}
    for orig_i in order:
        p_id = id_by_orig[parent_idx[orig_i]] if parent_idx[orig_i] is not None else None
        outer_bg = bg_by_id[p_id] if p_id is not None else global_bg
        box = _snap_box_off_bg_halo(img, kept[orig_i], outer_bg)
        local_bg = _estimate_container_bg(img, box)
        strokes = _measure_border_thickness(img, box, local_bg)
        cid = id_by_orig[orig_i]
        bg_by_id[cid] = local_bg
        records.append(
            {
                "id": cid,
                "parentId": p_id,
                "depth": depths[orig_i],
                "_rawBox": box,
                "_localBg": local_bg,
                "_strokes": strokes,
            }
        )

    # Compute inner padding (ignoring 3px border stroke) and nearest sibling gap.
    for rec in records:
        x, y, bw, bh = rec["_rawBox"]
        local_bg = rec["_localBg"]
        top_s, right_s, bot_s, left_s = rec["_strokes"]
        # Ignore at least 3px around the outer border stroke so stroke pixels never count as content.
        ign_top = max(3, top_s + 1)
        ign_right = max(3, right_s + 1)
        ign_bot = max(3, bot_s + 1)
        ign_left = max(3, left_s + 1)

        rx1, ry1 = x + ign_left, y + ign_top
        rx2, ry2 = x + bw - ign_right, y + bh - ign_bot
        if rx2 > rx1 and ry2 > ry1:
            inner_roi = img[ry1:ry2, rx1:rx2]
            inner_mask = _l1_diff_mask(inner_roi, local_bg, COLOR_DELTA_L1)
            # Capture subtle low-contrast internal edges without pulling in 1px pure-background Canny halos.
            if rx2 - rx1 > 2 and ry2 - ry1 > 2:
                subtle_edge = (edges[ry1 + 1 : ry2 - 1, rx1 + 1 : rx2 - 1] > 0) & _l1_diff_mask(
                    inner_roi[1:-1, 1:-1], local_bg, 10
                )
                inner_mask[1:-1, 1:-1] |= subtle_edge
            # Exclude corner-arc exterior pixels of rounded rectangles (border-radius) from padding ink.
            corner_cut = min(14, (rx2 - rx1) // 6, (ry2 - ry1) // 4)
            if corner_cut >= 3:
                ih, iw = inner_mask.shape
                for cy_c, cx_c in ((0, 0), (0, iw - corner_cut), (ih - corner_cut, 0), (ih - corner_cut, iw - corner_cut)):
                    inner_mask[cy_c : cy_c + corner_cut, cx_c : cx_c + corner_cut] = False
            ys, xs = np.nonzero(inner_mask)
            if ys.size > 0:
                ix1 = rx1 + int(xs.min())
                ix2 = rx1 + int(xs.max())
                iy1 = ry1 + int(ys.min())
                iy2 = ry1 + int(ys.max())
                rec["_rawPadding"] = {
                    "top": max(0, iy1 - (y + top_s)),
                    "right": max(0, (x + bw - 1 - right_s) - ix2),
                    "bottom": max(0, (y + bh - 1 - bot_s) - iy2),
                    "left": max(0, ix1 - (x + left_s)),
                }
            else:
                rec["_rawPadding"] = None
        else:
            rec["_rawPadding"] = None

        siblings = [other["_rawBox"] for other in records if other["id"] != rec["id"] and other["parentId"] == rec["parentId"]]
        rec["_rawSiblingGap"] = min((_box_gap(rec["_rawBox"], sb) for sb in siblings), default=None)

    return records


def _build_content_ink_mask(
    img: np.ndarray,
    edges: np.ndarray,
    global_bg: np.ndarray,
    chrome_bands: dict[str, tuple[int, int, int, int, float] | None],
    containers: list[dict[str, Any]],
) -> np.ndarray:
    """Build foreground ink mask using local backgrounds inside chrome/containers and masking border strokes."""
    h, w = img.shape[:2]
    mask = _l1_diff_mask(img, global_bg, COLOR_DELTA_L1) | ((edges > 0) & _l1_diff_mask(img, global_bg, 10))

    # Subtract each chrome band's own background and erase its 3px divider edge.
    for name, band in chrome_bands.items():
        if band is None:
            continue
        bx, by, bw, bh, _ = band
        chrome_bg = _estimate_container_bg(img, (bx, by, bw, bh))
        mask[by : by + bh, bx : bx + bw] = _l1_diff_mask(img[by : by + bh, bx : bx + bw], chrome_bg, COLOR_DELTA_L1)
        if name == "topBar":
            mask[max(0, by + bh - 4) : min(h, by + bh + 2), bx : bx + bw] = False
        elif name == "bottomBar":
            mask[max(0, by - 2) : min(h, by + 4), bx : bx + bw] = False
        elif name == "leftSidebar":
            mask[by : by + bh, max(0, bx + bw - 4) : min(w, bx + bw + 2)] = False
        elif name == "rightSidebar":
            mask[by : by + bh, max(0, bx - 2) : min(w, bx + 4)] = False

    # Process containers outer-to-inner so nested containers use their own local background.
    for rec in sorted(containers, key=lambda r: r["depth"]):
        cx, cy, cw, ch = rec["_rawBox"]
        local_bg = rec["_localBg"]
        roi = img[cy : cy + ch, cx : cx + cw]
        mask[cy : cy + ch, cx : cx + cw] = _l1_diff_mask(roi, local_bg, COLOR_DELTA_L1)
        if cw > 8 and ch > 8:
            subtle_edge = (edges[cy + 4 : cy + ch - 4, cx + 4 : cx + cw - 4] > 0) & _l1_diff_mask(
                roi[4:-4, 4:-4], local_bg, 10
            )
            mask[cy + 4 : cy + ch - 4, cx + 4 : cx + cw - 4] |= subtle_edge

    # Mask out 3px container perimeter strokes (plus 1px halo) after local fills are computed.
    for rec in containers:
        cx, cy, cw, ch = rec["_rawBox"]
        top_s, right_s, bot_s, left_s = rec["_strokes"]
        mt = max(3, top_s + 1)
        mr = max(3, right_s + 1)
        mb = max(3, bot_s + 1)
        ml = max(3, left_s + 1)
        mask[cy : min(h, cy + mt), cx : cx + cw] = False
        mask[max(0, cy + ch - mb) : cy + ch, cx : cx + cw] = False
        mask[cy : cy + ch, cx : min(w, cx + ml)] = False
        mask[cy : cy + ch, max(0, cx + cw - mr) : cx + cw] = False

    return mask


def _extract_content_blocks(
    img: np.ndarray,
    hsv: np.ndarray,
    ink_mask: np.ndarray,
    containers: list[dict[str, Any]],
    dpr: float,
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    """Extract content blocks while keeping closely-spaced compact widgets separate from coalesced text lines."""
    mask_u8 = (ink_mask.astype(np.uint8)) * 255
    k_small = cv2.getStructuringElement(cv2.MORPH_RECT, (3, 3))
    base = cv2.morphologyEx(mask_u8, cv2.MORPH_CLOSE, k_small)

    # Separate compact solid controls/widgets from sparse text glyphs before horizontal line closing
    # so adjacent tiny widgets (e.g. 4px apart) do not merge into a single blob.
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(base, connectivity=8)
    solid_boxes: list[tuple[int, int, int, int]] = []
    glyph_mask = np.zeros_like(base)

    for lbl in range(1, num_labels):
        x = int(stats[lbl, cv2.CC_STAT_LEFT])
        y = int(stats[lbl, cv2.CC_STAT_TOP])
        bw = int(stats[lbl, cv2.CC_STAT_WIDTH])
        bh = int(stats[lbl, cv2.CC_STAT_HEIGHT])
        area = int(stats[lbl, cv2.CC_STAT_AREA])
        fill = area / float(max(1, bw * bh))
        if bw >= CONTENT_MIN_DIM and bh >= CONTENT_MIN_DIM and fill >= 0.65:
            solid_boxes.append((x, y, bw, bh))
        else:
            glyph_mask[labels == lbl] = 255

    k_horiz = cv2.getStructuringElement(cv2.MORPH_RECT, (15, 3))
    coalesced = cv2.morphologyEx(glyph_mask, cv2.MORPH_CLOSE, k_horiz)
    g_num, _, g_stats, _ = cv2.connectedComponentsWithStats(coalesced, connectivity=8)
    glyph_boxes: list[tuple[int, int, int, int, bool, float]] = []
    for lbl in range(1, g_num):
        x = int(g_stats[lbl, cv2.CC_STAT_LEFT])
        y = int(g_stats[lbl, cv2.CC_STAT_TOP])
        bw = int(g_stats[lbl, cv2.CC_STAT_WIDTH])
        bh = int(g_stats[lbl, cv2.CC_STAT_HEIGHT])
        area = int(g_stats[lbl, cv2.CC_STAT_AREA])
        fill = area / float(max(1, bw * bh))
        if bw >= CONTENT_MIN_DIM and bh >= CONTENT_MIN_DIM:
            glyph_boxes.append((x, y, bw, bh, False, fill))

    all_boxes: list[tuple[int, int, int, int, bool, float]] = [
        (x, y, bw, bh, True, 1.0) for (x, y, bw, bh) in solid_boxes
    ] + glyph_boxes
    all_boxes.sort(key=lambda b: (b[1] // 12, b[0]))

    def deepest_container_id(box: tuple[int, int, int, int]) -> str | None:
        best_id: str | None = None
        best_key = (-1, float("inf"))
        for rec in containers:
            cbox = rec["_rawBox"]
            if _contains_box(cbox, box, min_ratio=0.75):
                key = (rec["depth"], -(cbox[2] * cbox[3]))
                if key > best_key:
                    best_key = key
                    best_id = rec["id"]
        return best_id

    blocks: list[dict[str, Any]] = []
    for idx, (x, y, bw, bh, is_solid, fill) in enumerate(all_boxes, start=1):
        box = (x, y, bw, bh)
        lw, lh = bw / dpr, bh / dpr
        min_dim = min(lw, lh)
        max_dim = max(lw, lh)
        aspect = lw / max(lh, 0.1)
        med_sat = float(np.median(hsv[y : y + bh, x : x + bw, 1]))
        med_val = float(np.median(hsv[y : y + bh, x : x + bw, 2]))

        # Flag small-widget candidates only for compact solid widgets or near-square icon glyphs,
        # avoiding false positives on ordinary short text words.
        is_small_widget = min_dim < AA_TARGET_PX and max_dim <= 44.0 and (
            (is_solid and 0.35 <= aspect <= 2.5)
            or (not is_solid and 0.65 <= aspect <= 1.55 and fill >= 0.45 and max_dim <= 28.0)
        )
        if is_small_widget:
            kind = "small-widget-candidate"
        elif med_sat >= 110.0 and med_val >= 80.0 and 22.0 <= lh <= 64.0 and lw <= 360.0:
            kind = "control-or-badge"
        elif lh <= 32.0 and aspect >= 2.2:
            kind = "text-line-or-heading"
        elif lh <= 64.0 and lw <= 320.0 and aspect >= 0.4:
            kind = "control-or-badge"
        else:
            kind = "media-or-block"

        blocks.append(
            {
                "id": f"B{idx}",
                "containerId": deepest_container_id(box),
                "kind": kind,
                "bbox": _bbox_logical(box, dpr),
                "_rawBox": box,
            }
        )

    # Identify small isolated visual candidates (<24px AA warning, <44px AAA advisory) & tight spacing (<8px).
    small_recs: list[dict[str, Any]] = []
    for blk in blocks:
        lw = blk["bbox"]["width"]
        lh = blk["bbox"]["height"]
        min_dim = min(lw, lh)
        max_dim = max(lw, lh)
        if blk["kind"] == "text-line-or-heading":
            continue
        if min_dim < AAA_TARGET_PX and max_dim <= 72.0:
            small_recs.append(blk)

    tight_pairs: list[dict[str, Any]] = []
    nearest_gap: dict[str, float | None] = {blk["id"]: None for blk in small_recs}
    for i, a in enumerate(small_recs):
        for b in small_recs[i + 1 :]:
            gap_logical = _to_logical(_box_gap(a["_rawBox"], b["_rawBox"]), dpr)
            if nearest_gap[a["id"]] is None or gap_logical < nearest_gap[a["id"]]:
                nearest_gap[a["id"]] = gap_logical
            if nearest_gap[b["id"]] is None or gap_logical < nearest_gap[b["id"]]:
                nearest_gap[b["id"]] = gap_logical
            if gap_logical < TIGHT_GAP_PX:
                tight_pairs.append(
                    {
                        "firstBlockId": a["id"],
                        "secondBlockId": b["id"],
                        "containerId": a["containerId"] if a["containerId"] == b["containerId"] else None,
                        "gapPx": gap_logical,
                    }
                )

    small_items: list[dict[str, Any]] = []
    aa_count = 0
    for blk in small_recs:
        min_dim = round(min(blk["bbox"]["width"], blk["bbox"]["height"]), 1)
        is_aa = min_dim < AA_TARGET_PX
        if is_aa:
            aa_count += 1
        small_items.append(
            {
                "blockId": blk["id"],
                "containerId": blk["containerId"],
                "bbox": blk["bbox"],
                "minDimPx": min_dim,
                "severity": "aa-below-24px" if is_aa else "aaa-below-44px",
                "nearestCandidateGapPx": nearest_gap[blk["id"]],
                "_rawBox": blk["_rawBox"],
            }
        )

    visual_candidates = {
        "note": (
            "Visual pixel bounding boxes only; cannot prove CSS hit-area expansion, "
            "invisible touch padding, or verified DOM interactive target size."
        ),
        "smallTargetsAaCount": aa_count,
        "smallTargetsAaaCount": len(small_items),
        "tightSpacingCount": len(tight_pairs),
        "smallTargets": small_items,
        "tightSpacingPairs": tight_pairs,
    }
    return blocks, visual_candidates


def _detect_salience_hotspots(
    img: np.ndarray,
    hsv: np.ndarray,
    gray: np.ndarray,
    global_bg: np.ndarray,
    dpr: float,
) -> dict[str, Any]:
    h, w = img.shape[:2]
    viewport_area = float(w * h)
    bg_luma = int(round(0.114 * global_bg[0] + 0.587 * global_bg[1] + 0.299 * global_bg[2]))
    k_close = cv2.getStructuringElement(cv2.MORPH_RECT, (5, 5))

    hotspots: list[dict[str, Any]] = []

    # 1. High-chroma focal regions (primary accent CTAs, badges, colored banners).
    chroma_mask = ((hsv[:, :, 1] >= 110) & (hsv[:, :, 2] >= 80)).astype(np.uint8) * 255
    chroma_closed = cv2.morphologyEx(chroma_mask, cv2.MORPH_CLOSE, k_close)
    c_num, _, c_stats, _ = cv2.connectedComponentsWithStats(chroma_closed, connectivity=8)
    for lbl in range(1, c_num):
        x = int(c_stats[lbl, cv2.CC_STAT_LEFT])
        y = int(c_stats[lbl, cv2.CC_STAT_TOP])
        bw = int(c_stats[lbl, cv2.CC_STAT_WIDTH])
        bh = int(c_stats[lbl, cv2.CC_STAT_HEIGHT])
        area = bw * bh
        if area < 200 or area >= 0.25 * viewport_area:
            continue
        mean_sat = round(float(hsv[y : y + bh, x : x + bw, 1].mean()), 1)
        hotspots.append(
            {
                "bbox": _bbox_logical((x, y, bw, bh), dpr),
                "reason": "high-chroma",
                "meanSaturation": mean_sat,
                "areaRatio": round(area / viewport_area, 4),
                "_rawBox": (x, y, bw, bh),
                "_score": 2.0 + (mean_sat / 255.0) + (area / viewport_area),
            }
        )

    # 2. High-contrast solid achromatic focal blocks (e.g. solid black CTA on white page).
    hc_mask = ((np.abs(gray.astype(np.int16) - bg_luma) >= 150) & (hsv[:, :, 1] < 110)).astype(np.uint8) * 255
    hc_closed = cv2.morphologyEx(hc_mask, cv2.MORPH_CLOSE, k_close)
    h_num, _, h_stats, _ = cv2.connectedComponentsWithStats(hc_closed, connectivity=8)
    for lbl in range(1, h_num):
        x = int(h_stats[lbl, cv2.CC_STAT_LEFT])
        y = int(h_stats[lbl, cv2.CC_STAT_TOP])
        bw = int(h_stats[lbl, cv2.CC_STAT_WIDTH])
        bh = int(h_stats[lbl, cv2.CC_STAT_HEIGHT])
        px_area = int(h_stats[lbl, cv2.CC_STAT_AREA])
        area = bw * bh
        # Require substantial height & fill so ordinary dark text lines are never flagged as focal CTAs.
        if min(bw, bh) < 28 or area < 900 or area >= 0.25 * viewport_area:
            continue
        if px_area / float(area) < 0.55:
            continue
        box = (x, y, bw, bh)
        if any(_box_iou(box, prev["_rawBox"]) >= 0.5 for prev in hotspots):
            continue
        hotspots.append(
            {
                "bbox": _bbox_logical(box, dpr),
                "reason": "high-contrast-block",
                "meanSaturation": round(float(hsv[y : y + bh, x : x + bw, 1].mean()), 1),
                "areaRatio": round(area / viewport_area, 4),
                "_rawBox": box,
                "_score": 1.0 + (area / viewport_area),
            }
        )

    hotspots.sort(key=lambda item: item["_score"], reverse=True)
    cleaned = [
        {k: v for k, v in item.items() if not k.startswith("_")}
        for item in hotspots[:12]
    ]
    return {"count": len(hotspots), "items": cleaned}


def _draw_dashed_rect(
    canvas: np.ndarray,
    box: tuple[int, int, int, int],
    color: tuple[int, int, int],
    thickness: int = 2,
    dash: int = 8,
) -> None:
    x, y, bw, bh = box
    x2, y2 = x + bw - 1, y + bh - 1
    for sx in range(x, x2, dash * 2):
        cv2.line(canvas, (sx, y), (min(sx + dash, x2), y), color, thickness)
        cv2.line(canvas, (sx, y2), (min(sx + dash, x2), y2), color, thickness)
    for sy in range(y, y2, dash * 2):
        cv2.line(canvas, (x, sy), (x, min(sy + dash, y2)), color, thickness)
        cv2.line(canvas, (x2, sy), (x2, min(sy + dash, y2)), color, thickness)


def _draw_label(
    canvas: np.ndarray,
    text: str,
    origin: tuple[int, int],
    bg_color: tuple[int, int, int],
    fg_color: tuple[int, int, int] = (255, 255, 255),
) -> None:
    font = cv2.FONT_HERSHEY_SIMPLEX
    scale, thickness = 0.42, 1
    (tw, th), baseline = cv2.getTextSize(text, font, scale, thickness)
    h, w = canvas.shape[:2]
    x = max(0, min(origin[0], w - tw - 6))
    y = max(th + 4, min(origin[1], h - baseline - 2))
    cv2.rectangle(canvas, (x, y - th - 3), (x + tw + 5, y + baseline + 1), bg_color, -1)
    cv2.putText(canvas, text, (x + 2, y - 1), font, scale, fg_color, thickness, cv2.LINE_AA)


def _render_annotated(
    img: np.ndarray,
    chrome_bands: dict[str, tuple[int, int, int, int, float] | None],
    containers: list[dict[str, Any]],
    blocks: list[dict[str, Any]],
    small_targets: list[dict[str, Any]],
    dpr: float,
    dpr_assumed: bool,
) -> np.ndarray:
    canvas = img.copy()
    h, w = canvas.shape[:2]

    # 1. Chrome bands: translucent blue tint + dashed border.
    blue_tint = (220, 140, 40)
    blue_edge = (210, 110, 20)
    for name, band in chrome_bands.items():
        if band is None:
            continue
        bx, by, bw, bh, _ = band
        roi = canvas[by : by + bh, bx : bx + bw]
        tint = np.full_like(roi, blue_tint)
        canvas[by : by + bh, bx : bx + bw] = cv2.addWeighted(roi, 0.88, tint, 0.12, 0)
        _draw_dashed_rect(canvas, (bx, by, bw, bh), blue_edge, thickness=2)
        _draw_label(canvas, name, (bx + 4, by + 16), blue_edge)

    # 2. Content blocks: green outlines.
    green = (40, 180, 60)
    for blk in blocks:
        x, y, bw, bh = blk["_rawBox"]
        cv2.rectangle(canvas, (x, y), (x + bw - 1, y + bh - 1), green, 1)

    # 3. Bordered containers: orange outlines with ID + depth labels.
    orange = (0, 140, 255)
    for rec in containers:
        x, y, bw, bh = rec["_rawBox"]
        cv2.rectangle(canvas, (x, y), (x + bw - 1, y + bh - 1), orange, 2)
        _draw_label(canvas, f"{rec['id']} (d{rec['depth']})", (x + 2, max(16, y + 14)), orange)

    # 4. Small/cramped visual candidates: red outlines on top for immediate visibility.
    red = (40, 40, 230)
    for item in small_targets:
        x, y, bw, bh = item["_rawBox"]
        cv2.rectangle(canvas, (x, y), (x + bw - 1, y + bh - 1), red, 2)
        lw, lh = item["bbox"]["width"], item["bbox"]["height"]
        tag = f"{int(round(lw))}x{int(round(lh))}"
        _draw_label(canvas, tag, (x, max(14, y - 3)), red)

    # 5. Append compact bottom legend strip so original (x, y) pixels remain unobstructed.
    strip_h = 28
    legend = np.full((strip_h, w, 3), (28, 32, 38), dtype=np.uint8)
    entries = [
        (blue_edge, "Chrome"),
        (orange, "Container C#(d#)"),
        (green, "Content"),
        (red, "Small/Cramped"),
    ]
    cx = 10
    for color, label in entries:
        if cx + 90 > w:
            break
        cv2.rectangle(legend, (cx, 8), (cx + 12, 20), color, -1)
        cv2.putText(legend, label, (cx + 16, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (235, 238, 242), 1, cv2.LINE_AA)
        (tw, _), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.4, 1)
        cx += 28 + tw

    dpr_note = f"DPR:{dpr:g}{'*' if dpr_assumed else ''}"
    (dw, _), _ = cv2.getTextSize(dpr_note, cv2.FONT_HERSHEY_SIMPLEX, 0.4, 1)
    if cx + dw + 12 < w:
        cv2.putText(
            legend,
            dpr_note,
            (w - dw - 10, 18),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.4,
            (180, 190, 205),
            1,
            cv2.LINE_AA,
        )

    return np.vstack([canvas, legend])


def _write_crops(
    img: np.ndarray,
    out_path: Path,
    chrome_bands: dict[str, tuple[int, int, int, int, float] | None],
    containers: list[dict[str, Any]],
    max_crops: int,
) -> list[str]:
    if max_crops <= 0:
        return []
    crops_dir = out_path / "crops"
    crops_dir.mkdir(parents=True, exist_ok=True)
    h, w = img.shape[:2]
    written: list[str] = []

    def save_slice(filename: str, box: tuple[int, int, int, int]) -> None:
        x, y, bw, bh = box
        pad = 4
        x1, y1 = max(0, x - pad), max(0, y - pad)
        x2, y2 = min(w, x + bw + pad), min(h, y + bh + pad)
        if x2 > x1 and y2 > y1:
            cv2.imwrite(str(crops_dir / filename), img[y1:y2, x1:x2])
            written.append(f"crops/{filename}")

    for idx, rec in enumerate(containers, start=1):
        if len(written) >= max_crops:
            break
        save_slice(f"container_{idx:02d}.png", rec["_rawBox"])

    for name, band in chrome_bands.items():
        if band is None or len(written) >= max_crops:
            continue
        save_slice(f"chrome_{name}.png", band[:4])

    return written


def analyze_screenshot(
    image_path: str | os.PathLike[str],
    dpr: float | None = None,
    out_dir: str | os.PathLike[str] | None = None,
    crop: bool = False,
    max_crops: int = 12,
) -> dict[str, Any]:
    """Analyze a UI screenshot and return a structured 4-layer visual audit report."""
    if dpr is None:
        dpr_val = 1.0
        dpr_assumed = True
    else:
        dpr_val = float(dpr)
        if not math.isfinite(dpr_val) or dpr_val <= 0:
            raise ValueError("dpr must be a finite positive number")
        dpr_assumed = False

    if max_crops < 0:
        raise ValueError("max_crops must be >= 0")
    if crop and out_dir is None:
        raise ValueError("crop=True requires out_dir to be specified")

    img = _load_bgr_image(image_path)
    h, w = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    blurred_gray = cv2.GaussianBlur(gray, (3, 3), 0)
    blurred_bgr = cv2.GaussianBlur(img, (3, 3), 0)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    edges = cv2.Canny(blurred_gray, CANNY_LOW, CANNY_HIGH)

    # Layer 1: Dominant background, foreground mask, safe margins, and outer chrome bands.
    bg_bgr = _estimate_border_background(img)
    fg_mask = _l1_diff_mask(img, bg_bgr, COLOR_DELTA_L1) | (edges > 0)
    safe_margins = _compute_safe_margins(fg_mask, dpr_val)
    chrome_bands = _detect_chrome_bands(img, blurred_bgr)

    # Layer 2: Bordered containers, nesting tree, inner padding, and sibling gaps.
    container_recs = _detect_containers(img, hsv, edges, bg_bgr, chrome_bands)

    # Layer 3: Content/ink blocks and small/cramped visual target candidates.
    ink_mask = _build_content_ink_mask(img, edges, bg_bgr, chrome_bands, container_recs)
    block_recs, visual_candidates = _extract_content_blocks(img, hsv, ink_mask, container_recs, dpr_val)

    # Layer 4: Whitespace ratio, edge density, and visual salience hotspots.
    whitespace_ratio = round(float(np.mean(~fg_mask)), 3)
    edge_density = round(float(np.mean(edges > 0)), 4)
    salience = _detect_salience_hotspots(img, hsv, gray, bg_bgr, dpr_val)

    def serialize_chrome(band: tuple[int, int, int, int, float] | None) -> dict[str, float] | None:
        if band is None:
            return None
        res = _bbox_logical(band[:4], dpr_val)
        res["coverage"] = band[4]
        return res

    serialized_containers = []
    for rec in container_recs:
        pad = rec["_rawPadding"]
        serialized_containers.append(
            {
                "id": rec["id"],
                "parentId": rec["parentId"],
                "depth": rec["depth"],
                "bbox": _bbox_logical(rec["_rawBox"], dpr_val),
                "padding": (
                    {k: _to_logical(v, dpr_val) for k, v in pad.items()} if pad is not None else None
                ),
                "nearestSiblingGapPx": (
                    _to_logical(rec["_rawSiblingGap"], dpr_val) if rec["_rawSiblingGap"] is not None else None
                ),
            }
        )

    by_kind: dict[str, int] = {}
    serialized_blocks = []
    for blk in block_recs:
        by_kind[blk["kind"]] = by_kind.get(blk["kind"], 0) + 1
        serialized_blocks.append({k: v for k, v in blk.items() if not k.startswith("_")})

    clean_small_targets = [
        {k: v for k, v in item.items() if not k.startswith("_")}
        for item in visual_candidates["smallTargets"]
    ]
    serialized_candidates = {
        **visual_candidates,
        "smallTargets": clean_small_targets,
    }

    unverified = [
        "CSS hit-area expansion (::after/invisible padding), pointer-events, and verified DOM interactive target size",
        "Accessible names, ARIA roles/states, form label associations, and screen-reader announcements",
        "Keyboard tab order, focus traps, skip links, and runtime :focus / :focus-visible indicators",
        "User comprehension, copy clarity, mental-model fit, and real task performance",
    ]
    if dpr_assumed:
        unverified.insert(
            0,
            "Device Pixel Ratio (DPR) was not provided and defaulted to 1.0; logical px values may be scaled on HiDPI screenshots",
        )

    report: dict[str, Any] = {
        "evidenceLevel": "visual-pixel-measurement",
        "viewport": {
            "rawWidth": w,
            "rawHeight": h,
            "logicalWidth": _to_logical(w, dpr_val),
            "logicalHeight": _to_logical(h, dpr_val),
            "dpr": dpr_val,
            "dprAssumed": dpr_assumed,
        },
        "chrome": {
            "backgroundBgr": [int(v) for v in bg_bgr],
            "backgroundHex": _bgr_to_hex(bg_bgr),
            "safeMargins": safe_margins,
            "topBar": serialize_chrome(chrome_bands["topBar"]),
            "bottomBar": serialize_chrome(chrome_bands["bottomBar"]),
            "leftSidebar": serialize_chrome(chrome_bands["leftSidebar"]),
            "rightSidebar": serialize_chrome(chrome_bands["rightSidebar"]),
        },
        "containers": {
            "count": len(serialized_containers),
            "maxNestingDepth": max((c["depth"] for c in serialized_containers), default=0),
            "excessiveNestingCount": sum(1 for c in serialized_containers if c["depth"] >= 3),
            "items": serialized_containers,
        },
        "contentBlocks": {
            "count": len(serialized_blocks),
            "byKind": by_kind,
            "items": serialized_blocks,
        },
        "visualCandidates": serialized_candidates,
        "metrics": {
            "whitespaceRatio": whitespace_ratio,
            "edgeDensity": edge_density,
            "salienceHotspots": salience,
        },
        "unverified": unverified,
    }

    if out_dir is not None:
        out_path = Path(out_dir)
        out_path.mkdir(parents=True, exist_ok=True)
        annotated = _render_annotated(
            img,
            chrome_bands,
            container_recs,
            block_recs,
            visual_candidates["smallTargets"],
            dpr_val,
            dpr_assumed,
        )
        cv2.imwrite(str(out_path / "annotated.png"), annotated)
        crop_files = _write_crops(img, out_path, chrome_bands, container_recs, max_crops) if crop else []
        report["artifacts"] = {
            "reportJson": "report.json",
            "annotatedPng": "annotated.png",
            "crops": crop_files,
        }
        (out_path / "report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    return report


def _build_arg_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Decompose a UI screenshot into chrome, bordered containers, content blocks, and salience metrics."
    )
    parser.add_argument("image", help="Path to PNG/JPG/WebP screenshot.")
    parser.add_argument(
        "--dpr",
        type=float,
        default=None,
        help="Device Pixel Ratio (e.g. 1.0, 2.0). Defaults to 1.0 with dprAssumed=true if omitted.",
    )
    parser.add_argument(
        "--out-dir",
        default=None,
        help="Directory to write report.json, annotated.png, and optional crops/.",
    )
    parser.add_argument(
        "--crop",
        action="store_true",
        help="Export cropped PNG slices of detected containers/chrome (requires --out-dir).",
    )
    parser.add_argument(
        "--max-crops",
        type=int,
        default=12,
        help="Maximum number of crop PNG slices to write (default: 12).",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = _build_arg_parser()
    args = parser.parse_args(argv)
    try:
        report = analyze_screenshot(
            args.image,
            dpr=args.dpr,
            out_dir=args.out_dir,
            crop=args.crop,
            max_crops=args.max_crops,
        )
    except Exception as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1

    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
