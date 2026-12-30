"""Finds text that touches or covers other text, and text cut off by its box. usage: touch.py [page.html[?query]] [width]"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright
B = Path(__file__).resolve().parent.parent
JS = """(scopeSel) => { const out = [];
  for (const scope of document.querySelectorAll(scopeSel)) {
    const items = [], w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { if (!n.textContent.trim()) continue; const el = n.parentElement, cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0 || cs.color === 'rgba(0, 0, 0, 0)') continue;
      const r = document.createRange(); r.selectNodeContents(n);
      for (const q of r.getClientRects()) if (q.width > 1 && q.height > 1) items.push({el, t: n.textContent.trim().slice(0, 30), l: q.left, t0: q.top, r: q.right, b: q.bottom}); }
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = items[i], b = items[j];
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const w2 = Math.min(a.r, b.r) - Math.max(a.l, b.l), h2 = Math.min(a.b, b.b) - Math.max(a.t0, b.t0);
      if (w2 > 1.5 && h2 > 3) out.push((scope.id || scopeSel) + ': "' + a.t + '" x "' + b.t + '" ' + Math.round(w2) + 'x' + Math.round(h2)); }
    for (const el of scope.querySelectorAll('*')) { const cs = getComputedStyle(el); if (!el.children.length && el.textContent.trim() && cs.overflow !== 'visible' && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) out.push((scope.id || scopeSel) + ': cut "' + el.textContent.trim().slice(0, 30) + '"'); }
    const sr = scope.getBoundingClientRect();
    for (const it of items) if (it.r > sr.right - 8 || it.l < sr.left + 8) out.push((scope.id || scopeSel) + ': at the edge "' + it.t + '"');
  } return [...new Set(out)]; }"""
async def main():
    page = sys.argv[1] if len(sys.argv) > 1 else 'design-system.html?sheet'
    width = int(sys.argv[2]) if len(sys.argv) > 2 else 1440
    name, _, q = page.partition('?')
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': width, 'height': 1000})
        await pg.goto((B / name).as_uri() + ('?' + q if q else ''))
        await pg.wait_for_timeout(3000)
        scope = '.board' if 'design-system' in name else 'body'
        res = await pg.evaluate(JS, scope)
        print(page, width, 'px:', len(res), 'finding(s)')
        for r in res: print('  ', r)
        await b.close()
asyncio.run(main())
