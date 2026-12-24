/**
 * Interactive Aegis L4 Proxy & Packet Flow Sandbox.
 * Features dot-matrix engineering grid, live oscilloscope latency sparkline,
 * packet velocity trails, node arrival shock-rings, breaker shake impulse, and live event trace.
 */

export function initProxySandbox() {
  const canvas = document.getElementById('proxy-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const routedEl = document.getElementById('sim-routed');
  const droppedEl = document.getElementById('sim-dropped');
  const latencyEl = document.getElementById('sim-latency');
  const liveLogEl = document.getElementById('sim-live-log');
  const policyEl = document.getElementById('sim-policy-label');
  const pauseBtn = document.getElementById('sim-pause-btn');
  const burstBtn = document.getElementById('sim-burst-btn');
  const resetBtn = document.getElementById('sim-reset-btn');
  const policyButtons = Array.from(document.querySelectorAll('[data-sim-policy]'));
  const nodeButtons = Array.from(document.querySelectorAll('[data-sim-node]'));

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = {
    width: 760,
    height: 420,
    policy: 'round-robin',
    paused: prefersReducedMotion,
    visible: false,
    rafId: 0,
    rrCursor: 0,
    weightedCursor: 0,
    routed: 0,
    dropped: 0,
    lastSpawn: 0,
    hubPulse: 0,
    shakeAmt: 0,
    avgLat: 1.2,
    sparkline: Array(28).fill(1.2),
    packets: [],
    ripples: [],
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
      bg: cs.getPropertyValue('--bg').trim() || '#0b0d12',
      surface: cs.getPropertyValue('--surface').trim() || '#12161f',
      ink: cs.getPropertyValue('--ink').trim() || '#f3f5f8',
      muted: cs.getPropertyValue('--muted').trim() || '#98a2b3',
      line: cs.getPropertyValue('--line-strong').trim() || 'rgba(243,245,248,0.22)',
      lineSoft: cs.getPropertyValue('--line').trim() || 'rgba(243,245,248,0.08)',
      accent: cs.getPropertyValue('--accent').trim() || '#5b9bff',
      live: cs.getPropertyValue('--signal-live').trim() || '#34d399',
      warn: '#f87171'
    };
  }

  function layoutNodes() {
    const w = state.width;
    const h = state.height;
    state.ingress = { x: w * 0.14, y: h * 0.54 };
    state.hub = { x: w * 0.48, y: h * 0.54 };
    const ys = [h * 0.24, h * 0.54, h * 0.82];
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

  function logEvent(msg) {
    if (liveLogEl) liveLogEl.textContent = msg;
  }

  function pushLatency(ms) {
    state.avgLat = state.avgLat * 0.72 + ms * 0.28;
    state.sparkline.push(ms);
    if (state.sparkline.length > 28) state.sparkline.shift();
    if (latencyEl) latencyEl.textContent = `${state.avgLat.toFixed(1)}ms`;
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
      speed: 0.015 + Math.random() * 0.005,
      targetId: target ? target.id : -1,
      dropped: !target,
      trail: []
    });
  }

  function addRipple(x, y, color) {
    if (prefersReducedMotion) return;
    state.ripples.push({ x, y, r: 10, alpha: 0.9, color });
    if (state.ripples.length > 18) state.ripples.shift();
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
    if (!node.healthy) {
      state.shakeAmt = prefersReducedMotion ? 0 : 5.5;
      addRipple(node.x, node.y, palette.warn);
      pushLatency(4.2);
      logEvent(`[BREAKER OPEN] ${node.label} tripped · failing over active flows.`);
    } else {
      addRipple(node.x, node.y, palette.live);
      pushLatency(1.1);
      logEvent(`[BREAKER CLOSED] ${node.label} recovered · rejoined upstream pool.`);
    }
    updateHud();
    draw();
  }

  function triggerBurst(count = 5) {
    if (prefersReducedMotion && state.paused) {
      for (let i = 0; i < count; i++) {
        const target = pickUpstream();
        if (target) {
          state.routed++;
          target.hit = 1;
        } else {
          state.dropped++;
        }
      }
      logEvent(`[BURST +${count}] Dispatched synchronously via ${state.policy}.`);
      updateHud();
      draw();
      return;
    }
    for (let i = 0; i < count; i++) {
      spawnPacket(-i * 0.075);
    }
    logEvent(`[BURST +${count}] TCP:443 ingress spike dispatched (${state.policy}).`);
    draw();
  }

  function resetSimulation() {
    state.routed = 0;
    state.dropped = 0;
    state.packets = [];
    state.ripples = [];
    state.rrCursor = 0;
    state.weightedCursor = 0;
    state.avgLat = 1.2;
    state.sparkline = Array(28).fill(1.2);
    state.nodes.forEach((n) => {
      n.healthy = true;
      n.active = 0;
      n.hit = 0;
    });
    if (latencyEl) latencyEl.textContent = '1.2ms';
    logEvent('Aegis L4 plane reset · all 3 upstream nodes healthy.');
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

  function packetPosition(p) {
    const { ingress, hub, nodes } = state;
    if (p.t <= 0.48) {
      const localT = p.t / 0.48;
      return {
        x: ingress.x + (hub.x - ingress.x) * localT,
        y: ingress.y
      };
    }
    if (p.dropped) {
      const localT = (p.t - 0.48) / 0.52;
      return {
        x: hub.x + localT * 46,
        y: hub.y + localT * 62
      };
    }
    const node = nodes[p.targetId];
    const localT = (p.t - 0.48) / 0.52;
    const ctrl = { x: (hub.x + node.x) * 0.5, y: node.y };
    return quadPoint(hub, ctrl, node, localT);
  }

  function drawGrid(w, h) {
    const spacing = 26;
    ctx.fillStyle = palette.line;
    ctx.globalAlpha = 0.35;
    for (let x = 16; x < w; x += spacing) {
      for (let y = 16; y < h; y += spacing) {
        ctx.fillRect(x, y, 1.2, 1.2);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawOscilloscope(w) {
    const boxW = w < 460 ? 138 : 192;
    const boxH = 44;
    const x = 16;
    const y = 14;

    ctx.save();
    ctx.fillStyle = palette.surface;
    ctx.fillRect(x, y, boxW, boxH);
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, boxW, boxH);

    // Top-left accent corner tick
    ctx.fillStyle = palette.accent;
    ctx.fillRect(x, y, 2, 10);
    ctx.fillRect(x, y, 10, 2);

    ctx.font = '600 8.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = palette.muted;
    ctx.fillText('L4 LATENCY WAVE', x + 9, y + 13);

    ctx.fillStyle = state.avgLat > 3.0 ? palette.warn : palette.live;
    ctx.textAlign = 'right';
    ctx.fillText(`${state.avgLat.toFixed(1)}ms`, x + boxW - 8, y + 13);
    ctx.textAlign = 'left';

    const pts = state.sparkline;
    const sx = x + 8;
    const sw = boxW - 16;
    const sy = y + 37;
    const sh = 18;

    ctx.beginPath();
    pts.forEach((v, idx) => {
      const px = sx + (idx / (pts.length - 1)) * sw;
      const norm = Math.min(1, Math.max(0.08, v / 5.5));
      const py = sy - norm * sh;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = state.avgLat > 3.0 ? palette.warn : palette.accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function draw() {
    const { width: w, height: h, ingress, hub, nodes, packets, ripples } = state;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    if (state.shakeAmt > 0.1) {
      const sx = (Math.random() - 0.5) * state.shakeAmt;
      const sy = (Math.random() - 0.5) * state.shakeAmt;
      ctx.translate(sx, sy);
    }

    drawGrid(w, h);
    drawOscilloscope(w);

    // Ingress -> Hub trunk rail
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(ingress.x, ingress.y);
    ctx.lineTo(hub.x, hub.y);
    ctx.stroke();

    // Upstream spline links
    nodes.forEach((node) => {
      const ctrl = { x: (hub.x + node.x) * 0.5, y: node.y };
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(hub.x, hub.y);
      ctx.quadraticCurveTo(ctrl.x, ctrl.y, node.x, node.y);
      if (!node.healthy) {
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = palette.warn;
        ctx.globalAlpha = 0.65;
      } else {
        ctx.strokeStyle = node.hit > 0.15 ? palette.live : palette.line;
        ctx.globalAlpha = 1;
      }
      ctx.lineWidth = node.hit > 0.15 ? 2 : 1.4;
      ctx.stroke();
      ctx.restore();
    });

    // Expanding architectural arrival / trip shock-rings
    ripples.forEach((rp) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = rp.alpha * 0.65;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();
    });

    // Moving packets with directional velocity trails
    packets.forEach((p) => {
      if (p.t < 0) return;
      const pos = packetPosition(p);
      const color = p.dropped ? palette.warn : p.t <= 0.48 ? palette.accent : palette.live;

      if (p.trail.length > 1) {
        ctx.save();
        ctx.beginPath();
        p.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.lineTo(pos.x, pos.y);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
      }

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });

    const compact = w < 410;
    const ingressW = compact ? 68 : 86;
    const hubW = compact ? 90 : 114;
    const nodeW = compact ? 78 : 98;

    drawBoxNode(ingress.x, ingress.y, ingressW, 44, 'INGRESS', 'TCP :443', palette.ink, palette.surface, false, compact, false);

    if (state.hubPulse > 0.02) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, (compact ? 28 : 36) + (1 - state.hubPulse) * 18, 0, Math.PI * 2);
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = state.hubPulse * 0.55;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
    const allTripped = nodes.every((n) => !n.healthy);
    drawBoxNode(
      hub.x,
      hub.y,
      hubW,
      56,
      'AEGIS L4',
      allTripped ? '503 OPEN' : 'RUST TOKIO',
      allTripped ? palette.warn : palette.accent,
      palette.surface,
      true,
      compact,
      allTripped
    );

    nodes.forEach((node) => {
      const border = node.healthy
        ? node.hit > 0.1
          ? palette.live
          : palette.line
        : palette.warn;
      const sub = node.healthy ? `w:${node.weight} · ${node.active}c` : 'TRIPPED';
      drawBoxNode(node.x, node.y, nodeW, 46, node.label, sub, border, palette.surface, false, compact, !node.healthy);
    });

    ctx.restore();
  }

  function drawBoxNode(cx, cy, w, h, title, subtitle, strokeColor, fillColor, emphasize = false, compact = false, hazard = false) {
    const x = cx - w / 2;
    const y = cy - h / 2;
    ctx.save();
    ctx.fillStyle = fillColor;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = emphasize ? 1.6 : 1.15;
    roundRect(ctx, x, y, w, h, 2);
    ctx.fill();

    if (hazard) {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.16)';
      ctx.lineWidth = 4;
      for (let d = -h; d < w + h; d += 12) {
        ctx.beginPath();
        ctx.moveTo(x + d, y);
        ctx.lineTo(x + d - h, y + h);
        ctx.stroke();
      }
      ctx.restore();
    }

    roundRect(ctx, x, y, w, h, 2);
    ctx.stroke();

    // Precision architectural corner ticks on central router or active node
    if (emphasize || strokeColor === palette.live || hazard) {
      const tk = 6;
      ctx.fillStyle = strokeColor;
      ctx.fillRect(x, y, tk, 2);
      ctx.fillRect(x, y, 2, tk);
      ctx.fillRect(x + w - tk, y + h - 2, tk, 2);
      ctx.fillRect(x + w - 2, y + h - tk, 2, tk);
    }

    ctx.fillStyle = palette.ink;
    ctx.font = `600 ${compact ? 9.5 : 10.5}px "IBM Plex Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, cx, cy - 7);

    ctx.fillStyle = hazard ? palette.warn : palette.muted;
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
    if (!state.visible) {
      state.rafId = 0;
      return;
    }

    if (!state.paused) {
      if (now - state.lastSpawn > 640) {
        spawnPacket(0);
        state.lastSpawn = now;
      }

      state.hubPulse = Math.max(0, state.hubPulse - 0.032);
      state.shakeAmt *= 0.82;
      if (state.shakeAmt < 0.1) state.shakeAmt = 0;

      state.nodes.forEach((n) => {
        n.hit = Math.max(0, n.hit - 0.045);
      });

      state.ripples = state.ripples
        .map((rp) => ({ ...rp, r: rp.r + 1.4, alpha: rp.alpha - 0.038 }))
        .filter((rp) => rp.alpha > 0.04);

      const nextPackets = [];
      for (const p of state.packets) {
        const prevT = p.t;
        if (p.t >= 0) {
          p.trail.push(packetPosition(p));
          if (p.trail.length > 7) p.trail.shift();
        }
        p.t += p.speed;

        if (prevT < 0.48 && p.t >= 0.48) {
          state.hubPulse = 1;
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
            pushLatency(4.8);
            addRipple(state.hub.x + 44, state.hub.y + 60, palette.warn);
            logEvent('[503 DROP] All upstream circuit breakers OPEN.');
          } else {
            state.routed++;
            const target = state.nodes[p.targetId];
            if (target) {
              target.active = Math.max(0, target.active - 1);
              target.hit = 1;
              const lat = Number((0.9 + Math.random() * 0.9 + target.active * 0.25).toFixed(1));
              pushLatency(lat);
              addRipple(target.x, target.y, palette.live);
              if (state.routed % 3 === 0) {
                logEvent(`[L4 -> ${target.label}] TCP:443 200 OK · ${lat}ms (${state.policy})`);
              }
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
    state.rafId = requestAnimationFrame(tick);
  }

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    for (const node of state.nodes) {
      if (Math.abs(x - node.x) <= 52 && Math.abs(y - node.y) <= 28) {
        toggleNode(node.id);
        return;
      }
    }
    triggerBurst(5);
  });

  policyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.policy = btn.getAttribute('data-sim-policy') || 'round-robin';
      policyButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      logEvent(`[POLICY] Switched Aegis router to ${state.policy}.`);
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
      logEvent(state.paused ? 'Aegis L4 traffic stream paused.' : 'Aegis L4 traffic stream resumed.');
      updateHud();
    });
  }

  window.addEventListener('themechange', () => {
    palette = readPalette();
    draw();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        state.visible = entries[0].isIntersecting;
        if (state.visible && !state.rafId) {
          state.rafId = requestAnimationFrame(tick);
        } else if (!state.visible && state.rafId) {
          cancelAnimationFrame(state.rafId);
          state.rafId = 0;
        }
      },
      { threshold: 0.02 }
    ).observe(canvas);
  } else {
    state.visible = true;
    state.rafId = requestAnimationFrame(tick);
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(canvas);
  } else {
    window.addEventListener('resize', resize);
  }

  resize();
  updateHud();
}
