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

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const step = Number.parseInt(btn.dataset.branchStep || '1', 10);
      setPressed(buttons, btn);
      applyStep(step);
    });
  });

  applyStep(1);
}

export function initInteractiveDemos() {
  initBranchStepper();
}
