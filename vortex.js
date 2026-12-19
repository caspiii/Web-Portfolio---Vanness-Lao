// Featured pieces in 3D: the posters hang on a spiral around a tunnel lit from the far end.
// Scrolling flies the camera down the tunnel and turns the spiral, so each piece comes to rest
// in front of you before the next one swings in. Needs three.js from the CDN; if it can't load,
// the plain grid that app.js fills stays on screen.

const section = document.querySelector('#featured');
const canvas = section.querySelector('.vx-canvas');
const caption = section.querySelector('.vx-caption');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const { featured: items, open } = window.portfolio;
const N = items.length;
section.style.setProperty('--n', N);

const SPACE = {
  gap: 6,        // distance between pieces along the tunnel
  radius: 1.7,   // spiral radius
  turn: 1.15,    // how far the spiral turns per piece, in radians
  fov: 38,
};

const showPlain = () => section.classList.add('is-plain');
const tooSlow = setTimeout(showPlain, 8000);
try {
  const [THREE, { RoomEnvironment }] = await Promise.all([
    import('three'),
    import('three/addons/environments/RoomEnvironment.js'),
  ]);
  await start(THREE, RoomEnvironment);
  section.classList.remove('is-plain');
} catch (error) {
  console.warn('Featured pieces: showing the plain grid because 3D could not start.', error);
  showPlain();
} finally {
  clearTimeout(tooSlow);
}

async function start(THREE, RoomEnvironment) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; // keeps the artwork's own colours
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#101010');
  scene.fog = new THREE.FogExp2('#101010', 0.052);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;

  const camera = new THREE.PerspectiveCamera(SPACE.fov, 1, 0.1, 90);
  const tan = Math.tan(THREE.MathUtils.degToRad(SPACE.fov / 2));
  const end = -(N - 1) * SPACE.gap;

  // the light at the end of the tunnel: a violet source and its glow
  const glowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.12, 'rgba(225,190,255,.85)');
    grad.addColorStop(0.4, 'rgba(140,60,255,.25)');
    grad.addColorStop(1, 'rgba(115,0,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: 0.9 }));
  glow.scale.setScalar(9);
  glow.position.set(0, 0, end - 9);
  scene.add(glow);
  const far = new THREE.PointLight('#a35bff', 60, 40, 1.6);
  scene.add(far);

  // a soft key light that rides with the camera, up and to the left
  const key = new THREE.SpotLight('#fff4f0', 40, 18, 0.6, 0.8, 1.4);
  scene.add(key, key.target);
  scene.add(new THREE.HemisphereLight('#b89cff', '#0b0610', 0.35));

  // tunnel rings and drifting dust give the space depth
  const rings = new THREE.Group();
  const ringGeo = new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: 129 }, (_, i) => {
      const a = (i / 128) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * 3.4, Math.sin(a) * 3.4, 0);
    }),
  );
  const ringMat = new THREE.LineBasicMaterial({ color: '#7a3cff', transparent: true, opacity: 0.22 });
  for (let z = 6; z > end - 14; z -= SPACE.gap / 2) {
    const ring = new THREE.Line(ringGeo, ringMat);
    ring.position.z = z;
    rings.add(ring);
  }
  scene.add(rings);

  const dustCount = innerWidth < 700 ? 500 : 1100;
  const dust = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.6 + Math.random() * 3.2;
    dust.set([Math.cos(a) * r, Math.sin(a) * r, 8 - Math.random() * (-end + 24)], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3));
  const motes = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#d9bcff', map: glowTex, size: 0.07, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(motes);

  // the posters: thin slabs with the artwork on the front, placed on the spiral
  const loader = new THREE.TextureLoader();
  const textures = await Promise.all(items.map((it) => loader.loadAsync(`assets/img/3d/${it.file}.webp`)));
  const spiral = new THREE.Group();
  scene.add(spiral);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const posters = items.map((item, i) => {
    const tex = textures[i];
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    const ratio = tex.image.width / tex.image.height;
    let h = 2.2;
    let w = h * ratio;
    if (w > 3.1) { w = 3.1; h = w / ratio; }
    // the artwork glows a little on its own, so it reads true to colour; the lights add sheen and shading
    const face = new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.55, roughness: 0.38 + (i % 3) * 0.09, metalness: 0.04, transparent: true });
    const edge = new THREE.MeshStandardMaterial({ color: '#1d1528', roughness: 0.3, metalness: 0.7, transparent: true });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.07), [edge, edge, edge, edge, face, edge]);
    mesh.rotation.y = -0.14;
    mesh.userData.index = i;
    const angle = i * SPACE.turn;
    const holder = new THREE.Group();
    holder.position.set(Math.cos(angle) * SPACE.radius, Math.sin(angle) * SPACE.radius, -i * SPACE.gap);
    holder.rotation.z = angle; // upright when the spiral turns it to the front
    holder.add(mesh);
    spiral.add(holder);
    return { mesh, holder, w, h, mats: [face, edge], lift: 0 };
  });

  // where the piece in focus sits on screen: desktop keeps the left side free for its caption
  const layout = () => (innerWidth / innerHeight < 0.95 || innerWidth < 760
    ? { fillH: 0.4, fillW: 0.8, x: 0.5, y: 0.47 }
    : { fillH: 0.6, fillW: 0.44, x: 0.66, y: 0.52 });
  let L = layout();

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    L = layout();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  // camera shot for piece i: the distance that frames it, and the offset that places it
  function shot(i) {
    const p = posters[i];
    const viewH = (d) => 2 * d * tan;
    const d = Math.max(p.h / (L.fillH * 2 * tan), p.w / (L.fillW * 2 * tan * camera.aspect));
    return {
      d,
      x: SPACE.radius - (L.x - 0.5) * viewH(d) * camera.aspect,
      y: (L.y - 0.5) * viewH(d),
    };
  }

  // pointer: a few degrees of parallax, and the piece under the cursor lifts
  const pointer = new THREE.Vector2(0, 0);
  const aim = new THREE.Vector2(0, 0);
  const ray = new THREE.Raycaster();
  let hovered = null;
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(posters.map((p) => p.mesh))[0];
    hovered = hit && hit.object.material[4].opacity > 0.5 ? hit.object.userData.index : null;
    canvas.classList.toggle('hot', hovered !== null);
  });
  canvas.addEventListener('pointerleave', () => { pointer.set(0, 0); hovered = null; canvas.classList.remove('hot'); });
  canvas.addEventListener('click', () => { if (hovered !== null) open(hovered); });

  // caption follows the piece in focus
  let shown = -1;
  const setCaption = (i) => {
    if (i === shown) return;
    shown = i;
    caption.querySelector('.vx-count').textContent = `${i + 1} of ${N}`;
    caption.querySelector('.vx-name').textContent = items[i].title;
    caption.querySelector('.vx-note').textContent = items[i].note;
    caption.classList.remove('wipe');
    void caption.offsetWidth;
    caption.classList.add('wipe');
  };
  caption.querySelector('.vx-open').onclick = () => open(shown);

  // scroll drives the journey; each piece holds still for a moment before the next swings in
  const hold = (b) => {
    const k = Math.min(N - 1, Math.floor(b));
    const f = b - k;
    const t = THREE.MathUtils.smoothstep(f, 0.22, 0.78);
    return k + t;
  };
  const lerpShot = (b) => {
    const k = Math.min(N - 2, Math.floor(b));
    const a = shot(k);
    const c = shot(k + 1);
    const t = b - k;
    return { d: a.d + (c.d - a.d) * t, x: a.x + (c.x - a.x) * t, y: a.y + (c.y - a.y) * t };
  };

  let progress = 0;
  let last = 0;
  let visible = false;
  let running = false;
  let fresh = true;

  function frame(now) {
    if (!visible) { running = false; return; }
    const r = section.getBoundingClientRect();
    const target = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (reduced.matches) progress = Math.round(target * (N - 1)) / (N - 1);
    else if (fresh) progress = target;
    else progress += (target - progress) * (1 - Math.exp(-6 * dt));
    fresh = false;

    const b = hold(progress * (N - 1));
    const s = lerpShot(b);
    const z = -b * SPACE.gap;

    // the spiral turns so the piece in focus is always on the same side
    spiral.rotation.z = -b * SPACE.turn;

    if (!reduced.matches) aim.lerp(pointer, 1 - Math.exp(-4 * dt));
    else aim.set(0, 0);
    camera.position.set(s.x + aim.x * 0.22, s.y + aim.y * 0.14, z + s.d);
    camera.lookAt(s.x + aim.x * 0.08, s.y + aim.y * 0.05, z - 12);

    key.position.set(camera.position.x - 3, camera.position.y + 3, camera.position.z + 1);
    key.target.position.set(SPACE.radius, 0, z);
    far.position.set(0, 0, Math.max(end - 4, z - SPACE.gap * 1.6));

    // pieces fade out as they pass the camera, and the hovered one lifts toward you
    posters.forEach((p, i) => {
      const gap = camera.position.z - (-i * SPACE.gap);
      const fade = THREE.MathUtils.clamp((gap - 2.2) / 2.4, 0, 1);
      p.mats.forEach((m) => { m.opacity = fade; });
      p.mesh.visible = fade > 0.01;
      const lift = hovered === i && !reduced.matches ? 0.18 : 0;
      p.lift += (lift - p.lift) * (1 - Math.exp(-10 * dt));
      p.mesh.position.z = p.lift;
    });
    motes.rotation.z += dt * 0.02;

    setCaption(Math.round(b));
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !running) {
      running = fresh = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }
  }).observe(section);
}
