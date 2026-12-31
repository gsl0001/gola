// Phones: the feature list opens with three rows.
const flist = document.querySelector('[data-flist]');
if (flist) {
  const more = flist.querySelector('.flist-more');
  const open = on => {
    flist.classList.toggle('is-open', on);
    more.setAttribute('aria-expanded', on);
    more.textContent = on ? 'Show less' : 'Show full list';
  };
  more.addEventListener('click', () => open(!flist.classList.contains('is-open')));
}

// The hero picture loops, so it can be paused (WCAG 2.2.2).
const loop = document.querySelector('[data-loop]');
if (loop && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const img = loop.querySelector('img');
  const btn = loop.querySelector('.loop-btn');
  btn.hidden = false;
  btn.addEventListener('click', () => {
    const paused = btn.classList.toggle('is-paused');
    img.src = paused ? loop.dataset.still : loop.dataset.loop;
    btn.setAttribute('aria-label', paused ? 'Play the animation' : 'Pause the animation');
  });
}
