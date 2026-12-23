/**
 * Interactive 3D Exploded "Web-to-Kernel" Architecture Stack for the Hero stage.
 * Connects the headline ("from web products to kernel space") directly to real shipped
 * projects across 4 architectural layers with spring-damped 3D tilt, keyboard switching,
 * and instant Architecture Notes drawer launch.
 */

const HERO_LAYERS = [
  {
    index: '01',
    plane: 'LAYER 01 / WEB & PRODUCT',
    title: 'WordRush & Yoga-NLS',
    projectSlug: 'wordrush',
    projectLabel: 'Inspect WordRush',
    stack: 'Next.js 16 · React 19 · Vue 3 · Laravel 13',
    metric: 'Real-time multiplayer UI & studio SaaS',
    img: 'assets/art/wordrush-artwork.webp',
    alt: 'WordRush live typing duel web application'
  },
  {
    index: '02',
    plane: 'LAYER 02 / PROXY & DATA PLANE',
    title: 'Aegis L4 Proxy',
    projectSlug: 'aegis',
    projectLabel: 'Inspect Aegis',
    stack: 'Go 1.25 · Rust · Tokio · gRPC · Prometheus',
    metric: 'Split Go control plane & Rust TCP/UDP plane',
    img: 'assets/art/aegis-artwork.webp',
    alt: 'Aegis Grafana and Prometheus telemetry dashboard'
  },
  {
    index: '03',
    plane: 'LAYER 03 / STORAGE & TOOLING',
    title: 'PebbleDB & Shizu',
    projectSlug: 'shizu',
    projectLabel: 'Inspect Shizu',
    stack: 'Rust 2024 · LSM-Tree · Tree-sitter · Ratatui',
    metric: 'Zero-dep storage engine & single-binary editor',
    img: 'assets/art/shizu-artwork.webp',
    alt: 'Shizu single-binary Rust terminal editor'
  },
  {
    index: '04',
    plane: 'LAYER 04 / KERNEL & eBPF',
    title: 'Rustrial OS & Tracelet',
    projectSlug: 'rustrial-os',
    projectLabel: 'Inspect Rustrial OS',
    stack: 'x86-64 Bare Metal · eBPF (C) · libbpf · QEMU',
    metric: 'Custom Rust kernel & Linux tracepoint probes',
    img: 'assets/art/rustrial-artwork.webp',
    alt: 'Rustrial OS live web showcase and bare-metal boot sequence'
  }
];

export function initHeroStack(onOpenDrawer) {
  const stage = document.getElementById('hero-stack-stage');
  const railBtns = Array.from(document.querySelectorAll('[data-hero-layer-btn]'));
  const plates = Array.from(document.querySelectorAll('[data-hero-plate]'));
  const inspectorPlane = document.getElementById('hero-inspector-plane');
  const inspectorTitle = document.getElementById('hero-inspector-title');
  const inspectorStack = document.getElementById('hero-inspector-stack');
  const inspectorBtn = document.getElementById('hero-inspector-open');
  const inspectorImg = document.getElementById('hero-inspector-img');

  if (!stage || plates.length === 0) return;

  let activeIdx = 0; // Default to Layer 01 (Web & Product: WordRush & Yoga-NLS)

  const setLayer = (idx) => {
    const safeIdx = Math.max(0, Math.min(HERO_LAYERS.length - 1, idx));
    activeIdx = safeIdx;
    const layer = HERO_LAYERS[safeIdx];

    stage.setAttribute('data-active-layer', String(safeIdx));

    plates.forEach((plate, i) => {
      const isMatch = i === safeIdx;
      plate.classList.toggle('is-active', isMatch);
      plate.setAttribute('aria-pressed', String(isMatch));
    });

    railBtns.forEach((btn, i) => {
      const isMatch = i === safeIdx;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    if (inspectorPlane) inspectorPlane.textContent = layer.plane;
    if (inspectorTitle) inspectorTitle.textContent = layer.title;
    if (inspectorStack) inspectorStack.textContent = layer.stack;
    if (inspectorImg) {
      inspectorImg.src = layer.img;
      inspectorImg.alt = layer.alt;
    }
    if (inspectorBtn) {
      inspectorBtn.textContent = layer.projectLabel;
      inspectorBtn.setAttribute('data-drawer-open', layer.projectSlug);
      inspectorBtn.setAttribute('aria-label', `${layer.projectLabel} architecture notes`);
    }
  };

  plates.forEach((plate, idx) => {
    plate.addEventListener('pointerenter', () => setLayer(idx));
    plate.addEventListener('focus', () => setLayer(idx));
    plate.addEventListener('click', () => {
      if (activeIdx === idx) {
        onOpenDrawer(HERO_LAYERS[idx].projectSlug, plate);
      } else {
        setLayer(idx);
      }
    });
  });

  railBtns.forEach((btn, idx) => {
    btn.addEventListener('pointerenter', () => setLayer(idx));
    btn.addEventListener('click', () => setLayer(idx));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = (idx + 1) % HERO_LAYERS.length;
        setLayer(next);
        railBtns[next].focus();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = (idx - 1 + HERO_LAYERS.length) % HERO_LAYERS.length;
        setLayer(prev);
        railBtns[prev].focus();
      }
    });
  });

  if (inspectorBtn) {
    inspectorBtn.addEventListener('click', () => {
      const slug = inspectorBtn.getAttribute('data-drawer-open');
      if (slug) onOpenDrawer(slug, inspectorBtn);
    });
  }

  // Spring-damped 3D stage tilt on desktop fine pointers (disabled under reduced motion)
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!prefersReduced && finePointer) {
    const heroSec = document.getElementById('top');
    let rx = 0;
    let ry = 0;
    let trx = 0;
    let tryVal = 0;
    let tiltRaf = null;

    const tick = () => {
      rx += (trx - rx) * 0.1;
      ry += (tryVal - ry) * 0.1;
      stage.style.setProperty('--stage-rx', `${rx.toFixed(2)}deg`);
      stage.style.setProperty('--stage-ry', `${ry.toFixed(2)}deg`);

      if (Math.abs(trx - rx) < 0.03 && Math.abs(tryVal - ry) < 0.03) {
        tiltRaf = null;
        return;
      }
      tiltRaf = requestAnimationFrame(tick);
    };

    const target = heroSec || stage;
    target.addEventListener(
      'pointermove',
      (e) => {
        const rect = target.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        trx = -ny * 8.5;
        tryVal = nx * 11;
        if (!tiltRaf) tiltRaf = requestAnimationFrame(tick);
      },
      { passive: true }
    );

    target.addEventListener('pointerleave', () => {
      trx = 0;
      tryVal = 0;
      if (!tiltRaf) tiltRaf = requestAnimationFrame(tick);
    });
  }

  setLayer(activeIdx);
}
