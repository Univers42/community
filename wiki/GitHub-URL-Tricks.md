# GitHub URL tricks

Almost everything on GitHub is a URL you can type, edit or share. Learn the patterns once and you stop clicking through menus.

**How to read this page:** `OWNER/REPO` is any repository (`Univers42/community`), `USER` is any account, `FILE` is a path, `42` is an issue or PR number. Linked examples open a real page, most of them in this repo, so you can try each trick right now.

- [Change the domain, keep the path](#change-the-domain-keep-the-path)
- [Read and download code](#read-and-download-code)
- [Investigate history](#investigate-history)
- [Pull requests and issues](#pull-requests-and-issues)
- [People, orgs and shortcuts to your own stuff](#people-orgs-and-shortcuts-to-your-own-stuff)
- [Feeds, badges and the API](#feeds-badges-and-the-api)
- [Search filters](#search-filters)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Recipes: use them today](#recipes-use-them-today)

## Change the domain, keep the path

Open a repo, click the address bar, replace `github.com` and press Enter. The rest of the URL stays the same.

`github.com/facebook/react` → `gitingest.com/facebook/react`

| Swap `github.com` for | What you get | Use it when |
|---|---|---|
| [`github.dev`](https://github.dev/facebook/react) (or press `.`) | Official VS Code in the browser, with search, extensions and commits | You want to read or edit several files without cloning. No terminal |
| [`vscode.dev/github`](https://vscode.dev/github/facebook/react) | The same editor, from the VS Code side | `github.dev` is blocked or you already work in vscode.dev |
| [`codespaces.new`](https://codespaces.new/facebook/react) | A full cloud machine with terminal, on your free monthly quota | You need to run or compile the project and your laptop isn't set up |
| [`github1s.com`](https://github1s.com/facebook/react) | Read-only VS Code, no login | Quick look at someone's code from any computer |
| [`stackblitz.com/github`](https://stackblitz.com/github/facebook/react) | The project running in your browser | It's a Node or front-end project and you want to see it work |
| [`deepwiki.com`](https://deepwiki.com/facebook/react) | AI-written docs for the repo, plus a chat to ask it questions | First contact with a big unknown codebase |
| [`gitdiagram.com`](https://gitdiagram.com/facebook/react) | Clickable architecture diagram | You want the map before reading the files |
| [`gitingest.com`](https://gitingest.com/facebook/react) | Whole repo as one text file (shortcut: replace `hub` with `ingest`) | Pasting a small repo into an AI chat as context |
| [`gitmcp.io`](https://gitmcp.io/facebook/react) | An MCP server for the repo | Add that URL to your AI assistant so it reads the real docs and code instead of guessing |
| [`github.githistory.xyz`](https://github.githistory.xyz/facebook/react/blob/main/README.md) (file URL) | Animated history of one file | Explaining how a file evolved, commit by commit |
| [`star-history.com/#`](https://www.star-history.com/#facebook/react) | Graph of stars over time | Comparing how alive two libraries are before choosing one |

> ⚠️ Don't put private repos, credentials or 42 project code into third-party AI tools, and check what they generate against the real code. These sites aren't run by GitHub and can change or disappear.

## Read and download code

| Add to `github.com/OWNER/REPO` | Result | Use it when |
|---|---|---|
| [`/find/main`](https://github.com/Univers42/community/find/main) (or press `t`) | Fuzzy file finder | You know the file name, not the folder |
| `/blob/main/FILE#L10-L20` | Highlights lines 10 to 20. Press `y` first to get a [permanent link](https://docs.github.com/en/repositories/working-with-files/using-files/getting-permanent-links-to-files) | Pointing a teammate at exact lines. Without `y` the link drifts when the file changes |
| [`/blob/main/README.md?plain=1`](https://github.com/Univers42/community/blob/main/README.md?plain=1) | Markdown as source, with line numbers | Linking to a line of a `.md` file, or copying its syntax |
| [`/raw/main/FILE`](https://github.com/Univers42/community/raw/main/README.md) | The file alone, no GitHub page around it | `curl -L` it into a script or another tool |
| [`/archive/refs/heads/main.zip`](https://github.com/Univers42/community/archive/refs/heads/main.zip) | The branch as a zip (`.tar.gz` also works) | Getting the code on a machine without git |
| [`/releases/latest`](https://github.com/cli/cli/releases/latest) | Jumps to the newest release | A link in docs that never goes stale |
| `/releases/latest/download/ASSET` | Direct download of that file from the newest release | Install scripts: the URL stays the same across versions |
| [`/tree/main/FOLDER`](https://github.com/Univers42/community/tree/main/lecture/profiles) | One folder | Sharing a part of a monorepo |

Two more hosts for files:

- `cdn.jsdelivr.net/gh/OWNER/REPO@TAG/FILE` serves any file from a public repo through a fast CDN with the right content type, so a `<script>` or `<link>` can load it. Pin a tag or commit, never a branch.
- `htmlpreview.github.io/?` followed by the full URL of an `.html` file renders that page instead of showing its source.

## Investigate history

| Add to `github.com/OWNER/REPO` | Result | Use it when |
|---|---|---|
| [`/blame/main/FILE`](https://github.com/Univers42/community/blame/main/lecture/scripts/build.mjs) (or press `b` on a file) | Who last changed each line, and in which commit | "Why is this line here?" Click the commit, then its PR, to read the discussion |
| [`/commits/main/FILE`](https://github.com/Univers42/community/commits/main/lecture/index.html) | Every commit that touched one file or folder | Finding when a bug got in |
| `/commits/main?author=USER` | One person's commits | Catching up on what a teammate did |
| [`/compare/A...B`](https://docs.github.com/en/pull-requests/committing-changes-to-your-project/viewing-and-comparing-commits/comparing-commits) | What branch B added since it split from A. Works with tags and commit SHAs too | Checking a branch before opening the PR, or diffing two releases |
| [`/compare/main~5...main`](https://github.com/Univers42/community/compare/main~5...main) | The last five commits as one diff | Reviewing a burst of pushes in one go |
| [`/compare/main@{1.day.ago}...main`](https://github.com/Univers42/community/compare/main@%7B1.day.ago%7D...main) | Everything that landed since yesterday (`1.week.ago`, `2026-01-15`…) | Monday morning: what changed while I was away? |
| `/commit/SHA.patch` or `.diff` | The commit as plain text | Applying one commit elsewhere, or pasting a diff into a chat |
| [`/activity`](https://github.com/Univers42/community/activity) | Pushes, merges, branch deletions and force pushes | Someone force-pushed and you need the previous SHA back |
| [`/pulse`](https://github.com/Univers42/community/pulse) | Summary of the last week: merged PRs, new issues, active people | Stand-ups and weekly reports |
| [`/graphs/contributors`](https://github.com/Univers42/community/graphs/contributors) | Commits per person over time | Seeing who knows which period of the project |
| [`/network`](https://github.com/Univers42/community/network) | Graph of branches and forks | Understanding how diverged the forks are |
| [`/branches/stale`](https://github.com/Univers42/community/branches/stale) | Branches nobody touched in three months | Cleaning up |

## Pull requests and issues

| URL | Result | Use it when |
|---|---|---|
| [`/pull/42/files?w=1`](https://github.com/Univers42/community/pull/16/files?w=1) | The diff ignoring whitespace | Someone re-indented a file and the real change is three lines |
| `/pull/42/files?diff=split` | Side-by-side diff (`unified` for one column) | Big rewrites are easier to compare side by side |
| [`/pull/42.diff`](https://github.com/Univers42/community/pull/16.diff) or `.patch` | The whole PR as text | `curl -L URL.patch \| git am` applies it locally with authorship kept |
| `/compare/main...BRANCH?expand=1` | The "open a pull request" form, already filled | Opening a PR for a branch you pushed earlier |
| `/compare/main...BRANCH?quick_pull=1&title=TEXT&labels=bug` | Same, with title, labels, `assignees=` or `template=` [prefilled](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/using-query-parameters-to-create-a-pull-request) | Scripts and docs that send people to a ready-made PR |
| `/issues/new?title=TEXT&body=TEXT&labels=bug` | A new issue [prefilled](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-an-issue#creating-an-issue-from-a-url-query) | "Report a problem" links in a README or an app |
| `/new/main?filename=PATH&value=TEXT` | The "create file" page with name and content [prefilled](https://docs.github.com/en/repositories/working-with-files/managing-files/creating-new-files) | One-click contributions: see the wall recipe below |
| `/edit/main/FILE` | The editor for that file. Without write access GitHub forks for you | "Fix this typo" links |
| `/pulls/USER` | That person's PRs in this repo | Looking for a teammate's open work |

To try someone's PR on your machine without adding their fork as a remote:

```bash
git fetch origin pull/42/head:pr-42 && git switch pr-42
# or, with the GitHub CLI
gh pr checkout 42
```

In any issue, PR or comment: paste a permanent link to lines of code and GitHub shows the code itself; write `#42` to link an issue, `OWNER/REPO#42` for another repo, and `Closes #42` in a PR description to [close the issue on merge](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue).

## People, orgs and shortcuts to your own stuff

| URL | Result | Use it when |
|---|---|---|
| `github.com/USER.png` (add `?size=96`) | The avatar as an image | Showing team photos on a site. The lecture's contributor wall is built this way |
| `github.com/USER.keys` | The account's public SSH keys | Giving a teammate access to a server: append them to `~/.ssh/authorized_keys`. Check the handle twice, it grants a login |
| `github.com/USER.gpg` | Public GPG keys | Verifying signed commits |
| `github.com/USER?tab=repositories` | Jump straight to a profile tab (`stars`, `followers`) | Bookmarks |
| [`github.com/orgs/Univers42/repositories`](https://github.com/orgs/Univers42/repositories) | All repos of the org (`/people`, `/teams`, `/discussions` too) | Finding where something lives |
| [`github.com/pulls`](https://github.com/pulls) | Your PRs across every repo. `/pulls/review-requested` for the ones waiting for you | First tab to open every morning |
| [`github.com/issues/assigned`](https://github.com/issues/assigned) | Issues assigned to you everywhere | Your to-do list |
| [`github.com/notifications`](https://github.com/notifications) | Inbox | Triage: press `e` to mark done |
| [`repo.new`](https://repo.new), [`gist.new`](https://gist.new) | Create a repository or a gist right away | Type it in the address bar instead of hunting for the button |
| [`github.com/settings/keys`](https://github.com/settings/keys) | Your SSH and GPG keys (`/settings/tokens` for access tokens) | Setting up a new machine |

## Feeds, badges and the API

| URL | Result | Use it when |
|---|---|---|
| [`/commits/main.atom`](https://github.com/Univers42/community/commits/main.atom) | RSS feed of commits. Also `/releases.atom`, `/tags.atom`, `github.com/USER.atom` | Following a project from a feed reader, Slack or Discord without watching the repo |
| [`/actions/workflows/FILE.yml/badge.svg`](https://github.com/Univers42/community/actions/workflows/deploy-pages.yml/badge.svg) | Live pass/fail badge of a workflow | Put it at the top of the README so everyone sees if `main` is broken |
| `img.shields.io/github/stars/OWNER/REPO` | A badge for almost any number: stars, issues, last commit, license ([shields.io](https://shields.io)) | README headers |
| `contrib.rocks/image?repo=OWNER/REPO` | One image with every contributor's avatar | Thanking contributors in the README |
| `opengraph.githubassets.com/1/OWNER/REPO` | The repo's social preview card | Slides and blog posts |

Swap `github.com/OWNER/REPO` for `api.github.com/repos/OWNER/REPO` to get the repo as JSON ([REST API docs](https://docs.github.com/en/rest)). No login is needed for public data, with a limit of 60 requests an hour:

```bash
# Stars and open issues of a repo
curl -s https://api.github.com/repos/Univers42/community | jq '{stars: .stargazers_count, issues: .open_issues_count}'

# Who contributed, most commits first
curl -s https://api.github.com/repos/Univers42/community/contributors | jq -r '.[].login'

# Same with the GitHub CLI: logged in, so higher limits and private repos
gh api repos/Univers42/community/contributors --jq '.[].login'
```

## Search filters

Paste into the GitHub search bar, or into the filter box of an Issues or Pull requests tab. Any search can be bookmarked: the filter is in the URL.

| Filter | Finds |
|---|---|
| `is:pr is:open review-requested:@me` | PRs waiting for your review |
| `is:issue is:open assignee:@me` | Your issues |
| `is:open involves:@me sort:updated-desc` | Everything you wrote, were assigned or were mentioned in, newest activity first |
| `is:pr is:merged author:@me` | What you shipped, for a CV or a report |
| `org:Univers42 is:open` | Everything open in the org |
| `is:issue is:open no:assignee` | Work nobody has taken |
| `is:issue is:open label:"good first issue"` | Good places to start contributing |
| `is:pr is:open draft:false review:approved` | PRs ready to merge |
| `is:pr is:open status:failure` | PRs with failing checks |
| `is:issue is:open label:bug -label:wontfix created:>=2026-01-01` | Combine, exclude with `-`, and filter by date |

For code, the same bar understands ([code search syntax](https://docs.github.com/en/search-github/github-code-search/understanding-github-code-search-syntax)):

| Query | Finds |
|---|---|
| `repo:Univers42/community path:lecture/src/js navigation` | A word inside one folder of one repo |
| `org:Univers42 language:JavaScript fetch` | Across every repo of the org, one language |
| `repo:Univers42/community symbol:initNavigation` | Where a function or class is defined |
| `path:*.yml pull_request_target` | By file name pattern |
| `repo:OWNER/REPO /TODO\|FIXME/` | Regular expressions, between slashes |

## Keyboard shortcuts

| Key | Does |
|---|---|
| `.` | Opens the repo, or the PR you are on, in the github.dev editor |
| `t` | File finder |
| `w` | Switch branch or tag |
| `l` | Jump to a line in the open file |
| `y` | Turn the URL into a permanent link to this exact commit |
| `b` | Blame the open file |
| `/` | Focus the search bar |
| `g` then `c`, `i`, `p` | Go to Code, Issues, Pull requests |
| `Ctrl`/`Cmd` + `K` | Command palette: jump anywhere by typing |
| `?` | Lists every [shortcut](https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts) of the current page |

## Recipes: use them today

**Understand a repo you have never seen.** Swap to `deepwiki.com` and read the overview, then `gitdiagram.com` for the map. Back on GitHub press `.` and use the editor's search to follow the code you now know exists.

**Ask for help with exact code.** Open the file, click line 10, shift-click line 20, press `y`, copy the URL and paste it in the issue or in Discord. In GitHub comments the lines appear inline, and the link still points to the same code next month.

**Find out why a line exists.** Press `b` on the file, click the commit next to the line, then the PR number in the commit title. The PR description and review are the explanation.

**Review a PR in five minutes.** Open `/pull/42/files?w=1` to hide whitespace noise. Press `.` to read the change in a full editor with the rest of the project around it. If you need to run it: `gh pr checkout 42`.

**See what happened while you were away.** `github.com/OWNER/REPO/compare/main@{1.week.ago}...main` is one diff of the whole week, and `/pulse` tells you who did it.

**Add yourself to the contributor wall in one click.** This link opens the "create file" page with your profile already written. Replace `YOUR-HANDLE` twice, then press *Commit changes* and *Create pull request*:

```text
https://github.com/Univers42/community/new/main?filename=lecture/profiles/YOUR-HANDLE.json&value={"github":"YOUR-HANDLE"}
```

**Recover from a force push.** Open `/activity`, find the force push, and copy the SHA from before it. `git fetch origin SHA && git branch rescue SHA` brings the lost commits back.

**Keep your README honest.** Add the workflow badge (`/actions/workflows/FILE.yml/badge.svg`) so a red build is visible to everyone, and link downloads through `/releases/latest` so they never point at an old version.
