const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const limited = navigator.connection?.saveData || navigator.deviceMemory < 3 || navigator.hardwareConcurrency < 3;
const motion = () => !reduced.matches && !limited;

function services(grid) {
  if (!grid) return;
  const cards = [...grid.children].filter((el) => el.matches('article'));
  if (!cards.length) return;
  const filters = document.createElement('div');
  filters.className = 'service-picker';
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', 'Filter services');
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  const groups = ['All', 'Web', 'Business', 'AI', 'Mobile'];
  groups.forEach((label, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.setAttribute('aria-pressed', String(i === 0));
    btn.onclick = () => {
      for (const b of filters.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === btn));
      let count = 0;
      cards.forEach((card) => {
        card.hidden = i !== 0 && card.dataset.category !== label.toLowerCase();
        if (!card.hidden) {
          count++;
          if (motion())
            card.animate?.(
              [
                { opacity: 0.5, transform: 'translateY(6px)' },
                { opacity: 1, transform: 'none' }
              ],
              { duration: 280 }
            );
        }
      });
      status.textContent = count === 1 ? '1 service' : count + ' services';
    };
    filters.append(btn);
  });
  filters.append(status);
  grid.before(filters);
}
services(document.querySelector('#services .subpage-grid-2,.service-grid.is-expanded'));
if (motion() && window.IntersectionObserver) {
  const observer = new IntersectionObserver((entries) =>
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      if (motion())
        target.animate?.(
          [
            { transform: 'translateY(15px)', opacity: 0.65 },
            { transform: 'none', opacity: 1 }
          ],
          { duration: 560, easing: 'cubic-bezier(.2,.7,.2,1)' }
        );
    })
  );
  document
    .querySelectorAll('.section-title,.case-study-head,.subpage-title,.founder-portrait-frame')
    .forEach((el) => observer.observe(el));
  window.addEventListener('pagehide', () => observer.disconnect(), { once: true });
}
const canvas = document.querySelector('#assembly');
if (canvas && window.IntersectionObserver && window.ResizeObserver) {
  import('./stack.js').then(({ paint }) => mount(paint)).catch(() => (canvas.hidden = true));
}
function mount(paint) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const frame = canvas.parentElement;
  const hero = frame.closest('.hero');
  const field = hero.querySelector('.signal-field');
  const pause = frame.querySelector('button');
  let visible = false,
    paused = false,
    raf = 0,
    prev = 0,
    time = 0,
    yaw = 0,
    pitch = 0,
    x = 0,
    y = 0,
    mode = -1,
    pulse = 0,
    slow = 0,
    low = false;
  let pose = [0, 0, 0, 0];
  function size() {
    const width = Math.min(1280, Math.round(frame.clientWidth * Math.min(devicePixelRatio, limited || low ? 1 : 2)));
    if (!width) return;
    canvas.width = width;
    canvas.height = Math.round((width * 492) / 640);
    ctx.setTransform(width / 640, 0, 0, width / 640, 0, 0);
    refresh();
  }
  function draw(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const moving = motion() && !paused && !low;
    pause.hidden = !motion() || low;
    const dt = Math.min(64, now - prev);
    if (moving) raf = requestAnimationFrame(draw);
    if (moving && dt < (innerWidth < 760 ? 32 : 22)) return;
    prev = now;
    if (moving) time += dt;
    const damping = 1 - Math.exp(-dt / 140);
    yaw += (x - yaw) * damping;
    pitch += (y - pitch) * damping;
    const scroll = Math.min(1, Math.max(0, -frame.getBoundingClientRect().top / frame.clientHeight));
    const assembly = Math.max(0, 1 - time / 1100) ** 3;
    pulse *= Math.exp(-dt / 350);
    const start = performance.now();
    if (moving) {
      pose = [
        time,
        yaw + Math.sin(time / 3200) * 0.035 - scroll * 0.16 - assembly * 0.32,
        pitch + scroll * 0.06,
        assembly * 42 + Math.sin(time / 1450) * 3 - scroll * 18 + pulse
      ];
    } else if (!motion() || low) pose = [0, 0, 0, 0];
    if (field) {
      const [clock, turn, tilt] = pose;
      field.style.transform = `translate3d(${turn * 75}px, ${tilt * 110 + Math.sin(clock / 2600) * 18}px, 0)`;
    }
    paint(ctx, ...pose, mode, document.documentElement.dataset.theme === 'light', !limited && !low);
    canvas.classList.add('ready');
    if (moving && performance.now() - start > 24 && ++slow >= 8) {
      low = true;
      size();
    }
  }
  function refresh() {
    cancelAnimationFrame(raf);
    raf = 0;
    if (visible && !document.hidden) raf = requestAnimationFrame(draw);
  }
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  const ro = new ResizeObserver(size);
  function resume() {
    io.observe(frame);
    ro.observe(frame);
    size();
  }
  resume();
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (!motion() || low || paused) return;
    const rect = hero.getBoundingClientRect();
    x = ((e.clientX - rect.left) / rect.width - 0.5) * 0.55;
    y = ((e.clientY - rect.top) / rect.height - 0.5) * 0.21;
  });
  hero.addEventListener('pointerleave', () => {
    x = 0;
    y = 0;
  });
  document.querySelectorAll('.flow-switch button').forEach((el, i) =>
    el.addEventListener('click', () => {
      mode = i;
      frame.parentElement.querySelector('.flow-title span:last-child').textContent = 'A² / 0' + (i + 1);
      pulse = 16;
      refresh();
    })
  );
  pause.onclick = () => {
    paused = !paused;
    pause.textContent = paused ? 'Play motion' : 'Pause motion';
    refresh();
  };
  reduced.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  document.addEventListener('a2stacks-theme-change', refresh);
  window.addEventListener('pagehide', () => {
    visible = false;
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    canvas.width = canvas.height = 0;
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) resume();
  });
}
