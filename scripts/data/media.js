/**
 * Single drop-in media manifest.
 *
 * Every Flagship 6 and Systems Lab project ships with bespoke art-directed dark-studio
 * `.webp` photography in `assets/art/` representing its real system domain.
 * To replace any slot with a recorded `.mp4`/`.gif` demo or portrait photo later,
 * place the file in `assets/media/` and set `src` below. Dropped-in `.mp4` videos
 * automatically include an accessible Pause/Play control and respect `prefers-reduced-motion`.
 */

export const MEDIA_MANIFEST = {
  portrait: {
    src: null,
    artSrc: null,
    type: 'image',
    recommendedPath: 'assets/media/portrait.webp',
    ratio: '4:5',
    alt: 'Portrait of H. S. Nam Bình'
  },
  aegis: {
    src: null,
    artSrc: 'assets/art/aegis-artwork.webp',
    type: 'video',
    recommendedPath: 'assets/media/aegis-demo.mp4',
    ratio: '16:10',
    alt: 'Real Grafana and Prometheus telemetry dashboard from Aegis Go and Rust L4 network proxy'
  },
  wordrush: {
    src: null,
    artSrc: 'assets/art/wordrush-artwork.webp',
    type: 'video',
    recommendedPath: 'assets/media/wordrush-demo.mp4',
    ratio: '16:10',
    alt: 'Live screenshot of WordRush multiplayer typing duel web application at wordrush-io.vercel.app'
  },
  tracelet: {
    src: null,
    artSrc: 'assets/art/tracelet-artwork.webp',
    type: 'video',
    recommendedPath: 'assets/media/tracelet-demo.mp4',
    ratio: '16:10',
    alt: 'Tracelet Linux eBPF and Rust ratatui observability dashboard showing process exec, openat, and TCP probes'
  },
  shizu: {
    src: null,
    artSrc: 'assets/art/shizu-artwork.webp',
    type: 'video',
    recommendedPath: 'assets/media/shizu-demo.mp4',
    ratio: '16:10',
    alt: 'Real capture of Shizu single-binary Rust terminal editor with Tree-sitter syntax highlighting'
  },
  'yoga-nls': {
    src: null,
    artSrc: 'assets/art/yoga-nls-artwork.webp',
    type: 'video',
    recommendedPath: 'assets/media/yoga-nls-demo.mp4',
    ratio: '16:10',
    alt: 'Real Yoga Management System studio workspace screenshot built with Laravel 13 and Vue 3'
  },
  'rustrial-os': {
    src: null,
    artSrc: 'assets/art/rustrial-artwork.webp',
    type: 'video',
    recommendedPath: 'assets/media/rustrial-demo.mp4',
    ratio: '16:10',
    alt: 'Live screenshot of Rustrial OS showcase at rustrial.vercel.app displaying x86-64 Rust kernel boot output'
  },
  'pebble-db': {
    src: null,
    artSrc: 'assets/art/pebble-db-artwork.webp',
    type: 'video',
    recommendedPath: 'assets/media/pebble-db-demo.mp4',
    ratio: '16:9',
    alt: 'PebbleDB LSM-tree storage engine diagram showing CRC32 WAL, RwLock MemTable, and leveled SSTables with Bloom filters'
  },
  'harness-agent': {
    src: null,
    artSrc: 'assets/art/harness-agent-artwork.webp',
    type: 'video',
    recommendedPath: 'assets/media/harness-agent-demo.mp4',
    ratio: '16:9',
    alt: 'lazzerex-harness-agent Bubble Tea v2 inline diff proposal and explicit human approval gate in Go 1.27'
  },
  waypoint: {
    src: null,
    artSrc: 'assets/art/waypoint-artwork.webp',
    type: 'video',
    recommendedPath: 'assets/media/waypoint-demo.mp4',
    ratio: '16:9',
    alt: 'Waypoint Rust Topcoat SSR shared inbox and threaded ticket triage workspace with signed webhooks'
  },
  ridgeline: {
    src: null,
    artSrc: 'assets/art/ridgeline-artwork.webp',
    type: 'video',
    recommendedPath: 'assets/media/ridgeline-demo.mp4',
    ratio: '16:9',
    alt: 'Live screenshot of Ridgeline Rust discussion board at ridgeline-news.onrender.com'
  },
  parcel: {
    src: null,
    artSrc: 'assets/art/parcel-artwork.webp',
    type: 'video',
    recommendedPath: 'assets/media/parcel-demo.mp4',
    ratio: '16:9',
    alt: 'Parcel local AWS Floci event-driven file pipeline architecture across API Gateway, Python Lambda, S3, SQS, Go workers, and DynamoDB'
  },
  forge: {
    src: null,
    artSrc: 'assets/art/forge-artwork.webp',
    type: 'video',
    recommendedPath: 'assets/media/forge-demo.mp4',
    ratio: '16:9',
    alt: 'Forge schema language example compiling typed message definitions to Rust, Go, TypeScript, and Haxe'
  },
  hxsemver: {
    src: null,
    artSrc: 'assets/art/hxsemver-artwork.webp',
    type: 'video',
    recommendedPath: 'assets/media/hxsemver-demo.mp4',
    ratio: '16:9',
    alt: 'Official hxsemver emblem and zero-regex SemVer 2.0.0 multi-target Haxe package overview'
  }
};

/**
 * Renders the visual content for a Flagship or Lab media container.
 * When `options.drawerSlug` is provided, wraps the visual in a semantic `<button>` trigger
 * and places any video Pause/Play control as a sibling (never nested inside `<button>`).
 */
export function renderMediaSlot(slug, label, options = {}) {
  const entry = MEDIA_MANIFEST[slug];
  const isLab = options.variant === 'lab';
  const width = isLab ? 1120 : 1280;
  const height = isLab ? 630 : 800;
  const parallaxSpeed = isLab ? '0.05' : '0.08';

  const wrapVisual = (innerHtml) => {
    if (!options.drawerSlug) return innerHtml;
    const aria = options.triggerAriaLabel || `Inspect architecture notes for ${label}`;
    return `
      <button
        type="button"
        class="media-slot__trigger"
        data-drawer-open="${options.drawerSlug}"
        data-cursor="INSPECT"
        aria-label="${escapeAttr(aria)}"
      >
        ${innerHtml}
      </button>
    `;
  };

  // 1. User-dropped real demo recording or image takes highest priority
  if (entry && entry.src) {
    if (entry.type === 'video') {
      const videoHtml = `
        <video
          class="media-slot__asset"
          loop
          muted
          playsinline
          preload="metadata"
          data-managed-video
          aria-label="${escapeAttr(entry.alt)}"
        >
          <source src="${entry.src}" type="video/mp4">
        </video>
      `;
      return `
        <div class="media-slot__frame" data-video-slot>
          ${wrapVisual(videoHtml)}
          <button
            type="button"
            class="media-slot__video-toggle"
            data-video-toggle
            aria-pressed="false"
            aria-label="Pause ${escapeAttr(label)} demo video"
          >
            Pause
          </button>
        </div>
      `;
    }

    const imgHtml = `
      <div class="media-slot__zoom">
        <img
          class="media-slot__asset"
          src="${entry.src}"
          alt="${escapeAttr(entry.alt)}"
          loading="${isLab ? 'eager' : 'lazy'}"
          decoding="async"
          width="${width}"
          height="${height}"
          ${isLab ? '' : `data-parallax="${parallaxSpeed}" data-parallax-scale`}
        >
      </div>
    `;
    return `<div class="media-slot__frame">${wrapVisual(imgHtml)}</div>`;
  }

  // 2. Real website captures, repo screenshots & repo-authentic showcases (Flagship 6 & Systems Lab 7)
  if (entry && entry.artSrc) {
    const artHtml = `
      <div class="media-slot__zoom">
        <img
          class="media-slot__asset"
          src="${entry.artSrc}"
          alt="${escapeAttr(entry.alt)}"
          loading="${isLab ? 'eager' : 'lazy'}"
          decoding="async"
          width="${width}"
          height="${height}"
          ${isLab ? '' : `data-parallax="${parallaxSpeed}" data-parallax-scale`}
        >
      </div>
    `;
    return `<div class="media-slot__frame">${wrapVisual(artHtml)}</div>`;
  }

  // 3. Clean studio fallback without raw placeholder instructions
  const ratio = entry ? entry.ratio : '16:9';
  const fallbackHtml = `
    <div class="media-slot__blueprint">
      <div class="media-slot__top">
        <span>${label}</span>
        <span>${ratio}</span>
      </div>
    </div>
  `;
  return `<div class="media-slot__frame">${wrapVisual(fallbackHtml)}</div>`;
}

/**
 * Wires automatic Pause/Play controls and prefers-reduced-motion behavior for any
 * dropped-in `.mp4` videos rendered via `renderMediaSlot()`.
 */
export function initMediaVideoControls(root = document) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slots = root.querySelectorAll('[data-video-slot]');

  slots.forEach((slot) => {
    const video = slot.querySelector('[data-managed-video]');
    const toggle = slot.querySelector('[data-video-toggle]');
    if (!video || !toggle) return;

    const baseName = (video.getAttribute('aria-label') || 'demo').split(' ').slice(0, 4).join(' ');

    const syncButton = (paused) => {
      toggle.textContent = paused ? 'Play' : 'Pause';
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.setAttribute('aria-label', `${paused ? 'Play' : 'Pause'} ${baseName} video`);
    };

    if (prefersReduced) {
      video.pause();
      syncButton(true);
    } else {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise
          .then(() => syncButton(false))
          .catch(() => syncButton(true));
      } else {
        syncButton(video.paused);
      }
    }

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (video.paused) {
        const p = video.play();
        if (p && typeof p.catch === 'function') {
          p.then(() => syncButton(false)).catch(() => syncButton(true));
        } else {
          syncButton(false);
        }
      } else {
        video.pause();
        syncButton(true);
      }
    });
  });
}

function escapeAttr(str) {
  return String(str || '').replace(/"/g, '&quot;');
}
