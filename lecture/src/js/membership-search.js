const input = document.querySelector('#github');
const id = document.querySelector('#account-id');
const results = document.querySelector('#matches');
const feedback = document.querySelector('#feedback');
const submit = document.querySelector('#submit-request');
let timer;
let search;

function avatar(account) {
  const img = document.createElement('img');
  img.src = account.avatar_url;
  img.width = img.height = 36;
  img.style.verticalAlign = 'middle';
  img.alt = '';
  return img;
}

input.addEventListener('input', () => {
  clearTimeout(timer);
  search?.abort();
  results.replaceChildren();
  id.value = '';
  submit.disabled = true;
  const query = input.value.trim().replace(/^@/, '');
  feedback.textContent = 'Type your GitHub username.';
  if (!/^[a-z0-9-]+$/i.test(query)) return;
  search = new AbortController();
  const { signal } = search;
  timer = setTimeout(async () => {
    feedback.textContent = 'Searching GitHub…';
    try {
      const params = new URLSearchParams({ q: query + ' in:login type:user', per_page: '6' });
      const response = await fetch('https://api.github.com/search/users?' + params, { signal });
      if (!response.ok) throw new Error();
      const { items } = await response.json();
      if (signal.aborted) return;
      feedback.textContent = items.length ? 'Select your profile.' : 'No matching accounts. Check the username.';
      for (const account of items) {
        const button = document.createElement('button');
        button.type = 'button';
        button.append(avatar(account), ' @' + account.login);
        button.addEventListener('click', () => {
          input.value = account.login;
          id.value = account.id;
          const link = document.createElement('a');
          link.href = account.html_url;
          link.target = '_blank';
          link.rel = 'noopener';
          link.append(avatar(account), ' @' + account.login);
          results.replaceChildren(link);
          feedback.textContent = 'Selected account';
          submit.disabled = false;
          submit.focus();
        });
        results.append(button);
      }
    } catch {
      if (!signal.aborted) feedback.textContent = 'GitHub could not complete the search. Try again in a minute.';
    }
  }, 550);
});
