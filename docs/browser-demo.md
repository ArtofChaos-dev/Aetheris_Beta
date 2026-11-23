# Aetheris browser demo (GitHub Pages)

A browser build of the Aetheris grimoire UI (the React 2D panel), for showing
the project without a headset. The VR side (native OpenXR, `xr_manager.hpp`)
is not part of it; nothing here is a WebXR port.

## How it works

- **One bridge helper.** Every call to the native host goes through
  `src/services/NativeXR.ts` (`isNativeHost()`, `anchorPanelToLoft()`,
  `setNativeAnchorMode()`, `getNativeHandTelemetry()`). Inside the Quest app,
  `GrimoirePanel.kt` injects `window.AndroidXR` and everything behaves as before.
  In a plain browser the bridge is missing and the UI degrades quietly:
  - a small banner: "Browser demo — full experience on Meta Quest";
  - **Cast Sigil (spatial anchor)** is disabled and marked "Available on Meta Quest";
  - the journal and settings save to `localStorage` (already wrapped in
    try/catch; if storage is blocked they stay in memory for the session);
  - combat telemetry (tab currently off in `src/config/features.ts`) plays its
    guided sequence with simulated demo data and says so;
  - the header logo comes from `./aetheris-logo.png` instead of
    `file:///android_res/...`.
- **Two builds.**
  - `npm run build`: unchanged. Writes `app/src/main/assets/grimoire_ui/` for
    the Android WebView (Gradle's `buildReactApp` runs this).
  - `npm run build:web`: writes `dist/` (relative `./` base, so it works at any
    Pages path). `dist/` is git-ignored. Preview it with `npm run preview:web`.
- **Pages workflow, inert.** `.github/workflows/pages-demo.yml` builds
  `build:web` and deploys with `actions/upload-pages-artifact` +
  `actions/deploy-pages`. It runs only on **workflow_dispatch** (a person
  pressing "Run workflow"), never on push. GitHub only lists a manual workflow
  once the file is on the default branch (`main`).

## Publishing: two options (a human step)

A GitHub Pages site is **public**, even when the repo is private. Publishing
from a private repo also needs a paid GitHub plan (Pro/Team/Enterprise).

### Option A: Pages from this repo (`Aetheris_Beta`)

1. Merge this branch to `main` (after review).
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**
   (needs the paid plan while the repo is private).
3. Actions → "Deploy browser demo (Pages)" → Run workflow.
4. The site appears at `https://artofchaos-dev.github.io/Aetheris_Beta/`.

The code stays private; only the built `dist/` is public. The repo name shows
in the URL.

### Option B: a separate public demo repo (likely choice)

Keeps `Aetheris_Beta` private with no plan change.

1. Create a new **public** repo (e.g. `aetheris-demo`) under the org.
2. Either:
   - **Copy the build:** run `npm ci && npm run build:web` here, copy the
     *contents* of `dist/` into the new repo, commit, then Settings → Pages →
     Source: "Deploy from a branch" (`main`, `/ (root)`); or
   - **Copy the source + workflow:** copy only what the web build needs (`src/`,
     `public/`, `index.html`, `package.json`, `package-lock.json`,
     `vite.config.ts`, `tsconfig.json`, the logo PNG at
     `app/src/main/res/drawable-nodpi/ic_launcher_foreground.png`, and
     `.github/workflows/pages-demo.yml`), set Pages Source to "GitHub Actions",
     and run the workflow. Do **not** copy the whole repo (see below).
3. Site: `https://artofchaos-dev.github.io/<repo-name>/`.

Copying `dist/` is the smallest public footprint: no source, no docs.

## What would ship (check before publishing)

Checked on the 2026-11-23 build of `dist/` (gitleaks: no leaks):

- **No personal email in the built UI.** The only email addresses in `dist/`
  are third-party library credits inside the jsPDF bundle.
- **Personal email in the repo docs:** `docs/aetheris-store-listing.md`
  (privacy-policy "Contact Us") has a personal Gmail address. It is **not** in
  `dist/`, but it would go public if the whole repo or `docs/` were copied
  (Option B, source route) or the repo were made public. Left as is; decide
  before publishing.
- **Default birth data:** the app's default natal profile (and the
  "Alexandria" preset in `NatalCalibrateModal.tsx`) is 1996-10-31 03:33,
  Alexandria. It shows on the HUD of the demo. If that is a real person's
  birth data, swap it for a neutral placeholder first.
- **Content:** the UI shows occult/Goetic names and invocations (the content
  notice appears on first visit). Fine for the app; worth knowing for an HR
  audience.
- **Tarot art** is not in the repo (`/public/tarot` is git-ignored), so the
  demo shows the text card faces.
- No network calls, accounts or keys. Discord share copies text to the
  clipboard; PDF export runs in the browser.

— Applejack, Lead Development Agent (Art of Chaos)
