// Rotating dotted globe of the countries visited, shown as a dome rising from the bottom of its card.
// Data: assets/globe-points.json (scripts/make_globe_data.mjs). No library; canvas 2D only.
// Motion: rotates slowly, can be dragged, pauses off-screen; a button stops it (WCAG 2.2.2);
// with "reduce motion" it starts paused.
(() => {
  'use strict';
  const box = document.querySelector('.globe');
  const canvas = box && box.querySelector('canvas');
  if (!canvas || !canvas.getContext || !window.fetch) return;
  const ctx = canvas.getContext('2d');
  const toggle = box.querySelector('.globe-toggle');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const RAD = Math.PI / 180;
  const COLORS = ['#CDBFAE', '#C4572F', '#83381E']; // other land, visited, home
  const TILT = -12 * RAD;                            // look slightly south so the tropics stay in the visible dome
  const SPEED = 6 * RAD;                             // one turn per minute
  let lat = null, lon = null, flag = null, home = null;
  let lon0 = (reduce.matches ? 50 : 20) * RAD;       // centre longitude
  let running = !reduce.matches, visible = false, dragging = false, dragX = 0, last = 0, frame = 0;
  let W = 0, H = 0, R = 0, cx = 0, cy = 0, dpr = 1;

  function resize() {
    const w = canvas.clientWidth;
    if (!w) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const narrow = w < 520;                          // phones: a taller, bigger dome
    W = w; H = Math.round(w * (narrow ? 0.62 : 0.47));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    R = W * (narrow ? 0.66 : 0.56); cx = W / 2; cy = H + R * (narrow ? 0.1 : 0.18);   // centre below the bottom edge: only the upper dome shows
    draw(performance.now());
  }

  function project(phi, lambda) {
    const cphi = Math.cos(phi), d = lambda - lon0, cd = Math.cos(d);
    const x = cphi * Math.sin(d);
    const y = Math.cos(TILT) * Math.sin(phi) - Math.sin(TILT) * cphi * cd;
    const z = Math.sin(TILT) * Math.sin(phi) + Math.cos(TILT) * cphi * cd;
    return [cx + R * x, cy - R * y, z];
  }

  function draw(now) {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // the planet: soft warm disc with a thin rim
    const g = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.55, R * 0.1, cx, cy, R);
    g.addColorStop(0, '#FDF8F1'); g.addColorStop(1, '#EFE3D3');
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = '#E2D1BD'; ctx.stroke();
    if (!lat) return;
    const base = Math.max(1.1, Math.min(2.4, R / 190));
    // batch dots by colour and depth (4 alpha steps) to keep drawing cheap
    const paths = COLORS.map(() => [new Path2D(), new Path2D(), new Path2D(), new Path2D()]);
    for (let i = 0; i < lat.length; i++) {
      const [x, y, z] = project(lat[i], lon[i]);
      if (z <= 0.14 || y > H + 3) continue;          // skip dots seen edge-on: cleaner rim
      const r = base * (0.45 + 0.55 * z) * (flag[i] ? 1.15 : 1);
      const p = paths[flag[i]][Math.min(3, Math.floor((z - 0.14) / 0.86 * 4))];
      p.moveTo(x + r, y); p.arc(x, y, r, 0, Math.PI * 2);
    }
    paths.forEach((steps, f) => steps.forEach((p, k) => {
      ctx.globalAlpha = (f ? 0.5 : 0.28) + (k / 3) * (f ? 0.5 : 0.57);
      ctx.fillStyle = COLORS[f]; ctx.fill(p);
    }));
    ctx.globalAlpha = 1;
    // home marker (Strasbourg) with a gentle pulse while rotating
    if (home) {
      const [x, y, z] = project(home.lat * RAD, home.lon * RAD);
      if (z > 0.08 && y < H - 2) {
        const pulse = running && !reduce.matches ? (now / 1400) % 1 : 0.35;
        ctx.beginPath(); ctx.arc(x, y, base * 2.2 + pulse * base * 5, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(131,56,30,${0.55 * (1 - pulse)})`; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, base * 2.1, 0, Math.PI * 2); ctx.fillStyle = '#83381E'; ctx.fill();
        if (z > 0.3) {
          ctx.font = `500 ${Math.max(10, Math.round(base * 5.2))}px "Geist Mono", ui-monospace, monospace`;
          ctx.fillStyle = '#4A4039'; ctx.textBaseline = 'middle';
          ctx.fillText(home.name, x + base * 4, y);
        }
      }
    }
  }

  function loop(now) {
    frame = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (running && !dragging) lon0 -= SPEED * dt;   // west to east, like the real Earth
    draw(now);
    if (visible && (running || dragging) && !document.hidden) frame = requestAnimationFrame(loop);
  }
  function kick() { if (!frame && visible && !document.hidden) { last = 0; frame = requestAnimationFrame(loop); } }

  function setRunning(on) {
    running = on;
    if (toggle) {
      toggle.querySelector('.when-running').hidden = !on;
      toggle.querySelector('.when-paused').hidden = on;
    }
    if (on) kick(); else draw(performance.now());
  }

  function load() {
    fetch(box.dataset.src).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((data) => {
      const n = data.points.length / 3;
      lat = new Float32Array(n); lon = new Float32Array(n); flag = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        lat[i] = (data.points[3 * i] / 10) * RAD; lon[i] = (data.points[3 * i + 1] / 10) * RAD; flag[i] = data.points[3 * i + 2];
      }
      home = data.home;
      box.classList.add('is-ready');
      draw(performance.now());
      if (document.fonts) document.fonts.ready.then(() => draw(performance.now()));
      kick();
    }).catch(() => { box.hidden = true; });   // the written list of countries stays
  }

  // drag to turn the globe (horizontal moves only; vertical swipes still scroll the page)
  canvas.addEventListener('pointerdown', (e) => { dragging = true; dragX = e.clientX; canvas.setPointerCapture(e.pointerId); kick(); });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    lon0 -= (e.clientX - dragX) / R; dragX = e.clientX;
    if (!running) draw(performance.now());
  });
  const stopDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);

  if (toggle) toggle.addEventListener('click', () => setRunning(!running));
  document.addEventListener('visibilitychange', kick);
  window.addEventListener('resize', resize);
  new IntersectionObserver((entries) => {
    visible = entries.some((en) => en.isIntersecting);
    if (visible && !lat) load();
    if (visible) kick();
  }, { rootMargin: '200px 0px' }).observe(box);

  setRunning(running);
  resize();
})();
