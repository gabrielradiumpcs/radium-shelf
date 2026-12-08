/* Product page: the buy box first, expert detail tucked into collapsed sections. */
(function () {
  'use strict';
  var RD = window.RD, D = RD.D, $ = RD.$;
  RD.ready(function () {
    var id = (/[?&]id=([^&]*)/.exec(location.search) || [])[1], p = RD.find(decodeURIComponent(id || '')), box = $('#pdp');
    if (!p) { box.innerHTML = '<div class="none" style="margin:24px 0"><p>We could not find that product.</p><a class="btn" href="gaming-pcs.html">Gaming PCs</a><a class="btn ln" href="accessories.html">Accessories</a></div>'; return; }
    var g = RD.isGear(p), ws = RD.isWs(p), sel = RD.defSel(p), sh = RD.ship(p), free = RD.freeShip(p);
    document.title = RD.title(p) + ' | Radium PCs';
    var back = g ? ['accessories.html', 'Accessories'] : ws ? ['workstations.html', 'Workstations'] : ['gaming-pcs.html', 'Gaming PCs'];
    var n = p.ph && p.ph.length ? Math.min(p.ph.length, 5) : 1;
    var imgs = '';
    for (var i = 0; i < n; i++) imgs += RD.img(p, 900, i, { eager: i === 0, alt: RD.title(p) + (n > 1 ? ', photo ' + (i + 1) : '') });
    var thumbs = n > 1 ? '<div class="th-r">' + Array.apply(null, Array(n)).map(function (_, i) { return '<button type="button" data-i="' + i + '" aria-label="Photo ' + (i + 1) + '"' + (i ? '' : ' aria-current="true"') + '>' + RD.img(p, 160, i, { alt: '' }) + '</button>'; }).join('') + '</div>' : '';
    var dots = n > 1 ? '<div class="dots" aria-hidden="true">' + Array.apply(null, Array(n)).map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>' : '';

    var opts = RD.opts(p).map(function (o) {
      return '<fieldset class="opt"><legend>' + o.label + '</legend><div class="seg">' + o.opts.map(function (x, i) {
        return '<button type="button" data-k="' + o.k + '" data-v="' + x.v + '" aria-pressed="' + (i === 0) + '">' + x.label + (x.add ? '<small>+' + RD.fmt(x.add) + '</small>' : '') + '</button>';
      }).join('') + '</div></fieldset>';
    }).join('');

    var h = '<div class="crumb"><a href="' + back[0] + '">' + back[1] + '</a></div><div class="pdp"><div class="gal"><div class="gal-s" id="gs">' + imgs + '</div>' + dots + thumbs + '</div>' +
      '<div class="buy"><h1>' + RD.esc(RD.title(p)) + '</h1><p class="lab">' + RD.esc(RD.label(p)) + (g ? '' : '<span class="sr">,</span> <span class="gpu">' + RD.esc(p.gpu) + '</span>') + '</p><div class="pr-l" id="price"></div>' +
      '<p class="fact">' + RD.ic('truck') + '<span>' + (free ? 'Free shipping. ' : '') + sh.short + '</span></p>' + RD.rating() +
      '<button class="btn blk" id="add" type="button">Add to cart</button>' + opts +
      '<div class="acts"><button class="btn ln" id="save" type="button" aria-pressed="false">' + RD.ic('heart') + '<span>Save</span></button><button class="btn ln" id="mail" type="button" aria-expanded="false" aria-label="Email me this '+(g?'product':'PC')+'">' + RD.ic('mail') + '<span>Email me</span></button></div>' +
      '<form class="em" id="emf" hidden><p>We will email you a link to this ' + (g ? 'product' : 'PC') + '.</p><input type="email" required placeholder="you@example.com" aria-label="Your email"><button class="btn blk" type="submit">Email me</button></form><div id="acc">' + accordions() + '</div></div></div>';
    box.innerHTML = h;
    box.insertAdjacentHTML('beforeend', '<div class="stk" id="stk" hidden><div><b>' + RD.esc(RD.title(p)) + '</b><span id="sp"></span></div><button class="btn" id="add2" type="button">Add to cart</button></div>');

    function opt(k) { var o = RD.opts(p).filter(function (x) { return x.k === k; })[0], v = sel[k]; return o.opts.filter(function (x) { return String(x.v) === String(v); })[0]; }
    function accordions() {
      var a = '';
      if (p.fps) {
        var gs = D.games, si = { 1080: 0, 1440: 1, 2160: 2 }[RD.screen(p)];
        a += '<details class="ac"><summary>Estimated fps' + RD.ic('chev') + '</summary><div><table class="fps"><thead><tr><th></th><th>1080p</th><th>1440p</th><th>4K</th></tr></thead><tbody>' +
          gs.map(function (x) { return '<tr><td>' + x.name + '</td>' + p.fps[x.k].map(function (v, i) { return '<td' + (i === si ? ' class="sel"' : '') + '>' + v + '</td>'; }).join('') + '</tr>'; }).join('') +
          '</tbody></table><p class="note">Estimated at high settings. Radium’s own figures, not yet measured on this build.</p></div></details>';
      }
      a += '<details class="ac"><summary>' + (g ? 'Details' : 'Full specs') + RD.ic('chev') + '</summary><div id="specs"></div></details>';
      a += '<details class="ac"><summary>' + (g ? 'Delivery' : 'In the box and warranty') + RD.ic('chev') + '</summary><div>' +
        (g ? '<p class="fy">' + RD.ic('truck') + '<span>' + sh.short + '. Shipping cost is shown in the cart before you pay.</span></p>' :
          '<p class="fy">' + RD.ic('check') + '<span>Your PC, built and tested at 207 Hyde St, Yarraville.</span></p><p class="fy">' + RD.ic('shield') + '<span>3-year warranty, parts and labour. We pay shipping both ways on warranty repairs. Lifetime tech support.</span></p>' +
          '<p class="fy">' + RD.ic('truck') + '<span>Free shipping on PCs over $1,000.</span></p><p class="fy">' + RD.ic('pin') + '<span>Pick up from 207 Hyde St, Yarraville, Mon to Fri, 9:30 am to 5:30 pm.</span></p>') + '</div></details>';
      a += '<details class="ac"><summary>What buyers say' + RD.ic('chev') + '</summary><div>' + D.google.reviews.map(function (r) { return '<p class="rq">“' + RD.esc(r.text) + '”<cite>' + RD.esc(r.name) + ', ' + r.month + ', Google</cite></p>'; }).join('') + '<a class="lk" href="' + D.google.url + '" target="_blank" rel="noopener">All reviews on Google</a></div></details>';
      return a;
    }
    function specs() {
      var cpu = (/Ryzen/.test(p.cpu) ? 'AMD ' : 'Intel ') + p.cpu, ig = /built in/i.test(p.gpu), rows;
      if (g) { rows = [['Name', p.name, ''], ['Type', p.spec, '']]; }
      else {
        var ram = opt('mem').v, sto = opt('sto').label;
        rows = [
          ['Graphics card', p.gpu, ig ? 'Built into the processor. Fine for office work and video calls.' : ws ? 'Does the heavy lifting in 3D, video and AI work.' : 'Draws the game. A stronger one means smoother play.'],
          ['Processor', cpu, ws ? 'Handles the heavy lifting for your work.' : 'Runs games and everyday apps.'],
          ['Memory', ram + ' GB ' + p.ramType, 'Lets you keep games, browser and chat open at once.'],
          ['Storage', sto + ' SSD', 'Holds your games and files, and loads them fast.'],
          ['Case', p.cs, p.fans ? 'Where it all lives, with ' + p.fans + ' fans to keep it cool.' : 'Where it all lives.'],
          ['Windows', 'Not included', ''],
          ['Warranty', '3 years, parts and labour', 'We pay shipping both ways on warranty repairs.']
        ];
        if (ws) rows.unshift(['Made for', RD.D.uses[p.use].apps, '']);
      }
      $('#specs').innerHTML = '<dl class="spec">' + rows.map(function (r) { return '<div><dt>' + r[0] + '<span>' + RD.esc(r[1]) + '</span></dt>' + (r[2] ? '<dd>' + r[2] + '</dd>' : '') + '</div>'; }).join('') + '</dl>';
    }
    function upd() {
      var t = RD.fmt(RD.price(p, sel));
      $('#price').textContent = t; $('#sp').textContent = t;
      RD.$$('.seg button', box).forEach(function (b) { b.setAttribute('aria-pressed', String(sel[b.dataset.k]) === b.dataset.v ? 'true' : 'false'); });
      var sv = RD.saved().indexOf(p.id) > -1, b = $('#save');
      b.setAttribute('aria-pressed', sv); $('span', b).textContent = sv ? 'Saved' : 'Save';
      specs();
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) { sel[b.dataset.k] = b.dataset.v === '1' || /^\d+$/.test(b.dataset.v) ? +b.dataset.v : b.dataset.v; upd(); }
      else if (b.id === 'add' || b.id === 'add2') { RD.cart.add(p.id, sel, 1); RD.panel('cart', b); }
      else if (b.id === 'save') { RD.toggleSave(p.id); upd(); }
      else if (b.id === 'mail') { var f = $('#emf'); f.hidden = !f.hidden; b.setAttribute('aria-expanded', !f.hidden); if (!f.hidden) $('input', f).focus(); }
      else if (b.dataset.i != null) { var s = $('#gs'); s.scrollTo({ left: s.clientWidth * +b.dataset.i }); }
    });
    $('#emf').addEventListener('submit', function (e) { e.preventDefault(); this.innerHTML = '<p>Design preview: nothing was sent</p>'; });
    RD.onSave = upd;
    var gs = $('#gs');
    gs.addEventListener('scroll', function () {
      var i = Math.round(gs.scrollLeft / gs.clientWidth);
      RD.$$('.dots i').forEach(function (d, j) { d.classList.toggle('on', i === j); });
      RD.$$('.th-r button').forEach(function (d, j) { if (i === j) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    });
    var stk = $('#stk');
    function stick() { stk.hidden = $('#add').getBoundingClientRect().bottom > 0; }
    window.addEventListener('scroll', stick, { passive: true }); window.addEventListener('resize', stick); stick();
    upd();
  });
})();
