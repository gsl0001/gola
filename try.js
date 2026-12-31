// The wheel you can hold on the page, and the theme picker.
// The pictures are Gola's own renders: one resting wheel and one per slice. The page only
// swaps them, and it follows the app's rules: hold and let go to pick, a quick tap leaves the
// wheel open (WheelWindow.TapMs), letting go in the middle or pressing Esc picks nothing.

const stage = document.querySelector('[data-stage]');
if (stage) {
  const TAP_MS = 250;
  const HUB = 0.177;     // hub radius as a part of the picture's width
  const SLICES = [
    ['Edge', 'Edge is open, so Gola takes you to it.'],
    ['Claude', 'Claude is open, so Gola takes you to it.'],
    ['ChatGPT', 'ChatGPT is closed, so Gola starts it.'],
    ['File Explorer', 'File Explorer is closed, so Gola starts it.'],
    ['Windows', 'Windows shows everything you have open.'],
    ['System', 'System has Wi-Fi, Bluetooth, sound and power.'],
    ['Tools', 'Tools has a timer, clipboard, screenshots and more.'],
    ['Shelf', 'Shelf keeps the files you send from your phone.'],
  ];
  const phone = document.documentElement.classList.contains('phone');
  const hold = stage.querySelector('.hold');
  const wheel = stage.querySelector('.wheel');
  const say = stage.querySelector('.say');
  const pics = [...wheel.querySelectorAll('img')];   // resting wheel first, then slices 0 to 7
  let mode = '';       // '', 'held' or 'open' (left open by a tap or the keyboard)
  let hot = -1, cx = 0, cy = 0, since = 0, last = null, counted = false;

  const load = () => pics.forEach(p => { if (!p.src) p.src = p.dataset.src; });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '700px' });
    io.observe(stage);
  } else load();

  const light = i => {
    hot = i;
    pics.forEach((p, n) => p.classList.toggle('on', n === i + 1));
    say.textContent = i < 0 ? (phone ? 'Slide to an icon' : 'Move to an icon') : SLICES[i][0];
  };
  const open = (x, y, how) => {
    load();
    const w = stage.clientWidth, h = stage.clientHeight, half = Math.min(wheel.offsetWidth * 0.42, w / 2);
    cx = Math.min(Math.max(x, half), w - half);
    cy = Math.min(Math.max(y, half + 58), h - half - 8);
    wheel.style.left = `${cx}px`;
    wheel.style.top = `${cy}px`;
    mode = how;
    since = performance.now();
    stage.classList.add('is-live');
    light(-1);
  };
  const close = pick => {
    if (!mode) return;
    const i = hot;
    mode = '';
    stage.classList.remove('is-live');
    say.textContent = pick && i >= 0 ? SLICES[i][1] : 'Nothing picked. Try it again.';
    if (pick && i >= 0 && !counted && window.goatcounter && window.goatcounter.count) {
      counted = true;
      window.goatcounter.count({ path: 'try-wheel', title: 'Picked a slice on the page', event: true });
    }
  };
  const at = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const aim = e => {
    const [x, y] = at(e), dx = x - cx, dy = y - cy;
    const i = Math.hypot(dx, dy) < wheel.offsetWidth * HUB ? -1 : Math.round(Math.atan2(dx, -dy) / (Math.PI / 4) + 8) % 8;
    if (i !== hot) light(i);
  };
  const middle = () => [hold.offsetLeft + hold.offsetWidth / 2, hold.offsetTop + hold.offsetHeight / 2];

  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    if (mode === 'open') { e.preventDefault(); aim(e); return; }   // keep focus on the button
    const onHold = hold.contains(e.target);
    // a finger anywhere else on the picture must still scroll the page
    if (!onHold && e.pointerType !== 'mouse') return;
    e.preventDefault();
    hold.focus({ preventScroll: true });
    stage.setPointerCapture(e.pointerId);
    open(...(e.pointerType === 'mouse' ? at(e) : middle()), 'held');
  });
  stage.addEventListener('pointermove', e => { last = e; if (mode) aim(e); });
  stage.addEventListener('pointerleave', () => { last = null; });
  stage.addEventListener('pointerup', e => {
    if (e.button !== 0) return;
    if (mode === 'held') {
      if (hot < 0 && performance.now() - since < TAP_MS) mode = 'open';
      else close(true);
    } else if (mode === 'open') { aim(e); close(true); }
  });
  stage.addEventListener('pointercancel', () => { if (mode === 'held') close(false); });
  stage.addEventListener('contextmenu', e => { if (mode || hold.contains(e.target)) e.preventDefault(); });

  // The real thing: the side button of the mouse, or Ctrl+Alt, with the pointer on the picture.
  let side = false;
  stage.addEventListener('mousedown', e => {
    if (e.button !== 3 && e.button !== 4) return;
    e.preventDefault();
    side = true;
    open(...at(e), 'held');
  });
  addEventListener('mouseup', e => {
    if (!side || (e.button !== 3 && e.button !== 4)) return;
    e.preventDefault();      // or the browser goes back a page
    side = false;
    if (mode === 'held' && hot < 0 && performance.now() - since < TAP_MS) mode = 'open'; else close(true);
  });
  let chord = false;
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && mode) { close(false); return; }
    if (!mode && last && e.ctrlKey && e.altKey && (e.key === 'Control' || e.key === 'Alt')) { e.preventDefault(); chord = true; open(...at(last), 'held'); }
  });
  addEventListener('keyup', e => {
    if (!chord || (e.key !== 'Control' && e.key !== 'Alt')) return;
    e.preventDefault();
    chord = false;
    close(true);
  });
  addEventListener('blur', () => { chord = side = false; if (mode) close(false); });

  hold.addEventListener('keydown', e => {
    const go = e.key === 'Enter' || e.key === ' ';
    if (go) {
      e.preventDefault();
      if (e.repeat) return;
      if (!mode) open(...middle(), 'open'); else close(true);
    } else if (mode === 'open' && /^Arrow/.test(e.key)) {
      e.preventDefault();
      const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
      light(hot < 0 ? 0 : (hot + step + 8) % 8);
    }
  });
  // screen readers send a click with no pointer
  hold.addEventListener('click', e => { if (e.detail === 0 && e.pointerType !== 'mouse' && e.pointerType !== 'touch' && !mode) open(...middle(), 'open'); });
}

const look = document.querySelector('[data-look]');
if (look) {
  const picks = [...document.querySelectorAll('[data-theme]')];
  picks.forEach(b => b.addEventListener('click', async () => {
    picks.forEach(p => p.setAttribute('aria-pressed', p === b));
    const next = new Image();
    next.src = `assets/day/themes/${b.dataset.theme}.webp`;
    try { await next.decode(); } catch { /* show it anyway */ }
    if (b.getAttribute('aria-pressed') !== 'true') return;   // another theme was picked meanwhile
    look.src = next.src;
    look.alt = `Gola's wheel in the ${b.textContent.trim()} theme`;
  }));
}
