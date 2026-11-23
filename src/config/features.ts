import type { ViewTab } from '../types';

export const FEATURES = {
  // Flags to disable/enable tabs for alpha releases
  // See docs/IMPLEMENTATION_GUIDE.md (Task B)
  ENABLE_COMBAT_TAB: false,
  ENABLE_NATAL_TAB: true,
  ENABLE_TRAINING_TAB: false,
  ENABLE_MEDITATION_TAB: true,
  ENABLE_TAROT_TAB: true,
  ENABLE_JOURNAL_TAB: true,
};

// Browser demo (`npm run build:web`) only. A build-time constant, so the
// Android/headset build (`npm run build`) keeps its tab set unchanged.
// Added by Applejack, Lead Development Agent (Art of Chaos), 2026-11-23.
export const IS_WEB_DEMO = import.meta.env.MODE === 'web';

// Michael's demo set (2026-11-23): Journal, Planetary data (HUD), Natal,
// Birth (the Calibrate Origin birth-data modal, not a tab), Meditation.
export const WEB_DEMO_TABS: readonly ViewTab[] = ['dashboard', 'natal', 'meditations', 'occult'];

/** False only in the web demo, for tabs outside WEB_DEMO_TABS. */
export const isTabInBuild = (tab: ViewTab): boolean => !IS_WEB_DEMO || WEB_DEMO_TABS.includes(tab);
