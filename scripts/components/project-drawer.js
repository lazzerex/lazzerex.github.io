/**
 * Accessible Architecture Deep-Dive Drawer.
 * Includes interactive system topology blueprint, clickable tech-stack archive cross-filtering,
 * staggered highlights, Escape-to-close, Tab focus trapping, and focus restoration.
 */

import { PROJECT_TOPOLOGIES } from '../data/topologies.js';

export function createProjectDrawer(projectMap, onFilterArchive) {
  const drawer = document.getElementById('project-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const closeBtn = document.getElementById('drawer-close');
  const titleEl = document.getElementById('drawer-title');
  const metaEl = document.getElementById('drawer-meta');
  const topoWrapEl = document.getElementById('drawer-topology-wrap');
  const topoNodesEl = document.getElementById('drawer-topology');
  const topoDetailEl = document.getElementById('drawer-topology-detail');
  const overviewEl = document.getElementById('drawer-overview');
  const highlightsEl = document.getElementById('drawer-highlights');
  const stackEl = document.getElementById('drawer-stack');
  const footerEl = document.getElementById('drawer-footer');

  if (!drawer || !backdrop || !closeBtn) return { open: () => {}, close: () => {} };

  let lastTrigger = null;
  const focusableSelector = 'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])';

  const renderTopology = (slug) => {
    const nodes = PROJECT_TOPOLOGIES[slug];
    if (!topoWrapEl || !topoNodesEl || !topoDetailEl) return;

    if (!nodes || nodes.length === 0) {
      topoWrapEl.hidden = true;
      return;
    }

    topoWrapEl.hidden = false;
    topoNodesEl.innerHTML = nodes
      .map(
        (node, idx) => `
        <button
          type="button"
          class="topo-node ${idx === 0 ? 'is-selected' : ''}"
          data-topo-idx="${idx}"
          aria-pressed="${idx === 0}"
        >
          <span class="topo-node__idx">0${idx + 1}</span>
          <span class="topo-node__label">${node.label}</span>
          <span class="topo-node__sub">${node.sub}</span>
        </button>
        ${idx < nodes.length - 1 ? '<span class="topo-arrow" aria-hidden="true">-&gt;</span>' : ''}
      `
      )
      .join('');

    const selectNode = (idx) => {
      const node = nodes[idx];
      if (!node) return;
      topoNodesEl.querySelectorAll('.topo-node').forEach((btn) => {
        const active = Number(btn.getAttribute('data-topo-idx')) === idx;
        btn.classList.toggle('is-selected', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      topoDetailEl.innerHTML = `<strong>${node.label}</strong> (${node.sub}): ${node.detail}`;
    };

    topoNodesEl.querySelectorAll('.topo-node').forEach((btn) => {
      const idx = Number(btn.getAttribute('data-topo-idx'));
      btn.addEventListener('click', () => selectNode(idx));
      btn.addEventListener('pointerenter', () => selectNode(idx));
      btn.addEventListener('focus', () => selectNode(idx));
    });

    selectNode(0);
  };

  const open = (slug, triggerEl) => {
    const project = projectMap.get(slug);
    if (!project) return;
    lastTrigger = triggerEl || document.activeElement;

    titleEl.textContent = project.title;
    metaEl.textContent = `${project.category} · ${project.year || '2026'}`;
    renderTopology(slug);
    overviewEl.textContent = project.architecture.overview;
    highlightsEl.innerHTML = project.architecture.highlights
      .map((item, idx) => `<li style="--stagger-i: ${idx}">${item}</li>`)
      .join('');
    stackEl.innerHTML = project.stack
      .map(
        (tag, idx) => `
        <li>
          <button
            type="button"
            class="stack-tag stack-tag--btn"
            style="--stagger-i: ${idx}"
            data-filter-tech="${tag}"
            aria-label="Filter archive by ${tag}"
          >
            ${tag}
          </button>
        </li>
      `
      )
      .join('');

    stackEl.querySelectorAll('[data-filter-tech]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tech = btn.getAttribute('data-filter-tech');
        close(false);
        if (onFilterArchive) onFilterArchive(tech);
      });
    });

    const links = [];
    if (project.liveUrl) {
      links.push(
        `<a class="btn btn--primary btn--sm" href="${project.liveUrl}" target="_blank" rel="noopener noreferrer">Open Live Deployment</a>`
      );
    }
    if (project.repoUrl) {
      links.push(
        `<a class="btn btn--secondary btn--sm" href="${project.repoUrl}" target="_blank" rel="noopener noreferrer">Inspect GitHub Source</a>`
      );
    }
    if (project.secondaryRepoUrl) {
      links.push(
        `<a class="btn btn--ghost btn--sm" href="${project.secondaryRepoUrl}" target="_blank" rel="noopener noreferrer">${project.secondaryRepoLabel || 'Companion Repo'}</a>`
      );
    }
    footerEl.innerHTML = links.join('');

    drawer.setAttribute('aria-hidden', 'false');
    backdrop.classList.add('is-open');
    document.body.classList.add('scroll-locked');

    // Trigger staggered child transitions cleanly after DOM insertion
    requestAnimationFrame(() => {
      drawer.classList.add('is-open');
      closeBtn.focus();
    });
  };

  const close = (restoreFocus = true) => {
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('scroll-locked');
    if (restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  closeBtn.addEventListener('click', () => close(true));
  backdrop.addEventListener('click', () => close(true));

  document.addEventListener('keydown', (e) => {
    if (!drawer.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close(true);
      return;
    }
    if (e.key === 'Tab') {
      const items = Array.from(drawer.querySelectorAll(focusableSelector));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  return { open, close };
}
