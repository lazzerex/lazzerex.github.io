/**
 * Application entry point (v3 Midnight Slate & Interactive Systems Edition).
 */

import { FLAGSHIP_PROJECTS, LAB_PROJECTS, ARCHIVE_PROJECTS, CAPABILITY_DOMAINS } from './data/projects.js';
import { PROJECT_TOPOLOGIES } from './data/topologies.js';
import { QUOTES } from './data/quotes.js';
import { MEDIA_MANIFEST, renderMediaSlot, initMediaVideoControls } from './data/media.js';
import { initTheme } from './components/theme.js';
import { initNavigation } from './components/nav.js';
import { initHeroFluid } from './components/hero-fluid.js';
import { initHeroStack } from './components/hero-stack.js';
import { initProxySandbox } from './components/proxy-sandbox.js';
import { initSandboxTabs, initLsmSandbox } from './components/lsm-sandbox.js';
import { initEbpfSandbox } from './components/ebpf-sandbox.js';
import { createProjectDrawer } from './components/project-drawer.js';
import { initLabCarousel } from './components/lab-carousel.js';
import { initArchiveFilter } from './components/archive-filter.js';
import { initLyricDeck, copyText, flashCopyFeedback } from './components/lyric-deck.js';
import { initCommandPalette } from './components/command-palette.js';
import { initContactHorizon } from './components/contact-horizon.js';
import { initMotionEngine } from './components/motion-engine.js';

function initManifestoPillars() {
  const btns = Array.from(document.querySelectorAll('[data-pillar-btn]'));
  const readoutEl = document.getElementById('manifesto-pillar-readout');
  if (btns.length === 0 || !readoutEl) return;

  const details = [
    'Build the fundamentals directly: custom Go/Rust L4 proxies, zero-dependency LSM-tree storage engines, C/eBPF kernel probes, and bare-metal x86-64 code.',
    'Ship responsive, low-latency products end to end: Next.js 16, Vue 3, Laravel 13, Inertia.js, Redis caching, and clean operational observability.',
    'Keep software lean, inspectable, and deterministic: single-binary Rust tools, minimal config surfaces, explicit human approval gates, and tested contracts.'
  ];

  const select = (idx, animate = true) => {
    btns.forEach((b, i) => {
      const active = i === idx;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    const nextText = details[idx] || details[0];
    if (!animate || readoutEl.textContent === nextText) {
      readoutEl.textContent = nextText;
      return;
    }
    readoutEl.classList.add('is-swapping');
    window.setTimeout(() => {
      readoutEl.textContent = nextText;
      readoutEl.classList.remove('is-swapping');
    }, 110);
  };

  btns.forEach((btn, idx) => {
    btn.addEventListener('click', () => select(idx, true));
    btn.addEventListener('pointerenter', () => select(idx, true));
  });

  select(0, false);
}

function renderFlagship(projects, onOpenDrawer) {
  const grid = document.getElementById('flagship-grid');
  if (!grid) return;

  grid.innerHTML = projects
    .map((proj, idx) => {
      const topo = PROJECT_TOPOLOGIES[proj.slug] || [];
      const flowLine = topo.map((n) => n.label).join(' -> ');
      const specLine = proj.stack.join(' / ');

      return `
      <article class="flagship-card ${proj.spanClass}" data-reveal data-reveal-delay="${idx % 3}" data-monolith>
        <span class="monolith-edge monolith-edge--t" aria-hidden="true"></span>
        <span class="monolith-edge monolith-edge--r" aria-hidden="true"></span>
        <span class="monolith-edge monolith-edge--b" aria-hidden="true"></span>
        <span class="monolith-edge monolith-edge--l" aria-hidden="true"></span>
        <div class="flagship-card__inner">
          <div class="flagship-card__media" data-curtain>
            <span class="flagship-card__stamp mono" aria-hidden="true">${proj.index}</span>
            ${renderMediaSlot(proj.slug, `${proj.index} / ${proj.title.toUpperCase()}`, {
              variant: 'flagship',
              drawerSlug: proj.slug,
              triggerAriaLabel: `Inspect architecture notes for ${proj.title}`
            })}
            ${
              flowLine
                ? `<div class="flagship-flow-ribbon" aria-hidden="true"><span class="mono">${flowLine}</span></div>`
                : ''
            }
          </div>
          <div class="flagship-card__body">
            <div class="flagship-card__top">
              <div class="flagship-card__meta">
                <span>${proj.index} / ${proj.category} · ${proj.year}</span>
                ${
                  proj.liveUrl
                    ? `<span class="status-live"><span class="status-live__dot" aria-hidden="true"></span>Live Deployed</span>`
                    : `<span>Open Source</span>`
                }
              </div>
              <div class="flagship-card__head">
                <h3 class="flagship-card__title">${proj.title}</h3>
                <span class="flagship-card__num" aria-hidden="true">${proj.index}</span>
              </div>
              <p class="flagship-card__summary">${proj.summary}</p>
            </div>
            <div class="flagship-card__foot">
              <p class="flagship-card__spec mono" aria-label="${proj.title} technologies">${specLine}</p>
              <div class="card-actions">
                <button type="button" class="action-wipe action-wipe--primary" data-drawer-open="${proj.slug}">
                  <span class="action-wipe__label">Architecture Notes</span>
                </button>
                ${
                  proj.liveUrl
                    ? `<a class="inline-link" href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer">Visit Live</a>`
                    : ''
                }
                <a class="inline-link" href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub</a>
                ${
                  proj.secondaryRepoUrl
                    ? `<a class="inline-link" href="${proj.secondaryRepoUrl}" target="_blank" rel="noopener noreferrer">${proj.secondaryRepoLabel}</a>`
                    : ''
                }
              </div>
            </div>
          </div>
        </div>
      </article>
    `;
    })
    .join('');

  grid.querySelectorAll('[data-drawer-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onOpenDrawer(btn.getAttribute('data-drawer-open'), btn);
    });
  });
}

function renderPortraitSlot() {
  const container = document.getElementById('portrait-frame');
  if (!container) return;
  container.setAttribute('data-tilt', '');
  const entry = MEDIA_MANIFEST.portrait;
  const imgSrc = (entry && entry.src) || 'images/my-avatar.jfif';
  const imgAlt = (entry && entry.alt) || 'Sakura blossom photography for H. S. Nam Bình (Lazzerex)';

  container.innerHTML = `
    <figure class="portrait-photo">
      <div class="portrait-photo__stage">
        <img
          src="${imgSrc}"
          alt="${imgAlt}"
          class="portrait-photo__img"
          width="460"
          height="460"
          loading="lazy"
          data-parallax="0.06"
          data-parallax-scale
        >
      </div>
      <figcaption class="portrait-photo__caption">
        <span class="portrait-photo__name">H. S. Nam Bình</span>
        <span class="mono portrait-photo__loc">Ho Chi Minh City</span>
      </figcaption>
    </figure>
  `;
}

function renderCapabilities(domains, onFilterArchive) {
  const container = document.getElementById('capability-grid');
  if (!container) return;
  container.innerHTML =
    `<span class="capability-matrix__cross" aria-hidden="true"></span>` +
    domains
      .map(
        (d, idx) => `
      <article
        class="capability-card"
        data-cap-idx="${idx}"
        data-reveal
        data-reveal-delay="${idx % 2}"
      >
        <span class="capability-card__watermark" aria-hidden="true">${d.index}</span>
        <div class="capability-card__head">
          <span class="capability-card__idx">${d.index}</span>
          <h3>${d.title}</h3>
        </div>
        <ul class="cap-tech-list" aria-label="${d.title} tools (select to filter archive)">
          ${d.tools
            .map(
              (t, cIdx) => `
              <li style="--chip-i: ${cIdx}" data-chip-pos="${cIdx}">
                <button
                  type="button"
                  class="cap-tech-btn"
                  data-filter-tech="${t}"
                  aria-label="Filter archive by ${t}"
                >
                  <span>${t}</span>
                </button>
              </li>
            `
            )
            .join('')}
        </ul>
        <p class="capability-card__proof">${d.proof}</p>
      </article>
    `
      )
      .join('');

  container.querySelectorAll('[data-filter-tech]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (onFilterArchive) onFilterArchive(btn.getAttribute('data-filter-tech'));
    });
  });

  // Sync About Stack-Span Architecture Depth Bar on card hover/focus
  const spanEl = document.getElementById('about-span');
  const spanNodes = spanEl ? Array.from(spanEl.querySelectorAll('[data-span-idx]')) : [];
  const highlightSpan = (idx) => {
    if (!spanEl) return;
    spanEl.style.setProperty('--span-progress', String((idx + 1) / Math.max(1, domains.length)));
    spanNodes.forEach((n, i) => {
      n.classList.toggle('is-lit', i <= idx);
      n.classList.toggle('is-focus', i === idx);
    });
  };

  // Interactive neighboring chip wave & matrix quadrant focus on fine pointers
  const finePointer =
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  container.querySelectorAll('.capability-card').forEach((card, idx) => {
    card.addEventListener('pointerenter', () => highlightSpan(idx));
    card.addEventListener('focusin', () => highlightSpan(idx));

    if (finePointer) {
      const items = Array.from(card.querySelectorAll('.cap-tech-list li'));
      items.forEach((li, pos) => {
        li.addEventListener('pointerenter', () => {
          items.forEach((other, oIdx) => {
            other.classList.toggle('is-chip-neighbor', Math.abs(oIdx - pos) === 1);
          });
        });
      });
      card.addEventListener('pointerleave', () => {
        items.forEach((other) => other.classList.remove('is-chip-neighbor'));
      });
    }
  });
}

function initCopyButtons() {
  const statusEl = document.getElementById('contact-status');
  document.querySelectorAll('[data-copy-value]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy-value');
      const label = btn.getAttribute('data-copy-label') || 'Text';
      const ok = await copyText(value);
      if (ok) {
        flashCopyFeedback(btn);
      }
      if (statusEl) {
        statusEl.textContent = ok
          ? `${label} copied to clipboard (${value}).`
          : `Could not copy automatically. Value: ${value}`;
      }
    });
  });
}

function boot() {
  initTheme();
  initNavigation();
  initManifestoPillars();

  const archiveApi = initArchiveFilter(ARCHIVE_PROJECTS);
  const sandboxTabs = initSandboxTabs();

  const projectMap = new Map();
  [...FLAGSHIP_PROJECTS, ...LAB_PROJECTS].forEach((p) => projectMap.set(p.slug, p));
  const drawer = createProjectDrawer(projectMap, archiveApi.filterByTech);

  // Wire interactive 3D Web-to-Kernel hero stack directly to the Architecture Drawer
  initHeroStack(drawer.open);

  renderFlagship(FLAGSHIP_PROJECTS, drawer.open);
  initLabCarousel(LAB_PROJECTS, drawer.open);
  renderPortraitSlot();
  renderCapabilities(CAPABILITY_DOMAINS, archiveApi.filterByTech);
  initLyricDeck(QUOTES);
  initProxySandbox();
  initLsmSandbox();
  initEbpfSandbox();
  initContactHorizon();
  initCopyButtons();
  initMediaVideoControls(document);
  initCommandPalette({
    flagshipProjects: FLAGSHIP_PROJECTS,
    labProjects: LAB_PROJECTS,
    onOpenDrawer: drawer.open,
    onSelectSandboxTab: (tabId) => sandboxTabs.activate(tabId, false),
    onFilterArchive: archiveApi.filterByTech
  });
  initHeroFluid();
  initMotionEngine();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
