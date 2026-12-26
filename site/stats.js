(() => {
  const el = id => document.getElementById(id);
  const node = (tag, text) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const valid = id => typeof id === 'string' && /^[0-9a-f]{12}$/.test(id);
  const id = new URLSearchParams(location.search).get('id');
  const count = n => Number.isSafeInteger(n) && n >= 0;
  const fmt = n => count(n) ? n.toLocaleString('en-US') : '–';
  const index = (n, labels) => count(n) && n < labels.length;
  const artImage = i => {
    const image = node('img');
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = '/art/' + i + '.webp';
    return image;
  };
  function line(parent, label, ...values) {
    const tr = node('tr'), th = node('th');
    th.scope = 'row';
    th.append(label);
    tr.append(th, ...values.map(value => node('td', value)));
    parent.append(tr);
    return tr;
  }
  function totals(s) {
    const score = el('score');
    score.replaceChildren();
    function meter(title, value, note) {
      const item = node('div'), dd = node('dd', value);
      dd.append(node('small', note));
      item.append(node('dt', title), dd);
      score.append(item);
    }
    meter('Share rate', s.players ? (100*s.verifiedShareRate).toFixed(1)+'%' : '—',
      fmt(s.verifiedPlayers) + ' of ' + fmt(s.players) + ' players');
    meter('Verified posts', fmt(s.verifiedPosts), 'Public posts on X');
    meter('Link visits', fmt(s.visits), fmt(s.verifiedVisits) + ' via verified links');
    meter('Remixes', fmt(s.remixes), fmt(s.verifiedRemixes) + ' via verified links');
    el('funnel').textContent = [fmt(s.draftLinks)+' X drafts', fmt(s.reportedLinks)+' self-reports',
      fmt(s.copyLinks)+' copied links', fmt(s.visitors)+' distinct visitors'].join('   ·   ');
    el('totals').hidden = false;
  }
  let artStart = 0;
  function rankings(rows) {
    if (!Array.isArray(rows) || rows.length > ART.length*STYLE.length) throw Error();
    const make = (label,i) => ({i,label,n:0,posts:0});
    const scenes = ART.map(make), styles = STYLE.map(make);
    for (const r of rows) {
      if (!index(r.art, ART) || !index(r.style, STYLE) ||
          ![r.shows,r.drafts,r.reported,r.verified,r.visits,r.remixes].every(count)) throw Error();
      for (const entry of [scenes[r.art],styles[r.style]]) {
        entry.n += r.shows;
        entry.posts += r.verified;
      }
    }
    const weights = taste(rows);
    [...scenes,...styles].forEach((entry,i) => entry.w = weights[i]);
    for (const entries of [scenes,styles]) entries.sort((a,b) => +(b.n>0) - +(a.n>0) || b.w-a.w || b.n-a.n);
    function render(group,entries,start,end) {
      const table = el(group);
      table.replaceChildren();
      for (const entry of entries.slice(start,end)) {
        const { i,label,n,posts,w } = entry;
        const best = entry === entries[0] && n && w>1 && w.toFixed(2) !== entries[1].w.toFixed(2);
        const cell = node('span'), name = node('span', label[0].toUpperCase()+label.slice(1));
        if (best) name.prepend(node('strong','Leader'));
        cell.className = 'label';
        if (group === 'art') cell.append(artImage(i));
        cell.append(name);
        const tr = line(table,cell,fmt(n),fmt(posts),w.toFixed(2)+'×');
        if (best) tr.className = 'leader';
      }
    }
    const pageSize = 12;
    function page(start) {
      const end = Math.min(start+pageSize,scenes.length);
      artStart = start;
      render('art',scenes,start,end);
      el('prevArt').disabled = start === 0;
      el('nextArt').disabled = end === scenes.length;
      el('artPage').textContent = (start+1)+'–'+end+' of '+scenes.length;
    }
    el('prevArt').onclick = () => page(Math.max(0,artStart-pageSize));
    el('nextArt').onclick = () => page(artStart+pageSize);
    page(artStart);
    render('style',styles,0,styles.length);
    el('learning').hidden = false;
  }
  function links(data) {
    const shares = data.shares.filter(s => valid(s.id));
    const state = s => s.verified ? 'Verified' : s.reported ? 'Self-reported' : s.draft ? 'Draft' : 'Copied';
    const name = s => index(s.art, ART) && index(s.style, STYLE) ? ART[s.art] + ' · ' + STYLE[s.style] : '';
    if (id !== null) {
      const box = el('single'), s = shares.find(item => item.id === id);
      box.replaceChildren();
      if (!s) box.textContent = 'No stats found for this link.';
      else {
        if (index(s.art, ART)) box.append(artImage(s.art));
        const details = node('div');
        details.append(node('b', name(s) || 'Link ' + id), node('p', state(s) + ' · ' +
          fmt(s.visitors)+' visits · '+fmt(s.remixes)+' remixes'));
        box.append(details);
      }
      el('selection').hidden = false;
      return;
    }
    const table = el('shares'), more = el('more');
    table.replaceChildren();
    let next = 0;
    function add(end) {
      for (const s of shares.slice(next,end)) {
        const label = node('span'), link = node('a', s.id);
        link.href = '/stats?id=' + s.id;
        label.append(link,node('small',name(s)));
        line(table,label,state(s),fmt(s.visitors),fmt(s.remixes));
      }
      next = end;
      more.hidden = end >= shares.length;
    }
    add(10);
    more.onclick = () => add(shares.length);
    el('links').hidden = !shares.length;
    el('empty').hidden = !!shares.length;
    el('recent').hidden = false;
  }
  async function load(url) {
    const response = await fetch(url,{cache:'no-store', signal:AbortSignal.timeout(10000)});
    if (!response.ok) throw Error();
    const data = await response.json();
    if (!data.ok) throw Error();
    return data;
  }
  async function refresh() {
    el('refresh').disabled = true;
    el('status').textContent = 'Loading stats…';
    const results = await Promise.allSettled([
      load('/api/stats' + (valid(id) ? '?id=' + id : '')).then(s => { totals(s); links(s); }),
      load('/api/taste').then(t => rankings(t.rows))
    ]);
    const failed = results.filter(r => r.status === 'rejected').length;
    el('status').textContent = failed ? (failed === 2 ? 'Stats unavailable. Try refreshing.' : 'Some stats could not be updated.') :
      'Updated ' + new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
    el('refresh').disabled = false;
  }
  el('refresh').onclick = refresh;
  refresh();
})();
