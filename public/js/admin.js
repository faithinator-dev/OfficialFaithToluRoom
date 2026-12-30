(() => {
  const login = document.querySelector('#admin-login-form');
  if (login) {
    login.onsubmit = async e => {
      e.preventDefault();
      const err = document.querySelector('#login-error');
      const btn = login.querySelector('button[type="submit"], button:not([type])');
      const formData = Object.fromEntries(new FormData(login));
      err.textContent = '';

      if (!String(formData.username || '').trim()) {
        err.textContent = 'Username is missing. Enter your admin username before signing in.';
        login.elements.username?.focus();
        return;
      }
      if (!String(formData.password || '').trim()) {
        err.textContent = 'Password is missing. Enter your admin password before signing in.';
        login.elements.password?.focus();
        return;
      }

      if (btn) btn.disabled = true;
      try {
        const r = await fetch('/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const d = await r.json();
        if (!r.ok) throw Error(d.error || 'Sign-in failed. Verify your credentials and try again.');
        location.reload();
      } catch (x) {
        err.textContent = x.message;
        if (btn) btn.disabled = false;
      }
    };
    return;
  }

  const form = document.querySelector('#article-form');
  if (!form) return;
  const list = document.querySelector('#article-list');
  const toast = document.querySelector('#admin-toast');
  let articles = [];
  let active = null;
  const f = n => form.elements.namedItem(n);
  const headers = {
    'Content-Type': 'application/json',
    'X-CSRF-Token': window.JOURNAL_ADMIN_CSRF
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

  async function req(url, opt = {}) {
    const r = await fetch(url, opt);
    const d = await r.json().catch(() => ({}));
    if (r.status === 401) location.reload();
    if (!r.ok) throw Error(d.error || 'Request failed. Refresh and try again.');
    return d;
  }

  function notify(s) {
    toast.textContent = s;
    toast.classList.add('visible');
    setTimeout(() => toast.classList.remove('visible'), 2800);
  }

  function render() {
    document.querySelector('#stat-total').textContent = articles.length;
    document.querySelector('#stat-published').textContent = articles.filter(a => a.published !== false).length;
    document.querySelector('#stat-drafts').textContent = articles.filter(a => a.published === false).length;
    list.innerHTML = articles.map(a =>
      '<article class="admin-row"><button type="button" data-edit="' + esc(a.slug) + '"><b>' + esc(a.title) + '</b><small>' + (a.published === false ? 'DRAFT' : 'PUBLISHED') + ' · ' + esc(a.category) + '</small></button><span><button type="button" data-toggle="' + esc(a.slug) + '">' + (a.published === false ? 'Publish' : 'Unpublish') + '</button> <button type="button" data-delete="' + esc(a.slug) + '">Delete</button></span></article>'
    ).join('') || 'No articles yet.';
  }

  function reset() {
    form.reset();
    active = null;
    f('originalSlug').value = '';
    f('date').value = new Date().toISOString().slice(0, 10);
    document.querySelector('#editor-heading').textContent = 'Create an article';
    document.querySelector('#save-article-button').textContent = 'Save article';
    render();
  }

  function edit(slug) {
    const a = articles.find(x => x.slug === slug);
    if (!a) return;
    active = slug;
    for (const k of ['title', 'slug', 'category', 'readTime', 'excerpt', 'intro', 'takeaway']) {
      f(k).value = a[k] || '';
    }
    f('date').value = /^\d{4}-\d{2}-\d{2}$/.test(a.date || '') ? a.date : '';
    f('content').value = (a.sections || []).map(s => '## ' + s.heading + '\n' + s.body).join('\n\n');
    f('published').checked = a.published !== false;
    f('originalSlug').value = slug;
    document.querySelector('#editor-heading').textContent = 'Edit article';
    document.querySelector('#save-article-button').textContent = 'Save changes';
    render();
  }

  async function load() {
    articles = await req('/admin/articles', { cache: 'no-store' });
    render();
  }

  form.onsubmit = async e => {
    e.preventDefault();
    const err = document.querySelector('#editor-error');
    const b = document.querySelector('#save-article-button');
    err.textContent = '';

    const data = Object.fromEntries(new FormData(form));
    if (!String(data.title || '').trim()) {
      err.textContent = 'Title is required. Add an article headline before saving.';
      f('title').focus();
      return;
    }
    if (!String(data.slug || '').trim()) {
      err.textContent = 'URL slug is required. Enter lowercase letters separated by hyphens, e.g. my-article.';
      f('slug').focus();
      return;
    }
    if (!String(data.excerpt || '').trim()) {
      err.textContent = 'Excerpt is required. Add a short 1–2 sentence summary for the journal index.';
      f('excerpt').focus();
      return;
    }
    if (!String(data.intro || '').trim()) {
      err.textContent = 'Introduction is required. Write an opening paragraph before saving.';
      f('intro').focus();
      return;
    }
    if (!/^##\s+\S/m.test(String(data.content || ''))) {
      err.textContent = 'Article sections must start with ## followed by a heading (for example: ## Problem overview).';
      f('content').focus();
      return;
    }

    b.disabled = true;
    data.published = f('published').checked;
    try {
      const old = f('originalSlug').value;
      const a = await req(old ? '/admin/articles/' + encodeURIComponent(old) : '/admin/articles', {
        method: old ? 'PUT' : 'POST',
        headers,
        body: JSON.stringify(data)
      });
      await load();
      edit(a.slug);
      notify('Article saved.');
    } catch (x) {
      err.textContent = x.message;
    } finally {
      b.disabled = false;
    }
  };

  list.onclick = async e => {
    const editBtn = e.target.closest('[data-edit]');
    const toggle = e.target.closest('[data-toggle]');
    const del = e.target.closest('[data-delete]');
    try {
      if (editBtn) return edit(editBtn.dataset.edit);
      if (toggle) {
        await req('/admin/articles/' + encodeURIComponent(toggle.dataset.toggle) + '/publish', {
          method: 'POST',
          headers,
          body: '{}'
        });
        await load();
        notify('Article status updated.');
      }
      if (del) {
        const a = articles.find(x => x.slug === del.dataset.delete);
        if (!a) return;
        await req('/admin/articles/' + encodeURIComponent(a.slug), {
          method: 'DELETE',
          headers
        });
        if (active === a.slug) reset();
        await load();
        notify('Article deleted.');
      }
    } catch (x) {
      notify(x.message);
    }
  };

  document.querySelector('#new-article-button').onclick = reset;
  document.querySelector('#reset-editor-button').onclick = reset;
  document.querySelector('#logout-button').onclick = async () => {
    await req('/admin/logout', { method: 'POST', headers, body: '{}' });
    location.reload();
  };
  f('title').oninput = () => {
    if (!active) {
      f('slug').value = f('title').value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    }
  };
  reset();
  load().catch(e => { list.textContent = e.message; });
})();