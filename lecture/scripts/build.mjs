/**
 * Zero-Dependency Static Site Build Script
 * Copies static HTML, CSS, and JS files into dist/ and optionally
 * embeds profiles/*.json if present.
 */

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

fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');

// Copy modular native CSS & JS into dist/src/
fs.cpSync(path.join(rootDir, 'src'), path.join(distDir, 'src'), {
  recursive: true,
  force: true,
});

fs.renameSync(path.join(distDir, 'src', 'join'), path.join(distDir, 'join'));

console.log('Static build complete -> dist/');
