"""The homepage as one vector page: handoff/groundwork-homepage.pdf (text stays text, shapes stay shapes).
Also prints the height of the detail board and the weight of the site's own files."""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright

B = Path(__file__).resolve().parent.parent


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1440, 'height': 900})
        await pg.goto((B / 'index.html').as_uri())
        await pg.wait_for_timeout(3000)
        H = await pg.evaluate('document.documentElement.scrollHeight')
        y = 0
        while y < H:
            y += 450
            await pg.evaluate(f'window.scrollTo(0,{y})')
            await pg.wait_for_timeout(120)
        await pg.evaluate('window.scrollTo(0,0)')
        await pg.wait_for_timeout(900)
        await pg.emulate_media(media='screen')
        await pg.add_style_tag(content='.nav{position:absolute!important;left:0;right:0;backdrop-filter:none!important;background:var(--bg)!important}html{scroll-behavior:auto!important}')
        out = B / 'handoff' / 'groundwork-homepage.pdf'
        await pg.pdf(path=str(out), width='1440px', height=f'{H + 2}px', print_background=True, page_ranges='1')
        print('homepage pdf', out.stat().st_size // 1024, 'KB', 'page height', H)
        d = await b.new_page(viewport={'width': 1600, 'height': 1200})
        await d.goto((B / 'entries' / 'revision-3-detail.html').as_uri())
        await d.wait_for_timeout(1200)
        print('DETAIL_HEIGHT', await d.evaluate('document.documentElement.scrollHeight'))
        await b.close()
    site = ['index.html', 'design-system.html', 'tokens.json', 'css', 'js', 'assets']
    total, biggest = 0, (0, '')
    for s in site:
        q = B / s
        for f in ([q] if q.is_file() else [x for x in q.rglob('*') if x.is_file()]):
            total += f.stat().st_size
            biggest = max(biggest, (f.stat().st_size, str(f.relative_to(B))))
    print('site files', total // 1024, 'KB; largest', biggest[1], biggest[0] // 1024, 'KB')

asyncio.run(main())
