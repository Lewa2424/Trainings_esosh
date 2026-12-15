"""Replace studio black background with light neutral for M07 sprites."""
from collections import deque
from pathlib import Path

from PIL import Image

BG = (244, 247, 249, 255)
BLACK_T = 40


def is_black(p: tuple[int, int, int, int]) -> bool:
    r, g, b, a = p
    return a < 12 or (r <= BLACK_T and g <= BLACK_T and b <= BLACK_T)


def to_light_bg(src: Path, dst: Path) -> None:
    im = Image.open(src).convert("RGBA")
    w, h = im.size
    px = im.load()
    bg_mask = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def seed(x: int, y: int) -> None:
        if bg_mask[y][x]:
            return
        if is_black(px[x, y]):
            bg_mask[y][x] = True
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
            if 0 <= nx < w and 0 <= ny < h and not bg_mask[ny][nx] and is_black(px[nx, ny]):
                bg_mask[ny][nx] = True
                q.append((nx, ny))

    for y in range(h):
        for x in range(w):
            if bg_mask[y][x]:
                px[x, y] = BG

    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst)
    print(f"OK {src.name} -> {dst} {im.size}")


def main() -> None:
    root = Path(__file__).resolve().parents[1] / "public" / "assets"
    jobs = [
        # (source, dest) — keep kit originals; write light UI copies
        (root / "sprites" / "m07-choking-standing.png.bak-black", root / "sprites" / "m07-choking-standing.png"),
        (root / "sprites" / "neutral-standing-alt.png.bak-black", root / "sprites" / "neutral-standing-alt.png"),
        (root / "character" / "v0.1" / "standing-back.png", root / "sprites" / "m07-standing-back.png"),
        (root / "character" / "v0.1" / "standing.png", root / "sprites" / "m07-standing-recovered.png"),
        (
            root / "packs" / "m07-09-11" / "sprites" / "m07-choking-standing.png.bak-black",
            root / "packs" / "m07-09-11" / "sprites" / "m07-choking-standing.png",
        ),
        (
            root / "packs" / "m07-09-11" / "sprites" / "neutral-standing-alt.png.bak-black",
            root / "packs" / "m07-09-11" / "sprites" / "neutral-standing-alt.png",
        ),
    ]
    for src, dst in jobs:
        if not src.exists():
            # fallback: use dest.bak-black or src without bak
            alt = Path(str(src).replace(".bak-black", ""))
            if alt.exists() and alt != dst:
                src = alt
            else:
                print("skip missing", src)
                continue
        to_light_bg(src, dst)


if __name__ == "__main__":
    main()
