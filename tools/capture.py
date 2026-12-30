"""Captures of the live page for the entry images. usage: capture.py [hero] [sections] [phones] [check]
hero      entry-shots/b-desktop.png   the first screen at 1440 x 1020, for image 1
sections  entry-shots/s-steps.png, s-miles.png (01 to 04), s-miles-2.png (05 to 08), s-projects.png   each from a heading or a rule to a lower edge, under the menu bar
phones    entry-shots/p-1.png .. p-3.png   three phone screens, each starting at a section
check     widths 320 to 1440: sideways overflow, cut-off slab names, console errors
"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright

B = Path(__file__).resolve().parent.parent
S = B / 'entry-shots'
MAX_SIDE = 2400      # the entry's further images are shown at this size at most


async def settle(pg, h):
    """Let the stack land, then walk the page once so that every section has risen in."""
    await pg.wait_for_timeout(3200)
    H = await pg.evaluate('document.documentElement.scrollHeight')
    y = 0
    while y < H:
        y += h // 2
        await pg.evaluate(f'window.scrollTo(0,{y})')
        await pg.wait_for_timeout(110)
    await pg.evaluate('window.scrollTo(0,0)')
    await pg.wait_for_timeout(700)


async def open_page(b, w, h, scale, mobile=False):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=scale, is_mobile=mobile, has_touch=mobile)
    pg = await ctx.new_page()
    pg.errs = []
    pg.on('console', lambda m: pg.errs.append(m.text) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    await pg.goto((B / 'index.html').as_uri())
    return ctx, pg


async def hero(b):
    ctx, pg = await open_page(b, 1440, 1020, 2.2)
    await pg.wait_for_timeout(3600)
    await pg.screenshot(path=str(S / 'b-desktop.png'))
    box = await pg.evaluate("(() => { const r = s => { const e = document.querySelector(s).getBoundingClientRect(); return [Math.round(e.left), Math.round(e.top), Math.round(e.width), Math.round(e.height)]; }; return {hero: r('.hero'), h1: r('.hero h1'), stack: r('#stack'), face: r('#stack .slab'), ground: r('.hero__viz>.ground'), next: r('#start')}; })()")
    print('hero', box, 'errors', pg.errs)
    await ctx.close()


T = "const t = s => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY), bt = s => Math.round(document.querySelector(s).getBoundingClientRect().bottom + scrollY); return "
SPANS = {'s-steps': ("t('#start')", "bt('#start')"), 's-miles': ("t('#milestones')", "t('#m5')"), 's-miles-2': ("t('#m5')", "bt('#milestones')"),
         's-projects': ("t('#projects')", "document.documentElement.scrollHeight")}


async def sections(b):
    ctx, pg = await open_page(b, 1440, 1000, 1)
    await settle(pg, 1000)
    nav = await pg.evaluate("document.querySelector('.nav').offsetHeight")
    high = {k: await pg.evaluate('(() => {' + T + v[1] + ' - ' + v[0] + '; })()') for k, v in SPANS.items()}
    await ctx.close()
    for name, (top, bottom) in SPANS.items():
        h = high[name] + nav
        scale = min(1.5, MAX_SIDE / h, MAX_SIDE / 1440)
        ctx, pg = await open_page(b, 1440, h, scale)
        await settle(pg, h)
        # the first screen is as high as the window, so the place is measured in this window
        y = await pg.evaluate('(() => {' + T + top + '; })()') - nav
        await pg.evaluate(f'window.scrollTo(0,{y})')
        await pg.wait_for_timeout(900)
        at, span = await pg.evaluate('scrollY'), await pg.evaluate('(() => {' + T + bottom + ' - ' + top + '; })()')
        await pg.screenshot(path=str(S / f'{name}.png'))
        print(name, 'window', h, 'wanted', y, 'is at', at, 'span', span, 'of', high[name], 'scale', round(scale, 3), 'errors', pg.errs)
        await ctx.close()


async def phones(b):
    ctx, pg = await open_page(b, 390, 844, 2, mobile=True)
    await settle(pg, 844)
    nav = await pg.evaluate("document.querySelector('.nav').offsetHeight")
    for name, sel in (('p-1', None), ('p-2', '#start'), ('p-3', '#milestones')):
        y = 0 if not sel else await pg.evaluate(f"Math.round(document.querySelector('{sel}').getBoundingClientRect().top + scrollY)") - nav
        await pg.evaluate(f'window.scrollTo(0,{y})')
        await pg.wait_for_timeout(900)
        await pg.screenshot(path=str(S / f'{name}.png'))
        print(name, 'at', y)
    await pg.evaluate('window.scrollTo(0,0)')
    await pg.wait_for_timeout(500)
    print('phone first screen: stack ends at', await pg.evaluate("Math.round(document.querySelector('.hero__viz>.ground').getBoundingClientRect().bottom)"), 'of 844; errors', pg.errs)
    await ctx.close()


async def check(b):
    for w, h in ((320, 640), (360, 740), (390, 844), (600, 900), (768, 1024), (921, 800), (1000, 800), (1100, 800), (1181, 800), (1280, 800), (1366, 768), (1440, 900), (1440, 1020), (1920, 1080)):
        ctx, pg = await open_page(b, w, h, 1, mobile=w < 700)
        await pg.wait_for_timeout(2600)
        r = await pg.evaluate("""(() => { const cut = [...document.querySelectorAll('.slab__t')].filter(e => e.scrollWidth > e.clientWidth + 0.5).map(e => e.textContent);
            const st = document.querySelector('#stack').getBoundingClientRect(), gr = document.querySelector('.hero__viz>.ground').getBoundingClientRect();
            return {overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth, cut, h1: Math.round(document.querySelector('.hero h1').getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector('.hero h1')).lineHeight)),
              faceW: Math.round(document.querySelector('#stack .slab').getBoundingClientRect().width), stackRight: Math.round(innerWidth - st.right), groundBottom: Math.round(gr.bottom), heroBottom: Math.round(document.querySelector('.hero').getBoundingClientRect().bottom)}; })()""")
        print(w, h, r, 'errors', pg.errs)
        await ctx.close()


async def main():
    jobs = sys.argv[1:] or ['hero', 'sections', 'phones', 'check']
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for j in jobs:
            await {'hero': hero, 'sections': sections, 'phones': phones, 'check': check}[j](b)
        await b.close()

asyncio.run(main())
