const formUrl = 'https://univers42.github.io/community/join/';
const profilePattern = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const adminPath = '/admin/membership';

function html(title, body, status = 200) {
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} · Univers42</title><style>body{max-width:44rem;margin:8vh auto;padding:1rem;font:1rem/1.65 system-ui}button{padding:.5rem;margin:.25rem}li{margin:1rem 0}</style><main><h1>${title}</h1>${body}</main></html>`, {
    status, headers: { 'Content-Type': 'text/html;charset=UTF-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY' }
  });
}

async function submit(request, bucket) {
  const data = await request.formData();
  const login = data.get('github');
  const id = data.get('accountId');
  if (typeof login !== 'string' || !profilePattern.test(login) || !/^\d{1,20}$/.test(id)) {
    return html('Select your account', `<a href="${formUrl}">Search GitHub</a>`, 400);
  }
  const response = await fetch('https://api.github.com/users/' + login, { headers: { 'User-Agent': 'Univers42-membership' } });
  if (!response.ok) return html('Could not verify this profile', `<a href="${formUrl}">Try again</a>`, response.status === 404 ? 400 : 503);
  const account = await response.json();
  if (String(account.id) !== id || account.type !== 'User' || account.login.toLowerCase() !== login.toLowerCase()) {
    return html('Select your profile again', `<a href="${formUrl}">Search GitHub</a>`, 400);
  }
  await bucket.put('requests/' + id, '', { onlyIf: { etagDoesNotMatch: '*' }, customMetadata: { login, status: 'pending' } });
  return html('Request received', `<p>A Univers42 owner will review your request for <strong>@${login}</strong>. If approved, GitHub will email you an invitation link.</p>`);
}

async function admin(request, env) {
  const email = request.headers.get('oai-authenticated-user-email');
  if (!email) return html('Univers42 admin dashboard', '<a href="/signin-with-chatgpt?return_to=%2Fadmin%2Fmembership" target="_top">Sign in as an administrator</a>', 401);
  if (!env.ADMIN_EMAIL || email.toLowerCase() !== env.ADMIN_EMAIL.toLowerCase()) return new Response('Access restricted', { status: 403 });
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
      const controls = `<form method="post"><input type="hidden" name="id" value="${id}"><button name="status" value="invited">Mark invitation as sent</button><button name="status" value="declined">Decline</button></form>`;
      rows.push(`<li><a href="https://github.com/${login}">@${login}</a> · ${status === 'pending' ? 'Pending' + controls : status === 'invited' ? 'Invitation sent' : 'Declined'}</li>`);
    }
    cursor = list.truncated ? list.cursor : undefined;
  } while (cursor);
  return html('Univers42 membership requests', `<p>To invite someone, open <a href="https://github.com/orgs/Univers42/people" target="_blank" rel="noopener">Univers42 → People</a>, select Invite member, and send the invitation with the Member role. Then record the outcome here.</p>${rows.length ? '<ul>' + rows.join('') + '</ul>' : '<p>No requests yet.</p>'}`);
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === adminPath) return admin(request, env);
    if (path === '/join' && request.method === 'POST') return submit(request, env.BUCKET);
    return Response.redirect(formUrl, 302);
  }
};
