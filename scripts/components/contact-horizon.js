/**
 * Bookend Interactive 3D Architectural Horizon Field for the Closing Contact section.
 * Echoes the Hero's 3D topographic lattice as a subtle closing silhouette.
 * Pauses offscreen and renders a single static architectural frame under reduced motion.
 */

export function initContactHorizon() {
  const canvas = document.getElementById('contact-horizon-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0;
  let h = 0;
  let visible = false;
  let rafId = 0;
  let t = 0.2;
  const pointer = { x: 0.78, tx: 0.78 };

  function readColors() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    return isLight
      ? { line: 'rgba(15, 23, 42, 0.09)', accent: 'rgba(29, 78, 216, 0.28)', dot: 'rgba(29, 78, 216, 0.42)' }
      : { line: 'rgba(148, 163, 184, 0.09)', accent: 'rgba(91, 155, 255, 0.34)', dot: 'rgba(91, 155, 255, 0.55)' };
  }

  let colors = readColors();

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);

    const rows = 9;
    const cols = w < 640 ? 14 : 24;

    for (let r = 0; r < rows; r++) {
      const zn = r / (rows - 1);
      const baseY = h * (0.46 + zn * 0.52);
      ctx.beginPath();
      for (let c = 0; c < cols; c++) {
        const xn = c / (cols - 1);
        const x = xn * w;
        const dist = Math.abs(xn - pointer.x);
        const pull = Math.exp(-dist * dist * 14) * 26 * zn;
        const y = baseY + Math.sin(xn * 5.2 + t + zn * 2.2) * (10 + zn * 8) - pull;
        if (c === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = r === rows - 2 ? colors.accent : colors.line;
      ctx.lineWidth = r === rows - 2 ? 1.3 : 1;
      ctx.stroke();

      // Sparse precision nodes on foreground ridge
      if (r >= rows - 3) {
        for (let c = 0; c < cols; c += 3) {
          const xn = c / (cols - 1);
          const x = xn * w;
          const dist = Math.abs(xn - pointer.x);
          const pull = Math.exp(-dist * dist * 14) * 26 * zn;
          const y = baseY + Math.sin(xn * 5.2 + t + zn * 2.2) * (10 + zn * 8) - pull;
          ctx.beginPath();
          ctx.arc(x, y, 1.6, 0, Math.PI * 2);
          ctx.fillStyle = colors.dot;
          ctx.fill();
        }
      }
    }
  }

  function loop() {
    if (!visible || prefersReduced) {
      rafId = 0;
      return;
    }
    t += 0.009;
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    draw();
    rafId = requestAnimationFrame(loop);
  }

  const section = document.getElementById('contact');
  if (section) {
    section.addEventListener(
      'pointermove',
      (e) => {
        const rect = section.getBoundingClientRect();
        if (!rect.width) return;
        pointer.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      },
      { passive: true }
    );

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        (entries) => {
          visible = entries[0].isIntersecting;
          if (visible && !prefersReduced && !rafId) {
            rafId = requestAnimationFrame(loop);
          } else if (!visible && rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        { threshold: 0.05 }
      ).observe(section);
    }
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('themechange', () => {
    colors = readColors();
    draw();
  });

  resize();
}
