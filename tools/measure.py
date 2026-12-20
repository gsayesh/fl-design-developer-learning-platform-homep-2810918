"""Layout-stability check: section heights at several scroll positions and over time (the hero lesson loops).
   tools/cap.sh is for captures; run this one with the same interpreter:  python measure.py page.html [--width 1440 --height 1040 --mobile]"""
import argparse, asyncio, json
from pathlib import Path
from autopilot.site_capture import _browser, _open_page

SEL = [".hero", ".strip", "#journey", "#track", "#detail", "#how", "#proof", "#projects", "#start", ".footer", "#window"]
PROBE = "JSON.stringify({y:Math.round(scrollY),H:document.documentElement.scrollHeight,m:(document.querySelector('#dNum')||{}).textContent,h:" + json.dumps(SEL) + ".map(s=>{const e=document.querySelector(s);return e?Math.round(e.getBoundingClientRect().height):-1})})"


class _P:
    def __init__(s, p): s.p = Path(p)
    def resolve(s): return s
    def as_uri(s): return s.p.resolve().as_uri()


async def run(a):
    async with _browser(a.width, a.height) as cdp:
        await cdp.call("Page.enable")
        await _open_page(cdp, _P(a.html), a.width, a.height, 1, a.mobile, settle=2.6)
        print("cols: y, scrollHeight, milestone,", SEL)
        top = int(await cdp.js("Math.round(document.querySelector('#journey').getBoundingClientRect().top+scrollY)"))
        for y in (0, top, top + 44, top + 300, top + 600, 99999):
            await cdp.js(f"window.scrollTo(0,{y})")
            await asyncio.sleep(1.2)
            print(await cdp.js(PROBE))
        await cdp.js("window.scrollTo(0,0)")
        seen = set()
        for _ in range(34):                      # 10 s: more than two full lesson cycles
            await asyncio.sleep(0.3)
            seen.add(await cdp.js("JSON.stringify([document.documentElement.scrollHeight,Math.round(document.querySelector('#window').getBoundingClientRect().height),Math.round(document.querySelector('.hero').getBoundingClientRect().height)])"))
        print("over 10 s at top [scrollHeight, window, hero]:", sorted(seen))

ap = argparse.ArgumentParser()
ap.add_argument("html"); ap.add_argument("--width", type=int, default=1440); ap.add_argument("--height", type=int, default=1040)
ap.add_argument("--mobile", action="store_true")
asyncio.run(run(ap.parse_args()))
