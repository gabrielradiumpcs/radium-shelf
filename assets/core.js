/* Shelf core: helpers, header, footer, theme, saved list, cart drawer, open-in-browser bar. */
(function () {
  'use strict';
  var D = window.RD_DATA, RD = window.RD = {}, doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  RD.$ = $;
  RD.$$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  RD.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  RD.fmt = function (n) { return '$' + Math.round(n).toLocaleString('en-AU'); };
  RD.store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  RD.D = D;

  /* ---------- data helpers ---------- */
  RD.pcs = D.products.filter(function (p) { return p.type !== 'w'; });
  RD.ws = D.products.filter(function (p) { return p.type === 'w'; });
  RD.gear = D.gear;
  RD.all = RD.pcs.concat(RD.ws, RD.gear);
  RD.find = function (id) { for (var i = 0; i < RD.all.length; i++) if (RD.all[i].id === id) return RD.all[i]; return null; };
  RD.isGear = function (p) { return p.type === 'g'; };
  RD.isWs = function (p) { return p.type === 'w'; };
  var USE = { office: 'Office and everyday', cad: 'CAD and engineering', ai: 'AI and data', video: 'Video editing and 3D' };
  RD.USE = USE;
  function med(a) { a = a.slice().sort(function (x, y) { return x - y; }); var n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; }
  /* the plain label rule from the brief: 4K median >= 60, else 1440p median >= 90, else 1080p */
  RD.screen = function (p) {
    if (!p.fps) return 0;
    if (p._s) return p._s;
    var c = [0, 1, 2].map(function (i) { return med(D.games.map(function (g) { return p.fps[g.k][i]; })); });
    return (p._s = c[2] >= 60 ? 2160 : c[1] >= 90 ? 1440 : 1080);
  };
  RD.label = function (p) {
    if (p.type === 'g') return p.spec;
    if (p.type === 'w') return USE[p.use];
    return { 2160: '4K gaming', 1440: 'Smooth 1440p gaming', 1080: 'Smooth 1080p gaming' }[RD.screen(p)];
  };
  RD.title = function (p) { return p.type === 'g' ? p.short : p.name; };

  /* ---------- dates and shipping (ported from Flagship's dispatch helper) ---------- */
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function addBiz(d, n) { d = new Date(d); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; } return d; }
  function dstr(d) { return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()]; }
  RD.ship = function (p) {
    var now = new Date(), lo = 5, hi = 8, a, b;
    if (p.ship === 'rts') { a = addBiz(now, now.getHours() < 12 && now.getDay() % 6 ? 1 : 2); return { rts: true, date: a, short: 'Usually out ' + dstr(a), by: dstr(a) }; }
    if (p.ship === 'acc') { lo = 1; hi = 3; }
    if (p.ship === 'mon') { lo = 3; hi = 5; }
    b = addBiz(now, hi);
    return { rts: false, date: b, short: 'Usually ships by ' + dstr(b), by: dstr(b) };
  };
  RD.freeShip = function (p) { return !RD.isGear(p) && p.price > 1000; };

  /* ---------- price with the two option groups ---------- */
  RD.opts = function (p) {
    if (RD.isGear(p)) return [];
    return [{ k: 'mem', label: 'Memory', opts: D.memOpts(p) }, { k: 'sto', label: 'Storage', opts: D.up.sto }];
  };
  RD.defSel = function (p) { var s = {}; RD.opts(p).forEach(function (g) { s[g.k] = g.opts[0].v; }); return s; };
  function opt(g, v) { for (var i = 0; i < g.opts.length; i++) if (String(g.opts[i].v) === String(v)) return g.opts[i]; return g.opts[0]; }
  RD.price = function (p, sel) { var t = p.price; RD.opts(p).forEach(function (g) { t += opt(g, (sel || {})[g.k]).add; }); return t; };
  RD.selText = function (p, sel) { return RD.opts(p).map(function (g) { return opt(g, (sel || {})[g.k]).label; }).join(', '); };

  /* ---------- images ---------- */
  RD.img = function (p, w, i, o) {
    o = o || {};
    var at = ' alt="' + RD.esc(o.alt === undefined ? RD.title(p) : o.alt) + '"' + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"';
    if (p.ph && p.ph.length) return '<img' + (RD.isGear(p) ? ' class="gr"' : '') + ' src="' + p.ph[i || 0] + '?width=' + (w || 500) + '"' + at + '>';
    var s = p.img || D.stills.sff;
    return '<img class="cv" src="img/' + s.f + '"' + at + ' style="object-position:' + (s.p || '50% 50%') + '">';
  };
  RD.hl = function (text, toks) {
    var t = RD.esc(text);
    if (!toks || !toks.length) return t;
    var re = new RegExp('(' + toks.filter(function (x) { return x.length > 1; }).map(function (x) { return x.replace(/[^a-z0-9]/gi, ''); }).filter(Boolean).join('|') + ')', 'gi');
    return toks.length ? t.replace(re, '<mark>$1</mark>') : t;
  };
  RD.ic = function (n) {
    var P = {
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>', cart: '<path d="M3 4h2.5l2.2 11h10.6l2-8H6.4"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>',
      heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
      moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
      chev: '<path d="m6 9 6 6 6-6"/>', l: '<path d="m15 5-7 7 7 7"/>', r: '<path d="m9 5 7 7-7 7"/>', truck: '<path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7"/><circle cx="7" cy="17" r="1.6"/><circle cx="17" cy="17" r="1.6"/>',
      shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8 7.5 9.5 4.4-1.5 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m9 12 2.2 2.2L15.5 10"/>', pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
      mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>', copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
      check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>'
    };
    return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + P[n] + '</svg>';
  };
  RD.stars = function () { var s = ''; for (var i = 0; i < 5; i++) s += '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/></svg>'; return '<span class="stars">' + s + '</span>'; };
  var G = D.google;
  RD.rating = function () { return '<a class="rate" href="' + G.url + '" target="_blank" rel="noopener">' + RD.stars() + '<span><b>' + G.rating + '</b> on Google, ' + G.read + '</span></a>'; };

  /* ---------- cards ---------- */
  RD.card = function (p, toks, note, nopill) {
    var sh = RD.ship(p), g = RD.isGear(p), w = RD.isWs(p);
    var l = RD.label(p);
    return '<a class="cd" href="pc.html?id=' + encodeURIComponent(p.id) + '"><span class="w">' + RD.img(p, 460) + (sh.rts && !nopill ? '<i class="pill">Ready to ship</i>' : '') + '</span><span class="b">' +
      '<b class="n">' + RD.hl(RD.title(p), toks) + '</b><span class="l">' + RD.hl(l, toks) + '</span>' + (g ? '' : '<span class="g">' + RD.hl(p.gpu, toks) + '</span>') +
      (note ? '<span class="g">' + RD.esc(note) + '</span>' : '') + '<span class="pr">' + RD.fmt(p.price) + '</span><span class="d">' + sh.short + '</span></span></a>';
  };
  /* a horizontal shelf */
  RD.shelf = function (id, title, list, href, sub) {
    return '<section class="band" id="' + id + '"><div class="wrap"><div class="sec-h"><div><h2>' + title + '</h2>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div>' + (href ? '<a class="lk" href="' + href + '">See all</a>' : '') + '</div><div class="shw">' +
      '<button class="arw p" type="button" aria-label="Scroll back" tabindex="-1">' + RD.ic('l') + '</button><div class="sc">' + list.map(function (p) { return RD.card(p, null, null, id === 'rts'); }).join('') + '</div><button class="arw n" type="button" aria-label="Scroll forward" tabindex="-1">' + RD.ic('r') + '</button></div></div></section>';
  };
  RD.wireShelves = function () {
    RD.$$('.shw').forEach(function (s) {
      var sc = $('.sc', s);
      RD.$$('.arw', s).forEach(function (b) { b.onclick = function () { sc.scrollBy({ left: (b.classList.contains('n') ? 1 : -1) * sc.clientWidth * .85 }); }; });
    });
  };

  /* ---------- theme ---------- */
  function themeBtn() {
    var dk = root.dataset.theme === 'dark', b = $('#b-theme');
    if (!b) return;
    b.setAttribute('aria-label', dk ? 'Switch to light mode' : 'Switch to dark mode');
    b.setAttribute('aria-pressed', dk ? 'true' : 'false');
    b.innerHTML = RD.ic(dk ? 'sun' : 'moon');
  }

  /* ---------- saved ---------- */
  RD.saved = function () { return RD.store.get('rd-saved-shelf', []).filter(function (id) { return RD.find(id); }); };
  RD.toggleSave = function (id) {
    var s = RD.saved(), i = s.indexOf(id);
    if (i < 0) s.push(id); else s.splice(i, 1);
    RD.store.set('rd-saved-shelf', s); badges();
    return i < 0;
  };

  /* ---------- cart ---------- */
  RD.cart = {
    get: function () { return RD.store.get('rd-cart-shelf', []).filter(function (l) { return RD.find(l.id); }); },
    put: function (c) { RD.store.set('rd-cart-shelf', c); badges(); },
    add: function (id, sel, qty) {
      var c = RD.cart.get(), k = JSON.stringify(sel || {}), f = c.filter(function (l) { return l.id === id && JSON.stringify(l.sel || {}) === k; })[0];
      if (f) f.qty += qty || 1; else c.push({ id: id, sel: sel || {}, qty: qty || 1 });
      RD.cart.put(c);
    },
    count: function () { return RD.cart.get().reduce(function (n, l) { return n + l.qty; }, 0); },
    sum: function () { return RD.cart.get().reduce(function (n, l) { return n + RD.price(RD.find(l.id), l.sel) * l.qty; }, 0); }
  };
  RD.cartTotals = function () {
    var c = RD.cart.get(), sub = RD.cart.sum(), pc = c.some(function (l) { return RD.freeShip(RD.find(l.id)); }), latest = null;
    c.forEach(function (l) { var d = RD.ship(RD.find(l.id)); if (!latest || d.date > latest.date) latest = d; });
    return { lines: c, sub: sub, free: pc, latest: latest };
  };
  RD.totalsHtml = function (t) {
    return '<dl class="tt"><div><dt>Items</dt><dd>' + RD.fmt(t.sub) + '</dd></div><div><dt>Shipping</dt><dd>' + (t.free ? 'Free' : 'Cost shown before you pay') + '</dd></div>' +
      (t.latest ? '<div><dt>Dispatch</dt><dd>' + t.latest.short + '</dd></div>' : '') + '<div class="t"><dt>Total' + (t.free ? '' : ' before shipping') + '</dt><dd>' + RD.fmt(t.sub) + '</dd></div></dl>';
  };
  function cartHtml() {
    var t = RD.cartTotals();
    if (!t.lines.length) return { b: '<div class="emp"><p>Your cart is empty.</p><a class="btn blk" href="gaming-pcs.html">Gaming PCs</a><a class="btn ln blk" href="accessories.html">Accessories</a></div>', f: '' };
    var b = t.lines.map(function (l, i) {
      var p = RD.find(l.id);
      return '<div class="cl"><a class="th" href="pc.html?id=' + p.id + '" aria-label="' + RD.esc(RD.title(p)) + '">' + RD.img(p, 160, 0, { alt: '' }) + '</a><div><b>' + RD.esc(RD.title(p)) + '</b><small>' + RD.esc(RD.isGear(p) ? p.spec : RD.selText(p, l.sel)) + '</small>' +
        '<div class="qty"><button type="button" data-q="' + i + '" data-d="-1" aria-label="One fewer">' + RD.ic('minus') + '</button><span>' + l.qty + '</span><button type="button" data-q="' + i + '" data-d="1" aria-label="One more">' + RD.ic('plus') + '</button></div>' +
        '<button class="rm" type="button" data-r="' + i + '">Remove</button></div><b>' + RD.fmt(RD.price(p, l.sel) * l.qty) + '</b></div>';
    }).join('');
    return { b: b, f: RD.totalsHtml(t) + '<a class="btn blk" href="checkout.html">Checkout</a><a class="btn ln blk" href="checkout.html?express=1">Express checkout</a>' };
  }

  /* ---------- panel (cart, saved, menu) ---------- */
  var panel, back, opener, mode;
  RD.panel = function (kind, from) {
    mode = kind; opener = from || doc.activeElement;
    render();
    panel.hidden = back.hidden = false;
    doc.body.style.overflow = 'hidden';
    $('.pl-h button', panel).focus();
  };
  RD.closePanel = function () { panel.hidden = back.hidden = true; doc.body.style.overflow = ''; mode = null; if (opener && opener.focus) opener.focus(); };
  function render() {
    var title, body, foot = '';
    if (mode === 'cart') { var c = cartHtml(); title = 'Cart'; body = c.b; foot = c.f; }
    else if (mode === 'saved') {
      title = 'Saved';
      var s = RD.saved();
      body = s.length ? s.map(function (id) {
        var p = RD.find(id);
        return '<div class="cl"><a class="th" href="pc.html?id=' + id + '" aria-label="' + RD.esc(RD.title(p)) + '">' + RD.img(p, 160, 0, { alt: '' }) + '</a><div><b><a href="pc.html?id=' + id + '" style="text-decoration:none">' + RD.esc(RD.title(p)) + '</a></b><small>' + RD.esc(RD.label(p)) + '</small><button class="rm" type="button" data-u="' + id + '">Remove</button></div><b>' + RD.fmt(p.price) + '</b></div>';
      }).join('') : '<div class="emp"><p>Nothing saved yet.</p><a class="btn blk" href="gaming-pcs.html">Gaming PCs</a></div>';
    } else {
      title = 'Menu';
      body = '<nav class="menu" aria-label="Shop">' + NAV.map(function (n) { return '<a href="' + n[1] + '">' + n[0] + '</a>'; }).join('') + '</nav>';
    }
    panel.setAttribute('aria-label', title);
    panel.innerHTML = '<div class="pl-h"><h2>' + title + '</h2><button class="ib" type="button" aria-label="Close">' + RD.ic('x') + '</button></div><div class="pl-b">' + body + '</div>' + (foot ? '<div class="pl-f">' + foot + '</div>' : '');
  }
  function panelEvents() {
    panel.addEventListener('click', function (e) {
      var t = e.target.closest('button,a'); if (!t) return;
      if (t.getAttribute('aria-label') === 'Close') return RD.closePanel();
      var c = RD.cart.get();
      if (t.dataset.q != null) { var l = c[+t.dataset.q]; l.qty += +t.dataset.d; if (l.qty < 1) c.splice(+t.dataset.q, 1); RD.cart.put(c); render(); $('[data-q],.pl-h button', panel).focus && $('.pl-h button', panel).focus(); }
      else if (t.dataset.r != null) { c.splice(+t.dataset.r, 1); RD.cart.put(c); render(); $('.pl-h button', panel).focus(); }
      else if (t.dataset.u) { RD.toggleSave(t.dataset.u); render(); $('.pl-h button', panel).focus(); if (RD.onSave) RD.onSave(); }
    });
    back.addEventListener('click', RD.closePanel);
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) RD.closePanel();
      if (e.key === 'Tab' && !panel.hidden) {
        var f = RD.$$('button,a[href],input', panel).filter(function (x) { return !x.disabled && x.offsetParent; });
        if (!f.length) return;
        if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  /* ---------- header, footer ---------- */
  var NAV = [['Gaming PCs', 'gaming-pcs.html'], ['Workstations', 'workstations.html'], ['Keyboards', 'accessories.html?cat=kb'], ['Mice', 'accessories.html?cat=mouse'], ['Monitors', 'accessories.html?cat=mon'], ['Headsets', 'accessories.html?cat=head'], ['All accessories', 'accessories.html']];
  function badges() {
    var n = RD.cart.count(), s = RD.saved().length;
    [['#b-cart', n, 'Cart'], ['#b-saved', s, 'Saved']].forEach(function (x) {
      var b = $(x[0]); if (!b) return;
      b.setAttribute('aria-label', x[2] + (x[1] ? ', ' + x[1] + (x[2] === 'Cart' ? ' items' : ' saved') : ''));
      var o = $('.n', b); if (o) o.remove();
      if (x[1]) b.insertAdjacentHTML('beforeend', '<span class="n" aria-hidden="true">' + x[1] + '</span>');
    });
  }
  RD.badges = badges;
  function build() {
    var page = doc.body.dataset.page || '';
    $('#hd').innerHTML = '<div class="hd-in"><button class="ib" id="b-menu" type="button" aria-label="Menu">' + RD.ic('menu') + '</button>' +
      '<a class="logo" href="index.html" aria-label="Radium PCs home"><img class="l-lt" src="logo/radium-lockup-dark-ink.png" width="109" height="30" alt=""><img class="l-dk" src="logo/radium-lockup-light-ink.png" width="109" height="30" alt=""></a>' +
      '<div class="sf" id="sf" data-search><form role="search" action="search.html" autocomplete="off"><input type="search" name="q" placeholder="Search" aria-label="Search PCs and accessories" enterkeyhint="search"><button type="submit" aria-label="Search">' + RD.ic('search') + '</button></form><div class="sp" hidden></div></div>' +
      '<div class="hi"><button class="ib" id="b-saved" type="button" aria-label="Saved">' + RD.ic('heart') + '</button><button class="ib" id="b-theme" type="button"></button><button class="ib" id="b-cart" type="button" aria-label="Cart">' + RD.ic('cart') + '</button></div></div>' +
      '<nav class="dep" aria-label="Shop"><div class="wrap">' + NAV.slice(0, 6).map(function (n) { return '<a href="' + n[1] + '"' + (n[1].indexOf(page) === 0 && page ? ' aria-current="page"' : '') + '>' + n[0] + '</a>'; }).join('') + '</div></nav>';
    $('#ft').innerHTML = '<div class="wrap"><div class="cols"><div><a class="logo" href="index.html" aria-label="Radium PCs home" style="display:block;margin:0 0 8px"><img class="l-lt" src="logo/radium-lockup-dark-ink.png" width="109" height="30" alt=""><img class="l-dk" src="logo/radium-lockup-light-ink.png" width="109" height="30" alt=""></a>' +
      '<p>207 Hyde St, Yarraville</p><p>Mon to Fri, 9:30 am to 5:30 pm</p><p><a href="tel:1300935884">1300 935 884</a></p><p><a href="mailto:sales@radiumpcs.com.au">sales@radiumpcs.com.au</a></p></div>' +
      '<div><h3>Shop</h3><ul>' + [NAV[0], NAV[1], NAV[6]].map(function (n) { return '<li><a href="' + n[1] + '">' + n[0] + '</a></li>'; }).join('') + '</ul></div>' +
      '<div><h3>Gear</h3><ul>' + NAV.slice(2, 6).map(function (n) { return '<li><a href="' + n[1] + '">' + n[0] + '</a></li>'; }).join('') + '</ul></div></div><p class="pv">Design preview, orders switched off</p></div>';
    doc.body.insertAdjacentHTML('beforeend', '<div class="bk" hidden></div><aside class="pl" role="dialog" aria-modal="true" aria-label="Panel" hidden></aside>');
    panel = $('.pl'); back = $('.bk'); panelEvents();
    $('#b-menu').onclick = function () { RD.panel('menu', this); };
    $('#b-saved').onclick = function () { RD.panel('saved', this); };
    $('#b-cart').onclick = function () { RD.panel('cart', this); };
    $('#b-theme').onclick = function () { var n = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = n; try { localStorage.setItem('rd-theme', n); } catch (e) {} themeBtn(); };
    themeBtn(); badges();
    inApp();
  }
  /* ---------- open-in-browser bar ---------- */
  function inApp() {
    var on = /Instagram|FBAN|FBAV|; wv\)/i.test(navigator.userAgent) || /[?&]inapp=1/.test(location.search), dis = false;
    try { dis = sessionStorage.getItem('rd-inapp-x') === '1'; } catch (e) {}
    if (!on || dis) return;
    var bar = $('#inapp');
    bar.className = 'inapp';
    bar.innerHTML = '<span>For a faster checkout, open this page in your browser</span><button type="button" id="cp">Copy link</button><button class="x" type="button" aria-label="Dismiss">' + RD.ic('x') + '</button>';
    $('#cp').onclick = function () {
      var b = this, u = location.href.replace(/[?&]inapp=1/, '');
      (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Press and hold the address'; });
    };
    $('.x', bar).onclick = function () { try { sessionStorage.setItem('rd-inapp-x', '1'); } catch (e) {} bar.className = ''; bar.innerHTML = ''; };
  }
  RD.ready = function (f) { if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', f); else f(); };
  RD.ready(build);
})();
