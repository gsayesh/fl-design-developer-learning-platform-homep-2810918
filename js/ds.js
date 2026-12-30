/* groundwork style guide. Swatches, scales and contrast figures are read from js/tokens.js (generated from css/tokens.css), so the sheets cannot drift from the variables. */
(() => {
  const T = window.GW_TOKENS || [], M = window.GW_META || { count: 0, groups: [] };
  const by = g => T.filter(t => t.group === g);
  const raw = Object.fromEntries(T.map(t => [t.name, t.value]));
  const res = v => { let m; while ((m = /^var\((--[\w-]+)\)$/.exec(v))) v = raw[m[1]]; return v; };
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const cr = (a, b) => { const x = lum(res(a)), y = lum(res(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const f1 = n => n.toFixed(1);
  const paint = window.gwPaint;
  const icon = n => `<svg class="i"><use href="#i-${n}"/></svg>`;
  const cap = t => `<h3 class="cap">${t}</h3>`;
  const st = t => `<span class="state">${t}</span>`;
  const short = v => /^var/.test(v) ? v.slice(6, -1) : v;

  /* ---------- 01 colour ---------- */
  const b1 = `
  <div>${cap('<b>Level</b> · one colour per milestone, from the ground up. Dark text on every one')}
    <div class="levels">${by('color.level').map((t, i) => `<div style="background:${t.value}"><b>0${i + 1}</b><span>${t.name}<br>${t.value}<br>${f1(cr(t.value, raw['--on-level']))} : 1</span></div>`).join('')}</div></div>
  <div>${cap('<b>Ink</b> · thirteen neutrals, darkest to lightest')}
    <div class="inks">${by('color.ink').map(t => `<div><i style="background:${t.value}"></i><span>${t.name.slice(2)}<br>${t.value}</span></div>`).join('')}</div></div>
  <div class="cols3">
    <div>${cap('<b>Roles</b> · the names components use')}<ul class="roles">${by('color.role').map(t => `<li><i style="background:${res(t.value)}"></i><code>${t.name}</code><span>${short(t.value)}</span></li>`).join('')}</ul></div>
    <div>${cap('<b>Contrast</b> on the page background, measured')}<ul class="contrast">${['--text', '--text-2', '--text-3', '--accent', '--pass', '--fail', '--text-off'].map(n => { const r = cr(raw[n], raw['--bg']); return `<li><b style="color:var(${n})">Aa</b><code>${n}</code><span>${f1(r)} : 1</span><em>${r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'disabled only'}</em></li>`; }).join('')}</ul></div>
    <div>${cap('<b>Signal</b> and <b>code</b>')}<ul class="signals">${[['--pass', 'A check passed'], ['--fail', 'A check failed'], ['--warn', 'Read this first'], ['--info', 'Note, focus ring']].map(([n, t]) => `<li><i style="background:var(${n})"></i><code>${n}</code><em>${t}</em><span>${raw[n]}</span></li>`).join('')}${by('color.code').slice(1).map(t => `<li><i style="background:${t.value}"></i><code>${t.name}</code><span>${t.value}</span></li>`).join('')}</ul></div>
  </div>`;

  /* ---------- 02 type ---------- */
  const fams = [['--font-display', 'Funnel Display', 'Headlines and big numbers. One weight.', '600'], ['--font-sans', 'Funnel Sans', 'Everything you read: text, buttons, names.', '400 · 500 · 600'], ['--font-mono', 'Geist Mono', 'Code, commands, ids, counts, small labels.', '400 · 500']];
  const scale = [['display', '--text-6xl', '84 / 84 · 600', '<div class="display">Build your own Git</div>'], ['h2', '--text-4xl', '48 / 50 · 600', '<div class="h2">Same method, other tools.</div>'], ['h3', '--text-2xl', '28 / 32 · 600', '<div class="h3">Snapshot a folder</div>'],
    ['lead', '--text-xl', '22 / 32 · 400', '<span class="lead">Every step is one small action: read, write, run the check.</span>'], ['body', '--text-md', '16 / 25 · 400', '<span>A branch is a 41-byte file: the forty characters of a commit id and a line break.</span>'],
    ['small', '--text-sm', '14 / 20 · 400', '<span class="muted" style="font-size:14px">Milestone 01 takes about 20 minutes.</span>'], ['label', '--text-xs', '12 / 16 · 500 mono', '<span class="label">Step 2 of 3 · You are here</span>'], ['code', '--text-sm', '14 / 24 · 400 mono', '<span class="mono" style="font-size:14px">mygit hash-object hello.txt</span>']];
  const b2 = `<div class="cols2" style="grid-template-columns:390px 1fr;gap:56px">
    <div>${cap('<b>Three families</b>, each with one job')}<div class="fam">${fams.map(f => `<div><b style="font-family:var(${f[0]})">Aa</b><div><h4>${f[1]}</h4><p>${f[2]}</p><small>${f[0]}</small><small>${f[3]}</small></div></div>`).join('')}</div></div>
    <div>${cap('<b>Scale</b> · size / line height · weight')}<div class="scale">${scale.map(s => `<div><small><b>${s[0]}</b>${s[1]}<br>${s[2]}</small>${s[3]}</div>`).join('')}</div></div>
  </div>`;

  /* ---------- 03 space, shape, depth, motion ---------- */
  const curve = v => { const p = v.match(/-?[\d.]+/g).map(Number); return `M10,110 C${10 + p[0] * 100},${110 - p[1] * 100} ${10 + p[2] * 100},${110 - p[3] * 100} 110,10`; };
  const b3 = `<div class="cols2" style="grid-template-columns:1.25fr 1fr;gap:56px">
    <div>${cap('<b>Space</b> · steps of 4 px')}<div class="spc">${by('space').map(t => `<div><i style="--v:${t.value}"></i><span><b>${t.name.slice(8)}</b><br>${t.value}</span></div>`).join('')}</div></div>
    <div>${cap('<b>Radius</b> · slabs stay square, controls get 6')}<div class="rad">${by('radius').map(t => `<div><i style="border-radius:${t.value === '999px' ? '50%' : t.value}"></i><span>${t.name.slice(2)}<br>${t.value}</span></div>`).join('')}</div></div>
  </div>
  <div class="cols2" style="grid-template-columns:1.25fr 1fr;gap:56px">
    <div>${cap('<b>Depth</b> · height is drawn, never a drop shadow')}<div class="dep">${by('depth').map((t, i) => `<div><div class="slab lv${[6, 4, 2][i]}" style="--d:${t.value}"><span class="slab__n">${t.value}</span></div><p>${t.name}<br>${['buttons', 'cards, small stacks', 'the hero stack'][i]}</p></div>`).join('')}</div>
      <p class="note">Top face: the colour mixed 62 % with white. Side face: 58 % with black. One light, from the top left.</p></div>
    <div>${cap('<b>Control heights</b> and <b>line weights</b>')}<div class="ctl">${[['--control-sm', '32px'], ['--control-md', '44px'], ['--control-lg', '56px']].map(c => `<div><i style="height:${c[1]}"></i><span>${c[0]}<br>${c[1]}</span></div>`).join('')}
      <div><i style="width:78px;height:1px;background:var(--text);box-shadow:none;border-radius:0"></i><span>--border-1<br>1px</span></div><div><i style="width:78px;height:2px;background:var(--text);box-shadow:none;border-radius:0"></i><span>--border-2<br>2px</span></div></div></div>
  </div>
  <div class="cols2" style="grid-template-columns:1.25fr 1fr;gap:56px">
    <div>${cap('<b>Duration</b> · four lengths')}<div class="mot">${by('motion.duration').map((t, i) => `<div><span><b>${t.name}</b></span><i style="--v:${parseInt(t.value) / 7}%"></i><span>${t.value} · ${['hover, press', 'colour, small moves', 'a slab lands', 'a section rises in'][i]}</span></div>`).join('')}</div></div>
    <div>${cap('<b>Easing</b> · three curves')}<div class="ease">${by('motion.ease').map((t, i) => `<div><svg viewBox="0 0 120 120"><path d="M10,110 L110,10" stroke="var(--line-strong)" stroke-dasharray="3 4" fill="none"/><path d="${curve(t.value)}" stroke="var(--accent)" stroke-width="2.5" fill="none"/></svg><b>${t.name}</b><br>${['most moves', 'both ways', 'landing slabs'][i]}</div>`).join('')}</div></div>
  </div>
  <div>${cap('<b>Grid</b> · 12 columns, 1248 px at most')}<div class="gridfig">${'<i></i>'.repeat(12)}</div>
      <div class="facts"><span><b>--page-max</b>1248px</span><span><b>--gutter</b>24px, 20px on phones</span><span><b>breakpoints</b>600 · 920 · 1180</span></div></div>`;

  /* ---------- 04 buttons, links, tags ---------- */
  const V = [['primary', 'Continue', true], ['secondary', 'Run check'], ['ghost', 'Start over'], ['danger', 'Delete']];
  const S = [['', 'Default'], ['is-hover', 'Hover'], ['is-active', 'Pressed'], ['is-focus', 'Focus'], ['is-disabled', 'Disabled'], ['is-loading', 'Loading']];
  const b4 = `<div class="matrix"><span></span>${S.map(s => `<span class="cap">${s[1]}</span>`).join('')}
    ${V.map(v => `<span>btn--${v[0]}</span>` + S.map(s => `<span><button class="btn btn--${v[0]} ${s[0]}" tabindex="-1">${v[1]}${v[2] ? ' ' + icon('arrow') : ''}</button></span>`).join('')).join('')}</div>
  <div class="cols2" style="grid-template-columns:1.25fr 1fr;gap:56px">
    <div>${cap('<b>Anatomy</b> · a face, a lip, a label')}<div class="anat"><button class="btn btn--primary" tabindex="-1">Continue ${icon('arrow')}</button>
      <dl><dt>Face</dt><dd>--action</dd><dt>Lip</dt><dd>--action-lip, --depth-1 (4px)</dd><dt>Label</dt><dd>--bg, 16 / 600 Funnel Sans</dd><dt>Corners</dt><dd>--radius-2 (6px)</dd><dt>Height</dt><dd>--control-md (44px), sides --space-5</dd></dl></div></div>
    <div>${cap('<b>What it does</b>')}<ul class="roles" style="columns:1"><li><code>Hover</code><span>rises 1 px, the arrow moves 3 px</span></li><li><code>Pressed</code><span>goes down 3 px, the lip almost closes</span></li><li><code>Focus</code><span>2 px ring in --focus, 3 px away</span></li><li><code>Disabled</code><span>flat, no lip, --text-off</span></li><li><code>Loading</code><span>keeps its width, label gives way to a spinner</span></li></ul></div>
  </div>
  <div class="cols3" style="grid-template-columns:1.25fr .8fr 1.5fr">
    <div>${cap('<b>Sizes</b> · 32, 44, 56')}<div class="rowflex" style="align-items:flex-end"><button class="btn btn--primary btn--sm">Run check</button><button class="btn btn--primary">Run check</button><button class="btn btn--primary btn--lg">Continue ${icon('arrow')}</button></div></div>
    <div>${cap('<b>Link</b> · default, hover')}<div class="rowflex" style="gap:28px;height:56px"><a class="link">See all eight</a><a class="link is-hover">See all eight</a></div></div>
    <div>${cap('<b>Tags</b> · state, milestone, command')}<div class="rowflex" style="gap:10px"><span class="tag tag--todo">To do</span><span class="tag tag--current">You are here</span><span class="tag tag--pass">Passed</span><span class="tag tag--fail">Failed</span><span class="tag">Optional</span>
      ${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<span class="tag tag--level lv${n}">0${n}</span>`).join('')}<code class="cmd">mygit init</code></div></div>
  </div>`;

  /* ---------- 05 inputs ---------- */
  const F = [['', 'Default', '', 'Letters, digits, / and -'], ['is-hover', 'Hover', '', 'Letters, digits, / and -'], ['is-focus', 'Focus', 'feature/log', 'Letters, digits, / and -'], ['', 'Filled', 'feature/login', 'Letters, digits, / and -'], ['is-error', 'Error', 'my branch', 'A branch name cannot contain a space.'], ['is-disabled', 'Disabled', 'main', 'You are on this branch.']];
  const chk = (cls, on, t) => `<span class="check ${cls} ${on ? 'is-on' : ''}"><i>${on && !/radio/.test(cls) ? icon('check') : ''}</i>${t}</span>`;
  const b5 = `<div>${cap('<b>Text field</b> · six states')}<div class="fields">${F.map(f => `<div>${st(f[1])}<label class="field ${f[0] === 'is-error' ? 'is-error' : ''}"><span>Branch name</span><input class="input input--mono ${f[0]}" value="${f[2]}" placeholder="feature/login" tabindex="-1" ${f[0] === 'is-disabled' ? 'disabled' : ''}><small>${f[3]}</small></label></div>`).join('')}</div></div>
  <div class="cols4" style="grid-template-columns:1fr 1fr 1.25fr 1.25fr">
    <div>${cap('<b>Select</b>')}<label class="field"><span>Your language</span><select class="input" tabindex="-1"><option>Python</option></select></label>
      <div style="height:22px"></div>${cap('<b>Search</b>')}<input class="input" placeholder="Search projects" tabindex="-1"></div>
    <div>${cap('<b>Tabs</b>')}<div class="tabs"><button class="tab is-on">Python</button><button class="tab is-hover">Go</button><button class="tab">Rust</button><button class="tab">C</button></div>
      <div style="height:30px"></div>${cap('<b>Switch</b> · off, on')}<div class="rowflex"><span class="switch"></span><span class="switch is-on"></span><span class="muted" style="font-size:15px">Less motion</span></div></div>
    <div>${cap('<b>Checkbox</b> · off, on, disabled')}<div class="choices">${chk('', false, 'Keep my place between visits')}${chk('', true, 'Show a hint after two failed checks')}${chk('is-disabled', true, 'Check against real Git')}</div></div>
    <div>${cap('<b>Radio</b> · one of several')}<div class="choices">${chk('check--radio', true, 'Show the code in Python')}${chk('check--radio', false, 'Show the code in Go')}${chk('check--radio is-disabled', false, 'Zig, not yet')}</div></div>
  </div>`;

  /* ---------- 06 slabs, stacks, cards ---------- */
  const names = [['An empty repository', 'init'], ['Store a file', 'hash-object'], ['Read it back', 'cat-file'], ['Snapshot a folder', 'write-tree'], ['Record a commit', 'commit-tree'], ['Name your work', 'branch'], ['Walk the history', 'log'], ['Go back in time', 'checkout']];
  const slab = (n, cls, extra = '') => `<div class="slab lv${n} ${cls}"><span class="slab__n">0${n}</span><span class="slab__t">${names[n - 1][0]}</span><code class="slab__c">${names[n - 1][1]}</code>${extra}</div>`;
  const b6 = `<div class="cols3" style="grid-template-columns:1fr 1.12fr .9fr;gap:52px">
    <div>${cap('<b>Slab</b> · fill says how far you are')}<div class="slabstates">
      <div>${st('To build · outline')}${slab(5, 'is-todo')}</div><div>${st('Next · its colour as a frame')}${slab(4, 'is-next')}</div><div>${st('Built · filled')}${slab(3, '')}</div><div>${st('Hover · it lifts')}${slab(2, 'is-hover')}</div></div></div>
    <div>${cap('<b>Stack</b> · a project in progress: 3 built, 04 next')}<ol class="stack" style="--n:8">${names.map((_, i) => `<li>${slab(i + 1, i < 3 ? '' : i === 3 ? 'is-next' : 'is-todo')}</li>`).join('')}</ol><div class="ground"></div></div>
    <div>${cap('<b>Project card</b>')}<a class="card proj is-hover" style="min-height:0"><span class="tower" style="--n:7;height:98px;margin-bottom:16px">${'<i></i>'.repeat(7)}</span><h3 class="h3">Redis</h3><p class="proj__meta">7 milestones · 12 h</p><p class="proj__first"><b>Layer 01</b> Answer PING with PONG.</p></a>
      <div style="height:26px"></div>${cap('<b>Meter</b> and <b>bar</b> · the small ones')}<div class="rowflex" style="gap:22px;align-items:flex-end">${[0, 1, 3].map(k => `<span class="meter lv1" style="width:34px">${[0, 1, 2].map(i => `<i class="${i < k ? 'is-on' : ''}" style="height:9px"></i>`).join('')}</span>`).join('')}<div style="flex:1;display:grid;gap:10px"><div class="bar" style="--v:38%"><i></i></div><span class="mono" style="font-size:12px;color:var(--text-3)">13 of 34 steps</span></div></div></div>
  </div>
  <div>${cap('<b>Step card</b> · passed, current, to do')}<div class="cols3" style="gap:20px">${[['pass', 'Passed', 'is-passed', 'Make the two folders', 1], ['current', 'You are here', 'is-current', 'Point HEAD at main', 2], ['todo', 'To do', 'is-todo', 'Ask the real Git', 3]].map(s => `<div class="step ${s[2]}"><header class="step__head" style="border:0"><span class="label">Step ${s[4]} of 3</span><h3>${s[3]}</h3><span class="tag tag--${s[0]}">${s[1]}</span></header></div>`).join('')}</div></div>`;

  /* ---------- 07 code, terminal, feedback, variables ---------- */
  const py = 'import hashlib, os, zlib\n\ndef hash_object(data):\n    # Git puts "blob <size>\\0" in front of the content\n    store = b"blob %d\\0" % len(data) + data\n    sha = hashlib.sha1(store).hexdigest()\n    path = ".git/objects/" + sha[:2] + "/" + sha[2:]\n    os.makedirs(os.path.dirname(path), exist_ok=True)\n    with open(path, "wb") as f:\n        f.write(zlib.compress(store))\n    return sha';
  const cssx = ':root{\n  --level-1:#EE5524;\n  --accent:var(--level-6);\n  --depth-2:8px;\n  --dur-3:420ms;\n}';
  const jsonx = '"level": {\n  "1": { "$type": "color", "$value": "#EE5524" }\n},\n"role": {\n  "accent": { "$type": "color", "$value": "{color.level.6}" }\n}';
  const al = (k, ic, t, d) => `<div class="alert ${k ? 'alert--' + k : ''}">${icon(ic)}<p><b>${t}</b>${d}</p></div>`;
  const b7 = `<div class="cols2" style="grid-template-columns:1.12fr 1fr;gap:52px">
    <div style="display:grid;gap:26px;align-content:start">
      <div>${cap('<b>Code block</b> · five code colours')}<div class="code"><div class="code__bar"><span>mygit.py</span><span>milestone 02 · step 5 of 5</span></div><pre><code>${paint(py)}</code></pre></div></div>
      <div style="display:grid;gap:20px">
        <div>${cap('<b>Check</b> · passed')}<div class="term"><div class="term__cmd">mygit hash-object hello.txt</div><div class="term__out">3b18e512dba79e4c8300dd08aeb37f8e728b8dad</div><div class="term__ok">${icon('check')}<span>Same id as git hash-object</span></div></div></div>
        <div>${cap('<b>Check</b> · failed')}<div class="term"><div class="term__cmd">mygit hash-object hello.txt</div><div class="term__out">95d09f2b10159347eece71399a7e2e907ea3df4f</div><div class="term__bad">${icon('x')}<span>Git says 3b18e51. Is the line break missing?</span></div></div></div>
      </div>
      <div>${cap('<b>In a sentence</b> · inline code, a command, a prompt')}<p class="step__do" style="margin-bottom:14px">Git looks for a folder named <code>.git</code>. Run <code class="cmd">mygit init</code> in an empty folder and it is there.</p>
        <div class="term"><div class="term__cmd">mygit cat-file -p 3b18e51<span class="caret" style="animation:none;margin-left:3px"></span></div></div></div>
      <div>${cap('<b>Tooltip</b>')}<span class="tip">5 steps · 1 h 15 min</span></div>
    </div>
    <div style="display:grid;gap:26px;align-content:start">
      <div>${cap('<b>Messages</b> · note, passed, warning, failed')}<div style="display:grid;gap:10px">${al('', 'info', 'Your tool runs on your own machine', 'Nothing is uploaded. The checks compare your output with Git.')}${al('pass', 'check', 'Milestone 02 built', 'Your blob has the same id as the one Git makes.')}${al('warn', 'info', 'This step changes files in your folder', 'Work on a copy until milestone 08 is built.')}${al('fail', 'x', 'The check failed', 'Expected 3b18e51, got 95d09f2. Look at the last byte of the file.')}</div></div>
      <div>${cap('<b>Variables</b> · one source, two files')}<div class="vars"><b>${M.count}</b><p>variables in ${M.groups.length} groups. <code>tokens.css</code> is the source. <code>tokens.json</code> is written from it in the W3C design-tokens format, which token plug-ins bring into Figma as variables.</p></div>
        <div style="display:grid;gap:14px;margin-top:16px"><div class="code"><div class="code__bar"><span>tokens.css</span></div><pre><code>${paint(cssx)}</code></pre></div><div class="code"><div class="code__bar"><span>tokens.json</span></div><pre><code>${paint(jsonx)}</code></pre></div></div></div>
    </div>
  </div>`;

  const B = [
    ['Colour', 'Colour says which milestone you are on. Fill says how far you are. Green and red are kept for passed and failed.', b1, [['Level colours carry dark text', 'Always --on-level. All eight pass AA with it, so a label never needs a second colour.'], ['Components use roles', 'Write --surface-1 or --accent, never an ink or level number. Re-skin by changing the roles.'], ['One warm colour at a time', 'A screen shows the level it is about. The whole ramp appears only where the whole journey does.']]],
    ['Type', 'Three families, each with one job. Sentence case everywhere; capitals only in the small mono labels.', b2, [['One display size per screen', 'The headline is 84 px on desktop and 39 px on a phone. Nothing else on the screen competes with it.'], ['Mono means “type this”', 'Commands, file names, ids and counts are set in Geist Mono, so code is never mistaken for prose.'], ['Measure', 'Keep running text between 30 and 34 em wide. Headlines are balanced, never justified.']]],
    ['Space, shape, depth, motion', 'Every distance is a step of 4 px. Height is drawn on the slab itself. Things land once and then stay still.', b3, [['Depth instead of shadow', 'A slab that is higher has a thicker edge. The one soft shadow is on the ground, where a stack stands.'], ['Motion has a reason', 'Slabs land from above in build order. Nothing loops. With “reduce motion” everything is simply there.'], ['Square where it stacks', 'Slabs have no radius so they sit flush. Controls get 6 px, cards 10 px.']]],
    ['Buttons, links, tags', 'A button is a slab you can press: it sits 4 px high and goes down under your finger.', b4, [['One primary button per screen', 'It is the lightest thing on the page and it starts or continues the journey. Warm colour stays with the milestones.'], ['Labels start with a verb', 'Start, Run, See. A button that needs a second line is a link with a sentence around it.'], ['Focus is blue, always', 'A 2 px ring in --focus, 3 px away, on every control, on dark and on colour.']]],
    ['Inputs', 'Fields are wells: darker than the surface they sit in, with the answer in mono when it is something you type into a terminal.', b5, [['The label stays visible', 'Above the field, never inside it. The hint below says what is allowed before you get it wrong.'], ['Errors say what to do', 'Red line, red hint, plain words: “A branch name cannot contain a space.”'], ['44 px to touch', 'Every control is at least --control-md high, on phones too.']]],
    ['Slabs, stacks, cards', 'One shape builds the platform. A milestone is a slab, a project is a stack of them, progress is how many are filled.', b6, [['Read from the ground up', '01 is at the bottom and the hatch below it is the empty folder. The stack grows as the learner does.'], ['Three states, no more', 'To build, next, built. The homepage shows the stack complete: that is the promise. In a lesson, fill follows progress.'], ['Any project, same parts', 'A Redis or a shell gets its own number of slabs. Nothing else has to be designed.']]],
    ['Code, checks, messages', 'Code is half of a programming site, so it gets its own colours, its own block and a terminal that says passed or failed.', b7, [['Code colours are variables too', 'Keyword, string, call, number and comment, each named, so every lesson looks the same.'], ['A check shows real output', 'The command, what it printed, then one line that says passed or failed and why.'], ['Change one file', 'Edit tokens.css, run tools/tokens_json.py: the JSON and these seven sheets follow.']]]
  ];
  document.getElementById('boards').innerHTML = B.map((b, i) => `<section class="board lv${i + 1}" id="b${i + 1}">
    <header class="board__head"><span class="board__no">0${i + 1}</span><div><h2>${b[0]}</h2><p>${b[1]}</p></div><span class="board__brand"><b>groundwork</b> design system<br>sheet ${i + 1} of ${B.length}</span></header>
    <div class="board__body">${b[2]}<div class="rules">${b[3].map(r => `<p><b>${r[0]}</b>${r[1]}</p>`).join('')}</div></div></section>`).join('');
  const fit = () => { const z = Math.min(1, document.documentElement.clientWidth / 1440), el = document.getElementById('boards'); el.style.transform = z < 1 ? `scale(${z})` : ''; el.style.margin = z < 1 ? '0' : ''; el.style.height = z < 1 ? el.scrollHeight * z + 'px' : ''; };
  if (!/[?&]sheet/.test(location.search)) { fit(); addEventListener('resize', fit); }
})();
