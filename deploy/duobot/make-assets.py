"""Draws Duo Bot's icons into deploy/duobot/assets, laid out as the web app's public folder.

Provisional mark (packages/ui/src/brand/duo-bot.tsx draws the same one). Run after changing it:
    pip install pillow && python deploy/duobot/make-assets.py
"""
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = Path(__file__).parent
OUT = HERE / "assets"
FONT = HERE.parent.parent / "packages/engine/assets/fonts/Onest-Bold.ttf"
INDIGO, TEAL, WHITE = "#4f46e5", "#14b8a6", "#ffffff"
LIGHT, NIGHT = "#f6f6f4", "#17162b"
K = 4  # drawn this many times larger, then reduced


def discs(size: int, scale: float):
    """The two circles as masks on a `size` square, the mark `scale` of its width."""
    n, u = size * K, size * K * scale / 28
    masks = []
    for x in (-4.5, 4.5):
        mask = Image.new("L", (n, n), 0)
        cx, cy, r = n / 2 + x * u, n / 2, 9.5 * u
        ImageDraw.Draw(mask).ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
        masks.append(mask)
    return masks


def mark(size: int, ground: str | None, scale: float = 0.78) -> Image.Image:
    left, right = discs(size, scale)
    image = Image.new("RGBA", left.size, ground or (0, 0, 0, 0))
    image.paste(INDIGO, mask=left)
    image.paste(TEAL, mask=right)
    image.paste(WHITE, mask=ImageChops.multiply(left, right))
    return image.resize((size, size), Image.LANCZOS)


def lockup(width: int, height: int, ink: str, ground: str | None) -> Image.Image:
    image = Image.new("RGBA", (width * K, height * K), ground or (0, 0, 0, 0))
    side = height * K
    image.alpha_composite(mark(side, None, 0.94))
    draw = ImageDraw.Draw(image)
    draw.text((side * 1.14, side / 2), "Duo Bot", font=ImageFont.truetype(FONT, int(side * 0.62)), fill=ink, anchor="lm")
    return image.resize((width, height), Image.LANCZOS)


def save(image: Image.Image, name: str):
    path = OUT / name
    path.parent.mkdir(parents=True, exist_ok=True)
    if name.endswith(".ico"):
        image.save(path, sizes=[(16, 16), (32, 32), (48, 48)])
    else:
        image.save(path, optimize=True)


for name, size in {"apple-touch-icon.png": 180, "icon-192.png": 192, "icon-512.png": 512}.items():
    save(mark(size, LIGHT).convert("RGB"), name)
save(mark(512, LIGHT, 0.56).convert("RGB"), "icon-maskable-512.png")
save(mark(256, None, 0.98), "favicon.ico")

# One color with the shared part cut out: the system tints it.
left, right = discs(96, 0.94)
badge = Image.new("RGBA", left.size, (0, 0, 0, 0))
badge.paste(WHITE, mask=ImageChops.difference(left, right))
save(badge.resize((96, 96), Image.LANCZOS), "push-badge.png")

# The icons a person can pick in Settings.
for name, ground in {"sky": "#dbeafe", "night": NIGHT, "moon": "#312e81", "peekSky": "#ccfbf1", "peekNight": "#042f2e"}.items():
    save(mark(160, ground).convert("RGB"), f"app-icons/{name}.png")
    save(mark(256, ground), f"app-icons/{name}.ico")

save(lockup(346, 72, "#1b1b1f", None), "email/logo-ink.png")
save(lockup(346, 72, "#1b1b1f", LIGHT), "email/logo-ink-tile.png")
save(lockup(346, 72, "#f4f4f0", None), "email/logo-bone.png")
save(mark(104, LIGHT), "email/mark.png")
save(mark(176, LIGHT), "email/avatar.png")

card = Image.new("RGBA", (1200, 630), LIGHT)
card.alpha_composite(lockup(865, 180, "#1b1b1f", None), (215, 225))
save(card.convert("RGB"), "og.png")

(OUT / "favicon.svg").write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><title>Duo Bot</title>'
    f'<circle cx="11.5" cy="16" r="9.5" fill="{INDIGO}"/><circle cx="20.5" cy="16" r="9.5" fill="{TEAL}"/>'
    f'<path d="M16 7.63a9.5 9.5 0 0 1 0 16.74a9.5 9.5 0 0 1 0-16.74z" fill="{WHITE}"/></svg>\n',
    newline="\n",
)
