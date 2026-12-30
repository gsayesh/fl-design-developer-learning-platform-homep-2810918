"""The seven style-guide sheets as one PDF: handoff/groundwork-design-system.pdf (one sheet per page).

Run after boards.py, which draws ds/ds-1.png ... ds-7.png from design-system.html.
"""
from pathlib import Path
from PIL import Image

B = Path(__file__).resolve().parent.parent
pages = [Image.open(B / 'ds' / f'ds-{n}.png').convert('RGB') for n in range(1, 8)]
out = B / 'handoff' / 'groundwork-design-system.pdf'
pages[0].save(out, 'PDF', save_all=True, append_images=pages[1:], resolution=200.0, title='groundwork-design-system')
print(out.name, len(pages), 'pages', out.stat().st_size // 1024, 'KB')
