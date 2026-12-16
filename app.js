(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  let guides = [], subject = 'All', query = '', problem = '';

  let tt;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.className = 'toast show';
    clearTimeout(tt);
    tt = setTimeout(() => { t.className = 'toast'; }, 3000);
  }

  async function load() {
    const r = await fetch('guides.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error('Could not load guides.json.');
    let data;
    try { data = await r.json(); }
    catch { throw new Error('guides.json has a typo. Check for a missing or extra comma.'); }

    const out = [];
    (data.classes || []).forEach((c) => {
      const name = (c.name || '').trim();
      const folder = (c.folder || '').trim();
      if (!name || !folder) return;
      (c.guides || []).forEach((g) => {
        const file = (g.file || '').trim();
        if (!file) return;
        out.push({
          title: (g.title || file.replace(/\.[^.]+$/, '')).trim(),
          subject: name,
          ext: file.includes('.') ? file.split('.').pop().toUpperCase() : 'FILE',
          name: file,
          href: [folder, file].map(encodeURIComponent).join('/')
        });
      });
    });
    return out;
  }

  function render() {
    const subjects = ['All', ...new Set(guides.map((g) => g.subject))];
    if (!subjects.includes(subject)) subject = 'All';

    const chips = $('chips');
    chips.replaceChildren();
    if (subjects.length > 2) {
      subjects.forEach((s) => {
        const b = el('button', 'chip', s);
        b.type = 'button';
        b.setAttribute('aria-pressed', s === subject);
        b.onclick = () => { subject = s; render(); };
        chips.append(b);
      });
    }

    const q = query.trim().toLowerCase();
    const shown = guides.filter((g) =>
      (subject === 'All' || g.subject === subject) &&
      (!q || (g.title + ' ' + g.subject).toLowerCase().includes(q))
    );

    const list = $('list');
    list.replaceChildren();
    shown.forEach((g) => {
      const card = el('article', 'guide');
      card.append(el('h3', null, g.title), el('div', 'tag', g.subject + ' · ' + g.ext));
      const acts = el('div', 'acts');
      const open = el('a', 'btn', 'Open');
      open.href = g.href;
      open.target = '_blank';
      open.rel = 'noopener';
      const dl = el('a', 'btn alt', 'Download');
      dl.href = g.href;
      dl.download = g.name;
      const cp = el('button', 'btn alt', 'Copy link');
      cp.type = 'button';
      cp.onclick = async () => {
        try {
          await navigator.clipboard.writeText(new URL(g.href, location.href).href);
          toast('Link copied');
        } catch { toast('Could not copy the link'); }
      };
      acts.append(open, dl, cp);
      card.append(acts);
      list.append(card);
    });

    const e = $('empty');
    e.hidden = shown.length > 0 && !problem;
    e.textContent = problem || (guides.length ? 'No guides match your search.' : 'No study guides yet.');
  }

  $('search').addEventListener('input', (e) => { query = e.target.value; render(); });
  load().then((g) => { guides = g; }).catch((e) => { problem = e.message; }).finally(render);
})();
