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

export function initMotionEngine() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  initLiveClock();
  initIntroShutter(prefersReduced);
  initKineticName(prefersReduced, finePointer);
  initSplitReveals(prefersReduced);
  initScrambleIndices(prefersReduced);
  initWordScrub(prefersReduced);
  initScrollLines(prefersReduced);

  if (prefersReduced) return;

  initParallaxLoop();

  if (finePointer) {
    initSmoothWheelScroll();
    initMagneticButtons();
    initTiltCards();
    initCursorFollower();
  }
}

/**
 * First-visit Architectural Split-Curtain Preloader:
 * - Draws the minimal geometric logo strokes via SVG dashoffset
 * - Counts 00 -> 100% with real stack stage indicators (WEB -> PROXY -> STORAGE -> KERNEL)
 * - Opens top & bottom machined shutters cleanly into the Hero split-line reveal
 */
function initIntroShutter(prefersReduced) {
  const shutter = document.getElementById('intro-shutter');
  if (!shutter) return;

  const alreadyDone =
    prefersReduced ||
    document.documentElement.getAttribute('data-intro') === 'done';

  if (alreadyDone) {
    shutter.hidden = true;
    return;
  }

  try {
    sessionStorage.setItem('lazzerex_intro_seen', '1');
  } catch {
    // Ignore restricted storage contexts
  }

  const pctEl = document.getElementById('intro-pct');
  const barEl = document.getElementById('intro-progress-bar');
  const stageEl = document.getElementById('intro-stage-label');
  const stages = ['01 / WEB & APP', '02 / PROXY & API', '03 / STORAGE & CLI', '04 / KERNEL & eBPF'];

  const duration = 780;
  let start = null;

  const animateBoot = (now) => {
    if (start === null) start = now;
    const raw = Math.min(1, Math.max(0, (now - start) / duration));
    // Cubic ease-out for crisp deceleration near 100%
    const eased = 1 - Math.pow(1 - raw, 3);
    const pct = Math.round(eased * 100);

    if (pctEl) pctEl.textContent = `${String(pct).padStart(3, '0')}%`;
    if (barEl) barEl.style.transform = `scaleX(${eased.toFixed(3)})`;
    if (stageEl) {
      const idx = Math.max(0, Math.min(stages.length - 1, Math.floor(eased * stages.length)));
      stageEl.textContent = stages[idx];
    }

    if (raw < 1) {
      requestAnimationFrame(animateBoot);
      return;
    }

    // Open split-curtain shutters into the Hero
    window.setTimeout(() => {
      shutter.classList.add('is-lifted');
      document.documentElement.setAttribute('data-intro', 'done');
      triggerHeroVisible();
    }, 110);

    window.setTimeout(() => {
      shutter.hidden = true;
    }, 900);
  };

  requestAnimationFrame(animateBoot);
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
