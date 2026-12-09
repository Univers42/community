import { execFileSync } from 'node:child_process';

const { GITHUB_TOKEN, PR_BASE, PR_HEAD } = process.env;

if (!GITHUB_TOKEN || !PR_BASE || !PR_HEAD) {
  console.error('GITHUB_TOKEN, PR_BASE, and PR_HEAD must be set.');
  process.exit(1);
}

const changedFiles = execFileSync(
  'git',
  ['diff', '--name-status', '--no-renames', '-z', `${PR_BASE}...${PR_HEAD}`],
  { encoding: 'utf8' },
)
  .split('\0')
  .filter(Boolean);

if (changedFiles.length % 2 !== 0) {
  console.error('Could not parse the pull request file changes.');
  process.exit(1);
}

const changes = [];
for (let index = 0; index < changedFiles.length; index += 2) {
  changes.push({ status: changedFiles[index], path: changedFiles[index + 1] });
}

const profileChanges = changes.filter((change) => change.path.startsWith('lecture/profiles/'));
if (profileChanges.length === 0) {
  console.log('No profile changes to validate.');
  process.exit(0);
}

if (changes.length !== 1) {
  console.error(`Expected exactly one changed file; found ${changes.length}.`);
  process.exit(1);
}

const [change] = changes;
const profilePath = change.path.match(/^lecture\/profiles\/([^/]+)\.json$/);
if (change.status !== 'A' || !profilePath) {
  console.error('The pull request must add exactly one lecture/profiles/<handle>.json file.');
  process.exit(1);
}

const filenameHandle = profilePath[1];
if (!/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(filenameHandle)) {
  console.error('The profile filename must contain a valid GitHub handle.');
  process.exit(1);
}

const response = await fetch(
  `https://api.github.com/users/${encodeURIComponent(filenameHandle)}`,
  {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      'X-GitHub-Api-Version': '2022-11-28',
    },
  },
);

if (response.status === 404) {
  console.error(`GitHub user "${filenameHandle}" does not exist.`);
  process.exit(1);
}

if (!response.ok) {
  console.error(`GitHub user lookup failed: ${response.status} ${response.statusText}.`);
  process.exit(1);
}

console.log(`Validated GitHub user "${filenameHandle}".`);
