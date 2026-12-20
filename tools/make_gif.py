"""Motion GIF of the homepage with a palette that keeps the state colours.
   Frames come from the pipeline recorder (autopilot.site_capture.record). Its own writer builds one median-cut palette
   from mostly dark frames, which drops the rare hues (green "passed", syntax colours). Here the shared palette is
   200 median-cut colours of the frames + 56 colours taken from the vivid pixels only, balanced per hue family."""
import asyncio, colorsys
from pathlib import Path
from PIL import Image
from autopilot.site_capture import record, _fit_width, GIF_MAX_BYTES

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "entry-shots" / "motion.gif"
FPS = 10


def vivid(sample, n):
    small = sample.resize((sample.width // 2, sample.height // 2), Image.NEAREST)
    buckets = {}
    for r, g, b in list(small.get_flattened_data() if hasattr(small, "get_flattened_data") else small.getdata()):
        mx, mn = max(r, g, b), min(r, g, b)
        if mx < 60 or mx - mn < 40:
            continue                                   # neutral ink, or too dark to read as a colour
        bk = buckets.setdefault(int(colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)[0] * 12) % 12, [])
        if len(bk) < 6000:
            bk.append((r, g, b))
    data = [p for bk in buckets.values() for p in bk]
    im = Image.new("RGB", (len(data), 1)); im.putdata(data)
    return im.quantize(colors=n, method=Image.Quantize.MEDIANCUT).getpalette()[: n * 3]


def write(frames, out, fps, width):
    seq = [_fit_width(f, width) for f in frames]
    picks = seq[:: max(1, len(seq) // 6)][:6] + [seq[-1]]
    sample = Image.new("RGB", (width, sum(p.height for p in picks))); y = 0
    for p in picks:
        sample.paste(p, (0, y)); y += p.height
    base = sample.quantize(colors=200, method=Image.Quantize.MEDIANCUT).getpalette()[:600]
    pal = Image.new("P", (1, 1)); pal.putpalette(base + vivid(sample, 56))
    quant = [f.convert("RGB").quantize(palette=pal, dither=Image.Dither.NONE) for f in seq]
    quant[0].save(out, save_all=True, append_images=quant[1:], duration=max(20, int(round(1000 / fps))), loop=0, optimize=False)


frames = asyncio.run(record((ROOT / "index.html").resolve(), 1440, 900, 6.0, FPS, 0.4))   # 2.4 s on the hero, 2.5 s scroll, 1.1 s hold so the journey settles
tmp = OUT.with_name("motion.tmp.gif")
for width, step in ((1200, 1), (1080, 1), (960, 1), (1200, 2)):   # smooth first, then smaller, then fewer frames
    write(frames[::step], tmp, FPS / step, width)
    if tmp.stat().st_size <= GIF_MAX_BYTES:
        tmp.replace(OUT)
        print("gif:", OUT.name, width, "px", len(frames[::step]), "frames", OUT.stat().st_size // 1024, "KB")
        break
else:
    tmp.unlink(missing_ok=True)
    print("gif too large, kept the previous file")
