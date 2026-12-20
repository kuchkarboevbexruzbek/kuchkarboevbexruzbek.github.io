// Live Three.js scenes for the three service cards. Falls back to the CSS demos if WebGL is unavailable.
import * as THREE from '/vendor/three.module.min.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = {deep: 0x15482a, green: 0x0b7a4b, mint: 0xb9e3c8, cream: 0xfffaf0, yellow: 0xffd23c, sand: 0xe9d9b8, wood: 0x8a5a36, skin: 0xf0c9a2, night: 0x0c3a28};

function envMap(renderer) {
  // A tiny studio: soft walls and three light panels give the physical materials something to reflect.
  const room = new THREE.Scene();
  const box = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10), new THREE.MeshBasicMaterial({color: 0x9aa79c, side: THREE.BackSide}));
  room.add(box);
  [[0, 4.9, 0, 6, 6, 4], [-4.9, 1, 2, 4, 3, 2.2], [4.9, 0, -2, 3, 4, 1.4]].forEach(([x, y, z, w, h, k]) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(k, k, k * 0.96)}));
    p.position.set(x, y, z); p.lookAt(0, 0, 0); room.add(p);
  });
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(room, 0.03).texture;
  pm.dispose();
  return tex;
}

function rounded(w, h, r, depth, bevel = 0.04) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 10});
  g.translate(0, 0, -depth / 2);
  return g;
}

const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({color, roughness: 0.42, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.25, ...o});

function shadowCatcher(y, size = 14, opacity = 0.2) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShadowMaterial({opacity}));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true;
  return m;
}

function keyLight(scene, pos, size = 6) {
  const l = new THREE.DirectionalLight(0xfff4e0, 2.6);
  l.position.set(...pos); l.castShadow = true;
  l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 6; l.shadow.bias = -0.0004;
  Object.assign(l.shadow.camera, {left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 30});
  scene.add(l, new THREE.HemisphereLight(0xfffdf5, 0x5f7f64, 0.9));
  return l;
}

/* ---------- 01: a floating browser window ---------- */
function webScene(demo) {
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50); cam.position.set(0, 0.5, 8.3);
  keyLight(scene, [3, 6, 5]);
  scene.add(shadowCatcher(-1.75, 14, 0.16));
  const rig = new THREE.Group(); scene.add(rig);

  const frame = new THREE.Mesh(rounded(5.0, 3.2, 0.22, 0.16, 0.05), phys(C.deep, {roughness: 0.3, metalness: 0.2}));
  frame.castShadow = true; rig.add(frame);
  const cv = document.createElement('canvas'); cv.width = 1000; cv.height = 620;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.78, 2.96), new THREE.MeshBasicMaterial({map: tex, toneMapped: false}));
  screen.position.z = 0.135; rig.add(screen);

  const label = () => {
    const s = demo.querySelector('.fake-browser strong');
    const lines = (s ? s.innerHTML.split(/<br\s*\/?>/i).map(h => h.replace(/<[^>]+>/g, '').trim()).filter(Boolean) : []);
    return [lines[0] || 'SALOM,', lines.slice(1).join(' ') || 'MOTION.'];
  };
  let lines = label(), load = 0;
  const draw = () => {
    const g = cv.getContext('2d');
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 1000, 620);
    g.fillStyle = '#e8f3ea'; g.fillRect(0, 0, 1000, 70);
    ['#0b7a4b', '#ffd23c', '#b9e3c8'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(42 + i * 34, 35, 11, 0, 7); g.fill(); });
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(190, 18, 520, 34, 17); g.fill();
    g.fillStyle = '#6f9a7a'; g.font = '500 20px "DM Sans", sans-serif'; g.fillText('bexruzbek / motion', 215, 42);
    g.fillStyle = '#ffd23c'; g.fillRect(0, 68, 1000 * load, 6);
    let fs = 170; g.font = fs + 'px Anton, Impact, sans-serif';
    const widest = Math.max(...lines.map(l => g.measureText(l).width)); if (widest > 860) { fs = Math.floor(fs * 860 / widest); g.font = fs + 'px Anton, Impact, sans-serif'; }
    g.fillStyle = '#15482a'; g.fillText(lines[0], 60, 110 + fs);
    g.fillStyle = '#0b9a55'; g.fillText(lines[1], 60, 110 + fs * 2);
    g.fillStyle = '#d7ecdd'; g.beginPath(); g.roundRect(60, 500, 260, 56, 28); g.fill();
    g.fillStyle = '#15482a'; g.font = '600 24px "DM Sans", sans-serif'; g.fillText('SCROLL ↓', 120, 537);
    tex.needsUpdate = true;
  };
  document.fonts?.ready.then(draw); draw();
  new MutationObserver(() => { lines = label(); draw(); }).observe(demo, {subtree: true, characterData: true, childList: true});

  // Floating UI pieces in front of and behind the window give it depth.
  const chip = (w, h, color, x, y, z) => { const m = new THREE.Mesh(rounded(w, h, Math.min(w, h) / 2.2, 0.12, 0.04), phys(color)); m.position.set(x, y, z); m.castShadow = true; rig.add(m); return m; };
  const chips = [chip(1.3, 0.42, C.yellow, 2.35, 1.55, 0.7), chip(0.9, 0.9, C.mint, -2.55, -1.15, 0.55), chip(1.6, 0.36, C.cream, -1.9, 1.85, -0.6)];
  const arrow = new THREE.Shape(); [[0, 0], [0, -1], [0.27, -0.75], [0.5, -1.2], [0.66, -1.12], [0.44, -0.68], [0.8, -0.66]].forEach(([x, y], i) => i ? arrow.lineTo(x, y) : arrow.moveTo(x, y));
  const cursor = new THREE.Mesh(new THREE.ExtrudeGeometry(arrow, {depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3}), phys(C.deep, {roughness: 0.25}));
  cursor.castShadow = true; cursor.scale.setScalar(0.75); rig.add(cursor);

  return {scene, cam, rig, update(t, px, py) {
    load = (t * 0.28) % 1.15; if (load > 1) load = 1; if (!reduce) draw();
    rig.rotation.y = -0.2 + px * 0.35 + Math.sin(t * 0.6) * 0.06;
    rig.rotation.x = 0.08 - py * 0.2;
    rig.position.y = Math.sin(t * 1.1) * 0.08;
    chips.forEach((c, i) => { c.position.y += Math.sin(t * 1.4 + i * 2) * 0.002; c.rotation.z = Math.sin(t * 0.9 + i) * 0.12; });
    cursor.position.set(1.2 + Math.sin(t * 0.8) * 0.9, -0.35 + Math.cos(t * 1.1) * 0.5, 0.75);
  }};
}

/* ---------- 02: a lit diorama — scene, character, light ---------- */
function videoScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.night); scene.fog = new THREE.Fog(C.night, 9, 18);
  const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  const moonLight = new THREE.DirectionalLight(0xbfe6ff, 1.1); moonLight.position.set(-4, 7, 3); moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(1024, 1024); moonLight.shadow.radius = 5;
  Object.assign(moonLight.shadow.camera, {left: -5, right: 5, top: 5, bottom: -5});
  scene.add(moonLight, new THREE.HemisphereLight(0x9fd3b8, 0x0a2a1c, 0.55));
  const rig = new THREE.Group(); scene.add(rig);

  const ground = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.75, 0.35, 64), phys(0x2f7a4a, {roughness: 0.9, clearcoat: 0}));
  ground.position.y = -0.18; ground.receiveShadow = true; rig.add(ground);
  const path = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.35, 64), new THREE.MeshStandardMaterial({color: C.sand, roughness: 1}));
  path.rotation.x = -Math.PI / 2; path.position.y = 0.002; path.receiveShadow = true; rig.add(path);

  const house = new THREE.Group(); rig.add(house); house.position.set(-0.55, 0, -0.5); house.rotation.y = 0.35;
  const walls = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 1.2), phys(C.cream, {roughness: 0.7, clearcoat: 0}));
  walls.position.y = 0.53; walls.castShadow = walls.receiveShadow = true; house.add(walls);
  const roofShape = new THREE.Shape(); roofShape.moveTo(-0.9, 0); roofShape.lineTo(0.9, 0); roofShape.lineTo(0, 0.72); roofShape.lineTo(-0.9, 0);
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape, {depth: 1.4, bevelEnabled: false}), phys(C.green, {roughness: 0.5}));
  roof.position.set(0, 1.05, -0.7); roof.castShadow = true; house.add(roof);
  const glow = new THREE.MeshStandardMaterial({color: 0xffe08a, emissive: 0xffc23c, emissiveIntensity: 2.2});
  [[-0.38, 0.62], [0.38, 0.62]].forEach(([x, y]) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), glow); w.position.set(x, y, 0.605); house.add(w); });
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.5), new THREE.MeshStandardMaterial({color: C.wood, roughness: 0.8}));
  door.position.set(0, 0.25, 0.605); house.add(door);
  const warm = new THREE.PointLight(0xffb84d, 6, 4, 1.6); warm.position.set(0, 0.6, 1.0); house.add(warm);

  const tree = (x, z, s) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); rig.add(g);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.6, 8), new THREE.MeshStandardMaterial({color: C.wood}));
    trunk.position.y = 0.3; trunk.castShadow = true; g.add(trunk);
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), phys(0x1f8f55, {roughness: 0.6, flatShading: true}));
    crown.position.y = 0.85; crown.castShadow = true; g.add(crown);
  };
  tree(1.25, -1.15, 1.1); tree(-2.2, 0.6, 0.85); tree(2.1, 0.9, 0.7);

  const person = new THREE.Group(); person.scale.setScalar(1.55); rig.add(person);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.32, 6, 16), phys(C.yellow));
  body.position.y = 0.38; body.castShadow = true; person.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), phys(C.skin, {clearcoat: 0.2}));
  head.position.y = 0.76; head.castShadow = true; person.add(head);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 20), phys(C.deep)); hat.position.y = 0.86; person.add(hat);

  const moon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), new THREE.MeshStandardMaterial({color: 0xfff2b0, emissive: 0xffe27a, emissiveIntensity: 1.4}));
  moon.position.set(2.6, 3.0, -3.2); scene.add(moon);
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({length: 240}, (_, i) => [(Math.sin(i * 12.9898) * 43758.5 % 1) * 16 - 8, 1.5 + (Math.sin(i * 78.233) * 12543.1 % 1 + 1) * 3, -6 - (i % 5)]).flat(), 3)), new THREE.PointsMaterial({color: 0xfff6d0, size: 0.035}));
  scene.add(stars);

  return {scene, cam, rig, update(t, px, py) {
    const a = t * 0.12 + px * 0.5;
    cam.position.set(Math.sin(a) * 6.5, 2.7 - py * 0.6, Math.cos(a) * 6.5); cam.lookAt(0, 0.45, 0);
    const w = t * 0.55; person.position.set(Math.sin(w) * 2.12, 0, Math.cos(w) * 2.12); person.rotation.y = w + Math.PI / 2;
    body.position.y = 0.38 + Math.abs(Math.sin(t * 6)) * 0.035;
    warm.intensity = 5.5 + Math.sin(t * 7) * 0.4;
  }};
}

/* ---------- 03: an interactive gyroscope ---------- */
function shapeScene() {
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 0.5, 8.4);
  keyLight(scene, [-3, 7, 5], 5);
  scene.add(shadowCatcher(-2.05, 14, 0.18));
  const rig = new THREE.Group(); scene.add(rig);
  const ringMat = phys(C.green, {metalness: 0.35, roughness: 0.22, clearcoat: 1});
  const rings = [1.75, 1.45, 1.15].map((r, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.13, 32, 128), i === 1 ? phys(C.deep, {metalness: 0.4, roughness: 0.25, clearcoat: 1}) : ringMat); m.castShadow = true; rig.add(m); return m; });
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.78, 64, 48), new THREE.MeshPhysicalMaterial({color: 0xffffff, transmission: 1, thickness: 0.9, roughness: 0.05, ior: 1.45, clearcoat: 1}));
  glass.castShadow = true; rig.add(glass);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), new THREE.MeshStandardMaterial({color: C.yellow, emissive: 0xffb800, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.2}));
  rig.add(core);
  const dots = [0, 1, 2].map(i => { const d = new THREE.Mesh(new THREE.SphereGeometry(i ? 0.11 : 0.16, 24, 16), phys(i === 1 ? C.cream : C.yellow)); d.castShadow = true; rig.add(d); return d; });
  return {scene, cam, rig, update(t, px, py) {
    rig.rotation.y = px * 0.8; rig.rotation.x = -py * 0.6; rig.position.y = Math.sin(t * 1.2) * 0.08;
    rings[0].rotation.set(t * 0.55, t * 0.3, 0.3);
    rings[1].rotation.set(1.2 + t * 0.4, -t * 0.62, 0);
    rings[2].rotation.set(-0.4, 0.9 + t * 0.75, t * 0.35);
    core.rotation.set(t * 0.8, t * 1.1, 0);
    dots.forEach((d, i) => { const a = t * (0.9 - i * 0.18) + i * 2.1, r = 2.05 + i * 0.12; d.position.set(Math.cos(a) * r, Math.sin(a * 1.3) * 0.5, Math.sin(a) * r * 0.55); });
  }};
}

const BUILD = {web: webScene, video: videoScene, interactive: shapeScene};

function mount(card) {
  const demo = card.querySelector('.service-demo');
  if (!demo || demo.dataset.three) return;
  let renderer;
  const canvas = document.createElement('canvas');
  canvas.className = 'service-3d';
  try {
    renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'low-power'});
  } catch { return; }
  demo.dataset.three = '1';
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const kind = card.dataset.service;
  const s = BUILD[kind](demo);
  s.scene.environment = envMap(renderer);
  demo.prepend(canvas);
  card.classList.add('has-3d');

  let px = 0, py = 0, tx = 0, ty = 0, visible = false, raf = 0, last = performance.now(), time = 0;
  const resize = () => {
    const w = demo.clientWidth, h = demo.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); s.cam.aspect = w / h;
    // Keep the subject inside narrow cards.
    s.cam.zoom = Math.min(1, (w / h) / 1.55); s.cam.updateProjectionMatrix();
  };
  new ResizeObserver(() => { resize(); if (!raf) frame(performance.now(), true); }).observe(demo);
  card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; });
  card.addEventListener('pointerleave', () => { tx = ty = 0; });
  function frame(now, once) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduce) time += dt;
    px += (tx - px) * 0.06; py += (ty - py) * 0.06;
    s.update(time, px, py);
    renderer.render(s.scene, s.cam);
    raf = (!once && visible && !reduce) ? requestAnimationFrame(t => frame(t)) : 0;
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) { last = performance.now(); frame(last, reduce); }
  }, {rootMargin: '120px'}).observe(card);
  resize(); frame(performance.now(), true);
}

const start = () => document.querySelectorAll('.service[data-service]').forEach(mount);
if (document.readyState === 'complete') start(); else addEventListener('load', start);
