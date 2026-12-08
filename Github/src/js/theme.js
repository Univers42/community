/**
 * Theme Management Module
 * Handles light/dark mode persistence, OS preference detection,
 * and accessible toggle button state.
 */

const STORAGE_KEY = 'theme';

/**
 * Resolve the currently active theme ('light' or 'dark').
 * @returns {'light' | 'dark'}
 */
export function getActiveTheme() {
  const attr = document.documentElement.dataset.theme;
  if (attr === 'light' || attr === 'dark') {
    return attr;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Synchronize the theme toggle button text and ARIA label with the current theme.
 */
function syncThemeButton(button, labelEl) {
  if (!button || !labelEl) return;
  const isDark = getActiveTheme() === 'dark';
  labelEl.textContent = isDark ? 'Claro' : 'Oscuro';
  button.setAttribute('aria-label', isDark ? 'Cambiar al tema claro' : 'Cambiar al tema oscuro');
  button.setAttribute('aria-pressed', String(isDark));
}

/**
 * Toggle between light and dark themes and persist the choice.
 */
export function toggleTheme() {
  const next = getActiveTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage quota or privacy mode restrictions
  }
  syncThemeButton(document.getElementById('th'), document.getElementById('thlbl'));
}

/**
 * Initialize theme state and bind toggle button.
 */
export function initTheme() {
  const button = document.getElementById('th');
  const labelEl = document.getElementById('thlbl');

  // Ensure dataset attribute is set even if head script was skipped
  document.documentElement.dataset.theme = getActiveTheme();
  syncThemeButton(button, labelEl);

  if (button) {
    button.addEventListener('click', toggleTheme);
  }
}
