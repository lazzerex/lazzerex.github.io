/**
 * Interactive Tracelet Linux eBPF Kernel Observability Sandbox.
 * Visualizes C eBPF tracepoints (exec, openat, tcp_connect) writing structured events
 * across the Kernel/Userspace boundary through a BPF Ring Buffer into Rust `libbpf-rs`.
 */

const SAMPLE_EVENTS = {
  exec: [
    { pid: 4812, detail: 'rustc --edition=2021', lat: '0.14ms' },
    { pid: 4831, detail: 'clang -target bpf -O2', lat: '0.18ms' },
    { pid: 4844, detail: 'go build ./cmd/aegis', lat: '0.22ms' },
    { pid: 4860, detail: 'cargo test --lib', lat: '0.16ms' }
  ],
  open: [
    { pid: 4819, detail: '/etc/ld.so.cache', lat: '0.03ms' },
    { pid: 4831, detail: 'tracelet.bpf.c', lat: '0.04ms' },
    { pid: 4849, detail: '/proc/self/stat', lat: '0.02ms' },
    { pid: 4862, detail: 'pebble/L0-01.sst', lat: '0.05ms' }
  ],
  tcp: [
    { pid: 4812, detail: '10.0.4.12:443 -> SYN', lat: '0.42ms' },
    { pid: 4825, detail: '127.0.0.1:9090 -> OK', lat: '0.11ms' },
    { pid: 4851, detail: '10.0.4.18:5432 -> OK', lat: '0.29ms' },
    { pid: 4865, detail: '127.0.0.1:8080 -> OK', lat: '0.09ms' }
  ]
};

export function initEbpfSandbox() {
  const canvas = document.getElementById('ebpf-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const eventsEl = document.getElementById('ebpf-events-count');
  const ringEl = document.getElementById('ebpf-ring-load');
  const statusEl = document.getElementById('ebpf-status');
  const probeBtns = Array.from(document.querySelectorAll('[data-ebpf-probe]'));
  const burstBtn = document.getElementById('ebpf-burst-btn');
  const pauseBtn = document.getElementById('ebpf-pause-btn');
  const resetBtn = document.getElementById('ebpf-reset-btn');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let palette = readPalette();
  let rafId = 0;
  let visible = false;

  const state = {
    width: 760,
    height: 420,
    paused: prefersReduced,
    probes: { exec: true, open: true, tcp: true },
    ringSlots: Array(12).fill(null),
    ringHead: 0,
    particles: [],
    ripples: [],
    feed: [],
    totalEvents: 0,
    cursor: 0,
    lastSpawn: 0
  };

  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    return {
      bg: cs.getPropertyValue('--bg').trim() || '#0b0d12',
      surface: cs.getPropertyValue('--surface').trim() || '#12161f',
      ink: cs.getPropertyValue('--ink').trim() || '#f3f5f8',
      muted: cs.getPropertyValue('--muted').trim() || '#98a2b3',
      line: cs.getPropertyValue('--line-strong').trim() || 'rgba(243,245,248,0.24)',
      accent: cs.getPropertyValue('--accent').trim() || '#5b9bff',
      live: cs.getPropertyValue('--signal-live').trim() || '#34d399'
    };
  }

  function syncStats(msg) {
    if (eventsEl) eventsEl.textContent = String(state.totalEvents);
    const activeSlots = state.ringSlots.filter(Boolean).length;
    if (ringEl) ringEl.textContent = `${activeSlots} / 12 slots`;
    if (statusEl && msg) statusEl.textContent = msg;
    if (pauseBtn) {
      pauseBtn.textContent = state.paused ? 'Resume' : 'Pause';
      pauseBtn.setAttribute('aria-pressed', String(state.paused));
    }
    probeBtns.forEach((btn) => {
      const key = btn.getAttribute('data-ebpf-probe');
      const on = Boolean(state.probes[key]);
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = `${key.toUpperCase()}: ${on ? 'ON' : 'OFF'}`;
    });
  }

  function emitEvent(preferredType = null) {
    const enabled = Object.keys(state.probes).filter((k) => state.probes[k]);
    if (enabled.length === 0) {
      syncStats('All kernel tracepoints disabled. Enable EXEC, OPEN, or TCP.');
      return;
    }
    const kind = preferredType && state.probes[preferredType]
      ? preferredType
      : enabled[state.cursor % enabled.length];
    state.cursor++;

    const list = SAMPLE_EVENTS[kind];
    const sample = list[state.cursor % list.length];
    state.totalEvents++;

    const evt = {
      kind,
      pid: sample.pid,
      detail: sample.detail,
      lat: sample.lat,
      born: performance.now()
    };

    state.ringSlots[state.ringHead] = { kind, born: performance.now() };
    state.ringHead = (state.ringHead + 1) % state.ringSlots.length;

    state.feed.unshift(evt);
    if (state.feed.length > 6) state.feed.pop();

    const probeIndex = kind === 'exec' ? 0 : kind === 'open' ? 1 : 2;
    state.particles.push({ t: 0, probeIndex, kind, trail: [] });
    if (state.particles.length > 26) state.particles.shift();
    if (!prefersReduced) {
      state.ripples.push({ r: 0, alpha: 0.9, color: kind === 'tcp' ? palette.live : palette.accent });
      if (state.ripples.length > 10) state.ripples.shift();
    }

    syncStats(`RingBuf -> ${kind.toUpperCase()} pid=${evt.pid} ${evt.detail} (${evt.lat})`);
  }

  function seed() {
    state.probes = { exec: true, open: true, tcp: true };
    state.ringSlots = Array(12).fill(null);
    state.ringHead = 0;
    state.particles = [];
    state.feed = [];
    state.totalEvents = 0;
    state.cursor = 0;
    emitEvent('exec');
    emitEvent('tcp');
    emitEvent('open');
    syncStats('eBPF tracepoints attached. Toggle probes or fire a Syscall Burst.');
    draw();
  }

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function draw(now = performance.now()) {
    const w = state.width;
    const h = state.height;
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);

    // Subtle blueprint dot-matrix backdrop
    ctx.fillStyle = palette.line;
    ctx.globalAlpha = 0.28;
    for (let gx = 16; gx < w; gx += 26) {
      for (let gy = 16; gy < h; gy += 26) {
        ctx.fillRect(gx, gy, 1.2, 1.2);
      }
    }
    ctx.globalAlpha = 1;

    const compact = w < 540;
    const pad = compact ? 14 : 24;
    const probeX = pad;
    const probeW = compact ? 92 : 148;
    const ringCX = w * 0.48;
    const ringCY = h * 0.48;
    const ringR = compact ? 42 : 58;
    const feedX = w * 0.65;
    const feedW = w - feedX - pad;

    // Kernel / Userspace vertical boundary line
    ctx.save();
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = palette.line;
    ctx.beginPath();
    ctx.moveTo(ringCX, 16);
    ctx.lineTo(ringCX, h - 42);
    ctx.stroke();
    ctx.restore();

    ctx.font = '600 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = palette.muted;
    ctx.fillText('KERNEL SPACE (eBPF C)', probeX, 20);
    ctx.fillText('USERSPACE (RUST libbpf-rs)', feedX, 20);

    // 3 Kernel Tracepoint Nodes
    const probeMeta = [
      { key: 'exec', title: 'EXEC', sub: 'sched_exec', y: h * 0.24 },
      { key: 'open', title: 'OPEN', sub: 'openat', y: h * 0.48 },
      { key: 'tcp', title: 'TCP', sub: 'v4_connect', y: h * 0.72 }
    ];

    probeMeta.forEach((p, idx) => {
      const on = state.probes[p.key];
      const boxH = compact ? 44 : 52;
      const boxY = p.y - boxH / 2;

      // Wire from probe to Ring Buffer
      ctx.beginPath();
      ctx.moveTo(probeX + probeW, p.y);
      ctx.quadraticCurveTo((probeX + probeW + ringCX) / 2, p.y, ringCX - ringR, ringCY);
      ctx.strokeStyle = on ? palette.line : 'rgba(148,163,184,0.12)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      drawRoundedRect(probeX, boxY, probeW, boxH, 2);
      ctx.fillStyle = palette.surface;
      ctx.fill();
      ctx.strokeStyle = on ? (idx === 2 ? palette.live : palette.accent) : palette.line;
      ctx.lineWidth = on ? 1.4 : 1;
      ctx.stroke();

      // Active hardware notch bar on left edge
      ctx.fillStyle = on ? (idx === 2 ? palette.live : palette.accent) : palette.line;
      ctx.fillRect(probeX, boxY, 2.5, boxH);

      ctx.font = `600 ${compact ? 10 : 11}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = on ? palette.ink : palette.muted;
      ctx.fillText(p.title, probeX + 12, boxY + 20);
      ctx.font = `400 ${compact ? 9 : 10}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = on ? (idx === 2 ? palette.live : palette.accent) : palette.muted;
      ctx.fillText(on ? p.sub : 'detached', probeX + 12, boxY + 36);
    });

    // Wire from Ring Buffer to Userspace Feed
    ctx.beginPath();
    ctx.moveTo(ringCX + ringR, ringCY);
    ctx.lineTo(feedX, ringCY);
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Central BPF Ring Buffer (12 segments)
    const segCount = state.ringSlots.length;
    for (let i = 0; i < segCount; i++) {
      const slot = state.ringSlots[i];
      const a0 = (i / segCount) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((i + 0.78) / segCount) * Math.PI * 2 - Math.PI / 2;
      const fresh = slot && now - slot.born < 1800;
      ctx.beginPath();
      ctx.arc(ringCX, ringCY, ringR, a0, a1);
      ctx.lineWidth = fresh ? 7 : 5;
      ctx.strokeStyle = fresh
        ? (slot.kind === 'tcp' ? palette.live : palette.accent)
        : palette.line;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(ringCX, ringCY, ringR - 11, 0, Math.PI * 2);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = `600 ${compact ? 9 : 10}px "IBM Plex Mono", monospace`;
    ctx.fillStyle = palette.ink;
    ctx.fillText('BPF RING', ringCX, ringCY - 2);
    ctx.font = `400 ${compact ? 8 : 9}px "IBM Plex Mono", monospace`;
    ctx.fillStyle = palette.muted;
    ctx.fillText('ZERO-COPY', ringCX, ringCY + 12);
    ctx.textAlign = 'left';

    // Expanding ring-buffer commit shock-rings
    state.ripples.forEach((rp) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(ringCX, ringCY, ringR + 4 + rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = rp.alpha * 0.45;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    });

    // Rotating write-head pointer notch on BPF Ring Buffer
    const headAngle = ((state.ringHead - 1 + segCount) % segCount) / segCount * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.strokeStyle = palette.live;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(ringCX + Math.cos(headAngle) * (ringR - 9), ringCY + Math.sin(headAngle) * (ringR - 9));
    ctx.lineTo(ringCX + Math.cos(headAngle) * (ringR + 9), ringCY + Math.sin(headAngle) * (ringR + 9));
    ctx.stroke();
    ctx.restore();

    // Animated particles with velocity streaks flowing across boundary
    state.particles.forEach((pt) => {
      const py = probeMeta[pt.probeIndex].y;
      let x, y;
      if (pt.t < 0.5) {
        const u = pt.t * 2;
        x = (probeX + probeW) + (ringCX - ringR - (probeX + probeW)) * u;
        y = py + (ringCY - py) * u;
      } else {
        const u = (pt.t - 0.5) * 2;
        x = (ringCX + ringR) + (feedX - (ringCX + ringR)) * u;
        y = ringCY;
      }
      const color = pt.kind === 'tcp' ? palette.live : palette.accent;
      if (pt.trail && pt.trail.length > 1) {
        ctx.save();
        ctx.beginPath();
        pt.trail.forEach((tp, idx) => (idx === 0 ? ctx.moveTo(tp.x, tp.y) : ctx.lineTo(tp.x, tp.y)));
        ctx.lineTo(x, y);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });

    // Flush Hairline-Divided Userspace Live Stream Column (zero nested rounded card)
    const feedY = 28;
    const feedH = h - 62;
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(feedX, feedY);
    ctx.lineTo(feedX, feedY + feedH);
    ctx.moveTo(feedX, feedY + 24);
    ctx.lineTo(feedX + feedW, feedY + 24);
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.rect(feedX + 2, feedY, feedW - 2, feedH);
    ctx.clip();
    ctx.font = `600 ${compact ? 9 : 10}px "IBM Plex Mono", monospace`;
    ctx.fillStyle = palette.accent;
    ctx.fillText('LIVE TUI STREAM', feedX + 12, feedY + 15);

    state.feed.forEach((evt, idx) => {
      const ey = feedY + 42 + idx * 36;
      if (ey > feedY + feedH - 10) return;
      ctx.font = `600 ${compact ? 9 : 10}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = evt.kind === 'tcp' ? palette.live : palette.accent;
      ctx.fillText(`${evt.kind.toUpperCase()} [${evt.pid}]`, feedX + 12, ey);
      ctx.font = `400 ${compact ? 9 : 10}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = idx === 0 ? palette.ink : palette.muted;
      ctx.fillText(compact ? evt.lat : `${evt.detail} · ${evt.lat}`, feedX + 12, ey + 14);
    });
    ctx.restore();
  }

  function loop(now) {
    if (!visible || state.paused) {
      rafId = 0;
      return;
    }

    if (now - state.lastSpawn > 950) {
      state.lastSpawn = now;
      emitEvent();
    }

    state.particles.forEach((pt) => {
      const compact = state.width < 540;
      const pad = compact ? 14 : 24;
      const probeW = compact ? 92 : 148;
      const ringCX = state.width * 0.48;
      const ringCY = state.height * 0.48;
      const ringR = compact ? 42 : 58;
      const feedX = state.width * 0.65;
      const ys = [state.height * 0.24, state.height * 0.48, state.height * 0.72];
      const py = ys[pt.probeIndex];
      const cx = pt.t < 0.5
        ? (pad + probeW) + (ringCX - ringR - (pad + probeW)) * (pt.t * 2)
        : (ringCX + ringR) + (feedX - (ringCX + ringR)) * ((pt.t - 0.5) * 2);
      const cy = pt.t < 0.5 ? py + (ringCY - py) * (pt.t * 2) : ringCY;
      pt.trail.push({ x: cx, y: cy });
      if (pt.trail.length > 6) pt.trail.shift();
      pt.t += 0.026;
    });
    state.particles = state.particles.filter((pt) => pt.t < 1);
    state.ripples = state.ripples
      .map((rp) => ({ ...rp, r: rp.r + 1.2, alpha: rp.alpha - 0.04 }))
      .filter((rp) => rp.alpha > 0.04);

    // Expire old ring buffer slots after 3s
    state.ringSlots = state.ringSlots.map((s) => (s && now - s.born < 3000 ? s : null));

    draw(now);
    rafId = requestAnimationFrame(loop);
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
    draw();
  }

  probeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-ebpf-probe');
      state.probes[key] = !state.probes[key];
      syncStats(`Tracepoint ${key.toUpperCase()} ${state.probes[key] ? 'attached' : 'detached'}.`);
      draw();
    });
  });

  if (burstBtn) {
    burstBtn.addEventListener('click', () => {
      for (let i = 0; i < 6; i++) emitEvent();
      draw();
    });
  }

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      state.paused = !state.paused;
      syncStats(state.paused ? 'eBPF ring buffer stream paused.' : 'eBPF ring buffer stream resumed.');
      if (!state.paused && visible && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', seed);
  }

  canvas.addEventListener('click', () => {
    emitEvent();
    draw();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible && !state.paused && !rafId) {
          rafId = requestAnimationFrame(loop);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    ).observe(canvas);
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('themechange', () => {
    palette = readPalette();
    draw();
  });

  seed();
  resize();
}
