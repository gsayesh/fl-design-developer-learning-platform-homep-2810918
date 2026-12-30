"""Screenshots of the live page for the boards. usage: shots.py <name> <width> <height> <scale> [scrollY|#id] [--full] [--mobile] [--wait ms] [--js "code"]"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright
B = Path(__file__).resolve().parent.parent
async def main():
    a = sys.argv[1:]
    name, w, h, sc = a[0], int(a[1]), int(a[2]), float(a[3])
    pos = a[4] if len(a) > 4 and not a[4].startswith('--') else '0'
    full, mobile = '--full' in a, '--mobile' in a
    waitms = int(a[a.index('--wait') + 1]) if '--wait' in a else 3200
    js = a[a.index('--js') + 1] if '--js' in a else None
    page_file = a[a.index('--page') + 1] if '--page' in a else 'index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=sc, is_mobile=mobile, has_touch=mobile)
        pg = await ctx.new_page()
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto((B / page_file).as_uri())
        await pg.wait_for_timeout(waitms)
        H = await pg.evaluate('document.documentElement.scrollHeight')
        if full or pos != '0':
            y = 0
            while y < H:
                y += h // 2
                await pg.evaluate(f'window.scrollTo(0,{y})')
                await pg.wait_for_timeout(120)
            await pg.wait_for_timeout(500)
        if pos.startswith('#'):
            await pg.evaluate(f"window.scrollTo(0, document.querySelector('{pos}').getBoundingClientRect().top + scrollY - 0)")
        else:
            await pg.evaluate(f'window.scrollTo(0,{int(pos)})')
        if js:
            await pg.evaluate(js)
        await pg.wait_for_timeout(900)
        out = B / 'entry-shots' / f'{name}.png'
        await pg.screenshot(path=str(out), full_page=full)
        ov = await pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
        print(name, 'height', H, 'overflowX', ov, 'errors', errs)
        await b.close()
asyncio.run(main())
