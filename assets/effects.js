(() => {
  const mouse = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1000px) and (min-height: 600px)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero');
  const h1 = hero.querySelector('h1');
  const button = document.getElementById('lights');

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

  let lightsOn = false, frame = 0, px = 0, py = 0;
  const enabled = () => mouse.matches && !calm.matches;

  function sync() {
    button.hidden = !enabled();
    hero.classList.toggle('torch', enabled() && !lightsOn);
    if (!enabled()) letters.forEach(l => (l.style.transform = ''));
  }

  function draw() {
    frame = 0;
    const box = hero.getBoundingClientRect();
    hero.style.setProperty('--x', `${px - box.left}px`);
    hero.style.setProperty('--y', `${py - box.top}px`);
    // Each letter leans toward the cursor, up to 12 degrees.
    const turns = letters.map(l => {
      const r = l.parentElement.getBoundingClientRect();
      const i = [...l.parentElement.children].indexOf(l);
      const cx = r.left + (i + .5) * (r.width / l.parentElement.children.length);
      const cy = r.top + r.height / 2;
      return Math.max(-12, Math.min(12, Math.atan2(px - cx, Math.abs(py - cy) + 220) * 18));
    });
    letters.forEach((l, i) => (l.style.transform = `rotate(${turns[i].toFixed(1)}deg)`));
  }

  hero.addEventListener('pointermove', e => {
    if (!enabled()) return;
    px = e.clientX; py = e.clientY;
    frame ||= requestAnimationFrame(draw);
  });
  hero.addEventListener('pointerleave', () => letters.forEach(l => (l.style.transform = '')));
  button.addEventListener('click', () => {
    lightsOn = !lightsOn;
    button.setAttribute('aria-pressed', lightsOn);
    button.textContent = lightsOn ? 'Turn the lights off' : 'Turn the lights on';
    sync();
  });
  mouse.addEventListener('change', sync);
  calm.addEventListener('change', sync);
  sync();
})();
