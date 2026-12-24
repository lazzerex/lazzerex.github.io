/**
 * Bookend Interactive 3D Directional-Lit Faceted Architectural Horizon for Contact.
 * Directly mirrors the Hero's triangular faceted 3D polygon terrain across Dark & Light modes.
 * Pauses offscreen and renders a single crisp static architectural frame under reduced motion.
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
  let t = 0.4;
  const pointer = { x: 0.74, tx: 0.74 };

  let isLight = document.documentElement.getAttribute('data-theme') === 'light';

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

  function drawFacet(a, b, c, fade) {
    const ux = b.x - a.x;
    const uy = b.y - a.y;
    const uz = b.elev - a.elev;
    const vx = c.x - a.x;
    const vy = c.y - a.y;
    const vz = c.elev - a.elev;

    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    if (nz < 0) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;

    // Directional key light from upper-right
    const dot = Math.max(0, Math.min(1, nx * 0.62 - ny * 0.48 + nz * 0.62));
    const sideMask = 0.22 + Math.min(1, Math.max(0, (a.xn - 0.14) * 1.16)) * 0.78;
    const spec = Math.pow(dot, 3.4);

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.closePath();

    if (isLight) {
      const alpha = (0.03 + dot * 0.085 + spec * 0.095) * fade * sideMask;
      ctx.fillStyle = `rgba(37, 99, 235, ${alpha.toFixed(3)})`;
      ctx.strokeStyle = `rgba(15, 23, 42, ${((0.065 + spec * 0.11) * fade * sideMask).toFixed(3)})`;
    } else {
      const alpha = (0.06 + dot * 0.18 + spec * 0.24) * fade * sideMask;
      const r = Math.round(32 + dot * 78 + spec * 130);
      const g = Math.round(58 + dot * 102 + spec * 115);
      const bl = Math.round(124 + dot * 124);
      ctx.fillStyle = `rgba(${Math.min(242, r)}, ${Math.min(248, g)}, ${Math.min(255, bl)}, ${alpha.toFixed(3)})`;
      ctx.strokeStyle = `rgba(190, 218, 255, ${((0.09 + spec * 0.34) * fade * sideMask).toFixed(3)})`;
    }
    ctx.lineWidth = 0.9;
    ctx.fill();
    ctx.stroke();
  }

  function draw() {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);

    const rows = 14;
    const cols = w < 640 ? 12 : 22;
    const pts = [];

    for (let r = 0; r < rows; r++) {
      const rowPts = [];
      const zn = r / (rows - 1);
      // Overshoot past 1.32*h on the lowest rows so upward waves and pointer pull
      // never detach from the bottom border or reveal a blank strip above the footer.
      const baseY = h * (0.24 + zn * 1.12);
      for (let c = 0; c < cols; c++) {
        const xn = c / (cols - 1);
        const x = xn * w * 1.06 - w * 0.03;
        const dist = Math.abs(xn - pointer.x);
        const bottomClamp = zn > 0.78 ? Math.max(0.25, 1 - (zn - 0.78) * 3.2) : 1;
        const pull = Math.exp(-dist * dist * 8.5) * 56 * (0.35 + zn * 0.65) * bottomClamp;
        const wave = (Math.sin(xn * 5.6 + t + zn * 2.8) * (17 + zn * 16) + Math.cos(zn * 4.4 - t * 0.7) * 11) * bottomClamp;
        const elev = pull - wave;
        const y = baseY - elev;
        rowPts.push({ x, y, xn, zn, elev: elev * 2.6 });
      }
      pts.push(rowPts);
    }

    for (let r = 0; r < rows - 1; r++) {
      const fade = 0.14 + (r / (rows - 1)) * 0.86;
      for (let c = 0; c < cols - 1; c++) {
        const a = pts[r][c];
        const b = pts[r][c + 1];
        const d = pts[r + 1][c + 1];
        const e = pts[r + 1][c];
        drawFacet(a, b, d, fade);
        drawFacet(a, d, e, fade);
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
    isLight = document.documentElement.getAttribute('data-theme') === 'light';
    draw();
  });

  resize();
}
