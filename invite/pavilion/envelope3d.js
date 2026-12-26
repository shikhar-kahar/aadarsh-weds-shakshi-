/* The gifts section's envelope in real 3D (his wish, from the sketch skica_omotnica_3d.webp): folded ivory paper built
   as geometry and lit by a real light, so an opened flap leaves nothing painted behind (a flat painting cut into pocket
   and flap kept the closed flap's painted shadow and gold edge on the pocket once it opened, his eyes).
   The back panel, the two side flaps and the bottom flap overlap with paper thickness; the top flap, edged in gold
   with a blush striped liner inside, turns on its hinge; the rose wax seal (kit/seal_0.webp) holds it shut. A tap
   cracks the seal (its halves and a few wax crumbs tumble away), the flap swings open on a spring with its shadow
   moving across the paper, and the card (kit/card_0.webp with the details written on it) slides up out of the pocket
   and rises over the text above; a button printed on it copies the IBAN. A second tap puts it back and closes the flap. The
   envelope leans a little with the phone's tilt, so the gold edge catches the light.

   envelope3d(holder, {seal, card, paper, copy, copied})
     holder  the block the envelope sits in (its width); its content (the bank details: the first line is the title,
             the rest are lines on the card; the IBAN is found after "IBAN") is written onto the card
     seal, card, paper  the wax seal, the card's paper, a painting of ivory paper to take the envelope's texture from
     copy, copied       the button's words, in the page's language
   The canvas covers the holder and reaches above it by one envelope's height, for the card to rise into; it takes
   only taps on the envelope or the card (others pass to the page). It draws only while something moves. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export async function envelope3d(holder, {seal, card, paper, copy: copyText = 'Send Blessing', copied = 'Opening...', whatsappUrl = ''}){
  const lines = [...holder.querySelectorAll('p')].map(p => p.textContent.trim());
  const iban = (lines.join(' ').match(/IBAN\s*([A-Z]{2}[0-9A-Z ]{10,40})/) || [])[1]?.trim() || '';
  holder.innerHTML = '<canvas class="env3d"></canvas>';
  const canvas = holder.querySelector('canvas');

  const load = u => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('envelope3d: cannot load ' + u)); im.src = u; });
  const [sealImg, cardImg, paperImg] = await Promise.all([seal, card, paper].map(load));
  await Promise.race([Promise.all([document.fonts.load('40px "Pinyon Script"'), document.fonts.load('20px "Cormorant Garamond"')]), new Promise(r => setTimeout(r, 800))]);

  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'high-performance'});
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;   // PCF takes a blur radius (PCFSoft ignores it and drew a hard grey band)
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8ccb8, 1.85));   // three.js lights divide by pi: these read as daylight on ivory
  // low from the upper left, so the folds show
  const key = new THREE.DirectionalLight(0xfffaf2, 3.4); key.position.set(-3, 3.5, 2.6); key.castShadow = true;
  key.shadow.mapSize.set(512, 512); key.shadow.radius = 3; key.shadow.blurSamples = 4; key.shadow.intensity = 0.5; key.shadow.bias = -0.001; key.shadow.normalBias = 0.012;   // without the normal bias the paper showed fine stripes (shadow acne)
  Object.assign(key.shadow.camera, {left: -2.2, right: 2.2, top: 3, bottom: -2, near: 0.5, far: 12}); key.shadow.camera.updateProjectionMatrix(); scene.add(key);

  // the paper: a clean flat stretch of the painted envelope, tiled
  const W = 2.8, H = 1.95, T = 0.006;
  const paperTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.drawImage(paperImg, paperImg.width*0.42, paperImg.height*0.78, paperImg.width*0.16, paperImg.height*0.1, 0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(0.9, 0.9); return t; })();
  const paperMat = (shade = 1) => new THREE.MeshStandardMaterial({map: paperTex, color: new THREE.Color(shade, shade*0.995, shade*1.05), roughness: 0.92, metalness: 0});
  const linerTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#f3dcd5'); gr.addColorStop(1, '#e8c5bc'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(176,120,110,.28)'; g.lineWidth = 2; for (let i = -128; i < 256; i += 12){ g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; })();
  // gold with no room to reflect reads olive when metallic: mostly its own warm glow, a little metal for the glint
  const gold = new THREE.MeshStandardMaterial({color: 0xe8c77e, emissive: 0xc79a45, emissiveIntensity: 0.55, metalness: 0.35, roughness: 0.3});

  const env = new THREE.Group(); scene.add(env);
  const slab = (pts, mat, z, round = 0) => {
    const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {depth: T, bevelEnabled: false, curveSegments: 6});
    const m = new THREE.Mesh(geo, mat); m.position.z = z; m.castShadow = true; m.receiveShadow = true; return m;
  };
  // a triangle whose point is rounded, as a folded paper flap's is
  const flapPts = (a, b, tip, r) => {
    const out = [a];
    const toA = new THREE.Vector2(a[0] - tip[0], a[1] - tip[1]).normalize(), toB = new THREE.Vector2(b[0] - tip[0], b[1] - tip[1]).normalize();
    const p1 = [tip[0] + toB.x*r, tip[1] + toB.y*r], p2 = [tip[0] + toA.x*r, tip[1] + toA.y*r];
    out.push(b, p1);
    for (let i = 1; i < 6; i++){ const t = i/6, u = 1 - t; out.push([u*u*p1[0] + 2*u*t*tip[0] + t*t*p2[0], u*u*p1[1] + 2*u*t*tip[1] + t*t*p2[1]]); }
    out.push(p2); return out;
  };
  const back = slab([[-W/2, -H/2], [W/2, -H/2], [W/2, H/2], [-W/2, H/2]], paperMat(0.9), 0); env.add(back);
  // the folded flaps bulge a little off the back from their folds (perfectly flat, they all took the same light and
  // the envelope read as one beige card): each turns on its fold, the bottom one over the sides, so the light grades
  // across them and their edges cast thin shadows
  const fold = (mesh, px, py, rx, ry) => { const g = new THREE.Group(); g.position.set(px, py, 0); mesh.position.x -= px; mesh.position.y -= py; g.add(mesh); g.rotation.set(rx, ry, 0); env.add(g); };
  fold(slab(flapPts([-W/2, H/2], [-W/2, -H/2], [-0.06, -0.02], 0.12), paperMat(0.97), T*3), -W/2, 0, 0, -0.045);
  fold(slab(flapPts([W/2, -H/2], [W/2, H/2], [0.06, -0.02], 0.12), paperMat(0.97), T*3), W/2, 0, 0, 0.045);
  fold(slab(flapPts([-W/2, -H/2], [W/2, -H/2], [0, 0.16], 0.18), paperMat(1.03), T*5), 0, -H/2, 0.06, 0);

  // the top flap on its hinge: paper outside, liner inside, a gold edge along its two slanted sides
  const hinge = new THREE.Group(); hinge.position.set(0, H/2, T*7); env.add(hinge);
  const tp = flapPts([W/2, 0], [-W/2, 0], [0, -H*0.62], 0.16);
  const flapFront = slab(tp, paperMat(1.03), 0); hinge.add(flapFront);
  // the liner faces away from the light as the flap opens; its own glow keeps it blush, not brown
  const linerMat = new THREE.MeshStandardMaterial({map: linerTex, emissiveMap: linerTex, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.9, side: THREE.BackSide});
  const liner = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(tp[0][0], tp[0][1]); tp.slice(1).forEach(p => s.lineTo(p[0], p[1])); return s; })()), linerMat);
  liner.position.z = -0.0005; hinge.add(liner);
  const edge = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tp.slice(1).concat([tp[0]]).map(p => new THREE.Vector3(p[0]*0.985, p[1]*0.985 - 0.012, T + 0.002))), 80, 0.009, 6, false), gold);
  hinge.add(edge);

  // the card, its details written on its paper
  const CW = W*0.84, CH = H*0.86;
  // the copy button is printed on the card itself, so it goes in and out of the envelope with it (a button laid over
  // the page floated outside the card while it moved, his eyes); BTN is its box in the card's uv
  const BTN = {u0: 0.20, u1: 0.80, v0: 0.14, v1: 0.27};
  const cardCanvas = document.createElement('canvas');
  function drawCard(label){ const c = cardCanvas; c.width = 1536; c.height = Math.round(1536*CH/CW); const g = c.getContext('2d');
    g.drawImage(cardImg, 0, 0, c.width, c.height); g.textAlign = 'center';
    g.lineJoin = 'round';
    // Script heading with subtle stroke so hairlines never fade on mobile
    g.font = `400 ${c.height*0.165}px "Pinyon Script", Georgia, serif`;
    g.strokeStyle = '#1f110d'; g.lineWidth = 2.6; g.fillStyle = '#1f110d';
    g.strokeText(lines[0] || '', c.width/2, c.height*0.295);
    g.fillText(lines[0] || '', c.width/2, c.height*0.295);
    // Crisp bold serif body text with matching ink stroke
    g.font = `700 ${c.height*0.072}px Georgia, "Cormorant Garamond", serif`;
    g.strokeStyle = '#22140f'; g.lineWidth = 0.8; g.fillStyle = '#22140f';
    lines.slice(1).forEach((l, i) => {
      const y = c.height*(0.46 + i*0.118);
      g.strokeText(l, c.width/2, y);
      g.fillText(l, c.width/2, y);
    });
    const bx = BTN.u0*c.width, bw = (BTN.u1 - BTN.u0)*c.width, by = (1 - BTN.v1)*c.height, bh = (BTN.v1 - BTN.v0)*c.height;
    g.fillStyle = '#7a5620'; g.beginPath(); g.roundRect(bx, by, bw, bh, bh/2); g.fill();
    g.strokeStyle = '#52360f'; g.lineWidth = 3; g.beginPath(); g.roundRect(bx, by, bw, bh, bh/2); g.stroke();
    g.fillStyle = '#ffffff'; g.font = `700 ${bh*0.37}px system-ui, -apple-system, sans-serif`; g.letterSpacing = `${bh*0.05}px`; g.textBaseline = 'middle';
    g.fillText(label.toUpperCase(), c.width/2, by + bh/2 + 2); g.letterSpacing = '0px'; g.textBaseline = 'alphabetic';
  }
  drawCard(copyText);
  const cardTex = new THREE.CanvasTexture(cardCanvas);
  cardTex.colorSpace = THREE.SRGBColorSpace;
  cardTex.generateMipmaps = false;
  cardTex.minFilter = THREE.LinearFilter;
  cardTex.magFilter = THREE.LinearFilter;
  cardTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 16);
  // the card keeps its paper's own brightness (lit only, it went beige), the light adds its shading
  const cardMesh = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshStandardMaterial({map: cardTex, emissiveMap: cardTex, emissive: 0xffffff, emissiveIntensity: 0.28, roughness: 0.9, transparent: true, alphaTest: 0.05}));
  cardMesh.position.set(0, -0.02, T*2); cardMesh.castShadow = true; cardMesh.receiveShadow = true; env.add(cardMesh);

  // the seal at the flap's point, and its two halves for the crack
  const sealTex = new THREE.Texture(sealImg); sealTex.colorSpace = THREE.SRGBColorSpace; sealTex.needsUpdate = true;
  const SS = 0.58;
  const sealMesh = new THREE.Mesh(new THREE.PlaneGeometry(SS, SS), new THREE.MeshStandardMaterial({map: sealTex, transparent: true, alphaTest: 0.1, roughness: 0.5}));
  sealMesh.position.set(0, -H*0.62 + 0.06, T + 0.02); sealMesh.castShadow = true; hinge.add(sealMesh);
  const halves = [-1, 1].map(s => {
    const geo = new THREE.PlaneGeometry(SS/2, SS);
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, s < 0 ? uv.getX(i)*0.5 : 0.5 + uv.getX(i)*0.5);
    const m = new THREE.Mesh(geo, sealMesh.material); m.visible = false; env.add(m); return {m, s};
  });

  // layout: the canvas covers the holder and one envelope height above it
  let Wc = 0, Hc = 0;
  function size(){
    const w = holder.clientWidth, h = holder.clientHeight*2.05;
    if (w === Wc && h === Hc) return;
    Wc = w; Hc = h; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5)); renderer.setSize(w, h, false);
    camera.aspect = w/h; camera.updateProjectionMatrix();
    // the envelope fills the width in the lower half; the upper half is room for the card
    const dist = (W*1.08/2)/Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/camera.aspect;
    camera.position.set(0, H*0.55 - 0.35, dist); camera.lookAt(0, H*0.55, 0);
  }

  // the phone's tilt leans the envelope a little (Wisteria's direction from beta and gamma)
  let roll = 0, lean = 0;
  addEventListener('deviceorientation', e => {
    if (e.gamma == null) return;
    const b = e.beta*Math.PI/180, gm = e.gamma*Math.PI/180, x = Math.cos(b)*Math.sin(gm), y = Math.sin(b), m = Math.hypot(x, y);
    roll = Math.max(-0.5, Math.min(0.5, Math.atan2(x, y)*Math.min(1, Math.max(0, (m - 0.25)/0.3))));
    if (Math.abs(roll - lean) > 0.01) wake();
  });

  let open = false, sealed = true, ang = 0.1, va = 0, rise = 0, vr = 0, bits = [];
  function crack(){
    sealed = false; sealMesh.visible = false;
    const p = new THREE.Vector3(); sealMesh.getWorldPosition(p); env.worldToLocal(p);
    for (const h of halves){ h.m.visible = true; h.m.position.set(p.x + h.s*SS/4, p.y, p.z + 0.02); bits.push({m: h.m, v: new THREE.Vector3(h.s*(0.9 + Math.random()*0.5), 1.2 + Math.random()*0.4, 0.8), w: new THREE.Vector3(Math.random(), Math.random(), h.s*3)}); }
    const crumb = new THREE.MeshStandardMaterial({color: 0xd99aa0, roughness: 0.5});
    for (let i = 0; i < 10; i++){ const m = new THREE.Mesh(new THREE.SphereGeometry(0.018 + Math.random()*0.015, 6, 5), crumb); m.position.set(p.x, p.y, p.z + 0.03); env.add(m);
      bits.push({m, v: new THREE.Vector3((Math.random() - 0.5)*2.2, 0.6 + Math.random()*1.4, Math.random()*0.8), w: new THREE.Vector3(), crumb: true}); }
  }
  function toggle(){ if (sealed) crack(); open = !open; holder.classList.add('opened'); wake(); }
  // taps: only on the envelope or the card; anything else goes on to the page
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left)/r.width*2 - 1, -((e.clientY - r.top)/r.height*2 - 1));
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects([back, cardMesh, flapFront, sealMesh], false)[0];
    if (!hit) return;
    // the printed button sends a blessing on WhatsApp once the card is out; anywhere else opens/closes the envelope
    if (hit.object === cardMesh && open && rise > CH*0.9 && hit.uv.x > BTN.u0 && hit.uv.x < BTN.u1 && hit.uv.y > BTN.v0 && hit.uv.y < BTN.v1){
      if (whatsappUrl) {
        drawCard(copied); cardTex.needsUpdate = true; wake();
        window.open(whatsappUrl, '_blank', 'noopener');
        setTimeout(() => { drawCard(copyText); cardTex.needsUpdate = true; wake(); }, 1600);
        return;
      }
      navigator.clipboard?.writeText(iban.replace(/\s+/g, '')).then(() => {
        drawCard(copied); cardTex.needsUpdate = true; wake();
        setTimeout(() => { drawCard(copyText); cardTex.needsUpdate = true; wake(); }, 1600); });
      return;
    }
    toggle();
  });

  let running = false, seen = false, last = 0;
  function wake(){ if (seen && !running){ running = true; last = performance.now(); requestAnimationFrame(frame); } }
  function frame(now){
    const dt = Math.min(0.033, (now - last)/1000); last = now;
    size();
    // the flap: a spring to almost flat open (a little past upright, behind the card) or shut; the card waits for it
    const ta = open ? 1.06*Math.PI : 0.1;     // shut, the flap still lifts a hair off the paper
    va += ((ta - ang)*38 - va*7.5)*dt; ang += va*dt;
    const tr = open && ang > 2.9 ? CH*1.04 + 0.05 : 0;   // only once the flap lies back: rising past it standing, the card cut through it     // all the way out, its bottom above the envelope
    vr += ((tr - rise)*30 - vr*10.5)*dt; rise += vr*dt;   // critically damped: the card slides out and stops, no bounce
    if (!open && rise > 0.03){ ang = Math.max(ang, 3.0); va = Math.max(va, 0); }   // closing: the card goes in first
    hinge.rotation.x = -ang;
    // past upright the flap's fold steps back behind the card's plane: hinged on the front, its foot stood in front of
    // the rising card and cut through it (his eyes); shut, it lies over the front flaps as before
    const back = Math.min(1, Math.max(0, (ang - 1.2)/0.6));
    hinge.position.z = T*7 - 0.07*back*back*(3 - 2*back);
    cardMesh.position.y = -0.02 + rise;
    // the card stays in its pocket's plane the whole way (jumping to the front part way out made it pop over the flaps)
    lean += (roll - lean)*Math.min(1, dt*3);
    env.rotation.set(-0.05 + Math.abs(lean)*0.05, lean*0.35, 0);
    let falling = false;
    for (const b of bits){ if (!b.m.visible) continue; b.v.y -= 4.5*dt; b.m.position.addScaledVector(b.v, dt); b.m.rotation.x += b.w.x*dt; b.m.rotation.y += b.w.y*dt; b.m.rotation.z += b.w.z*dt;
      if (b.m.position.y < -H*1.6) b.m.visible = false; else falling = true; }
    renderer.render(scene, camera);
    const busy = Math.abs(ta - ang) > 0.002 || Math.abs(va) > 0.002 || Math.abs(tr - rise) > 0.001 || Math.abs(vr) > 0.002 || falling || Math.abs(roll - lean) > 0.003;
    if (busy && seen) requestAnimationFrame(frame); else running = false;
  }
  hinge.rotation.x = -ang;
  new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen){ size(); renderer.render(scene, camera); wake(); } }).observe(holder);
  size(); renderer.render(scene, camera);
}
