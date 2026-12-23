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

      return `
      <article class="flagship-card ${proj.spanClass}" data-reveal data-reveal-delay="${idx % 3}" data-tilt>
        <span class="card-reticle card-reticle--tl" aria-hidden="true"></span>
        <span class="card-reticle card-reticle--tr" aria-hidden="true"></span>
        <span class="card-reticle card-reticle--bl" aria-hidden="true"></span>
        <span class="card-reticle card-reticle--br" aria-hidden="true"></span>
        <div class="flagship-card__inner">
          <div class="flagship-card__media" data-curtain>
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
            <div>
              <div class="flagship-card__meta">
                <span>${proj.index} / ${proj.category} · ${proj.year}</span>
                ${
                  proj.liveUrl
                    ? `<span class="status-live"><span class="status-live__dot" aria-hidden="true"></span>Live Deployed</span>`
                    : `<span>Open Source</span>`
                }
              </div>
              <h3 class="flagship-card__title">${proj.title}</h3>
              <p class="flagship-card__summary">${proj.summary}</p>
            </div>
            <div>
              <ul class="stack-list" aria-label="${proj.title} technologies" style="margin-bottom: 1rem;">
                ${proj.stack.map((t) => `<li class="stack-tag">${t}</li>`).join('')}
              </ul>
              <div class="card-actions">
                <button type="button" class="btn btn--primary btn--sm" data-drawer-open="${proj.slug}" data-magnetic>Architecture Notes</button>
                ${
                  proj.liveUrl
                    ? `<a class="btn btn--secondary btn--sm" href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer">Visit Live</a>`
                    : ''
                }
                <a class="btn btn--ghost btn--sm" href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub</a>
                ${
                  proj.secondaryRepoUrl
                    ? `<a class="btn btn--ghost btn--sm" href="${proj.secondaryRepoUrl}" target="_blank" rel="noopener noreferrer">${proj.secondaryRepoLabel}</a>`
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
  if (entry && entry.src) {
    container.innerHTML = `<img class="media-slot__asset" src="${entry.src}" alt="${entry.alt}" width="400" height="500" loading="lazy">`;
    return;
  }
  container.innerHTML = `
    <div class="portrait-editorial">
      <div class="portrait-editorial__top">
        <span>H. S. NAM BÌNH</span>
        <span>HCMC · ICT</span>
      </div>
      <div class="portrait-editorial__plate">
        <span class="portrait-editorial__scan" aria-hidden="true"></span>
        <span class="portrait-editorial__corner portrait-editorial__corner--tl" aria-hidden="true"></span>
        <span class="portrait-editorial__corner portrait-editorial__corner--tr" aria-hidden="true"></span>
        <span class="portrait-editorial__corner portrait-editorial__corner--bl" aria-hidden="true"></span>
        <span class="portrait-editorial__corner portrait-editorial__corner--br" aria-hidden="true"></span>
        <img
          src="images/my-avatar.jfif"
          alt="Sakura blossom emblem for H. S. Nam Bình (Lazzerex)"
          class="portrait-editorial__emblem"
          width="144"
          height="144"
          loading="lazy"
        >
        <p class="portrait-editorial__monogram" aria-hidden="true">LX / 05</p>
      </div>
      <div class="portrait-editorial__caption">
        <span>@LAZZEREX</span>
        <span id="portrait-scroll-pct">SCR 00%</span>
      </div>
    </div>
  `;
}

function renderCapabilities(domains, onFilterArchive) {
  const container = document.getElementById('capability-grid');
  if (!container) return;
  container.innerHTML = domains
    .map(
      (d, idx) => `
      <article
        class="capability-card"
        data-reveal
        data-reveal-delay="${idx % 2}"
        data-spotlight
        data-parallax="${idx % 2 === 0 ? '0.07' : '-0.07'}"
        data-parallax-desktop
      >
        <div class="capability-card__head">
          <h3>${d.title}</h3>
          <span class="capability-card__idx">${d.index}</span>
        </div>
        <ul class="stack-list stack-list--interactive" aria-label="${d.title} tools (select to filter archive)">
          ${d.tools
            .map(
              (t, cIdx) => `
              <li style="--chip-i: ${cIdx}">
                <button
                  type="button"
                  class="stack-tag stack-tag--btn"
                  data-filter-tech="${t}"
                  aria-label="Filter archive by ${t}"
                >
                  ${t}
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

  // Pointer-reactive subtle cobalt radial spotlight on desktop fine pointers
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    container.querySelectorAll('[data-spotlight]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
      });
    });
  }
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
