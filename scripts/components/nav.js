/**
 * Sticky header scroll state, reading progress bar, deterministic active section sync,
 * and accessible mobile slide-over navigation sheet.
 */

export function initNavigation() {
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress-bar');
  const navLinks = Array.from(document.querySelectorAll('.desktop-nav .nav-link[href^="#"]'));
  const contactCta = document.querySelector('.header-cta[href="#contact"]');
  const trackedIds = ['top', 'manifesto', 'work', 'sandbox', 'lab', 'archive', 'about', 'lyrics', 'contact'];
  const trackedSections = trackedIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActiveSection = (activeId) => {
    const hash = activeId ? `#${activeId}` : '';

    navLinks.forEach((link) => {
      const isMatch = Boolean(hash) && link.getAttribute('href') === hash;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    if (contactCta) {
      const isContact = activeId === 'contact';
      contactCta.classList.toggle('is-active', isContact);
      if (isContact) {
        contactCta.setAttribute('aria-current', 'location');
      } else {
        contactCta.removeAttribute('aria-current');
      }
    }
  };

  const resolveActiveSection = () => {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;

    // Clear nav links cleanly near page top (#top)
    if (y < 120) {
      setActiveSection('top');
      return;
    }

    // Highlight Contact CTA cleanly at footer / bottom of page
    if (y + vh >= docHeight - 64) {
      setActiveSection('contact');
      return;
    }

    const probeY = vh * 0.34;
    let currentId = 'top';

    for (const sec of trackedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        currentId = sec.id;
        break;
      }
      if (rect.top <= probeY) {
        currentId = sec.id;
      }
    }

    setActiveSection(currentId);
  };

  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 16);
    }
    if (progressBar) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        resolveActiveSection();
      });
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', resolveActiveSection, { passive: true });
  onScroll();
  resolveActiveSection();

  // Accessible mobile slide-over sheet
  const openBtn = document.getElementById('mobile-menu-open');
  const closeBtn = document.getElementById('mobile-menu-close');
  const sheet = document.getElementById('mobile-sheet');
  const backdrop = document.getElementById('mobile-sheet-backdrop');
  if (!openBtn || !closeBtn || !sheet || !backdrop) return;

  const focusableSelector = 'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])';

  const openSheet = () => {
    sheet.classList.add('is-open');
    backdrop.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('scroll-locked');
    closeBtn.focus();
  };

  const closeSheet = (restoreFocus = true) => {
    sheet.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('scroll-locked');
    if (restoreFocus) openBtn.focus();
  };

  openBtn.addEventListener('click', openSheet);
  closeBtn.addEventListener('click', () => closeSheet(true));
  backdrop.addEventListener('click', () => closeSheet(true));

  sheet.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', () => closeSheet(false));
  });

  document.addEventListener('keydown', (e) => {
    if (!sheet.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeSheet(true);
      return;
    }
    if (e.key === 'Tab') {
      const items = Array.from(sheet.querySelectorAll(focusableSelector));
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
}
