/**
 * Application Bootstrap
 * Initializes theme, slide navigation, interactive simulators,
 * contributors wall, and copy controls.
 */

import { initTheme } from './theme.js';
import { initNavigation } from './navigation.js';
import { initContributorsWall, initCopyButtons } from './contributors.js';
import { initInteractiveDemos } from './demos.js';

function bootstrap() {
  initTheme();
  initCopyButtons();
  initInteractiveDemos();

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
