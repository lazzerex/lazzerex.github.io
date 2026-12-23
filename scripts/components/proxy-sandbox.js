/**
 * Interactive Hero L4 Proxy & Packet Flow Sandbox (inspired by Aegis / Tracelet).
 * Fully operable via canvas clicks AND accessible keyboard buttons.
 * Respects `prefers-reduced-motion: reduce` and provides a real Pause/Resume control.
 */

export function initProxySandbox() {
  const canvas = document.getElementById('proxy-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const routedEl = document.getElementById('sim-routed');
  const droppedEl = document.getElementById('sim-dropped');
  const policyEl = document.getElementById('sim-policy-label');
  const pauseBtn = document.getElementById('sim-pause-btn');
  const burstBtn = document.getElementById('sim-burst-btn');
  const resetBtn = document.getElementById('sim-reset-btn');
  const policyButtons = Array.from(document.querySelectorAll('[data-sim-policy]'));
  const nodeButtons = Array.from(document.querySelectorAll('[data-sim-node]'));

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = {
    width: 520,
    height: 360,
    policy: 'round-robin',
    paused: prefersReducedMotion,
    rrCursor: 0,
    weightedCursor: 0,
    routed: 0,
    dropped: 0,
    lastSpawn: 0,
    hubPulse: 0,
    packets: [],
    nodes: [
      { id: 0, label: 'NODE 01', weight: 3, healthy: true, active: 0, hit: 0, x: 0, y: 0 },
      { id: 1, label: 'NODE 02', weight: 2, healthy: true, active: 0, hit: 0, x: 0, y: 0 },
      { id: 2, label: 'NODE 03', weight: 1, healthy: true, active: 0, hit: 0, x: 0, y: 0 }
    ],
    ingress: { x: 0, y: 0 },
    hub: { x: 0, y: 0 }
  };

  let palette = readPalette();

  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    return {
      bg: cs.getPropertyValue('--bg').trim() || '#f6f4ef',
      surface: cs.getPropertyValue('--surface').trim() || '#ece8df',
      ink: cs.getPropertyValue('--ink').trim() || '#141413',
      muted: cs.getPropertyValue('--muted').trim() || '#57534e',
      line: cs.getPropertyValue('--line-strong').trim() || 'rgba(20,20,19,0.28)',
      accent: cs.getPropertyValue('--accent').trim() || '#c23023',
      live: cs.getPropertyValue('--signal-live').trim() || '#0e6b5c'
    };
  }

  function layoutNodes() {
    const w = state.width;
    const h = state.height;
    state.ingress = { x: w * 0.14, y: h * 0.5 };
    state.hub = { x: w * 0.48, y: h * 0.5 };
    const ys = [h * 0.22, h * 0.5, h * 0.78];
    state.nodes.forEach((n, idx) => {
      n.x = w * 0.84;
      n.y = ys[idx];
    });
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = rect.width;
    state.height = rect.height;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layoutNodes();
    draw();
  }

  function pickUpstream() {
    const healthy = state.nodes.filter((n) => n.healthy);
    if (healthy.length === 0) return null;

    if (state.policy === 'least-conn') {
      return healthy.reduce((best, cur) => (cur.active < best.active ? cur : best), healthy[0]);
    }

    if (state.policy === 'weighted') {
      const pool = [];
      healthy.forEach((n) => {
        for (let i = 0; i < n.weight; i++) pool.push(n);
      });
      const chosen = pool[state.weightedCursor % pool.length];
      state.weightedCursor++;
      return chosen;
    }

    // Round Robin
    for (let i = 0; i < state.nodes.length; i++) {
      const idx = (state.rrCursor + i) % state.nodes.length;
      if (state.nodes[idx].healthy) {
        state.rrCursor = (idx + 1) % state.nodes.length;
        return state.nodes[idx];
      }
    }
    return healthy[0];
  }

  function spawnPacket(offsetT = 0) {
    const target = pickUpstream();
    if (target) {
      target.active++;
    }
    state.packets.push({
      t: offsetT,
      speed: 0.012 + Math.random() * 0.005,
      targetId: target ? target.id : -1,
      dropped: !target
    });
  }

  function updateHud() {
    if (routedEl) routedEl.textContent = String(state.routed);
    if (droppedEl) droppedEl.textContent = String(state.dropped);
    if (policyEl) {
      const labels = {
        'round-robin': 'Round Robin',
        'least-conn': 'Least Conn',
        weighted: 'Weighted 3:2:1'
      };
      policyEl.textContent = labels[state.policy] || state.policy;
    }
    if (pauseBtn) {
      pauseBtn.textContent = state.paused ? 'Resume' : 'Pause';
      pauseBtn.setAttribute('aria-pressed', String(state.paused));
    }
    nodeButtons.forEach((btn) => {
      const id = Number(btn.getAttribute('data-sim-node'));
      const node = state.nodes[id];
      if (!node) return;
      const tripped = !node.healthy;
      btn.setAttribute('aria-pressed', String(tripped));
      btn.textContent = tripped ? `${node.label}: Tripped` : `${node.label}: OK`;
    });
  }

  function toggleNode(id) {
    const node = state.nodes[id];
    if (!node) return;
    node.healthy = !node.healthy;
    updateHud();
    draw();
  }

  function triggerBurst(count = 5) {
    if (prefersReducedMotion && state.paused) {
      // Even when static under reduced motion, count the logical routing burst immediately
      for (let i = 0; i < count; i++) {
        const target = pickUpstream();
        if (target) {
          state.routed++;
          target.hit = 1;
        } else {
          state.dropped++;
        }
      }
      updateHud();
      draw();
      return;
    }
    for (let i = 0; i < count; i++) {
      spawnPacket(-i * 0.08);
    }
    draw();
  }

  function resetSimulation() {
    state.routed = 0;
    state.dropped = 0;
    state.packets = [];
    state.rrCursor = 0;
    state.weightedCursor = 0;
    state.nodes.forEach((n) => {
      n.healthy = true;
      n.active = 0;
      n.hit = 0;
    });
    updateHud();
    draw();
  }

  function quadPoint(p0, p1, p2, t) {
    const inv = 1 - t;
    return {
      x: inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
      y: inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y
    };
  }

  function draw() {
    const { width: w, height: h, ingress, hub, nodes, packets } = state;
    ctx.clearRect(0, 0, w, h);

    // Subtle coordinate frame ticks (quiet engineering precision)
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ingress.x, ingress.y);
    ctx.lineTo(hub.x, hub.y);
    ctx.stroke();

    // Upstream links
    nodes.forEach((node) => {
      const ctrl = { x: (hub.x + node.x) * 0.5, y: node.y };
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(hub.x, hub.y);
      ctx.quadraticCurveTo(ctrl.x, ctrl.y, node.x, node.y);
      if (!node.healthy) {
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = palette.accent;
        ctx.globalAlpha = 0.55;
      } else {
        ctx.strokeStyle = palette.line;
        ctx.globalAlpha = 1;
      }
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    });

    // Moving packets
    packets.forEach((p) => {
      if (p.t < 0) return;
      let pos;
      if (p.t <= 0.48) {
        const localT = p.t / 0.48;
        pos = {
          x: ingress.x + (hub.x - ingress.x) * localT,
          y: ingress.y
        };
      } else if (p.dropped) {
        const localT = (p.t - 0.48) / 0.52;
        pos = {
          x: hub.x + localT * 42,
          y: hub.y + localT * 58
        };
      } else {
        const node = nodes[p.targetId];
        const localT = (p.t - 0.48) / 0.52;
        const ctrl = { x: (hub.x + node.x) * 0.5, y: node.y };
        pos = quadPoint(hub, ctrl, node, localT);
      }

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = p.dropped ? palette.accent : palette.live;
      ctx.fill();
    });

    const compact = w < 410;
    const ingressW = compact ? 68 : 82;
    const hubW = compact ? 86 : 106;
    const nodeW = compact ? 76 : 92;

    // Ingress node
    drawBoxNode(ingress.x, ingress.y, ingressW, 42, 'INGRESS', ':443', palette.ink, palette.surface, false, compact);

    // Center Aegis Proxy Hub
    if (state.hubPulse > 0.02) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, (compact ? 26 : 34) + (1 - state.hubPulse) * 14, 0, Math.PI * 2);
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = state.hubPulse * 0.45;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
    const allTripped = nodes.every((n) => !n.healthy);
    drawBoxNode(
      hub.x,
      hub.y,
      hubW,
      54,
      'AEGIS L4',
      allTripped ? '503 OPEN' : 'RUST PLANE',
      palette.accent,
      palette.surface,
      true,
      compact
    );

    // Upstream nodes
    nodes.forEach((node) => {
      const border = node.healthy
        ? node.hit > 0.1
          ? palette.live
          : palette.line
        : palette.accent;
      const sub = node.healthy ? `w:${node.weight} · ok` : 'OPEN';
      drawBoxNode(node.x, node.y, nodeW, 44, node.label, sub, border, palette.surface, false, compact);
    });
  }

  function drawBoxNode(cx, cy, w, h, title, subtitle, strokeColor, fillColor, emphasize = false, compact = false) {
    const x = cx - w / 2;
    const y = cy - h / 2;
    ctx.save();
    ctx.fillStyle = fillColor;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = emphasize ? 1.8 : 1.25;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.ink;
    ctx.font = `600 ${compact ? 9.5 : 10.5}px "IBM Plex Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, cx, cy - 7);

    ctx.fillStyle = subtitle === 'OPEN' || subtitle === '503 OPEN' ? palette.accent : palette.muted;
    ctx.font = `500 ${compact ? 8 : 9}px "IBM Plex Mono", monospace`;
    ctx.fillText(subtitle, cx, cy + 9);
    ctx.restore();
  }

  function roundRect(context, x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  function tick(now) {
    if (!state.paused) {
      if (now - state.lastSpawn > 720) {
        spawnPacket(0);
        state.lastSpawn = now;
      }

      state.hubPulse = Math.max(0, state.hubPulse - 0.03);
      state.nodes.forEach((n) => {
        n.hit = Math.max(0, n.hit - 0.04);
      });

      const nextPackets = [];
      for (const p of state.packets) {
        const prevT = p.t;
        p.t += p.speed;
        if (prevT < 0.48 && p.t >= 0.48) {
          state.hubPulse = 1;
          // Re-check node health at proxy midpoint
          if (!p.dropped && !state.nodes[p.targetId].healthy) {
            state.nodes[p.targetId].active = Math.max(0, state.nodes[p.targetId].active - 1);
            const fallback = pickUpstream();
            if (fallback) {
              p.targetId = fallback.id;
              fallback.active++;
            } else {
              p.dropped = true;
              p.targetId = -1;
            }
          }
        }
        if (p.t >= 1) {
          if (p.dropped) {
            state.dropped++;
          } else {
            state.routed++;
            const target = state.nodes[p.targetId];
            if (target) {
              target.active = Math.max(0, target.active - 1);
              target.hit = 1;
            }
          }
          updateHud();
        } else {
          nextPackets.push(p);
        }
      }
      state.packets = nextPackets;
      draw();
    }
    requestAnimationFrame(tick);
  }

  // Canvas hit testing (click ingress for burst, click upstream nodes to toggle breaker)
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (const node of state.nodes) {
      if (Math.abs(x - node.x) <= 50 && Math.abs(y - node.y) <= 26) {
        toggleNode(node.id);
        return;
      }
    }
    triggerBurst(5);
  });

  // Accessible HTML control bindings
  policyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.policy = btn.getAttribute('data-sim-policy') || 'round-robin';
      policyButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updateHud();
      draw();
    });
  });

  nodeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleNode(Number(btn.getAttribute('data-sim-node')));
    });
  });

  if (burstBtn) burstBtn.addEventListener('click', () => triggerBurst(5));
  if (resetBtn) resetBtn.addEventListener('click', resetSimulation);
  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      state.paused = !state.paused;
      updateHud();
    });
  }

  window.addEventListener('themechange', () => {
    palette = readPalette();
    draw();
  });

  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(canvas);
  } else {
    window.addEventListener('resize', resize);
  }

  resize();
  updateHud();
  requestAnimationFrame(tick);
}
