(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const title = document.querySelector('h1');
  let classes = [], query = '', problem = '';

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

    return (data.classes || []).map((c) => {
      const name = (c.name || '').trim();
      const folder = (c.folder || '').trim();
      if (!name || !folder) return null;
      const guides = (c.guides || []).filter((g) => (g.file || '').trim()).map((g) => {
        const file = g.file.trim();
        return {
          title: (g.title || file.replace(/\.[^.]+$/, '')).trim(),
          subject: name,
          ext: file.includes('.') ? file.split('.').pop().toUpperCase() : 'FILE',
          name: file,
          href: [folder, file].map(encodeURIComponent).join('/')
        };
      });
      return { name, folder, guides };
    }).filter(Boolean);
  }

  function guideCard(g) {
    const card = el('article', 'guide');
    card.append(el('h3', null, g.title), el('div', 'tag', g.subject + ' · ' + g.ext));
    const acts = el('div', 'acts');
    const open = el('a', 'btn', 'Open');
    open.href = g.href; open.target = '_blank'; open.rel = 'noopener';
    const dl = el('a', 'btn alt', 'Download');
    dl.href = g.href; dl.download = g.name;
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
    return card;
  }

  function render() {
    const folder = decodeURIComponent(location.hash.slice(1));
    const current = classes.find((c) => c.folder === folder);
    const chips = $('chips'), list = $('list'), e = $('empty');
    chips.replaceChildren();
    list.replaceChildren();
    const q = query.trim().toLowerCase();
    let count = 0, emptyMsg = '';

    if (current) {
      title.textContent = current.name;
      const back = el('button', 'chip', '← All classes');
      back.type = 'button';
      back.onclick = () => { query = ''; $('search').value = ''; location.hash = ''; };
      chips.append(back);
      const shown = current.guides.filter((g) => !q || g.title.toLowerCase().includes(q));
      shown.forEach((g) => list.append(guideCard(g)));
      count = shown.length;
      emptyMsg = current.guides.length ? 'No guides match your search.' : 'No study guides in this class yet.';
    } else if (q) {
      title.textContent = 'Search results';
      const shown = classes.flatMap((c) => c.guides).filter((g) => (g.title + ' ' + g.subject).toLowerCase().includes(q));
      shown.forEach((g) => list.append(guideCard(g)));
      count = shown.length;
      emptyMsg = 'No guides match your search.';
    } else {
      title.textContent = 'Study guides';
      classes.forEach((c) => {
        const f = el('button', 'guide folder');
        f.type = 'button';
        f.append(
          el('h3', null, '📁 ' + c.name),
          el('div', 'tag', c.guides.length + (c.guides.length === 1 ? ' guide' : ' guides'))
        );
        f.onclick = () => { location.hash = encodeURIComponent(c.folder); window.scrollTo(0, 0); };
        list.append(f);
      });
      count = classes.length;
      emptyMsg = 'No classes yet.';
    }

    e.hidden = count > 0 && !problem;
    e.textContent = problem || emptyMsg;
  }

  $('search').addEventListener('input', (ev) => { query = ev.target.value; render(); });
  window.addEventListener('hashchange', render);
  load().then((c) => { classes = c; }).catch((err) => { problem = err.message; }).finally(render);
})();
