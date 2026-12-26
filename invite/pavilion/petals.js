/* The couple's photo under a heap of rose petals (the Pavilion's scratch card, with physics). The photo is a print
   lying on the page; a few hundred of the painted petals (kit/petal_0..5.webp) lie on it in layers, each with its own
   small shadow on what is under it.

   petalHeap(box, {petals, count, area})
     box     the element holding the print (its size is the print's)
     area    the positioned element the canvas covers whole (default: box's parent, the section), so swept petals fly
             out over the heading and the page to the screen's edges; a canvas kept to the print with a small margin
             held them in a visible box (his eyes). The canvas scrolls natively with the page: a fixed full-screen canvas
             redrawn from scrollY would swim behind the page on iOS, as the paper did.
     petals  sprite URLs; count: how many petals (default 320)

   How they move, as light things lying on paper:
   - The finger is a round tip swept along its real path each frame. A petal it meets is moved out of the tip and given
     the tip's speed along the contact (so it travels ahead of the finger), a share of its sideways speed, a spin from
     where it was hit (off centre turns it), and a little lift when the finger is fast (it hops, its shadow drops away).
   - Petals that overlap trade speed: a moving petal drags the ones it slides over and slows doing it, so a pile builds
     in front of the finger and spills to its sides. The faster of two goes on top, so swept petals ride up the pile.
     Overlapping petals are pushed apart only while they move, so the resting heap never creeps.
   - Paper friction is constant (Coulomb), so a petal slides and then stops dead, never crawling on. Petals leave over
     the screen's sides and fly on over the page above and below the section, fading far from it.
   - Only the finger moves them. The phone's tilt is never read: petals that slid with every angle of the hand went
     everywhere by themselves (his verdict: they must not react to the phone).
   A finger that only moves petals out to its rim, without giving them speed, leaves them standing in a dead ring and
   the heap feels stupid (his word); they always take the tip's speed.

   Scrolling: a gesture that starts mostly sideways sweeps petals and holds the page still for its whole length; one
   that starts mostly up or down scrolls the page as always, so the heap never traps a guest scrolling past.
   Only moving petals cost anything: when nothing moves and no finger is down, nothing is drawn. Shadows are drawn
   from pre-blurred silhouettes, since a canvas shadowBlur per petal per frame is far too slow on a phone and
   ctx.filter is ignored by iPhone Safari. */
function petalHeap(box, {petals, count = 320, area = box.parentElement}){
  // the canvas reaches far past the section above and below, so a swept petal flies on over the page (cut at the
  // section's edge, the petals stood in a box, his eyes); it takes no touches itself, the section does, so the toys
  // and buttons of the sections around stay touchable under it
  const EXT = 700;
  const cv = document.createElement('canvas');
  cv.className = 'heap-canvas';
  Object.assign(cv.style, {position: 'absolute', left: 0, top: -EXT + 'px', width: '100%', height: `calc(100% + ${EXT*2}px)`,
    pointerEvents: 'none', zIndex: 5});
  area.appendChild(cv);
  const g = cv.getContext('2d');
  let W = 0, H = 0, K = 1, PW = 0, PH = 0, OX = 0, OY = 0, P = [], sprites = [], awake = true;

  // each petal sprite once at its drawing size, and a soft dark silhouette of it for the shadow
  function bake(img, size){
    const s = Math.max(1, Math.ceil(size*K)), pad = Math.ceil(s*0.35), c = document.createElement('canvas'), sh = document.createElement('canvas');
    c.width = c.height = s; c.getContext('2d').drawImage(img, 0, 0, s, s);
    sh.width = sh.height = s + pad*2; const x = sh.getContext('2d');
    x.shadowColor = 'rgba(60,40,30,0.55)'; x.shadowBlur = s*0.12; x.shadowOffsetX = s + pad*2 + 50;   // drawn off the canvas, only its shadow lands
    x.drawImage(c, pad - (s + pad*2 + 50), pad);
    return {c, sh, pad};
  }
  // returns true when the print changed size (the heap is laid anew); a section that only grew (a font arriving) moves
  // the petals with the print instead
  function layout(){
    const k = Math.min(devicePixelRatio, 1.5), w = cv.clientWidth, h = cv.clientHeight, pw = box.clientWidth;
    const ox = box.offsetLeft, oy = box.offsetTop + EXT;
    if (w === W && h === H && k === K && ox === OX && oy === OY && pw === PW) return false;
    const fresh = pw !== PW || k !== K;
    for (const p of P){ p.x += ox - OX; p.y += oy - OY; }
    W = w; H = h; K = k; cv.width = Math.round(w*k); cv.height = Math.round(h*k);
    PW = pw; PH = box.clientHeight; OX = ox; OY = oy;
    if (!fresh) awake = true;
    return fresh;
  }
  function seed(){
    const size = PW*0.115;
    sprites = imgs.map(im => bake(im, size));
    P = [];
    for (let i = 0; i < count; i++){
      // denser in the middle, a little over the print's edges
      const u = 0.5 + (Math.random() - 0.5)*1.08*Math.sqrt(Math.random()), v = 0.5 + (Math.random() - 0.5)*1.08*Math.sqrt(Math.random());
      const s = 0.75 + Math.random()*0.5;
      P.push({x: OX + u*PW, y: OY + v*PH, vx: 0, vy: 0, a: Math.random()*6.283, va: 0, h: 0, vh: 0, z: Math.random(), s,
        r: size*s*0.4, k: Math.random()*sprites.length | 0, flip: Math.random() < 0.5 ? -1 : 1, fade: 1, size});
    }
  }

  // fingers and the mouse: f holds where the tip is now (x, y) and where it was at the last physics step (lx, ly)
  let f = null;
  const at = (x, y) => { const r = cv.getBoundingClientRect(); return [x - r.left, y - r.top]; };
  function move(x, y){
    const [px, py] = at(x, y);
    if (f){ f.x = px; f.y = py; } else f = {x: px, y: py, lx: px, ly: py};
    awake = true;
  }
  function wake(){
    if (!seen || running) return;
    running = true;
    awake = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  area.addEventListener('mousemove', e => { if (e.buttons){ move(e.clientX, e.clientY); wake(); } });
  area.addEventListener('mousedown', e => { move(e.clientX, e.clientY); wake(); });
  addEventListener('mouseup', () => f = null);
  let t0 = null, mode = null;
  area.addEventListener('touchstart', e => { const t = e.touches[0]; t0 = [t.clientX, t.clientY]; mode = null; f = null; }, {passive: true});
  area.addEventListener('touchmove', e => {
    const t = e.touches[0];
    if (!mode){
      const dx = Math.abs(t.clientX - t0[0]), dy = Math.abs(t.clientY - t0[1]);
      if (dx + dy < 6) return;
      mode = dx > dy*0.8 ? 'sweep' : 'scroll';
      if (mode === 'sweep'){ move(t0[0], t0[1]); wake(); }
    }
    if (mode === 'sweep'){ e.preventDefault(); move(t.clientX, t.clientY); wake(); }
  }, {passive: false});
  area.addEventListener('touchend', () => { f = null; mode = null; });

  // neighbours through a grid of cells one petal across, rebuilt each step
  let grid = new Map(), cell = 1;
  function bucket(){
    grid.clear(); cell = PW*0.1;
    P.forEach((p, i) => { const key = (p.x/cell | 0)*4096 + (p.y/cell | 0); let b = grid.get(key); if (!b) grid.set(key, b = []); b.push(i); });
  }

  let ztop = 1;
  function step(dt){
    const MU = PW*7, R = PW*0.075, FALL = PW*12;
    let moving = false;

    // the finger
    if (f){
      const ex = f.x - f.lx, ey = f.y - f.ly, L2 = ex*ex + ey*ey, fvx = ex/dt, fvy = ey/dt, fs = Math.hypot(fvx, fvy);
      for (const p of P){
        if (p.h > p.r) continue;                     // hopping over the finger
        const t = L2 ? Math.max(0, Math.min(1, ((p.x - f.lx)*ex + (p.y - f.ly)*ey)/L2)) : 1;
        const cx = f.lx + ex*t, cy = f.ly + ey*t, dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy), reach = R + p.r*0.7;
        if (d >= reach) continue;
        let nx, ny;
        if (d > 0.01){ nx = dx/d; ny = dy/d; } else { const sd = Math.random() < 0.5 ? 1 : -1; nx = -fvy/(fs || 1)*sd; ny = fvx/(fs || 1)*sd; }
        p.x = cx + nx*reach; p.y = cy + ny*reach;
        const vn = fvx*nx + fvy*ny, pn = p.vx*nx + p.vy*ny;
        if (vn > pn){ p.vx += nx*(vn - pn)*1.08; p.vy += ny*(vn - pn)*1.08; }
        const tx = -ny, ty = nx, ft = fvx*tx + fvy*ty, pt = p.vx*tx + p.vy*ty;
        p.vx += tx*(ft - pt)*0.25; p.vy += ty*(ft - pt)*0.25;
        p.va += (nx*fvy - ny*fvx)/reach*0.35*(0.6 + Math.random()*0.8);
        if (fs > PW*2.5) p.vh = Math.max(p.vh, Math.min(PW*1.5, (fs - PW*2.5)*0.15));
        p.z = ztop += 0.001;
      }
      f.lx = f.x; f.ly = f.y;
      moving = true;
    }

    // petals sliding over petals trade speed; the faster one ends on top
    bucket();
    for (let i = 0; i < P.length; i++){
      const a = P[i], ax = a.x/cell | 0, ay = a.y/cell | 0;
      for (let gx = ax - 1; gx <= ax + 1; gx++) for (let gy = ay - 1; gy <= ay + 1; gy++){
        const b0 = grid.get(gx*4096 + gy); if (!b0) continue;
        for (const j of b0){
          if (j <= i) continue;
          const b = P[j], rvx = b.vx - a.vx, rvy = b.vy - a.vy;
          if (rvx*rvx + rvy*rvy < 25 || Math.abs(a.h - b.h) > a.r) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), lim = (a.r + b.r)*0.85;
          if (d >= lim) continue;
          const w = Math.min(0.3, dt*6*(1 - d/lim));
          a.vx += rvx*w; a.vy += rvy*w; b.vx -= rvx*w; b.vy -= rvy*w;
          const close = (a.r + b.r)*0.6;
          if (d < close && d > 0.01){ const push = (close - d)*0.35/d; a.x -= dx*push; a.y -= dy*push; b.x += dx*push; b.y += dy*push; }
          const fa = a.vx*a.vx + a.vy*a.vy, fb = b.vx*b.vx + b.vy*b.vy;
          if (fa > fb && a.z < b.z) a.z = b.z + 0.0005; else if (fb > fa && b.z < a.z) b.z = a.z + 0.0005;
        }
      }
    }

    // paper friction, the hop
    for (const p of P){
      if (p.h > 0 || p.vh > 0){
        p.vh -= FALL*dt; p.h += p.vh*dt;
        if (p.h <= 0){ p.h = 0; p.vh = 0; }
      }
      const ground = p.h === 0;
      const sp = Math.hypot(p.vx, p.vy);
      if (ground){
        const dec = MU*dt;
        if (sp <= dec){ p.vx = 0; p.vy = 0; } else { p.vx *= 1 - dec/sp; p.vy *= 1 - dec/sp; }
        p.va *= Math.exp(-dt*7); if (Math.abs(p.va) < 0.02) p.va = 0;
      } else { p.vx *= Math.exp(-dt*0.5); p.vy *= Math.exp(-dt*0.5); p.va *= Math.exp(-dt*1.5); }
      p.x += p.vx*dt; p.y += p.vy*dt; p.a += p.va*dt;
      // over the screen's sides they are simply gone; far above and below the section (the canvas's ends) they fade
      const edge = Math.min(p.y, H - p.y);
      p.fade = p.x < -p.r*2 || p.x > W + p.r*2 ? 0 : Math.max(0, Math.min(1, edge/(p.r*1.5)));
      if (p.vx || p.vy || p.va || p.h) moving = true;
    }
    P = P.filter(p => p.fade > 0);
    return moving;
  }
  function draw(){
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    P.sort((a, b) => a.z - b.z);
    for (const p of P){
      const sp = sprites[p.k], lift = p.h/PW, sz = p.size*p.s*K*(1 + lift*0.9);
      const c = Math.cos(p.a), s = Math.sin(p.a);
      g.globalAlpha = p.fade*Math.max(0.35, 1 - lift*4);
      g.setTransform(p.flip*c, p.flip*s, -s, c, (p.x + 2.2 + p.h*0.5)*K, (p.y + 3 + p.h*0.8)*K);
      const shs = sz*(sp.c.width + sp.pad*2)/sp.c.width;
      g.drawImage(sp.sh, -shs/2, -shs/2, shs, shs);
      g.globalAlpha = p.fade;
      g.setTransform(p.flip*c, p.flip*s, -s, c, p.x*K, (p.y - p.h*0.3)*K);
      g.drawImage(sp.c, -sz/2, -sz/2, sz, sz);
    }
    g.globalAlpha = 1;
  }

  let imgs = [], seen = false, running = false, last = performance.now();
  function frame(now){
    if (!seen){ running = false; return; }
    const dt = Math.min(0.033, (now - last)/1000); last = now;
    if (layout()){ seed(); awake = true; }
    if (awake && dt > 0){ awake = step(dt); draw(); }
    if (awake || f){ requestAnimationFrame(frame); } else { running = false; }
  }
  addEventListener('resize', () => wake(), {passive: true});
  const load = u => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('petals.js: cannot load ' + u)); im.src = u; });
  return Promise.all(petals.map(load)).then(list => {
    imgs = list;
    new IntersectionObserver(es => {
      seen = es[0].isIntersecting;
      if (seen) wake();
    }).observe(cv);
  });
}
