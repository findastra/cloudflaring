/* Flare Watch page logic. By Astra. 2026-12-03
   Draws the monitor from data/monitor.js (window.FLARE). No libraries: charts are plain SVG.
   All text goes in with textContent; the only marks are **bold**, `code` and [n] source links. */
(function () {
  'use strict';
  var F = window.FLARE;
  var NS = 'http://www.w3.org/2000/svg';
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function sv(tag, attrs, text) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; }
  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  // **bold**, `code`, [n] -> nodes
  function rich(parent, text) {
    var re = /\*\*(.+?)\*\*|`(.+?)`|\[(\d+)\]/g, last = 0, m, prevRef = -1;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      if (m[1] != null) parent.appendChild(el('b', null, m[1]));
      else if (m[2] != null) parent.appendChild(el('code', null, m[2]));
      else {
        var s = el('sup', 'ref'), a = el('a', null, m[3]); a.href = '#ref-' + m[3]; a.title = srcTitle(+m[3]);
        if (prevRef === m.index) s.appendChild(document.createTextNode(','));   // [1][2] -> 1,2
        s.appendChild(a); parent.appendChild(s); prevRef = re.lastIndex;
      }
      last = re.lastIndex;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
    return parent;
  }
  function srcTitle(n) { var s = F.SOURCES[n]; return s ? s.p + ': ' + s.t : ''; }
  function refs(parent, list) { var t = (Array.isArray(list) ? list : [list]).filter(Boolean).map(function (n) { return '[' + n + ']'; }).join(''); if (t) rich(parent, t); }
  function fmtT(v) { return v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1) + ' Pbps' : (v < 10 ? v.toFixed(1) : Math.round(v)) + ' Tbps'; }
  function yearLabel(x) { var y = Math.floor(x), m = Math.min(11, Math.floor((x - y) * 12)); return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m] + ' ' + y; }

  // ---- live clock (Boise) ----
  (function () {
    var c = $('clock'); if (!c) return;
    var t = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Boise', hour: 'numeric', minute: '2-digit', second: '2-digit' });
    var z = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Boise', timeZoneName: 'short' });
    function tick() { var d = new Date(), p = z.formatToParts(d).filter(function (x) { return x.type === 'timeZoneName'; })[0]; c.textContent = t.format(d) + ' ' + (p ? p.value : '') + ' Boise · data as of ' + F.updated + ' · next check ' + F.nextCheck; }
    tick(); setInterval(tick, 1000);
  })();

  // ---- timeline ----
  (function () {
    var tl = $('tl'); if (!tl) return;
    F.timeline.forEach(function (p, i) {
      var d = el('div', 'tp ' + (p.kind || '') + (i === 3 ? ' now' : ''));
      d.appendChild(el('div', 'w', p.when)); d.appendChild(el('div', 'v', p.what)); d.appendChild(el('div', 's', p.sub));
      tl.appendChild(d);
    });
  })();

  // ---- status board ----
  (function () {
    var k = $('kpis'); if (!k) return;
    F.kpis.forEach(function (x) {
      var d = el('div', 'kpi ' + x.kind);
      var l = el('div', 'l', x.label); if (x.src) refs(l, x.src); d.appendChild(l);
      d.appendChild(el('div', 'v', x.value)); d.appendChild(el('div', 's', x.sub));
      k.appendChild(d);
    });
    var m = $('meta');
    if (m) {
      var a = el('span', 'chip'); a.appendChild(document.createTextNode('Latest report: ')); a.appendChild(el('b', null, F.latestReport.name)); a.appendChild(document.createTextNode(' · Oct 29, 2026')); refs(a, F.latestReport.src); m.appendChild(a);
      var b = el('span', 'chip'); b.appendChild(document.createTextNode('Next: ')); b.appendChild(el('b', null, F.nextReport.name)); b.appendChild(document.createTextNode(', expected ' + F.nextReport.expected)); m.appendChild(b);
    }
  })();

  // ---- the model chart ----
  var M = F.model;
  function capAt(x) { return M.capacityFrom.tbps * Math.pow(1 + M.capacityRate, x - M.capacityFrom.x); }
  function baseAt(x) { return M.record * Math.pow(1 + M.baseRate, x - M.now); }
  function boomAt(x) { return M.record * Math.pow(M.boomMultiple, x - M.now); }
  var hit = (Math.log(M.capacityFrom.tbps) - Math.log(M.record) + M.now * Math.log(M.boomMultiple) - M.capacityFrom.x * Math.log(1 + M.capacityRate)) / (Math.log(M.boomMultiple) - Math.log(1 + M.capacityRate));

  function drawModel() {
    var box = $('modelchart'); if (!box) return;
    box.textContent = '';
    var W = Math.max(300, box.clientWidth), narrow = W < 560;
    var H = narrow ? 300 : 360, L = narrow ? 40 : 52, R = narrow ? 10 : 18, T = 14, B = 28;
    var x0 = 2024.5, x1 = 2031, y0 = 2, y1 = 4000;
    function X(x) { return L + (x - x0) / (x1 - x0) * (W - L - R); }
    function Y(v) { return T + (1 - (Math.log(v) - Math.log(y0)) / (Math.log(y1) - Math.log(y0))) * (H - T - B); }
    var orange = css('--flare'), ember = css('--ember'), ice = css('--ice'), mut = css('--mut'), line = css('--line'), amber = css('--amber');
    var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img', 'aria-label': 'Log-scale chart of record attacks against Cloudflare capacity, with base and boom projections to 2030.' });
    var fs = narrow ? 10.5 : 12;
    // grid + axes
    [10, 100, 1000].forEach(function (v) {
      svg.appendChild(sv('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: line, 'stroke-width': 1 }));
      svg.appendChild(sv('text', { x: L - 6, y: Y(v) + 4, 'text-anchor': 'end', fill: mut, 'font-size': fs, 'font-family': 'SM, monospace' }, v === 1000 ? '1,000' : String(v)));
    });
    svg.appendChild(sv('text', { x: L - 6, y: T + 4, 'text-anchor': 'end', fill: mut, 'font-size': fs - 1, 'font-family': 'SM, monospace' }, 'Tbps'));
    for (var yr = 2025; yr <= 2031; yr++) {
      if (narrow && yr % 2 === 0) continue;
      svg.appendChild(sv('text', { x: X(yr), y: H - 8, 'text-anchor': 'middle', fill: mut, 'font-size': fs, 'font-family': 'SM, monospace' }, String(yr)));
      svg.appendChild(sv('line', { x1: X(yr), x2: X(yr), y1: H - B, y2: H - B + 4, stroke: line }));
    }
    svg.appendChild(sv('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, stroke: line, 'stroke-width': 1.5 }));
    // takedown + today markers
    function vmark(x, label, color, left) {
      svg.appendChild(sv('line', { x1: X(x), x2: X(x), y1: T, y2: H - B, stroke: color, 'stroke-width': 1.2, 'stroke-dasharray': '3 5', opacity: .8 }));
      svg.appendChild(sv('text', { x: X(x) + (left ? -4 : 4), y: T + 10, fill: color, 'text-anchor': left ? 'end' : 'start', 'font-size': narrow ? 13 : 15, 'font-family': 'HW, cursive' }, label));
    }
    vmark(2026.21, 'takedown', ice, true);
    vmark(M.now, 'today', amber, false);
    // paths
    function path(pts, color, dash, width) {
      var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(' ');
      var a = { d: d, fill: 'none', stroke: color, 'stroke-width': width || 2.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
      if (dash) a['stroke-dasharray'] = dash;
      svg.appendChild(sv('path', a));
    }
    function curve(fn, a, b) { var pts = [], n = 40; for (var i = 0; i <= n; i++) { var x = a + (b - a) * i / n; pts.push([x, fn(x)]); } return pts; }
    // capacity actual + projected
    var cap = F.capacity.filter(function (c) { return c.x >= x0; }).map(function (c) { return [c.x, c.tbps]; });
    path(cap, ice, null, 2.6);
    path(curve(capAt, M.capacityFrom.x, M.end), ice, '7 6', 2.2);
    // records, stepped
    var st = [], r = F.records;
    r.forEach(function (p, i) { if (i) st.push([p.x, r[i - 1].tbps]); st.push([p.x, p.tbps]); });
    st.push([M.now, M.record]);
    path(st, orange, null, 2.6);
    // projections
    path(curve(baseAt, M.now, M.end), orange, '7 6', 2.2);
    path(curve(boomAt, M.now, hit), ember, '2 5', 3);
    // points
    r.forEach(function (p) { svg.appendChild(sv('circle', { cx: X(p.x), cy: Y(p.tbps), r: 3.6, fill: orange, stroke: css('--bg'), 'stroke-width': 1.5 })); });
    cap.forEach(function (p) { svg.appendChild(sv('circle', { cx: X(p[0]), cy: Y(p[1]), r: 3.4, fill: ice, stroke: css('--bg'), 'stroke-width': 1.5 })); });
    svg.appendChild(sv('circle', { cx: X(hit), cy: Y(boomAt(hit)), r: 6, fill: ember, stroke: css('--bg'), 'stroke-width': 2 }));
    // labels
    var hw = { 'font-family': 'HW, cursive', 'font-size': narrow ? 15 : 18 };
    function lab(x, y, t, color, anchor) { var a = { x: x, y: y, fill: color, 'text-anchor': anchor || 'start' }; for (var k in hw) a[k] = hw[k]; svg.appendChild(sv('text', a, t)); }
    lab(X(2025.87) - 6, Y(31.4) - 10, '31.4 Tbps record', orange, 'end');
    lab(X(2026.27) - 6, Y(500) - 10, '500 Tbps', ice, 'end');
    lab(X(hit) - 8, Y(boomAt(hit)) - 12, 'collide ~' + yearLabel(hit).replace(/^(\w+) /, '$1 '), ember, 'end');
    lab(W - R, Y(baseAt(M.end)) - 8, '~' + fmtT(baseAt(M.end)), orange, 'end');
    lab(W - R, Y(capAt(M.end)) + 18, '~' + fmtT(capAt(M.end)), ice, 'end');
    box.appendChild(svg);
  }

  // ---- mini bar charts ----
  function drawBars(id, spec, color, fmt) {
    var box = $(id); if (!box) return;
    box.textContent = '';
    var W = Math.max(240, box.clientWidth), H = 190, T = 24, B = 26, L = 6, R = 6;
    var max = Math.max.apply(null, spec.bars.map(function (b) { return b.n; })) * 1.12;
    var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img', 'aria-label': spec.title + ': ' + spec.bars.map(function (b) { return b.label + ' ' + fmt(b.n); }).join(', ') });
    var n = spec.bars.length, slot = (W - L - R) / n, bw = Math.min(56, slot * .56);
    svg.appendChild(sv('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, stroke: css('--line'), 'stroke-width': 1.5 }));
    spec.bars.forEach(function (b, i) {
      var cx = L + slot * (i + .5), h = (H - T - B) * b.n / max, y = H - B - h;
      svg.appendChild(sv('path', { d: 'M' + (cx - bw / 2) + ' ' + (H - B) + ' V' + (y + 5) + ' Q' + (cx - bw / 2) + ' ' + y + ' ' + (cx - bw / 2 + 5) + ' ' + y + ' H' + (cx + bw / 2 - 5) + ' Q' + (cx + bw / 2) + ' ' + y + ' ' + (cx + bw / 2) + ' ' + (y + 5) + ' V' + (H - B) + ' Z', fill: color, opacity: i === n - 1 ? 1 : .55 }));
      svg.appendChild(sv('text', { x: cx, y: y - 7, 'text-anchor': 'middle', fill: css('--ink'), 'font-size': 13, 'font-family': 'Blk, sans-serif' }, fmt(b.n)));
      svg.appendChild(sv('text', { x: cx, y: H - 8, 'text-anchor': 'middle', fill: css('--mut'), 'font-size': 11.5, 'font-family': 'SM, monospace' }, b.label));
    });
    box.appendChild(svg);
  }
  function fillMini(id, spec) { var t = $(id + 't'), n = $(id + 'n'); if (t) { t.textContent = spec.title; } if (n) { n.textContent = spec.note + ' '; refs(n, spec.src); } }

  function drawAll() {
    drawModel();
    drawBars('giants', F.giants, css('--ember'), function (v) { return String(v); });
    drawBars('swarms', F.swarms, css('--ice'), function (v) { return v + 'M'; });
  }
  fillMini('giants', F.giants); fillMini('swarms', F.swarms);
  (function () {
    var tips = $('modeltips'); if (!tips) return;
    var rows = [
      ['Base case', '~' + fmtT(baseAt(M.end)) + ' by 2030', 'Cloudflare\'s decade rate: bandwidth records up 20x from 2013 to 2024, about 31% a year. Capacity keeps pulling away. [5]'],
      ['Boom case', 'collide ~' + yearLabel(hit), 'Cloudflare\'s 2025 rate: attack sizes up more than 700% in a year. If that came back, one attack would match the whole network at about ' + fmtT(boomAt(hit)) + '. [3]'],
      ['Capacity', '~' + Math.round(M.capacityRate * 100) + '% a year', 'From 296 Tbps (Oct 2024) to 500 Tbps (Apr 2026), down from about ' + Math.round(M.earlyCapacityRate * 100) + '% a year in 2020 to 2024 (42 Tbps). [8][4][7]']
    ];
    rows.forEach(function (r) { var d = el('div', 'tip'); d.appendChild(el('div', 't', r[0])); d.appendChild(el('div', 'v', r[1])); rich(d.appendChild(el('p')), r[2]); tips.appendChild(d); });
  })();
  drawAll();
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(drawAll, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawAll);

  // ---- botnets ----
  (function () {
    var box = $('botnetcards'); if (!box) return;
    F.botnets.forEach(function (b) {
      var c = el('article', 'card ' + b.kind), top = el('div', 'top'), left = el('div');
      left.appendChild(el('div', 'nm', b.name)); if (b.aka) left.appendChild(el('div', 'aka', b.aka));
      var s = el('div', 'st', b.status); s.appendChild(el('small', null, b.statusDate));
      top.appendChild(left); top.appendChild(s); c.appendChild(top);
      var ul = el('ul'); b.facts.forEach(function (f) { rich(ul.appendChild(el('li')), f); }); c.appendChild(ul);
      box.appendChild(c);
    });
  })();

  // ---- shields ----
  (function () {
    var box = $('shieldcards'); if (!box) return;
    F.shields.forEach(function (s) {
      var c = el('article', 'card shield');
      c.appendChild(el('div', 'nm', s.name)); c.appendChild(el('div', 'stat', s.stat)); c.appendChild(el('div', 'sl', s.statLabel));
      rich(c.appendChild(el('p')), s.text); box.appendChild(c);
    });
    var a = $('also'); if (a) a.textContent = F.alsoShields;
  })();

  // ---- where it comes from ----
  (function () {
    function bars(id, spec) {
      var box = $(id); if (!box) return;
      var h = el('div', 'mini'); var t = el('div', 't', spec.title + ' '); refs(t, spec.src); h.appendChild(t); box.appendChild(h);
      var max = Math.max.apply(null, spec.rows.map(function (r) { return r.pct; }));
      spec.rows.forEach(function (r) {
        var row = el('div', 'bar'); row.appendChild(el('span', null, r.name));
        var tr = el('div', 'tr'), fi = el('div', 'fi'); fi.style.width = (r.pct / max * 100).toFixed(1) + '%'; tr.appendChild(fi); row.appendChild(tr);
        row.appendChild(el('span', 'pc', r.pct + '%')); box.appendChild(row);
      });
      if (spec.third) box.appendChild(el('p', 'cap', spec.third));
    }
    bars('srcH1', F.sources.h1); bars('srcKim', F.sources.kimwolf);
  })();

  // ---- digest teaser: newest edition ----
  (function () {
    var box = $('dg'); if (!box) return;
    function load(src, cb) { var s = document.createElement('script'); s.src = src; s.onload = cb; s.onerror = function () { box.appendChild(el('p', 'fail', 'The digest could not load. Open it directly below.')); }; document.head.appendChild(s); }
    load('digest/editions.js?v=' + F.asOf, function () {
      var ids = window.DIGEST_EDITIONS || []; if (!ids.length) return;
      load('digest/editions/digest-' + ids[0] + '.js', function () {
        var e = window.FLARE_DIGEST; if (!e) return;
        var h = $('dgh'); if (h) h.textContent = 'Edition ' + e.number + ' · ' + e.week;
        e.items.slice(0, 4).forEach(function (it, i) {
          var d = el('div', 'dgi'); d.appendChild(el('div', 'k', String(i + 1).padStart(2, '0')));
          var r = el('div'); r.appendChild(el('div', 'tt', it.title)); rich(r.appendChild(el('p')), it.short || it.text[0]);
          d.appendChild(r); box.appendChild(d);
        });
      });
    });
  })();

  // ---- references ----
  (function () {
    var ol = $('refs'); if (!ol) return;
    F.SOURCES.forEach(function (s, i) {
      if (!s) return;
      var li = el('li'); li.id = 'ref-' + i; li.appendChild(el('span', null, i));
      var a = el('a', null, s.t); a.href = s.u; a.target = '_blank'; a.rel = 'noopener';
      li.appendChild(a); li.appendChild(document.createTextNode(' · ' + s.p + ', ' + s.d)); ol.appendChild(li);
    });
  })();

  // static text marked data-rich gets the same treatment
  Array.prototype.forEach.call(document.querySelectorAll('[data-rich]'), function (n) { var t = n.textContent; n.textContent = ''; rich(n, t); });
})();
