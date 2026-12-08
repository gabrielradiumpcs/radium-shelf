/* Shelf search: plain words in, products out. Rules per word, price phrases, typo repair, never a dead end. */
(function () {
  'use strict';
  var RD = window.RD, D = RD.D;
  var STOP = /^(the|a|an|for|with|and|or|of|in|on|to|my|me|i|want|need|looking|buy|get|some|good|pc|pcs|computer|computers|desktop|tower|rig|please|best|new|nice)$/;
  var SMALL_CASES = /(NR200|DLM 22|AP202|Kudan|Terra|Mini-ITX)/i;
  var GAMES = { fortnite: 'fn', fn: 'fn', cs2: 'cs2', csgo: 'cs2', counterstrike: 'cs2', counter: 'cs2', marvel: 'mr', rivals: 'mr', battlefield: 'bf6', bf6: 'bf6', bf: 'bf6' };
  var GAMES_NAMES = { fn: 'Fortnite', cs2: 'CS2', mr: 'Marvel Rivals', bf6: 'Battlefield 6' };
  var OTHER_GAMES = /^(valorant|apex|minecraft|gta|roblox|warzone|cod|overwatch|lol|dota|rust|elden|cyberpunk|helldivers|starfield|esports|games|game|gaming|fps|steam|ps5|console)$/;
  var CATS = { kb: /^(keyboard|keyboards|kb|keeb|keebs|keys|mechanical)$/, mouse: /^(mouse|mice)$/, mon: /^(monitor|monitors|display|displays|screen|screens)$/, head: /^(headset|headsets|headphone|headphones|earbud|earbuds|earphones|iem|iems|audio|mic)$/ };
  var CATN = { kb: 'Keyboards', mouse: 'Mice', mon: 'Monitors', head: 'Headsets' };
  var PCT = /^(workstation|workstations|work)$/;
  var USES = { office: /^(office|student|study|school|everyday|home|business|word|excel|teams)$/, cad: /^(cad|engineering|engineer|solidworks|autocad|revit|architect|architecture|drafting)$/, ai: /^(ai|ml|data|python|pytorch|matlab|llm|machine|science)$/, video: /^(video|editing|edit|editor|premiere|resolve|davinci|blender|3d|render|rendering|creator|creative|photo|photoshop|animation)$/ };

  function words(s) { return String(s).toLowerCase().replace(/[^a-z0-9.]+/g, ' ').trim().split(' ').filter(Boolean); }
  var vocab = {};
  function hay(p) {
    if (p._h) return p._h;
    var t = [p.name, p.short, p.brand, p.gpu, p.cpu, p.cs, p.spec, p.ram ? p.ram + 'gb' : '', p.ramType, p.sto ? p.sto + 'tb' : '', RD.label(p), p.use ? RD.USE[p.use] + ' ' + (D.uses[p.use] || {}).apps : '', p.type ? '' : 'gaming'].join(' ');
    p._w = words(t); p._c = p._w.join('');
    p._w.forEach(function (w) { if (w.length > 3) vocab[w] = 1; });
    return (p._h = t.toLowerCase());
  }
  function wordHit(p, t) {
    hay(p);
    if (t.length >= 4 && p._c.indexOf(t) > -1) return true;
    for (var i = 0; i < p._w.length; i++) if (p._w[i].indexOf(t) === 0) return true;
    return false;
  }
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    var m = [], i, j;
    for (i = 0; i <= a.length; i++) { m[i] = [i]; }
    for (j = 1; j <= b.length; j++) m[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  }
  var KNOWN = 'keyboard keyboards mouse mice monitor monitors headset headsets headphones small white black wireless wired mechanical streaming fortnite workstation workstations gaming cheap compact monitor magnetic ultralight curved ultrawide nvidia radeon ryzen intel office editing premiere blender'.split(' ');
  function fix(t) {
    if (t.length < 4) return t;
    var best = null, bd = 9;
    KNOWN.concat(Object.keys(vocab)).forEach(function (w) { var d = lev(t, w); if (d < bd) { bd = d; best = w; } });
    return bd <= (t.length >= 7 ? 2 : 1) ? best : t;
  }

  /* a rule returns {test: p -> reason ('' = pass without a reason) or false, sort?: 'price'} or null */
  function rule(t) {
    var m, c;
    if (/^(small|mini|itx|sff|compact|tiny|little|portable|shoebox)$/.test(t)) return { test: function (p) { return !RD.isGear(p) && SMALL_CASES.test(p.cs) ? 'Small case' : false; } };
    if (/^(white|light)$/.test(t)) return { test: function (p) { return RD.isGear(p) ? /white/i.test(p.name) && 'White' : (/white|light/i.test(p.cs + ' ' + p.name) ? 'White case' : false); } };
    if (t === 'black') return { test: function (p) { return /black|dark/i.test((RD.isGear(p) ? p.name : p.cs + ' ' + p.name)) ? 'Black' : false; } };
    if (/^(cheap|cheapest|affordable|lowest|inexpensive|bargain|value|budget|entry)$/.test(t)) return { sort: 'price', test: function () { return 'Lowest price first'; } };
    if (/^(ready|rts|stock|instock|now|today|asap|quick|quickest|fastest|fast|shipping|ship|dispatch|delivery|available)$/.test(t)) return { test: function (p) { return RD.isGear(p) ? (p.ship === 'acc' ? 'Ships in 1 to 3 days' : false) : p.ship === 'rts' ? 'Ready to ship' : false; } };
    if (/^(4k|uhd|2160|2160p)$/.test(t)) return { test: function (p) { return RD.isGear(p) ? (/4K|5K/.test(p.spec) ? p.spec : false) : (RD.screen(p) === 2160 ? '4K gaming' : false); } };
    if (/^(1440|1440p|qhd|wqhd|2k)$/.test(t)) return { test: function (p) { return RD.isGear(p) ? (/1440p/.test(p.spec) ? p.spec : false) : (RD.screen(p) >= 1440 ? RD.label(p) : false); } };
    if (/^(1080|1080p|fhd|fullhd)$/.test(t)) return { test: function (p) { return RD.isGear(p) ? (/1080p/.test(p.spec) ? p.spec : false) : (RD.screen(p) === 1080 ? RD.label(p) : false); } };
    if (/^(stream|streaming|streamer|twitch|youtube|obs|record|recording)$/.test(t)) return { test: function (p) { return !RD.isGear(p) && !RD.isWs(p) && RD.screen(p) >= 1440 ? RD.label(p) : false; } };
    if (/^(nvidia|geforce|rtx)$/.test(t)) return { test: function (p) { return !RD.isGear(p) && /RTX/.test(p.gpu) ? p.gpu : false; } };
    if (/^(amd|radeon|rx)$/.test(t)) return { test: function (p) { return !RD.isGear(p) && /RX|Radeon|Ryzen/.test(p.gpu + p.cpu) ? (/RX|Radeon/.test(p.gpu) ? p.gpu : 'AMD Ryzen processor') : false; } };
    if (t === 'intel') return { test: function (p) { return !RD.isGear(p) && /Core Ultra/.test(p.cpu) ? 'Intel processor' : false; } };
    if (GAMES[t]) { var k = GAMES[t]; return { test: function (p) { if (RD.isGear(p) || RD.isWs(p)) return false; var s = RD.screen(p), i = s === 2160 ? 1 : s === 1440 ? 1 : 0; return p.fps[k][i] + ' fps in ' + GAMES_NAMES[k] + ' at ' + (i ? '1440p' : '1080p') + ', estimated'; } }; }
    if (OTHER_GAMES.test(t)) return { test: function (p) { return !RD.isGear(p) && !RD.isWs(p) ? RD.label(p) : false; } };
    for (c in CATS) if (CATS[c].test(t)) return (function (c) { return { cat: c, test: function (p) { return RD.isGear(p) && p.cat === c ? CATN[c] : false; } }; })(c);
    if (/^(gear|accessories|accessory|peripherals)$/.test(t)) return { test: function (p) { return RD.isGear(p) ? 'Accessories' : false; } };
    if (PCT.test(t)) return { test: function (p) { return RD.isWs(p) ? 'Workstation' : false; } };
    for (c in USES) if (USES[c].test(t)) return (function (c) { return { test: function (p) { return RD.isWs(p) && p.use === c ? RD.USE[c] : false; } }; })(c);
    return null;
  }

  /* run a query over a pool (default everything). Returns {items:[{p,why,sc}], toks, note, miss, loose} */
  RD.search = function (q, pool) {
    pool = pool || RD.all;
    var raw = String(q || '').toLowerCase(), min = null, max = null, m;
    raw = raw.replace(/(under|below|less than|max|up to|cheaper than|<)\s*\$?\s*([\d,.]+)\s*(k)?/g, function (_, a, n, k) { max = parseFloat(n.replace(/,/g, '')) * (k ? 1000 : 1); return ' '; });
    raw = raw.replace(/(over|above|more than|at least|from|>)\s*\$?\s*([\d,.]+)\s*(k)?/g, function (_, a, n, k) { min = parseFloat(n.replace(/,/g, '')) * (k ? 1000 : 1); return ' '; });
    raw = raw.replace(/\$\s*([\d,]{3,})/g, function (_, n) { max = max || parseFloat(n.replace(/,/g, '')); return ' '; });
    var toks = words(raw).filter(function (t) { return !STOP.test(t); });
    var out = { items: [], toks: [], note: '', miss: [], loose: false, sort: false };
    var rs = [], plain = [];
    toks.forEach(function (t) {
      var r = rule(t);
      if (!r && !pool.some(function (p) { return wordHit(p, t); })) { var f = fix(t); if (f !== t) { t = f; r = rule(t); } }
      if (r) { r.t = t; rs.push(r); if (r.sort) out.sort = true; }
      else if (pool.some(function (p) { return wordHit(p, t); })) plain.push(t);
      else out.miss.push(t);
      out.toks.push(t);
    });
    var price = max != null || min != null;
    if (max != null) out.note = 'Under ' + RD.fmt(max); if (min != null) out.note = 'Over ' + RD.fmt(min);
    var score = function (p) {
      var why = [], n = 0, need = rs.length + plain.length, ok = 0;
      if (max != null && p.price > max) return null;
      if (min != null && p.price < min) return null;
      rs.forEach(function (r) { var x = r.test(p); if (x !== false && x != null && x !== undefined) { ok++; if (x && why.indexOf(x) < 0) why.push(x); } });
      plain.forEach(function (t) { if (wordHit(p, t)) { ok++; n += 2; } });
      return { p: p, why: why.slice(0, 2).join(' · '), ok: ok, need: need, sc: ok * 10 + n };
    };
    var all = pool.map(score).filter(Boolean);
    var need = rs.length + plain.length;
    var strict = all.filter(function (x) { return x.ok === need; });
    if (!strict.length && need > 1) { var top = Math.max.apply(null, all.map(function (x) { return x.ok; }).concat([0])); strict = top > 0 ? all.filter(function (x) { return x.ok === top; }) : []; out.loose = strict.length > 0; }
    if (!strict.length && need === 0 && price) { strict = all; }
    if (need === 0 && !price) strict = [];
    strict.sort(function (a, b) { return out.sort ? a.p.price - b.p.price : need === 0 ? b.p.price - a.p.price : (b.sc - a.sc || a.p.price - b.p.price); });
    out.items = strict;
    return out;
  };

  /* ---------- the search box ---------- */
  var POP = ['Small PC', 'White PC', 'Under $1,500', '4K gaming', 'Keyboards', 'Monitors'];
  function chipsHtml(list) { return list.map(function (c) { return '<button class="chip" type="button" data-s="' + RD.esc(c) + '">' + RD.esc(c) + '</button>'; }).join(''); }
  RD.chipsHtml = chipsHtml;
  RD.sugg = function (miss) {
    return '<p class="sn">' + (miss ? 'Nothing for “' + RD.esc(miss) + '”. Try:' : 'Try:') + '</p><div class="sa">' + chipsHtml(['Small PC', 'White PC', '4K gaming']) + '</div>';
  };
  function rowHtml(x, toks) {
    var p = x.p, sub = x.why || RD.label(p);
    return '<a class="rw" role="option" href="pc.html?id=' + encodeURIComponent(p.id) + '"><span class="th">' + RD.img(p, 140, 0, { alt: '', eager: true }) + '</span><span><b>' + RD.hl(RD.title(p), toks) + '</b><small>' + RD.hl(sub, toks) + (RD.isGear(p) ? '' : ' · ' + RD.hl(p.gpu, toks)) + '</small></span><span class="pp">' + RD.fmt(p.price) + '</span></a>';
  }
  RD.panelHtml = function (q) {
    q = q.trim();
    if (!q) return '<p class="sh">Popular searches</p><div class="sa">' + chipsHtml(POP) + '</div>';
    var r = RD.search(q), pcs = r.items.filter(function (x) { return !RD.isGear(x.p); }), gr = r.items.filter(function (x) { return RD.isGear(x.p); });
    if (!r.items.length) return RD.sugg(q);
    var h = '';
    if (r.loose || r.miss.length) h += '<p class="sn">' + (r.miss.length ? 'No match for “' + RD.esc(r.miss.join(' ')) + '”. Closest:' : 'Closest matches') + '</p>';
    if (pcs.length) h += '<p class="sh">PCs</p>' + pcs.slice(0, 4).map(function (x) { return rowHtml(x, r.toks); }).join('');
    if (gr.length) h += '<p class="sh">Accessories</p>' + gr.slice(0, 4).map(function (x) { return rowHtml(x, r.toks); }).join('');
    h += '<div class="sa"><a class="lk all" href="search.html?q=' + encodeURIComponent(q) + '">See all ' + r.items.length + ' results</a></div>';
    if (r.items.length < 3) h += RD.sugg('');
    return h;
  };
  RD.mountSearch = function (box) {
    var form = box.querySelector('form'), inp = box.querySelector('input'), sp = box.querySelector('.sp'), act = -1;
    function show() { sp.innerHTML = RD.panelHtml(inp.value); sp.hidden = false; act = -1; inp.setAttribute('aria-expanded', 'true'); }
    function hide() { sp.hidden = true; inp.setAttribute('aria-expanded', 'false'); }
    inp.setAttribute('role', 'combobox'); inp.setAttribute('aria-expanded', 'false'); inp.setAttribute('aria-autocomplete', 'list');
    inp.addEventListener('input', show);
    inp.addEventListener('focus', show);
    inp.addEventListener('keydown', function (e) {
      var rows = RD.$$('.rw', sp);
      if (e.key === 'Escape') { hide(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (sp.hidden) show();
        rows = RD.$$('.rw', sp); if (!rows.length) return;
        e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
        rows.forEach(function (r, i) { r.classList.toggle('on', i === act); });
        rows[act].scrollIntoView({ block: 'nearest' });
      }
      if (e.key === 'Enter' && act > -1 && rows[act]) { e.preventDefault(); location.href = rows[act].href; }
    });
    sp.addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]');
      if (b) { e.preventDefault(); inp.value = b.dataset.s; show(); }
    });
    document.addEventListener('click', function (e) { if (!box.contains(e.target) && !e.target.closest('[data-s]')) hide(); });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { hide(); inp.focus(); } });
    RD.setQuery = function (v) { inp.value = v; show(); };
    form.addEventListener('submit', function (e) { if (!inp.value.trim()) { e.preventDefault(); inp.focus(); } });
    var u = /[?&]q=([^&]*)/.exec(location.search);
    if (u && /search\.html/.test(location.pathname)) inp.value = decodeURIComponent(u[1].replace(/\+/g, ' '));
  };
  RD.ready(function () {
    var b = RD.$('#sf');
    if (!b) return;
    if (document.body.dataset.page === 'home') { var h = RD.$('#hero-search'); if (h) { h.appendChild(b); b.classList.add('big'); } }
    RD.mountSearch(b);
  });
})();
