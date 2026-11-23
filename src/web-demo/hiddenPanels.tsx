// Browser demo only (`npm run build:web`): vite.config.ts points App.tsx's
// imports of the panels for hidden tabs (Tarot, Training, Combat) here, so
// their code and data stay out of the public web bundle. They never render in
// the demo anyway (see WEB_DEMO_TABS in src/config/features.ts). The headset
// build and the dev server use the real panels.
// Applejack, Lead Development Agent (Art of Chaos), 2026-11-23
const Hidden = (_props: object): null => null;

export const TarotPanel = Hidden;
export const QiGongBarbellPanel = Hidden;
export const CombatTelemetryPanel = Hidden;
