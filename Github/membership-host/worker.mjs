const formUrl = 'https://univers42.github.io/Github/join/';
const profilePattern = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const adminPath = '/admin/membership';

function html(title, body, status = 200) {
  return new Response(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} · Univers42</title><style>body{max-width:44rem;margin:8vh auto;padding:1rem;font:1rem/1.65 system-ui}button{padding:.5rem;margin:.25rem}li{margin:1rem 0}</style><main><h1>${title}</h1>${body}</main></html>`, {
    status, headers: { 'Content-Type': 'text/html;charset=UTF-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY' }
  });
}

async function submit(request, bucket) {
  const data = await request.formData();
  const login = data.get('github');
  const id = data.get('accountId');
  if (typeof login !== 'string' || !profilePattern.test(login) || !/^\d{1,20}$/.test(id)) {
    return html('Selecciona tu cuenta', `<a href="${formUrl}">Buscar en GitHub</a>`, 400);
  }
  const response = await fetch('https://api.github.com/users/' + login, { headers: { 'User-Agent': 'Univers42-membership' } });
  if (!response.ok) return html('No se pudo verificar el perfil', `<a href="${formUrl}">Volver a intentarlo</a>`, response.status === 404 ? 400 : 503);
  const account = await response.json();
  if (String(account.id) !== id || account.type !== 'User' || account.login.toLowerCase() !== login.toLowerCase()) {
    return html('Selecciona tu perfil de nuevo', `<a href="${formUrl}">Buscar en GitHub</a>`, 400);
  }
  await bucket.put('requests/' + id, '', { onlyIf: { etagDoesNotMatch: '*' }, customMetadata: { login, status: 'pending' } });
  return html('Solicitud recibida', `<p>El equipo de Univers42 revisará tu solicitud para <strong>@${login}</strong>. Si la aprueba, recibirás un correo de GitHub con el enlace de invitación.</p>`);
}

async function admin(request, env) {
  const email = request.headers.get('oai-authenticated-user-email');
  if (!email) return html('Panel de Univers42', '<a href="/signin-with-chatgpt?return_to=%2Fadmin%2Fmembership" target="_top">Iniciar sesión como administrador</a>', 401);
  if (!env.ADMIN_EMAIL || email.toLowerCase() !== env.ADMIN_EMAIL.toLowerCase()) return new Response('Acceso restringido', { status: 403 });
  if (request.method === 'POST') {
    if (request.headers.get('Origin') !== new URL(request.url).origin) return new Response(null, { status: 403 });
    const data = await request.formData();
    const id = data.get('id');
    const status = data.get('status');
    if (!/^\d{1,20}$/.test(id) || !['invited', 'declined'].includes(status)) return new Response(null, { status: 400 });
    const key = 'requests/' + id;
    const record = await env.BUCKET.head(key);
    if (record?.customMetadata.status === 'pending') {
      await env.BUCKET.put(key, '', { onlyIf: { etagMatches: record.etag }, customMetadata: { ...record.customMetadata, status } });
    }
    return Response.redirect(new URL(adminPath, request.url), 303);
  }
  const rows = [];
  let cursor;
  do {
    const list = await env.BUCKET.list({ prefix: 'requests/', include: ['customMetadata'], cursor });
    for (const record of list.objects) {
      const { login, status } = record.customMetadata;
      const id = record.key.slice(9);
      if (!profilePattern.test(login) || !/^\d+$/.test(id)) continue;
      const controls = `<form method="post"><input type="hidden" name="id" value="${id}"><button name="status" value="invited">Registrar invitación enviada</button><button name="status" value="declined">Rechazar</button></form>`;
      rows.push(`<li><a href="https://github.com/${login}">@${login}</a> · ${status === 'pending' ? 'Pendiente' + controls : status === 'invited' ? 'Invitación enviada' : 'Rechazada'}</li>`);
    }
    cursor = list.truncated ? list.cursor : undefined;
  } while (cursor);
  return html('Solicitudes de Univers42', `<p>Para invitar a alguien, abre <a href="https://github.com/orgs/Univers42/people" target="_blank" rel="noopener">Univers42 → People</a>, elige Invite member y envía la invitación con el rol Member. Después registra el resultado aquí.</p>${rows.length ? '<ul>' + rows.join('') + '</ul>' : '<p>No hay solicitudes.</p>'}`);
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === adminPath) return admin(request, env);
    if (path === '/join' && request.method === 'POST') return submit(request, env.BUCKET);
    return Response.redirect(formUrl, 302);
  }
};
