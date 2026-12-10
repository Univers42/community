# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

The repo root holds a README, the GitHub Actions config (`.github/`), `wiki/` (Markdown source of the GitHub wiki, in English; `sync-wiki.yml` publishes it on every push to `main`, see `wiki/README.md`), and `lecture/`, a static, Spanish-language slide deck that teaches the Git/GitHub workflow. It deploys to GitHub Pages at https://univers42.github.io/community/. `lecture/AGENTS.md` has the project's style and PR guidelines. Its key points are repeated below.

## Commands

Run all commands from `lecture/` and use Node.js 20 to match CI. The project has no test suite.

- `npm install`: installs Express, the only dependency, which the local server uses
- `npm run dev`: builds to `dist/` and serves it at http://localhost:3000 (set `PORT` to override)
- `npm run build`: runs `scripts/build.mjs` and writes `dist/`
- `npm start` / `npm run preview`: serves the existing build
- `npm run lint`: runs `node --check` on `server.js`, `scripts/build.mjs` and `src/js/*.js` (a syntax check only)

To verify a change, run lint and build, then smoke-test it in a browser: navigate between slides, switch the theme, and check the contributor wall.

## Architecture

- **No bundler.** `index.html` is the whole deck. It loads native ES modules from `src/js/` and CSS from `src/styles/main.css`, which `@import`s `tokens.css` → `base.css` → `layout.css` → `slides.css` in that order. Theme values go in `tokens.css`. `build.mjs` copies `index.html` and `src/` into `dist/`. It changes them in two ways only: the profile injection described below, and a cache-busting `?v=<hash>` stamped on every local CSS, JS and asset reference (so write those references in the plain forms the build recognises: `src/...` attributes in `index.html`, `@import "./x.css"`, `url('../assets/...')`, and `from './x.js'`). Never edit `dist/`.
- **Slides are `<section class="slide" id="sN">`** elements in `index.html`, with `data-act`, `data-title` and `data-notes` (speaker notes) attributes. `navigation.js` builds the slide counter, the URL hash sync (`#s1`, ...), keyboard shortcuts, the notes panel, the contents drawer and touch gestures from those elements. The top-bar act links use hard-coded 0-based ranges (`data-nav-range="4-7"`, `data-slide-link`). **If you add, remove or reorder slides, update those ranges and any `#sN` links.**
- **Contributor wall (profiles):** each attendee adds `lecture/profiles/<handle>.json`. At build time, `build.mjs` reads every profile and injects them as a JSON array into `<script id="profiles" type="application/json">` in `index.html`. Invalid JSON breaks the build. On the client, `contributors.js` renders only profiles that are **exactly** `{"github": "<valid-handle>"}`. Any extra key filters the profile out. The wall slide is the one marked `data-slide-role="wall"`. Its "refresh" re-fetches the deployed page and re-reads the embedded JSON.
- `main.js` wires the modules together: theme, copy buttons, interactive demos (`demos.js`, for example the branch stepper driven by `data-branch-step` / `data-branch-layer`), navigation, and the wall. An inline script in `<head>` sets `data-theme` before CSS loads to prevent a theme flash.
- `server.js` serves `dist/` when a build exists. Otherwise it serves `index.html` and `src/` straight from the source tree, so profiles are not injected.

## CI and PR rules (`.github/`)

- `deploy-pages.yml` builds `lecture/` on PRs and on pushes to `main` that touch `lecture/**`, and deploys `lecture/dist` to Pages only on push or manual dispatch.
- `restrict-non-presenter-prs.yml` (`pull_request_target`, script `.github/scripts/restrict-non-presenter-pr.mjs`) checks the PR author. "Presenters" are authors who already have a profile file on the base branch, and they may change anything. Everyone else may change exactly one file, `lecture/profiles/<handle>.json`.
- `validate-profile.yml` runs `lecture/.github/scripts/validate-profile-pr.mjs`. This script lives inside `lecture/` but is invoked from the root workflow. It requires the PR to *add* exactly one profile file, and it checks the filename handle against the GitHub users API. It does not inspect the JSON contents.

## Conventions

- Use two-space indentation, ES module imports, single-quoted JS strings, and camelCase.
- Slide text and UI strings are in Spanish.
- Commit subjects are short with a conventional prefix (`feat:`, `ci:`, `style:`, `chore:`). PRs include a summary and verification steps, plus screenshots for visual changes.
