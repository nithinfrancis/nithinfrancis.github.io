/* Shared by index.html and lab.html */
  // Nav border on scroll
  const nav = document.getElementById('nav');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 8));

  // Scroll reveal + count-up
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll('[data-count]').forEach(el => {
      const end = parseFloat(el.dataset.count), suf = el.dataset.suffix || '', dec = end % 1 ? 1 : 0, t0 = performance.now();
      (function tick(t) {
        const k = Math.min((t - t0) / 1400, 1), v = end * (1 - Math.pow(1 - k, 3));
        el.textContent = v.toFixed(dec) + suf; if (k < 1) requestAnimationFrame(tick);
      })(t0);
    });
    io.unobserve(e.target);
  }), { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ================= Widget-tree x-ray (Flutter debug paint) ================= */
  (() => {
    const MAP = [
      ['.nav', 'AppBar'], ['.logo', 'Row'], ['.nav-links', 'Row'], ['.xray-btn', 'IconButton'],
      ['.btn.dark', 'FilledButton'], ['.btn:not(.dark)', 'OutlinedButton'], ['.eyebrow', 'Chip'],
      ['h1', 'Text'], ['h2', 'Text'], ['.lead', 'Text'], ['.hero-actions', 'Wrap'],
      ['.orb-card', 'Card'], ['.orb', 'AnimatedRotation'], ['.typed', 'AnimatedText'], ['.wave', 'CustomPaint'], ['.chip', 'ChoiceChip'],
      ['.strip .row', 'Wrap'], ['.stats', 'Row'], ['.stat', 'Expanded'],
      ['.bento', 'GridView'], ['.tile', 'Card'], ['.pill', 'Chip'],
      ['.tabs', 'TabBar'], ['.project', 'Row'], ['.project .info', 'Column'], ['.app-id img', 'Image.asset'],
      ['.shots .phone', 'ClipRRect'], ['.shots .card', 'ClipRRect'], ['.project > .visual > .phone', 'DeviceFrame'], ['.kpis', 'Row'],
      ['.lab-panel', 'Card'], ['.lab-panel pre', 'HighlightView'], ['.lab-view', 'CustomScrollView'], ['.li', 'ListTile'], ['.lab-stats', 'Row'],
      ['.tl', 'ListView'], ['.tl-item', 'ListTile'], ['.logo-box', 'CircleAvatar'], ['.edu-grid', 'Row'], ['.edu-card', 'Card'], ['.group-head', 'Row'], ['.rec-track', 'PageView'], ['.rec-card', 'Card'], ['.rec-av', 'CircleAvatar'], ['.badge', 'Badge'],
      ['.cover', 'Image.network'], ['.lab-hero-card', 'Card'], ['.sm-col', 'Card'], ['.sm-phone', 'Scaffold'], ['.sm-count', 'BlocBuilder'], ['.sm-flow', 'Stepper'], ['.sm-log', 'ListView'], ['.of-phone', 'Scaffold'], ['.of-rec', 'ListTile'], ['.of-store', 'Card'], ['.of-net', 'SegmentedButton'], ['.of-log', 'ListView'], ['.cta', 'DecoratedBox'], ['footer', 'BottomAppBar']
    ];
    const PAD = new Set(['Card', 'DecoratedBox', 'AppBar', 'Column']);
    const btn = document.getElementById('xrayBtn');
    const layer = document.createElement('div'); layer.id = 'xray'; layer.hidden = true; document.body.appendChild(layer);
    const tip = document.createElement('div'); tip.className = 'xray-tip'; document.body.appendChild(tip);
    const toast = document.createElement('div'); toast.className = 'toast'; document.body.appendChild(toast);
    let on = false, raf = 0, timer, hotEl = null, toastT;

    function tag() {
      MAP.forEach(([sel, w]) => document.querySelectorAll(sel).forEach(el => { if (!el.dataset.w) el.dataset.w = w; }));
    }
    function draw() {
      raf = 0; if (!on) return;
      tag();
      const vh = innerHeight, sy = scrollY, out = [];
      document.querySelectorAll('[data-w]').forEach(el => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height || r.bottom < -200 || r.top > vh + 200) return;
        // skip list rows that are scrolled out of their list viewport
        const clip = el.closest('.lab-view');
        if (clip && el !== clip) { const c = clip.getBoundingClientRect(); if (r.bottom < c.top || r.top > c.bottom) return; }
        const w = el.dataset.w;
        out.push(`<div class="b${PAD.has(w) ? ' pad' : ''}${el === hotEl ? ' hot' : ''}${r.top < 16 ? ' inside' : ''}" style="left:${r.left}px;top:${r.top + sy}px;width:${r.width}px;height:${r.height}px"><span>${w}</span></div>`);
      });
      layer.innerHTML = out.join('');
    }
    const schedule = () => { if (on && !raf) raf = requestAnimationFrame(draw); };

    function say(html) { toast.innerHTML = html; toast.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('show'), 2200); }
    function toggle() {
      on = !on; layer.hidden = !on; btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on);
      say(`debugPaintSizeEnabled = <b>${on}</b>;`);
      if (on) { draw(); timer = setInterval(schedule, 350); } else { clearInterval(timer); layer.innerHTML = ''; tip.style.opacity = 0; hotEl = null; }
    }
    btn.addEventListener('click', toggle);
    addEventListener('keydown', e => {
      if (e.key.toLowerCase() === 'd' && !e.metaKey && !e.ctrlKey && !e.altKey && !/input|textarea|select/i.test(e.target.tagName)) toggle();
    });
    addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('scroll', schedule, { capture: true, passive: true }); // inner list scrolls
    addEventListener('resize', schedule);
    addEventListener('mousemove', e => {
      if (!on) return;
      const el = e.target.closest && e.target.closest('[data-w]');
      if (el !== hotEl) { hotEl = el; schedule(); }
      if (!el) { tip.style.opacity = 0; return; }
      const r = el.getBoundingClientRect(), parent = el.parentElement && el.parentElement.closest('[data-w]');
      tip.innerHTML = `<em>${el.dataset.w}</em>  ${r.width.toFixed(1)} × ${r.height.toFixed(1)}<small>${parent ? '↑ parent: ' + parent.dataset.w : 'root'}</small>`;
      tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 10) + 'px';
      tip.style.top = (e.clientY + 18) + 'px';
      tip.style.opacity = 1;
    });
  })();

  /* ================= Floating tool bubbles ================= */
  (() => {
    const TOOLS = [
      ['flutter', 'Flutter', 'Framework', "Google's UI toolkit and my main framework — one codebase for Android & iOS."],
      ['dart', 'Dart', 'Language', 'The language behind Flutter. I write it every day.'],
      ['figma', 'Figma', 'Design', 'Where the designs live. I turn Figma screens into pixel-perfect Flutter UI.'],
      ['figcraft', 'FigCraft', 'Design → Code', 'AI-assisted bridge between Figma designs and code.'],
      ['postman', 'Postman', 'APIs', 'Testing and documenting REST APIs before wiring them into the app.'],
      ['vscode', 'VS Code', 'Editor', 'My everyday editor for Dart, Flutter and scripting.'],
      ['androidstudio', 'Android Studio', 'IDE', 'Android builds, emulators, profiling and Gradle work.'],
      ['firebase', 'Firebase', 'Backend', 'Push notifications, Remote Config, A/B testing, Analytics and Performance.'],
      ['claude', 'Claude', 'AI', 'AI pair-programmer for code reviews, refactors and documentation.'],
      ['antigravity', 'Antigravity', 'AI IDE', "Google's agent-first IDE for AI-assisted development."],
      ['zapier', 'Zapier', 'Automation', 'No-code automations that connect apps and team workflows.'],
      ['stackoverflow', 'Stack Overflow', 'Community', 'Where developers help developers — part of the daily toolkit.'],
      ['github', 'GitHub', 'Version control', 'Git hosting, pull requests and code reviews.'],
      ['bitbucket', 'Bitbucket', 'Version control', 'Team repositories and code review in Atlassian workflows.'],
      ['sentry', 'Sentry', 'Monitoring', 'Crash reporting and performance monitoring for apps in production.'],
      ['googlecloud', 'Google Cloud', 'Cloud', 'Cloud services behind Firebase and app backends.'],
      ['googleplay', 'Google Play Console', 'Release', 'Shipping Android releases, staged rollouts and Android vitals.'],
      ['appstore', 'App Store Connect', 'Release', 'Managing iOS builds, store listings and App Review.'],
      ['testflight', 'TestFlight', 'Beta testing', 'Getting beta builds into testers’ hands before launch.'],
      ['ios', 'iOS', 'Platform', 'Shipping Flutter apps to iPhone users via Xcode and the App Store.'],
      ['medium', 'Medium', 'Writing', 'Where I write about Flutter performance — like the cost of shrinkWrap.'],
      ['coursera', 'Coursera', 'Learning', 'Completed the Google Project Management certificate.'],
      ['chess', 'Chess', 'Off-screen', 'Thinking a few moves ahead — on the board and in architecture.']
    ];
    const layer = document.getElementById('bubbles');
    const card = document.createElement('div'); card.className = 'bubble-card'; document.body.appendChild(card);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Things that sit on top of the background — don't trigger bubbles through them
    const BLOCK = '.rec-card, .rec-nav, .group-head, .tl, .edu-card, h1, .hero .lead, .strip p, .strip .row span, .stats, .sec-head h2, .sec-head p, .xp, footer > span, footer .links, .eyebrow, .tile, .orb-card, .project, .lab-panel, .cta, a, button, input, .xp-row, .nav, pre, .stat, .tabs, .verdict, .chip, .pill, .bubble-card, .lab-hero-card, .sm-col, .sm-bar, .of-grid > *, .of-bar, .lab-intro, .ai-art';
    let W = innerWidth, H = innerHeight, hot = null, mx = -1, my = -1;

    const bubbles = TOOLS.map(([icon, name, cat, desc], i) => {
      const el = document.createElement('div'); el.className = 'bubble';
      const size = 52 + (i * 13) % 26; el.style.setProperty('--s', size + 'px');
      el.innerHTML = `<img src="assets/icons/${icon}.svg" alt="">`;
      layer.appendChild(el);
      const ang = Math.random() * Math.PI * 2, speed = 12 + Math.random() * 16;
      return { el, icon, name, cat, desc, r: size / 2, x: Math.random() * (W - size), y: Math.random() * (H - size),
               vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, ph: Math.random() * 6.28 };
    });

    function place(b, t) {
      const wob = reduce ? 0 : Math.sin(t / 1400 + b.ph) * 6;
      b.el.style.transform = `translate(${b.x}px, ${b.y + wob}px) scale(${b === hot ? 1.22 : 1})`;
      b.wy = b.y + wob;
    }
    let last = performance.now();
    function tick(t) {
      const dt = Math.min((t - last) / 1000, 0.05); last = t;
      for (const b of bubbles) {
        if (b !== hot && !reduce) {
          b.x += b.vx * dt; b.y += b.vy * dt;
          const s = b.r * 2;
          if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx); } else if (b.x > W - s) { b.x = W - s; b.vx = -Math.abs(b.vx); }
          if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy); } else if (b.y > H - s) { b.y = H - s; b.vy = -Math.abs(b.vy); }
        }
        place(b, t);
      }
      if (hot) positionCard();
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    function positionCard() {
      const cx = hot.x + hot.r, cy = hot.wy + hot.r, cw = card.offsetWidth, ch = card.offsetHeight;
      let left = cx + hot.r * 1.3 + 8, top = cy - ch / 2;
      if (left + cw > W - 10) left = cx - hot.r * 1.3 - 8 - cw;
      card.style.left = Math.max(10, left) + 'px';
      card.style.top = Math.min(Math.max(70, top), H - ch - 10) + 'px';
    }
    function setHot(b) {
      if (b === hot) return;
      if (hot) hot.el.classList.remove('hot');
      hot = b; document.documentElement.classList.toggle('bubble-hover', !!b);
      if (!b) { card.classList.remove('show'); return; }
      b.el.classList.add('hot');
      card.innerHTML = `<div class="bc-head"><span><img src="assets/icons/${b.icon}.svg" alt=""></span><div><b>${b.name}</b><small>${b.cat}</small></div></div><p>${b.desc}</p>`;
      card.classList.add('show'); positionCard();
    }
    function check() {
      if (mx < 0) return setHot(null);
      const top = document.elementFromPoint(mx, my);
      if (top && top.closest(BLOCK)) return setHot(null);
      let best = null, bd = Infinity;
      for (const b of bubbles) {
        const d = Math.hypot(mx - (b.x + b.r), my - (b.wy + b.r));
        if (d < b.r * (b === hot ? 1.3 : 1.05) && d < bd) { best = b; bd = d; }
      }
      setHot(best);
    }
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; check(); }, { passive: true });
    addEventListener('scroll', check, { passive: true });
    document.addEventListener('mouseleave', () => { mx = -1; setHot(null); });
    addEventListener('resize', () => { W = innerWidth; H = innerHeight; });
    // Touch: tap empty background on a bubble to see its card
    addEventListener('click', e => { if (e.pointerType === 'touch' || e.pointerType === '') { mx = e.clientX; my = e.clientY; check(); } });
  })();
  /* ================= Theme toggle ================= */
  (() => {
    const root = document.documentElement, btn = document.getElementById('themeBtn');
    const sync = () => btn.setAttribute('aria-pressed', root.dataset.theme === 'dark');
    btn.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
      sync();
    });
    // Follow the system setting live, unless the visitor picked a theme themselves
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
      let saved; try { saved = localStorage.getItem('theme'); } catch (_) {}
      if (!saved) { root.dataset.theme = e.matches ? 'dark' : 'light'; sync(); }
    });
    sync();
  })();
  /* ================= Global toast + email (read from the page's own mailto link) ================= */
  const notify = (() => {
    const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); let t;
    return html => { el.innerHTML = html; el.classList.add('show'); clearTimeout(t); t = setTimeout(() => el.classList.remove('show'), 2200); };
  })();
  const EMAIL = document.querySelector('a[href^="mailto:"]').getAttribute('href').slice(7);
  async function copyEmail() {
    try { await navigator.clipboard.writeText(EMAIL); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = EMAIL; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    notify(`Copied <b>${EMAIL}</b>`);
  }
  const copyBtn = document.getElementById('copyEmail'); if (copyBtn) copyBtn.addEventListener('click', copyEmail);
  /* ================= Scroll progress, active section, back-to-top ================= */
  (() => {
    const bar = document.getElementById('progress'), top = document.getElementById('toTop');
    const links = [...document.querySelectorAll('.nav-links a')];
    const target = a => a.dataset.spy || a.getAttribute('href');
    const secs = links.filter(a => target(a)[0] === '#' && target(a).length > 1).map(a => document.querySelector(target(a))).filter(Boolean);
    let ticking = false;
    function onScroll() {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      top.classList.toggle('show', scrollY > 900);
      const y = scrollY + innerHeight * 0.35; let cur = null;
      secs.forEach(sec => { if (sec.offsetTop <= y) cur = sec; });
      if (secs.length) links.forEach(a => target(a)[0] === '#' && a.classList.toggle('active', !!cur && target(a) === '#' + cur.id));
    }
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    addEventListener('resize', onScroll); onScroll();
    top.addEventListener('click', () => { scrollTo({ top: 0, behavior: 'smooth' }); const m = document.getElementById('main'); m && m.focus({ preventScroll: true }); });
  })();

  /* ================= Mobile menu ================= */
  (() => {
    const btn = document.getElementById('menuBtn'), menu = document.getElementById('mobileMenu');
    const set = open => { btn.setAttribute('aria-expanded', open); menu.hidden = !open; btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
    btn.addEventListener('click', () => set(menu.hidden));
    menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) set(false); });
    addEventListener('resize', () => { if (innerWidth > 900) set(false); });
  })();

  /* ================= Command palette (Cmd+K / Ctrl+K) ================= */
  (() => {
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    document.getElementById('kbarKey').textContent = isMac ? '⌘K' : 'Ctrl K';
    const root = document.getElementById('kbar'), input = document.getElementById('kbarInput'), list = document.getElementById('kbarList');
    const go = (id, page = 'index.html') => () => { const el = document.getElementById(id);
      if (el && (location.pathname.endsWith(page) || (page === 'index.html' && !/lab\.html$/.test(location.pathname)))) el.scrollIntoView({ behavior: 'smooth' });
      else location.href = page + '#' + id; };
    const open = url => () => window.open(url, '_blank', 'noopener');
    const CMDS = [
      ['Navigate', '⌂', 'Home', '', () => { /lab\.html$/.test(location.pathname) ? (location.href = 'index.html') : scrollTo({ top: 0, behavior: 'smooth' }); }],
      ['Navigate', '→', 'Skills', 'Architecture, Firebase, offline-first', go('skills')],
      ['Navigate', '→', 'Selected work', 'Arya.ag, Aryashakti, Uable…', go('work')],
      ['Navigate', '→', 'Experience & education', 'Timeline', go('experience')],
      ['Navigate', '→', 'Recommendations', '6 from managers', go('recommendations')],
      ['Lab', '⚗', 'Open the Lab', 'Interactive Flutter demos', () => { location.href = 'lab.html'; }],
      ['Lab', '⚗', 'shrinkWrap vs lazy lists', 'Performance demo', go('shrinkwrap', 'lab.html')],
      ['Lab', '⚗', 'State management playground', 'BLoC · GetX · Provider', go('state', 'lab.html')],
      ['Lab', '⚗', 'Offline-first sync', 'Queue, retry, sync', go('offline', 'lab.html')],
      ['Navigate', '→', 'Writing, award & certifications', '', go('more')],
      ['Navigate', '→', 'Contact', '', go('contact')],
      ['Actions', '◐', 'Toggle dark / light theme', 'T', () => document.getElementById('themeBtn').click()],
      ['Actions', '▦', 'Toggle widget-tree x-ray', 'D', () => document.getElementById('xrayBtn').click()],
      ['Actions', '⧉', 'Copy email address', EMAIL, copyEmail],
      ['Actions', '✉', 'Send an email', '', () => { location.href = 'mailto:' + EMAIL; }],
      ['Actions', '⎙', 'Print / save as PDF CV', '', () => setTimeout(() => print(), 150)],
      ['Actions', '↑', 'Back to top', '', () => scrollTo({ top: 0, behavior: 'smooth' })],
      ['Links', '↗', 'LinkedIn', 'nithin-francis333', open('https://linkedin.com/in/nithin-francis333')],
      ['Links', '↗', 'GitHub', 'nithinfrancis', open('https://github.com/nithinfrancis')],
      ['Links', '↗', 'Medium', '@nithin00francis', open('https://medium.com/@nithin00francis')],
      ['Links', '↗', 'Arya.ag on Google Play', '', open('https://play.google.com/store/apps/details?id=arya.ag')],
      ['Links', '↗', 'Arya Shakti on the App Store', '', open('https://apps.apple.com/in/app/arya-shakti/id1635085520')],
    ];
    let shown = [], sel = 0, lastFocus = null;
    function render() {
      const q = input.value.trim().toLowerCase();
      shown = CMDS.filter(c => !q || (c[2] + ' ' + c[3] + ' ' + c[0]).toLowerCase().includes(q));
      sel = Math.min(sel, Math.max(0, shown.length - 1));
      if (!shown.length) { list.innerHTML = `<li class="empty">No results for “${q.replace(/[<>&]/g, '')}”</li>`; return; }
      let html = '', grp = '';
      shown.forEach((c, i) => {
        if (c[0] !== grp) { grp = c[0]; html += `<li class="grp" role="presentation">${grp}</li>`; }
        html += `<li class="it${i === sel ? ' sel' : ''}" role="option" aria-selected="${i === sel}" data-i="${i}"><span class="ic">${c[1]}</span>${c[2]}<small>${c[3]}</small></li>`;
      });
      list.innerHTML = html;
      const s = list.querySelector('.sel'); s && s.scrollIntoView({ block: 'nearest' });
    }
    function show() { lastFocus = document.activeElement; root.hidden = false; input.value = ''; sel = 0; render(); input.focus(); document.body.style.overflow = 'hidden'; }
    function hide() { root.hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }
    function run(i) { const c = shown[i]; if (!c) return; hide(); c[4](); }
    document.getElementById('kbarBtn').addEventListener('click', show);
    root.addEventListener('click', e => { if (e.target.hasAttribute('data-close')) hide(); const it = e.target.closest('.it'); if (it) run(+it.dataset.i); });
    list.addEventListener('mousemove', e => { const it = e.target.closest('.it'); if (it && +it.dataset.i !== sel) { sel = +it.dataset.i; render(); } });
    input.addEventListener('input', () => { sel = 0; render(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % shown.length; render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % shown.length; render(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
      else if (e.key === 'Escape') { e.preventDefault(); hide(); }
      else if (e.key === 'Tab') { e.preventDefault(); }
    });
    addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); root.hidden ? show() : hide(); }
      else if (e.key === 't' && root.hidden && !e.metaKey && !e.ctrlKey && !e.altKey && !/input|textarea|select/i.test(e.target.tagName)) document.getElementById('themeBtn').click();
    }, true);
  })();


  /* ================= Land on #section links from the other page ================= */
  addEventListener('load', () => {
    const el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el && Math.abs(el.getBoundingClientRect().top) > 80) el.scrollIntoView({ behavior: 'instant' });
  });
