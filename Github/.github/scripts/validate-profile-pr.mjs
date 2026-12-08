import { execFileSync } from 'node:child_process';

const { PR_BASE, PR_HEAD } = process.env;

if (!PR_BASE || !PR_HEAD) {
  console.error('PR_BASE and PR_HEAD must be set.');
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

if (changes.length !== 1) {
  console.error(`Expected exactly one changed file; found ${changes.length}.`);
  process.exit(1);
}

const [change] = changes;
if (!['A', 'M'].includes(change.status) || !/^profiles\/[^/]+\.json$/.test(change.path)) {
  console.error('The pull request must add or modify exactly one profiles/<handle>.json file.');
  process.exit(1);
}

const profile = execFileSync('git', ['show', `${PR_HEAD}:${change.path}`], {
  encoding: 'utf8',
});

let parsedProfile;
try {
  parsedProfile = JSON.parse(profile);
} catch (error) {
  console.error(`Invalid JSON in ${change.path}: ${error.message}`);
  process.exit(1);
}

if (
  parsedProfile === null ||
  typeof parsedProfile !== 'object' ||
  Array.isArray(parsedProfile) ||
  Object.keys(parsedProfile).length !== 1 ||
  typeof parsedProfile.github !== 'string' ||
  !/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(parsedProfile.github)
) {
  console.error('The profile must contain only a valid "github" handle.');
  process.exit(1);
}

const filenameHandle = change.path.slice('profiles/'.length, -'.json'.length);
if (filenameHandle !== parsedProfile.github) {
  console.error('The profile filename must match its "github" handle.');
  process.exit(1);
}

console.log(`Validated ${change.path}.`);
