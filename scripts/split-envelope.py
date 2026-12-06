"""Crop the blush envelope and split it into flap, ribbon, and pocket layers."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "envelope-cover.png"
PUBLIC = ROOT / "public"

# Tight card inside the beige photograph.
CARD = (52, 332, 668, 1339)  # left, top, right, bottom
# 3:4 window inside that card. Keeps the lace V, bow, and script.
CROP_X = 0
CROP_Y = 118
CROP_W = 615
CROP_H = 820  # 615 / 820 = 3/4


def flap_edge(x: float) -> float:
    """Lower edge of the lace V, in full-card coordinates."""
    left = 1.1493818681318682 * x + 171.13095238095238
    right = -1.2038934426229508 * x + 895.5819672131148
    return left if x < 307.85 else right


def main() -> None:
    card = Image.open(SOURCE).convert("RGB").crop(CARD)
    frame = card.crop((CROP_X, CROP_Y, CROP_X + CROP_W, CROP_Y + CROP_H))
    width, height = frame.size
    pixels = frame.load()

    def rose(red: int, green: int, blue: int) -> bool:
        return (red - blue) > 50 and green < 196 and blue < 186 and red < 246

    ribbon = Image.new("L", (width, height), 0)
    ribbon_px = ribbon.load()
    for y in range(height):
        card_y = y + CROP_Y
        for x in range(width):
            red, green, blue = pixels[x, y]
            if not rose(red, green, blue):
                continue
            on_band = 458 <= card_y <= 578
            on_bow = 100 <= x <= 520 and 430 <= card_y <= 675
            if on_band:
                ribbon_px[x, y] = 255
                continue
            if not on_bow:
                continue
            # Berries may overlap the lace tip. The rest of the lace stays on the flap.
            clearance = 36 if 190 <= x <= 440 else 2
            if card_y < flap_edge(x + CROP_X) - clearance:
                continue
            ribbon_px[x, y] = 255

    # Close small highlight gaps inside the ribbon band without reaching the lace.
    for x in range(width):
        ys = [y for y in range(height) if ribbon_px[x, y] and 458 <= (y + CROP_Y) <= 578]
        if len(ys) < 6:
            continue
        for y in range(min(ys), max(ys) + 1):
            ribbon_px[x, y] = 255

    ribbon = ribbon.filter(ImageFilter.MaxFilter(3))
    clipped = Image.new("L", (width, height), 0)
    clipped_px = clipped.load()
    soft = ribbon.load()
    for y in range(height):
        card_y = y + CROP_Y
        for x in range(width):
            if soft[x, y] < 20:
                continue
            on_band = 452 <= card_y <= 586
            on_bow = 90 <= x <= 530 and 420 <= card_y <= 688
            if not (on_band or on_bow):
                continue
            clearance = 40 if 180 <= x <= 450 else 0
            if card_y < flap_edge(x + CROP_X) - clearance:
                continue
            clipped_px[x, y] = 255
    ribbon = clipped.filter(ImageFilter.GaussianBlur(0.45))
    ribbon_px = ribbon.load()

    # Replace the bow with the cotton paper just beneath it, column by column.
    filled = frame.copy()
    filled_px = filled.load()
    source_y = min(height - 1, 700 - CROP_Y)
    for x in range(width):
        paper = pixels[x, source_y]
        for y in range(height):
            if ribbon_px[x, y] > 24:
                filled_px[x, y] = paper

    flap = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    pocket = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    bow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    flap_px = flap.load()
    pocket_px = pocket.load()
    bow_px = bow.load()

    for y in range(height):
        card_y = y + CROP_Y
        for x in range(width):
            edge = flap_edge(x + CROP_X)
            red, green, blue = pixels[x, y]
            alpha = ribbon_px[x, y]
            if alpha > 18:
                bow_px[x, y] = (red, green, blue, min(255, int(alpha)))
            paper = filled_px[x, y]
            if card_y <= edge:
                flap_px[x, y] = (*paper, 255)
            else:
                pocket_px[x, y] = (*paper, 255)

    PUBLIC.mkdir(exist_ok=True)
    flap.save(PUBLIC / "envelope-top-flap.png")
    bow.save(PUBLIC / "envelope-ribbon.png")
    pocket.save(PUBLIC / "envelope-bottom.png")

    # Contact sheet on a neutral ground so transparent regions are obvious.
    sheet = Image.new("RGBA", (width * 3 + 48, height + 24), (250, 240, 243, 255))
    sheet.paste(flap, (8, 12), flap)
    sheet.paste(bow, (width + 24, 12), bow)
    sheet.paste(pocket, (width * 2 + 40, 12), pocket)
    sheet.convert("RGB").save(Path("/tmp/envelope-layers.jpg"), quality=90)
    print(f"wrote {width}x{height} layers")


if __name__ == "__main__":
    main()
