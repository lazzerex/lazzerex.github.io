/**
 * Keyboard-First Command Palette (`Ctrl+K` / `Cmd+K` / `/`).
 * Launches sections, project architecture drawers, theme toggle, sandbox tabs, and copy actions.
 */

import { copyText } from './lyric-deck.js';
import { replayIntroBoot } from './motion-engine.js';

export function initCommandPalette({ flagshipProjects, labProjects, onOpenDrawer, onSelectSandboxTab, onFilterArchive }) {
  const openBtn = document.getElementById('cmdk-open');
  const backdrop = document.getElementById('cmdk-backdrop');
  const dialog = document.getElementById('cmdk-dialog');
  const input = document.getElementById('cmdk-input');
  const listEl = document.getElementById('cmdk-list');
  const closeBtn = document.getElementById('cmdk-close');
  const statusEl = document.getElementById('cmdk-status');

  if (!dialog || !backdrop || !input || !listEl) return;

  // Platform-accurate shortcut hint on header trigger
  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  const shortcutHint = document.getElementById('cmdk-shortcut-hint');
  if (shortcutHint) {
    shortcutHint.textContent = isMac ? '⌘K' : 'Ctrl K';
  }

  let lastTrigger = null;
  let activeIndex = 0;
  let filteredCommands = [];

  const jumpTo = (hash) => {
    const target = document.querySelector(hash);
    if (target) {
      target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };

  const commands = [
    // Navigation
    { group: 'Navigate', label: '01 / Selected Work', hint: '#work', keywords: 'flagship projects showcase', run: () => jumpTo('#work') },
    { group: 'Navigate', label: '02 / Interactive Sandbox', hint: '#sandbox', keywords: 'aegis pebbledb simulation demo', run: () => jumpTo('#sandbox') },
    { group: 'Navigate', label: '03 / Systems & Tooling Lab', hint: '#lab', keywords: 'rust go storage compiler tools', run: () => jumpTo('#lab') },
    { group: 'Navigate', label: '04 / Engineering Archive', hint: '#archive', keywords: 'repositories table search filter', run: () => jumpTo('#archive') },
    { group: 'Navigate', label: '05 / About & Capabilities', hint: '#about', keywords: 'bio stack skills portrait', run: () => jumpTo('#about') },
    { group: 'Navigate', label: '06 / Lyric Notebook', hint: '#lyrics', keywords: 'quotes songs music sakurazaka', run: () => jumpTo('#lyrics') },
    { group: 'Navigate', label: '07 / Contact', hint: '#contact', keywords: 'email discord hire reach out', run: () => jumpTo('#contact') },

    // Quick Actions
    {
      group: 'Quick Actions',
      label: 'Toggle Dark / Light Theme',
      hint: 'Theme',
      keywords: 'color mode obsidian paper',
      run: () => document.getElementById('theme-toggle')?.click()
    },
    {
      group: 'Quick Actions',
      label: 'Replay Architectural Boot Sequence',
      hint: 'Preloader',
      keywords: 'loading screen intro shutter animation boot',
      run: () => replayIntroBoot()
    },
    {
      group: 'Quick Actions',
      label: 'Sandbox: Switch to Aegis L4 Proxy',
      hint: 'Sandbox',
      keywords: 'proxy load balancer circuit breaker',
      run: () => {
        onSelectSandboxTab('tab-aegis');
        jumpTo('#sandbox');
      }
    },
    {
      group: 'Quick Actions',
      label: 'Sandbox: Switch to PebbleDB LSM-Tree',
      hint: 'Sandbox',
      keywords: 'database wal memtable sstable bloom filter',
      run: () => {
        onSelectSandboxTab('tab-pebbledb');
        jumpTo('#sandbox');
      }
    },
    {
      group: 'Quick Actions',
      label: 'Sandbox: Switch to Tracelet eBPF Probes',
      hint: 'Sandbox',
      keywords: 'linux kernel observability ring buffer syscall',
      run: () => {
        onSelectSandboxTab('tab-tracelet');
        jumpTo('#sandbox');
      }
    },
    {
      group: 'Quick Actions',
      label: 'Filter Archive by Rust',
      hint: 'Archive',
      keywords: 'rust repositories',
      run: () => onFilterArchive('Rust')
    },
    {
      group: 'Quick Actions',
      label: 'Filter Archive by Go',
      hint: 'Archive',
      keywords: 'golang repositories',
      run: () => onFilterArchive('Go')
    },
    {
      group: 'Quick Actions',
      label: 'Copy Email (nambinh236@gmail.com)',
      hint: 'Clipboard',
      keywords: 'mail contact address',
      run: async () => {
        const ok = await copyText('nambinh236@gmail.com');
        const contactStatus = document.getElementById('contact-status');
        if (contactStatus) {
          contactStatus.textContent = ok ? 'Email address copied to clipboard (nambinh236@gmail.com).' : 'Email: nambinh236@gmail.com';
        }
      }
    },
    {
      group: 'Quick Actions',
      label: 'Copy Discord (rubiachaaaan)',
      hint: 'Clipboard',
      keywords: 'chat handle',
      run: async () => {
        const ok = await copyText('rubiachaaaan');
        const contactStatus = document.getElementById('contact-status');
        if (contactStatus) {
          contactStatus.textContent = ok ? 'Discord handle copied to clipboard (rubiachaaaan).' : 'Discord: rubiachaaaan';
        }
      }
    },
    {
      group: 'Quick Actions',
      label: 'Shuffle Next Song Lyric',
      hint: 'Lyrics',
      keywords: 'quote random music',
      run: () => {
        document.getElementById('lyric-next-btn')?.click();
        jumpTo('#lyrics');
      }
    },
    {
      group: 'Quick Actions',
      label: 'Open GitHub Profile (@lazzerex)',
      hint: 'External',
      keywords: 'repos source code',
      run: () => window.open('https://github.com/lazzerex', '_blank', 'noopener,noreferrer')
    },

    // Inspect Architecture Drawers
    ...[...flagshipProjects, ...labProjects].map((p) => ({
      group: 'Inspect Architecture',
      label: `${p.title}`,
      hint: p.category,
      keywords: `${p.stack.join(' ')} ${p.summary}`,
      run: () => onOpenDrawer(p.slug, openBtn)
    }))
  ];

  const renderList = (query = '') => {
    const q = query.trim().toLowerCase();
    filteredCommands = commands.filter((cmd) => {
      if (!q) return true;
      const hay = `${cmd.group} ${cmd.label} ${cmd.hint} ${cmd.keywords}`.toLowerCase();
      return q.split(/\s+/).every((part) => hay.includes(part));
    });

    activeIndex = 0;

    if (statusEl) {
      statusEl.textContent = `${filteredCommands.length} command${filteredCommands.length === 1 ? '' : 's'} available.`;
    }

    if (filteredCommands.length === 0) {
      listEl.innerHTML = `<div class="cmdk__empty" role="status">No commands match "${escapeHtml(query)}". Try "Rust", "PebbleDB", "Theme", or "Copy".</div>`;
      input.removeAttribute('aria-activedescendant');
      return;
    }

    let lastGroup = '';
    const html = [];
    filteredCommands.forEach((cmd, idx) => {
      if (cmd.group !== lastGroup) {
        lastGroup = cmd.group;
        html.push(`<div class="cmdk__group-label">${cmd.group}</div>`);
      }
      html.push(`
        <button
          type="button"
          class="cmdk__item ${idx === 0 ? 'is-selected' : ''}"
          id="cmdk-opt-${idx}"
          role="option"
          aria-selected="${idx === 0}"
          data-cmdk-idx="${idx}"
        >
          <span class="cmdk__item-label">${escapeHtml(cmd.label)}</span>
          <span class="cmdk__item-hint">${escapeHtml(cmd.hint)}</span>
        </button>
      `);
    });

    listEl.innerHTML = html.join('');
    input.setAttribute('aria-activedescendant', 'cmdk-opt-0');

    listEl.querySelectorAll('[data-cmdk-idx]').forEach((btn) => {
      btn.addEventListener('pointerenter', () => {
        setActive(Number(btn.getAttribute('data-cmdk-idx')));
      });
      btn.addEventListener('click', () => {
        execute(Number(btn.getAttribute('data-cmdk-idx')));
      });
    });
  };

  const setActive = (idx) => {
    if (filteredCommands.length === 0) return;
    activeIndex = (idx + filteredCommands.length) % filteredCommands.length;
    const buttons = listEl.querySelectorAll('[data-cmdk-idx]');
    buttons.forEach((btn) => {
      const match = Number(btn.getAttribute('data-cmdk-idx')) === activeIndex;
      btn.classList.toggle('is-selected', match);
      btn.setAttribute('aria-selected', String(match));
      if (match) {
        btn.scrollIntoView({ block: 'nearest' });
        input.setAttribute('aria-activedescendant', btn.id);
      }
    });
  };

  const open = (trigger) => {
    lastTrigger = trigger || document.activeElement;
    input.value = '';
    renderList('');
    dialog.classList.add('is-open');
    backdrop.classList.add('is-open');
    dialog.setAttribute('aria-hidden', 'false');
    document.body.classList.add('scroll-locked');
    requestAnimationFrame(() => input.focus());
  };

  const close = (restoreFocus = true) => {
    dialog.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    dialog.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('scroll-locked');
    if (restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  const execute = (idx) => {
    const cmd = filteredCommands[idx];
    if (!cmd) return;
    const opensDrawer = cmd.group === 'Inspect Architecture';
    close(!opensDrawer);
    cmd.run();
  };

  if (openBtn) {
    openBtn.addEventListener('click', () => open(openBtn));
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', () => close(true));
  }
  backdrop.addEventListener('click', () => close(true));

  input.addEventListener('input', (e) => renderList(e.target.value));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(activeIndex + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(activeIndex - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      execute(activeIndex);
    }
  });

  document.addEventListener('keydown', (e) => {
    const isOpen = dialog.classList.contains('is-open');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (isOpen) close(true);
      else open(openBtn);
      return;
    }

    if (e.key === '/' && !isOpen && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const tag = document.activeElement?.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && !document.activeElement?.isContentEditable) {
        e.preventDefault();
        open(openBtn);
      }
      return;
    }

    if (isOpen && e.key === 'Escape') {
      e.preventDefault();
      close(true);
    }
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
