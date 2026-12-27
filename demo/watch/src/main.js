import { createStage } from '../../../skills/responsive-animated-ui/assets/stage3d.js';
import { buildWatch, FONT } from './watch.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, form = $('#make-form'), still = matchMedia('(prefers-reduced-motion:reduce)');
const moods = Object.fromEntries($$('input[name=dial]', form).map(i => [i.value, i]));

async function start() {
  await Promise.race([Promise.all([document.fonts.load(`600 40px ${FONT}`), document.fonts.load(`400 40px ${FONT}`)]), new Promise(r => setTimeout(r, 1500))]);
  const watch = buildWatch(), { parts } = watch;
  const depth = { glass: 2.1, bezel: 1.45, hands: .8, dial: .25, movement: -.45, case: -1.15, back: -1.8, strap: -2.3 };
  let focus = '';

  const base = { x: .5, y: .5, h: .9, units: 3.5, rx: 0, ry: 0, rz: 0, explode: 0, solo: 0, night: 0, strap: 1 };
  const P = o => ({ ...base, ...o });
  const poses = {
    hero: (p, n) => P(n ? { y: .34, h: .5, rx: -.12, ry: -.32 } : { x: .7, y: .54, h: .93, rx: -.12, ry: -.45, rz: .05 }),
    moods: (p, n) => P({ x: n ? .5 : .5, y: -.22, h: .3, ry: 1.2 }),
    layers: (p, n) => { const open = Math.min(1, p * 2.4); return P({ x: n ? .5 : .66, y: n ? .38 : .52, h: n ? .56 : .92, units: 3.5 + open * 1.5, rx: -1.12 * open, rz: .28 * open, ry: -.2 * (1 - open), explode: open, strap: 1 - open }); },
    movement: (p, n) => P({ x: n ? .5 : .66 - p * .04, y: n ? .38 : .5, h: n ? .5 : .9, units: 2 - p * .75, rx: -.35 + p * .3, ry: -.45 + p * .75, rz: p * .5, solo: 1, strap: 0 }),
    night: (p, n) => P({ y: n ? .33 : .52, x: n ? .5 : .67, h: n ? .5 : .96, units: 3.5, ry: -.35 + p * .7, rx: -.08, night: 1 }),
    make: (p, n) => P(n ? { y: .265, h: .37, units: 3.6, ry: -.25 } : { x: .27, y: .53, h: .86, units: 3.7, ry: -.3, rx: -.1 }),
    end: (p, n) => P({ y: n ? .36 : .4, h: n ? .4 : .56, ry: -.5, rz: -.12, rx: -.1 }),
  };

  const stage = createStage({
    canvas: $('#stage'), model: watch.root, poses,
    onFrame(pose, t, { renderer, scene, key }) {
      for (const [name, g] of Object.entries(parts)) {
        const gone = name === 'movement' ? 0 : pose.solo, on = focus === name && pose.explode > .5;
        g.position.z = depth[name] * pose.explode * 1.05 - (depth[name] < 0 ? 0 : 0);
        const k = Math.max(.0001, (1 - gone) * (name === 'strap' ? pose.strap : 1) * (on ? 1.14 : 1));
        g.scale.setScalar(k); g.visible = k > .02;
      }
      const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60;
      watch.hands.h.rotation.z = -((d.getHours() % 12) + m / 60) / 12 * Math.PI * 2;
      watch.hands.m.rotation.z = -m / 60 * Math.PI * 2;
      watch.hands.s.rotation.z = -(still.matches ? Math.floor(s) : Math.floor(s * 8) / 8) / 60 * Math.PI * 2;
      if (!still.matches) { watch.gears.forEach(g => g.rotation.z = t / 1000 * g.userData.speed); watch.barrel.rotation.z = t / 9000; watch.balance.rotation.z = Math.sin(t / 1000 * Math.PI * 5) * .9; watch.rotor.rotation.z = Math.sin(t / 1700) * 2 + scrollY / 500; }
      renderer.toneMappingExposure = 1 - pose.night * .72;
      scene.environmentIntensity = 1 - pose.night * .7; key.intensity = 1.4 * (1 - pose.night * .85);
      watch.lume.emissiveIntensity = pose.night * 3.2;
      watch.halo.opacity = pose.night * (1 - pose.explode);
      root.classList.toggle('night', pose.night > .5);
    },
  });

  const read = () => ({ dial: form.style.getPropertyValue('--dial').trim(), metal: form.dataset.metal, bezel: form.dataset.bezel, strap: form.dataset.strap, text: $('input[name=words]', form).value.trim() });
  const apply = () => {
    watch.set(read());
    for (const v of ['--dial', '--wash', '--glow']) root.style.setProperty(v, form.style.getPropertyValue(v));
    $$('[data-mood]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mood === form.dataset.dial));
    $('#mood-name').textContent = moods[form.dataset.dial].dataset.label;
    watch.root.scale.setScalar(+form.style.getPropertyValue('--size') || 1);
    stage.render();
  };
  form.addEventListener('config', apply);

  // Card pictures come from the same model, one per dial.
  const now = read();
  for (const b of $$('.card[data-mood]')) {
    watch.set({ ...now, dial: moods[b.dataset.mood].dataset.vars.match(/--dial:(#\w+)/)[1] });
    watch.root.scale.setScalar(1);
    Object.values(parts).forEach(g => { g.scale.setScalar(1); g.position.z = 0; g.visible = true; });
    watch.hands.h.rotation.z = 1.05; watch.hands.m.rotation.z = -1.05; watch.hands.s.rotation.z = -3.6;
    $('img', b).src = stage.snapshot(720, 4.15, [-.08, -.32, 0]);
  }
  apply(); root.classList.add('gl');

  // A swatch or card anywhere opens its colour from where it was pressed.
  $$('[data-mood]').forEach(b => b.addEventListener('click', e => {
    const pick = () => { const i = moods[b.dataset.mood]; i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); };
    if (!document.startViewTransition || still.matches) return pick();
    const r = b.getBoundingClientRect();
    root.style.setProperty('--vx', (e.clientX || r.left + r.width / 2) + 'px'); root.style.setProperty('--vy', (e.clientY || r.top + r.height / 2) + 'px');
    root.classList.add('mood'); document.startViewTransition(pick).finished.finally(() => root.classList.remove('mood'));
  }));

  // Exploded view: the step follows scroll, a tab jumps to it.
  const scene = $('#layers'), tabs = $$('[data-part]', scene), notes = $$('[data-note]', scene);
  const names = tabs.map(b => b.dataset.part);
  const sync = () => {
    const p = Math.min(1, Math.max(0, (scrollY - scene.offsetTop) / (scene.offsetHeight - innerHeight)));
    const i = p < .42 ? -1 : Math.min(names.length - 1, Math.floor((p - .42) / .58 * names.length));
    focus = names[i] || '';
    tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    notes.forEach(n => n.hidden = n.dataset.note !== focus);
  };
  tabs.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: scene.offsetTop + (scene.offsetHeight - innerHeight) * (.42 + (i + .5) / names.length * .58), behavior: still.matches ? 'auto' : 'smooth' })));
  addEventListener('scroll', sync, { passive: true }); sync();

  // Turn the watch by hand in the configurator.
  const orbit = $('#orbit'), flip = $('#flip'); let drag = null;
  const back = on => { stage.user.ry = on ? Math.PI + .3 : 0; stage.user.rx = on ? .1 : 0; flip.setAttribute('aria-pressed', on); flip.textContent = on ? 'See the front' : 'See the back'; };
  orbit.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, stage.user.ry, stage.user.rx]; orbit.setPointerCapture(e.pointerId); });
  orbit.addEventListener('pointermove', e => { if (!drag) return; stage.user.ry = drag[2] + (e.clientX - drag[0]) * .012; stage.user.rx = Math.max(-.8, Math.min(.8, drag[3] + (e.clientY - drag[1]) * .006)); });
  ['pointerup', 'pointercancel'].forEach(t => orbit.addEventListener(t, () => drag = null));
  orbit.addEventListener('keydown', e => { const d = { ArrowLeft: -.3, ArrowRight: .3 }[e.key]; if (d) { e.preventDefault(); stage.user.ry += d; } });
  flip.addEventListener('click', () => back(flip.getAttribute('aria-pressed') !== 'true'));
  $('input[name=words]', form).addEventListener('focus', () => back(true));
  $$('[role=tab]', form).forEach(t => t.addEventListener('click', () => back(t.id === 'tab-words')));
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) back(false); }).observe($('#make'));

  // Night: a torch that follows the pointer.
  addEventListener('pointermove', e => { root.style.setProperty('--tx', e.clientX + 'px'); root.style.setProperty('--ty', e.clientY + 'px'); }, { passive: true });
}

start().catch(e => { root.classList.remove('gl'); console.warn('3D view unavailable, showing the picture instead.', e); });
