"""Compose the phone sheet, the 1.5x hero still and a contact sheet of the motion GIF (for review)."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "shots"
CHECK = ROOT.parent / "entry-check"


def phones():
    ims = [Image.open(SHOTS / f"m-{i}.png").convert("RGB") for i in (1, 2, 3, 4)]
    W, pad, gap = 2400, 90, 60
    w = (W - 2 * pad - 3 * gap) // 4
    h = round(w * ims[0].height / ims[0].width)
    sheet = Image.new("RGB", (W, h + 2 * pad), (5, 6, 8))
    for k, im in enumerate(ims):
        im = im.resize((w, h), Image.LANCZOS)
        m = Image.new("L", (w * 2, h * 2), 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, w * 2 - 1, h * 2 - 1), 72, fill=255)
        m = m.resize((w, h), Image.LANCZOS)
        x = pad + k * (w + gap)
        ImageDraw.Draw(sheet).rounded_rectangle((x - 2, pad - 2, x + w + 1, pad + h + 1), 38, fill=(42, 48, 57))
        sheet.paste(im, (x, pad), m)
    sheet.save(SHOTS / "05-mobile.png")
    print("05-mobile", sheet.size)


def hero():
    im = Image.open(SHOTS / "hero-2x.png").convert("RGB")
    im.resize((2160, 1350), Image.LANCZOS).save(SHOTS / "01-hero.png")
    print("01-hero from", im.size)


def gif_sheet():
    g = Image.open(ROOT / "entry-shots" / "motion.gif")
    n = g.n_frames
    tiles = []
    for f in [round(k * (n - 1) / 5) for k in range(6)]:
        g.seek(f)
        tiles.append(g.convert("RGB").resize((640, 400)))
    s = Image.new("RGB", (1960, 830), (60, 60, 60))
    for k, t in enumerate(tiles):
        s.paste(t, (10 + (k % 3) * 650, 10 + (k // 3) * 410))
    CHECK.mkdir(exist_ok=True)
    s.save(CHECK / "t-gif.png")
    print("gif frames", n, g.size)


for name in sys.argv[1:] or ["phones", "hero", "gif_sheet"]:
    {"phones": phones, "hero": hero, "gif_sheet": gif_sheet}[name]()
