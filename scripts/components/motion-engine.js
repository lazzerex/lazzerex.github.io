/**
 * Unified 60fps Motion Engine.
 * Handles:
 * 1. Architectural split-curtain boot preloader (once per session, reduced-motion safe)
 * 2. Persistent bi-directional scroll choreography (replays cleanly scrolling up & down)
 * 3. Kinetic H. S. Nam Bình scroll-filled outline-to-ink & hover-wave typography
 * 4. Monospace glyph decode on section indices (re-decodes cleanly on re-entry)
 * 5. Scroll-scrubbed word-by-word reading illumination & scroll-drawn dividers
 * 6. Smooth desktop wheel inertia (disabled on touch & reduced motion)
 * 7. GPU-only parallax on media frames, capability columns & scroll telemetry
 * 8. Spring-damped 3D tilt, magnetic buttons, desktop cursor follower & live HCMC clock
 */

let replayBootHandler = null;

export function replayIntroBoot() {
  if (typeof replayBootHandler === 'function') {
    replayBootHandler();
  }
}

export function initMotionEngine() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  initLiveClock();
  initIntroShutter(prefersReduced);
  initKineticName(prefersReduced, finePointer);
  initSplitReveals(prefersReduced);
  initScrambleIndices(prefersReduced);
  initWordScrub(prefersReduced);
  initBioScrub(prefersReduced);
  initScrollLines(prefersReduced);

  if (prefersReduced) return;

  initParallaxLoop();
  initSandboxTilt();

  if (finePointer) {
    initSmoothWheelScroll();
    initMagneticButtons();
    initTiltCards();
    initMonolithParallax();
    initCursorFollower();
  }
}

/**
 * Bright Editorial 3D Faceted Sculpture + Real-Imagery Kinetic Reel Preloader:
 * - Renders a real-time 3D directional-lit rotating torus sculpture behind a crisp alabaster stage
 * - Rapidly cross-cuts through real shipped project captures & photography synced to 00 -> 100%
 * - Stagger-wipes 6 vertical bright alabaster shutter blades upward to reveal the Midnight Slate Hero
 */
function initIntroShutter(prefersReduced) {
  const shutter = document.getElementById('intro-shutter');
  if (!shutter) return;

  const canvas = document.getElementById('intro-boot-canvas');
  const pctEl = document.getElementById('intro-pct');
  const barEl = document.getElementById('intro-progress-bar');
  const stageEl = document.getElementById('intro-stage-label');
  const captionEl = document.getElementById('intro-reel-caption');
  const idxEl = document.getElementById('intro-reel-idx');
  const slides = Array.from(document.querySelectorAll('#intro-reel .intro-reel__slide'));

  const reelMeta = [
    { stage: '01 / WordRush', caption: 'WordRush · Multiplayer Web App' },
    { stage: '02 / Aegis L4', caption: 'Aegis · Go & Rust L4 Proxy' },
    { stage: '03 / Shizu', caption: 'Shizu · Rust Terminal Editor' },
    { stage: '04 / Rustrial OS', caption: 'Rustrial OS · x86-64 Kernel' },
    { stage: '05 / Portfolio', caption: 'H. S. Nam Bình · Selected Works' }
  ];

  // Precompute 3D torus surface vertices (bright architectural sculpture)
  const U_STEPS = 22;
  const V_STEPS = 10;
  const R_MAJOR = 1.65;
  const R_MINOR = 0.48;
  const torusPts = [];
  for (let i = 0; i < U_STEPS; i++) {
    const u = (i / U_STEPS) * Math.PI * 2;
    const row = [];
    for (let j = 0; j < V_STEPS; j++) {
      const v = (j / V_STEPS) * Math.PI * 2;
      const x = (R_MAJOR + R_MINOR * Math.cos(v)) * Math.cos(u);
      const y = (R_MAJOR + R_MINOR * Math.cos(v)) * Math.sin(u);
      const z = R_MINOR * Math.sin(v);
      row.push([x, y, z]);
    }
    torusPts.push(row);
  }

  let bootRaf = 0;
  let liftTimer = 0;
  let hideTimer = 0;
  let lastSlideIdx = -1;

  const drawBootCanvas = (progress, now) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;
    const scale = Math.min(w, h) * (0.28 + progress * 0.04);

    const ax = 0.65 + progress * 0.9 + now * 0.00025;
    const ay = 0.4 + progress * 1.45 + now * 0.00035;
    const cosX = Math.cos(ax);
    const sinX = Math.sin(ax);
    const cosY = Math.cos(ay);
    const sinY = Math.sin(ay);

    // Transform vertices
    const proj = [];
    for (let i = 0; i < U_STEPS; i++) {
      const row = [];
      for (let j = 0; j < V_STEPS; j++) {
        const [x0, y0, z0] = torusPts[i][j];
        // Rotate Y then X
        const x1 = x0 * cosY + z0 * sinY;
        const z1 = -x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;

        const persp = 5.4 / (5.4 + z2);
        row.push({
          x: cx + x1 * scale * persp,
          y: cy + y2 * scale * persp,
          x3: x1,
          y3: y2,
          z3: z2
        });
      }
      proj.push(row);
    }

    // Build directional-lit facets & painter-sort back-to-front
    const faces = [];
    const lx = -0.45;
    const ly = -0.65;
    const lz = -0.61;

    for (let i = 0; i < U_STEPS; i++) {
      const ni = (i + 1) % U_STEPS;
      for (let j = 0; j < V_STEPS; j++) {
        const nj = (j + 1) % V_STEPS;
        const p0 = proj[i][j];
        const p1 = proj[ni][j];
        const p2 = proj[ni][nj];
        const p3 = proj[i][nj];

        const ux = p1.x3 - p0.x3;
        const uy = p1.y3 - p0.y3;
        const uz = p1.z3 - p0.z3;
        const vx = p3.x3 - p0.x3;
        const vy = p3.y3 - p0.y3;
        const vz = p3.z3 - p0.z3;

        let nx = uy * vz - uz * vy;
        let ny = uz * vx - ux * vz;
        let nz = ux * vy - uy * vx;
        const len = Math.hypot(nx, ny, nz) || 1;
        nx /= len;
        ny /= len;
        nz /= len;

        // Back-face cull for crisp solid architectural form
        if (nz > 0.15) continue;

        const diff = Math.max(0, -(nx * lx + ny * ly + nz * lz));
        const spec = Math.pow(Math.max(0, -(nx * -0.25 + ny * -0.45 + nz * -0.85)), 12);
        const depth = (p0.z3 + p1.z3 + p2.z3 + p3.z3) * 0.25;
        faces.push({ p0, p1, p2, p3, diff, spec, depth });
      }
    }

    faces.sort((a, b) => b.depth - a.depth);

    faces.forEach((f) => {
      ctx.beginPath();
      ctx.moveTo(f.p0.x, f.p0.y);
      ctx.lineTo(f.p1.x, f.p1.y);
      ctx.lineTo(f.p2.x, f.p2.y);
      ctx.lineTo(f.p3.x, f.p3.y);
      ctx.closePath();

      // Bright studio aluminum-silver + crisp cobalt specular facets
      const r = Math.round(218 + f.diff * 35 - f.spec * 65);
      const g = Math.round(225 + f.diff * 28 - f.spec * 30);
      const b = Math.round(238 + f.diff * 17);
      ctx.fillStyle = f.spec > 0.38
        ? `rgba(29, 78, 216, ${(0.22 + f.spec * 0.55).toFixed(3)})`
        : `rgba(${r}, ${g}, ${b}, 0.84)`;
      ctx.fill();

      ctx.strokeStyle = f.spec > 0.25
        ? 'rgba(29, 78, 216, 0.38)'
        : 'rgba(15, 23, 42, 0.09)';
      ctx.lineWidth = 0.85;
      ctx.stroke();
    });
  };

  const runBootSequence = (forceReplay = false) => {
    if (bootRaf) cancelAnimationFrame(bootRaf);
    if (liftTimer) clearTimeout(liftTimer);
    if (hideTimer) clearTimeout(hideTimer);

    if (prefersReduced && !forceReplay) {
      shutter.hidden = true;
      return;
    }

    if (forceReplay) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      shutter.classList.remove('is-lifted');
      shutter.hidden = false;
      document.documentElement.removeAttribute('data-intro');
      shutter.querySelectorAll('.intro-shutter__svg path, .intro-shutter__svg rect').forEach((node) => {
        node.style.animation = 'none';
        void node.getBoundingClientRect();
        node.style.animation = '';
      });
    }

    lastSlideIdx = -1;

    try {
      sessionStorage.setItem('lazzerex_intro_seen', '1');
    } catch {}

    const duration = 1180;
    let start = null;

    const animateBoot = (now) => {
      if (start === null) start = now;
      const raw = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = 1 - Math.pow(1 - raw, 2.6);
      const pct = Math.round(eased * 100);

      if (pctEl) pctEl.textContent = String(pct).padStart(2, '0');
      if (barEl) barEl.style.transform = `scaleX(${eased.toFixed(3)})`;

      const slideIdx = Math.min(reelMeta.length - 1, Math.floor(raw * reelMeta.length));
      if (slideIdx !== lastSlideIdx) {
        lastSlideIdx = slideIdx;
        slides.forEach((img, i) => img.classList.toggle('is-active', i === slideIdx));
        if (stageEl) stageEl.textContent = reelMeta[slideIdx].stage;
        if (captionEl) captionEl.textContent = reelMeta[slideIdx].caption;
        if (idxEl) idxEl.textContent = `${String(slideIdx + 1).padStart(2, '0')} / ${String(reelMeta.length).padStart(2, '0')}`;
      }

      drawBootCanvas(eased, now);

      if (raw < 1) {
        bootRaf = requestAnimationFrame(animateBoot);
        return;
      }

      liftTimer = window.setTimeout(() => {
        shutter.classList.add('is-lifted');
        document.documentElement.setAttribute('data-intro', 'done');
        triggerHeroVisible();
      }, 140);

      hideTimer = window.setTimeout(() => {
        shutter.hidden = true;
      }, 1150);
    };

    bootRaf = requestAnimationFrame(animateBoot);
  };

  replayBootHandler = () => runBootSequence(true);

  const replayBtn = document.getElementById('replay-boot-btn');
  if (replayBtn) {
    replayBtn.addEventListener('click', () => runBootSequence(true));
  }

  const alreadyDone =
    prefersReduced ||
    document.documentElement.getAttribute('data-intro') === 'done';

  if (alreadyDone) {
    shutter.hidden = true;
    return;
  }

  runBootSequence(false);
}

function triggerHeroVisible() {
  requestAnimationFrame(() => {
    document.querySelectorAll('.hero [data-split-line], .hero [data-reveal], .hero [data-curtain]').forEach((el) => {
      el.setAttribute('data-visible', 'true');
    });
  });
}

/**
 * Persistent Kinetic Typography Showcase for "H. S. NAM BÌNH":
 * - Replays character-by-character entrance cleanly whenever scrolling up or down into Manifesto
 * - Continuous scroll-linked outline-to-ink clip-path sweep + horizontal glide both ways
 * - Interactive magnetic wave across letters on desktop pointer hover
 */
function initKineticName(prefersReduced, finePointer) {
  const el = document.querySelector('[data-kinetic-name]');
  if (!el) return;

  const rawText = el.getAttribute('data-kinetic-name') || el.textContent.trim();
  const chars = Array.from(rawText);

  const makeRow = (cls) =>
    `<span class="kname__layer ${cls}">${chars
      .map((ch, idx) => {
        const display = ch === ' ' ? '&nbsp;' : ch;
        return `<span class="kname__char" data-char-idx="${idx}" style="--char-i: ${idx}">${display}</span>`;
      })
      .join('')}</span>`;

  el.innerHTML = `<div class="kname__track">${makeRow('kname__outline')}${makeRow('kname__fill')}</div>`;

  if (prefersReduced) {
    el.setAttribute('data-visible', 'true');
    el.style.setProperty('--kname-fill', '1');
    el.style.setProperty('--kname-shift', '0px');
    return;
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          el.setAttribute('data-visible', 'true');
        } else {
          const r = entry.boundingClientRect;
          if (r.bottom < -60 || r.top > window.innerHeight + 60) {
            el.setAttribute('data-visible', 'false');
          }
        }
      },
      { threshold: 0 }
    );
    io.observe(el);
  } else {
    el.setAttribute('data-visible', 'true');
  }

  const updateScroll = () => {
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.bottom < -120 || rect.top > vh + 120) return;

    const fillProgress = Math.min(1, Math.max(0.08, (vh * 0.96 - rect.top) / (vh * 0.56)));
    const glideProgress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
    const shiftPx = glideProgress * 72;

    el.style.setProperty('--kname-fill', fillProgress.toFixed(3));
    el.style.setProperty('--kname-shift', `${shiftPx.toFixed(1)}px`);
  };

  let ticking = false;
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        updateScroll();
      });
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScroll();

  if (finePointer) {
    const outlineChars = Array.from(el.querySelectorAll('.kname__outline .kname__char'));
    const fillChars = Array.from(el.querySelectorAll('.kname__fill .kname__char'));

    const applyWave = (hoverIdx) => {
      outlineChars.forEach((_, idx) => {
        const dist = Math.abs(idx - hoverIdx);
        const lift = dist === 0 ? -12 : dist === 1 ? -6 : dist === 2 ? -2 : 0;
        const skew = dist === 0 ? -5 : dist === 1 ? -2 : 0;
        const t = lift !== 0 ? `translate3d(0, ${lift}px, 0) skewX(${skew}deg)` : '';
        outlineChars[idx].style.transform = t;
        fillChars[idx].style.transform = t;
        fillChars[idx].classList.toggle('is-lit', dist <= 1);
      });
    };

    const clearWave = () => {
      outlineChars.forEach((c, idx) => {
        c.style.transform = '';
        fillChars[idx].style.transform = '';
        fillChars[idx].classList.remove('is-lit');
      });
    };

    el.addEventListener('pointermove', (e) => {
      const charEl = e.target.closest('.kname__char');
      if (!charEl) return;
      applyWave(Number(charEl.getAttribute('data-char-idx')));
    });

    el.addEventListener('pointerleave', clearWave);
  }
}

/**
 * Persistent monospace glyph decode for `.section-index` labels:
 * re-decodes cleanly whenever you scroll back into a section from above or below.
 */
function initScrambleIndices(prefersReduced) {
  const indices = Array.from(document.querySelectorAll('.section-index'));
  if (indices.length === 0) return;

  indices.forEach((el) => {
    if (!el.dataset.origText) el.dataset.origText = el.textContent;
  });

  if (prefersReduced || !('IntersectionObserver' in window)) {
    indices.forEach((el) => el.setAttribute('data-visible', 'true'));
    return;
  }

  const glyphs = '0123456789ABCDEF/_:.';
  const running = new WeakMap();

  const scramble = (el) => {
    const prev = running.get(el);
    if (prev) cancelAnimationFrame(prev);

    const original = el.dataset.origText || el.textContent;
    const totalFrames = 14;
    let frame = 0;

    const tick = () => {
      frame++;
      const revealed = Math.floor((frame / totalFrames) * original.length);
      let out = '';
      for (let i = 0; i < original.length; i++) {
        const ch = original[i];
        if (i < revealed || ch === ' ' || ch === '/' || ch === '·') {
          out += ch;
        } else {
          out += glyphs[(i * 7 + frame * 3) % glyphs.length];
        }
      }
      el.textContent = out;
      if (frame < totalFrames) {
        running.set(el, requestAnimationFrame(tick));
      } else {
        el.textContent = original;
        running.delete(el);
      }
    };

    running.set(el, requestAnimationFrame(tick));
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        if (entry.isIntersecting) {
          if (el.getAttribute('data-visible') !== 'true') {
            el.setAttribute('data-visible', 'true');
            scramble(el);
          }
        } else {
          const r = entry.boundingClientRect;
          if (r.bottom < -40 || r.top > window.innerHeight + 40) {
            el.setAttribute('data-visible', 'false');
          }
        }
      });
    },
    { threshold: 0 }
  );

  indices.forEach((el) => io.observe(el));
}

/**
 * Scroll-scrubbed editorial reading contrast progression for Section 05 About bio paragraphs.
 * Each paragraph illuminates smoothly to full crisp ink as it enters center viewport.
 */
function initBioScrub(prefersReduced) {
  const paras = Array.from(document.querySelectorAll('[data-bio-scrub] .bio-para'));
  if (paras.length === 0) return;

  if (prefersReduced) {
    paras.forEach((p) => (p.style.opacity = '1'));
    return;
  }

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    paras.forEach((p) => {
      const rect = p.getBoundingClientRect();
      const center = rect.top + rect.height * 0.5;
      const dist = Math.abs(center - vh * 0.46) / (vh * 0.5);
      const focus = Math.max(0, Math.min(1, 1 - dist * 0.85));
      const opacity = 0.48 + focus * 0.52;
      p.style.opacity = opacity.toFixed(3);
    });
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

function initScrollLines(prefersReduced) {
  const lines = Array.from(document.querySelectorAll('[data-scroll-line]'));
  if (lines.length === 0) return;

  if (prefersReduced) {
    lines.forEach((el) => (el.style.transform = 'scaleX(1)'));
    return;
  }

  const update = () => {
    const vh = window.innerHeight;
    lines.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (vh * 0.94 - rect.top) / (vh * 0.42)));
      el.style.transform = `scaleX(${progress.toFixed(3)})`;
    });
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

function initLiveClock() {
  const clockEls = document.querySelectorAll('[data-hcmc-clock]');
  if (clockEls.length === 0) return;

  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  const update = () => {
    const str = `HCMC · ${fmt.format(new Date())} ICT`;
    clockEls.forEach((el) => {
      el.textContent = str;
    });
  };

  update();
  window.setInterval(update, 1000);
}

/**
 * Persistent Bi-Directional Scroll Reveals:
 * Elements reveal cleanly when entering from top OR bottom and reset cleanly
 * only once fully outside the viewport (hysteresis prevents flicker).
 */
function initSplitReveals(prefersReduced) {
  const revealEls = Array.from(
    document.querySelectorAll('[data-reveal], [data-split-line], [data-curtain], [data-split-reveal], #portrait-frame')
  );
  if (revealEls.length === 0) return;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.setAttribute('data-visible', 'true'));
    return;
  }

  const introRunning = document.documentElement.getAttribute('data-intro') !== 'done';
  if (!introRunning) {
    triggerHeroVisible();
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const vh = window.innerHeight;
      entries.forEach((entry) => {
        const el = entry.target;
        if (entry.isIntersecting) {
          el.setAttribute('data-visible', 'true');
        } else {
          const r = entry.boundingClientRect;
          // Reset cleanly only once completely outside the viewport with 50px margin
          if (r.bottom < -50 || r.top > vh + 50) {
            el.setAttribute('data-visible', 'false');
          }
        }
      });
    },
    { threshold: 0, rootMargin: '0px 0px -24px 0px' }
  );

  revealEls.forEach((el) => {
    if (!el.closest('.hero')) {
      observer.observe(el);
    }
  });

  // Also observe Hero itself so scrolling all the way back to top replays Hero reveals cleanly!
  const heroSec = document.getElementById('top');
  if (heroSec) {
    const heroItems = Array.from(heroSec.querySelectorAll('[data-split-line], [data-reveal], [data-curtain]'));
    let heroLeftOnce = false;
    new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry.isIntersecting && entry.boundingClientRect.bottom < -80) {
          heroLeftOnce = true;
          heroItems.forEach((el) => el.setAttribute('data-visible', 'false'));
        } else if (entry.isIntersecting && heroLeftOnce) {
          triggerHeroVisible();
        }
      },
      { threshold: 0 }
    ).observe(heroSec);
  }
}

function initWordScrub(prefersReduced) {
  const containers = Array.from(document.querySelectorAll('[data-word-scrub]'));
  if (containers.length === 0) return;

  const groups = containers.map((el) => {
    const raw = el.textContent.trim().replace(/\s+/g, ' ');
    const words = raw.split(' ');
    el.innerHTML = words
      .map((word) => `<span class="scrub-word">${word}</span>`)
      .join(' ');
    return {
      el,
      spans: Array.from(el.querySelectorAll('.scrub-word'))
    };
  });

  if (prefersReduced) {
    groups.forEach((g) => g.spans.forEach((s) => (s.style.opacity = '1')));
    return;
  }

  const updateScrub = () => {
    const vh = window.innerHeight;
    groups.forEach(({ el, spans }) => {
      const rect = el.getBoundingClientRect();
      const midpoint = rect.top + rect.height * 0.5;
      const start = vh * 0.92;
      const end = vh * 0.45;
      let progress = Math.min(1, Math.max(0, (start - rect.top) / Math.max(1, start - end)));

      if (midpoint <= vh * 0.52) {
        progress = 1;
      }

      const total = spans.length;
      spans.forEach((span, idx) => {
        const threshold = idx / Math.max(1, total);
        const lit = Math.min(1, Math.max(0, (progress - threshold * 0.84) / 0.16));
        span.style.opacity = (0.28 + lit * 0.72).toFixed(3);
      });
    });
  };

  window.addEventListener('scroll', updateScrub, { passive: true });
  window.addEventListener('resize', updateScrub, { passive: true });
  updateScrub();
}

function initSmoothWheelScroll() {
  let targetY = window.scrollY;
  let currentY = window.scrollY;
  let rafId = null;

  const getMaxScroll = () =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const stop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    document.documentElement.classList.remove('has-smooth-wheel');
    targetY = window.scrollY;
    currentY = window.scrollY;
  };

  const step = () => {
    const diff = targetY - currentY;
    if (Math.abs(diff) < 0.6) {
      window.scrollTo(0, Math.round(targetY));
      stop();
      return;
    }
    currentY += diff * 0.12;
    window.scrollTo(0, currentY);
    rafId = requestAnimationFrame(step);
  };

  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if (document.body.classList.contains('scroll-locked')) return;
      if (e.target.closest('.drawer__body, .mobile-sheet, .cmdk__list, input, textarea, select')) return;

      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || (e.shiftKey && e.target.closest('.lab-track'))) {
        return;
      }

      e.preventDefault();

      if (rafId === null) {
        currentY = window.scrollY;
        targetY = currentY;
        document.documentElement.classList.add('has-smooth-wheel');
      }

      const lineMultiplier = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      const delta = e.deltaY * lineMultiplier;
      targetY = Math.min(getMaxScroll(), Math.max(0, targetY + delta));

      if (rafId === null) {
        rafId = requestAnimationFrame(step);
      }
    },
    { passive: false }
  );

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
      stop();
    }
  });
  window.addEventListener('pointerdown', stop, { passive: true });
  window.addEventListener('hashchange', stop, { passive: true });
}

function initParallaxLoop() {
  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
  const scrollPctEl = document.getElementById('portrait-scroll-pct');
  if (parallaxEls.length === 0 && !scrollPctEl) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    const isDesktopCols = window.innerWidth >= 680;

    if (scrollPctEl) {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - vh);
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100)));
      scrollPctEl.textContent = `SCR ${String(pct).padStart(2, '0')}%`;
    }

    parallaxEls.forEach((el) => {
      if (el.hasAttribute('data-parallax-desktop') && !isDesktopCols) {
        el.style.transform = '';
        return;
      }
      const speed = parseFloat(el.getAttribute('data-parallax') || '0.12');
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120) return;
      const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      const shift = centerOffset * speed * 140;
      const scale = el.hasAttribute('data-parallax-scale') ? ' scale(1.08)' : '';
      el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)${scale}`;
    });
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

/**
 * Scroll-linked 3D perspective lock-in for Section 02 Interactive Sandbox workbench.
 * Tilts gracefully into orthographic plane as it enters center viewport, bi-directionally.
 */
function initSandboxTilt() {
  const stage = document.querySelector('[data-sandbox-tilt]');
  if (!stage) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    if (window.innerWidth < 768) {
      stage.style.transform = '';
      return;
    }
    const rect = stage.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.bottom < -120 || rect.top > vh + 120) return;

    const progress = Math.min(1, Math.max(0, (vh * 0.94 - rect.top) / (vh * 0.52)));
    const eased = 1 - Math.pow(1 - progress, 3);
    if (eased >= 0.992) {
      stage.style.transform = '';
      return;
    }
    const rx = (1 - eased) * 8.5;
    const ty = (1 - eased) * 18;
    const sc = 0.965 + eased * 0.035;
    stage.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) translate3d(0, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

function initMagneticButtons() {
  document.querySelectorAll('[data-magnetic]').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = 'translate3d(0, 0, 0)';
    });
  });
}

function initMonolithParallax() {
  document.querySelectorAll('[data-monolith]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const shiftX = ((x - 0.5) * -14).toFixed(2);
      const shiftY = ((y - 0.5) * -10).toFixed(2);
      card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      card.style.setProperty('--px', `${shiftX}px`);
      card.style.setProperty('--py', `${shiftY}px`);
    });

    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--px', '0px');
      card.style.setProperty('--py', '0px');
    });
  });
}

function initTiltCards() {
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('pointerenter', () => {
      card.classList.add('is-tilting');
    });

    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - y) * 4.5;
      const ry = (x - 0.5) * 4.5;
      card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      card.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    });

    card.addEventListener('pointerleave', () => {
      card.classList.remove('is-tilting');
      card.style.transform = '';
    });
  });
}

function initCursorFollower() {
  const follower = document.getElementById('cursor-follower');
  if (!follower) return;
  const labelEl = follower.querySelector('.cursor-follower__label');

  let cx = -100;
  let cy = -100;
  let tx = -100;
  let ty = -100;
  let visible = false;

  const loop = () => {
    cx += (tx - cx) * 0.18;
    cy += (ty - cy) * 0.18;
    follower.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    requestAnimationFrame(loop);
  };

  window.addEventListener('pointermove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    if (!visible) {
      visible = true;
      follower.classList.add('is-visible');
    }

    const target = e.target.closest('[data-cursor]');
    if (target) {
      const text = target.getAttribute('data-cursor') || '';
      if (labelEl) labelEl.textContent = text;
      follower.classList.toggle('has-label', Boolean(text));
    } else {
      if (labelEl) labelEl.textContent = '';
      follower.classList.remove('has-label');
    }
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    visible = false;
    follower.classList.remove('is-visible', 'has-label');
  });

  requestAnimationFrame(loop);
}
