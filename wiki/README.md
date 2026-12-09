# Wiki source

Source of the [community wiki](https://github.com/Univers42/community/wiki). On every push to `main` that changes this folder, `.github/workflows/sync-wiki.yml` copies these pages to the wiki.

- One `.md` file per page; the file name is the page URL (`GitHub-URL-Tricks.md` → `/wiki/GitHub-URL-Tricks`).
- `Home.md` is the landing page and `_Sidebar.md` the sidebar.
- Link pages by name without `.md`: `[Git](Git)`.
- Don't edit the wiki directly: the next sync overwrites it.
