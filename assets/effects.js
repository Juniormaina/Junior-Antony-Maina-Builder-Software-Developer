(() => {
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const h1 = document.querySelector('h1');

  // Split the headline into letters; screen readers still get the whole sentence.
  const text = h1.textContent.trim();
  const visual = document.createElement('span');
  visual.setAttribute('aria-hidden', 'true');
  text.split(' ').forEach((word, i) => {
    if (i) visual.append(' ');
    const w = document.createElement('span');
    w.className = 'word';
    for (const c of word) {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      w.append(s);
    }
    visual.append(w);
  });
  h1.setAttribute('aria-label', text);
  h1.replaceChildren(visual);
  const letters = [...h1.querySelectorAll('.ch')];

  let frame = 0, px = 0, py = 0;
  function draw() {
    frame = 0;
    // The flashlight: an orange glow on every card, centred on the cursor.
    for (const card of document.querySelectorAll('.card')) {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--x', `${px - r.left}px`);
      card.style.setProperty('--y', `${py - r.top}px`);
    }
    // Each headline letter leans toward the cursor, up to 12 degrees.
    const turns = letters.map(l => {
      const r = l.parentElement.getBoundingClientRect();
      const i = [...l.parentElement.children].indexOf(l);
      const cx = r.left + (i + .5) * (r.width / l.parentElement.children.length);
      const cy = r.top + r.height / 2;
      return Math.max(-12, Math.min(12, Math.atan2(px - cx, Math.abs(py - cy) + 220) * 18));
    });
    letters.forEach((l, i) => (l.style.transform = `rotate(${turns[i].toFixed(1)}deg)`));
  }
  addEventListener('pointermove', e => {
    if (!mouse.matches || calm.matches) return;
    document.body.classList.add('lit');
    px = e.clientX; py = e.clientY;
    frame ||= requestAnimationFrame(draw);
  });
})();

// The flashlight on the home page. It tours the projects by itself and follows the cursor or a finger.
(() => {
  const stage = document.querySelector('.stage');
  if (!stage) return;
  // With reduced motion the lights simply stay on.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const found = stage.querySelector('.found');
  const notes = [...found.children];
  const button = document.getElementById('lights');
  let on = false;
  try { on = sessionStorage.getItem('lights') === 'on'; } catch {}

  let x = 60, y = 40, next = 0, dwell = 0, held = 0, frame = 0, last = 0;
  let pointer = null;

  function tick(now) {
    const step = Math.min(now - last, 50);
    last = now;
    const box = found.getBoundingClientRect();
    if (pointer && now < held) {
      x = pointer.x - box.left;
      y = pointer.y - box.top;
    } else {
      const n = notes[next];
      const tx = n.offsetLeft + n.offsetWidth / 2;
      const ty = n.offsetTop + n.offsetHeight / 2;
      const ease = 1 - Math.exp(-step / 260);
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      // Rest on each project for a moment, then move on.
      if (Math.hypot(tx - x, ty - y) < 6) dwell += step;
      if (dwell > 900) { dwell = 0; next = (next + 1) % notes.length; }
    }
    found.style.setProperty('--tx', `${x}px`);
    found.style.setProperty('--ty', `${y}px`);
    const s = stage.getBoundingClientRect();
    stage.style.setProperty('--gx', `${x + box.left - s.left}px`);
    stage.style.setProperty('--gy', `${y + box.top - s.top}px`);
    frame = requestAnimationFrame(tick);
  }

  function apply() {
    stage.classList.toggle('dark', !on);
    button.textContent = on ? 'Turn the lights off' : 'Turn the lights on';
    button.setAttribute('aria-pressed', on);
    cancelAnimationFrame(frame);
    if (!on) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }

  const follow = e => {
    pointer = { x: e.clientX, y: e.clientY };
    held = performance.now() + (e.pointerType === 'mouse' ? 1e9 : 2500);
  };
  stage.addEventListener('pointermove', follow);
  stage.addEventListener('pointerdown', follow);
  stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') held = 0; });
  button.addEventListener('click', () => {
    on = !on;
    try { sessionStorage.setItem('lights', on ? 'on' : 'off'); } catch {}
    held = 0;
    apply();
  });
  button.hidden = false;
  apply();
})();
