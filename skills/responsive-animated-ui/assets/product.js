(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const money = (el, v) => (el.dataset.currency || '$') + v.toLocaleString('en-US');
  const emit = (el, type, detail) => el.dispatchEvent(new CustomEvent(type, { detail, bubbles: true }));

  // Configurator and mood swap: <form data-config data-base="480">. Each checked radio may carry
  // data-vars (CSS variables), data-price (added to base), data-label. Text inputs echo into [data-out].
  $$('[data-config]').forEach(box => {
    const paint = () => {
      let total = +box.dataset.base || 0; const parts = [];
      $$('input:checked', box).forEach(i => {
        (i.dataset.vars || '').split(';').forEach(d => { const [k, v] = d.split(':'); if (v) box.style.setProperty(k.trim(), v.trim()); });
        box.setAttribute('data-' + i.name, i.value); total += +i.dataset.price || 0;
        const label = i.dataset.label || i.value; parts.push(label);
        $$(`[data-out="${i.name}"]`, box).forEach(o => o.textContent = label);
      });
      // data-show="name:value name:value"
      $$('[data-show]', box).forEach(e => e.hidden = !e.dataset.show.split(' ').some(p => { const [k, v] = p.split(':'); return box.getAttribute('data-' + k) === v; }));
      $$('input[type=text]', box).forEach(t => { const v = t.value.trim(); $$(`[data-out="${t.name}"]`, box).forEach(o => o.textContent = v || o.dataset.empty || ''); if (v) parts.push(`"${v}"`); });
      box.total = total; box.summary = parts.join(', ');
      $$('[data-out=total]', box).forEach(o => o.textContent = money(box, total));
      emit(box, 'config', { total, summary: box.summary });
    };
    box.addEventListener('submit', e => e.preventDefault());
    box.addEventListener('input', e => { if (e.target.type === 'text') paint(); });
    box.addEventListener('change', e => {
      const i = e.target; if (i.type !== 'radio') return;
      if (!i.closest('[data-reveal]') || !document.startViewTransition || still()) return paint();
      const r = i.getBoundingClientRect();
      root.style.setProperty('--vx', r.left + r.width / 2 + 'px'); root.style.setProperty('--vy', r.top + r.height / 2 + 'px');
      root.classList.add('mood');
      document.startViewTransition(paint).finished.finally(() => root.classList.remove('mood'));
    });
    paint(); addEventListener('pageshow', paint);
  });

  // Exploded view: buttons with data-part="dial" lift the matching [data-layer="dial"].
  $$('[data-parts]').forEach(box => {
    const view = box.querySelector('[data-explode]');
    $$('[data-part]', box).forEach(b => b.addEventListener('click', () => {
      const off = b.getAttribute('aria-pressed') === 'true' || !b.dataset.part;
      $$('[data-part]', box).forEach(x => x.setAttribute('aria-pressed', !off && x === b));
      view.classList.toggle('focus', !off);
      $$('[data-layer]', view).forEach(l => l.classList.toggle('on', !off && l.dataset.layer === b.dataset.part));
      $$('[data-note]', box).forEach(n => n.hidden = n.dataset.note !== (off ? '' : b.dataset.part));
    }));
  });

  // Drag, swipe or arrow keys. With [data-frame] children it steps through photos, else it sets --turn.
  $$('[data-spin]').forEach(box => {
    const frames = $$('[data-frame]', box); let a = 0, x0 = null, a0 = 0;
    const set = v => { a = v; if (frames.length) { const n = ((Math.round(a / (360 / frames.length)) % frames.length) + frames.length) % frames.length; frames.forEach((f, i) => f.classList.toggle('on', i === n)); } else box.style.setProperty('--turn', clamp(a, -55, 55) + 'deg'); };
    box.tabIndex = 0; if (!box.hasAttribute('role')) box.setAttribute('role', 'group');
    box.addEventListener('pointerdown', e => { x0 = e.clientX; a0 = a; box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', e => { if (x0 !== null) set(a0 + (e.clientX - x0) * .6); });
    ['pointerup', 'pointercancel'].forEach(t => box.addEventListener(t, () => { x0 = null; if (!frames.length) a = clamp(a, -55, 55); }));
    box.addEventListener('keydown', e => { const d = { ArrowLeft: -15, ArrowRight: 15 }[e.key]; if (d) { e.preventDefault(); set(frames.length ? a + d * 2 : clamp(a + d, -55, 55)); } });
    set(0);
  });

  // Lights off: <button data-lights aria-pressed="false"> inside [data-night].
  $$('[data-night]').forEach(box => {
    $$('[data-lights]', box).forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', box.classList.toggle('dark'))));
    const torch = e => { const r = box.getBoundingClientRect(); box.style.setProperty('--tx', e.clientX - r.left + 'px'); box.style.setProperty('--ty', e.clientY - r.top + 'px'); };
    box.addEventListener('pointermove', torch); box.addEventListener('pointerdown', torch);
  });

  $$('[data-lens]').forEach(fig => {
    const img = fig.querySelector('img'), lens = document.createElement('span'), k = +fig.dataset.lens || 2.2; lens.className = 'lens'; lens.ariaHidden = 'true'; fig.append(lens);
    const move = e => { const r = img.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; lens.classList.toggle('on', x >= 0 && y >= 0 && x <= r.width && y <= r.height);
      lens.style.translate = `${x}px ${y}px`; lens.style.backgroundImage = `url("${img.currentSrc || img.src}")`; lens.style.backgroundSize = `${r.width * k}px ${r.height * k}px`; lens.style.backgroundPosition = `${80 - x * k}px ${80 - y * k}px`; };
    fig.addEventListener('pointermove', move); fig.addEventListener('pointerdown', move);
    ['pointerleave', 'pointercancel'].forEach(t => fig.addEventListener(t, () => lens.classList.remove('on')));
  });

  $$('.glint').forEach(c => c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); }));

  $$('[data-filter]').forEach(box => { const tabs = $$('[data-only]', box); tabs.forEach(b => b.addEventListener('click', () => { tabs.forEach(x => x.setAttribute('aria-pressed', x === b)); $$('[data-cat]', box).forEach(c => { const off = !!b.dataset.only && !c.dataset.cat.split(' ').includes(b.dataset.only); c.classList.toggle('dim', off); c.inert = off; }); })); });

  // Lines that bend away from the pointer. Draws only when something moves.
  $$('canvas[data-strands]').forEach(cv => {
    const g = cv.getContext('2d'), host = cv.parentElement; let w, h, x = -999, y = 0, queued = false;
    const draw = () => { queued = false; g.clearRect(0, 0, w, h); g.strokeStyle = getComputedStyle(cv).color; g.lineWidth = 1;
      for (let sx = 0; sx <= w; sx += 9) { g.beginPath(); for (let sy = 0; sy <= h + 24; sy += 24) { const bx = sx + Math.sin(sy / 90 + sx / 70) * 10, d = bx - x, f = Math.exp(-(d * d + (sy - y) ** 2 * .25) / 5000); const px = bx + (still() ? 0 : Math.sign(d || 1) * f * 46); sy ? g.lineTo(px, sy) : g.moveTo(px, sy); } g.stroke(); } };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    new ResizeObserver(() => { const d = devicePixelRatio || 1; w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); ask(); }).observe(cv);
    host.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top; ask(); });
    host.addEventListener('pointerleave', () => { x = -999; ask(); });
    root.addEventListener('config', ask);
  });

  // Real time on any watch or clock: elements with data-hand="h|m|s", rotated about their own centre.
  const hands = $$('[data-hand]');
  if (hands.length) (function tick() { const t = new Date(), s = t.getSeconds(), m = t.getMinutes() + s / 60, a = { h: (t.getHours() % 12 + m / 60) * 30, m: m * 6, s: s * 6 };
    hands.forEach(el => el.style.rotate = a[el.dataset.hand] + 'deg'); setTimeout(tick, 1000 - t.getMilliseconds()); })();

  // Bag: <button data-add data-name="Meridian"> and <dialog data-bag>. Delivery radios carry data-price and data-days.
  const bag = document.querySelector('[data-bag]');
  if (bag) {
    const items = [], list = bag.querySelector('[data-bag-list]'), out = bag.querySelector('[data-bag-total]');
    const arrive = n => { const d = new Date(); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; } return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
    const paint = () => { const ship = bag.querySelector('input[data-days]:checked');
      list.replaceChildren(...items.map((it, k) => { const li = document.createElement('li'), b = document.createElement('button'); li.append(`${it.name} (${it.summary}) ${money(bag, it.total)} `); b.type = 'button'; b.className = 'u-link'; b.textContent = 'Remove'; b.onclick = () => { items.splice(k, 1); paint(); }; li.append(b); return li; }));
      if (!items.length) { const li = document.createElement('li'); li.textContent = 'Your bag is empty.'; list.append(li); }
      out.textContent = money(bag, items.reduce((n, i) => n + i.total, 0) + (items.length && ship ? +ship.dataset.price || 0 : 0));
      $$('[data-bag-count]').forEach(c => c.textContent = items.length); };
    $$('input[data-days]', bag).forEach(i => { const o = i.closest('label')?.querySelector('[data-arrives]'); if (o) o.textContent = 'Arrives ' + arrive(+i.dataset.days); });
    bag.addEventListener('change', paint);
    $$('[data-bag-open]').forEach(b => b.addEventListener('click', () => bag.showModal()));
    $$('[data-bag-close]', bag).forEach(b => b.addEventListener('click', () => bag.close()));
    bag.addEventListener('click', e => { if (e.target === bag) bag.close(); });
    $$('[data-add]').forEach(b => b.addEventListener('click', () => {
      const c = b.closest('[data-config]'); items.push({ name: b.dataset.name, summary: c?.summary || '', total: c?.total ?? (+b.dataset.price || 0) }); paint();
      const to = document.querySelector('[data-bag-count]');
      if (still() || !to) return bag.showModal();
      const dot = document.createElement('span'), a = b.getBoundingClientRect(), z = to.getBoundingClientRect(); dot.className = 'flyer'; document.body.append(dot);
      dot.animate([{ translate: `${a.left + a.width / 2}px ${a.top}px` }, { translate: `${(a.left + z.left) / 2}px ${Math.min(a.top, z.top) - 80}px`, offset: .5 }, { translate: `${z.left}px ${z.top}px`, scale: .5 }], { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.finally(() => { dot.remove(); bag.showModal(); });
    }));
    paint();
  }

  // Size dial: <div data-dialer data-table="US 5,EU 49,15.7 mm|US 6,EU 52,16.5 mm"><input type="range"><p data-dial-out></p>
  $$('[data-dialer]').forEach(box => {
    const rows = box.dataset.table.split('|').map(r => r.split(',')), input = box.querySelector('input[type=range]'), out = box.querySelector('[data-dial-out]'), NS = 'http://www.w3.org/2000/svg', step = 14;
    const svg = document.createElementNS(NS, 'svg'), g = document.createElementNS(NS, 'g'); svg.setAttribute('viewBox', '0 0 500 120'); svg.setAttribute('class', 'arc'); svg.setAttribute('aria-hidden', 'true');
    rows.forEach((r, i) => { const t = document.createElementNS(NS, 'g'); t.setAttribute('transform', `rotate(${i * step} 250 260)`); t.innerHTML = '<path d="M250 20v18"/><text x="250" y="66" text-anchor="middle" font-size="18" stroke="none"></text>'; t.lastChild.textContent = r[0]; g.append(t); });
    svg.append(g); svg.insertAdjacentHTML('beforeend', '<path d="M244 2h12l-6 12z"/>'); box.prepend(svg);
    input.min = 0; input.max = rows.length - 1; input.step = 1;
    const paint = () => { const r = rows[input.value]; g.style.rotate = -input.value * step + 'deg'; out.textContent = r.join(' \u00b7 '); input.setAttribute('aria-valuetext', r.join(', ')); box.style.setProperty('--dial', input.value); emit(box, 'dial', +input.value); };
    input.addEventListener('input', paint); paint();
  });
})();
