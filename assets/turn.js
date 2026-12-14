// Book-flip direction and arrow-key page turning. Loaded in <head> so it runs before the first paint.
(() => {
  const order = ['index.html', 'work.html', 'experience.html', 'certificates.html', 'about.html', 'contact.html'];
  const at = url => {
    const name = new URL(url).pathname.split('/').pop().replace(/\.html$/, '') || 'index';
    return order.indexOf(`${name}.html`);
  };
  addEventListener('pagereveal', e => {
    const from = window.navigation?.activation?.from?.url;
    if (!e.viewTransition || !from) return;
    document.documentElement.dataset.turn = at(location.href) < at(from) ? 'back' : 'forward';
  });
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const rel = { ArrowRight: 'next', ArrowLeft: 'prev' }[e.key];
    const link = rel && document.querySelector(`a[rel="${rel}"]`);
    if (link) link.click();
  });
})();
