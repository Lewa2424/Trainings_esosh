"""Normalize M07 step-7 hand-position cards to equal torso scale and framing."""
from __future__ import annotations

from pathlib import Path

from PIL import Image

SRC = (
    Path(__file__).resolve().parents[2]
    / "docs"
    / "assets"
    / "m07-step07-hand-positions"
    / "assets"
)
OUT = Path(__file__).resolve().parents[1] / "public" / "assets" / "ui"
QA = (
    Path(__file__).resolve().parents[2]
    / "docs"
    / "qa"
    / "module-07"
    / "v032"
)

BG = (244, 247, 249)
CARD_W, CARD_H = 400, 520
# Shared anatomy window relative to belt in source px after content detect
ABOVE_BELT = 0.42  # include lower chest + hands
BELOW_BELT = 0.38  # hips
TORSO_W = int(CARD_W * 0.82)
BELT_FRAC = 0.55

MAPPING = {
    "m07-hands-a.png": "abd-hands-correct.png",
    "m07-hands-b.png": "abd-hands-ribs.png",
    "m07-hands-c.png": "abd-hands-low.png",
}


def analyze(im: Image.Image) -> tuple[int, int, int, int, int, int, int]:
    px = im.load()
    w, h = im.size
    xs: list[int] = []
    ys: list[int] = []
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 200 and not (
                r > 235 and g > 235 and b > 235 and max(r, g, b) - min(r, g, b) < 12
            ):
                xs.append(x)
                ys.append(y)
    l, t, r, b = min(xs), min(ys), max(xs), max(ys)
    dark: list[int] = []
    mid_l = l + (r - l) // 3
    mid_r = l + 2 * (r - l) // 3
    for y in range(t, b):
        cnt = sum(
            1
            for x in range(mid_l, mid_r)
            if px[x, y][0] < 40
            and px[x, y][1] < 40
            and px[x, y][2] < 40
            and px[x, y][3] > 200
        )
        if cnt > 20:
            dark.append(y)
    belt = (min(dark) + max(dark)) // 2 if dark else t + int((b - t) * 0.62)

    hand_ys: list[int] = []
    for y in range(h):
        for x in range(w):
            rr, g, bb, a = px[x, y]
            if bb > 150 and g > 100 and rr < 130 and bb > rr + 40 and a > 100:
                hand_ys.append(y)
    ht = min(hand_ys) if hand_ys else belt - int((b - t) * 0.25)
    hb = max(hand_ys) if hand_ys else belt + int((b - t) * 0.1)
    return l, t, r, b, belt, ht, hb


def paste_clipped(dst: Image.Image, src: Image.Image, ox: int, oy: int) -> None:
    src_x = 0
    src_y = 0
    dst_x = ox
    dst_y = oy
    if dst_y < 0:
        src_y = -dst_y
        dst_y = 0
    if dst_x < 0:
        src_x = -dst_x
        dst_x = 0
    if src_x >= src.width or src_y >= src.height:
        return
    copy = src.crop((src_x, src_y, src.width, src.height))
    max_w = dst.width - dst_x
    max_h = dst.height - dst_y
    copy = copy.crop((0, 0, min(copy.width, max_w), min(copy.height, max_h)))
    if copy.width <= 0 or copy.height <= 0:
        return
    dst.paste(copy, (dst_x, dst_y), copy.split()[-1])


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    QA.mkdir(parents=True, exist_ok=True)
    results: list[Image.Image] = []

    for src_name, dst_name in MAPPING.items():
        im = Image.open(SRC / src_name).convert("RGBA")
        l, t, r, b, belt, ht, hb = analyze(im)
        body_h = max(1, b - t)

        top = int(belt - ABOVE_BELT * body_h)
        bot = int(belt + BELOW_BELT * body_h)
        # Keep both hands fully visible
        top = min(top, ht - 16)
        bot = max(bot, hb + 24)
        top = max(0, top)
        bot = min(im.height, bot)

        left = max(0, l - 28)
        right = min(im.width, r + 28)
        cx = (l + r) / 2
        half = max((right - left) / 2, (r - l) / 2 + 24)
        left = int(max(0, cx - half))
        right = int(min(im.width, cx + half))

        crop = im.crop((left, top, right, bot))
        belt_local = belt - top
        # Scale so original torso width maps to TORSO_W
        scale = TORSO_W / (r - l)
        nw = max(1, int(crop.width * scale))
        nh = max(1, int(crop.height * scale))
        crop = crop.resize((nw, nh), Image.Resampling.LANCZOS)
        belt_s = int(belt_local * scale)

        ox = (CARD_W - nw) // 2
        oy = int(CARD_H * BELT_FRAC) - belt_s

        card = Image.new("RGBA", (CARD_W, CARD_H), (*BG, 255))
        paste_clipped(card, crop, ox, oy)
        out = Image.new("RGB", (CARD_W, CARD_H), BG)
        out.paste(card, (0, 0), card.split()[-1])
        dest = OUT / dst_name
        out.save(dest, optimize=True)
        print(dst_name, "oy", oy, "size", nw, nh, "hands", ht - top, hb - top)
        results.append(out)

    row = Image.new("RGB", (CARD_W * 3 + 20, CARD_H), (230, 230, 230))
    for i, im in enumerate(results):
        row.paste(im, (i * (CARD_W + 10), 0))
    row.save(QA / "05-hands-compare.png")
    print("compare", QA / "05-hands-compare.png")


if __name__ == "__main__":
    main()
