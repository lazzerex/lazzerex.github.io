/**
 * Systems & Tooling Lab Infinite GPU Kinetic Conveyor.
 * Built on pure floating-point `translate3d()` physics (zero scrollLeft quantization jitter):
 * - Seamless bi-directional infinite wrap measured from layout `offsetLeft` (immune to skew)
 * - Spring-eased target gliding for Prev, Next, 01..07 ticks, and keyboard arrows
 * - Pointer drag with momentum flick + click-threshold guard for reliable card buttons
 * - Auto-pause on hover/focus, explicit Pause/Play toggle, and vertical scroll-velocity boost
 */

import { renderMediaSlot } from '../data/media.js';

export function initLabCarousel(projects, onOpenDrawer) {
  const viewport = document.getElementById('lab-viewport');
  const rail = document.getElementById('lab-track');
  const bgStageEl = document.getElementById('lab-bg-stage');
  const ghostTitleEl = document.getElementById('lab-ghost-title');
  const prevBtn = document.getElementById('lab-prev');
  const nextBtn = document.getElementById('lab-next');
  const glideBtn = document.getElementById('lab-glide-toggle');
  const counterEl = document.getElementById('lab-counter');
  const progressBar = document.getElementById('lab-progress-bar');
  const ticksEl = document.getElementById('lab-ticks');
  if (!viewport || !rail) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderCard = (proj, idx, isClone = false) => {
    const specLine = proj.stack.join(' / ');
    const leadHighlight = (proj.highlights && (proj.highlights[1] || proj.highlights[0])) || proj.summary;

    return `
    <article
      class="lab-card ${!isClone && idx === 0 ? 'is-current' : ''}"
      data-lab-slug="${proj.slug}"
      data-lab-idx="${idx}"
      ${isClone ? 'data-lab-clone="true" aria-hidden="true"' : ''}
    >
      <div class="lab-card__media">
        <span class="lab-card__scan" aria-hidden="true"></span>
        <span class="lab-card__badge mono" aria-hidden="true">${proj.index}</span>
        ${renderMediaSlot(proj.slug, `${proj.index} / ${proj.title.toUpperCase()}`, {
          variant: 'lab',
          drawerSlug: proj.slug,
          triggerAriaLabel: `Inspect architecture notes for ${proj.title}`
        })}
        <div class="lab-card__reveal-note" aria-hidden="true">
          <span class="mono">${leadHighlight}</span>
        </div>
      </div>

      <div class="lab-card__body">
        <div class="lab-card__meta">
          <span>${proj.index} / ${proj.category}</span>
          ${
            proj.liveUrl
              ? `<span class="status-live" style="color: var(--stage-signal);"><span class="status-live__dot" aria-hidden="true"></span>Live</span>`
              : `<span>Open Source</span>`
          }
        </div>
        <h3 class="lab-card__title">${proj.title}</h3>
        <p class="lab-card__summary">${proj.summary}</p>
        <p class="lab-card__spec mono" aria-label="${proj.title} technologies">${specLine}</p>
      </div>

      <div class="lab-card__actions">
        <button type="button" class="lab-action lab-action--primary" data-drawer-open="${proj.slug}" ${isClone ? 'tabindex="-1"' : ''}><span>Inspect Notes</span></button>
        <a class="lab-action" href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer" ${isClone ? 'tabindex="-1"' : ''}><span>GitHub</span></a>
        ${
          proj.liveUrl
            ? `<a class="lab-action lab-action--live" href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer" ${isClone ? 'tabindex="-1"' : ''}><span>Live</span></a>`
            : ''
        }
      </div>
    </article>
  `;
  };

  let hoveredIdx = -1;
  const syncBackdrop = (idx) => {
    const active = Math.max(0, Math.min(projects.length - 1, idx));
    if (bgStageEl) {
      const panPct = ((active / Math.max(1, projects.length - 1)) - 0.5) * 4;
      bgStageEl.style.setProperty('--lab-bg-pan', `${panPct.toFixed(2)}%`);
    }
    if (ghostTitleEl && projects[active]) {
      const nextWord = projects[active].title.toUpperCase();
      if (ghostTitleEl.textContent !== nextWord) {
        ghostTitleEl.classList.add('is-swapping');
        window.setTimeout(() => {
          ghostTitleEl.textContent = nextWord;
          ghostTitleEl.classList.remove('is-swapping');
        }, 120);
      }
    }
  };

  // Render 7 primary cards + 7 seamless clones
  rail.innerHTML =
    projects.map((p, i) => renderCard(p, i, false)).join('') +
    projects.map((p, i) => renderCard(p, i, true)).join('');

  rail.querySelectorAll('[data-lab-clone="true"] button, [data-lab-clone="true"] a').forEach((el) => {
    el.setAttribute('tabindex', '-1');
  });

  if (ticksEl) {
    ticksEl.innerHTML = projects
      .map(
        (proj, idx) => `
        <button
          type="button"
          class="lab-tick ${idx === 0 ? 'is-active' : ''}"
          data-lab-jump="${idx}"
          aria-pressed="${idx === 0}"
          aria-label="Jump to ${proj.index} ${proj.title}"
        >
          ${proj.index}
        </button>
      `
      )
      .join('');
  }

  const allCards = Array.from(rail.querySelectorAll('.lab-card'));
  const tickBtns = ticksEl ? Array.from(ticksEl.querySelectorAll('[data-lab-jump]')) : [];

  let stepW = 432;
  let loopW = stepW * projects.length;

  const measureGeometry = () => {
    const first = allCards[0];
    const second = allCards[1];
    const firstClone = allCards[projects.length];
    if (first && second) {
      const measuredStep = second.offsetLeft - first.offsetLeft;
      if (measuredStep > 100) stepW = measuredStep;
    }
    if (first && firstClone) {
      const measuredLoop = firstClone.offsetLeft - first.offsetLeft;
      if (measuredLoop > 300) loopW = measuredLoop;
    } else {
      loopW = stepW * projects.length;
    }
  };

  let offset = 0;
  let targetOffset = null; // Non-null while easing to Prev / Next / Tick target
  let dragVelocity = 0;
  let scrollBoost = 0;
  let currentSkew = 0;
  let lastIdx = -1;

  let userPaused = prefersReduced;
  let isHovering = false;
  let isFocused = false;
  let isDragging = false;
  let didDragMove = false;
  let isVisible = false;
  let lastWindowY = window.scrollY;
  let rafId = 0;
  let lastTime = 0;

  const wrap = (val) => {
    if (loopW <= 0) return 0;
    return ((val % loopW) + loopW) % loopW;
  };

  const syncGlideButton = () => {
    if (!glideBtn) return;
    glideBtn.textContent = userPaused ? 'Play Glide' : 'Pause Glide';
    glideBtn.setAttribute('aria-pressed', String(userPaused));
    glideBtn.setAttribute('aria-label', userPaused ? 'Resume infinite lab glide' : 'Pause infinite lab glide');
  };

  const syncUi = () => {
    const wrapped = wrap(offset);
    const zeroIdx = Math.min(projects.length - 1, Math.max(0, Math.round(wrapped / Math.max(1, stepW)) % projects.length));

    if (zeroIdx === lastIdx) return;
    lastIdx = zeroIdx;

    if (counterEl) {
      counterEl.textContent = `${String(zeroIdx + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`;
    }

    if (progressBar) {
      const ratio = Math.min(1, Math.max(0.14, (zeroIdx + 1) / projects.length));
      progressBar.style.transform = `scaleX(${ratio.toFixed(3)})`;
    }

    allCards.forEach((c) => {
      const ci = Number(c.getAttribute('data-lab-idx'));
      c.classList.toggle('is-current', ci === zeroIdx);
    });

    tickBtns.forEach((btn, i) => {
      const active = i === zeroIdx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (hoveredIdx === -1) {
      syncBackdrop(zeroIdx);
    }
  };

  const renderFrame = (deltaPx) => {
    const wrapped = wrap(offset);
    rail.style.transform = `translate3d(${(-wrapped).toFixed(2)}px, 0, 0)`;

    if (!prefersReduced) {
      const targetSkew = Math.max(-3.6, Math.min(3.6, deltaPx * -0.18));
      currentSkew += (targetSkew - currentSkew) * 0.16;
      const skewStr = Math.abs(currentSkew) < 0.03 ? '0deg' : `${currentSkew.toFixed(2)}deg`;
      rail.style.setProperty('--lab-skew', skewStr);
    }

    syncUi();
  };

  const animateTo = (nextTarget) => {
    if (prefersReduced) {
      offset = wrap(nextTarget);
      targetOffset = null;
      renderFrame(0);
      return;
    }
    targetOffset = nextTarget;
    dragVelocity = 0;
    if (!rafId && isVisible) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  const tick = (now) => {
    if (!isVisible) {
      rafId = 0;
      return;
    }

    const dt = Math.min(36, Math.max(8, now - (lastTime || now))) / 16.667;
    lastTime = now;

    const prevOffset = offset;

    if (isDragging) {
      // Position driven directly by pointermove
    } else if (targetOffset !== null) {
      const diff = targetOffset - offset;
      if (Math.abs(diff) < 0.6) {
        offset = wrap(targetOffset);
        targetOffset = null;
      } else {
        offset += diff * Math.min(1, 0.16 * dt);
      }
    } else if (Math.abs(dragVelocity) > 0.15) {
      offset = wrap(offset + dragVelocity * dt);
      dragVelocity *= Math.pow(0.92, dt);
    } else {
      dragVelocity = 0;
      const shouldGlide = !userPaused && !isHovering && !isFocused;
      if (shouldGlide) {
        offset = wrap(offset + (0.72 + scrollBoost) * dt);
      }
    }

    scrollBoost *= Math.pow(0.9, dt);
    if (Math.abs(scrollBoost) < 0.02) scrollBoost = 0;

    renderFrame(offset - prevOffset);
    rafId = requestAnimationFrame(tick);
  };

  // Feed vertical page scroll velocity subtly into conveyor glide
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      const dy = y - lastWindowY;
      lastWindowY = y;
      if (!userPaused && isVisible && targetOffset === null && Math.abs(dy) < 260) {
        scrollBoost = Math.max(-5.5, Math.min(7.5, scrollBoost + dy * 0.08));
      }
    },
    { passive: true }
  );

  // Drawer open handlers (ignore accidental click right after dragging)
  rail.querySelectorAll('[data-drawer-open]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (didDragMove) {
        e.preventDefault();
        return;
      }
      onOpenDrawer(btn.getAttribute('data-drawer-open'), btn);
    });
  });

  if (glideBtn) {
    glideBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      syncGlideButton();
    });
  }

  tickBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-lab-jump'));
      const desired = idx * stepW;
      // Shortest signed path around the circular loop
      const cur = wrap(offset);
      let delta = desired - cur;
      if (delta > loopW * 0.5) delta -= loopW;
      if (delta < -loopW * 0.5) delta += loopW;
      offset = cur;
      animateTo(cur + delta);
    });
  });

  const stepBy = (dir) => {
    const cur = wrap(offset);
    offset = cur;
    const snapped = Math.round(cur / Math.max(1, stepW)) * stepW;
    animateTo(snapped + dir * stepW);
  };

  if (prevBtn) prevBtn.addEventListener('click', () => stepBy(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => stepBy(1));

  // Keyboard arrow navigation when viewport is focused
  viewport.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    }
  });

  // Hover & focus auto-pause + instant ambient backdrop morph to hovered specimen
  viewport.addEventListener('pointerenter', () => { isHovering = true; });
  viewport.addEventListener('pointerleave', () => {
    isHovering = false;
    hoveredIdx = -1;
    if (lastIdx >= 0) syncBackdrop(lastIdx);
  });
  viewport.addEventListener('focusin', () => { isFocused = true; });
  viewport.addEventListener('focusout', () => { isFocused = false; });

  allCards.forEach((card) => {
    const cIdx = Number(card.getAttribute('data-lab-idx'));
    card.addEventListener('pointerenter', () => {
      hoveredIdx = cIdx;
      syncBackdrop(cIdx);
    });
    card.addEventListener('focusin', () => {
      hoveredIdx = cIdx;
      syncBackdrop(cIdx);
    });
  });

  // Smooth infinite bi-directional pointer drag with momentum flick
  let dragStartX = 0;
  let dragStartOffset = 0;
  let lastPointerX = 0;

  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a')) return;
    isDragging = true;
    didDragMove = false;
    targetOffset = null;
    dragVelocity = 0;
    dragStartX = e.clientX;
    lastPointerX = e.clientX;
    dragStartOffset = wrap(offset);
    offset = dragStartOffset;
    viewport.classList.add('is-dragging');
    try {
      viewport.setPointerCapture(e.pointerId);
    } catch {}
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dxTotal = e.clientX - dragStartX;
    if (Math.abs(dxTotal) > 6) didDragMove = true;
    const dxStep = e.clientX - lastPointerX;
    lastPointerX = e.clientX;
    dragVelocity = -dxStep * 1.15;
    offset = wrap(dragStartOffset - dxTotal * 1.18);
  });

  const endDrag = (e) => {
    if (!isDragging) return;
    isDragging = false;
    viewport.classList.remove('is-dragging');
    try {
      if (e && e.pointerId !== undefined) viewport.releasePointerCapture(e.pointerId);
    } catch {}
    window.setTimeout(() => { didDragMove = false; }, 60);
  };

  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible && !rafId) {
          measureGeometry();
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        } else if (!isVisible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    ).observe(viewport);
  } else {
    isVisible = true;
    rafId = requestAnimationFrame(tick);
  }

  window.addEventListener('resize', () => {
    measureGeometry();
    renderFrame(0);
  }, { passive: true });

  measureGeometry();
  syncGlideButton();
  renderFrame(0);
}
