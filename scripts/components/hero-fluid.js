/**
 * Real-Time 3D Perspective Topographic Elevation Mesh for the Hero stage.
 * Zero blurry radial glows: renders crisp 3D contour geometry, vertical Z-drop elevation pins
 * under cursor-displaced peaks, architectural `+` vertex reticles, and live geometric signal
 * traces travelling along the routing lattice in Midnight Slate + Studio Cobalt + Emerald.
 * Includes a real Pause/Play toggle and freezes into a crisp static frame under reduced motion.
 */

export function initHeroFluid() {
  const canvas = document.getElementById('hero-fluid-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const toggleBtn = document.getElementById('hero-motion-toggle');
  const heroEl = document.getElementById('top');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let w = 0;
  let h = 0;
  let rafId = 0;
  let visible = true;
  let userPaused = prefersReduced;
  let t = 0.4;

  const pointer = { x: 0.72, y: 0.45, tx: 0.72, ty: 0.45, active: false };

  // Travelling geometric signal pulses along the 3D contour lines
  const pulses = [
    { axis: 'row', line: 4, pos: 0.12, speed: 0.0055, color: 'cobalt' },
    { axis: 'row', line: 9, pos: 0.65, speed: 0.0042, color: 'emerald' },
    { axis: 'row', line: 12, pos: 0.35, speed: 0.006, color: 'cobalt' },
    { axis: 'col', line: 14, pos: 0.2, speed: 0.0048, color: 'cobalt' },
    { axis: 'col', line: 20, pos: 0.75, speed: 0.0052, color: 'emerald' }
  ];

  const syncToggle = () => {
    if (!toggleBtn) return;
    toggleBtn.textContent = userPaused ? 'Play Motion' : 'Pause Motion';
    toggleBtn.setAttribute('aria-pressed', String(userPaused));
    toggleBtn.setAttribute('aria-label', userPaused ? 'Play hero background motion' : 'Pause hero background motion');
    if (heroEl) heroEl.classList.toggle('is-motion-paused', userPaused);
  };

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      syncToggle();
      if (!userPaused && visible && !rafId) {
        rafId = requestAnimationFrame(loop);
      } else if (userPaused && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        drawFrame();
      }
    });
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFrame();
  }

  function onPointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    pointer.ty = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    pointer.active = true;
  }

  function drawFrame() {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);

    const cols = w < 640 ? 14 : 26;
    const rows = w < 640 ? 10 : 16;
    const projected = [];

    const camFocal = Math.max(w, h) * 0.85;
    const originX = w * 0.56;
    const originY = h * 0.56;

    for (let r = 0; r < rows; r++) {
      const rowPts = [];
      const zn = r / (rows - 1);
      const depth = 1.65 - zn * 1.15;

      for (let c = 0; c < cols; c++) {
        const xn = c / (cols - 1);
        const worldX = (xn - 0.44) * w * 1.45;
        const worldY = (zn - 0.36) * h * 0.92;

        const wave =
          Math.sin(xn * 6.2 + t * 0.9 + zn * 2.6) * 20 +
          Math.cos(zn * 5.4 - t * 0.65 + xn * 2.1) * 14;

        const dx = xn - pointer.x;
        const dy = zn * 0.85 + 0.1 - pointer.y;
        const distSq = dx * dx + dy * dy;
        const influence = Math.exp(-distSq * 18);
        const elevation = wave - influence * 62;

        const scale = camFocal / (camFocal + depth * 420);
        const sx = originX + worldX * scale;
        const sy = originY + (worldY + elevation) * scale;
        const baseY = originY + (worldY + wave) * scale;

        rowPts.push({ x: sx, y: sy, baseY, depth: zn, influence });
      }
      projected.push(rowPts);
    }

    // 1. Crisp architectural contour lines (no radial blur)
    ctx.lineWidth = 1;
    for (let r = 0; r < rows; r++) {
      ctx.beginPath();
      for (let c = 0; c < cols; c++) {
        const pt = projected[r][c];
        if (c === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      const alpha = 0.032 + (r / rows) * 0.09;
      ctx.strokeStyle = `rgba(148, 163, 184, ${alpha.toFixed(3)})`;
      ctx.stroke();
    }

    for (let c = 0; c < cols; c += 2) {
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        const pt = projected[r][c];
        if (r === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.048)';
      ctx.stroke();
    }

    // 2. Vertical Z-drop elevation pins & sharp Cobalt filaments under displaced peaks
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const pt = projected[r][c];
        if (pt.influence > 0.16) {
          // Vertical architectural Z-drop stem from lifted vertex down to baseline plane
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(pt.x, pt.baseY);
          ctx.strokeStyle = `rgba(91, 155, 255, ${(pt.influence * 0.48).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          if (c + 1 < cols) {
            const next = projected[r][c + 1];
            ctx.beginPath();
            ctx.moveTo(pt.x, pt.y);
            ctx.lineTo(next.x, next.y);
            ctx.strokeStyle = `rgba(91, 155, 255, ${(pt.influence * 0.45).toFixed(3)})`;
            ctx.stroke();
          }
          if (r + 1 < rows) {
            const down = projected[r + 1][c];
            ctx.beginPath();
            ctx.moveTo(pt.x, pt.y);
            ctx.lineTo(down.x, down.y);
            ctx.strokeStyle = `rgba(91, 155, 255, ${(pt.influence * 0.36).toFixed(3)})`;
            ctx.stroke();
          }
        }

        // Sharp `+` reticle on strongly displaced peaks; crisp dots elsewhere
        if (pt.influence > 0.55) {
          const arm = 4.5;
          ctx.strokeStyle = 'rgba(91, 155, 255, 0.92)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(pt.x - arm, pt.y);
          ctx.lineTo(pt.x + arm, pt.y);
          ctx.moveTo(pt.x, pt.y - arm);
          ctx.lineTo(pt.x, pt.y + arm);
          ctx.stroke();
        } else {
          const dotAlpha = 0.08 + pt.depth * 0.16 + pt.influence * 0.68;
          const radius = 1 + pt.depth * 0.65 + pt.influence * 1.4;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = pt.influence > 0.32
            ? `rgba(91, 155, 255, ${Math.min(0.95, dotAlpha).toFixed(3)})`
            : `rgba(203, 213, 225, ${Math.min(0.38, dotAlpha).toFixed(3)})`;
          ctx.fill();
        }
      }
    }

    // 3. Crisp geometric telemetry signal pulses travelling along lattice edges
    pulses.forEach((p) => {
      const rgb = p.color === 'emerald' ? '52, 211, 153' : '91, 155, 255';
      if (p.axis === 'row' && p.line < rows) {
        const rowPts = projected[p.line];
        const segFloat = p.pos * (cols - 1);
        const i0 = Math.min(cols - 2, Math.max(0, Math.floor(segFloat)));
        const frac = segFloat - i0;
        const a = rowPts[i0];
        const b = rowPts[i0 + 1];
        const hx = a.x + (b.x - a.x) * frac;
        const hy = a.y + (b.y - a.y) * frac;

        // Crisp 2-segment trailing wire
        ctx.beginPath();
        const tailStart = Math.max(0, i0 - 2);
        ctx.moveTo(rowPts[tailStart].x, rowPts[tailStart].y);
        for (let k = tailStart + 1; k <= i0; k++) ctx.lineTo(rowPts[k].x, rowPts[k].y);
        ctx.lineTo(hx, hy);
        ctx.strokeStyle = `rgba(${rgb}, 0.72)`;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Crisp square packet head
        ctx.fillStyle = `rgb(${rgb})`;
        ctx.fillRect(hx - 2.2, hy - 2.2, 4.4, 4.4);
      } else if (p.axis === 'col' && p.line < cols) {
        const segFloat = p.pos * (rows - 1);
        const r0 = Math.min(rows - 2, Math.max(0, Math.floor(segFloat)));
        const frac = segFloat - r0;
        const a = projected[r0][p.line];
        const b = projected[r0 + 1][p.line];
        const hx = a.x + (b.x - a.x) * frac;
        const hy = a.y + (b.y - a.y) * frac;

        ctx.beginPath();
        const tailStart = Math.max(0, r0 - 2);
        ctx.moveTo(projected[tailStart][p.line].x, projected[tailStart][p.line].y);
        for (let k = tailStart + 1; k <= r0; k++) ctx.lineTo(projected[k][p.line].x, projected[k][p.line].y);
        ctx.lineTo(hx, hy);
        ctx.strokeStyle = `rgba(${rgb}, 0.65)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = `rgb(${rgb})`;
        ctx.fillRect(hx - 2, hy - 2, 4, 4);
      }
    });
  }

  function loop() {
    if (!visible || userPaused) {
      rafId = 0;
      return;
    }
    t += 0.011;
    pointer.x += (pointer.tx - pointer.x) * 0.07;
    pointer.y += (pointer.ty - pointer.y) * 0.07;
    pulses.forEach((p) => {
      p.pos += p.speed;
      if (p.pos >= 1) p.pos = 0;
    });
    drawFrame();
    rafId = requestAnimationFrame(loop);
  }

  if ('IntersectionObserver' in window && heroEl) {
    new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible && !userPaused && !rafId) {
          rafId = requestAnimationFrame(loop);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    ).observe(heroEl);
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(canvas);
  } else {
    window.addEventListener('resize', resize);
  }

  syncToggle();
  resize();
  if (!userPaused) {
    rafId = requestAnimationFrame(loop);
  }
}
