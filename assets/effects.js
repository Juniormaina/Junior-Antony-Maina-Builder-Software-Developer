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
