"""Build transparent M07 overlay assets (back-blow hand + abd-hands cards)."""
from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1] / "public" / "assets"
OUT_SPRITES = ROOT / "sprites"
OUT_UI = ROOT / "ui"
BG = (244, 247, 249, 255)


def flood_to_alpha(im: Image.Image, thresh: int = 245) -> Image.Image:
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    mask = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def is_bg(p: tuple[int, int, int, int]) -> bool:
        r, g, b, a = p
        if a < 8:
            return True
        if r <= 28 and g <= 28 and b <= 28:
            return True
        return (
            r >= thresh
            and g >= thresh
            and b >= thresh
            and max(r, g, b) - min(r, g, b) <= 18
        )

    def seed(x: int, y: int) -> None:
        if not mask[y][x] and is_bg(px[x, y]):
            mask[y][x] = True
            q.append((x, y))

    for x in range(w):
        seed(x, 0)
        seed(x, h - 1)
    for y in range(h):
        seed(0, y)
        seed(w - 1, y)

    while q:
        x, y = q.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and not mask[ny][nx] and is_bg(px[nx, ny]):
                mask[ny][nx] = True
                q.append((nx, ny))

    for y in range(h):
        for x in range(w):
            if mask[y][x]:
                px[x, y] = (0, 0, 0, 0)
    return im


def trim_alpha(im: Image.Image, pad: int = 2) -> Image.Image:
    bbox = im.getbbox()
    if not bbox:
        return im
    l, t, r, b = bbox
    return im.crop(
        (max(0, l - pad), max(0, t - pad), min(im.width, r + pad), min(im.height, b + pad))
    )


def scrub_fringe(im: Image.Image) -> Image.Image:
    """Remove pale / near-white edge fringe after cutout."""
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 8:
                continue
            if r > 220 and g > 220 and b > 220 and a < 250:
                px[x, y] = (0, 0, 0, 0)
                continue
            if min(r, g, b) > 200 and max(r, g, b) - min(r, g, b) < 25:
                edge = False
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] < 8:
                        edge = True
                        break
                if edge:
                    px[x, y] = (0, 0, 0, 0)
    return im


def build_hand() -> Image.Image:
    src = ROOT / "reference-frames" / "gloved-open-hand-side.png"
    hand = flood_to_alpha(Image.open(src), thresh=242)
    hand = scrub_fringe(trim_alpha(hand))
    hand = hand.filter(ImageFilter.SMOOTH)
    # Heel-of-hand strike toward scapulae on forward-bent casualty
    hand = hand.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    hand = trim_alpha(
        hand.rotate(-22, expand=True, resample=Image.Resampling.BICUBIC)
    )
    hand = scrub_fringe(hand)
    dst = OUT_SPRITES / "m07-backblow-hand.png"
    hand.save(dst)
    print("hand", dst, hand.size, "alpha0", hand.split()[-1].histogram()[0])
    return hand


def build_clasp() -> Image.Image:
    """Fist-in-hand clasp from gloved-hand-grip (gloves only, transparent)."""
    src = ROOT / "reference-frames" / "gloved-hand-grip.png"
    grip = flood_to_alpha(Image.open(src), thresh=250)
    w, h = grip.size
    grip = trim_alpha(grip.crop((int(w * 0.20), int(h * 0.08), int(w * 0.80), int(h * 0.92))))
    px = grip.load()
    for y in range(grip.height):
        for x in range(grip.width):
            r, g, b, a = px[x, y]
            if a < 8:
                continue
            is_glove = b > 130 and b >= r + 10 and b >= g - 15
            is_skin = r > 130 and g > 90 and b > 70 and r > b and (r - b) > 25
            if is_glove:
                continue
            if is_skin or max(r, g, b) < 40:
                px[x, y] = (0, 0, 0, 0)
    grip = scrub_fringe(trim_alpha(grip))
    grip = trim_alpha(
        grip.rotate(55, expand=True, resample=Image.Resampling.BICUBIC)
    )
    grip = scrub_fringe(grip).filter(ImageFilter.SMOOTH)
    alpha = grip.split()[-1].filter(ImageFilter.GaussianBlur(0.4))
    grip.putalpha(alpha)
    dst = OUT_SPRITES / "m07-clasp-hands.png"
    grip.save(dst)
    print("clasp", dst, grip.size)
    return grip


def build_torso_base() -> tuple[Image.Image, float]:
    src = OUT_SPRITES / "m07-standing-recovered.png"
    im = Image.open(src).convert("RGBA")
    w, h = im.size
    crop = im.crop((int(w * 0.14), int(h * 0.08), int(w * 0.86), int(h * 0.76)))
    card_w, card_h = 300, 380
    card = Image.new("RGBA", (card_w, card_h), BG)
    crop.thumbnail((card_w - 28, card_h - 36), Image.Resampling.LANCZOS)
    ox = (card_w - crop.width) // 2
    oy = (card_h - crop.height) // 2 + 8
    card.paste(crop, (ox, oy), crop)
    px = card.load()
    dark: list[int] = []
    for y in range(card_h):
        r, g, b, a = px[card_w // 2, y]
        if a > 200 and r < 55 and g < 55 and b < 55:
            dark.append(y)
    belt_y = (min(dark) + max(dark)) / 2 / card_h if dark else 0.58
    return card, belt_y


def build_abd_cards(clasp: Image.Image) -> None:
    torso, belt_y = build_torso_base()
    clasp_s = clasp.copy()
    tw = int(torso.width * 0.38)
    clasp_s.thumbnail((tw, tw), Image.Resampling.LANCZOS)
    placements = {
        "abd-hands-ribs.png": belt_y - 0.18,
        "abd-hands-correct.png": belt_y - 0.08,
        "abd-hands-low.png": belt_y + 0.12,
    }
    for name, yf in placements.items():
        card = torso.copy()
        d = ImageDraw.Draw(card)
        # Shared anatomical landmarks (same on all options)
        d.arc(
            [
                int(card.width * 0.20),
                int(card.height * (belt_y - 0.28)),
                int(card.width * 0.80),
                int(card.height * (belt_y - 0.06)),
            ],
            start=200,
            end=340,
            fill=(115, 135, 145, 180),
            width=2,
        )
        ny = int(card.height * (belt_y - 0.045))
        d.ellipse(
            [card.width // 2 - 3, ny - 3, card.width // 2 + 3, ny + 3],
            fill=(93, 64, 55, 200),
        )
        hx = (card.width - clasp_s.width) // 2
        hy = int(card.height * yf - clasp_s.height / 2)
        hy = max(8, min(hy, card.height - clasp_s.height - 8))
        card.paste(clasp_s, (hx, hy), clasp_s)
        cx = card.width // 2
        cy = int(card.height * yf)
        r = max(clasp_s.width, clasp_s.height) // 2 + 10
        for i in range(0, 360, 28):
            d.arc(
                [cx - r, cy - r, cx + r, cy + r],
                i,
                i + 12,
                fill=(110, 130, 140, 170),
                width=2,
            )
        dst = OUT_UI / name
        card.save(dst)
        print("abd", name, card.size, f"y={yf:.2f}")


def main() -> None:
    OUT_SPRITES.mkdir(parents=True, exist_ok=True)
    OUT_UI.mkdir(parents=True, exist_ok=True)
    build_hand()
    clasp = build_clasp()
    build_abd_cards(clasp)


if __name__ == "__main__":
    main()
