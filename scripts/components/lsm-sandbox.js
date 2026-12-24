/**
 * Interactive PebbleDB LSM-Tree Storage Engine Sandbox + Elastic 3-Tab Stage Controller.
 * Models real PebbleDB mechanics: append-only WAL, sorted MemTable with auto-flush,
 * leveled SSTables (L0/L1), 8-bit Bloom filters with live bit-probe laser beams,
 * write flow particles, and compaction scanline sweeps.
 */

const SAMPLE_KEYS = [
  'user:42', 'cfg:tls', 'node:03', 'sess:a9', 'rate:ip',
  'acct:17', 'tok:f4', 'idx:08', 'meta:v2', 'lock:11',
  'job:88', 'acl:05', 'key:c3', 'peer:09', 'log:21'
];

const MISSING_KEYS = ['ghost:99', 'void:00', 'miss:404', 'none:77'];

function hashBits(key) {
  let h1 = 2166136261;
  let h2 = 5381;
  for (let i = 0; i < key.length; i++) {
    const c = key.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = ((h2 << 5) + h2) ^ c;
  }
  const b1 = Math.abs(h1) % 8;
  let b2 = Math.abs(h2) % 8;
  if (b2 === b1) b2 = (b1 + 3) % 8;
  return [b1, b2];
}

function makeBloom(keys) {
  const bits = Array(8).fill(0);
  keys.forEach((k) => {
    const [b1, b2] = hashBits(k);
    bits[b1] = 1;
    bits[b2] = 1;
  });
  return bits;
}

function bloomMightContain(bits, key) {
  const [b1, b2] = hashBits(key);
  return bits[b1] === 1 && bits[b2] === 1;
}

export function initSandboxTabs() {
  const tablist = document.getElementById('sandbox-tablist');
  if (!tablist) return { activate: () => {} };

  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const indicator = document.getElementById('sandbox-tab-indicator');
  const beam = document.getElementById('sandbox-console-beam');
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
  const leadEl = document.getElementById('sandbox-dynamic-lead');
  const repoLink = document.getElementById('sandbox-repo-link');
  const repoLabel = document.getElementById('sandbox-repo-label');
  const specPlane = document.getElementById('sandbox-spec-plane');
  const specStack = document.getElementById('sandbox-spec-stack');
  const specFocus = document.getElementById('sandbox-spec-focus');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const metaByTab = {
    'tab-aegis': {
      lead: 'A live client-side simulation modeled on Aegis. Switch routing policies, fire traffic bursts, or trip any upstream node circuit breaker to watch L4 forwarding reroute in real time.',
      repoText: 'Inspect Aegis Repo',
      repoHref: 'https://github.com/lazzerex/aegis',
      word: 'AEGIS L4',
      plane: 'L4 TCP Data Plane',
      stack: 'Go 1.25 · Rust Tokio',
      focus: 'Circuit Breaker + Failover'
    },
    'tab-pebbledb': {
      lead: 'A live client-side simulation modeled on PebbleDB. Append keys through the WAL into the sorted MemTable, flush into leveled SSTables, trigger compaction, and watch Bloom filters skip disk reads.',
      repoText: 'Inspect PebbleDB Repo',
      repoHref: 'https://github.com/lazzerex/pebble-db',
      word: 'PEBBLEDB',
      plane: 'Embedded LSM Storage',
      stack: 'Zero-Dep Go · Bloom',
      focus: 'WAL + Compaction + Probes'
    },
    'tab-tracelet': {
      lead: 'A live client-side simulation modeled on Tracelet. Toggle Linux kernel eBPF tracepoints (exec, openat, TCP connect) and watch zero-copy events stream through the BPF ring buffer into Rust.',
      repoText: 'Inspect Tracelet Repo',
      repoHref: 'https://github.com/lazzerex/tracelet',
      word: 'TRACELET',
      plane: 'Linux Kernel Observability',
      stack: 'C eBPF · Rust libbpf-rs',
      focus: 'Zero-Copy BPF RingBuf'
    }
  };

  const bgStage = document.getElementById('sandbox-bg-stage');
  const bgWord = document.getElementById('sandbox-bg-word');

  let activeTab = tabs[0];

  // Pointer-tracked oscilloscope hairline axes across all 3 simulation viewports
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReduced) {
    document.querySelectorAll('[data-sandbox-viewport]').forEach((vp) => {
      vp.addEventListener(
        'pointermove',
        (e) => {
          const rect = vp.getBoundingClientRect();
          vp.style.setProperty('--axis-x', `${(e.clientX - rect.left).toFixed(1)}px`);
          vp.style.setProperty('--axis-y', `${(e.clientY - rect.top).toFixed(1)}px`);
          vp.classList.add('is-tracking');
        },
        { passive: true }
      );
      vp.addEventListener(
        'pointerleave',
        () => {
          vp.classList.remove('is-tracking');
        },
        { passive: true }
      );
    });
  }

  const syncIndicator = (tab) => {
    if (!indicator || !tab) return;
    indicator.style.width = `${tab.offsetWidth}px`;
    indicator.style.transform = `translate3d(${tab.offsetLeft}px, 0, 0)`;
    indicator.style.opacity = '1';
  };

  const triggerBeam = () => {
    if (!beam || prefersReduced) return;
    beam.classList.remove('is-sweeping');
    void beam.offsetWidth;
    beam.classList.add('is-sweeping');
  };

  const activate = (tabId, focusTab = false) => {
    const changed = activeTab && activeTab.id !== tabId;

    tabs.forEach((tab, idx) => {
      const selected = tab.id === tabId;
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('tabindex', selected ? '0' : '-1');
      if (selected) activeTab = tab;

      const panel = panels[idx];
      if (panel) {
        panel.classList.toggle('is-active', selected);
        panel.setAttribute('aria-hidden', String(!selected));
        panel.inert = !selected;
        if (selected && changed && !prefersReduced) {
          panel.classList.remove('is-entering');
          void panel.offsetWidth;
          panel.classList.add('is-entering');
        }
      }
      if (selected && focusTab) tab.focus();
    });

    syncIndicator(activeTab);
    if (changed) triggerBeam();

    const info = metaByTab[tabId];
    if (info) {
      if (leadEl) leadEl.textContent = info.lead;
      if (repoLink) repoLink.href = info.repoHref;
      if (repoLabel) repoLabel.textContent = info.repoText;
      if (specPlane) specPlane.textContent = info.plane;
      if (specStack) specStack.textContent = info.stack;
      if (specFocus) specFocus.textContent = info.focus;
      if (bgWord && info.word) bgWord.textContent = info.word;
    }

    if (bgStage) {
      bgStage.setAttribute('data-active-tab', tabId);
    }
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activate(tab.id, false));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + dir + tabs.length) % tabs.length;
        activate(tabs[nextIdx].id, true);
      }
    });
  });

  window.addEventListener('resize', () => syncIndicator(activeTab), { passive: true });
  requestAnimationFrame(() => syncIndicator(activeTab));

  return { activate };
}

export function initLsmSandbox() {
  const canvas = document.getElementById('lsm-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const walCountEl = document.getElementById('lsm-wal-count');
  const memCountEl = document.getElementById('lsm-mem-count');
  const sstCountEl = document.getElementById('lsm-sst-count');
  const lookupEl = document.getElementById('lsm-lookup-status');

  const putBtn = document.getElementById('lsm-put-btn');
  const burstBtn = document.getElementById('lsm-burst-btn');
  const flushBtn = document.getElementById('lsm-flush-btn');
  const getBtn = document.getElementById('lsm-get-btn');
  const missBtn = document.getElementById('lsm-miss-btn');
  const compactBtn = document.getElementById('lsm-compact-btn');
  const resetBtn = document.getElementById('lsm-reset-btn');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MEM_CAP = 5;

  let palette = readPalette();
  let animRaf = 0;

  const state = {
    width: 760,
    height: 420,
    keyCursor: 0,
    missCursor: 0,
    wal: [],
    mem: [],
    l0: [],
    l1: [],
    allKeys: [],
    highlight: null,
    probeBits: null, // [b1, b2] highlighted during GET
    beams: [],       // { fromCol, toCol, t, color }
    scanSweep: 0,    // 0..1 compaction / flush scanline across SSTables
    lastStatus: 'Ready (2 seeded SSTables)'
  };

  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    return {
      bg: cs.getPropertyValue('--bg').trim() || '#0b0d12',
      surface: cs.getPropertyValue('--surface').trim() || '#12161f',
      surfaceRaised: cs.getPropertyValue('--surface-raised').trim() || '#181e2a',
      ink: cs.getPropertyValue('--ink').trim() || '#f3f5f8',
      muted: cs.getPropertyValue('--muted').trim() || '#98a2b3',
      line: cs.getPropertyValue('--line-strong').trim() || 'rgba(243,245,248,0.22)',
      accent: cs.getPropertyValue('--accent').trim() || '#5b9bff',
      live: cs.getPropertyValue('--signal-live').trim() || '#34d399',
      warn: '#f87171'
    };
  }

  function kickAnim() {
    if (prefersReduced || animRaf) return;
    const step = () => {
      state.beams = state.beams
        .map((b) => ({ ...b, t: b.t + 0.055 }))
        .filter((b) => b.t < 1);

      if (state.scanSweep > 0) {
        state.scanSweep += 0.04;
        if (state.scanSweep >= 1) state.scanSweep = 0;
      }

      const hlActive = state.highlight && performance.now() < state.highlight.until;
      draw();

      if (state.beams.length > 0 || state.scanSweep > 0 || hlActive) {
        animRaf = requestAnimationFrame(step);
      } else {
        state.probeBits = null;
        animRaf = 0;
        draw();
      }
    };
    animRaf = requestAnimationFrame(step);
  }

  function seedInitial() {
    state.keyCursor = 4;
    state.missCursor = 0;
    state.wal = ['user:42=ok', 'cfg:tls=1.3'];
    state.mem = ['cfg:tls', 'user:42'];
    state.l0 = [
      { id: 'L0-01', keys: ['acl:05', 'idx:08', 'node:03'], bloom: makeBloom(['acl:05', 'idx:08', 'node:03']) }
    ];
    state.l1 = [
      { id: 'L1-01', keys: ['acct:17', 'job:88', 'meta:v2', 'sess:a9'], bloom: makeBloom(['acct:17', 'job:88', 'meta:v2', 'sess:a9']) }
    ];
    state.allKeys = ['user:42', 'cfg:tls', 'acl:05', 'idx:08', 'node:03', 'acct:17', 'job:88', 'meta:v2', 'sess:a9'];
    state.highlight = null;
    state.probeBits = null;
    state.beams = [];
    state.scanSweep = 0;
    state.lastStatus = 'Engine ready. PUT keys or run GET lookups.';
    syncTelemetry();
  }

  function setHighlight(zone, label, index = 0, bits = null) {
    state.highlight = {
      zone,
      index,
      label,
      until: performance.now() + (prefersReduced ? 2200 : 1500)
    };
    state.probeBits = bits;
    state.lastStatus = label;
    syncTelemetry();
    draw();
    kickAnim();
  }

  function syncTelemetry() {
    if (walCountEl) walCountEl.textContent = String(state.wal.length);
    if (memCountEl) memCountEl.textContent = `${state.mem.length} / ${MEM_CAP}`;
    if (sstCountEl) sstCountEl.textContent = `L0:${state.l0.length} · L1:${state.l1.length}`;
    if (lookupEl) lookupEl.textContent = state.lastStatus;
  }

  function flushMemTable(silent = false) {
    if (state.mem.length === 0) {
      if (!silent) setHighlight('mem', 'MemTable empty: nothing to flush.');
      return;
    }
    const keys = [...state.mem].sort();
    const id = `L0-${String(state.l0.length + 1).padStart(2, '0')}`;
    state.l0.unshift({ id, keys, bloom: makeBloom(keys) });
    if (state.l0.length > 3) {
      compactLevels(true);
    }
    state.mem = [];
    if (!prefersReduced) {
      state.beams.push({ fromCol: 1, toCol: 2, t: 0, color: palette.accent });
      state.scanSweep = 0.01;
    }
    if (!silent) {
      setHighlight('l0', `Flushed MemTable -> ${id} (${keys.length} keys + Bloom filter)`, 0);
    }
  }

  function compactLevels(silent = false) {
    if (state.l0.length === 0) {
      if (!silent) setHighlight('l1', 'No L0 SSTables to compact.');
      return;
    }
    const merged = new Set();
    state.l0.forEach((t) => t.keys.forEach((k) => merged.add(k)));
    state.l1.forEach((t) => t.keys.forEach((k) => merged.add(k)));
    const sorted = Array.from(merged).sort();
    const mid = Math.ceil(sorted.length / 2);
    const left = sorted.slice(0, mid);
    const right = sorted.slice(mid);
    state.l0 = [];
    state.l1 = [{ id: 'L1-01', keys: left, bloom: makeBloom(left) }];
    if (right.length > 0) {
      state.l1.push({ id: 'L1-02', keys: right, bloom: makeBloom(right) });
    }
    if (!prefersReduced) {
      state.scanSweep = 0.01;
    }
    if (!silent) {
      setHighlight('l1', `Compacted L0 -> L1 (${sorted.length} unique sorted keys)`, 0);
    }
  }

  function putKey() {
    const key = SAMPLE_KEYS[state.keyCursor % SAMPLE_KEYS.length];
    state.keyCursor++;
    state.wal.push(`${key}=v${state.keyCursor}`);
    if (state.wal.length > 18) state.wal.shift();

    if (!state.mem.includes(key)) {
      state.mem.push(key);
      state.mem.sort();
    }
    if (!state.allKeys.includes(key)) {
      state.allKeys.push(key);
    }

    if (!prefersReduced) {
      state.beams.push({ fromCol: 0, toCol: 1, t: 0, color: palette.live });
    }

    if (state.mem.length >= MEM_CAP) {
      flushMemTable(true);
      setHighlight('l0', `PUT ${key} -> MemTable full -> auto-flushed to L0`, 0);
    } else {
      setHighlight('mem', `PUT ${key} -> WAL appended + sorted in MemTable (${state.mem.length}/${MEM_CAP})`);
    }
  }

  function runGet(key) {
    const bits = hashBits(key);
    if (state.mem.includes(key)) {
      setHighlight('mem', `GET ${key} -> HIT in MemTable (0 disk reads)`, 0, bits);
      return;
    }

    let skipped = 0;
    for (let i = 0; i < state.l0.length; i++) {
      const tbl = state.l0[i];
      if (!bloomMightContain(tbl.bloom, key)) {
        skipped++;
        continue;
      }
      if (tbl.keys.includes(key)) {
        setHighlight('l0', `GET ${key} -> HIT in ${tbl.id} (bits [${bits[0]},${bits[1]}] · ${skipped} Bloom skips)`, i, bits);
        return;
      }
    }

    for (let i = 0; i < state.l1.length; i++) {
      const tbl = state.l1[i];
      if (!bloomMightContain(tbl.bloom, key)) {
        skipped++;
        continue;
      }
      if (tbl.keys.includes(key)) {
        setHighlight('l1', `GET ${key} -> HIT in ${tbl.id} (bits [${bits[0]},${bits[1]}] · ${skipped} Bloom skips)`, i, bits);
        return;
      }
    }

    setHighlight('miss', `GET ${key} -> Bloom NEGATIVE on bits [${bits[0]},${bits[1]}] (${skipped} tables skipped)`, 0, bits);
  }

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function draw() {
    const w = state.width;
    const h = state.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle engineering blueprint dot grid
    ctx.fillStyle = palette.line;
    ctx.globalAlpha = 0.3;
    for (let gx = 16; gx < w; gx += 26) {
      for (let gy = 16; gy < h; gy += 26) {
        ctx.fillRect(gx, gy, 1.2, 1.2);
      }
    }
    ctx.globalAlpha = 1;

    const compact = w < 540;
    const pad = compact ? 14 : 22;
    const col1W = Math.round((w - pad * 2) * 0.27);
    const col2W = Math.round((w - pad * 2) * 0.31);
    const col3W = w - pad * 2 - col1W - col2W;

    const topY = 16;
    const boxH = h - 48;
    const walX = pad;
    const memX = walX + col1W;
    const sstX = memX + col2W;
    const wireY = topY + 34;

    const active = state.highlight && performance.now() < state.highlight.until ? state.highlight : null;

    // Flush architectural vertical column divider hairlines (zero nested rounded boxes)
    ctx.save();
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    // Header horizontal rule across entire schematic
    ctx.moveTo(pad, topY + 36);
    ctx.lineTo(w - pad, topY + 36);
    // Vertical column divider hairlines
    ctx.moveTo(memX, topY);
    ctx.lineTo(memX, topY + boxH);
    ctx.moveTo(sstX, topY);
    ctx.lineTo(sstX, topY + boxH);
    ctx.stroke();

    // Active zone top Cobalt accent bar
    const activeColX = active?.zone === 'mem' ? memX : (active?.zone === 'l0' || active?.zone === 'l1') ? sstX : -1;
    const activeColW = active?.zone === 'mem' ? col2W : (active?.zone === 'l0' || active?.zone === 'l1') ? col3W : 0;
    if (activeColX >= 0) {
      ctx.fillStyle = palette.accent;
      ctx.fillRect(activeColX + 1, topY, activeColW - 2, 2);
    }

    // Animated write / flush particle beams along header rail
    state.beams.forEach((b) => {
      const x0 = b.fromCol === 0 ? walX + col1W - 28 : memX + col2W - 28;
      const x1 = b.toCol === 1 ? memX + 28 : sstX + 28;
      const px = x0 + (x1 - x0) * b.t;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(Math.max(x0, px - 22), wireY);
      ctx.lineTo(px, wireY);
      ctx.stroke();
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(px, wireY, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Column Headers
    drawColumnHead(walX, topY, compact ? '01 WAL' : '01 // WAL LOG', 'APPEND-ONLY', active?.zone === 'mem');
    drawColumnHead(memX + 12, topY, compact ? '02 MEM' : '02 // MEMTABLE', `${state.mem.length}/${MEM_CAP} SORTED`, active?.zone === 'mem');
    drawColumnHead(sstX + 12, topY, compact ? '03 SST' : '03 // SSTABLES + BLOOM', `L0:${state.l0.length} · L1:${state.l1.length}`, active?.zone === 'l0' || active?.zone === 'l1');

    // 1. WAL Column Entries
    const visibleWal = state.wal.slice(-8);
    ctx.save();
    ctx.beginPath();
    ctx.rect(walX, topY + 42, col1W - 10, boxH - 46);
    ctx.clip();
    ctx.font = `500 ${compact ? 9 : 11}px "IBM Plex Mono", monospace`;
    visibleWal.forEach((entry, idx) => {
      const ey = topY + 60 + idx * 27;
      if (ey > topY + boxH - 8) return;
      const label = compact ? entry.split('=')[0] : entry;
      const isNewest = idx === visibleWal.length - 1;
      ctx.fillStyle = isNewest ? palette.accent : palette.muted;
      ctx.fillText(`+ ${label}`, walX + 2, ey);
      if (isNewest) {
        ctx.fillStyle = palette.accent;
        ctx.fillRect(walX, ey + 6, col1W - 16, 1);
      }
    });
    ctx.restore();

    // 2. MemTable Column
    const barX = memX + 12;
    const barY = topY + 48;
    const barW = col2W - 24;
    ctx.fillStyle = palette.line;
    ctx.fillRect(barX, barY, barW, 3);
    ctx.fillStyle = state.mem.length >= MEM_CAP - 1 ? palette.accent : palette.live;
    ctx.fillRect(barX, barY, Math.max(4, barW * (state.mem.length / MEM_CAP)), 3);

    ctx.save();
    ctx.beginPath();
    ctx.rect(memX + 8, topY + 56, col2W - 16, boxH - 60);
    ctx.clip();
    ctx.font = `500 ${compact ? 9 : 11}px "IBM Plex Mono", monospace`;
    if (state.mem.length === 0) {
      ctx.fillStyle = palette.muted;
      ctx.fillText(compact ? '(flushed)' : '(flushed to L0)', memX + 12, topY + 80);
    } else {
      state.mem.forEach((k, idx) => {
        const ky = topY + 76 + idx * 32;
        ctx.fillStyle = palette.surface;
        ctx.fillRect(memX + 12, ky - 15, col2W - 24, 24);
        ctx.strokeStyle = active?.zone === 'mem' ? palette.live : palette.line;
        ctx.lineWidth = 1;
        ctx.strokeRect(memX + 12, ky - 15, col2W - 24, 24);
        ctx.fillStyle = active?.zone === 'mem' ? palette.live : palette.accent;
        ctx.fillRect(memX + 12, ky - 15, 2, 24);
        ctx.fillStyle = palette.ink;
        ctx.fillText(k, memX + 20, ky + 1);
      });
    }
    ctx.restore();

    // 3. SSTables + Bloom Filters Column
    let curY = topY + 48;

    const renderTable = (tbl, zone, idx) => {
      const cardH = compact ? 60 : 54;
      if (curY + cardH > topY + boxH - 6) return;
      const isHit = active && active.zone === zone && active.index === idx;
      const rx = sstX + 12;
      const rw = col3W - 12;

      ctx.fillStyle = palette.surface;
      ctx.fillRect(rx, curY, rw, cardH);
      ctx.strokeStyle = isHit ? palette.live : zone === 'l0' ? palette.accent : palette.line;
      ctx.lineWidth = isHit ? 1.5 : 1;
      ctx.strokeRect(rx, curY, rw, cardH);

      // Left edge level notch
      ctx.fillStyle = isHit ? palette.live : zone === 'l0' ? palette.accent : palette.line;
      ctx.fillRect(rx, curY, 2.5, cardH);

      ctx.save();
      ctx.beginPath();
      ctx.rect(rx + 4, curY + 2, rw - 8, cardH - 4);
      ctx.clip();

      ctx.font = `600 ${compact ? 10 : 11}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = zone === 'l0' ? palette.accent : palette.ink;
      ctx.fillText(tbl.id, rx + 10, curY + 18);

      const bitSize = compact ? 6 : 9;
      const bitGap = compact ? 2 : 3;
      const stripW = 8 * bitSize + 7 * bitGap;
      const stripX = compact ? rx + 10 : rx + rw - 10 - stripW;
      const stripY = compact ? curY + 24 : curY + 11;

      tbl.bloom.forEach((bit, bIdx) => {
        const bx = stripX + bIdx * (bitSize + bitGap);
        const isProbed = state.probeBits && (state.probeBits[0] === bIdx || state.probeBits[1] === bIdx);
        ctx.fillStyle = isProbed
          ? (bit ? palette.live : palette.warn)
          : (bit ? (isHit ? palette.live : palette.accent) : palette.line);
        ctx.fillRect(bx, stripY, bitSize, compact ? 5 : 7);

        if (isProbed) {
          ctx.strokeStyle = bit ? palette.live : palette.warn;
          ctx.lineWidth = 1;
          ctx.strokeRect(bx - 1.5, stripY - 1.5, bitSize + 3, (compact ? 5 : 7) + 3);
        }
      });

      ctx.font = `400 ${compact ? 9 : 10}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = palette.muted;
      const preview = compact
        ? `${tbl.keys.length} keys`
        : tbl.keys.slice(0, 3).join(', ') + (tbl.keys.length > 3 ? '…' : '');
      ctx.fillText(preview, rx + 10, compact ? curY + 46 : curY + 37);
      ctx.restore();

      curY += cardH + 10;
    };

    state.l0.forEach((t, i) => renderTable(t, 'l0', i));
    state.l1.forEach((t, i) => renderTable(t, 'l1', i));

    // Crisp horizontal Cobalt laser sweep during Flush / Compaction
    if (state.scanSweep > 0) {
      const sy = topY + 40 + state.scanSweep * (boxH - 48);
      ctx.save();
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sstX + 10, sy);
      ctx.lineTo(w - pad, sy);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawColumnHead(x, y, title, sub, highlighted) {
    ctx.font = '600 10.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = highlighted ? palette.accent : palette.ink;
    ctx.fillText(title, x, y + 14);

    ctx.font = '400 9.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = palette.muted;
    ctx.fillText(sub, x, y + 28);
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

  if (putBtn) putBtn.addEventListener('click', putKey);
  if (burstBtn) {
    burstBtn.addEventListener('click', () => {
      for (let i = 0; i < 4; i++) putKey();
    });
  }
  if (flushBtn) flushBtn.addEventListener('click', () => flushMemTable(false));
  if (getBtn) {
    getBtn.addEventListener('click', () => {
      const target = state.allKeys[Math.floor(Math.random() * state.allKeys.length)] || 'user:42';
      runGet(target);
    });
  }
  if (missBtn) {
    missBtn.addEventListener('click', () => {
      const key = MISSING_KEYS[state.missCursor % MISSING_KEYS.length];
      state.missCursor++;
      runGet(key);
    });
  }
  if (compactBtn) compactBtn.addEventListener('click', () => compactLevels(false));
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      seedInitial();
      draw();
    });
  }

  canvas.addEventListener('click', putKey);

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('themechange', () => {
    palette = readPalette();
    draw();
  });

  seedInitial();
  resize();
}
