/**
 * Lyric Notebook: Fisher-Yates no-repeat shuffle with Prev/Next history,
 * editorial progress bar, keyboard Arrow support, and inline Copy confirmation.
 */

const copyTimers = new WeakMap();

export function flashCopyFeedback(btn, duration = 2000) {
  if (!btn) return;
  const existing = copyTimers.get(btn);
  if (existing) window.clearTimeout(existing);

  btn.classList.add('is-copied');
  const timer = window.setTimeout(() => {
    btn.classList.remove('is-copied');
    copyTimers.delete(btn);
  }, duration);
  copyTimers.set(btn, timer);
}

export function initLyricDeck(quotes) {
  const sectionEl = document.getElementById('lyrics');
  const waveCanvas = document.getElementById('lyric-wave-canvas');
  const textEl = document.getElementById('lyric-text');
  const creditEl = document.getElementById('lyric-credit');
  const counterEl = document.getElementById('lyric-counter');
  const progressBar = document.getElementById('lyric-progress-bar');
  const prevBtn = document.getElementById('lyric-prev-btn');
  const nextBtn = document.getElementById('lyric-next-btn');
  const copyBtn = document.getElementById('lyric-copy-btn');
  const statusEl = document.getElementById('lyric-status');

  if (!textEl || !creditEl || !quotes || quotes.length === 0) return;

  let pool = [];
  let history = [];
  let historyPos = -1;
  const pluckWave = initLyricWave(waveCanvas, sectionEl);

  const refillPool = (excludeIndex = -1) => {
    pool = quotes.map((_, i) => i);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    if (quotes.length > 1 && pool[pool.length - 1] === excludeIndex) {
      const swap = Math.floor(Math.random() * (pool.length - 1));
      [pool[swap], pool[pool.length - 1]] = [pool[pool.length - 1], pool[swap]];
    }
  };

  const renderAtPos = (animate = true) => {
    const qIdx = history[historyPos];
    const item = quotes[qIdx];
    if (!item) return;

    const seenDisplay = ((historyPos % quotes.length) + 1);

    const apply = () => {
      textEl.textContent = `"${item.text}"`;
      creditEl.textContent = `// ${item.author}`;
      if (counterEl) {
        counterEl.textContent = `${String(seenDisplay).padStart(2, '0')} / ${String(quotes.length).padStart(2, '0')}`;
      }
      if (progressBar) {
        progressBar.style.transform = `scaleX(${(seenDisplay / quotes.length).toFixed(4)})`;
      }
      if (prevBtn) {
        prevBtn.disabled = historyPos <= 0;
      }
      textEl.classList.remove('is-switching');
    };

    if (!animate) {
      apply();
      return;
    }

    textEl.classList.add('is-switching');
    pluckWave();
    window.setTimeout(apply, 160);
  };

  const goNext = (animate = true) => {
    if (historyPos < history.length - 1) {
      historyPos++;
      renderAtPos(animate);
      return;
    }
    if (pool.length === 0) {
      const lastIdx = historyPos >= 0 ? history[historyPos] : -1;
      refillPool(lastIdx);
    }
    history.push(pool.pop());
    historyPos = history.length - 1;
    renderAtPos(animate);
  };

  const goPrev = () => {
    if (historyPos <= 0) return;
    historyPos--;
    renderAtPos(true);
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (statusEl) statusEl.textContent = '';
      goPrev();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (statusEl) statusEl.textContent = '';
      goNext(true);
    });
  }

  if (sectionEl) {
    sectionEl.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext(true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const item = quotes[history[historyPos]];
      if (!item) return;
      const payload = `"${item.text}" // ${item.author}`;
      const ok = await copyText(payload);
      if (ok) {
        flashCopyFeedback(copyBtn);
      }
      if (statusEl) {
        statusEl.textContent = ok
          ? 'Lyric copied to clipboard.'
          : 'Clipboard unavailable in this browser context.';
      }
    });
  }

  goNext(false);
}

/**
 * Continuous editorial acoustic hairline ribbon for Section 06 Lyric Notebook.
 * Flows steadily while visible in the viewport, swells smoothly when lyrics change,
 * and pauses cleanly offscreen or under reduced motion.
 */
function initLyricWave(canvas, sectionEl) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0;
  let h = 0;
  let phase = 0.6;
  let energy = 0;
  let visible = false;
  let rafId = 0;
  let lastTs = 0;
  let pointerBias = 0.5;
  let targetBias = 0.5;

  const readColors = () => {
    const cs = getComputedStyle(document.documentElement);
    return {
      line: cs.getPropertyValue('--paper-line-strong').trim() || 'rgba(15, 23, 42, 0.16)',
      accent: cs.getPropertyValue('--paper-accent').trim() || '#1d4ed8'
    };
  };

  let colors = readColors();

  const draw = () => {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const midY = h * 0.52;
    const strands = [
      { amp: 15 + energy * 34, freq: 0.0041, speed: 1.0, offset: 0, color: colors.line, alpha: 0.56, width: 1 },
      { amp: 11 + energy * 26, freq: 0.0058, speed: 1.35, offset: 1.7, color: colors.accent, alpha: 0.2 + energy * 0.28, width: 1.25 },
      { amp: 19 + energy * 22, freq: 0.0031, speed: 0.72, offset: 3.1, color: colors.line, alpha: 0.4, width: 1 }
    ];

    strands.forEach((s) => {
      ctx.save();
      ctx.beginPath();
      for (let x = 0; x <= w; x += 12) {
        const xn = x / w;
        // Softly bias peak envelope toward pointer while staying balanced across full width
        const env = Math.sin(xn * Math.PI) * (0.78 + 0.28 * Math.exp(-Math.pow((xn - pointerBias) * 2.6, 2)));
        const y =
          midY +
          Math.sin(x * s.freq + phase * s.speed + s.offset) * s.amp * env +
          Math.cos(x * s.freq * 0.5 - phase * 0.6 + s.offset) * (4 + energy * 8) * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = s.alpha;
      ctx.lineWidth = s.width;
      ctx.stroke();
      ctx.restore();
    });
  };

  const step = (ts) => {
    if (!visible || prefersReduced) {
      rafId = 0;
      lastTs = 0;
      return;
    }
    const dt = lastTs ? Math.min(40, ts - lastTs) : 16.67;
    lastTs = ts;
    const dtNorm = dt / 16.67;

    phase += (0.018 + energy * 0.055) * dtNorm;
    energy *= Math.pow(0.955, dtNorm);
    if (energy < 0.001) energy = 0;
    pointerBias += (targetBias - pointerBias) * 0.05 * dtNorm;

    draw();
    rafId = requestAnimationFrame(step);
  };

  const startLoop = () => {
    if (!prefersReduced && visible && !rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(step);
    }
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };

  const observeTarget = sectionEl || canvas;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible) {
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
          lastTs = 0;
        }
      },
      { threshold: 0.02 }
    ).observe(observeTarget);
  } else {
    visible = true;
    startLoop();
  }

  if (sectionEl) {
    sectionEl.addEventListener(
      'pointermove',
      (e) => {
        const rect = sectionEl.getBoundingClientRect();
        if (!rect.width) return;
        targetBias = Math.min(0.85, Math.max(0.15, (e.clientX - rect.left) / rect.width));
      },
      { passive: true }
    );
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('themechange', () => {
    colors = readColors();
    draw();
  });

  resize();

  return () => {
    if (prefersReduced) return;
    energy = 1;
    startLoop();
  };
}

export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(area);
    return copied;
  } catch {
    return false;
  }
}
