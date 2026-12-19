#!/usr/bin/env python3
"""Extract the couple cartoon from hero.jpeg with edge-connected flood fill."""

from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public" / "hero.jpeg"
OUT = ROOT / "public" / "couple-cutout.png"
PREVIEW = Path("/tmp/pink-sakura-cutout-preview.png")


def outline_barriers(bgr: np.ndarray) -> np.ndarray:
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (3, 3), 0)
    edges = cv2.Canny(blur, 24, 82)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    barriers = cv2.dilate(edges, kernel, iterations=1)
    barriers = cv2.morphologyEx(barriers, cv2.MORPH_CLOSE, kernel, iterations=1)
    return barriers


def flood_from_border(bgr: np.ndarray, barriers: np.ndarray, lo: int) -> np.ndarray:
    h, w = bgr.shape[:2]
    mask = np.zeros((h + 2, w + 2), np.uint8)
    mask[1:-1, 1:-1][barriers > 0] = 255
    flags = 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8)
    work = bgr.copy()

    seeds: list[tuple[int, int]] = []
    for x in range(w):
        seeds.append((x, 0))
        seeds.append((x, h - 1))
    for y in range(h):
        seeds.append((0, y))
        seeds.append((w - 1, y))

    for x, y in seeds:
        if barriers[y, x] > 0:
            continue
        if mask[y + 1, x + 1] != 0:
            continue
        cv2.floodFill(work, mask, (x, y), 0, (lo, lo, lo), (lo, lo, lo), flags)
    return mask[1:-1, 1:-1]


def fill_interior_holes(fg: np.ndarray) -> np.ndarray:
    inv = np.where(fg > 0, 0, 255).astype(np.uint8)
    mask = np.zeros((fg.shape[0] + 2, fg.shape[1] + 2), np.uint8)
    flags = 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8)
    cv2.floodFill(inv, mask, (0, 0), 0, 0, 0, flags)
    holes = (fg == 0) & (mask[1:-1, 1:-1] == 0)
    out = fg.copy()
    out[holes] = 255
    return out


def keep_largest_component(fg: np.ndarray) -> np.ndarray:
    num, labels, stats, _ = cv2.connectedComponentsWithStats(
        (fg > 0).astype(np.uint8), connectivity=8
    )
    if num <= 1:
        return fg
    areas = stats[1:, cv2.CC_STAT_AREA]
    keep = 1 + int(np.argmax(areas))
    out = np.zeros_like(fg)
    out[labels == keep] = 255
    return out


def main() -> None:
    bgr = cv2.imread(str(SRC), cv2.IMREAD_COLOR)
    if bgr is None:
        raise SystemExit(f"missing {SRC}")
    ih, iw = bgr.shape[:2]
    y0 = int(ih * 0.28)
    y1 = int(ih * 0.96)
    crop = bgr[y0:y1, 0:iw].copy()
    print("crop", crop.shape[1], crop.shape[0], "y", y0, y1)

    barriers = outline_barriers(crop)
    bg = flood_from_border(crop, barriers, lo=28)
    fg = np.where(bg == 0, 255, 0).astype(np.uint8)
    fg[barriers > 0] = 255
    fg = fill_interior_holes(fg)
    fg = keep_largest_component(fg)
    fg = fill_interior_holes(fg)

    # Keep hair / tiara fully solid: restore any barrier pixels that touch the couple.
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    dilated = cv2.dilate(fg, kernel, iterations=1)
    fg[(barriers > 0) & (dilated > 0)] = 255
    fg = fill_interior_holes(fg)
    fg = keep_largest_component(fg)

    coverage = float(np.mean(fg > 0))
    print("coverage", round(coverage, 3))

    # GrabCut isolates the couple from leftover frame blossoms after flood fill.
    gc = np.full(crop.shape[:2], cv2.GC_PR_BGD, np.uint8)
    gc[:18, :] = cv2.GC_BGD
    gc[:, :18] = cv2.GC_BGD
    gc[:, -18:] = cv2.GC_BGD
    gc[-8:, :70] = cv2.GC_BGD
    gc[-40:, -90:] = cv2.GC_BGD
    gc[20:-4, 50:700] = cv2.GC_PR_FGD
    gc[70:280, 180:560] = cv2.GC_FGD
    gc[300:620, 140:560] = cv2.GC_FGD
    gc[640:860, 180:560] = cv2.GC_FGD
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(crop, gc, None, bgd, fgd, 6, cv2.GC_INIT_WITH_MASK)
    couple = np.where((gc == cv2.GC_FGD) | (gc == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    couple = keep_largest_component(couple)
    couple = fill_interior_holes(couple)
    couple = cv2.dilate(couple, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)), iterations=1)
    fg = cv2.bitwise_and(fg, couple)
    fg = fill_interior_holes(fg)
    fg = keep_largest_component(fg)
    # Tiny leftover blossoms at the hem.
    hh, ww = fg.shape
    fg[int(hh * 0.93) :, :70] = 0
    fg[int(hh * 0.94) :, int(ww * 0.90) :] = 0
    fg = fill_interior_holes(fg)
    fg = keep_largest_component(fg)

    edge = cv2.Canny(fg, 40, 120)
    edge = cv2.dilate(edge, np.ones((3, 3), np.uint8), iterations=1)
    alpha = fg.copy()
    blurred = cv2.GaussianBlur(fg, (3, 3), 0)
    alpha[edge > 0] = blurred[edge > 0]
    interior = cv2.erode(fg, np.ones((3, 3), np.uint8), iterations=2)
    alpha[interior > 0] = 255

    rgba = cv2.cvtColor(crop, cv2.COLOR_BGR2BGRA)
    rgba[:, :, 3] = alpha

    # Trim fully transparent margins so the couple sits tightly on the hero.
    ys, xs = np.where(alpha > 8)
    pad = 6
    x0 = max(0, int(xs.min()) - pad)
    x1 = min(rgba.shape[1], int(xs.max()) + pad + 1)
    t0 = max(0, int(ys.min()) - pad)
    t1 = min(rgba.shape[0], int(ys.max()) + pad + 1)
    trimmed = rgba[t0:t1, x0:x1]

    cv2.imwrite(str(OUT), trimmed)
    cv2.imwrite(str(PREVIEW), trimmed)
    print("wrote", OUT, trimmed.shape[1], "x", trimmed.shape[0])


if __name__ == "__main__":
    main()
