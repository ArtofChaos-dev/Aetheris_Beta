# Aetheris browser demo (public repo `Aetheris_Alpha`)

A browser build of the Aetheris grimoire UI (the React 2D panel), for showing
the project without a headset. The VR side (native OpenXR, `xr_manager.hpp`)
is not part of it; nothing here is a WebXR port.

**Where it lives:** this repo (`Aetheris_Beta`) stays **private**. Only the
built web UI is published, to the **public** repo
`ArtofChaos-dev/Aetheris_Alpha`, which serves it on GitHub Pages. No source
code and no history from this repo go there.

## How it works

- **One bridge helper.** Every call to the native host goes through
  `src/services/NativeXR.ts` (`isNativeHost()`, `anchorPanelToLoft()`,
  `setNativeAnchorMode()`, `getNativeHandTelemetry()`). Inside the Quest app,
  `GrimoirePanel.kt` injects `window.AndroidXR` and everything behaves as before.
  In a plain browser the bridge is missing and the UI degrades quietly:
  - a small banner: "Browser demo — full experience on Meta Quest ·
    © 2026 Art of Chaos. All rights reserved.";
  - **Cast Sigil (spatial anchor)** is disabled and marked "Available on Meta Quest";
  - the journal and settings save to `localStorage` (wrapped in try/catch; if
    storage is blocked they stay in memory for the session);
  - combat telemetry stays as it was: the tab is off, and without hand
    tracking the panel shows "Spatial Data Unavailable" with Manual Log;
  - the header logo comes from `./aetheris-logo.png` instead of
    `file:///android_res/...`.
- **Demo tabs (web build only).** `src/config/features.ts` has a build-time
  allowlist, `WEB_DEMO_TABS`, used only when `IS_WEB_DEMO` is set
  (`vite build --mode web`). The headset build keeps its own tab set (HUD,
  Natal, Meditation, Tarot, Journal). The demo shows Michael's five items:

  | Asked for | In the demo |
  |---|---|
  | Journal | JOURNAL tab |
  | Planetary data | HUD tab (live planet positions, lunar vector, daily formula) |
  | Natal | NATAL tab (natal planets + aspects) |
  | Birth | the **Calibrate Origin** birth-data modal (header bar button and the HUD's CALIBRATE button); it is a modal, not a tab |
  | Meditation | MEDITATION tab; its FULL CANVAS link opens `meditation.html` |

  Tarot, Combat and Training have no tab button in the demo, and `App.tsx`
  falls back to the HUD if any other tab is ever selected, so their panels
  can't render. The app has no URL routes or deep links.
- **Two builds.**
  - `npm run build`: unchanged. Writes `app/src/main/assets/grimoire_ui/` for
    the Android WebView (Gradle's `buildReactApp` runs this).
  - `npm run build:web`: writes `dist/` (relative `./` base, works at any Pages
    path; no source maps). `dist/` is git-ignored. Preview with
    `npm run preview:web`. The web build links `./meditation.html`
    (relative, for Pages sub-paths) and leaves out `tarotDeckMetadata.json`
    (nothing reads it, and Tarot is not a demo tab).
- **Alpha's files** are kept here in `alpha-repo/`: `LICENSE` (proprietary,
  all rights reserved), `README.md`, `.nojekyll`, and
  `.github/workflows/pages.yml` (Alpha's own workflow: deploys the repo root to
  Pages on every push to `main`, or by hand).
- **`scripts/assemble-alpha.sh <dir>`** builds the Alpha tree: `dist/` +
  `alpha-repo/`. It refuses to run if `dist/` has source maps or a
  `sourceMappingURL`, or if a file name is in both.
- **`.github/workflows/publish-alpha.yml`** (here, in Beta) runs only by hand
  (`workflow_dispatch`): `npm ci`, `npm run build:web`, assemble, then push to
  Alpha's `main` over SSH with the `ALPHA_DEPLOY_KEY` deploy key. Each run adds
  **one commit** whose tree is exactly the new build (old files removed),
  authored by `github-actions[bot]` (no personal email). It's a normal push,
  never a force push, so Alpha's `main` can block force pushes. If nothing
  changed, it pushes nothing.
- The earlier `pages-demo.yml` (Pages from this private repo) is retired and
  deleted.

## Michael's steps after review (publishing is a human step)

Nothing has been pushed to `Aetheris_Alpha` yet. Anything pushed there is
public at once.

1. **Merge** `applejack/browser-demo` into `main` here. (A manual workflow only
   shows in the Actions tab once it's on the default branch.)
2. **Make the deploy key** on your own machine (no passphrase, used only for this):

   ```sh
   ssh-keygen -t ed25519 -N "" -C "aetheris-alpha-publish" -f aetheris_alpha_deploy
   ```

   This makes `aetheris_alpha_deploy` (private) and `aetheris_alpha_deploy.pub` (public).
3. **Public half → Alpha:** `Aetheris_Alpha` → Settings → Deploy keys → Add
   deploy key. Title `publish-from-beta`, paste the contents of
   `aetheris_alpha_deploy.pub`, tick **Allow write access**, Add key.
4. **Private half → Beta secret:** `Aetheris_Beta` → Settings → Secrets and
   variables → Actions → New repository secret. Name `ALPHA_DEPLOY_KEY`,
   value = the whole contents of `aetheris_alpha_deploy` (including the
   `-----BEGIN/END OPENSSH PRIVATE KEY-----` lines). Then delete both local key
   files (`shred -u aetheris_alpha_deploy aetheris_alpha_deploy.pub`); a new
   pair is easy to make if ever needed.
5. **Publish:** `Aetheris_Beta` → Actions → "Publish demo to Aetheris_Alpha" →
   Run workflow (branch `main`). Check the run log ends with `Published: <sha>`
   and Alpha's file list matches the tree in the review report.
6. **Turn on Pages in Alpha:** `Aetheris_Alpha` → Settings → Pages → Build and
   deployment → Source: **GitHub Actions**. Then Actions → "Deploy to GitHub
   Pages" → Run workflow (the deploy from step 5 ran before Pages was on, so
   it failed; that's expected). The site appears at
   `https://artofchaos-dev.github.io/Aetheris_Alpha/`; fix the URL in
   `alpha-repo/README.md` if GitHub shows a different one.
7. **Protect Alpha's `main`:** Settings → Rules → Rulesets → New branch
   ruleset (or Settings → Branches → classic rule) for `main`: **block force
   pushes** and **restrict deletions**. Don't add "require a pull request"
   (that would block the publish push), unless you add **Deploy keys** to the
   ruleset's bypass list.
8. Later updates: re-run step 5 after merging UI changes into Beta's `main`.
   To stop publishing, delete the deploy key on Alpha.

## What would ship (check before publishing)

The Alpha tree is 12 files: `index.html`, `meditation.html`,
`aetheris-logo.png`, `assets/` (5 JS/CSS bundles), `LICENSE`, `README.md`,
`.nojekyll`, `.github/workflows/pages.yml`. Checked on the 2026-11-23 build
(gitleaks: no leaks; no `.map` files, no `sourceMappingURL`). The demo shows
the HUD, Natal, Meditation and Journal tabs plus the Calibrate Origin (birth
data) modal.

- **No personal email in the built UI.** The only addresses in the bundles are
  third-party library credits inside jsPDF. `LICENSE` names the company
  contact `theartofchaosllc@gmail.com` (as asked).
- **Personal email in this repo's docs:** `docs/aetheris-store-listing.md`
  (privacy policy "Contact Us") has a personal Gmail address. It does **not**
  go to Alpha. Left as is.
- **Header Share and PDF buttons** stay in the demo. The Share dossier has a combat
  section (ticked by default, can be unticked) and the PDF report has a "Recorded Strikes" line,
  both built from the app's two seeded sample strikes. The Combat panel itself
  can't be reached.
- The hidden panels (Tarot, Training, Combat) and their data (`tarotData.ts`,
  `exercises.ts`) are **not in the web bundle**: in `build:web` only,
  `vite.config.ts` points `App.tsx`'s imports of those three panels at
  `src/web-demo/hiddenPanels.tsx` (empty stubs). The headset build and the dev
  server use the real panels. (The Share dossier's combat section is part of
  the Share modal, so it stays; see above.)
- Wording (Twilight's copyright/claims check,
  `Research/aetheris-qliphoth-ip-check.md`, 2026-11-23; copyright GO): the
  exhale phase no longer claims to release toxins (panel and `meditation.html`,
  incl. a source comment); no "bone density" claims; the breath-hold reference
  is now a gentle, comfortable pause; the banishing entry no longer implies
  real protection; the unused "Black Sun" keys are gone from `tradition.ts`.
  The content notice now says "For reflection and practice. Not medical,
  psychological or financial advice. Stop any breathing exercise that feels
  uncomfortable." and carries Twilight's public-domain source credits. These
  are wording changes in shared files, so the headset build gets them too.
- **Traditions (B3, branch `applejack/traditions`).** First run: after the
  content notice, a "Choose your paths" screen with four equal cards in
  alphabetical order (Buddhist (Theravāda roots), Christian contemplative,
  Hermetic (with Hellenistic astrology), Qliphothic / Goetic), multi-select,
  **nothing preselected**, plus "Secular / just the tools". The choice is saved
  in `localStorage` (`aetheris_paths_v1`, try/catch; if storage is blocked it
  lasts for the session) and changed with the header's **PATHS** button. Each
  of the four demo tabs gets a "your paths" block: one labelled section per
  chosen path, side by side, never blended; a path with nothing for a tab says
  so politely (e.g. Buddhist and Christian on Natal).
  - Data: one file per path in `src/traditions/` (shared shape in
    `types.ts`); the old find-and-replace `tradition.ts` swap is retired. The
    Qliphothic/Goetic pack reads Michael's existing text as is.
  - **Goetic names show only on the Qliphothic / Goetic path**: the HUD formula
    card (`MainHUDDashboard.tsx`), the header Search codex, the journal's
    formula/sphere fields and the PDF's "Qlipha" labels. The Goetic pack's text
    is still inside the JS bundle (it's selectable); it just doesn't render
    unless chosen.
  - Sources (credited in each pack and in the content notice): Ptolemy,
    *Tetrabiblos*, tr. Ashmand 1822 (PD); Bhikkhu Sujato's SuttaCentral
    translations of MN 118, MN 131, Snp 1.8, AN 8.41 (CC0, per
    `suttacentral/bilara-data` `_publication-v2.json`); *The Cloud of
    Unknowing*, ed. Underhill 1922 (PD); *Spiritual Exercises*, tr. Mullan,
    New York 1914 (PD); Psalm 46:10, World English Bible (PD). Pack text is
    never voiced by text-to-speech.
  - **Natal chart: real astronomy.** `src/utils/astronomy.ts` now uses
    astronomy-engine (MIT, npm `astronomy-engine`): apparent geocentric
    tropical longitudes, real retrogrades (℞), Ascendant/MC from local
    sidereal time, whole-sign houses, sect. The birth time is read as UTC, as
    the UI already says. The lunar phase card uses the real Moon too.
  - Tests: `npm test` (vitest, 45 unit tests, incl. Sun/Moon vs published
    equinox, solstice and eclipse values within 1°, and known retrograde
    stations). Bundle: astronomy-engine and the packs add to the main
    bundle; the Alpha tree is still 12 files. astronomy-engine's MIT
    copyright header adds one more third-party address (its author's,
    `cosinekitty@…`) to the bundle, like jsPDF's credits.
  - Mantra (Michael's review, 2026-11-23): "OM-MANI-PADME-HUM-VAJRA" is out of
    the Goetic codex (the Prana Kumbhaka entry keeps its text, with no
    formula). The codex topics now live in the Qliphothic / Goetic pack
    (`codex`). The Buddhist pack shows "Oṃ maṇi padme hūṃ" (standard form, no
    "VAJRA") as the traditional mantra of Avalokiteśvara (Chenrezig),
    plainly labelled Tibetan / Mahāyāna, a different lineage from the
    Theravāda suttas. Text only, never voiced, no claims; credited as a
    traditional mantra (public domain).
  - Enns credit (Michael, 2026-11-23): the headset-only Goetic alchemical box
    shows "Enns: Demonolatry tradition, as popularized by S. Connolly." next
    to its chants (chant text unchanged); the same credit is in the Goetic
    pack's sources.
- No network calls, accounts or keys. Discord share copies text to the
  clipboard; PDF export runs in the browser.
- Cleared by Michael, 2026-11-23: the default birth data (1996-10-31 03:33,
  Alexandria) is a placeholder from Google, not a real person's data; the
  occult/Goetic content is fine, as it's what the app is about.

— Applejack, Lead Development Agent (Art of Chaos)
