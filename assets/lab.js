/* Lab page: shrinkWrap, state management playground, offline-first sync */
  /* ================= shrinkWrap lab ================= */
  (() => {
    const H = 64, CROPS = ['Paddy', 'Wheat', 'Maize', 'Cotton', 'Soybean', 'Mustard', 'Bajra'];
    const STATES = ['Punjab', 'Bihar', 'MP', 'Rajasthan', 'UP', 'Gujarat', 'Telangana', 'Karnataka'];
    const $ = id => document.getElementById(id);
    const lazyView = $('lazyView'), lazyInner = $('lazyInner'), shrinkView = $('shrinkView'), shrinkInner = $('shrinkInner');
    let n = 5000, lazyTotal = 0, shrinkTotal = 0, built = false;
    const mounted = new Map();

    const inner = i => `<span class="av" style="background:hsl(${(i * 47) % 360} 70% 86%)">${i + 1}</span>
      <div><b>Farmer #${(i + 1).toLocaleString('en-IN')}</b><small>${CROPS[i % 7]} · ${(i * 7) % 19 + 1} acres · ${STATES[i % 8]}</small></div>
      <em>₹${((i * 1373) % 90000 + 10000).toLocaleString('en-IN')}</em>`;

    function set(id, v) { const el = $(id); const s = typeof v === 'number' ? v.toLocaleString('en-IN') : v; if (el.textContent !== s) { el.textContent = s; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } }

    function renderLazy(animate) {
      const st = lazyView.scrollTop, h = lazyView.clientHeight;
      const a = Math.max(0, Math.floor(st / H) - 3), b = Math.min(n, Math.ceil((st + h) / H) + 3);
      for (const [i, el] of mounted) if (i < a || i >= b) { el.remove(); mounted.delete(i); }
      for (let i = a; i < b; i++) {
        if (mounted.has(i)) continue;
        const el = document.createElement('div');
        el.className = 'li abs' + (animate ? ' fresh' : ''); el.style.top = i * H + 'px'; el.innerHTML = inner(i);
        lazyInner.appendChild(el); mounted.set(i, el); lazyTotal++;
      }
      set('lazyAlive', mounted.size); set('lazyTotal', lazyTotal);
    }

    function build() {
      built = true;
      // Lazy
      let t0 = performance.now();
      lazyInner.innerHTML = ''; mounted.clear(); lazyTotal = 0;
      lazyInner.style.height = n * H + 'px'; lazyView.scrollTop = 0;
      renderLazy(false); void lazyInner.offsetHeight;
      const tl = performance.now() - t0;
      // shrinkWrap: everything, up front
      t0 = performance.now();
      const html = new Array(n);
      for (let i = 0; i < n; i++) html[i] = `<div class="li">${inner(i)}</div>`;
      shrinkInner.innerHTML = html.join(''); void shrinkInner.offsetHeight;
      const ts = performance.now() - t0;
      shrinkView.scrollTop = 0; shrinkTotal = n;
      set('shrinkAlive', n); set('shrinkTotal', n);
      set('lazyTime', tl.toFixed(1)); set('shrinkTime', ts.toFixed(1));
      const ratio = Math.max(1, Math.round(n / mounted.size)), slow = ts / Math.max(tl, 0.1);
      $('verdict').innerHTML = `shrinkWrap built <strong>${n.toLocaleString('en-IN')} items</strong> before showing the first frame — <strong>${ratio}× more</strong> than the lazy list needed, and <strong>${slow >= 1.5 ? slow.toFixed(0) + '× slower' : 'still slower as lists grow'}</strong> to build.`;
    }

    lazyView.addEventListener('scroll', () => renderLazy(true), { passive: true });
    $('labCount').addEventListener('click', e => {
      const b = e.target.closest('[data-n]'); if (!b) return;
      [...$('labCount').children].forEach(x => x.classList.toggle('active', x === b));
      n = +b.dataset.n; build();
    });
    $('labRebuild').addEventListener('click', build);
    $('labScroll').addEventListener('click', () => {
      const dur = 4000, t0 = performance.now(), maxL = lazyView.scrollHeight - lazyView.clientHeight, maxS = shrinkView.scrollHeight - shrinkView.clientHeight;
      (function step(t) {
        const k = Math.min((t - t0) / dur, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        lazyView.scrollTop = e * maxL; shrinkView.scrollTop = e * maxS;
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
    // Build only when the section first comes into view
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !built) { build(); o.disconnect(); } }, { rootMargin: '200px' }).observe($('shrinkwrap'));
  })();

  /* ---------- tiny Dart highlighter for the demo snippets ---------- */
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function dart(line) {
    const ci = line.indexOf('//');
    const code = ci >= 0 ? line.slice(0, ci) : line, com = ci >= 0 ? line.slice(ci) : '';
    const re = /('[^']*')|\b(class|extends|final|void|return|await|async|for|in|if|try|catch|super|int|const)\b|\b([A-Z][A-Za-z]+)\b/g;
    let out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index)) + `<span class="${m[1] ? 's' : m[2] ? 'k' : 't'}">${esc(m[0])}</span>`;
      last = re.lastIndex;
    }
    return out + esc(code.slice(last)) + (com ? `<span class="c">${esc(com)}</span>` : '');
  }
  const codeHTML = lines => lines.map((l, i) => `<span class="ln" data-l="${i + 1}">${dart(l) || ' '}</span>`).join('');
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ================= State management playground ================= */
  (() => {
    const grid = document.getElementById('smGrid'); if (!grid) return;
    const P = [
      { id: 'bloc', name: 'BLoC', pkg: 'flutter_bloc', widget: 'BlocBuilder',
        code: [
          'class Increment extends CounterEvent {}',
          '',
          'class CounterBloc extends Bloc<CounterEvent, int> {',
          '  CounterBloc() : super(0) {',
          '    on<Increment>((event, emit) {',
          '      emit(state + 1);',
          '    });',
          '  }',
          '}',
          '',
          '// UI',
          'FilledButton(',
          '  onPressed: () => context',
          '      .read<CounterBloc>().add(Increment()),',
          ')',
          'BlocBuilder<CounterBloc, int>(',
          "  builder: (_, count) => Text('$count'),",
          ')' ],
        steps: [['add(Event)', [13, 14]], ['on&lt;Increment&gt;', [5]], ['emit()', [6]], ['BlocBuilder', [16, 17]]],
        trace: (n, a, b) => `#${n} Increment → state ${a} → ${b} · BlocBuilder rebuilt` },
      { id: 'getx', name: 'GetX', pkg: 'get', widget: 'Obx',
        code: [
          'class CounterController extends GetxController {',
          '  final count = 0.obs;',
          '  void increment() => count.value++;',
          '}',
          '',
          '// UI',
          'final c = Get.put(CounterController());',
          '',
          'FilledButton(',
          '  onPressed: c.increment,',
          ')',
          "Obx(() => Text('${c.count}'))" ],
        steps: [['increment()', [10]], ['value++', [3]], ['.obs', [2]], ['Obx', [12]]],
        trace: (n, a, b) => `#${n} increment() → count ${a} → ${b} · Obx rebuilt` },
      { id: 'provider', name: 'Provider', pkg: 'provider', widget: 'Consumer',
        code: [
          'class Counter extends ChangeNotifier {',
          '  int count = 0;',
          '  void increment() {',
          '    count++;',
          '    notifyListeners();',
          '  }',
          '}',
          '',
          '// UI',
          'FilledButton(',
          '  onPressed: () =>',
          '      context.read<Counter>().increment(),',
          ')',
          'Consumer<Counter>(',
          "  builder: (_, c, __) => Text('${c.count}'),",
          ')' ],
        steps: [['increment()', [11, 12]], ['count++', [3, 4]], ['notify<wbr>Listeners()', [5]], ['Consumer', [14, 15, 16]]],
        trace: (n, a, b) => `#${n} increment() → count ${a} → ${b} · Consumer rebuilt` }
    ];
    let stepMs = 450;
    const loc = lines => lines.filter(l => l.trim() && !l.trim().startsWith('//')).length;

    grid.innerHTML = P.map(p => `
      <div class="sm-col" data-p="${p.id}">
        <header><h3>${p.name}</h3><code>${p.pkg}</code></header>
        <pre class="lab-code">${codeHTML(p.code)}</pre>
        <div class="sm-flow">${p.steps.map((s, i) => `<div class="sm-step"><i></i><b>${['Tap', 'Logic', 'Notify', 'Rebuild'][i]}</b>${s[0]}</div>`).join('')}</div>
        <div class="sm-body">
          <div class="sm-phone"><div class="bar">Warehouse 12</div><div class="mid"><span class="sm-count">0</span><small>bags received</small></div><button type="button">+ Add bag</button></div>
          <div class="sm-stats">
            <div><b data-k="taps">0</b><span>Taps</span></div>
            <div><b data-k="rebuilds">0</b><span>${p.widget} rebuilds</span></div>
            <div><b>${loc(p.code)}</b><span>Lines of code</span></div>
          </div>
        </div>
        <ol class="sm-log"><li class="empty">Tap “+ Add bag” to trace it</li></ol>
      </div>`).join('');

    P.forEach(p => {
      const col = grid.querySelector(`[data-p="${p.id}"]`);
      Object.assign(p, { col, count: 0, taps: 0, rebuilds: 0, shown: 0,
        lines: [...col.querySelectorAll('.ln')], stepEls: [...col.querySelectorAll('.sm-step')],
        flow: col.querySelector('.sm-flow'), countEl: col.querySelector('.sm-count'), log: col.querySelector('.sm-log') });
      col.querySelector('.sm-phone button').addEventListener('click', () => run(p));
    });
    const stat = (p, k) => { p.col.querySelector(`[data-k="${k}"]`).textContent = p[k]; };
    const hl = (p, lines) => p.lines.forEach((el, i) => el.classList.toggle('hl', lines.includes(i + 1)));

    async function run(p) {
      const from = p.count; p.count++; p.taps++; stat(p, 'taps');
      const n = p.taps, to = p.count;
      const dot = document.createElement('span'); dot.className = 'sm-dot';
      dot.style.setProperty('--sm-step', (stepMs / 1000 * 0.9) + 's');
      if (stepMs) p.flow.appendChild(dot);
      for (let i = 0; i < p.steps.length; i++) {
        dot.style.left = (12.5 + i * 25) + '%';
        p.stepEls[i].classList.add('on'); hl(p, p.steps[i][1]);
        if (stepMs) await sleep(stepMs);
        p.stepEls[i].classList.remove('on');
      }
      dot.style.opacity = 0; setTimeout(() => dot.remove(), 300);
      // Only the listening widget rebuilds
      p.shown = Math.max(p.shown, to); p.countEl.textContent = p.shown;
      p.rebuilds++; stat(p, 'rebuilds');
      p.countEl.classList.remove('flash'); void p.countEl.offsetWidth; p.countEl.classList.add('flash');
      clearTimeout(p.ft); p.ft = setTimeout(() => { p.countEl.classList.remove('flash'); hl(p, []); }, Math.max(500, stepMs));
      const empty = p.log.querySelector('.empty'); empty && empty.remove();
      const li = document.createElement('li'); li.textContent = p.trace(n, from, to); p.log.prepend(li);
      while (p.log.children.length > 5) p.log.lastChild.remove();
    }

    document.getElementById('smAll').addEventListener('click', () => P.forEach(run));
    document.getElementById('smSpeed').addEventListener('click', e => {
      const b = e.target.closest('[data-ms]'); if (!b) return;
      stepMs = +b.dataset.ms; [...e.currentTarget.children].forEach(x => x.classList.toggle('active', x === b));
    });
    document.getElementById('smReset').addEventListener('click', () => P.forEach(p => {
      Object.assign(p, { count: 0, taps: 0, rebuilds: 0, shown: 0 }); p.countEl.textContent = 0; stat(p, 'taps'); stat(p, 'rebuilds');
      hl(p, []); p.log.innerHTML = '<li class="empty">Tap “+ Add bag” to trace it</li>';
    }));
  })();

  /* ================= Offline-first sync simulator ================= */
  (() => {
    const $ = id => document.getElementById(id); if (!$('offline')) return;
    const CODE = [
      'Future<void> addHarvest(Harvest h) async {',
      "  await db.insert('harvests', h.toMap());   // 1. save on the phone first",
      '  await outbox.enqueue(SyncJob.create(h));  // 2. queue it for the server',
      '  sync.flush();                             // 3. try now, if we can',
      '}',
      '',
      'Future<void> flush() async {',
      '  if (!await connectivity.isOnline) return; // keep it for later',
      '  for (final job in await outbox.pending()) {',
      '    try {',
      "      await api.post('/harvests', job.payload);",
      '      await outbox.remove(job);',
      '      await db.markSynced(job.id);',
      '    } catch (_) {',
      '      await outbox.retryLater(job, backoff(job.attempts)); // 2s, 4s, 8s…',
      '    }',
      '  }',
      '}',
      '',
      '// Back online? Drain the queue.',
      'connectivity.onChanged.where((online) => online).listen((_) => flush());' ];
    const L = { save: [2], enqueue: [3], flush: [4, 7], offline: [8], post: [9, 10, 11], ok: [12, 13], retry: [14, 15], online: [20, 21] };
    $('ofCode').innerHTML = codeHTML(CODE);
    const lines = [...$('ofCode').querySelectorAll('.ln')];
    let hlT; const hl = key => { lines.forEach((el, i) => el.classList.toggle('hl', (L[key] || []).includes(i + 1))); clearTimeout(hlT); hlT = setTimeout(() => lines.forEach(el => el.classList.remove('hl')), 1600); };

    let net = 'online', recs = [], nextId = 1, fails = 0, flushing = false, scenario = 0;
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    const phone = $('ofPhone');

    const clock = () => new Date().toLocaleTimeString('en-GB');
    function log(msg, cls = '') {
      const li = document.createElement('li'); li.innerHTML = `<time>${clock()}</time><span class="${cls}">${msg}</span>`;
      $('ofLog').appendChild(li); while ($('ofLog').children.length > 60) $('ofLog').firstChild.remove();
      $('ofLog').scrollTop = $('ofLog').scrollHeight;
    }
    function pulse(id, cls) { const el = $(id); el.classList.remove('go', 'fail'); void el.offsetWidth; el.classList.add(cls); later(() => el.classList.remove(cls), 600); }

    function chip(r) {
      if (r.status === 'synced') return '<span class="chip-st synced">✓ Synced</span>';
      if (r.status === 'syncing') return '<span class="chip-st syncing">Syncing</span>';
      if (r.status === 'wait') return `<span class="chip-st wait">Retry in ${Math.max(0, Math.ceil((r.nextAt - Date.now()) / 1000))}s</span>`;
      return '<span class="chip-st local">Saved locally</span>';
    }
    function render() {
      const list = $('ofList');
      list.innerHTML = recs.length ? recs.slice().reverse().map(r => `<div class="of-rec"><span class="av">${r.emoji}</span><div><b>${r.crop} · ${r.bags} bags</b><small>#${r.id} · ${r.time}</small></div>${chip(r)}</div>`).join('')
        : '<div class="empty">No entries yet. Save one above ↑</div>';
      const pending = recs.filter(r => r.status !== 'synced'), synced = recs.filter(r => r.status === 'synced');
      $('ofLocalN').textContent = recs.length; $('ofQueueN').textContent = pending.length; $('ofServerN').textContent = synced.length;
      $('ofLocal').innerHTML = recs.slice(-5).reverse().map(r => `<li>#${r.id} ${r.crop}<em>${r.status === 'synced' ? 'synced' : 'dirty'}</em></li>`).join('');
      $('ofQueue').innerHTML = pending.slice(0, 5).map(r => `<li>POST #${r.id}<em>${r.attempts ? 'try ' + (r.attempts + 1) : 'new'}</em></li>`).join('');
      $('ofServer').innerHTML = synced.slice(-5).reverse().map(r => `<li>#${r.id} ${r.crop}<em>201</em></li>`).join('');
      $('ofSaved').textContent = recs.length; $('ofSynced').textContent = synced.length; $('ofFails').textContent = fails;
    }
    // keep retry countdowns ticking
    setInterval(() => { if (recs.some(r => r.status === 'wait')) render(); }, 500);

    function addHarvest(cropOpt, bags) {
      const [emoji, ...rest] = cropOpt.split(' ');
      const r = { id: nextId++, emoji, crop: rest.join(' '), bags, status: 'local', attempts: 0, nextAt: 0, time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) };
      recs.push(r); render();
      log(`db.insert → #${r.id} ${r.crop}, ${bags} bags (saved on phone)`, 'ok'); hl('save'); pulse('ofArrow1', 'go');
      later(() => { log(`outbox.enqueue(#${r.id})`); hl('enqueue'); }, 250);
      later(flush, 500);
    }

    async function flush() {
      if (flushing) return;
      if (net === 'offline') {
        const n = recs.filter(r => r.status !== 'synced').length;
        if (n) { log(`offline — ${n} job${n > 1 ? 's' : ''} kept in the outbox`, 'warn'); hl('offline'); }
        return;
      }
      flushing = true;
      try {
        while (true) {
          const job = recs.find(r => (r.status === 'local' || r.status === 'wait') && r.nextAt <= Date.now());
          if (!job || net === 'offline') break;
          job.status = 'syncing'; render(); hl('post');
          log(`POST /harvests #${job.id}…`, 'info');
          await sleep(net === 'flaky' ? 1300 : 600);
          const failed = net === 'offline' || (net === 'flaky' && Math.random() < 0.5);
          if (failed) {
            job.attempts++; fails++;
            const wait = Math.min(2 ** job.attempts, 16);
            job.status = 'wait'; job.nextAt = Date.now() + wait * 1000;
            log(`✗ #${job.id} ${net === 'offline' ? 'no connection' : 'timed out'} — retry ${job.attempts} in ${wait}s`, 'err'); hl('retry'); pulse('ofArrow2', 'fail');
            later(flush, wait * 1000 + 50);
          } else {
            job.status = 'synced';
            log(`✓ 201 Created #${job.id} — removed from outbox`, 'ok'); hl('ok'); pulse('ofArrow2', 'go');
          }
          render();
        }
      } finally { flushing = false; }
    }

    function setNet(mode, quiet) {
      if (mode === net) return;
      const was = net; net = mode; phone.dataset.net = mode;
      $('ofNetLabel').textContent = { online: '4G', flaky: 'E', offline: 'No signal' }[mode];
      [...$('ofNet').children].forEach(b => b.classList.toggle('active', b.dataset.net === mode));
      if (quiet) return;
      if (mode === 'offline') { log('connectivity: offline', 'warn'); }
      else {
        log(`connectivity: ${mode === 'flaky' ? 'weak 2G' : 'online'}`, 'info');
        if (was === 'offline') {
          const n = recs.filter(r => r.status !== 'synced').length;
          recs.forEach(r => { if (r.status === 'wait') r.nextAt = 0; });
          if (n) { log(`signal back → flushing ${n} queued job${n > 1 ? 's' : ''}`, 'info'); hl('online'); }
        }
        flush();
      }
    }

    $('ofNet').addEventListener('click', e => { const b = e.target.closest('[data-net]'); if (b) { scenario++; setNet(b.dataset.net); } });
    $('ofForm').addEventListener('submit', e => {
      e.preventDefault();
      const bags = Math.max(1, Math.min(999, parseInt($('ofBags').value, 10) || 1));
      addHarvest($('ofCrop').value, bags);
      $('ofBags').value = 10 + Math.floor(Math.random() * 40);
      const s = $('ofCrop'); s.selectedIndex = (s.selectedIndex + 1) % s.options.length;
    });
    function reset() {
      scenario++; timers.forEach(clearTimeout); timers.clear();
      recs = []; nextId = 1; fails = 0; $('ofLog').innerHTML = ''; setNet('online', true); render();
      log('app started · outbox empty', 'info');
    }
    $('ofReset').addEventListener('click', reset);

    $('ofPlay').addEventListener('click', async () => {
      reset(); const me = scenario, crop = $('ofCrop');
      const step = async (ms, fn) => { await sleep(ms); if (me !== scenario) throw 0; fn(); };
      try {
        await step(300, () => log('▶ scenario: a field visit with no signal', 'info'));
        await step(700, () => setNet('offline'));
        for (const i of [0, 2, 4]) await step(1100, () => addHarvest(crop.options[i].text, 12 + i * 7));
        await step(2200, () => log('…walking back towards the road', 'info'));
        await step(1500, () => setNet('flaky'));
        await step(5200, () => setNet('online'));
      } catch (_) { /* interrupted by the visitor */ }
    });

    // Start a clock on the phone and the log
    const tickClock = () => { $('ofClock').textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
    tickClock(); setInterval(tickClock, 15000);
    reset();
  })();
