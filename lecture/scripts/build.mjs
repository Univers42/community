/**
 * Zero-Dependency Static Site Build Script
 * Copies static HTML, CSS, and JS files into dist/ and optionally
 * embeds profiles/*.json if present.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

// Read index.html and optionally inject profiles/*.json
let html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const profilesDir = path.join(rootDir, 'profiles');

if (fs.existsSync(profilesDir) && fs.statSync(profilesDir).isDirectory()) {
  const files = fs
    .readdirSync(profilesDir)
    .filter((name) => name.endsWith('.json'))
    .sort();

  const profiles = files.map((file) => {
    const raw = fs.readFileSync(path.join(profilesDir, file), 'utf8');
    return JSON.parse(raw);
  });

  const safeJson = JSON.stringify(profiles).replace(/</g, '\\u003c');
  html = html.replace(
    /<script id="profiles" type="application\/json">[\s\S]*?<\/script>/,
    `<script id="profiles" type="application/json">${safeJson}</script>`,
  );
}

// Copy modular native CSS & JS into dist/src/
fs.cpSync(path.join(rootDir, 'src'), path.join(distDir, 'src'), {
  recursive: true,
  force: true,
});

// Cache busting: GitHub Pages lets browsers keep CSS, JS and assets for ten
// minutes, so a fresh deploy looked stale. Stamp every local reference with a
// hash of the source tree so a normal reload always picks up the new files.
const listFiles = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? listFiles(full) : [full];
    });

const hash = crypto.createHash('sha256');
listFiles(path.join(rootDir, 'src')).forEach((file) => {
  hash.update(path.relative(rootDir, file));
  hash.update(fs.readFileSync(file));
});
const version = hash.digest('hex').slice(0, 10);

html = html.replace(/\b(src|href|poster)="(src\/[^"?#]+)"/g, `$1="$2?v=${version}"`);
fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');

listFiles(path.join(distDir, 'src')).forEach((file) => {
  const isCss = file.endsWith('.css');
  if (!isCss && !file.endsWith('.js')) return;

  const source = fs.readFileSync(file, 'utf8');
  const stamped = isCss
    ? source
        .replace(/@import\s+"(\.\/[^"?]+)"/g, `@import "$1?v=${version}"`)
        .replace(/url\('(\.\.\/assets\/[^'?]+)'\)/g, `url('$1?v=${version}')`)
    : source.replace(/(from\s+')(\.\/[^'?]+\.js)'/g, `$1$2?v=${version}'`);

  if (stamped !== source) fs.writeFileSync(file, stamped, 'utf8');
});

console.log('Static build complete -> dist/');
