// src/services/NativeXR.ts
//
// The one place the web UI talks to the native Android/OpenXR host.
// GrimoirePanel.kt injects the bridge as `window.AndroidXR` before the page
// loads. In a plain browser (the GitHub Pages demo, `npm run dev`) the bridge
// is absent; every helper here then degrades quietly instead of throwing.
// Components must call these helpers, never `window.AndroidXR` directly.
//
// Browser-mode support: Applejack, Lead Development Agent (Art of Chaos), 2026-11-23

interface AndroidXRInterface {
  requestLoftAnchor(): void;
  setAnchorMode(mode: string): void;
  getHandTelemetry(): string;
  logNative(message: string): void;
}

declare global {
  interface Window {
    AndroidXR?: AndroidXRInterface;
  }
}

export type AnchorMode = 'loft' | 'room' | 'celestial_zenith';

/** Label for controls that only work inside the headset. */
export const XR_ONLY_LABEL = 'Available on Meta Quest';

/** True when running inside the Aetheris Android WebView (bridge present). */
export const isNativeHost = (): boolean =>
  typeof window !== 'undefined' && typeof window.AndroidXR === 'object' && window.AndroidXR !== null;

/** Runs `fn` against the bridge if the host provides `name`; null in a browser or on error. */
const callBridge = <T>(name: keyof AndroidXRInterface, fn: (bridge: AndroidXRInterface) => T): T | null => {
  if (!isNativeHost()) return null;
  const bridge = window.AndroidXR as AndroidXRInterface;
  if (typeof bridge[name] !== 'function') return null;
  try {
    return fn(bridge);
  } catch (err) {
    console.warn(`Native AndroidXR.${name} failed`, err);
    return null;
  }
};

/** Returns true if the native host accepted the request. */
export const setNativeAnchorMode = (mode: AnchorMode): boolean =>
  callBridge('setAnchorMode', (b) => {
    b.setAnchorMode(mode);
    return true;
  }) ?? false;

/** Returns true if the native host accepted the request. */
export const anchorPanelToLoft = (): boolean =>
  callBridge('requestLoftAnchor', (b) => {
    b.requestLoftAnchor();
    return true;
  }) ?? false;

/** Raw hand-telemetry JSON from the headset; null outside the headset or when empty. */
export const getNativeHandTelemetry = (): string | null =>
  callBridge('getHandTelemetry', (b) => b.getHandTelemetry()) || null;
