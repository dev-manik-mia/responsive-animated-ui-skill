(() => {
  document.documentElement.classList.add('js');
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  // Calm: no scroll scenes. For people who ask for less motion, and on phones held sideways,
  // where a pinned scene has only about 350px of height and cannot fit.
  const still = matchMedia('(prefers-reduced-motion:reduce)'), short = matchMedia('(orientation:landscape) and (max-height:500px)'), hover = matchMedia('(hover:hover) and (pointer:fine)').matches;
  let calm = still.matches || short.matches;
  root.classList.toggle('calm', calm);
  const recalm = () => { const c = still.matches || short.matches; if (c === calm) return; calm = c; root.classList.toggle('calm', calm); if (calm) $$('[data-fx],[data-split],[data-count],[data-seen]').forEach(e => e.classList.add('in')); dispatchEvent(new Event('resize')); };
  still.addEventListener('change', recalm); short.addEventListener('change', recalm);
  const ARROW = d => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d < 0 ? 'M12 4 6 10l6 6' : 'M8 4l6 6-6 6'}"/></svg>`;

  // Opening screen. It follows real loading, never lasts past 2.5s and shows once per tab.
  const loader = document.querySelector('[data-loader]');
  const opened = new Promise(done => {
    let seenIt = false; try { seenIt = sessionStorage.getItem('loader') === '1'; } catch {}
    if (!loader || calm || seenIt) { if (loader) loader.hidden = true, loader.style.display = 'none'; return done(); }
    const out = loader.querySelector('[data-loader-count]'), t0 = performance.now(); let ready = document.readyState === 'complete', v = 0;
    addEventListener('load', () => ready = true);
    (function step(t) {
      const late = t - t0 > 2500, goal = ready || late ? 100 : 90; v += (goal - v) * .12; if (goal === 100 && v > 99) v = 100;
      if (out) out.textContent = Math.round(v); loader.style.setProperty('--load', v / 100);
      if (v < 100) return requestAnimationFrame(step);
      try { sessionStorage.setItem('loader', '1'); } catch {}
      loader.classList.add('gone'); setTimeout(() => loader.style.display = 'none', 800); done();
    })(t0);
  });
  $$('.stack').forEach(s => [...s.children].forEach((c, i) => c.style.setProperty('--i', i)));

  // Split headings. Screen readers get the whole sentence, scripts that join letters are only split by word.
  $$('[data-split]').forEach(el => {
    const joined = /[\u0600-\u06ff\u0980-\u09ff\u0900-\u097f]/.test(el.textContent), chars = el.dataset.split === 'chars' && !joined; let k = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 1) return n.tagName === 'BR' || n.tagName === 'svg' ? 0 : walk(n);
      if (n.nodeType !== 3 || !n.textContent.trim()) return;
      const out = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(w => {
        if (!w.trim()) return w && out.append(' ');
        const word = document.createElement('span'); word.className = 'w'; word.ariaHidden = 'true';
        (chars ? [...w] : [w]).forEach(c => { const s = document.createElement('span'), i = document.createElement('i'); s.className = 'sp'; i.textContent = c; i.style.setProperty('--k', k++); s.append(i); word.append(s); });
        out.append(word);
      });
      n.replaceWith(out);
    });
    const text = el.innerText.replace(/\s+/g, ' ').trim(); walk(el);
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = text; el.prepend(sr);
    if (el.dataset.delay) el.style.setProperty('--d', el.dataset.delay + 'ms');
  });

  // Groups hand their effect to the children with a delay.
  $$('[data-stagger]').forEach(p => [...p.children].forEach((c, i) => { c.dataset.fx ||= p.dataset.stagger; c.style.setProperty('--d', i * (+p.dataset.gap || 90) + 'ms'); }));
  $$('[data-fx][data-delay]').forEach(e => e.style.setProperty('--d', e.dataset.delay + 'ms'));

  const num = el => { const end = +el.dataset.count, dec = (el.dataset.count.split('.')[1] || '').length, show = v => el.textContent = (el.dataset.pre || '') + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: !('plain' in el.dataset) }) + (el.dataset.post || '');
    if (calm) return show(end); const t0 = performance.now(), T = +el.dataset.ms || 1600; (function go(t) { const x = clamp((t - t0) / T); show(+(end * (1 - (1 - x) ** 4)).toFixed(dec)); if (x < 1) requestAnimationFrame(go); })(t0); };
  const seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target); const t = e.target; t.classList.add('in'); if (t.dataset.count) num(t); t.dispatchEvent(new CustomEvent('seen')); }), { rootMargin: '0px 0px -12% 0px', threshold: 0 });
  // Clipped pictures have no visible area yet, so they are timed by position instead.
  let hidden = []; const HID = /^(up|down|wipe|wipe-r|doors|iris|slant)$/, uncover = () => { if (hidden.length) hidden = hidden.filter(e => { const r = e.getBoundingClientRect(); if (r.top > innerHeight * .82 || r.bottom < 0 && r.top > 0) return true; e.classList.add('in'); e.dispatchEvent(new CustomEvent('seen')); return false; }); };
  addEventListener('scroll', uncover, { passive: true }); addEventListener('resize', uncover);
  const begin = () => { root.classList.add('ready'); $$('[data-fx],[data-split],[data-count],[data-seen]').forEach(e => { if (e.closest('[data-now]') || calm) { e.classList.add('in'); if (e.dataset.count) num(e); e.dispatchEvent(new CustomEvent('seen')); } else if (HID.test(e.dataset.fx)) hidden.push(e); else seen.observe(e); }); uncover(); };
  Promise.all([opened, Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(d => setTimeout(d, 1200))])]).then(() => requestAnimationFrame(() => requestAnimationFrame(begin)));

  // Lines that draw themselves as the page moves: <path data-draw> inside a [data-scrub] parent, or on its own.
  $$('[data-draw]').forEach(p => { p.setAttribute('pathLength', 1); p.style.strokeDasharray = '1 1'; p.style.strokeDashoffset = calm ? 0 : 1; });

  // Everything tied to scroll position, eased a little so wheels and trackpads feel the same.
  const live = new Map(), near = new Set(), add = (el, fn, now) => { live.set(el, { fn, now, v: null }); watch.observe(el); };
  const watch = new IntersectionObserver(es => { es.forEach(e => { e.isIntersecting ? near.add(e.target) : near.delete(e.target); }); wake(); }, { rootMargin: '30% 0px' });
  let on = false, lastY = scrollY; const bar = document.querySelector('.bar'), head = document.querySelector('[data-nav=float] .nav');
  const loop = () => { let busy = false;
    near.forEach(el => { const o = live.get(el); if (!o) return; const to = o.now(el.getBoundingClientRect(), innerHeight); if (o.v === null || calm) o.v = to; else o.v += (to - o.v) * .14; if (Math.abs(to - o.v) < .0005) o.v = to; else busy = true; o.fn(o.v, el); });
    if (busy) requestAnimationFrame(loop); else on = false; };
  const wake = () => { if (!on) { on = true; requestAnimationFrame(loop); } };
  const scroll = () => { const y = scrollY; if (bar) bar.style.transform = `scaleX(${y / Math.max(1, root.scrollHeight - innerHeight)})`; if (head) { head.classList.toggle('solid', y > innerHeight * .12); if (Math.abs(y - lastY) > 6) { head.classList.toggle('away', y > lastY && y > innerHeight * .6); lastY = y; } } wake(); };
  addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', wake);
  const through = (r, h) => clamp((h - r.top) / (h + r.height)), pinned = (r, h) => clamp(-r.top / Math.max(1, r.height - h));

  if (!calm) $$('[data-par]').forEach(img => { const k = +img.dataset.par || .16, box = img.parentElement; img.style.scale = 1 + k * 1.2; add(box, v => { img.style.transform = `translate3d(0,${((v - .5) * k * 100).toFixed(2)}%,0)`; }, through); });
  $$('[data-scrub]').forEach(el => { const draw = $$('[data-draw]', el), kind = el.dataset.scrub; add(el, v => { el.style.setProperty('--p', v.toFixed(4)); draw.forEach(p => p.style.strokeDashoffset = calm ? 0 : 1 - v); }, calm ? () => 1 : kind === 'in' ? (r, h) => clamp((h - r.top) / (h * .85)) : kind === 'mid' ? (r, h) => clamp((h * .72 - r.top) / Math.max(1, r.height)) : through); });
  $$('.scene').forEach(el => { const steps = $$('[data-step]', el), at = steps.map((s, i) => +(s.dataset.step || i)), total = Math.max(0, ...at) + 1; add(el, v => { el.style.setProperty('--p', v.toFixed(4)); const n = steps.length ? Math.min(total - 1, Math.floor(v * total)) : 0; if (el._n !== n) { el._n = n; steps.forEach((s, i) => { s.classList.toggle('on', at[i] === n || calm); s.classList.toggle('past', at[i] < n && !calm); }); el.dispatchEvent(new CustomEvent('step', { detail: n })); } }, calm ? () => 1 : pinned); });
  // Sideways rails turn into a normal swipe strip on small screens and for calm motion.
  $$('.rail').forEach(el => { const pin = el.querySelector('.pin'), track = el.querySelector('.track'); let w = 0; const flat = () => calm || innerWidth < 841;
    const size = () => { const f = flat(); el.classList.toggle('flat', f); if (f) { el.style.height = 'auto'; pin.style.cssText = 'position:relative;height:auto;min-height:0;overflow-x:auto'; pin.tabIndex = 0; track.style.transform = 'none'; } else { pin.style.cssText = ''; pin.removeAttribute('tabindex'); w = track.scrollWidth - innerWidth; el.style.height = w + innerHeight + 'px'; } wake(); };
    add(el, v => { el.style.setProperty('--p', v.toFixed(4)); if (!flat()) track.style.transform = `translate3d(${(-v * w).toFixed(1)}px,0,0)`; }, pinned); size(); addEventListener('resize', size); addEventListener('load', size);
    track.addEventListener('focusin', e => { if (flat()) return; pin.scrollLeft = 0; const r = e.target.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth) scrollTo({ top: scrollY + el.getBoundingClientRect().top + clamp((e.target.getBoundingClientRect().left - track.getBoundingClientRect().left - innerWidth * .3), 0, w), behavior: 'instant' }); }); });

  // Accordions open smoothly, one at a time inside [data-one].
  $$('.acc').forEach(d => { const s = d.querySelector('summary'), box = d.querySelector('.in-acc'); if (!box) return; const move = open => { if (calm) return d.open = open; const a = open ? 0 : box.offsetHeight; if (open) d.open = true; const z = open ? box.scrollHeight : 0; const k = box.animate({ height: [a + 'px', z + 'px'], opacity: [open ? 0 : 1, open ? 1 : 0] }, { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' }); k.onfinish = () => { if (!open) d.open = false; }; };
    s.addEventListener('click', e => { e.preventDefault(); const open = !d.open; if (open) d.closest('[data-one]')?.querySelectorAll('.acc[open]').forEach(o => o._move?.(false)); move(open); }); d._move = move; });

  $$('[data-tabs]').forEach(box => { const tabs = $$('[role=tab]', box), panels = $$('[role=tabpanel]', box), go = (i, f) => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; }); panels.forEach((p, k) => { p.hidden = k !== i; p.classList.toggle('swap', k === i && f); }); if (f) box.dispatchEvent(new CustomEvent('tab', { detail: i })); };
    tabs.forEach((t, i) => { t.onclick = () => go(i, true); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + tabs.length) % tabs.length; go(n, true); tabs[n].focus(); } }; }); go(0); });

  $$('[data-slider]').forEach(box => { const s = box.querySelector('.slides'), [pv, nx] = [box.querySelector('[data-prev]'), box.querySelector('[data-next]')], out = box.querySelector('[data-at]'), items = [...s.children]; s.tabIndex = 0;
    const at = () => { const x = s.scrollLeft; return items.reduce((b, it, i) => Math.abs(it.offsetLeft - s.offsetLeft - x) < Math.abs(items[b].offsetLeft - s.offsetLeft - x) ? i : b, 0); };
    const go = d => s.scrollTo({ left: items[clamp(at() + d, 0, items.length - 1)].offsetLeft - s.offsetLeft, behavior: calm ? 'auto' : 'smooth' });
    const sync = () => { if (pv) pv.disabled = s.scrollLeft < 8; if (nx) nx.disabled = s.scrollLeft + s.clientWidth > s.scrollWidth - 8; if (out) out.textContent = `${at() + 1} of ${items.length}`; box.style.setProperty('--p', s.scrollLeft / Math.max(1, s.scrollWidth - s.clientWidth)); };
    if (pv) pv.onclick = () => go(-1); if (nx) nx.onclick = () => go(1); s.addEventListener('scroll', sync, { passive: true }); addEventListener('load', sync); addEventListener('resize', sync); sync();
    let x0 = null, l0 = 0, moved = 0; s.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) { x0 = e.clientX; l0 = s.scrollLeft; moved = 0; } });
    addEventListener('pointermove', e => { if (x0 === null) return; moved = Math.abs(e.clientX - x0); if (moved > 4) { s.classList.add('drag'); s.scrollLeft = l0 - (e.clientX - x0); } });
    addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; if (s.classList.contains('drag')) { s.classList.remove('drag'); go(0); } }); s.addEventListener('click', e => { if (moved > 4) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true); });

  // Photo viewer. Every .zoom button inside one [data-gallery] becomes one set.
  const sets = $$('[data-gallery]'); if (sets.length) { const d = document.createElement('dialog'); d.className = 'box'; d.setAttribute('aria-label', 'Photo viewer'); d.innerHTML = `<figure><img alt="" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"><figcaption></figcaption></figure><button class="arrow x" aria-label="Close photo"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15"/></svg></button><button class="arrow pv" aria-label="Photo before">${ARROW(-1)}</button><button class="arrow nx" aria-label="Next photo">${ARROW(1)}</button>`; document.body.append(d);
    let set = [], i = 0; const img = d.querySelector('img'), cap = d.querySelector('figcaption'), show = n => { i = (n + set.length) % set.length; const s = set[i].querySelector('img'), c = img.cloneNode(); c.src = s.currentSrc || s.src; c.alt = s.alt; d.querySelector('figure img').replaceWith(c); cap.textContent = set[i].dataset.cap || s.alt; };
    sets.forEach(g => { const b = $$('.zoom', g); b.forEach((z, k) => z.onclick = () => { set = b; show(k); d.showModal(); }); }); d.querySelector('.x').onclick = () => d.close(); d.querySelector('.pv').onclick = () => show(i - 1); d.querySelector('.nx').onclick = () => show(i + 1);
    d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); }); d.addEventListener('click', e => { if (e.target === d || e.target.tagName === 'FIGURE') d.close(); }); }

  // Before and after: <div data-compare style="--x:50%"> two pictures and a range input.
  $$('[data-compare]').forEach(b => { const r = b.querySelector('input[type=range]'), set = () => b.style.setProperty('--x', r.value + '%'); r.addEventListener('input', set); set(); });

  // Add to calendar: <button data-ics="title|20271106T213000|20271107T040000|place"> and copy: <button data-copy="text">
  const say = (b, t) => { const was = b.dataset.was ||= b.textContent; b.textContent = t; clearTimeout(b._t); b._t = setTimeout(() => b.textContent = was, 2400); };
  $$('[data-ics]').forEach(b => { b.setAttribute('aria-live', 'polite'); b.onclick = () => { const [t, a, z, w = ''] = b.dataset.ics.split('|'), esc = x => x.replace(/([,;])/g, '\\$1'); const a1 = document.createElement('a'); a1.href = URL.createObjectURL(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//responsive-animated-ui//EN', 'BEGIN:VEVENT', 'UID:' + a + '@calendar', 'DTSTAMP:' + a, 'DTSTART:' + a, 'DTEND:' + z, 'SUMMARY:' + esc(t), 'LOCATION:' + esc(w), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')], { type: 'text/calendar' })); a1.download = 'event.ics'; a1.click(); setTimeout(() => URL.revokeObjectURL(a1.href), 4000); say(b, 'Saved to your downloads'); }; });
  $$('[data-copy]').forEach(b => { b.setAttribute('aria-live', 'polite'); b.onclick = () => (navigator.clipboard?.writeText(b.dataset.copy) || Promise.reject()).then(() => say(b, 'Copied'), () => say(b, b.dataset.copy)); });

  if (hover && !calm) {
    // A photo that follows the pointer along a list: <ul data-peek> with data-img on each row.
    $$('[data-peek]').forEach(list => { const rows = $$('[data-img]', list), box = document.createElement('div'); box.className = 'peek'; box.ariaHidden = 'true'; rows.forEach(r => { const i = new Image(); i.src = r.dataset.img; i.alt = ''; i.loading = 'lazy'; box.append(i); }); document.body.append(box); let x = 0, y = 0, tx = 0, ty = 0, run = false;
      const go = () => { x += (tx - x) * .14; y += (ty - y) * .14; box.style.transform = `translate3d(${x}px,${y}px,0) rotate(${clamp((tx - x) / 40, -8, 8)}deg)`; if (box.classList.contains('on') || Math.abs(tx - x) > .5) requestAnimationFrame(go); else run = false; };
      list.addEventListener('pointermove', e => { tx = Math.min(innerWidth - 300, e.clientX + 32); ty = clamp(e.clientY - 180, 12, innerHeight - 372); if (!run) { run = true; x = tx; y = ty; go(); } }); rows.forEach((r, k) => r.addEventListener('pointerenter', () => { box.classList.add('on'); [...box.children].forEach((i, n) => i.classList.toggle('on', n === k)); })); list.addEventListener('pointerleave', () => box.classList.remove('on')); });
    $$('[data-tilt]').forEach(c => { const k = +c.dataset.tilt || 7; c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), a = (e.clientX - r.left) / r.width - .5, b = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(1000px) rotateY(${a * k}deg) rotateX(${-b * k}deg)`; }); c.addEventListener('pointerleave', () => c.style.transform = ''); });
  }
  scroll();
})();
