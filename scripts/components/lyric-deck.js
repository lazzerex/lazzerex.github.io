/**
 * Lyric Notebook: Fisher-Yates no-repeat shuffle with Prev/Next history,
 * editorial progress bar, keyboard Arrow support, and inline Copy confirmation.
 */

const copyTimers = new WeakMap();

export function flashCopyFeedback(btn, duration = 2000) {
  if (!btn) return;
  const existing = copyTimers.get(btn);
  if (existing) window.clearTimeout(existing);

  btn.classList.add('is-copied');
  const timer = window.setTimeout(() => {
    btn.classList.remove('is-copied');
    copyTimers.delete(btn);
  }, duration);
  copyTimers.set(btn, timer);
}

export function initLyricDeck(quotes) {
  const sectionEl = document.getElementById('lyrics');
  const textEl = document.getElementById('lyric-text');
  const creditEl = document.getElementById('lyric-credit');
  const counterEl = document.getElementById('lyric-counter');
  const progressBar = document.getElementById('lyric-progress-bar');
  const prevBtn = document.getElementById('lyric-prev-btn');
  const nextBtn = document.getElementById('lyric-next-btn');
  const copyBtn = document.getElementById('lyric-copy-btn');
  const statusEl = document.getElementById('lyric-status');

  if (!textEl || !creditEl || !quotes || quotes.length === 0) return;

  let pool = [];
  let history = [];
  let historyPos = -1;

  const refillPool = (excludeIndex = -1) => {
    pool = quotes.map((_, i) => i);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    if (quotes.length > 1 && pool[pool.length - 1] === excludeIndex) {
      const swap = Math.floor(Math.random() * (pool.length - 1));
      [pool[swap], pool[pool.length - 1]] = [pool[pool.length - 1], pool[swap]];
    }
  };

  const renderAtPos = (animate = true) => {
    const qIdx = history[historyPos];
    const item = quotes[qIdx];
    if (!item) return;

    const seenDisplay = ((historyPos % quotes.length) + 1);

    const apply = () => {
      textEl.textContent = `"${item.text}"`;
      creditEl.textContent = `// ${item.author}`;
      if (counterEl) {
        counterEl.textContent = `${String(seenDisplay).padStart(2, '0')} / ${String(quotes.length).padStart(2, '0')}`;
      }
      if (progressBar) {
        progressBar.style.transform = `scaleX(${(seenDisplay / quotes.length).toFixed(4)})`;
      }
      if (prevBtn) {
        prevBtn.disabled = historyPos <= 0;
      }
      textEl.classList.remove('is-switching');
    };

    if (!animate) {
      apply();
      return;
    }

    textEl.classList.add('is-switching');
    window.setTimeout(apply, 160);
  };

  const goNext = (animate = true) => {
    if (historyPos < history.length - 1) {
      historyPos++;
      renderAtPos(animate);
      return;
    }
    if (pool.length === 0) {
      const lastIdx = historyPos >= 0 ? history[historyPos] : -1;
      refillPool(lastIdx);
    }
    history.push(pool.pop());
    historyPos = history.length - 1;
    renderAtPos(animate);
  };

  const goPrev = () => {
    if (historyPos <= 0) return;
    historyPos--;
    renderAtPos(true);
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (statusEl) statusEl.textContent = '';
      goPrev();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (statusEl) statusEl.textContent = '';
      goNext(true);
    });
  }

  if (sectionEl) {
    sectionEl.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext(true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const item = quotes[history[historyPos]];
      if (!item) return;
      const payload = `"${item.text}" // ${item.author}`;
      const ok = await copyText(payload);
      if (ok) {
        flashCopyFeedback(copyBtn);
      }
      if (statusEl) {
        statusEl.textContent = ok
          ? 'Lyric copied to clipboard.'
          : 'Clipboard unavailable in this browser context.';
      }
    });
  }

  goNext(false);
}

export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(area);
    return copied;
  } catch {
    return false;
  }
}
