(() => {
  'use strict';
  const DATA = 'guides.json', DIR = 'guides', MAX = 40 * 1024 * 1024;
  const $ = (id) => document.getElementById(id);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  let guides = [], subject = 'All', query = '';

  // ---- settings / auth ----
  const getRepo = () => localStorage.getItem('sg.repo') || guessRepo();
  const getToken = () => localStorage.getItem('sg.token') || sessionStorage.getItem('sg.token') || '';
  function guessRepo() {
    if (!location.hostname.endsWith('.github.io')) return '';
    const o = location.hostname.split('.')[0], seg = location.pathname.split('/')[1];
    return o + '/' + (seg || o + '.github.io');
  }
  const adminOn = () => !!getToken() && sessionStorage.getItem('sg.admin') === '1';

  let tt;
  function toast(msg, kind = '') {
    const t = $('toast'); t.textContent = msg; t.className = 'toast show ' + kind;
    clearTimeout(tt); if (kind !== 'busy') tt = setTimeout(() => { t.className = 'toast'; }, 5000);
  }
  const fmtSize = (b) => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
  const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const safeName = (n) => n.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'file';
  const toB64 = (buf) => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const strB64 = (s) => toB64(new TextEncoder().encode(s));

  // ---- GitHub API ----
  async function gh(path, opts = {}) {
    const r = await fetch('https://api.github.com/repos/' + getRepo() + '/contents/' + path, {
      ...opts, headers: { Authorization: 'Bearer ' + getToken(), Accept: 'application/vnd.github+json', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) }
    });
    if (!r.ok && r.status !== 404) {
      const m = (await r.json().catch(() => ({}))).message || r.statusText;
      throw new Error(r.status === 401 || r.status === 403 ? 'GitHub refused the token. Check it has Contents: Read and write for this repo. (' + m + ')' : m);
    }
    return r;
  }
  async function updateManifest(change, message) {
    for (let tries = 0; tries < 2; tries++) {
      const r = await gh(DATA), cur = r.status === 404 ? { guides: [] } : null;
      let sha, data = cur;
      if (!cur) { const j = await r.json(); sha = j.sha; data = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\s/g, '')), (c) => c.charCodeAt(0)))); }
      data.guides = change(data.guides || []);
      const put = await gh(DATA, { method: 'PUT', body: JSON.stringify({ message, content: strB64(JSON.stringify(data, null, 2) + '\n'), sha }) });
      if (put.ok) return data.guides;
      if (put.status !== 409) throw new Error('Could not save the guide list.');
    }
    throw new Error('The guide list changed while saving. Try again.');
  }

  // ---- render ----
  function render() {
    const subjects = ['All', ...new Set(guides.map((g) => g.subject).filter(Boolean))].sort((a, b) => a === 'All' ? -1 : b === 'All' ? 1 : a.localeCompare(b));
    if (!subjects.includes(subject)) subject = 'All';
    const chips = $('chips'); chips.replaceChildren();
    if (subjects.length > 2) subjects.forEach((s) => {
      const b = el('button', 'chip', s); b.type = 'button'; b.setAttribute('aria-pressed', s === subject);
      b.onclick = () => { subject = s; render(); }; chips.append(b);
    });
    $('subjects').replaceChildren(...subjects.slice(1).map((s) => { const o = el('option'); o.value = s; return o; }));

    const q = query.trim().toLowerCase();
    const shown = guides.filter((g) => (subject === 'All' || g.subject === subject) &&
      (!q || [g.title, g.subject, g.description].join(' ').toLowerCase().includes(q)));
    const list = $('list'); list.replaceChildren();
    shown.forEach((g) => {
      const href = encodeURI(g.file), card = el('article', 'guide');
      const ext = (g.name || g.file).split('.').pop().toUpperCase();
      card.append(el('h3', null, g.title), el('div', 'tag', [g.subject, ext, fmtSize(g.size), fmtDate(g.date)].filter(Boolean).join(' · ')));
      if (g.description) card.append(el('p', null, g.description));
      const acts = el('div', 'acts');
      const dl = el('a', 'btn small', 'Download'); dl.href = href; dl.download = g.name || ''; acts.append(dl);
      const cp = el('button', 'btn alt small', 'Copy link'); cp.type = 'button';
      cp.onclick = async () => { try { await navigator.clipboard.writeText(new URL(href, location.href).href); toast('Link copied'); } catch { toast('Could not copy the link', 'error'); } };
      acts.append(cp);
      if (adminOn()) {
        const del = el('button', 'btn alt small', 'Delete'); del.type = 'button'; del.onclick = () => remove(g); acts.append(del);
      }
      card.append(acts); list.append(card);
    });
    const e = $('empty');
    e.hidden = shown.length > 0;
    e.textContent = guides.length ? 'No guides match your search.' : 'No study guides yet.' + (adminOn() ? ' Click Upload guide to add the first one.' : '');
    $('adminTools').hidden = !adminOn();
    $('adminBtn').textContent = adminOn() ? 'Exit admin' : 'Admin';
  }

  // ---- actions ----
  async function remove(g) {
    if (!confirm('Delete "' + g.title + '"? This removes the file from the repo.')) return;
    try {
      toast('Deleting…', 'busy');
      const r = await gh(g.file);
      if (r.ok) await gh(g.file, { method: 'DELETE', body: JSON.stringify({ message: 'Delete guide: ' + g.title, sha: (await r.json()).sha }) });
      guides = await updateManifest((l) => l.filter((x) => x.id !== g.id), 'Remove guide: ' + g.title);
      render(); toast('Deleted');
    } catch (err) { toast(err.message, 'error'); }
  }

  $('uploadForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = $('gFile').files[0], err = $('uploadErr'); err.textContent = '';
    if (!f) return;
    if (f.size > MAX) { err.textContent = 'That file is ' + fmtSize(f.size) + '. The limit is 40 MB.'; return; }
    const btn = $('uploadSave'); btn.disabled = true; btn.textContent = 'Uploading…';
    try {
      const id = Date.now().toString(36), path = DIR + '/' + id + '-' + safeName(f.name);
      const title = $('gTitle').value.trim();
      const up = await gh(path, { method: 'PUT', body: JSON.stringify({ message: 'Add guide: ' + title, content: toB64(await f.arrayBuffer()) }) });
      if (!up.ok) throw new Error('Could not upload the file.');
      const entry = { id, title, subject: $('gSubject').value.trim(), description: $('gDesc').value.trim(), file: path, name: f.name, size: f.size, date: new Date().toISOString() };
      guides = await updateManifest((l) => [entry, ...l], 'Add guide: ' + title);
      $('uploadDlg').close(); $('uploadForm').reset(); render();
      toast('Uploaded. Visitors see it in about a minute, once GitHub Pages redeploys.');
    } catch (e2) { err.textContent = e2.message; }
    btn.disabled = false; btn.textContent = 'Upload';
  });

  $('settingsForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const repo = $('repo').value.trim(), token = $('token').value.trim(), err = $('settingsErr');
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { err.textContent = 'Enter the repo as username/repo-name.'; return; }
    if (!token) { err.textContent = 'Paste your GitHub token.'; return; }
    localStorage.setItem('sg.repo', repo);
    (($('remember').checked ? localStorage : sessionStorage)).setItem('sg.token', token);
    sessionStorage.setItem('sg.admin', '1');
    $('settingsDlg').close(); render(); toast('Admin mode on');
  });
  $('forget').onclick = () => { localStorage.removeItem('sg.token'); sessionStorage.removeItem('sg.token'); sessionStorage.removeItem('sg.admin'); $('settingsDlg').close(); render(); toast('Signed out'); };
  const openSettings = () => { $('repo').value = getRepo(); $('token').value = ''; $('settingsErr').textContent = ''; $('settingsDlg').showModal(); };
  $('settingsBtn').onclick = openSettings;
  $('uploadBtn').onclick = () => { $('uploadErr').textContent = ''; $('uploadDlg').showModal(); };
  $('adminBtn').onclick = () => {
    if (adminOn()) { sessionStorage.removeItem('sg.admin'); render(); }
    else if (getToken()) { sessionStorage.setItem('sg.admin', '1'); render(); }
    else openSettings();
  };
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
  $('search').addEventListener('input', (e) => { query = e.target.value; render(); });

  fetch(DATA, { cache: 'no-cache' }).then((r) => r.json()).then((d) => { guides = d.guides || []; }).catch(() => {}).finally(render);
})();
