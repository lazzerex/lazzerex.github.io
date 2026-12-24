/**
 * Real-Time 3D Directional-Lit Faceted Architectural Terrain + Perspective Orbital Rings
 * for the Hero stage.
 * Pairs a luminous 3D polygonal wave ground plane with precision tilted 3D orbital arcs
 * and subtle travelling signal sparks aligned behind the interactive 3D project stack.
 * Supports Pause/Play toggle, offscreen sleep, and a clean static frame under reduced motion.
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
  let t = 0.65;

  const pointer = { x: 0.72, y: 0.44, tx: 0.72, ty: 0.44 };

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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
  }

  function drawOrbitalStage() {
    // Precision 3D tilted orbital meridian rings framing the right-side 3D project stack
    if (w < 760) return;

    const cx = w * 0.725 + (pointer.x - 0.5) * -14;
    const cy = h * 0.47 + (pointer.y - 0.5) * -10;
    const rxOuter = Math.min(w * 0.31, 410);
    const ryOuter = rxOuter * 0.42;

    const rings = [
      { rx: rxOuter, ry: ryOuter, tilt: -0.24, dash: [], alpha: 0.24, speed: 0.38, color: '91, 155, 255', sparkColor: '#5B9BFF' },
      { rx: rxOuter * 0.78, ry: ryOuter * 0.78, tilt: -0.24, dash: [5, 7], alpha: 0.16, speed: -0.52, color: '186, 214, 255', sparkColor: '#34D399' },
      { rx: rxOuter * 1.16, ry: ryOuter * 1.16, tilt: -0.24, dash: [2, 10], alpha: 0.11, speed: 0.22, color: '148, 163, 184', sparkColor: '#93C5FD' }
    ];

    rings.forEach((ring, idx) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ring.tilt);

      // Subtle full architectural ellipse track
      ctx.beginPath();
      ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
      ctx.setLineDash(ring.dash);
      ctx.strokeStyle = `rgba(${ring.color}, ${ring.alpha})`;
      ctx.lineWidth = idx === 0 ? 1.15 : 0.9;
      ctx.stroke();
      ctx.setLineDash([]);

      // Luminous traveling comet arc segment gliding along the 3D orbit
      const head = t * ring.speed + idx * 2.1;
      const tailLen = 0.72;
      const segs = 18;
      for (let s = 0; s < segs; s++) {
        const a0 = head - (s / segs) * tailLen;
        const a1 = head - ((s + 1) / segs) * tailLen;
        const frac = 1 - s / segs;
        ctx.beginPath();
        ctx.ellipse(0, 0, ring.rx, ring.ry, 0, a1, a0);
        ctx.strokeStyle = `rgba(${ring.color}, ${(frac * 0.72).toFixed(3)})`;
        ctx.lineWidth = idx === 0 ? 1.8 : 1.3;
        ctx.stroke();
      }

      // Crisp orbital beacon dot at comet head
      const hx = Math.cos(head) * ring.rx;
      const hy = Math.sin(head) * ring.ry;
      ctx.fillStyle = ring.sparkColor;
      ctx.beginPath();
      ctx.arc(hx, hy, idx === 0 ? 2.8 : 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Subtle cardinal degree ticks on the primary ring
      if (idx === 0) {
        ctx.strokeStyle = 'rgba(186, 214, 255, 0.34)';
        ctx.lineWidth = 1;
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2;
          const x1 = Math.cos(ang) * (ring.rx - 5);
          const y1 = Math.sin(ang) * (ring.ry - 2.5);
          const x2 = Math.cos(ang) * (ring.rx + 5);
          const y2 = Math.sin(ang) * (ring.ry + 2.5);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }

      ctx.restore();
    });

    // Subtle vertical architectural axis hairlines rising through the stack spine
    ctx.save();
    const axisGrad = ctx.createLinearGradient(cx, cy - rxOuter * 0.75, cx, cy + rxOuter * 0.75);
    axisGrad.addColorStop(0, 'rgba(91, 155, 255, 0)');
    axisGrad.addColorStop(0.5, 'rgba(91, 155, 255, 0.24)');
    axisGrad.addColorStop(1, 'rgba(91, 155, 255, 0)');
    ctx.strokeStyle = axisGrad;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy - rxOuter * 0.75);
    ctx.lineTo(cx, cy + rxOuter * 0.75);
    ctx.stroke();
    ctx.restore();
  }

  function drawFrame() {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);

    // Subtle directional horizon sheen across the upper-right sky
    const skyGrad = ctx.createLinearGradient(w * 0.25, 0, w, h * 0.85);
    skyGrad.addColorStop(0, 'rgba(11, 13, 18, 0)');
    skyGrad.addColorStop(0.55, 'rgba(29, 78, 216, 0.09)');
    skyGrad.addColorStop(1, 'rgba(91, 155, 255, 0.04)');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 1. Sweeping 3D directional-lit faceted polygonal wave terrain
    const cols = w < 640 ? 14 : 24;
    const rows = w < 640 ? 10 : 15;
    const pts = [];

    const camFocal = Math.max(w, h) * 0.88;
    const originX = w * 0.56;
    const originY = h * 0.56;

    for (let r = 0; r < rows; r++) {
      const rowPts = [];
      const zn = r / (rows - 1);
      const depth = 1.62 - zn * 1.2;

      for (let c = 0; c < cols; c++) {
        const xn = c / (cols - 1);
        const worldX = (xn - 0.45) * w * 1.48;
        const worldY = (zn - 0.32) * h * 0.95;

        const ridge =
          Math.sin(xn * 5.4 + t * 0.85 + zn * 2.7) * 36 +
          Math.cos(zn * 4.6 - t * 0.58 + xn * 2.3) * 23;

        const dx = xn - pointer.x;
        const dy = zn * 0.82 + 0.12 - pointer.y;
        const influence = Math.exp(-(dx * dx + dy * dy) * 13);
        const elevation = ridge - influence * 74;

        const scale = camFocal / (camFocal + depth * 410);
        const sx = originX + worldX * scale;
        const sy = originY + (worldY + elevation) * scale;

        rowPts.push({
          x: sx,
          y: sy,
          wx: worldX,
          wy: worldY + elevation,
          wz: depth * 410,
          xn,
          zn,
          influence
        });
      }
      pts.push(rowPts);
    }

    const lvx = (pointer.x - 0.5) * 1.35;
    const lvy = -0.82 + (pointer.y - 0.5) * 0.38;
    const lvz = -0.68;
    const llen = Math.hypot(lvx, lvy, lvz) || 1;
    const lx = lvx / llen;
    const ly = lvy / llen;
    const lz = lvz / llen;

    for (let r = 0; r < rows - 1; r++) {
      const depthFade = 0.25 + (r / (rows - 1)) * 0.75;
      for (let c = 0; c < cols - 1; c++) {
        const p00 = pts[r][c];
        const p10 = pts[r][c + 1];
        const p11 = pts[r + 1][c + 1];
        const p01 = pts[r + 1][c];

        drawFacet(p00, p10, p11, lx, ly, lz, depthFade);
        drawFacet(p00, p11, p01, lx, ly, lz, depthFade);
      }
    }

    // 2. Tilted 3D architectural orbital rings behind the interactive project stack
    drawOrbitalStage();
  }

  function drawFacet(a, b, c, lx, ly, lz, depthFade) {
    const ux = b.wx - a.wx;
    const uy = b.wy - a.wy;
    const uz = b.wz - a.wz;
    const vx = c.wx - a.wx;
    const vy = c.wy - a.wy;
    const vz = c.wz - a.wz;

    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;

    const diff = Math.max(0, nx * lx + ny * ly + nz * lz);
    const spec = Math.pow(diff, 5.0);
    const inf = (a.influence + b.influence + c.influence) / 3;
    const sideMask = 0.42 + Math.min(1, Math.max(0, (a.xn - 0.14) * 1.15)) * 0.58;

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.closePath();

    const fillAlpha = (0.04 + diff * 0.16 + spec * 0.24 + inf * 0.2) * depthFade * sideMask;
    const r = Math.round(34 + diff * 74 + spec * 140 + inf * 35);
    const g = Math.round(58 + diff * 100 + spec * 125 + inf * 55);
    const bl = Math.round(110 + diff * 125 + spec * 55 + inf * 60);
    ctx.fillStyle = `rgba(${Math.min(242, r)}, ${Math.min(246, g)}, ${Math.min(255, bl)}, ${Math.min(0.5, fillAlpha).toFixed(3)})`;
    ctx.fill();

    const edgeAlpha = (0.05 + spec * 0.36 + inf * 0.26) * depthFade * sideMask;
    ctx.strokeStyle = spec > 0.22 || inf > 0.22
      ? `rgba(192, 218, 255, ${Math.min(0.52, edgeAlpha).toFixed(3)})`
      : `rgba(148, 163, 184, ${Math.min(0.16, edgeAlpha).toFixed(3)})`;
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }

  function loop() {
    if (!visible || userPaused) {
      rafId = 0;
      return;
    }
    t += 0.011;
    pointer.x += (pointer.tx - pointer.x) * 0.065;
    pointer.y += (pointer.ty - pointer.y) * 0.065;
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
