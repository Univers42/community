import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { registerMembershipRoutes } from './membership.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const distDir = path.join(__dirname, 'dist');
registerMembershipRoutes(app, {
  directory: process.env.MEMBERSHIP_DATA_DIR || path.join(__dirname, '.membership-data'),
  password: process.env.MEMBERSHIP_ADMIN_PASSWORD,
});

if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  app.use((_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.use('/src', express.static(path.join(__dirname, 'src')));
  app.use((_req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
  });
}

const port = Number(process.env.PORT) || 3000;
app.listen(port, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${port}`);
});
