"""Writes entries/manifest.json and ../ENTRY.md from one place, and checks the limits."""
import json
from pathlib import Path

BUILD = Path(__file__).resolve().parent.parent
TITLE = "Build your own Git: homepage + design system"
DESC = (
    "A dark, developer-tool homepage for a learn-by-building coding school, centred on one featured project: "
    "Build your own Git. One click starts it, and the journey shows 8 milestones on a commit-graph rail "
    "(green passed, orange current, grey locked). Ink black #090A0D, ember orange #FF7A1F, "
    "green #3DD68C; Geist and JetBrains Mono. Images: 1 site on devices, 2 overview, 3-6 homepage desktop, "
    "7 mobile, 8-12 design system (colour, type, spacing, radius, buttons, inputs, cards, every state), 13 motion GIF. "
    "You receive: the working HTML/CSS homepage, tokens.css, tokens.json (W3C format, imports into "
    "Figma Variables; Figma-ready assets, not a native .fig), the style guide page, PNGs of every screen and the "
    "font list. underhood.dev is a placeholder name. Unlimited revisions, any change (colour, font, "
    "layout, text) within a few hours: rate or comment and I will revise. {{LIVE_URL}} {{REPO_URL}}"
)
MORE = ["shots/01-hero.png", "shots/02-journey.png", "shots/03-how-proof.png", "shots/04-projects-start.png", "shots/05-mobile.png",
        "boards/ds-1.png", "boards/ds-2.png", "boards/ds-3.png", "boards/ds-4.png", "boards/ds-5.png", "entry-shots/motion.gif"]

assert len(TITLE) <= 50, len(TITLE)
assert len(DESC) <= 900 and "\n" not in DESC, len(DESC)
for m in MORE:
    assert (BUILD / m).is_file(), m
entry = {"html": "entry-1.html", "width": 1600, "height": 1200, "scale": 2,
         "detail": "entry-1-detail.html", "detail_width": 1600, "detail_height": 2210,
         "title": TITLE, "description": DESC, "pdf": False, "more": MORE}
(BUILD / "entries" / "manifest.json").write_text(json.dumps({"entries": [entry]}, indent=2, ensure_ascii=False) + "\n")
(BUILD.parent / "ENTRY.md").write_text(
    f"# Title\n\n{TITLE}\n\n# Description\n\n{DESC}\n\n# Images\n\n"
    "1. `build/entries/entry-1.html` — the live homepage on a laptop and a phone (hero, 1600×1200)\n"
    "2. `build/entries/entry-1-detail.html` — overview board: full page, hero, journey, design-system summary, rationale\n"
    + "".join(f"{k}. `build/{m}`\n" for k, m in enumerate(MORE, start=3))
    + "\n# Source files (handed over on award)\n\n"
    "- `build/index.html`, `build/css/site.css`, `build/js/site.js` — working homepage prototype (desktop + mobile)\n"
    "- `build/css/tokens.css`, `build/tokens.json` — 135 design tokens (CSS variables; W3C DTCG JSON for Figma Variables)\n"
    "- `build/design-system.html` — living style guide (the five design-system boards)\n"
    "- `build/tools/` — token generator and capture scripts\n"
    "- `build/CREDITS.md`, `build/HOLDER.md`\n")
print("title", len(TITLE), "chars · description", len(DESC), "chars · more", len(MORE))
