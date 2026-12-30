"""A 1600 x 1200 board from build/entries as a finished image of 2400 x 1800. usage: board.py <name.html> <out.png under build/> [width height scale]"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright
B = Path(__file__).resolve().parent.parent
async def main():
    a = sys.argv[1:]
    w, h, sc = (int(a[2]), int(a[3]), float(a[4])) if len(a) > 4 else (1600, 1200, 1.5)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=sc)
        pg = await ctx.new_page()
        await pg.goto((B / 'entries' / a[0]).as_uri())
        await pg.wait_for_timeout(1500)
        print(a[0], 'content height', await pg.evaluate('document.documentElement.scrollHeight'), 'of', h, '; images not loaded:', await pg.evaluate("[...document.images].filter(i => !i.naturalWidth).map(i => i.src)"))
        await pg.screenshot(path=str(B / a[1]))
        await b.close()
asyncio.run(main())
