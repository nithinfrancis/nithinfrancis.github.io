/* Palm robot: an original illustration for the tagline section.
   It floats on a thruster and holds an AI orb above its open palm, with tool icons orbiting.
   The eyes follow the cursor; a click makes it wave, smile and speed up the orbit. */
(() => {
  const svg = document.getElementById('bot'); if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };
  const $ = id => svg.querySelector('#' + id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const body = $('botBody'), shadow = $('botShadow'), flame = $('botFlame'), waveArm = $('botWave');
  const eyes = $('botEyes'), orb = $('botOrb'), say = $('botSay'), beam = $('botBeam');
  const front = $('orbitFront'), back = $('orbitBack'), sparksG = $('botSparks');
  const ORB = [400, 168];

  const TOOLS = ['flutter', 'dart', 'firebase', 'figma', 'claude'].map((icon, i) => {
    const g = el('g', {});
    el('circle', { r: 15, class: 'tool-bg' }, g);
    el('image', { href: `assets/icons/${icon}.svg`, x: -10, y: -10, width: 20, height: 20 }, g);
    return { g, phase: i / 5 * Math.PI * 2 };
  });

  let ptr = null, wave = 0, waveT = 0, spin = 0, look = [0, 0], last = 0, sparks = [];
  const toSvg = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 560, (e.clientY - r.top) / r.height * 500]; };
  const area = svg.closest('section') || svg;
  area.addEventListener('pointermove', e => { ptr = toSvg(e); });
  area.addEventListener('pointerleave', () => { ptr = null; });
  svg.closest('figure').addEventListener('click', () => {
    wave = 1; svg.classList.add('happy'); clearTimeout(waveT);
    waveT = setTimeout(() => svg.classList.remove('happy'), 2000);
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 80;
      sparks.push({ x: 0, y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1,
        el: el('path', { d: 'M0 -5 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6z', class: 'spark' }, sparksG) });
    }
    if (reduce) frame(performance.now());
  });

  function frame(ms) {
    const s = ms / 1000, dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms;
    wave = Math.max(0, wave - dt * 0.55);
    const bob = Math.sin(s * 1.6) * 6;
    body.setAttribute('transform', `translate(0 ${bob.toFixed(1)})`);
    shadow.setAttribute('rx', (110 - bob * 2).toFixed(1));
    shadow.setAttribute('opacity', (1 - bob / 30).toFixed(2));
    flame.setAttribute('ry', (30 + Math.sin(s * 23) * 4 + Math.sin(s * 37) * 3).toFixed(1));

    // waving arm: rests and sways; on click it lifts and waves
    const rest = Math.sin(s * 1.3) * 5, up = 112 + Math.sin(s * 14) * 16;
    const k = Math.min(1, wave * 1.6);
    waveArm.setAttribute('transform', `rotate(${(rest * (1 - k) + up * k).toFixed(1)} 196 282)`);

    // orb floats above the palm, tools orbit it (back half behind the orb)
    const ox = ORB[0], oy = ORB[1] + Math.sin(s * 2.1) * 5;
    orb.setAttribute('transform', `translate(${ox} ${oy.toFixed(1)})`);
    beam.setAttribute('d', `M384 250 L416 250 L${ox + 34} ${(oy + 18).toFixed(1)} L${ox - 34} ${(oy + 18).toFixed(1)} Z`);
    spin += dt * (0.6 + wave * 4);
    const tilt = -14 * Math.PI / 180;
    for (const t of TOOLS) {
      const a = spin + t.phase, x0 = Math.cos(a) * 76, y0 = Math.sin(a) * 22;
      const x = x0 * Math.cos(tilt) - y0 * Math.sin(tilt), y = x0 * Math.sin(tilt) + y0 * Math.cos(tilt);
      const depth = Math.sin(a), sc = 0.82 + depth * 0.18;
      (depth >= 0 ? front : back).appendChild(t.g);
      t.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(2)})`);
      t.g.setAttribute('opacity', (0.55 + (depth + 1) * 0.225).toFixed(2));
    }
    sparks = sparks.filter(p => {
      p.life -= dt * 1.2; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.life <= 0) { p.el.remove(); return false; }
      p.el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(p.life * 1.4).toFixed(2)})`);
      p.el.setAttribute('opacity', p.life.toFixed(2)); return true;
    });

    // eyes: follow the pointer, otherwise look at the orb now and then
    const target = ptr ? [Math.max(-10, Math.min(10, (ptr[0] - 250) / 16)), Math.max(-6, Math.min(6, (ptr[1] - 176) / 22))]
                       : [Math.max(0, Math.sin(s * 0.55)) * 9, -Math.max(0, Math.sin(s * 0.55)) * 5];
    look = [look[0] + (target[0] - look[0]) * 0.12, look[1] + (target[1] - look[1]) * 0.12];
    eyes.setAttribute('transform', `translate(${look[0].toFixed(1)} ${look[1].toFixed(1)})`);
    say.setAttribute('transform', `translate(118 ${(98 + bob - wave * 8).toFixed(1)})`);
  }

  let raf = 0, visible = false;
  const loop = ms => { frame(ms); raf = visible && (!reduce || sparks.length) ? requestAnimationFrame(loop) : 0; };
  frame(0);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf && !reduce) raf = requestAnimationFrame(loop); }).observe(svg);
})();
