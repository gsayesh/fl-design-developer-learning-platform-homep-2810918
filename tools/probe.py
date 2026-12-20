"""Check that the hero board rendered completely: sample a few points that must show the laptop screen, the deck and the desk."""
import sys
from PIL import Image

im = Image.open(sys.argv[1]).convert("RGB")
k = im.width / 1600
pts = {"cta (orange)": (384, 571), "terminal text area": (780, 590), "deck": (600, 880), "floor right": (1000, 1100), "path node 7": (850, 1060)}
for name, (x, y) in pts.items():
    print(f"{name:20s} {im.getpixel((int(x * k), int(y * k)))}")
# how much of the lower laptop screen is lit (the display region is never as dark as the wall when it is painted)
box = im.crop((int(260 * k), int(560 * k), int(1100 * k), int(800 * k))).convert("L")
hist = box.histogram()
bright = sum(hist[90:]) / sum(hist)
print(f"bright pixels in lower screen: {bright:.3%}  size {im.size}")
