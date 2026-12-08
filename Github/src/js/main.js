/**
 * Application Bootstrap
 * Initializes theme, slide navigation, contributors wall, and copy controls.
 */

import { initTheme } from './theme.js';
import { initNavigation } from './navigation.js';
import { initContributorsWall, initCopyButtons } from './contributors.js';

function bootstrap() {
  initTheme();
  initCopyButtons();

  let refreshWall = () => {};

  const nav = initNavigation({
    onRefreshRequested: () => refreshWall(),
  });

  refreshWall = initContributorsWall(nav.getCurrentSlideId);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
