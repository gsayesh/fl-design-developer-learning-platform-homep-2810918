/* underhood homepage prototype. Works without GSAP/Lenis/WebGL: every enhancement is optional. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 767px)').matches;
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ── tiny syntax highlighter (tokens map to --syntax-* variables) ── */
  const KW = {
    python: 'import from def return if else elif for in while not and or class with as None True False',
    go: 'func return if else for range var const package import type struct defer nil true false',
    rust: 'fn let mut if else for in match return use pub impl struct Ok Err Some None true false',
    ts: 'export function const let if else for of return import from new true false null',
    c: 'void char int unsigned const for if else return sizeof static struct',
  };
  const TYPES = /^(bytes|bool|str|int|string|byte|u8|String|Buffer|Path|Vec|size_t|Result)$/;
  function highlight(src, lang) {
    const kw = new Set((KW[lang] || '').split(' '));
    const cm = lang === 'python' ? '#[^\\n]*' : '\\/\\/[^\\n]*|\\/\\*.*?\\*\\/';
    const re = new RegExp('(' + cm + ')|([fb]?"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\'|`(?:\\\\.|[^`\\\\])*`)|\\b(0x[\\da-f]+|0o\\d+|\\d+)\\b|([A-Za-z_]\\w*)(\\s*\\()?', 'g');
    let out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index)); last = re.lastIndex;
      if (m[1]) out += `<span class="tk-c">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="tk-s">${esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="tk-n">${m[3]}</span>`;
      else { const id = m[4], call = m[5] || '';
        out += (kw.has(id) ? `<span class="tk-k">${id}</span>` : TYPES.test(id) ? `<span class="tk-t">${id}</span>` : call ? `<span class="tk-f">${id}</span>` : id) + call; }
    }
    return out + esc(src.slice(last));
  }
  function paint(pre, src, lang, marks) {
    const cls = { '+': ' is-add', '-': ' is-del', '!': ' is-hl' };
    pre.innerHTML = src.split('\n').map((l, i) => `<span class="ln${cls[(marks || '')[i]] || ''}">${highlight(l, lang) || ' '}</span>`).join('');
  }
  let hlRe = /sha1|SHA1\(/i, repaint = () => {};
  const hlMarks = src => src.split('\n').map(l => hlRe.test(l) && !/^\s*(import|from|use|\/\/|\/\*|#)/.test(l) ? '!' : ' ').join('');
  $$('pre.code[data-lang]').forEach(pre => { if (pre.id !== 'code') paint(pre, pre.textContent, pre.dataset.lang, pre.dataset.marks); });

  /* ── hero: language picker swaps the real implementation ── */
  const code = $('#code');
  if (code) {
    const R = String.raw, S = {
      python: { file: 'mygit/objects.py', src: code.textContent },
      go: { file: 'mygit/objects.go', src: R`func hashObject(data []byte, write bool) string {
	// Git stores "blob <size>\0" in front of the content
	header := fmt.Sprintf("blob %d\x00", len(data))
	store := append([]byte(header), data...)
	sum := sha1.Sum(store)
	sha := hex.EncodeToString(sum[:])
	if write {
		dir := filepath.Join(".git", "objects", sha[:2])
		os.MkdirAll(dir, 0o755)
		writeZlib(filepath.Join(dir, sha[2:]), store)
	}
	return sha
}` },
      rust: { file: 'src/objects.rs', src: R`fn hash_object(data: &[u8], write: bool) -> io::Result<String> {
    // Git stores "blob <size>\0" in front of the content
    let mut store = format!("blob {}\0", data.len()).into_bytes();
    store.extend_from_slice(data);
    let sha = hex::encode(Sha1::digest(&store));
    if write {
        let dir = Path::new(".git/objects").join(&sha[..2]);
        fs::create_dir_all(&dir)?;
        let mut z = ZlibEncoder::new(Vec::new(), Compression::default());
        z.write_all(&store)?;
        fs::write(dir.join(&sha[2..]), z.finish()?)?;
    }
    Ok(sha)
}` },
      ts: { file: 'src/objects.ts', src: R`export function hashObject(data: Buffer, write = true): string {
  // Git stores "blob <size>\0" in front of the content
  const header = Buffer.from("blob " + data.length + "\0");
  const store = Buffer.concat([header, data]);
  const sha = createHash("sha1").update(store).digest("hex");
  if (write) {
    const dir = join(".git", "objects", sha.slice(0, 2));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, sha.slice(2)), deflateSync(store));
  }
  return sha;
}` },
      c: { file: 'src/objects.c', src: R`void hash_object(const unsigned char *data, size_t len, char sha[41]) {
    /* Git stores "blob <size>\0" in front of the content */
    char header[32];
    int hlen = sprintf(header, "blob %zu", len) + 1;  /* keep the NUL */
    size_t n = hlen + len;
    unsigned char *store = malloc(n), digest[20];
    memcpy(store, header, hlen);
    memcpy(store + hlen, data, len);
    SHA1(store, n, digest);
    for (int i = 0; i < 20; i++)
        sprintf(sha + i * 2, "%02x", digest[i]);
    write_object(sha, store, n);  /* zlib, .git/objects/3b/18e5... */
    free(store);
}` },
    };
    let lang = 'python';
    const show = l => { lang = l; const s = S[l]; paint(code, s.src, l, hlMarks(s.src)); $('#fileName').textContent = s.file; };
    repaint = () => show(lang);
    show('python');
    $$('#lang .seg__item').forEach(b => b.addEventListener('click', () => {
      $$('#lang .seg__item').forEach(x => x.setAttribute('aria-pressed', x === b));
      code.classList.add('is-swap'); setTimeout(() => { show(b.dataset.lang); code.classList.remove('is-swap'); }, 120);
    }));
  }

  /* ── hero: the lesson plays itself: run the tests, pass the step, move on (loops) ── */
  const typed = $('#typed'), out = $('#termOut');
  if (typed) {
    const ok = '<span class="ok">✓</span> ', RUNS = [
      { step: 2, re: /sha1|SHA1\(/i, toast: ['Step 3 passed', 'your hash matches real Git'],
        lines: [ok + 'header is "blob 12\\0"', ok + 'sha-1 matches git: <span class="hash">3b18e51</span>', ok + '40 lowercase hex characters', '<span class="ok">3 passed</span> <span class="dim">in 0.04s · step 3 complete</span>'] },
      { step: 3, re: /zlib\.compress|writeZlib|ZlibEncoder|deflateSync|write_object/, toast: ['Milestone 02 complete', 'next up: read objects back'],
        lines: [ok + 'object stored at .git/objects/3b/18e5…', ok + 'content inflates with zlib', ok + 'real git reads it: <span class="hash">cat-file -p 3b18e51</span>', '<span class="ok">3 passed</span> <span class="dim">in 0.05s · milestone 02 complete</span>'] },
    ];
    const steps = $$('#heroSteps .step'), bar = $('#heroBar'), badge = $('#stepBadge'), toast = $('#heroToast');
    let timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const state = (r, done) => {
      const n = r.step + (done ? 1 : 0);
      steps.forEach((el, i) => { el.className = 'step ' + (i < n ? 'is-done' : i === n ? 'is-current' : 'is-locked'); });
      bar.style.setProperty('--value', n * 25 + '%'); bar.parentNode.classList.toggle('progress--success', n === 4);
      $('#heroCount').textContent = n + ' / 4';
      badge.className = 'badge ' + (n === 4 ? 'badge--success' : 'badge--accent');
      badge.innerHTML = n === 4 ? '<svg class="ic"><use href="#i-check"/></svg>Milestone passed' : `<span class="badge__dot"></span>Step ${n + 1} of 4`;
      if (done) { $('b', toast).textContent = r.toast[0]; $('small', toast).textContent = r.toast[1]; }
      toast.classList.toggle('is-in', !!done);
    };
    const play = k => {
      const r = RUNS[k]; timers = [];
      hlRe = r.re; repaint(); state(r, false); typed.textContent = ''; out.innerHTML = '';
      [...'make test'].forEach((ch, i) => at(500 + i * 45, () => { typed.textContent += ch; }));
      r.lines.forEach((l, i) => at(1050 + i * 150, () => { out.innerHTML += '\n' + l; }));
      at(1650, () => state(r, true));
      at(4300, () => play((k + 1) % RUNS.length));
    };
    const still = () => { timers.forEach(clearTimeout); timers = []; const r = RUNS[0]; hlRe = r.re; repaint(); typed.textContent = 'make test'; out.innerHTML = '\n' + r.lines.join('\n'); state(r, true); };
    window.uhStill = still;   // freeze on "step 3 passed" (used for stills)
    if (reduced) still(); else at(700, () => play(0));
  }

  /* ── hero: cursor-aware tilt ── */
  const stage = $('#stage'), win = $('#window');
  if (stage && !reduced && !small) {
    win.style.transition = 'transform 500ms cubic-bezier(0.16, 1, 0.3, 1)';
    addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      win.style.setProperty('--ry', (-6 + x * 6).toFixed(2) + 'deg'); win.style.setProperty('--rx', (2 - y * 4).toFixed(2) + 'deg');
    }, { passive: true });
  }

  /* ── hero: WebGL dot field (falls back to the CSS dot grid) ── */
  const bg = $('#heroBg'), cv = $('#gl');
  if (cv && !reduced && !small) {
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    const dbg = gl && gl.getExtension('WEBGL_debug_renderer_info'), soft = dbg && /swiftshader|llvmpipe|software/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
    if (gl && (!soft || /[?&]gl=1/.test(location.search))) {
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float;uniform vec2 r;uniform float t,d;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=gl_FragCoord.xy;vec2 uv=p/r;float cell=28.*d;vec2 g=p/cell;vec2 id=floor(g);float dist=length(fract(g)-.5)*cell/d;
float wave=n(id*.085+vec2(t*.10,-t*.06));float flip=step(.992,h(id+floor(t*.5)));
float asp=r.x/r.y;float mouse=smoothstep(.30,0.,distance(vec2(uv.x*asp,uv.y),vec2(m.x*asp,m.y)));
float e=pow(wave,3.)*1.1+mouse*.9+flip*.8;float a=.13+.62*clamp(e,0.,1.);
float dotm=smoothstep(1.25+e*.9,.35+e*.5,dist);
vec3 col=mix(vec3(.80,.82,.85),vec3(1.,.50,.14),clamp(e*1.25,0.,1.));
float mask=smoothstep(.72,.10,distance(vec2(uv.x*1.15,uv.y),vec2(.70*1.15,.64)));
float al=dotm*a*mask;gl_FragColor=vec4(col*al,al);}`));
      gl.linkProgram(pr);
      if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
        gl.useProgram(pr);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        const U = n => gl.getUniformLocation(pr, n), ur = U('r'), ut = U('t'), ud = U('d'), um = U('m');
        let dpr = 1, mx = 0.7, my = 0.6, tx = mx, ty = my, on = true;
        const size = () => { dpr = Math.min(devicePixelRatio || 1, 1.5); cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr; gl.viewport(0, 0, cv.width, cv.height); };
        size(); addEventListener('resize', size);
        addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; ty = 1 - (e.clientY - b.top) / b.height; }, { passive: true });
        new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(cv);
        const draw = ms => { if (on) { mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
          gl.uniform2f(ur, cv.width, cv.height); gl.uniform1f(ut, ms / 1000); gl.uniform1f(ud, dpr); gl.uniform2f(um, mx, my); gl.drawArrays(gl.TRIANGLES, 0, 3); }
          requestAnimationFrame(draw); };
        requestAnimationFrame(draw); bg.classList.add('has-gl');
      }
    }
  }

  /* ── nav, card spotlight ── */
  const nav = $('#nav'), stuck = () => nav && nav.classList.toggle('is-stuck', scrollY > 8);
  stuck(); addEventListener('scroll', stuck, { passive: true });
  $$('.project-card').forEach(c => c.addEventListener('pointermove', e => { const b = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - b.left + 'px'); c.style.setProperty('--my', e.clientY - b.top + 'px'); }));

  /* ── journey: milestones, states and the detail panel ── */
  const c = x => `<span class="p">$ </span><span class="cmd">${x}</span>`, hsh = x => `<span class="hash">${x}</span>`;
  const M = [
    { t: 'Create the repository', time: '45 min', b: 'A repository is only a folder with a few files in the right places. You create them yourself, so nothing about <code class="inline">.git</code> is a mystery again.',
      s: ['Create .git/objects and .git/refs/heads', 'Write HEAD so it points at refs/heads/main', 'Print the confirmation, exit with status 0'], x: [c('./mygit init'), 'Initialized empty repository in .git/', c('cat .git/HEAD'), 'ref: refs/heads/main'] },
    { t: 'Store a file as a blob', time: '1 h', b: 'Git is a content-addressed store: the name of an object is the hash of what is inside. You write the function every other command depends on.',
      s: ['Read the file as raw bytes', 'Prefix the header: blob 12\\0', 'Hash header and content with SHA-1', 'Deflate with zlib, write to objects/3b/18e5…'], x: [c('./mygit hash-object -w hello.txt'), hsh('3b18e512dba79e4c8300dd08aeb37f8e728b8dad'), c('ls .git/objects/3b'), '18e512dba79e4c8300dd08aeb37f8e728b8dad'] },
    { t: 'Read objects back', time: '45 min', b: 'The reverse trip. Given a hash, find the file, inflate it and split the header from the content. Now you can inspect anything in the store.',
      s: ['Map a hash to objects/<2 chars>/<38 chars>', 'Inflate and split at the first NUL byte', 'Print the type, size or content: -t, -s, -p'], x: [c('./mygit cat-file -t 3b18e51'), 'blob', c('./mygit cat-file -p 3b18e51'), 'hello world'] },
    { t: 'Snapshot a directory', time: '1 h 30', b: 'A tree is a directory listing: one entry per file with its mode, its name and the raw 20-byte hash of its blob. Trees point at trees, and a whole project becomes one hash.',
      s: ['List the working directory, skip .git', 'Hash every file as a blob', 'Encode an entry: mode, name, NUL, 20 raw bytes', 'Sort the entries the way Git does', 'Recurse into sub-directories'], x: [c('./mygit write-tree'), hsh('68aba62e560c0ebc3396e8ae9335232cd93a3f60'), c('./mygit ls-tree 68aba62'), '100644 blob 3b18e51…  hello.txt'] },
    { t: 'Record a commit', time: '1 h', b: 'A commit is a small text object: which tree, which parent, who and when, then the message. Hash it and you have history.',
      s: ['Write the tree line and the parent line', 'Add author and committer with time and zone', 'Add a blank line, then the message', 'Store it as a commit object, print the hash'], x: [c('./mygit commit-tree 68aba62 -m "first commit"'), hsh('9c7e3baa5a84f38fae3fe7c2d45512032ce8ab55'), c('./mygit cat-file -p 9c7e3ba'), 'tree 68aba62e560c0ebc3396e8ae9335232cd93a3f60', 'author Ada &lt;ada@example.com&gt; 1798761600 +1100'] },
    { t: 'Name your commits', time: '1 h', b: 'Nobody remembers 40 hex characters. A branch is a 41-byte file holding one hash, and HEAD is a file that names a branch. That is all there is to it.',
      s: ['Write the commit hash to refs/heads/main', 'Resolve HEAD to a commit', 'Create a branch: one small file', 'Point HEAD at another branch'], x: [c('./mygit branch feature'), c('cat .git/refs/heads/feature'), hsh('9c7e3baa5a84f38fae3fe7c2d45512032ce8ab55'), c('cat .git/HEAD'), 'ref: refs/heads/main'] },
    { t: 'Walk history, restore files', time: '2 h', b: 'Start at HEAD and follow the parent links to print the log. Then read a tree back onto disk to check out any commit you ever made.',
      s: ['Parse a commit object into its fields', 'Follow parent links back to the root commit', 'Print the history, newest first', 'Write a tree back into the working directory', 'Update HEAD when you check out'], x: [c('./mygit log --oneline'), hsh('659cf90') + ' say hello again', hsh('9c7e3ba') + ' first commit', c('./mygit checkout 9c7e3ba'), 'HEAD is now at 9c7e3ba first commit'] },
    { t: 'Bonus branch: diff and clone', time: '3 h', b: 'Optional, for when you want more: compare two versions line by line, then speak Git\'s network protocol and clone a real repository from a server.',
      s: ['Find the shortest edit script (Myers)', 'Print unified hunks', 'Discover refs over smart HTTP', 'Negotiate and download a packfile', 'Unpack objects, resolve deltas', 'Check out the default branch'], x: [c('./mygit diff 9c7e3ba 659cf90'), '<span class="dim">@@ -1 +1,2 @@</span>', ' hello world', '<span class="add">+hello again</span>'] },
  ];
  const rows = $$('#track .ms'), detail = $('#detail');
  if (rows.length && detail) {
    let cur = 0, act = 0;
    const two = n => String(n).padStart(2, '0');
    const render = () => {
      const m = M[act], st = act < cur ? 'is-done' : null;
      $('#dNum').textContent = `Milestone ${two(act + 1)} / 08`;
      $('#dState').className = 'badge ' + (act < cur ? 'badge--success' : act === cur ? 'badge--accent' : 'badge--locked');
      $('#dState').innerHTML = act < cur ? '<svg class="ic"><use href="#i-check"/></svg>Passed' : act === cur ? '<span class="badge__dot"></span>You are here' : '<svg class="ic"><use href="#i-lock"/></svg>Locked';
      $('#dTitle').textContent = m.t; $('#dBody').innerHTML = m.b;
      $('#dSteps').innerHTML = m.s.map((s, i) => `<li class="step ${st || (act === cur && i === 0 ? 'is-current' : 'is-locked')}"><span class="step__mark"><span>${i + 1}</span><svg class="ic"><use href="#i-check"/></svg></span>${s}</li>`).join('');
      $('#dTerm').innerHTML = m.x.join('\n');
      const cta = $('#dCta'); if (cta) cta.textContent = cur === 0 ? 'Start at milestone 01' : act < cur ? `Review milestone ${two(act + 1)}` : `Continue milestone ${two(cur + 1)}`;
      $('#dMeta').innerHTML = `${m.s.length} steps · about ${m.time}<br>` + (act < cur ? 'Passed, all tests green' : act === 0 ? 'First milestone, nothing to install' : act === cur ? `In progress · 0 / ${m.s.length} passed` : `Unlocks after milestone ${two(act)}`);
    };
    const paintRows = () => rows.forEach((r, i) => { r.classList.toggle('is-done', i < cur); r.classList.toggle('is-current', i === cur); r.classList.toggle('is-active', i === act); });
    const setCur = k => { if (k === cur) return; cur = act = k; paintRows(); render(); };
    rows.forEach((r, i) => r.addEventListener('click', () => { act = i; paintRows(); render(); }));
    render();
    if (window.gsap && window.ScrollTrigger && !reduced) {
      gsap.registerPlugin(ScrollTrigger);
      const stacked = matchMedia('(max-width: 1023px)');   // panel sits under the list there: rest on a mid-journey state
      ScrollTrigger.create({ trigger: '#track', start: 'top 58%', end: 'bottom 58%', onUpdate: s => {
        setCur(Math.min(stacked.matches ? 3 : 7, Math.floor(s.progress * 8)));
        $('#railFg').style.strokeDashoffset = 528 * (1 - Math.min(1, cur / 6)) + 'px';
        $('.rail-bonus').classList.toggle('is-on', cur === 7);
      } });
    }
  }

  /* ── smooth scroll, reveals ── */
  if (window.gsap && window.ScrollTrigger && !reduced) {
    document.documentElement.classList.add('anim');
    ScrollTrigger.batch('[data-reveal]', { start: 'top 90%', once: true, onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07, overwrite: true }) });
    const pt = $('#proofTerm');
    if (pt) { pt.innerHTML = pt.innerHTML.split('\n').map(l => `<span class="tl">${l}</span>`).join('\n');
      gsap.from('#proofTerm .tl', { opacity: 0, x: -6, duration: 0.3, stagger: 0.09, scrollTrigger: { trigger: pt, start: 'top 75%', once: true } }); }
    if (window.Lenis && !small) {
      const lenis = new Lenis({ lerp: 0.14 });
      lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
      $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -72 }); } }));
    }
  }

  /* ── notify form: validation and success state (sends nothing) ── */
  const form = $('#notify');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const wrap = $('#emailWrap'), hint = $('#emailHint'), ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('#email').value.trim());
    wrap.classList.toggle('is-error', !ok); wrap.classList.toggle('is-success', ok); form.classList.toggle('is-error', !ok); form.classList.toggle('is-success', ok);
    hint.innerHTML = ok ? '<svg class="ic"><use href="#i-check"/></svg>You are on the list. One email when the next project ships.' : '<svg class="ic"><use href="#i-info"/></svg>Enter a valid address, for example you@example.com';
    if (ok) { const b = $('button', form); b.textContent = 'Added'; b.disabled = true; }
  });
})();
