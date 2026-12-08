import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { fileURLToPath } from 'node:url';

const handlePattern = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const peopleUrl = 'https://github.com/orgs/Univers42/people';
const parseForm = express.urlencoded({ extended: false, limit: '1kb' });

function page(title, content) {
  return `<!doctype html>
<html lang="es">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Univers42</title>
<style>
  body { margin: 4rem auto; padding: 0 1.25rem; max-width: 42rem; font: 1rem/1.6 system-ui, sans-serif; color: #172033; background: #f5f7fb; }
  h1 { line-height: 1.15; }
  input, button { font: inherit; padding: .5rem .75rem; }
  input { max-width: 100%; box-sizing: border-box; }
  label { display: block; font-weight: 600; }
  a { color: #1643a0; }
  li { margin-block: 1rem; }
  li form { margin-top: .5rem; }
</style>
<main><h1>${title}</h1>${content}</main>
</html>`;
}

export function registerMembershipRoutes(app, { directory, password }) {
  const queuePath = path.join(directory, 'requests.json');
  const csrfToken = randomBytes(32).toString('hex');
  const hash = (value) => createHash('sha256').update(value).digest();
  const adminCredentials = hash(`admin:${password}`);

  function readRequests() {
    try {
      return JSON.parse(fs.readFileSync(queuePath, 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw error;
    }
  }

  function saveRequests(requests) {
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
    const temporaryPath = queuePath + '.tmp';
    fs.writeFileSync(temporaryPath, JSON.stringify(requests, null, 2), { mode: 0o600 });
    fs.renameSync(temporaryPath, queuePath);
  }

  app.use(['/join', '/admin/membership'], (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    res.set('X-Frame-Options', 'DENY');
    if (!password) {
      return res.status(503).send(page('Solicitudes no disponibles', '<p>La recepción de solicitudes aún no está habilitada.</p>'));
    }
    next();
  });

  app.get('/join/search.js', (_req, res) => {
    res.sendFile(fileURLToPath(new URL('./src/js/membership-search.js', import.meta.url)));
  });

  app.get('/join', (_req, res) => {
    res.send(page('Únete a Univers42', `
      <p>Solicita una invitación para crear proyectos con nuestra comunidad. Un responsable de Univers42 revisará tu solicitud de forma privada.</p>
      <form method="post" action="/join">
        <label for="github">Nombre de usuario de GitHub</label>
        <input id="github" name="github" placeholder="Busca tu cuenta" autocomplete="off" maxlength="39" required>
        <input type="hidden" name="accountId" id="account-id">
        <p id="feedback" aria-live="polite">Escribe tu usuario y selecciona tu perfil.</p>
        <div id="matches"></div>
        <p>Tu solicitud llegará al panel privado de Univers42. Si se aprueba, GitHub enviará la invitación al correo asociado a la cuenta seleccionada.</p>
        <button id="submit-request" disabled type="submit">Enviar solicitud a Univers42</button>
      </form><script type="module" src="/join/search.js"></script>`));
  });

  app.post('/join', parseForm, async (req, res) => {
    const github = typeof req.body?.github === 'string' ? req.body.github.trim() : '';
    if (!handlePattern.test(github)) {
      return res.status(400).send(page('Revisa tu nombre de usuario', '<p>Introduce tu usuario de GitHub sin @ ni enlaces.</p><a href="/join">Volver a la solicitud</a>'));
    }

    try {
      const response = await fetch(`https://api.github.com/users/${github}`, { signal: AbortSignal.timeout(6000) });
      if (response.status === 404) return res.status(400).send(page('Cuenta no encontrada', '<a href="/join">Volver a buscar</a>'));
      if (!response.ok) throw new Error('GitHub unavailable');
      const account = await response.json();
      if (account.type !== 'User' || String(account.id) !== req.body.accountId || account.login.toLowerCase() !== github.toLowerCase()) {
        return res.status(400).send(page('Selecciona tu perfil de GitHub', '<a href="/join">Volver a buscar</a>'));
      }
    } catch {
      return res.status(503).send(page('GitHub no está disponible', '<a href="/join">Volver a intentarlo</a>'));
    }

    const requests = readRequests();
    if (!requests.some((request) => request.github.toLowerCase() === github.toLowerCase())) {
      requests.push({ github, requestedAt: new Date().toISOString(), status: 'pending' });
      saveRequests(requests);
    }
    res.send(page('Solicitud recibida', `<p>Tu solicitud para <strong>@${github}</strong> ha llegado al panel privado de administradores de Univers42.</p><p>Si la aprueban, busca el correo de invitación de GitHub para @${github} y abre el enlace para unirte.</p>`));
  });

  app.use('/admin/membership', (req, res, next) => {
    const authorization = req.get('Authorization') || '';
    const match = /^Basic (\S+)$/i.exec(authorization);
    if (match && timingSafeEqual(hash(Buffer.from(match[1], 'base64')), adminCredentials)) {
      return next();
    }
    res.set('WWW-Authenticate', 'Basic realm="Univers42 Membership"');
    res.status(401).send('Acceso reservado a responsables de Univers42.');
  });

  app.get('/admin/membership', (_req, res) => {
    const requests = readRequests();
    const pending = requests.filter((request) => request.status === 'pending');
    const reviewed = requests.filter((request) => request.status !== 'pending');
    res.send(page('Solicitudes de Univers42', `
      <p>Para aprobar una solicitud, busca el usuario en <a href="${peopleUrl}">Univers42 → People</a> y envía la invitación con el rol Member. Después, registra aquí el resultado.</p>
      <h2>Pendientes</h2>
      ${pending.length ? `<ul>${pending.map(({ github, requestedAt }) => `
        <li><a href="https://github.com/${github}">@${github}</a> · ${requestedAt.slice(0, 10)}
          <form method="post" action="/admin/membership">
            <input type="hidden" name="csrf" value="${csrfToken}">
            <input type="hidden" name="github" value="${github}">
            <button name="status" value="invited">Registrar invitación enviada</button>
            <button name="status" value="declined">Rechazar solicitud</button>
          </form>
        </li>`).join('')}</ul>` : '<p>No hay solicitudes pendientes.</p>'}
      <h2>Revisadas</h2>
      ${reviewed.length ? `<ul>${reviewed.map(({ github, status }) => `
        <li>@${github} · ${status === 'invited' ? 'Invitación enviada' : 'Rechazada'}</li>`).join('')}</ul>` : '<p>Aún no hay solicitudes revisadas.</p>'}`));
  });

  app.post('/admin/membership', parseForm, (req, res) => {
    if (req.body?.csrf !== csrfToken) return res.sendStatus(403);
    const { github, status } = req.body;
    if (status !== 'invited' && status !== 'declined') return res.sendStatus(400);

    const requests = readRequests();
    const request = requests.find((entry) => entry.github === github && entry.status === 'pending');
    if (request) {
      request.status = status;
      saveRequests(requests);
    }
    res.redirect(303, '/admin/membership');
  });
}
