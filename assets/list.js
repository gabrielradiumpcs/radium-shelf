/* Collections: instant chip filters on one page (no reload, no animation), state in the URL. Also workstations and search results. */
(function () {
  'use strict';
  var RD = window.RD, $ = RD.$, page = document.body.dataset.page;
  function params() { var o = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { if (!kv) return; var a = kv.split('='); o[a[0]] = decodeURIComponent((a[1] || '').replace(/\+/g, ' ')); }); return o; }
  function save(st) { var q = Object.keys(st).filter(function (k) { return st[k]; }).map(function (k) { return k + '=' + encodeURIComponent(st[k]); }).join('&'); history.replaceState(null, '', location.pathname + (q ? '?' + q : '')); }
  function plural(n, a, b) { return n + ' ' + (n === 1 ? a : b); }

  var CFG = {
    'gaming-pcs': {
      pool: function () { return RD.pcs; }, noun: ['PC', 'PCs'],
      groups: [
        { k: 'budget', label: 'Budget', o: [['lt15', 'Under $1,500', function (p) { return p.price < 1500; }], ['mid', '$1,500 to $2,500', function (p) { return p.price >= 1500 && p.price <= 2500; }], ['hi', '$2,500 and up', function (p) { return p.price > 2500; }]] },
        { k: 'screen', label: 'Screen', o: [['1080', '1080p', function (p) { return RD.screen(p) === 1080; }], ['1440', '1440p', function (p) { return RD.screen(p) === 1440; }], ['4k', '4K', function (p) { return RD.screen(p) === 2160; }]] },
        { k: 'ship', label: '', o: [['rts', 'Ready to ship', function (p) { return p.ship === 'rts'; }]] }
      ]
    },
    accessories: {
      pool: function () { return RD.gear; }, noun: ['product', 'products'],
      groups: [
        { k: 'cat', label: 'Type', o: [['kb', 'Keyboards', function (p) { return p.cat === 'kb'; }], ['mouse', 'Mice', function (p) { return p.cat === 'mouse'; }], ['mon', 'Monitors', function (p) { return p.cat === 'mon'; }], ['head', 'Headsets', function (p) { return p.cat === 'head'; }]] },
        { k: 'budget', label: 'Budget', o: [['lt100', 'Under $100', function (p) { return p.price < 100; }], ['mid', '$100 to $250', function (p) { return p.price >= 100 && p.price <= 250; }], ['hi', '$250 and up', function (p) { return p.price > 250; }]] }
      ]
    }
  };

  function collection(c) {
    var st = params(), bar = $('#bar'), grid = $('#grid'), ct = $('#ct'), none = $('#none'), qin = $('#qin'), clr = $('#clr');
    $('#qf button').innerHTML = RD.ic('search');
    st.q = st.q || '';
    qin.value = st.q;
    c.groups.forEach(function (g) { if (g.o.every(function (o) { return o[0] !== st[g.k]; })) st[g.k] = ''; });
    bar.innerHTML = c.groups.map(function (g) {
      return (g.label ? '<span class="gl">' + g.label + '</span>' : '') + g.o.map(function (o) { return '<button class="chip" type="button" data-g="' + g.k + '" data-v="' + o[0] + '" aria-pressed="false">' + o[1] + '</button>'; }).join('');
    }).join('');
    function run() {
      var pool = c.pool(), toks = [];
      c.groups.forEach(function (g) { var o = g.o.filter(function (x) { return x[0] === st[g.k]; })[0]; if (o) pool = pool.filter(o[2]); });
      if (st.q.trim()) {
        var r = RD.search(st.q, pool); toks = r.toks;
        pool = r.loose ? [] : r.items.map(function (x) { return x.p; });
      } else pool = pool.slice().sort(function (a, b) { return a.price - b.price; });
      RD.$$('[data-g]', bar).forEach(function (b) { b.setAttribute('aria-pressed', st[b.dataset.g] === b.dataset.v ? 'true' : 'false'); });
      clr.hidden = !Object.keys(st).some(function (k) { return st[k]; });
      ct.textContent = plural(pool.length, c.noun[0], c.noun[1]);
      grid.innerHTML = pool.map(function (p) { return RD.card(p, toks); }).join('');
      grid.hidden = !pool.length;
      if (!pool.length) {
        var rm = c.groups.map(function (g) { var o = g.o.filter(function (x) { return x[0] === st[g.k]; })[0]; return o ? '<button class="chip" type="button" data-rm="' + g.k + '">Remove ' + o[1] + '</button>' : ''; }).join('') + (st.q ? '<button class="chip" type="button" data-rm="q">Remove “' + RD.esc(st.q) + '”</button>' : '');
        none.innerHTML = '<div class="none"><p>No ' + c.noun[1] + ' match all of these.</p><div class="chips">' + rm + '</div><button class="btn" type="button" data-clr="1">Clear all</button></div>';
      } else none.innerHTML = '';
      save(st);
    }
    function clearAll() { Object.keys(st).forEach(function (k) { st[k] = ''; }); qin.value = ''; run(); }
    bar.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (!b) return; st[b.dataset.g] = st[b.dataset.g] === b.dataset.v ? '' : b.dataset.v; run(); });
    none.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.clr) { clearAll(); return; } st[b.dataset.rm] = ''; if (b.dataset.rm === 'q') qin.value = ''; run(); });
    clr.onclick = clearAll;
    qin.addEventListener('input', function () { st.q = qin.value; run(); });
    run();
  }

  function workstations() {
    var uses = ['office', 'cad', 'ai', 'video'], h = '';
    $('#ct').textContent = plural(RD.ws.length, 'workstation', 'workstations') + ', by use';
    $('#bar').innerHTML = uses.map(function (u) { return '<a class="chip" href="#u-' + u + '">' + RD.USE[u] + '</a>'; }).join('');
    uses.forEach(function (u) {
      var list = RD.ws.filter(function (p) { return p.use === u; }).sort(function (a, b) { return a.price - b.price; });
      h += RD.shelf('u-' + u, RD.USE[u], list, '', RD.D.uses[u].apps);
    });
    $('#shelves').innerHTML = h;
    RD.wireShelves();
  }

  function searchPage() {
    var q = params().q || '', box = $('#sres');
    $('#sh1').textContent = q ? '“' + q + '”' : 'Search';
    var r = RD.search(q), pcs = r.items.filter(function (x) { return !RD.isGear(x.p); }), gr = r.items.filter(function (x) { return RD.isGear(x.p); });
    $('#ct').textContent = r.items.length ? plural(r.items.length, 'result', 'results') + (r.loose ? ', closest matches' : '') : '';
    var h = '';
    if (r.miss.length && r.items.length) h += '<p class="ct" style="margin:0 0 12px;font-size:17px">No match for “' + RD.esc(r.miss.join(' ')) + '”. Showing the rest.</p>';
    function grp(t, l) { return l.length ? '<h2 style="font-size:24px;margin:8px 0 12px">' + t + '</h2><div class="grid" style="margin-bottom:24px">' + l.map(function (x) { return RD.card(x.p, r.toks, x.why); }).join('') + '</div>' : ''; }
    h += grp('PCs', pcs) + grp('Accessories', gr);
    if (!r.items.length) h = '<div class="none"><p>Nothing for “' + RD.esc(q) + '”. Try:</p><div class="chips">' + RD.chipsHtml(['Small PC', 'White PC', '4K gaming', 'Keyboards', 'Monitors']) + '</div><a class="btn" href="gaming-pcs.html">All gaming PCs</a></div>';
    box.innerHTML = h;
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (b) location.href = 'search.html?q=' + encodeURIComponent(b.dataset.s); });
  }

  RD.ready(function () {
    if (CFG[page]) collection(CFG[page]);
    else if (page === 'workstations') workstations();
    else if (page === 'search') searchPage();
  });
})();
