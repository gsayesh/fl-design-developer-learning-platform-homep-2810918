"""Viewport or element captures of the prototype pages (same headless Chrome as the pipeline's site_capture).
   python capture.py page.html out.png [--width 1440 --height 900 --dpr 1.5 --mobile] [--y '#journey' --offset -40] [--clip '#ds-1'] [--wait 1.5] [--js '...']"""
import argparse, asyncio, base64, json
from pathlib import Path
from autopilot.site_capture import _browser, _open_page

ERR_HOOK = "window.__errs=[];addEventListener('error',e=>__errs.push(String(e.message||e.target&&e.target.src||e)),true);addEventListener('unhandledrejection',e=>__errs.push(String(e.reason)));const ce=console.error;console.error=(...a)=>{__errs.push(a.join(' '));ce(...a)}"

class _P:
    def __init__(s, p, q): s.p, s.q = Path(p), q or ''
    def resolve(s): return s
    def as_uri(s): return s.p.resolve().as_uri() + s.q


async def run(a):
    async with _browser(a.width, a.height) as cdp:
        await cdp.call("Page.enable")
        await cdp.call("Page.addScriptToEvaluateOnNewDocument", {"source": ERR_HOOK})
        await _open_page(cdp, _P(a.html, a.query), a.width, a.height, a.dpr, a.mobile, settle=a.settle)
        for out, y, clip in zip(a.out, a.y or [None] * len(a.out), a.clip or [None] * len(a.out)):
            if y not in (None, "", "-"):
                target = await cdp.js(f"(()=>{{const t={json.dumps(y)};const el=/^\\d+$/.test(t)?null:document.querySelector(t);return Math.max(0,Math.round((el?el.getBoundingClientRect().top+scrollY:+t)+({a.offset})))}})()")
                cur = int(await cdp.js("Math.round(scrollY)") or 0)
                while cur != target:
                    step = a.height // 3
                    cur = min(target, cur + step) if target > cur else max(target, cur - step)
                    await cdp.js(f"window.scrollTo(0,{cur})")
                    await asyncio.sleep(0.2)
            if a.js:
                await cdp.js(a.js)
            await asyncio.sleep(a.wait)
            params = {"format": "png"}
            if clip not in (None, "", "-"):
                sa, _, sb = clip.partition("..")
                r = await cdp.js(f"(()=>{{const a=document.querySelector({json.dumps(sa)}).getBoundingClientRect(),b={json.dumps(sb)}?document.querySelector({json.dumps(sb)}).getBoundingClientRect():a,p={a.pad};return {json.dumps(bool(sb))}?{{x:0,y:a.top+scrollY-p,width:innerWidth,height:b.bottom-a.top+p+({a.padb}),scale:1}}:{{x:a.left+scrollX,y:a.top+scrollY,width:a.width,height:a.height,scale:1}}}})()")
                params.update({"clip": r, "captureBeyondViewport": True})
            shot = await cdp.call("Page.captureScreenshot", params, timeout=90)
            Path(out).parent.mkdir(parents=True, exist_ok=True)
            Path(out).write_bytes(base64.b64decode(shot["data"]))
            print("wrote", out)
        info = await cdp.js("JSON.stringify({errs:window.__errs,h:document.documentElement.scrollHeight,sw:document.documentElement.scrollWidth,iw:innerWidth,gl:!!document.querySelector('.has-gl'),fonts:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight).join(', ')})")
        print(info)

ap = argparse.ArgumentParser()
ap.add_argument("html"); ap.add_argument("--out", nargs="+", required=True)
ap.add_argument("--width", type=int, default=1440); ap.add_argument("--height", type=int, default=900)
ap.add_argument("--dpr", type=float, default=1.0); ap.add_argument("--mobile", action="store_true")
ap.add_argument("--y", nargs="*"); ap.add_argument("--clip", nargs="*"); ap.add_argument("--offset", type=int, default=0)
ap.add_argument("--pad", type=int, default=56); ap.add_argument("--padb", type=int, default=56)
ap.add_argument("--wait", type=float, default=1.4); ap.add_argument("--settle", type=float, default=2.6); ap.add_argument("--js"); ap.add_argument("--query")
asyncio.run(run(ap.parse_args()))
