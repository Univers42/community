/**
 * Interactive Git Flow Simulator
 * Steps through Issue #42 -> isolated branch -> commits -> Pull Request.
 */

function setPressed(buttons, activeButton) {
  buttons.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn === activeButton));
  });
}

function initBranchStepper() {
  const buttons = Array.from(document.querySelectorAll('[data-branch-step]'));
  const layers = Array.from(document.querySelectorAll('[data-branch-layer]'));
  const caption = document.getElementById('branch-caption');
  if (!buttons.length || !layers.length) return;
  let activeIndex = 0;

  const copy = {
    1: {
      lead: 'Paso 1 · Base segura: ',
      text: 'main contiene la versión estable en producción.',
    },
    2: {
      lead: 'Paso 2 · Rama desde el Issue: ',
      text: 'nace la rama aislada 42-perfil-d3bvstack vinculada al Issue #42.',
    },
    3: {
      lead: 'Paso 3 · Experimentos aislados: ',
      text: 'añades y pruebas commits en tu rama sin afectar en nada a producción.',
    },
    4: {
      lead: 'Paso 4 · Propuesta de integración: ',
      text: 'abres el Pull Request para revisar el cambio antes de entrar en main.',
    },
  };

  function applyStep(step) {
    layers.forEach((layer) => {
      const layerNum = Number.parseInt(layer.dataset.branchLayer || '1', 10);
      layer.classList.toggle('is-visible', layerNum <= step);
    });

    const data = copy[step] || copy[1];
    if (caption) {
      caption.replaceChildren();
      const strong = document.createElement('strong');
      strong.textContent = data.lead;
      caption.append(strong, document.createTextNode(data.text));
    }
  }

  function activateButton(button, focus = false) {
    activeIndex = buttons.indexOf(button);
    setPressed(buttons, button);
    applyStep(Number.parseInt(button.dataset.branchStep || '1', 10));
    if (focus) button.focus();
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activateButton(btn);
    });
  });

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (!buttons[0].closest('.slide')?.classList.contains('is-active')) return;
    if (document.querySelector('.contents-backdrop.is-open')) return;

    const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    const nextIndex = activeIndex + direction;
    if (!direction || nextIndex < 0 || nextIndex >= buttons.length) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    activateButton(buttons[nextIndex], true);
  });

  applyStep(1);
}

/**
 * Lazy-load embedded iframes (live board, video) when their slide opens.
 * Frames marked data-embed-unload are cleared on leave so a video stops playing.
 */
function initEmbeds() {
  const frames = Array.from(document.querySelectorAll('iframe[data-embed-src]'));

  frames.forEach((frame) => {
    const container = frame.closest('.embed-frame');
    container?.classList.toggle('is-empty', !frame.dataset.embedSrc);
  });

  const videos = Array.from(document.querySelectorAll('video[data-embed-video]'));

  document.addEventListener('slidechange', (event) => {
    const activeSlide = event.detail?.slide;

    // Local videos stop and rewind when their slide is left.
    videos.forEach((video) => {
      if (video.closest('.slide') === activeSlide) return;
      video.pause();
      if (video.currentTime > 0) video.currentTime = 0;
    });

    frames.forEach((frame) => {
      const src = frame.dataset.embedSrc;
      if (!src) return;

      const isActive = frame.closest('.slide') === activeSlide;
      const isLoaded = frame.getAttribute('src') === src;

      if (isActive && !isLoaded) {
        frame.setAttribute('src', src);
      } else if (!isActive && isLoaded && frame.hasAttribute('data-embed-unload')) {
        // Navigating to about:blank (rather than dropping src) actually stops playback.
        frame.setAttribute('src', 'about:blank');
      }
    });
  });
}

export function initInteractiveDemos() {
  initBranchStepper();
  initEmbeds();
}
