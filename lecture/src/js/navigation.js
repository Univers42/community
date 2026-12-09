/**
 * Lecture Navigation, Keyboard Shortcuts, Speaker Notes & Index Drawer
 * Keeps slide state synchronized with URL hash, top-bar Act links,
 * bottom presenter dock, and mobile touch gestures.
 */

import { toggleTheme } from './theme.js';

/**
 * Parse a slide hash (#s1, #s2, ...) into a 0-based slide index.
 * @param {string} hash
 * @param {number} totalSlides
 * @returns {number | null}
 */
function parseSlideHash(hash, totalSlides) {
  const match = /^#s(\d+)$/.exec(hash);
  if (!match) return null;
  const index = Number.parseInt(match[1], 10) - 1;
  if (Number.isNaN(index) || index < 0 || index >= totalSlides) return null;
  return index;
}

/**
 * Initialize slide navigation, speaker notes, and index modal.
 * @param {{ onRefreshRequested?: () => void }} options
 * @returns {{ getCurrentSlideId: () => string }}
 */
export function initNavigation(options = {}) {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const total = slides.length;
  let currentIndex = 0;

  const counterEl = document.getElementById('num');
  const actCaptionEl = document.getElementById('act-caption');
  const progressBar = document.getElementById('bar');
  const walker = document.getElementById('walker');
  let walkerTimer = 0;
  let walkerIndex = null;

  const prevBtn = document.getElementById('pv');
  const nextBtn = document.getElementById('nx');

  const notesPanel = document.getElementById('notes');
  const notesText = document.getElementById('notes-text');
  const notesToggle = document.getElementById('notes-toggle');
  const notesClose = document.getElementById('notes-close');

  const contentsBackdrop = document.getElementById('contents-backdrop');
  const contentsToggle = document.getElementById('contents-toggle');
  const contentsClose = document.getElementById('contents-close');
  const contentsList = document.getElementById('contents-list');

  const navLinks = Array.from(document.querySelectorAll('[data-nav-range]'));
  const slideJumpControls = Array.from(document.querySelectorAll('[data-slide-link]'));

  function buildContentsList() {
    if (!contentsList) return;
    contentsList.replaceChildren();

    slides.forEach((slide, index) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'contents-item-btn';
      btn.dataset.index = String(index);

      const left = document.createElement('span');
      left.className = 'contents-item-left';

      const num = document.createElement('span');
      num.className = 'contents-num tabular-nums';
      num.textContent = String(index + 1).padStart(2, '0');

      const name = document.createElement('span');
      name.className = 'contents-name';
      name.textContent = slide.dataset.title || `Diapositiva ${index + 1}`;

      left.append(num, name);

      const tag = document.createElement('span');
      const isDemo = slide.dataset.format === 'demo';
      tag.className = `contents-tag${isDemo ? ' is-demo' : ''}`;
      tag.textContent = isDemo ? 'Simulador' : 'Concepto';

      btn.append(left, tag);
      btn.addEventListener('click', () => {
        showSlide(index);
        setContentsOpen(false);
      });

      li.append(btn);
      contentsList.append(li);
    });
  }

  function setNotesOpen(open) {
    if (!notesPanel || !notesToggle) return;
    notesPanel.classList.toggle('is-open', open);
    notesPanel.setAttribute('aria-hidden', String(!open));
    notesToggle.setAttribute('aria-pressed', String(open));
  }

  function setContentsOpen(open) {
    if (!contentsBackdrop || !contentsToggle) return;
    contentsBackdrop.classList.toggle('is-open', open);
    contentsBackdrop.setAttribute('aria-hidden', String(!open));
    contentsToggle.setAttribute('aria-expanded', String(open));
    if (open && contentsClose) {
      contentsClose.focus();
    } else if (!open && contentsToggle) {
      contentsToggle.focus();
    }
  }

  function syncHeaderNav(index) {
    navLinks.forEach((link) => {
      const range = link.dataset.navRange || '';
      const [startStr, endStr] = range.split('-');
      const start = Number.parseInt(startStr, 10);
      const end = Number.parseInt(endStr, 10);
      const isActive = !Number.isNaN(start) && !Number.isNaN(end) && index >= start && index <= end;
      if (isActive) {
        link.setAttribute('aria-current', 'step');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function syncContentsCurrent(index) {
    if (!contentsList) return;
    const buttons = contentsList.querySelectorAll('.contents-item-btn');
    buttons.forEach((btn, idx) => {
      if (idx === index) {
        btn.setAttribute('aria-current', 'step');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  /** Walk the mascot along the progress line to the current slide. */
  function moveWalker() {
    if (!walker || walkerIndex === currentIndex) return;

    const isFirstRender = walkerIndex === null;
    const goesBack = !isFirstRender && currentIndex < walkerIndex;
    walkerIndex = currentIndex;

    walker.style.setProperty('--walker-progress', String((currentIndex + 1) / total));
    if (isFirstRender) return;

    // Walk facing the direction of travel, then stop and face forward on arrival.
    walker.classList.toggle('is-backwards', goesBack);
    walker.classList.add('is-walking');
    window.clearTimeout(walkerTimer);
    walkerTimer = window.setTimeout(() => {
      walker.classList.remove('is-walking', 'is-backwards');
    }, 1000);
  }

  function showSlide(targetIndex) {
    if (!total) return;
    currentIndex = Math.max(0, Math.min(total - 1, targetIndex));

    slides.forEach((slide, idx) => {
      slide.classList.toggle('is-active', idx === currentIndex);
    });

    const activeSlide = slides[currentIndex];

    if (notesText) {
      notesText.textContent = activeSlide.dataset.notes || 'No hay notas del ponente para esta diapositiva.';
    }

    if (counterEl) {
      counterEl.textContent = `${currentIndex + 1} / ${total}`;
    }

    if (actCaptionEl) {
      actCaptionEl.textContent = activeSlide.dataset.act || '';
    }

    if (progressBar) {
      progressBar.style.width = `${((currentIndex + 1) / total) * 100}%`;
    }

    moveWalker();

    if (prevBtn) prevBtn.disabled = currentIndex === 0;
    if (nextBtn) nextBtn.disabled = currentIndex === total - 1;

    syncHeaderNav(currentIndex);
    syncContentsCurrent(currentIndex);

    document.dispatchEvent(
      new CustomEvent('slidechange', { detail: { index: currentIndex, slide: activeSlide } }),
    );

    window.scrollTo(0, 0);

    try {
      history.replaceState(null, '', `#s${currentIndex + 1}`);
    } catch {
      // Ignore history restriction in sandboxed environments
    }
  }

  if (prevBtn) prevBtn.addEventListener('click', () => showSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showSlide(currentIndex + 1));

  if (notesToggle) {
    notesToggle.addEventListener('click', () => {
      const nextOpen = !notesPanel?.classList.contains('is-open');
      setNotesOpen(nextOpen);
    });
  }
  if (notesClose) {
    notesClose.addEventListener('click', () => setNotesOpen(false));
  }

  if (contentsToggle) {
    contentsToggle.addEventListener('click', () => {
      const nextOpen = !contentsBackdrop?.classList.contains('is-open');
      setContentsOpen(nextOpen);
    });
  }
  if (contentsClose) {
    contentsClose.addEventListener('click', () => setContentsOpen(false));
  }
  if (contentsBackdrop) {
    contentsBackdrop.addEventListener('click', (event) => {
      if (event.target === contentsBackdrop) {
        setContentsOpen(false);
      }
    });
  }

  slideJumpControls.forEach((control) => {
    control.addEventListener('click', (event) => {
      const target = Number.parseInt(control.dataset.slideLink || '', 10);
      if (!Number.isNaN(target)) {
        event.preventDefault();
        showSlide(target);
      }
    });
  });

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
    ) {
      return;
    }

    const key = event.key;

    if (key === 'Escape') {
      if (contentsBackdrop?.classList.contains('is-open')) {
        setContentsOpen(false);
        return;
      }
      if (notesPanel?.classList.contains('is-open')) {
        setNotesOpen(false);
      }
      return;
    }

    if (contentsBackdrop?.classList.contains('is-open')) return;

    if (key === 'ArrowRight' || key === 'PageDown' || key === ' ') {
      if (key === ' ' && target instanceof HTMLElement && target.tagName === 'BUTTON') {
        return;
      }
      event.preventDefault();
      showSlide(currentIndex + 1);
    } else if (key === 'ArrowLeft' || key === 'PageUp') {
      event.preventDefault();
      showSlide(currentIndex - 1);
    } else if (key === 'Home') {
      event.preventDefault();
      showSlide(0);
    } else if (key === 'End') {
      event.preventDefault();
      showSlide(total - 1);
    } else if (key === 'n' || key === 'N') {
      setNotesOpen(!notesPanel?.classList.contains('is-open'));
    } else if (key === 'g' || key === 'G' || key === 'm' || key === 'M') {
      setContentsOpen(!contentsBackdrop?.classList.contains('is-open'));
    } else if (key === 't' || key === 'T') {
      toggleTheme();
    } else if (key === 'f' || key === 'F') {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } else if ((key === 'r' || key === 'R') && typeof options.onRefreshRequested === 'function') {
      options.onRefreshRequested();
    }
  });

  let touchStartX = null;
  let touchStartY = null;

  window.addEventListener(
    'touchstart',
    (event) => {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    },
    { passive: true },
  );

  window.addEventListener('touchend', (event) => {
    if (touchStartX === null || touchStartY === null) return;
    const dx = event.changedTouches[0].clientX - touchStartX;
    const dy = event.changedTouches[0].clientY - touchStartY;
    touchStartX = null;
    touchStartY = null;

    if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      showSlide(currentIndex + (dx < 0 ? 1 : -1));
    }
  });

  window.addEventListener('hashchange', () => {
    const idx = parseSlideHash(window.location.hash, total);
    if (idx !== null && idx !== currentIndex) {
      showSlide(idx);
    }
  });

  buildContentsList();
  const initialIndex = parseSlideHash(window.location.hash, total) ?? 0;
  showSlide(initialIndex);

  return {
    getCurrentSlideId: () => slides[currentIndex]?.id || '',
  };
}
