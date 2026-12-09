# Repository Guidelines

## Project Structure & Module Organization

The repository contains a static Git and GitHub lecture site. Its entry point, `index.html`, contains the lecture slides and loads browser modules from `src/js/` and styles from `src/styles/`. Contributor records live in `profiles/` and feed the contributor wall. The build assembles the deployable site in `dist/`. Make changes in the source files and regenerate this directory with the build command.

## Build, Test, and Development Commands

Use Node.js 20 to match CI.

- `npm install` installs the local Express dependency.
- `npm run dev` builds the site and serves it at `http://localhost:3000`.
- `npm run build` generates the static site in `dist/`.
- `npm run preview` serves an existing build at `http://localhost:3000`.

## Coding Style & Naming Conventions

Use two-space indentation, ES module imports, single-quoted JavaScript strings, and camelCase identifiers. Keep CSS organized by purpose. Put theme values in `tokens.css`, global rules in `base.css`, page layout in `layout.css`, and slide-specific styles in `slides.css`. The `main.css` entry point imports these files in cascade order.

## Testing Guidelines

Run `npm run lint` to check JavaScript syntax, then run `npm run build`. Smoke-test the affected features in a browser. For example, advance and revisit slides, switch themes, or open the contributor wall and check that its profile links work.

## Commit & Pull Request Guidelines

Use short, action-oriented commit subjects. Recent examples include `feat: link collaborator wall cards to GitHub profiles`, `chore: clean up first slide`, and `ci: add manual trigger to deployment workflow`. Include a summary and verification steps in each pull request, plus screenshots for visual changes.

For profile pull requests, add exactly one `profiles/<handle>.json` file. CI verifies during the pull request that the GitHub user named by the filename exists; this check does not inspect the JSON contents. The site build still requires valid JSON. Authors whose handles already have profile files may change other files; all other authors are limited to adding one profile file per pull request.
