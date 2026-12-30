"""tokens.css -> tokens.json (W3C design-tokens format) and js/tokens.js (the list the style guide draws itself from)."""
import json, os, re
from pathlib import Path
B = Path(__file__).resolve().parent.parent
css = (B / 'css/tokens.css').read_text()
groups, cur = [], None
for line in css.splitlines():
    g = re.match(r'\s*/\* @group ([\w.]+) \| (\w+) \| (.*?) \*/', line)
    if g:
        cur = {'path': g.group(1), 'type': g.group(2), 'note': g.group(3), 'items': []}; groups.append(cur); continue
    t = re.match(r'\s*(--[\w-]+):(.+);\s*$', line)
    if t and cur: cur['items'].append((t.group(1), t.group(2).strip()))
path_of = {}
for g in groups:
    names = [n[2:] for n, _ in g['items']]
    pre = os.path.commonprefix(names); pre = pre[:pre.rfind('-') + 1] if '-' in pre else ''
    for n in names: path_of['--' + n] = g['path'] + '.' + n[len(pre):]
def value(v, typ):
    m = re.fullmatch(r'var\((--[\w-]+)\)', v)
    if m: return '{' + path_of[m.group(1)] + '}'
    if typ == 'cubicBezier': return [float(x) for x in re.findall(r'-?[\d.]+', v)]
    if typ == 'fontFamily': return [x.strip().strip('"') for x in v.split(',')]
    if typ in ('fontWeight', 'number'): return float(v) if '.' in v else int(v)
    return v
out, flat = {}, []
for g in groups:
    node = out
    for part in g['path'].split('.'): node = node.setdefault(part, {})
    node['$description'] = g['note']
    for n, v in g['items']:
        node[path_of[n].split('.')[-1]] = {'$type': g['type'], '$value': value(v, g['type'])}
        flat.append({'name': n, 'value': v, 'group': g['path'], 'type': g['type'], 'path': path_of[n]})
(B / 'tokens.json').write_text(json.dumps(out, indent=2) + '\n')
meta = {'count': len(flat), 'groups': [{'path': g['path'], 'note': g['note'], 'n': len(g['items'])} for g in groups]}
(B / 'js/tokens.js').write_text('/* generated from css/tokens.css by tools/tokens_json.py */\nwindow.GW_TOKENS=' + json.dumps(flat, separators=(',', ':')) + ';\nwindow.GW_META=' + json.dumps(meta, separators=(',', ':')) + ';\n')
print(len(flat), 'tokens in', len(groups), 'groups')
