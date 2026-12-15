(() => {
  'use strict';
  const REPO = '';            // leave empty on GitHub Pages; set to 'username/repo' to test elsewhere
  const DIR = 'guides';
  const $ = (id) => document.getElementById(id);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  let guides = [], subject = 'All', query = '', problem = '';

  function repoName() {
    if (REPO) return REPO;
    if (!location.hostname.endsWith('.github.io')) return '';
    const o = location.hostname.split('.')[0], seg = location.pathname.split('/')[1];
    return o + '/' + (seg || o + '.github.io');
  }
  const fmtSize = (b) => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
  let tt;
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.className = 'toast show'; clearTimeout(tt); tt = setTimeout(() => { t.className = 'toast'; }, 3000); }

  async function load() {
    const repo = repoName();
    if (!repo) throw new Error('Open this site from its GitHub Pages address to see the guides.');
    const key = 'sg.tree.' + repo, cached = JSON.parse(sessionStorage.getItem(key) || 'null');
    let tree;
    if (cached && Date.now() - cached.t < 120000) tree = cached.tree;
    else {
      const r = await fetch('https://api.github.com/repos/' + repo + '/git/trees/HEAD?recursive=1');
      if (r.status === 403 || r.status === 429) throw new Error('GitHub is limiting requests right now. Try again in a few minutes.');
      if (!r.ok) throw new Error('Could not load the guide list from GitHub.');
      tree = (await r.json()).tree;
      sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), tree }));
    }
    return tree.filter((x) => x.type === 'blob' && x.path.startsWith(DIR + '/')).map((x) => {
      const parts = x.path.split('/').slice(1), file = parts.pop();
      return { file, parts, size: x.size || 0 };
    }).filter((g) => !g.file.startsWith('.') && !/^readme/i.test(g.file)).map((g) => ({
      title: g.file.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || g.file,
      subject: g.parts.join(' / ') || 'General',
      ext: (g.file.includes('.') ? g.file.split('.').pop() : 'file').toUpperCase(),
      size: g.size, name: g.file,
      href: [DIR, ...g.parts, g.file].map(encodeURIComponent).join('/')
    })).sort((a, b) => a.subject.localeCompare(b.subject) || a.title.localeCompare(b.title, undefined, { numeric: true }));
  }

  function render() {
    const subjects = ['All', ...new Set(guides.map((g) => g.subject))];
    if (!subjects.includes(subject)) subject = 'All';
    const chips = $('chips'); chips.replaceChildren();
    if (subjects.length > 2) subjects.forEach((s) => {
      const b = el('button', 'chip', s); b.type = 'button'; b.setAttribute('aria-pressed', s === subject);
      b.onclick = () => { subject = s; render(); }; chips.append(b);
    });
    const q = query.trim().toLowerCase();
    const shown = guides.filter((g) => (subject === 'All' || g.subject === subject) && (!q || (g.title + ' ' + g.subject).toLowerCase().includes(q)));
    const list = $('list'); list.replaceChildren();
    shown.forEach((g) => {
      const card = el('article', 'guide');
      card.append(el('h3', null, g.title), el('div', 'tag', [g.subject, g.ext, fmtSize(g.size)].join(' · ')));
      const acts = el('div', 'acts');
      const dl = el('a', 'btn', 'Download'); dl.href = g.href; dl.download = g.name;
      const cp = el('button', 'btn alt', 'Copy link'); cp.type = 'button';
      cp.onclick = async () => { try { await navigator.clipboard.writeText(new URL(g.href, location.href).href); toast('Link copied'); } catch { toast('Could not copy the link'); } };
      acts.append(dl, cp); card.append(acts); list.append(card);
    });
    const e = $('empty');
    e.hidden = shown.length > 0 && !problem;
    e.textContent = problem || (guides.length ? 'No guides match your search.' : 'No study guides yet.');
  }
  $('search').addEventListener('input', (e) => { query = e.target.value; render(); });
  load().then((g) => { guides = g; }).catch((e) => { problem = e.message; }).finally(render);
})();
