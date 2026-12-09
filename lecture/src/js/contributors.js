/**
 * Live Contributors Wall & Terminal Copy Utility
 * Parses embedded contributor JSON (populated by CI/CD builds),
 * filters by handle, polls for updated deploys, and manages clipboard copy buttons.
 */

const POLL_INTERVAL_MS = 20000;

/**
 * Safely parse JSON text into an array of contributor objects.
 * @param {string} raw
 * @returns {Array<{ github: string }>}
 */
function parseProfiles(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (profile) =>
        profile !== null &&
        typeof profile === 'object' &&
        !Array.isArray(profile) &&
        Object.keys(profile).length === 1 &&
        typeof profile.github === 'string' &&
        /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(profile.github),
    );
  } catch {
    return [];
  }
}

/**
 * Compute a deterministic hue from a contributor handle for monogram fallbacks.
 * @param {string} handle
 * @returns {number}
 */
function computeHandleHue(handle) {
  let hash = 0;
  for (let i = 0; i < handle.length; i += 1) {
    hash = (hash * 31 + handle.charCodeAt(i)) % 360;
  }
  return hash;
}

/**
 * Create a single contributor card DOM element using safe textContent bindings.
 * @param {{ github: string }} profile
 * @returns {HTMLAnchorElement}
 */
function createContributorCard(profile) {
  const handle = profile.github;
  const card = document.createElement('a');
  card.className = 'contributor-card';
  card.href = `https://github.com/${encodeURIComponent(handle)}`;
  card.target = '_blank';
  card.rel = 'noopener noreferrer';

  const avatar = document.createElement('div');
  avatar.className = 'contributor-avatar';
  const hue = computeHandleHue(handle);
  avatar.style.backgroundColor = `hsl(${hue} 44% 34%)`;
  avatar.textContent = (handle[0] || '?').toUpperCase();

  if (handle) {
    const img = new Image();
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    img.src = `https://github.com/${encodeURIComponent(handle)}.png?size=112`;
    img.addEventListener('load', () => {
      avatar.append(img);
    });
  }

  const meta = document.createElement('div');
  meta.className = 'contributor-meta';

  const nameEl = document.createElement('strong');
  nameEl.className = 'contributor-name';
  nameEl.textContent = `@${handle}`;

  const subEl = document.createElement('span');
  subEl.className = 'contributor-sub';
  subEl.textContent = 'profiles/' + handle + '.json';

  meta.append(nameEl, subEl);
  card.append(avatar, meta);
  return card;
}

/**
 * Initialize the live contributors wall and return a refresh callback.
 * @param {() => string} getCurrentSlideId
 * @returns {() => void}
 */
export function initContributorsWall(getCurrentSlideId) {
  const wallEl = document.getElementById('wall');
  const statusEl = document.getElementById('status');
  const countEl = document.getElementById('count');
  const refreshBtn = document.getElementById('refresh');
  const filterInput = document.getElementById('wall-filter');
  const profilesScript = document.getElementById('profiles');
  const wallSlideId = document.querySelector('[data-slide-role="wall"]')?.id || 's11';

  let contributors = parseProfiles(profilesScript?.textContent || '[]');
  let query = '';

  function renderWall() {
    if (!wallEl) return;
    wallEl.replaceChildren();

    const filtered = query
      ? contributors.filter((entry) => entry.github.toLowerCase().includes(query))
      : contributors;

    if (!contributors.length) {
      const empty = document.createElement('div');
      empty.className = 'wall-empty';
      empty.textContent = 'Todavía no hay colaboradores. Integra tu pull request para aparecer aquí.';
      wallEl.append(empty);
    } else if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'wall-empty';
      empty.textContent = `Ningún perfil coincide con "@${query}".`;
      wallEl.append(empty);
    } else {
      filtered.forEach((profile) => {
        wallEl.append(createContributorCard(profile));
      });
    }

    if (countEl) {
      countEl.textContent = String(contributors.length);
    }
  }

  function refreshWall() {
    if (statusEl) {
      statusEl.textContent = 'Buscando un nuevo despliegue...';
    }

    fetch(`${window.location.pathname}?t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Error al actualizar');
        return res.text();
      })
      .then((html) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const nextProfiles = doc.getElementById('profiles');
        if (nextProfiles) {
          contributors = parseProfiles(nextProfiles.textContent || '[]');
        }
      })
      .catch(() => {
        // Retain currently loaded contributors when offline or running locally
      })
      .finally(() => {
        renderWall();
        if (statusEl) {
          const countLabel = `${contributors.length} ${contributors.length === 1 ? 'colaborador' : 'colaboradores'}`;
          statusEl.textContent = `${countLabel} · ${new Date().toLocaleTimeString()}`;
        }
      });
  }

  if (filterInput) {
    filterInput.addEventListener('input', () => {
      query = filterInput.value.trim().replace(/^@/, '').toLowerCase();
      renderWall();
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener('click', refreshWall);
  }

  window.setInterval(() => {
    if (getCurrentSlideId() === wallSlideId && !document.hidden) {
      refreshWall();
    }
  }, POLL_INTERVAL_MS);

  renderWall();
  if (statusEl) {
    const countLabel = `${contributors.length} ${contributors.length === 1 ? 'colaborador' : 'colaboradores'}`;
    const availability = contributors.length === 1 ? 'incluido' : 'incluidos';
    statusEl.textContent = `${countLabel} · ${availability} en esta página`;
  }

  return refreshWall;
}

/**
 * Bind clipboard copy handlers for terminal command blocks and setup steps.
 */
export function initCopyButtons() {
  const copyButtons = Array.from(document.querySelectorAll('[data-copy]'));

  copyButtons.forEach((btn) => {
    const defaultLabel = btn.textContent || 'Copiar';
    let resetTimer = null;

    btn.addEventListener('click', () => {
      const command = btn.getAttribute('data-copy');
      if (!command || !navigator.clipboard) return;

      navigator.clipboard
        .writeText(command)
        .then(() => {
          btn.textContent = 'Copiado';
          if (resetTimer) window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(() => {
            btn.textContent = defaultLabel;
          }, 1800);
        })
        .catch(() => {
          btn.textContent = 'Error al copiar';
          if (resetTimer) window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(() => {
            btn.textContent = defaultLabel;
          }, 1800);
        });
    });
  });
}
