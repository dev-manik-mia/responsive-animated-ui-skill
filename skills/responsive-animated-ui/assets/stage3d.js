// Persistent 3D stage: one product on a fixed canvas that takes a new pose in every section.
// ES module for a bundler. Needs `npm i three`. See references/product.md.
//
//   const stage = createStage({ canvas, model, poses, onFrame });
//   <section data-pose="hero"> ... </section>
//   poses.hero = (p, narrow) => ({ x: .68, y: .5, h: .9, units: 3.6, rx: 0, ry: -.3, rz: 0, ...yours })
//
// x, y: screen position of the model's centre, 0 to 1. h: share of screen height that `units`
// model units fill. p: 0 to 1 while the section is pinned. Any other number you add is blended too.
import * as THREE from 'three';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, a[k] + ((b[k] ?? a[k]) - a[k]) * t]));

// Softboxes around the product. Metal shows its surroundings, so this is what makes it look real.
function studio(renderer) {
  const s = new THREE.Scene();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'varying vec3 p; void main(){ float h = normalize(p).y * .5 + .5; gl_FragColor = vec4(mix(vec3(.08,.085,.09), vec3(.85,.88,.92), smoothstep(.25,.95,h)), 1.); }',
  }));
  s.add(sky);
  const box = (w, h, power, x, y, z, tint = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(5, 12, 3, -9, 3, 6); box(1.2, 16, 0, -5, 0, 9); box(16, 1.6, 0, 0, 5, 9); box(2, 14, 4, 10, 1, 3); box(12, 3, 2.2, 0, 11, 2); box(9, 2, 1.2, 2, -8, 7, 0xffe6cc); box(3, 9, .05, 6, 0, 9); box(6, 6, 1.4, -4, 2, -10);
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(s, .02).texture; pm.dispose();
  return env;
}

export function createStage({ canvas, model, poses, onFrame }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, .1, 100), holder = new THREE.Group();
  camera.position.z = 20; scene.environment = studio(renderer); holder.add(model); scene.add(holder);
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-4, 6, 8); scene.add(key);
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const sections = [...document.querySelectorAll('[data-pose]')];
  let pose = null, W = 1, H = 1, last = 0;
  const user = { rx: 0, ry: 0, px: 0, py: 0 };

  const resize = () => { W = canvas.clientWidth; H = canvas.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); };

  // Hold each section's pose while it is on screen, blend in the gap between two sections.
  const target = () => {
    const y = scrollY, narrow = W / H < .85;
    const list = sections.map(el => { const top = el.getBoundingClientRect().top + y, run = Math.max(0, el.offsetHeight - innerHeight);
      return { a: top - innerHeight * .2, b: top + run + innerHeight * .2, pose: poses[el.dataset.pose](clamp((y - top) / (run || 1)), narrow) }; });
    for (let i = 0; i < list.length; i++) {
      const c = list[i], n = list[i + 1];
      if (!n || y <= c.b) return c.pose;
      if (y < n.a) return mix(c.pose, n.pose, smooth((y - c.b) / Math.max(1, n.a - c.b)));
    }
  };

  const draw = (t, snap) => {
    const to = target(), dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    pose = !pose || snap || still.matches ? to : mix(pose, to, 1 - Math.exp(-dt * 7));
    const viewH = 2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360);
    const s = Math.max(.0001, pose.h * viewH / pose.units), calm = still.matches, drift = calm ? 0 : Math.sin(t / 1400) * .03;
    holder.position.set((pose.x - .5) * viewH * camera.aspect, (.5 - pose.y) * viewH + drift * s, 0);
    holder.scale.setScalar(s);
    holder.rotation.set(pose.rx + user.rx + (calm ? 0 : user.py * .12), pose.ry + user.ry + (calm ? 0 : user.px * .18), pose.rz);
    onFrame?.(pose, t, { renderer, scene, key });
    renderer.render(scene, camera);
  };

  resize(); addEventListener('resize', () => { resize(); draw(performance.now(), true); });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { user.px = e.clientX / innerWidth - .5; user.py = e.clientY / innerHeight - .5; } }, { passive: true });
  renderer.setAnimationLoop(t => draw(t));

  return {
    renderer, scene, camera, holder, user,
    render: () => draw(performance.now(), true),
    // Picture of the model for cards: call once per variant after changing its materials.
    snapshot(size = 640, units = 3.3, rot = [0, -.25, 0]) {
      const keep = [holder.position.clone(), holder.scale.x, holder.rotation.clone(), camera.aspect];
      renderer.setPixelRatio(1); renderer.setSize(size, size, false); camera.aspect = 1; camera.updateProjectionMatrix();
      const viewH = 2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360);
      holder.position.set(0, 0, 0); holder.scale.setScalar(viewH / units); holder.rotation.set(...rot);
      renderer.render(scene, camera); const url = canvas.toDataURL('image/png');
      holder.position.copy(keep[0]); holder.scale.setScalar(keep[1]); holder.rotation.copy(keep[2]); camera.aspect = keep[3]; resize();
      return url;
    },
  };
}
