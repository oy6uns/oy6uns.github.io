"""Resample the site's favicon / app-icon set from a single master image.

The mark lives in `assets/icon-master.png` (1024x1024, RGBA, the figure on a
transparent background, cropped square with a hair of margin). This script
only resizes it, so replacing the master is the way to change the icon.

Favicons keep the transparent background, so they sit on light and dark
browser chrome alike. App icons (apple-touch / PWA) are placed on a white
plate with some breathing room, because iOS applies its own rounded mask and
renders leftover transparency as black.

Usage:
    python3 scripts/generate_icons.py
"""

from __future__ import annotations

import pathlib

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
MASTER = ASSETS / "icon-master.png"

PLATE = (255, 255, 255, 255)
APP_INSET = 0.09  # margin around the figure on app icons, as a share of the side

OUTPUTS = (
    # filename,                size, on a plate
    ("favicon.png", 64, False),
    ("favicon-light.png", 64, False),
    ("favicon-dark.png", 64, False),
    ("favicon-32x32.png", 32, False),
    ("favicon-16x16.png", 16, False),
    ("apple-touch-icon.png", 180, True),
    ("icon-192.png", 192, True),
    ("icon-512.png", 512, True),
)


def main() -> None:
    if not MASTER.exists():
        raise SystemExit(f"master icon not found: {MASTER}")

    master = Image.open(MASTER).convert("RGBA")

    for name, size, on_plate in OUTPUTS:
        if on_plate:
            inner = round(size * (1 - 2 * APP_INSET))
            figure = master.resize((inner, inner), Image.LANCZOS)
            image = Image.new("RGBA", (size, size), PLATE)
            image.alpha_composite(figure, ((size - inner) // 2, (size - inner) // 2))
            image = image.convert("RGB")
        else:
            image = master.resize((size, size), Image.LANCZOS)
        image.save(ASSETS / name, optimize=True)
        print(f"wrote assets/{name} ({size}px)")


if __name__ == "__main__":
    main()
