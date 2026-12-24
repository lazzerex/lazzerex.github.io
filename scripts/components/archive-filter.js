/**
 * Filterable & searchable Engineering Archive with:
 * - Dual-row opposing infinite kinetic ticker (repos + technologies) accelerated by scroll velocity
 * - Explicit Pause/Play Ticker toggle + hover pause + click-to-filter
 * - Cross-page tech-stack filtering & live real-data domain distribution meter
 */

const TECH_ALIASES = [
  [/^go\b/i, 'Go'],
  [/^rust\b/i, 'Rust'],
  [/^next\.?js/i, 'Next.js'],
  [/^laravel/i, 'Laravel'],
  [/^react/i, 'React'],
  [/^vue/i, 'Vue'],
  [/^python/i, 'Python'],
  [/^php/i, 'PHP'],
  [/^inertia/i, 'Inertia.js'],
  [/^c#|^dotnet|^\.net/i, 'C#'],
  [/^flutter|^dart/i, 'Flutter'],
  [/^c89|^c90|^c$/i, 'C89'],
  [/^typescript|^ts$/i, 'TypeScript'],
  [/^postgres/i, 'PostgreSQL'],
  [/^redis/i, 'Redis'],
  [/^mysql/i, 'MySQL'],
  [/^supabase/i, 'Supabase'],
  [/^svelte/i, 'SvelteKit'],
  [/^astro/i, 'Astro'],
  [/^htmx/i, 'HTMX'],
  [/^node/i, 'Node.js'],
  [/^hono|^bun/i, 'Hono'],
  [/^nest/i, 'NestJS'],
  [/^typst/i, 'Typst']
];

export function normalizeTechQuery(raw) {
  const cleaned = String(raw || '').trim();
  for (const [pattern, normalized] of TECH_ALIASES) {
    if (pattern.test(cleaned)) return normalized;
  }
  return cleaned;
}

export function initArchiveFilter(projects) {
  const tabsContainer = document.getElementById('archive-tabs');
  const quickStackEl = document.getElementById('archive-quick-stack');
  const marqueeEl = document.getElementById('archive-marquee');
  const tickerToggleBtn = document.getElementById('archive-ticker-toggle');
  const meterEl = document.getElementById('archive-meter');
  const listEl = document.getElementById('archive-list');
  const searchInput = document.getElementById('archive-search');
  const statusEl = document.getElementById('archive-status');
  const activeBannerEl = document.getElementById('archive-active-banner');
  if (!tabsContainer || !listEl) return { filterByTech: () => {} };

  const categories = ['All', 'Full-Stack & SaaS', 'Systems & CLI', 'Libraries & Tools'];
  const quickStacks = ['Rust', 'Go', 'TypeScript', 'Laravel', 'Next.js', 'PostgreSQL', 'Redis'];
  let activeCategory = 'All';
  let query = '';

  const countByCategory = (cat) =>
    cat === 'All' ? projects.length : projects.filter((p) => p.category === cat).length;

  tabsContainer.innerHTML = categories
    .map(
      (cat) => `
      <button type="button" class="filter-tab" data-category="${cat}" aria-pressed="${cat === 'All'}">
        <span>${cat}</span>
        <span class="filter-tab__count">${countByCategory(cat)}</span>
      </button>
    `
    )
    .join('');

  if (quickStackEl) {
    quickStackEl.innerHTML = quickStacks
      .map(
        (tech) => `
        <button type="button" class="quick-stack-btn" data-quick-tech="${tech}" aria-pressed="false">
          ${tech}
        </button>
      `
      )
      .join('');
  }

  const tabButtons = Array.from(tabsContainer.querySelectorAll('.filter-tab'));
  const quickButtons = quickStackEl ? Array.from(quickStackEl.querySelectorAll('.quick-stack-btn')) : [];

  const syncTabs = () => {
    tabButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-category') === activeCategory));
    });
    const normQ = query.trim().toLowerCase();
    quickButtons.forEach((btn) => {
      const match = normQ !== '' && btn.getAttribute('data-quick-tech').toLowerCase() === normQ;
      btn.setAttribute('aria-pressed', String(match));
    });
  };

  const resetAll = () => {
    activeCategory = 'All';
    query = '';
    if (searchInput) searchInput.value = '';
    syncTabs();
    render();
  };

  const renderMeter = (filtered) => {
    if (!meterEl) return;
    const total = filtered.length;
    if (total === 0) {
      meterEl.hidden = true;
      return;
    }
    meterEl.hidden = false;
    const fsCount = filtered.filter((p) => p.category === 'Full-Stack & SaaS').length;
    const sysCount = filtered.filter((p) => p.category === 'Systems & CLI').length;
    const libCount = filtered.filter((p) => p.category === 'Libraries & Tools').length;

    const fsPct = (fsCount / total) * 100;
    const sysPct = (sysCount / total) * 100;
    const libPct = (libCount / total) * 100;

    meterEl.innerHTML = `
      <div class="archive-meter__bar" aria-hidden="true">
        <span class="archive-meter__seg archive-meter__seg--fs" style="width:${fsPct.toFixed(1)}%"></span>
        <span class="archive-meter__seg archive-meter__seg--sys" style="width:${sysPct.toFixed(1)}%"></span>
        <span class="archive-meter__seg archive-meter__seg--lib" style="width:${libPct.toFixed(1)}%"></span>
      </div>
      <div class="archive-meter__legend mono">
        <span>Showing ${total} repos</span>
        <span><i class="archive-meter__dot archive-meter__dot--fs" aria-hidden="true"></i>Full-Stack ${fsCount}</span>
        <span><i class="archive-meter__dot archive-meter__dot--sys" aria-hidden="true"></i>Systems ${sysCount}</span>
        <span><i class="archive-meter__dot archive-meter__dot--lib" aria-hidden="true"></i>Libraries ${libCount}</span>
      </div>
    `;
  };

  const render = () => {
    const q = query.trim().toLowerCase();
    const filtered = projects.filter((p) => {
      const catMatch = activeCategory === 'All' || p.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = `${p.title} ${p.description} ${p.stack.join(' ')} ${p.category}`.toLowerCase();
      return haystack.includes(q);
    });

    renderMeter(filtered);

    if (statusEl) {
      statusEl.textContent = `Showing ${filtered.length} of ${projects.length} archived repositories.`;
    }

    if (activeBannerEl) {
      if (q) {
        activeBannerEl.hidden = false;
        activeBannerEl.innerHTML = `
          <span>Active filter: <strong>${escapeHtml(query.trim())}</strong> (${filtered.length} match${filtered.length === 1 ? '' : 'es'})</span>
          <button type="button" class="btn btn--ghost btn--sm" id="archive-banner-clear">Clear Filter</button>
        `;
        document.getElementById('archive-banner-clear')?.addEventListener('click', () => {
          resetAll();
          searchInput?.focus();
        });
      } else {
        activeBannerEl.hidden = true;
        activeBannerEl.innerHTML = '';
      }
    }

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="archive-empty" role="status">
          <p>No repositories match "${escapeHtml(query)}" in ${escapeHtml(activeCategory)}.</p>
          <button type="button" class="btn btn--secondary btn--sm" id="archive-reset-btn">Reset Filters</button>
        </div>
      `;
      document.getElementById('archive-reset-btn')?.addEventListener('click', () => {
        resetAll();
        if (searchInput) searchInput.focus();
      });
      return;
    }

    listEl.innerHTML = filtered
      .map(
        (p, idx) => `
        <article
          class="archive-row archive-row--enter"
          style="--row-i: ${Math.min(idx, 10)}"
          data-archive-title="${escapeHtml(p.title)}"
          data-archive-cat="${escapeHtml(p.category)}"
          data-archive-year="${escapeHtml(p.year)}"
          data-archive-stack="${escapeHtml(p.stack.join(' / '))}"
        >
          <div>
            <div class="archive-row__title">
              <span class="archive-row__idx mono">${String(idx + 1).padStart(2, '0')}</span>
              <span>${p.title}</span>
              <span class="archive-row__year">${p.year}</span>
            </div>
          </div>
          <p class="archive-row__desc">${p.description}</p>
          <ul class="stack-list" aria-label="${p.title} stack">
            ${p.stack.map((t) => `<li class="stack-tag">${t}</li>`).join('')}
          </ul>
          <div class="archive-row__links">
            ${
              p.liveUrl
                ? `<a class="inline-link" href="${p.liveUrl}" target="_blank" rel="noopener noreferrer">Live</a>`
                : ''
            }
            ${
              p.repoUrl
                ? `<a class="inline-link" href="${p.repoUrl}" target="_blank" rel="noopener noreferrer">Source</a>`
                : ''
            }
          </div>
        </article>
      `
      )
      .join('');

    bindArchiveHoverPreview();
  };

  // Awwwards floating velocity-tilted hover poster preview for Section 04 Archive
  const previewEl = document.getElementById('archive-hover-preview');
  const previewImg = document.getElementById('archive-preview-img');
  const previewCat = document.getElementById('archive-preview-cat');
  const previewTitle = document.getElementById('archive-preview-title');
  const previewYear = document.getElementById('archive-preview-year');
  const archiveBgWord = document.getElementById('archive-bg-word');
  const finePointer =
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const previewArtByCat = {
    'Full-Stack & SaaS': ['assets/art/wordrush-artwork.webp', 'assets/art/yoga-nls-artwork.webp', 'assets/art/ridgeline-artwork.webp', 'assets/art/waypoint-artwork.webp'],
    'Systems & CLI': ['assets/art/shizu-artwork.webp', 'assets/art/aegis-artwork.webp', 'assets/art/tracelet-artwork.webp', 'assets/art/rustrial-artwork.webp'],
    'Libraries & Tools': ['assets/art/forge-artwork.webp', 'assets/art/hxsemver-artwork.webp', 'assets/art/parcel-artwork.webp', 'assets/art/pebble-db-artwork.webp']
  };

  let px = 0;
  let py = 0;
  let tx = 0;
  let ty = 0;
  let lastPx = 0;
  let previewVisible = false;
  let previewRaf = 0;

  const animatePreview = () => {
    if (!previewVisible || !previewEl) {
      previewRaf = 0;
      return;
    }
    px += (tx - px) * 0.16;
    py += (ty - py) * 0.16;
    const vx = px - lastPx;
    lastPx = px;
    const rot = Math.max(-7, Math.min(7, vx * 0.32));
    previewEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
    previewRaf = requestAnimationFrame(animatePreview);
  };

  const bindArchiveHoverPreview = () => {
    if (!finePointer || !previewEl) return;
    const rows = Array.from(listEl.querySelectorAll('.archive-row'));
    rows.forEach((row, idx) => {
      row.addEventListener('pointerenter', (e) => {
        const title = row.getAttribute('data-archive-title') || '';
        const cat = row.getAttribute('data-archive-cat') || '';
        const year = row.getAttribute('data-archive-year') || '';
        const pool = previewArtByCat[cat] || previewArtByCat['Full-Stack & SaaS'];
        const art = pool[idx % pool.length];

        if (previewImg && previewImg.getAttribute('src') !== art) previewImg.setAttribute('src', art);
        if (previewCat) previewCat.textContent = cat.toUpperCase();
        if (previewTitle) previewTitle.textContent = title;
        if (previewYear) previewYear.textContent = year;
        if (archiveBgWord) archiveBgWord.textContent = title.toUpperCase();

        tx = Math.min(window.innerWidth - 310, Math.max(20, e.clientX + 26));
        ty = Math.min(window.innerHeight - 230, Math.max(84, e.clientY - 110));
        if (!previewVisible) {
          px = tx;
          py = ty;
          lastPx = tx;
        }
        previewVisible = true;
        previewEl.classList.add('is-visible');
        if (!previewRaf) previewRaf = requestAnimationFrame(animatePreview);
      });

      row.addEventListener('pointermove', (e) => {
        tx = Math.min(window.innerWidth - 310, Math.max(20, e.clientX + 26));
        ty = Math.min(window.innerHeight - 230, Math.max(84, e.clientY - 110));
      });
    });

    listEl.onpointerleave = () => {
      previewVisible = false;
      previewEl.classList.remove('is-visible');
      if (archiveBgWord) archiveBgWord.textContent = 'ARCHIVE';
    };
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-category') || 'All';
      syncTabs();
      render();
    });
  });

  quickButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tech = btn.getAttribute('data-quick-tech') || '';
      const isSame = query.trim().toLowerCase() === tech.toLowerCase();
      activeCategory = 'All';
      query = isSame ? '' : tech;
      if (searchInput) searchInput.value = query;
      syncTabs();
      render();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      query = e.target.value;
      syncTabs();
      render();
    });
  }

  const filterByTech = (rawTech, shouldScroll = true) => {
    const normalized = normalizeTechQuery(rawTech);
    activeCategory = 'All';
    query = normalized;
    if (searchInput) searchInput.value = normalized;
    syncTabs();
    render();

    if (shouldScroll) {
      const archiveSec = document.getElementById('archive');
      if (archiveSec) {
        archiveSec.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        });
      }
    }
  };

  // Dual-row opposing infinite kinetic ticker (repos + tech stack)
  if (marqueeEl) {
    initArchiveMarquee(marqueeEl, tickerToggleBtn, projects, (val) => filterByTech(val, false));
  }

  render();

  return { filterByTech, resetAll };
}

function initArchiveMarquee(container, toggleBtn, projects, onSelectQuery) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const repoItems = projects.map((p) => ({ label: `${p.title} · ${p.year}`, query: p.title }));
  const uniqueTechs = Array.from(new Set(projects.flatMap((p) => p.stack))).slice(0, 18);
  const techItems = uniqueTechs.map((t) => ({ label: t, query: t }));

  const buildTrack = (items, cls) => {
    const chips = (isClone) =>
      items
        .map(
          (item) => `
          <button
            type="button"
            class="ticker-chip ${cls}"
            data-ticker-query="${escapeHtml(item.query)}"
            ${isClone ? 'tabindex="-1" aria-hidden="true"' : ''}
          >
            ${escapeHtml(item.label)}
          </button>
        `
        )
        .join('');
    return `<div class="ticker-row"><div class="ticker-rail" data-ticker-rail>${chips(false)}${chips(true)}</div></div>`;
  };

  container.innerHTML =
    buildTrack(repoItems, 'ticker-chip--repo') +
    buildTrack(techItems, 'ticker-chip--tech');

  const rails = Array.from(container.querySelectorAll('[data-ticker-rail]'));
  if (rails.length < 2) return;

  container.querySelectorAll('[data-ticker-query]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onSelectQuery(btn.getAttribute('data-ticker-query'));
    });
  });

  let paused = prefersReduced;
  let hovered = false;
  let focused = false;
  let visible = false;
  let rafId = 0;
  let x1 = 0;
  let x2 = 0;
  let boost = 0;
  let lastY = window.scrollY;

  const syncBtn = () => {
    if (!toggleBtn) return;
    toggleBtn.textContent = paused ? 'Play Ticker' : 'Pause Ticker';
    toggleBtn.setAttribute('aria-pressed', String(paused));
    toggleBtn.setAttribute('aria-label', paused ? 'Play archive horizontal ticker' : 'Pause archive horizontal ticker');
  };

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      paused = !paused;
      syncBtn();
    });
  }

  container.addEventListener('pointerenter', () => { hovered = true; });
  container.addEventListener('pointerleave', () => { hovered = false; });
  container.addEventListener('focusin', () => { focused = true; });
  container.addEventListener('focusout', () => { focused = false; });

  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (!paused && visible && Math.abs(dy) < 260) {
        boost = Math.max(-4.5, Math.min(5.5, boost + dy * 0.055));
      }
    },
    { passive: true }
  );

  const tick = () => {
    if (!visible) {
      rafId = 0;
      return;
    }

    const w1 = rails[0].scrollWidth / 2;
    const w2 = rails[1].scrollWidth / 2;

    if (!paused && !hovered && !focused && w1 > 0 && w2 > 0) {
      const v = 0.55 + boost;
      x1 -= v;
      x2 += v * 0.85;

      if (x1 <= -w1) x1 += w1;
      if (x1 > 0) x1 -= w1;
      if (x2 >= 0) x2 -= w2;
      if (x2 <= -w2) x2 += w2;

      rails[0].style.transform = `translate3d(${x1.toFixed(1)}px, 0, 0)`;
      rails[1].style.transform = `translate3d(${x2.toFixed(1)}px, 0, 0)`;
    }

    boost *= 0.9;
    if (Math.abs(boost) < 0.02) boost = 0;
    rafId = requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible && !rafId) {
          const w2 = rails[1].scrollWidth / 2;
          if (x2 === 0 && w2 > 0) x2 = -w2 * 0.5;
          rafId = requestAnimationFrame(tick);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    ).observe(container);
  }

  syncBtn();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
