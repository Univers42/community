# GitHub URL tricks

## Change the domain, keep the path

`github.com/facebook/react` → `gitingest.com/facebook/react`

| Swap `github.com` for | What you get |
|---|---|
| [`github.dev`](https://github.dev/facebook/react) (or press `.`) | Official VS Code in the browser |
| [`deepwiki.com`](https://deepwiki.com/facebook/react) | AI docs for the repo; ask it questions |
| [`gitdiagram.com`](https://gitdiagram.com/facebook/react) | Architecture diagram |
| [`gitingest.com`](https://gitingest.com/facebook/react) | Whole repo as one text file to paste into an AI |
| [`gitmcp.io`](https://gitmcp.io/facebook/react) | Lets your AI assistant read the repo (MCP) |
| [`github.githistory.xyz`](https://github.githistory.xyz/facebook/react/blob/main/README.md) (file URL) | Animated history of one file |

> ⚠️ Don't put private repos, credentials or 42 project code into third-party AI tools, and check what they generate against the real code.

## Add to a repo URL

| Add | Result |
|---|---|
| `/blob/main/FILE#L10-L20` | Highlight lines. Press `y` first to get a [permanent link](https://docs.github.com/en/repositories/working-with-files/using-files/getting-permanent-links-to-files) |
| `/blame/main/FILE` | Who changed each line, in which commit |
| [`/compare/A...B`](https://docs.github.com/en/pull-requests/committing-changes-to-your-project/viewing-and-comparing-commits/comparing-commits) | What branch B added since it split from A |
| `/pull/42.patch` | A PR's changes, ready for `git apply` |
| `/pull/42/files?w=1` | Review a PR ignoring whitespace |
| `/activity` | Pushes, merges and force pushes |

Swap `github.com/OWNER/REPO` for `api.github.com/repos/OWNER/REPO` to get the repo as JSON ([REST API docs](https://docs.github.com/en/rest)).

## Search filters

Paste into the GitHub search bar:

- `is:pr is:open review-requested:@me`: PRs waiting for your review
- `is:issue is:open assignee:@me`: your issues
- `org:Univers42 is:open`: everything open in the org
- `is:issue is:open label:"good first issue"`: good places to start contributing

Press `?` on any GitHub page to see its [keyboard shortcuts](https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts).
