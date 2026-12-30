"""The seven style-guide sheets as PNG: build/ds/ds-N.png (2400 px wide; 256 colours with a dither only when a sheet would be over 400 KB)."""
import asyncio, sys
from pathlib import Path
from PIL import Image
from playwright.async_api import async_playwright
B = Path(__file__).resolve().parent.parent
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 1440, 'height': 1100}, device_scale_factor=2400 / 1440)
        pg = await ctx.new_page()
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto((B / 'design-system.html').as_uri() + '?sheet')
        await pg.wait_for_timeout(1200)
        n = await pg.locator('.board').count()
        for i in range(n):
            el = pg.locator('.board').nth(i)
            over = await el.evaluate("e => { const R = e.getBoundingClientRect().right - 62; return [...e.querySelectorAll('.board__body *')].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > R + 1 || x.scrollWidth > x.clientWidth + 2 && getComputedStyle(x).overflow !== 'visible'); }).slice(0, 5).map(x => x.tagName + '.' + x.className + ':' + x.textContent.slice(0, 24)); }")
            out = B / 'ds' / f'ds-{i + 1}.png'
            await el.screenshot(path=str(out))
            print(out.name, await el.evaluate('e => e.offsetHeight'), 'px high; too wide:', over)
        print('errors', errs)
        await b.close()
    for f in sorted((B / 'ds').glob('ds-*.png')):
        if f.stat().st_size > 390_000:      # first without loss, then 256 colours with a dither so that the slab gradients stay smooth
            im = Image.open(f).convert('RGB')
            im.save(f, optimize=True)
            if f.stat().st_size > 390_000:
                im.quantize(palette=im.quantize(256, method=Image.Quantize.MEDIANCUT), dither=Image.Dither.FLOYDSTEINBERG).save(f, optimize=True)
        print(f.name, f.stat().st_size // 1024, 'KB')
asyncio.run(main())
