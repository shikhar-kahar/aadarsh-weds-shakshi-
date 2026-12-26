/* String lights over the Pavilion's RSVP at dusk: two strands of warm bulbs hanging across the full width, a real
   rope each (points tied by fixed lengths, ends pinned at the page's edges), so they sag, swing and settle like cable.
   When the RSVP comes into view the bulbs switch on one after another, left to right, with a short flicker each, then
   glow and breathe a little; once the strands leave the screen they are off again, so every return switches them on
   anew (his wish: he loves that moment). The page's scroll shakes them (the rope lags the page and bounces), and a finger moving
   across them plucks the wire, while the page still scrolls under the same finger. A joyful yes at the RSVP
   (accept.js, the 'lights-flare' event) makes the bulbs sparkle: each flashes bright twice at its own random moments
   within about a second (all flaring together looked like one dumb blink; two seconds of it was too long, his eyes).

   stringLights(canvas)   canvas: a block across the top of the RSVP (CSS sets its size); draws only while on screen.
   Glow is drawn with radial gradients added together ('lighter'); ctx.filter is never used (iPhone Safari ignores it). */
function stringLights(canvas){
  const PAD = 80;                                    // room the canvas has around the strands for the glow (CSS #lights)
  const g = canvas.getContext('2d');
  const STRANDS = [{y0: .14, y1: .18, sag: .42, n: 26, bulbEvery: 2, phase: 0}, {y0: .07, y1: .09, sag: .6, n: 30, bulbEvery: 3, phase: 1}];
  let W = 0, H = 0, K = 1, ropes = [], on = false, onAt = 0, seen = false, last = performance.now(), flareAt = -1e9, seed = 0;
  addEventListener('lights-flare', () => { flareAt = performance.now(); seed = Math.random()*1000; });
  // how bright a bulb's own sparkle is now: two short flashes each, at moments drawn for this bulb and this yes
  function sparkle(idx, now){
    const t = (now - flareAt)/1000;
    if (t > 1.2) return 0;
    let fl = 0;
    for (let j = 0; j < 2; j++){
      const r = Math.sin((idx + 1)*12.9898 + j*78.233 + seed)*43758.5453, d = (r - Math.floor(r))*0.85, x = (t - d)/0.08;
      fl = Math.max(fl, Math.exp(-x*x));
    }
    return fl;
  }
  function build(){
    ropes = STRANDS.map(s => {
      const pts = [];
      for (let i = 0; i < s.n; i++){
        const t = i/(s.n - 1), h = H - 2*PAD, x = t*W, y = PAD + h*(s.y0 + (s.y1 - s.y0)*t) + Math.sin(Math.PI*t)*h*s.sag;
        pts.push({x, y, px: x, py: y});
      }
      return {s, pts};
    });
    // the rest lengths come from the sagged shape itself, so the rope starts at rest instead of falling into place
    for (const r of ropes) r.rest = r.pts.slice(1).map((p, i) => Math.hypot(p.x - r.pts[i].x, p.y - r.pts[i].y));
  }
  function size(){
    const k = Math.min(devicePixelRatio, 1.5), w = canvas.clientWidth, h = canvas.clientHeight;
    if (w === W && h === H && k === K) return;
    W = w; H = h; K = k; canvas.width = Math.round(w*k); canvas.height = Math.round(h*k); build();
  }
  // the page's scroll: its acceleration pushes the ropes the other way, the way a hanging cable lags its hook; half the
  // first push and more air drag, since the first swung too wide on a fast scroll (his eyes, 29.11.2026)
  let sy = scrollY, sv = 0, kick = 0;
  addEventListener('scroll', () => { const v = scrollY - sy; sy = scrollY; kick += (v - sv)*0.18; sv = v; }, {passive: true});
  // a finger or the mouse moving across the strands drags the wire with it a little
  let finger = null;
  const at = e => { const r = canvas.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; };
  const area = canvas.parentElement;
  area.addEventListener('pointermove', e => { const p = at(e); finger = finger ? {...p, vx: p.x - finger.x, vy: p.y - finger.y} : {...p, vx: 0, vy: 0}; });
  area.addEventListener('pointerleave', () => finger = null);
  addEventListener('pointerup', () => finger = null);
  function step(dt){
    const grav = 900*dt*dt, kk = Math.max(-40, Math.min(40, kick)); kick *= 0.5;
    for (const r of ropes){
      const P = r.pts;
      for (let i = 1; i < P.length - 1; i++){
        const p = P[i], vx = (p.x - p.px)*0.972, vy = (p.y - p.py)*0.972;
        p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + grav - kk*0.08*Math.sin(Math.PI*i/(P.length - 1));
        if (finger){ const d = Math.hypot(p.x - finger.x, p.y - finger.y); if (d < 34){ const w = 1 - d/34; p.x += finger.vx*w*0.5; p.y += finger.vy*w*0.5; } }
      }
      for (let it = 0; it < 6; it++) for (let i = 0; i < P.length - 1; i++){
        const a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - r.rest[i])/d*0.5;
        if (i > 0){ a.x += dx*f; a.y += dy*f; }
        if (i + 1 < P.length - 1){ b.x -= dx*f; b.y -= dy*f; }
      }
    }
    if (finger){ finger.vx *= 0.5; finger.vy *= 0.5; }
  }
  function draw(now){
    g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, W, H);
    let idx = 0;
    for (const r of ropes){
      const P = r.pts;
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = 'rgba(42,34,30,.75)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(P[0].x, P[0].y);
      for (let i = 1; i < P.length; i++) g.lineTo(P[i].x, P[i].y);
      g.stroke();
      for (let i = 1; i < P.length - 1; i += r.s.bulbEvery){
        idx++;
        const p = P[i], q = P[i + 1], ang = Math.atan2(q.y - p.y, q.x - p.x)*0.3;
        const bx = p.x + Math.sin(ang)*-6, by = p.y + 7;
        // switched on one after another, left to right, each with a short flicker
        const age = on ? (now - onAt)/1000 - (p.x/W)*1.6 - r.s.phase*0.25 : -1;
        let lit = age < 0 ? 0 : age < 0.18 ? (Math.sin(age*90) > 0 ? 1 : 0.15) : 1;
        lit *= 0.9 + 0.1*Math.sin(now/700 + idx*1.7) * Math.sin(now/1300 + idx);
        // socket, then the glass, then its glow
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = 'rgba(40,32,26,.9)'; g.fillRect(bx - 2, by - 5, 4, 4);
        g.fillStyle = lit > 0.3 ? `rgba(255,${226 + 20*lit|0},${170 + 40*lit|0},1)` : 'rgba(190,175,150,.75)';
        g.beginPath(); g.ellipse(bx, by + 2, 3.2, 4.2, 0, 0, Math.PI*2); g.fill();
        if (lit > 0.05){
          g.globalCompositeOperation = 'lighter';
          for (const [r0, a0] of [[26, 0.22], [9, 0.45]]){
            const fl = sparkle(idx, now), rad = r0*(1 + fl*1.1), a = Math.min(1, a0*(1 + fl*2));
            const gr = g.createRadialGradient(bx, by + 2, 0, bx, by + 2, rad);
            gr.addColorStop(0, `rgba(255,214,150,${a*lit})`); gr.addColorStop(1, 'rgba(255,200,130,0)');
            g.fillStyle = gr; g.fillRect(bx - rad, by + 2 - rad, rad*2, rad*2);
          }
        }
      }
    }
    g.globalCompositeOperation = 'source-over';
  }
  function frame(now){
    if (!seen) return;
    const dt = Math.min(0.033, (now - last)/1000); last = now;
    size(); step(dt); draw(now);
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(es => {
    const v = es[0].isIntersecting;
    if (v && !on && es[0].intersectionRatio > 0.6){ on = true; onAt = performance.now() + 250; }
    if (v && !seen){ seen = true; last = performance.now(); requestAnimationFrame(frame); }
    // leaving, they are drawn dark at once: the canvas kept its last lit frame, and coming back showed them lit, then
    // dark, then switching on (his eyes)
    if (!v){ seen = false; on = false; size(); draw(performance.now()); }
  }, {threshold: [0, 0.6]}).observe(canvas);
  size();
}
