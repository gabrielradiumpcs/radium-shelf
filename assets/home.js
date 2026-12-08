/* Home: shelves of the real range, trust, search chips. */
(function () {
  'use strict';
  var RD = window.RD, D = RD.D;
  RD.ready(function () {
    var by = function (ids) { return ids.map(RD.find).filter(Boolean); };
    var g = function (cat, n) { return RD.gear.filter(function (x) { return x.cat === cat; }).sort(function (a, b) { return a.price - b.price; }).slice(0, n); };
    var h = '';
    h += RD.shelf('pcs', 'Gaming PCs', by(['kudan-elite', 'talos-core', 'frost-core', 'talos-prime', 'delta-core-black', 'apex-prime', 'talos-elite', 'talos-ultra', 'omen-elite', 'omen-ultra']), 'gaming-pcs.html');
    h += RD.shelf('rts', 'Ready to ship', RD.pcs.filter(function (p) { return p.ship === 'rts'; }), 'gaming-pcs.html?ship=rts');
    h += RD.shelf('ws', 'Workstations', by(['focal-light-core', 'creator-ws-core', 'precision-ws-core', 'cadforce-ws-core', 'creator-ws-pro', 'precision-ws-pro', 'cadforce-ws-pro', 'creator-ws-studio']), 'workstations.html');
    h += RD.shelf('kb', 'Keyboards', g('kb', 10), 'accessories.html?cat=kb');
    h += RD.shelf('mouse', 'Mice', g('mouse', 8), 'accessories.html?cat=mouse');
    h += RD.shelf('mon', 'Monitors', g('mon', 8), 'accessories.html?cat=mon');
    h += RD.shelf('head', 'Headsets', g('head', 7), 'accessories.html?cat=head');
    RD.$('#shelves').innerHTML = h;
    RD.wireShelves();
    /* department tiles: name plus the lowest price in the data for that department */
    var cat = function (c) { return RD.gear.filter(function (x) { return x.cat === c; }); };
    var mos = [['Gaming PCs', 'gaming-pcs.html', 'talos-core', RD.pcs], ['Keyboards', 'accessories.html?cat=kb', 'nuphy-node75', cat('kb')], ['Monitors', 'accessories.html?cat=mon', 'msi-mag-275qf-e20', cat('mon')], ['Mice', 'accessories.html?cat=mouse', 'mchose-a5-v3', cat('mouse')]];
    RD.$('#mos').innerHTML = mos.map(function (m) {
      var p = RD.find(m[2]), lo = Math.min.apply(null, m[3].map(function (x) { return x.price; }));
      return '<a href="' + m[1] + '"><span class="w">' + RD.img(p, 500, 0, { alt: '', eager: true }) + '</span><span class="t"><b>' + m[0] + '</b><span>From ' + RD.fmt(lo) + '</span></span></a>';
    }).join('');
    /* one line of a real Google review, quoted exactly */
    var G = D.google, q = G.reviews[1], line = 'Quality inside and out.';
    if (q.text.indexOf(line) < 0) line = q.text;
    RD.$('#trust').innerHTML =
      '<div class="tc"><div><div class="big">' + G.rating + '</div>' + RD.stars() + '</div><div><b>' + G.count + ' reviews on Google, ' + G.read + '</b><p>“' + RD.esc(line) + '” ' + RD.esc(q.name) + ', ' + q.month + '</p></div></div>' +
      '<div class="tc">' + RD.ic('shield') + '<div><b>3-year warranty</b><p>Parts and labour. We pay shipping both ways on warranty repairs.</p></div></div>' +
      '<div class="tc"><img class="ph" src="img/hero-wide.webp" width="96" height="72" alt="A small PC on the Radium workshop bench" loading="lazy"><div><b>Built and tested in Yarraville</b><p>207 Hyde St. Free shipping on PCs over $1,000.</p></div></div>';
    RD.$('#hchips').addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (b) RD.setQuery(b.dataset.s); });
  });
})();
