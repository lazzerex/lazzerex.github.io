/**
 * Inverted Systems & Tooling Lab Infinite Kinetic Conveyor Carousel.
 * Features:
 * - Seamless infinite horizontal auto-glide with vertical scroll-velocity boost
 * - Auto-pause on hover, drag, or keyboard focus so reading & clicking are effortless
 * - Explicit Pause/Play Glide control & reduced-motion safe start
 * - Spring-damped velocity skew, direct 01..07 index ticks, progress rail, and Prev/Next
 */

import { renderMediaSlot } from '../data/media.js';

export function initLabCarousel(projects, onOpenDrawer) {
  const track = document.getElementById('lab-track');
  const prevBtn = document.getElementById('lab-prev');
  const nextBtn = document.getElementById('lab-next');
  const glideBtn = document.getElementById('lab-glide-toggle');
  const counterEl = document.getElementById('lab-counter');
  const progressBar = document.getElementById('lab-progress-bar');
  const ticksEl = document.getElementById('lab-ticks');
  if (!track) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderCard = (proj, idx, isClone = false) => `
    <article
      class="lab-card ${!isClone && idx === 0 ? 'is-current' : ''}"
      data-lab-slug="${proj.slug}"
      data-lab-idx="${idx}"
      ${isClone ? 'data-lab-clone="true" aria-hidden="true"' : ''}
    >
      <span class="card-reticle card-reticle--tl" aria-hidden="true"></span>
      <span class="card-reticle card-reticle--tr" aria-hidden="true"></span>
      <span class="card-reticle card-reticle--bl" aria-hidden="true"></span>
      <span class="card-reticle card-reticle--br" aria-hidden="true"></span>
      <div>
        <div class="lab-card__media" ${isClone ? '' : 'data-curtain'}>
          ${renderMediaSlot(proj.slug, `${proj.index} / ${proj.title.toUpperCase()}`, {
            variant: 'lab',
            drawerSlug: proj.slug,
            triggerAriaLabel: `Inspect architecture notes for ${proj.title}`
          })}
        </div>
        <div class="lab-card__meta" style="margin-top: 1rem;">
          <span>${proj.index} / ${proj.category}</span>
          ${
            proj.liveUrl
              ? `<span class="status-live" style="color: var(--stage-signal);"><span class="status-live__dot" aria-hidden="true"></span>Live</span>`
              : `<span>Open Source</span>`
          }
        </div>
        <h3 style="margin-top: 0.35rem;">${proj.title}</h3>
        <p class="lab-card__summary">${proj.summary}</p>
      </div>
      <div>
        <ul class="stack-list" aria-label="${proj.title} technologies" style="margin-bottom: 1rem;">
          ${proj.stack.map((t) => `<li class="stack-tag">${t}</li>`).join('')}
        </ul>
        <div class="lab-card__actions">
          <button type="button" class="lab-btn lab-btn--accent" data-drawer-open="${proj.slug}" ${isClone ? 'tabindex="-1"' : ''}>Architecture Notes</button>
          <a class="lab-btn" href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer" ${isClone ? 'tabindex="-1"' : ''}>GitHub</a>
          ${
            proj.liveUrl
              ? `<a class="lab-btn" href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer" ${isClone ? 'tabindex="-1"' : ''}>Live</a>`
              : ''
          }
        </div>
      </div>
    </article>
  `;

  // Render 7 real cards + 7 seamless loop clones (clones keep tabindex="-1" for clean keyboard Tab)
  track.innerHTML =
    projects.map((p, i) => renderCard(p, i, false)).join('') +
    projects.map((p, i) => renderCard(p, i, true)).join('');

  track.querySelectorAll('[data-lab-clone="true"] button, [data-lab-clone="true"] a').forEach((el) => {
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

  track.querySelectorAll('[data-drawer-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onOpenDrawer(btn.getAttribute('data-drawer-open'), btn);
    });
  });

  const allCards = Array.from(track.querySelectorAll('.lab-card'));
  const tickBtns = ticksEl ? Array.from(ticksEl.querySelectorAll('[data-lab-jump]')) : [];

  const getStep = () => {
    const firstCard = allCards[0];
    return firstCard ? firstCard.getBoundingClientRect().width + 22 : 420;
  };

  const getLoopWidth = () => getStep() * projects.length;

  let userPaused = prefersReduced;
  let isHovering = false;
  let isFocused = false;
  let isDown = false;
  let isVisible = false;
  let scrollBoost = 0;
  let lastWindowY = window.scrollY;
  let currentSkew = 0;
  let lastScrollLeft = 0;
  let rafId = 0;

  const syncGlideButton = () => {
    if (!glideBtn) return;
    glideBtn.textContent = userPaused ? 'Play Glide' : 'Pause Glide';
    glideBtn.setAttribute('aria-pressed', String(userPaused));
    glideBtn.setAttribute('aria-label', userPaused ? 'Resume infinite lab glide' : 'Pause infinite lab glide');
    track.classList.toggle('is-gliding', !userPaused);
  };

  const updateControls = () => {
    const step = getStep();
    const loopW = Math.max(1, getLoopWidth());
    const wrappedLeft = ((track.scrollLeft % loopW) + loopW) % loopW;
    const zeroIdx = Math.min(projects.length - 1, Math.max(0, Math.round(wrappedLeft / step) % projects.length));
    const index = zeroIdx + 1;

    if (counterEl) {
      counterEl.textContent = `${String(index).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`;
    }

    if (progressBar) {
      const ratio = Math.min(1, Math.max(0.12, (zeroIdx + 1) / projects.length));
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
  };

  const tickLoop = () => {
    if (!isVisible) {
      rafId = 0;
      return;
    }

    const loopW = getLoopWidth();
    const shouldGlide = !userPaused && !isHovering && !isFocused && !isDown;

    if (shouldGlide && loopW > 0) {
      const speed = 0.65 + scrollBoost;
      track.scrollLeft += speed;
      if (track.scrollLeft >= loopW) {
        track.scrollLeft -= loopW;
        lastScrollLeft = track.scrollLeft;
      } else if (track.scrollLeft < 0) {
        track.scrollLeft += loopW;
        lastScrollLeft = track.scrollLeft;
      }
    }

    // Decay vertical scroll-velocity boost smoothly
    scrollBoost *= 0.9;
    if (Math.abs(scrollBoost) < 0.02) scrollBoost = 0;

    // Velocity-based subtle card skew (disabled under reduced motion)
    if (!prefersReduced) {
      const nowLeft = track.scrollLeft;
      const delta = nowLeft - lastScrollLeft;
      lastScrollLeft = nowLeft;
      const targetSkew = Math.max(-3.2, Math.min(3.2, delta * -0.14));
      currentSkew += (targetSkew - currentSkew) * 0.16;
      const skewStr = Math.abs(currentSkew) < 0.04 ? '0deg' : `${currentSkew.toFixed(2)}deg`;
      allCards.forEach((card) => card.style.setProperty('--lab-skew', skewStr));
    }

    updateControls();
    rafId = requestAnimationFrame(tickLoop);
  };

  // Feed vertical page scroll velocity into the horizontal conveyor!
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      const dy = y - lastWindowY;
      lastWindowY = y;
      if (!userPaused && isVisible && Math.abs(dy) < 260) {
        scrollBoost = Math.max(-6, Math.min(8, scrollBoost + dy * 0.09));
      }
    },
    { passive: true }
  );

  if (glideBtn) {
    glideBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      syncGlideButton();
    });
  }

  tickBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetIdx = Number(btn.getAttribute('data-lab-jump'));
      track.scrollTo({
        left: targetIdx * getStep(),
        behavior: prefersReduced ? 'auto' : 'smooth'
      });
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const step = getStep();
      const loopW = getLoopWidth();
      if (track.scrollLeft < step * 0.5) {
        track.scrollLeft += loopW;
      }
      track.scrollBy({ left: -step, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const step = getStep();
      const loopW = getLoopWidth();
      if (track.scrollLeft >= loopW - step * 0.25) {
        track.scrollLeft -= loopW;
      }
      track.scrollBy({ left: step, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  }

  // Hover & focus auto-pause for effortless interaction
  track.addEventListener('pointerenter', () => { isHovering = true; });
  track.addEventListener('pointerleave', () => { isHovering = false; });
  track.addEventListener('focusin', () => { isFocused = true; });
  track.addEventListener('focusout', () => { isFocused = false; });

  // Desktop drag-to-scroll
  let startX = 0;
  let startScroll = 0;

  track.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a')) return;
    isDown = true;
    startX = e.clientX;
    startScroll = track.scrollLeft;
    track.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDown) return;
    const dx = e.clientX - startX;
    track.scrollLeft = startScroll - dx * 1.25;
  });

  window.addEventListener('pointerup', () => {
    if (!isDown) return;
    isDown = false;
    track.classList.remove('is-dragging');
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible && !rafId) {
          lastScrollLeft = track.scrollLeft;
          rafId = requestAnimationFrame(tickLoop);
        } else if (!isVisible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    ).observe(track);
  } else {
    isVisible = true;
    rafId = requestAnimationFrame(tickLoop);
  }

  track.addEventListener('scroll', updateControls, { passive: true });
  window.addEventListener('resize', updateControls, { passive: true });
  syncGlideButton();
  updateControls();
}
