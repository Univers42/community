import { execFileSync } from 'node:child_process';

const { PR_AUTHOR, PR_BASE, PR_HEAD } = process.env;

if (!PR_AUTHOR || !PR_BASE || !PR_HEAD) {
  console.error('PR_AUTHOR, PR_BASE, and PR_HEAD must be set.');
  process.exit(1);
}

const profileFiles = execFileSync(
  'git',
  ['ls-tree', '-r', '--name-only', '-z', PR_BASE, '--', 'lecture/profiles'],
  { encoding: 'utf8' },
)
  .split('\0')
  .filter((file) => /^lecture\/profiles\/[^/]+\.json$/.test(file));

const presenters = new Set(
  profileFiles.map((file) => file.slice('lecture/profiles/'.length, -'.json'.length).toLowerCase()),
);

if (presenters.has(PR_AUTHOR.toLowerCase())) {
  console.log(`Presenter "${PR_AUTHOR}" may modify files outside lecture/profiles.`);
  process.exit(0);
}

const changedFiles = execFileSync(
  'git',
  ['diff', '--name-only', '--no-renames', '-z', `${PR_BASE}...${PR_HEAD}`],
  { encoding: 'utf8' },
)
  .split('\0')
  .filter(Boolean);

if (changedFiles.length === 1 && /^lecture\/profiles\/[^/]+\.json$/.test(changedFiles[0])) {
  console.log('Non-presenter pull request is limited to one lecture profile.');
  process.exit(0);
}

console.error(
  `Non-presenter pull requests may only add one lecture/profiles/<handle>.json file. Changed files: ${changedFiles.join(', ') || '(none)'}`,
);
process.exit(1);
