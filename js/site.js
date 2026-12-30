/* groundwork homepage. Everything is readable without this file: it adds the motion, the runnable checks and the language switch. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* nav gets a line once the page moves */
  const nav = $('.nav');
  const stuck = () => nav.classList.toggle('is-stuck', scrollY > 8);
  addEventListener('scroll', stuck, { passive: true });
  stuck();

  const paint = window.gwPaint || (src => src);

  /* ---- step 1 and 2 in five languages ---- */
  const LANG = {
    py: { file: 'mygit.py', s1: 'import os\n\nos.makedirs(".git/objects")\nos.makedirs(".git/refs/heads")', s2: 'with open(".git/HEAD", "w") as f:\n    f.write("ref: refs/heads/main\\n")' },
    go: { file: 'mygit.go', s1: 'os.MkdirAll(".git/objects", 0o755)\nos.MkdirAll(".git/refs/heads", 0o755)', s2: 'head := []byte("ref: refs/heads/main\\n")\nos.WriteFile(".git/HEAD", head, 0o644)' },
    rs: { file: 'main.rs', s1: 'fs::create_dir_all(".git/objects")?;\nfs::create_dir_all(".git/refs/heads")?;', s2: 'fs::write(".git/HEAD", "ref: refs/heads/main\\n")?;' },
    ts: { file: 'mygit.ts', s1: 'mkdirSync(".git/objects", { recursive: true });\nmkdirSync(".git/refs/heads", { recursive: true });', s2: 'writeFileSync(".git/HEAD", "ref: refs/heads/main\\n");' },
    c: { file: 'mygit.c', s1: 'mkdir(".git", 0755);\nmkdir(".git/objects", 0755);\nmkdir(".git/refs", 0755);\nmkdir(".git/refs/heads", 0755);', s2: 'FILE *f = fopen(".git/HEAD", "w");\nfputs("ref: refs/heads/main\\n", f);\nfclose(f);' }
  };
  const setLang = id => {
    const L = LANG[id];
    if (!L) return;
    $$('[data-code]').forEach(el => { el.innerHTML = paint(L[el.dataset.code]); });
    $$('.code__file').forEach(el => { el.textContent = L.file; });
    $$('#langs .tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.lang === id)));
  };
  $$('#langs .tab').forEach(t => t.addEventListener('click', () => setLang(t.dataset.lang)));
  if ($('[data-code]')) setLang('py');

  /* ---- the three checks of milestone 01 ---- */
  const steps = $$('.step');
  const TAG = { passed: ['tag--pass', 'Passed'], current: ['tag--current', 'You are here'], todo: ['tag--todo', 'To do'] };
  let passed = 1, busy = false;
  const draw = () => {
    steps.forEach((el, i) => {
      const n = i + 1, st = n <= passed ? 'passed' : n === passed + 1 ? 'current' : 'todo';
      el.classList.remove('is-passed', 'is-current', 'is-todo');
      el.classList.add('is-' + st);
      const tag = $('.step__tag', el), btn = $('[data-run]', el);
      tag.className = 'tag step__tag ' + TAG[st][0];
      tag.textContent = TAG[st][1];
      $('.term__out', el).hidden = st !== 'passed';
      $('.term__ok', el).hidden = st !== 'passed';
      btn.hidden = st === 'passed';
      btn.disabled = st === 'todo';
      btn.className = 'btn ' + (st === 'current' ? 'btn--primary' : 'btn--secondary');
      btn.textContent = st === 'todo' ? 'Pass step ' + (n - 1) + ' first' : 'Run check';
    });
    $('#done').textContent = passed;
    $$('#meter i').forEach((b, i) => b.classList.toggle('is-on', i < passed));
    $('#built').hidden = passed < 3;
    $('#doneNote').textContent = passed < 3 ? 'about 20 minutes in all' : 'milestone 01 is built';
  };
  const run = async n => {
    if (busy || n !== passed + 1) return;
    busy = true;
    const el = steps[n - 1], out = $('.term__out', el), btn = $('[data-run]', el), text = out.textContent;
    btn.classList.add('is-loading');
    await wait(reduce ? 0 : 420);
    btn.hidden = true;
    out.hidden = false;
    if (!reduce) {
      for (let i = 0; i <= text.length; i += 2) { out.textContent = text.slice(0, i); await wait(14); }
    }
    out.textContent = text;
    passed = n;
    busy = false;
    draw();
  };
  if (steps.length) {
    steps.forEach((el, i) => $('[data-run]', el).addEventListener('click', () => run(i + 1)));
    $('#reset').addEventListener('click', () => { if (!busy) { passed = 0; draw(); } });
    draw();
  }

  /* ---- the small stack beside the journey fills as you read ---- */
  const miles = $$('.mile'), bars = $$('#jstack a'), count = $('#jcount');
  if (miles.length && bars.length) {
    let cur = -1, tick = false;
    const track = () => {
      tick = false;
      let n = 1;
      miles.forEach((m, i) => { if (m.getBoundingClientRect().top < innerHeight - 120) n = i + 1; }); /* a milestone counts once its title is on screen */
      if (n === cur) return;
      cur = n;
      bars.forEach((a, i) => a.classList.toggle('is-on', i < n));
      count.textContent = String(n).padStart(2, '0');
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(track); } }, { passive: true });
    track();
  }

  /* ---- motion: the stack lands in CSS (site.css); here sections rise in and scrolling is smoothed ---- */
  const hasGsap = !!window.gsap && !reduce;
  if (hasGsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    $$('[data-reveal]').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      gsap.from(el, { opacity: 0, y: 26, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
  }
  if (window.Lenis && !reduce && matchMedia('(pointer: fine)').matches) {
    const lenis = new Lenis({ lerp: 0.12 });
    if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const t = $(a.getAttribute('href'));
      if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -76 }); }
    }));
  }
})();
