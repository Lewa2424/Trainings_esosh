"""Prepare M13 limb frames: white background -> alpha, crop, soft fade of the frame-cut edge.

Usage: python web/scripts/m13_prepare_limbs.py <src.jpg> <dst.png> [--crop x0,y0,x1,y1]
The limb itself is not redrawn or resampled; only the background is removed.
Interactive zones are normalised to the crop, so the published frames use a fixed crop:
  forearm: --crop 0,120,1268,496    shin: --crop 0,157,1260,520
"""

import sys

import numpy as np
from PIL import Image
from scipy import ndimage

FG_THRESHOLD = 38  # distance from white that is surely part of the limb
EDGE_BAND_PX = 3  # anti-aliased edge kept around the limb
FADE_PX = 36  # fade of the edge where the frame cut the sleeve / trousers
PAD_PX = 10


def main(src: str, dst: str, crop: tuple[int, int, int, int] | None = None) -> None:
    rgb = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
    dist = 255.0 - rgb.min(axis=2)

    chroma = rgb.max(axis=2) - rgb.min(axis=2)
    # Soft cast shadow on the white surface: light and neutral grey (skin and cloth are not).
    neutral = chroma < 16
    shadow = neutral & (rgb.min(axis=2) > 150)
    # Darker contact shadow lies only under the limb: apply the looser test below the
    # limb's mid-line in each column, so light grey cloth on the upper edge stays intact.
    strict = (dist > FG_THRESHOLD) & ~shadow
    rows = np.arange(dist.shape[0], dtype=np.float32)[:, None]
    count_col = strict.sum(axis=0)
    mid = np.where(count_col > 0, (strict * rows).sum(axis=0) / np.maximum(count_col, 1), 1e9)
    below = rows > mid[None, :]
    shadow |= neutral & (rgb.min(axis=2) > 115) & below
    # Under bare skin the contact shadow is warm grey (chroma <= ~25) while skin, even in
    # its darkest underside, stays above ~35. Columns dominated by grey cloth are skipped.
    col_chroma = np.array(
        [np.median(chroma[strict[:, x], x]) if count_col[x] else 0.0 for x in range(dist.shape[1])]
    )
    skin_col = col_chroma >= 40
    shadow |= (chroma < 30) & (rgb.min(axis=2) >= 60) & below & skin_col[None, :]
    fg = (dist > FG_THRESHOLD) & ~shadow
    fg = ndimage.binary_opening(fg, iterations=3)
    labels, count = ndimage.label(fg)
    if count == 0:
        raise SystemExit("no foreground found")
    sizes = ndimage.sum(fg, labels, range(1, count + 1))
    fg = labels == (int(np.argmax(sizes)) + 1)
    fg = ndimage.binary_fill_holes(fg)

    band = ndimage.binary_dilation(fg, iterations=EDGE_BAND_PX) & ~fg
    alpha = np.zeros(dist.shape, np.float32)
    alpha[fg] = 1.0
    alpha[band] = np.clip((dist[band] - 6.0) / 30.0, 0.0, 1.0)
    alpha[band & shadow] = 0.0

    # Un-premultiply the white background out of semi-transparent edge pixels.
    a = np.maximum(alpha, 1e-3)[..., None]
    rgb = np.where(alpha[..., None] < 1.0, (rgb - (1.0 - a) * 255.0) / a, rgb)
    rgb = np.clip(rgb, 0, 255)

    # The frame cuts the sleeve / trouser leg at x = 0: fade it instead of a hard edge.
    if fg[:, 0].any():
        ramp = np.clip(np.arange(dist.shape[1], dtype=np.float32) / FADE_PX, 0.0, 1.0)
        alpha *= ramp[None, :]

    if crop:
        x0, y0, x1, y1 = crop
    else:
        ys, xs = np.nonzero(alpha > 0.02)
        y0, y1 = max(ys.min() - PAD_PX, 0), min(ys.max() + PAD_PX + 1, alpha.shape[0])
        x0, x1 = max(xs.min() - PAD_PX, 0), min(xs.max() + PAD_PX + 1, alpha.shape[1])

    out = np.dstack([rgb, alpha * 255.0])[y0:y1, x0:x1].round().astype(np.uint8)
    Image.fromarray(out, "RGBA").save(dst, optimize=True)
    print(f"{dst}: {x1 - x0}x{y1 - y0} (crop x{x0}..{x1} y{y0}..{y1})")


if __name__ == "__main__":
    fixed = None
    if len(sys.argv) > 4 and sys.argv[3] == "--crop":
        fixed = tuple(int(v) for v in sys.argv[4].split(","))
    main(sys.argv[1], sys.argv[2], fixed)
