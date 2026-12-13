/* Flare Watch: the charts. Drawings. Every value comes from the rows charts-host.js makes from data/monitor.js,
   or from a worked-out figure in charts-calcs.js. Uses d3 (assets/d3.min.js). */
(function () {
  const DOT = 2000; // botnet chart scale: devices per dot (a display choice, not data)
  const C = { ember: '#ff563a', flare: '#ff8a2b', amber: '#d38a0c', gold: '#ffe08a', ice: '#26a6e6', icehi: '#7fd8ff', off: '#6f5d52', bg: '#17110e', grid: '#33251f' };
  const played = {};
  const motion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: no-preference)').matches);
  const num = (v) => (v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 }));
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const yearLabel = (t) => months[Math.min(11, Math.floor((t - Math.floor(t)) * 12))] + ' ' + Math.floor(t);

  // Status gate: returns the rows of each source, or null after drawing the right placeholder.
  function gate(el, ids) {
    const res = ids.map((id) => dash.data(id));
    const loading = res.some((r) => r.status === 'loading');
    if (!loading) el.classList.remove('dash-skeleton');
    if (res.some((r) => r.status === 'error' || r.status === 'missing')) {
      const p = document.createElement('span');
      p.className = 'fw-failed';
      p.textContent = 'This chart could not load its data.';
      el.replaceChildren(p);
      return null;
    }
    if (res.some((r) => r.status !== 'ok' || !Array.isArray(r.data) || !r.data.length)) {
      el.replaceChildren(document.createTextNode('—'));
      return null;
    }
    return res.map((r) => r.data);
  }

  // Tooltip kept inside its chart.
  function tipIn(host) {
    const t = document.createElement('div');
    t.className = 'fw-tip';
    t.setAttribute('aria-hidden', 'true');
    host.appendChild(t);
    return t;
  }
  function showTip(host, tip, px, py, o) {
    tip.replaceChildren();
    if (o.value) { const v = document.createElement('span'); v.className = 'v'; v.textContent = o.value; tip.appendChild(v); }
    if (o.label) { const l = document.createElement('span'); l.textContent = o.label; tip.appendChild(l); }
    (o.rows || []).forEach((r) => {
      const d = document.createElement('div'); d.className = 'r';
      const k = document.createElement('span'); k.className = 'fw-key' + (r.dash ? ' dash' : ''); k.style.borderColor = r.color;
      const b = document.createElement('b'); b.textContent = r.val;
      const n = document.createElement('span'); n.textContent = r.name;
      d.append(k, b, n); tip.appendChild(d);
    });
    if (o.note) { const n = document.createElement('span'); n.className = 's'; n.style.color = 'var(--mut)'; n.textContent = o.note; tip.appendChild(n); }
    if (o.src) { const s = document.createElement('span'); s.className = 's'; s.textContent = o.src; tip.appendChild(s); }
    tip.classList.add('on');
    const hw = host.clientWidth; const tw = tip.offsetWidth; const th = tip.offsetHeight;
    let x = px + 14; if (x + tw > hw - 4) x = px - tw - 14; x = Math.max(4, x);
    let y = py - th - 12; if (y < 4) y = py + 16;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  const hideTip = (tip) => tip.classList.remove('on');
  const local = (host, ev) => { const b = host.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; };
  const srcLine = (r) => (r && r.source ? 'Source [' + r.ref + ']: ' + r.source : '');

  function svgIn(el, W, H) {
    return d3.select(el).append('svg').attr('width', W).attr('height', H).attr('viewBox', '0 0 ' + W + ' ' + H).attr('aria-hidden', 'true');
  }
  function glow(defs, id, sd) {
    const f = defs.append('filter').attr('id', id).attr('x', '-60%').attr('y', '-60%').attr('width', '220%').attr('height', '220%');
    f.append('feGaussianBlur').attr('stdDeviation', sd).attr('result', 'b');
    const mg = f.append('feMerge'); mg.append('feMergeNode').attr('in', 'b'); mg.append('feMergeNode').attr('in', 'SourceGraphic');
  }
  function blur(defs, id, sd) {
    defs.append('filter').attr('id', id).attr('x', '-80%').attr('y', '-80%').attr('width', '260%').attr('height', '260%')
      .append('feGaussianBlur').attr('stdDeviation', sd);
  }
  // column / bar shape: 4px rounded data end, square at the baseline
  function colPath(x, w, yTop, yBase) {
    const r = Math.min(4, w / 2, Math.max(0, yBase - yTop));
    return 'M' + x + ',' + yBase + 'V' + (yTop + r) + 'Q' + x + ',' + yTop + ' ' + (x + r) + ',' + yTop + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + yTop + ' ' + (x + w) + ',' + (yTop + r) + 'V' + yBase + 'Z';
  }
  function barPath(x0, len, y, h) {
    const r = Math.min(4, h / 2, Math.max(0, len));
    const x1 = x0 + len;
    return 'M' + x0 + ',' + y + 'H' + (x1 - r) + 'Q' + x1 + ',' + y + ' ' + x1 + ',' + (y + r) + 'V' + (y + h - r) + 'Q' + x1 + ',' + (y + h) + ' ' + (x1 - r) + ',' + (y + h) + 'H' + x0 + 'Z';
  }

  // ---------- numbers in sentences ----------
  dash.draw('stat', (el) => {
    const id = el.getAttribute('data-source');
    const field = el.getAttribute('data-field');
    const d = dash.data(id);
    if (d.status !== 'loading') el.classList.remove('dash-skeleton');
    if (d.status !== 'ok' || !Array.isArray(d.data) || !d.data.length) { el.textContent = '—'; return; }
    const where = el.getAttribute('data-where');
    let row;
    if (where) {
      const i = where.indexOf('=');
      const k = decodeURIComponent(where.slice(0, i));
      const v = decodeURIComponent(where.slice(i + 1));
      row = d.data.find((r) => String(r[k]) === v);
    } else {
      row = d.data[Number(el.getAttribute('data-row') || 0)];
    }
    const v = row ? row[field] : null;
    el.textContent = v == null ? '—' : typeof v === 'number' ? num(v) : String(v);
  });
  dash.draw('dotscale', (el) => { el.textContent = num(DOT); });

  // ---------- 01 the storm ----------
  dash.draw('storm', {
    mount(el) {
      const canvas = document.createElement('canvas');
      const count = document.createElement('div'); count.className = 'fw-count';
      const n = document.createElement('span'); n.className = 'n'; n.textContent = '0';
      const t = document.createElement('span'); t.className = 't'; t.textContent = 'attacks since you opened this';
      count.append(n, t);
      el.replaceChildren(canvas, count);
      const st = { el, canvas, ctx: canvas.getContext('2d'), n, t, rate: 0, big: 0, speed: 1, parts: [], bursts: [], acc: 0, total: 0, flash: 0, spin: 0, last: 0, raf: 0, visible: true, W: 0, H: 0 };
      st.btns = Array.from(document.querySelectorAll('.fw-btn[data-speed]'));
      const pressed = st.btns.find((b) => b.getAttribute('aria-pressed') === 'true');
      if (pressed) st.speed = Number(pressed.getAttribute('data-speed')) || 1;
      st.onBtn = (e) => {
        const b = e.currentTarget;
        st.speed = Number(b.getAttribute('data-speed')) || 1;
        st.btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      };
      st.btns.forEach((b) => b.addEventListener('click', st.onBtn));
      if (window.IntersectionObserver) {
        st.io = new IntersectionObserver((ents) => { st.visible = ents[ents.length - 1].isIntersecting; }, { root: document });
        st.io.observe(el);
      }
      const frame = (now) => {
        st.raf = requestAnimationFrame(frame);
        const dt = st.last ? Math.min(0.05, (now - st.last) / 1000) : 0;
        st.last = now;
        if (!st.visible || document.hidden || !st.W) return;
        step(st, dt);
        paint(st);
      };
      if (motion()) st.raf = requestAnimationFrame(frame);
      return st;
    },
    update(el, st) {
      const d = dash.data('q3_2026');
      if (d.status !== 'loading') el.classList.remove('dash-skeleton');
      if (d.status !== 'ok' || !d.data.length) { st.rate = 0; st.n.textContent = '—'; return; }
      const get = (k) => { const r = d.data.find((x) => x.metric === k); return r ? Number(r.value) : null; };
      st.rate = get('attacks_per_hour') || 0;
      const under = get('pct_under_1gbps');
      st.big = under == null ? 0 : Math.max(0, (100 - under) / 100);
      const W = el.clientWidth;
      const H = Math.round(Math.max(320, Math.min(460, W * 0.56)));
      if (W !== st.W || H !== st.H) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        st.W = W; st.H = H; st.dpr = dpr;
        st.canvas.width = Math.round(W * dpr); st.canvas.height = Math.round(H * dpr);
        st.canvas.style.width = W + 'px'; st.canvas.style.height = H + 'px';
        st.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        st.ctx.fillStyle = '#140e0b'; st.ctx.fillRect(0, 0, W, H);
      }
      if (!motion()) { staticScene(st); st.n.textContent = num(st.rate); st.t.textContent = 'attacks an hour (motion is off)'; }
    },
    unmount(el, st) {
      cancelAnimationFrame(st.raf);
      st.btns.forEach((b) => b.removeEventListener('click', st.onBtn));
      if (st.io) st.io.disconnect();
    }
  });
  function geo(st) { const cx = st.W / 2; const cy = st.H * 0.56; const R = Math.min(st.W, st.H) * 0.17; return { cx, cy, R }; }
  function spawn(st) {
    const { cx, cy } = geo(st);
    const a = Math.random() * Math.PI * 2;
    const far = Math.hypot(st.W, st.H) * 0.6;
    const big = Math.random() < st.big;
    const v = (big ? 230 : 300) + Math.random() * 180;
    const x = cx + Math.cos(a) * far; const y = cy + Math.sin(a) * far;
    st.parts.push({ x, y, a, v, big, hist: [] });
    if (st.parts.length > 700) st.parts.shift();
  }
  function step(st, dt) {
    st.acc += (st.rate / 3600) * dt * st.speed;
    st.total += (st.rate / 3600) * dt * st.speed;
    let k = 0;
    while (st.acc >= 1 && k < 40) { spawn(st); st.acc -= 1; k++; }
    if (st.acc > 40) st.acc = 0;
    st.n.textContent = num(Math.floor(st.total));
    st.t.textContent = st.speed > 1 ? 'attacks at ' + st.speed + '× speed since you opened this' : 'attacks since you opened this';
    const { cx, cy, R } = geo(st);
    st.spin += dt * 0.35;
    st.flash = Math.max(0, st.flash - dt * 2.2);
    st.parts = st.parts.filter((p) => {
      p.hist.push([p.x, p.y]); if (p.hist.length > (p.big ? 14 : 8)) p.hist.shift();
      p.x -= Math.cos(p.a) * p.v * dt; p.y -= Math.sin(p.a) * p.v * dt;
      if (Math.hypot(p.x - cx, p.y - cy) <= R) {
        st.bursts.push({ x: p.x, y: p.y, a: p.a, t: 0, big: p.big });
        st.flash = Math.min(1.6, st.flash + (p.big ? 1 : 0.22));
        return false;
      }
      return true;
    });
    st.bursts = st.bursts.filter((b) => (b.t += dt) < (b.big ? 0.9 : 0.45));
  }
  function shield(ctx, st) {
    const { cx, cy, R } = geo(st);
    const g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.25);
    g.addColorStop(0, 'rgba(38,166,230,0.02)'); g.addColorStop(0.8, 'rgba(38,166,230,' + (0.10 + st.flash * 0.12) + ')'); g.addColorStop(1, 'rgba(38,166,230,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.shadowColor = C.icehi; ctx.shadowBlur = 16 + st.flash * 18;
    ctx.strokeStyle = C.ice; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(127,216,255,' + (0.45 + st.flash * 0.3) + ')'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const a0 = st.spin + i * Math.PI / 3;
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.82, a0, a0 + 0.55); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(127,216,255,0.85)'; ctx.font = '700 19px HW, cursive'; ctx.textAlign = 'center';
    ctx.fillText('the shield', cx, cy + R + 28);
  }
  function paint(st) {
    const ctx = st.ctx;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(20,14,11,0.34)'; ctx.fillRect(0, 0, st.W, st.H);
    shield(ctx, st);
    ctx.globalCompositeOperation = 'lighter';
    st.parts.forEach((p) => {
      if (p.hist.length > 1) {
        const [hx, hy] = p.hist[0];
        const g = ctx.createLinearGradient(hx, hy, p.x, p.y);
        g.addColorStop(0, 'rgba(255,86,58,0)'); g.addColorStop(1, p.big ? 'rgba(255,224,138,0.95)' : 'rgba(255,138,43,0.85)');
        ctx.strokeStyle = g; ctx.lineWidth = p.big ? 3.2 : 1.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      ctx.fillStyle = p.big ? '#fff3d0' : '#ffb06b';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.big ? 3.4 : 1.6, 0, Math.PI * 2); ctx.fill();
    });
    st.bursts.forEach((b) => {
      const life = b.big ? 0.9 : 0.45; const k = b.t / life; const fade = 1 - k;
      const rays = b.big ? 14 : 7; const len = (b.big ? 46 : 14) * (0.4 + k);
      ctx.strokeStyle = b.big ? 'rgba(255,224,138,' + fade + ')' : 'rgba(255,120,60,' + fade + ')';
      ctx.lineWidth = b.big ? 2 : 1.2;
      for (let i = 0; i < rays; i++) {
        const a = b.a + Math.PI + (i / rays - 0.5) * (b.big ? Math.PI * 1.6 : Math.PI * 0.9);
        const r0 = len * 0.35;
        ctx.beginPath(); ctx.moveTo(b.x + Math.cos(a) * r0, b.y + Math.sin(a) * r0); ctx.lineTo(b.x + Math.cos(a) * len, b.y + Math.sin(a) * len); ctx.stroke();
      }
      if (b.big) {
        ctx.strokeStyle = 'rgba(255,86,58,' + fade * 0.9 + ')'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(b.x, b.y, 8 + k * 60, 0, Math.PI * 2); ctx.stroke();
      }
    });
  }
  function staticScene(st) {
    const ctx = st.ctx; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#140e0b'; ctx.fillRect(0, 0, st.W, st.H);
    st.parts = []; st.bursts = [];
    const n = 90;
    for (let i = 0; i < n; i++) {
      spawn(st);
      const p = st.parts[st.parts.length - 1];
      const { cx, cy, R } = geo(st);
      const far = Math.hypot(p.x - cx, p.y - cy);
      const d = R + 8 + Math.random() * (far - R - 8);
      p.x = cx + Math.cos(p.a) * d; p.y = cy + Math.sin(p.a) * d;
      p.hist = [[p.x + Math.cos(p.a) * 30, p.y + Math.sin(p.a) * 30]];
    }
    paint(st);
  }

  // ---------- 02 records went vertical ----------
  dash.draw('spikes', (el) => {
    const got = gate(el, ['records']); if (!got) return;
    const rows = got[0].slice().sort((a, b) => a.year - b.year);
    el.replaceChildren();
    const W = el.clientWidth; const H = Math.round(Math.max(270, Math.min(440, W * 0.52)));
    const m = { t: 40, r: 20, b: 30, l: 40 };
    const x = d3.scaleLinear().domain([rows[0].year - 0.14, rows[rows.length - 1].year + 0.14]).range([m.l, W - m.r]);
    const top = d3.max(rows, (r) => r.tbps);
    const y = d3.scaleLinear().domain([0, top * 1.12]).nice().range([H - m.b, m.t]);
    const svg = svgIn(el, W, H);
    const defs = svg.append('defs');
    const gr = defs.append('linearGradient').attr('id', 'fw-sp-g').attr('x1', 0).attr('x2', 0).attr('y1', 1).attr('y2', 0);
    gr.append('stop').attr('offset', '0%').attr('stop-color', C.ember).attr('stop-opacity', 0.95);
    gr.append('stop').attr('offset', '55%').attr('stop-color', C.flare);
    gr.append('stop').attr('offset', '100%').attr('stop-color', C.gold);
    blur(defs, 'fw-sp-glow', 6);
    svg.append('g').attr('class', 'gridl').attr('transform', 'translate(' + m.l + ',0)')
      .call(d3.axisLeft(y).ticks(4).tickSize(-(W - m.l - m.r)).tickFormat(''));
    svg.append('g').attr('class', 'ax').attr('transform', 'translate(' + m.l + ',0)')
      .call(d3.axisLeft(y).ticks(4).tickSize(0).tickPadding(8)).call((g) => g.select('.domain').remove());
    svg.append('text').attr('class', 'lbl-m').attr('x', m.l - 8).attr('y', m.t - 16).attr('text-anchor', 'end').text('Tbps');
    const yrs = d3.range(Math.ceil(x.domain()[0]), Math.floor(x.domain()[1]) + 1);
    svg.append('g').attr('class', 'ax').attr('transform', 'translate(0,' + (H - m.b) + ')')
      .call(d3.axisBottom(x).tickValues(yrs).tickFormat(d3.format('d')).tickSize(5));
    // the record frontier
    const stairs = rows.map((r) => [r.year, r.tbps]).concat([[x.domain()[1], top]]);
    svg.append('path').attr('d', d3.line().curve(d3.curveStepAfter).x((d) => x(d[0])).y((d) => y(d[1]))(stairs))
      .attr('fill', 'none').attr('stroke', C.gold).attr('stroke-opacity', 0.28).attr('stroke-width', 1);
    const bw = Math.max(6, Math.min(18, ((W - m.l - m.r) / rows.length) * 0.32));
    const flame = (r, h) => {
      const cx = x(r.year); const y0 = y(0); const yt = y0 + (y(r.tbps) - y0) * h; const w = bw / 2; const span = y0 - yt;
      return 'M' + (cx - w) + ',' + y0 + 'C' + (cx - w) + ',' + (y0 - span * 0.5) + ' ' + (cx - w * 0.22) + ',' + (yt + span * 0.18) + ' ' + cx + ',' + yt +
        'C' + (cx + w * 0.22) + ',' + (yt + span * 0.18) + ' ' + (cx + w) + ',' + (y0 - span * 0.5) + ' ' + (cx + w) + ',' + y0 + 'Z';
    };
    const anim = motion() && !played.spikes; played.spikes = true;
    const halo = svg.append('g').attr('filter', 'url(#fw-sp-glow)').attr('opacity', 0.75);
    const core = svg.append('g');
    const tips = svg.append('g');
    const els = new Map();
    rows.forEach((r, i) => {
      const hp = halo.append('path').attr('fill', C.ember).attr('d', flame(r, anim ? 0 : 1));
      const cp = core.append('path').attr('class', 'mk').attr('fill', 'url(#fw-sp-g)').attr('d', flame(r, anim ? 0 : 1));
      const tg = tips.append('g').attr('opacity', anim ? 0 : 1);
      tg.append('circle').attr('class', 'flick').attr('cx', x(r.year)).attr('cy', y(r.tbps)).attr('r', 9).attr('fill', C.ember).attr('opacity', 0.35).style('animation-delay', (i * 0.23) + 's');
      tg.append('circle').attr('cx', x(r.year)).attr('cy', y(r.tbps)).attr('r', 4).attr('fill', C.gold).attr('stroke', C.bg).attr('stroke-width', 2);
      els.set(r, cp);
      if (anim) {
        const tw = (sel) => sel.transition().delay(250 + i * 210).duration(900).ease(d3.easeBackOut.overshoot(1.6)).attrTween('d', () => (t) => flame(r, Math.max(0, t)));
        tw(hp); tw(cp);
        tg.transition().delay(950 + i * 210).duration(300).attr('opacity', 1);
      }
    });
    const first = rows[0]; const last = rows.reduce((a, r) => (r.tbps > a.tbps ? r : a));
    const lab = svg.append('g').attr('opacity', anim ? 0 : 1);
    lab.append('text').attr('class', 'lbl').attr('x', x(first.year)).attr('y', y(first.tbps) - 14).attr('text-anchor', 'middle').text(num(first.tbps));
    lab.append('text').attr('class', 'lbl-b').attr('x', x(last.year)).attr('y', y(last.tbps) - 15).attr('text-anchor', 'end').attr('dx', 6).text(num(last.tbps) + ' Tbps');
    if (W < 640) lab.append('text').attr('class', 'lbl-h').attr('x', x(last.year) - 96).attr('y', y(last.tbps) - 15).attr('text-anchor', 'end').text('the record →');
    else lab.append('text').attr('class', 'lbl-h').attr('x', x(last.year) + 16).attr('y', y(last.tbps) + 26).text('← the record');
    if (anim) lab.transition().delay(250 + rows.length * 210 + 700).duration(500).attr('opacity', 1);
    // hover: nearest flame tip
    const tip = tipIn(el);
    const pts = rows.map((r) => [x(r.year), y(r.tbps)]);
    let on = null;
    const move = (ev) => {
      const [px, py] = local(el, ev);
      let best = 0; let bd = Infinity;
      pts.forEach((p, i) => { const d = Math.hypot(p[0] - px, (p[1] - py) * 0.35); if (d < bd) { bd = d; best = i; } });
      const r = rows[best];
      if (on && on !== r) els.get(on).classed('on', false);
      on = r; els.get(r).classed('on', true);
      showTip(el, tip, pts[best][0], pts[best][1], { value: num(r.tbps) + ' Tbps', label: r.when, note: r.note, src: srcLine(r) });
    };
    svg.append('rect').attr('class', 'hit').attr('x', m.l).attr('y', m.t - 20).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b + 20)
      .on('pointermove', move).on('pointerdown', move)
      .on('pointerleave', () => { hideTip(tip); if (on) els.get(on).classed('on', false); on = null; });
  });

  // ---------- 03 spear vs shield (log scale) ----------
  dash.draw('race', (el) => {
    const got = gate(el, ['records', 'capacity', 'paths', 'stats']); if (!got) return;
    const records = got[0].slice().sort((a, b) => a.year - b.year);
    const capacity = got[1].slice().sort((a, b) => a.year - b.year);
    const paths = got[2]; const st = got[3][0];
    el.replaceChildren();
    const W = el.clientWidth; const H = Math.round(Math.max(320, Math.min(500, W * 0.62)));
    const m = { t: 30, r: 16, b: 30, l: 46 };
    const x0 = Math.floor(Math.min(records[0].year, capacity[0].year)) + 0.4;
    const x1 = paths[paths.length - 1].year + 0.12;
    const x = d3.scaleLinear().domain([x0, x1]).range([m.l, W - m.r]);
    const y = d3.scaleLog().domain([2, 4000]).range([H - m.b, m.t]).clamp(true);
    const svg = svgIn(el, W, H);
    const defs = svg.append('defs');
    glow(defs, 'fw-rc-glow', 3.5);
    glow(defs, 'fw-rc-glow2', 8);
    const clip = defs.append('clipPath').attr('id', 'fw-rc-clip').append('rect').attr('x', 0).attr('y', 0).attr('height', H);
    const ticks = [10, 100, 1000];
    svg.append('g').attr('class', 'gridl').attr('transform', 'translate(' + m.l + ',0)')
      .call(d3.axisLeft(y).tickValues(ticks).tickSize(-(W - m.l - m.r)).tickFormat(''));
    svg.append('g').attr('class', 'ax').attr('transform', 'translate(' + m.l + ',0)')
      .call(d3.axisLeft(y).tickValues(ticks).tickSize(0).tickPadding(8).tickFormat(d3.format(','))).call((g) => g.select('.domain').remove());
    svg.append('text').attr('class', 'lbl-m').attr('x', m.l - 8).attr('y', m.t - 14).attr('text-anchor', 'end').text('Tbps');
    const every = W < 520 ? 2 : 1;
    const yrs = d3.range(Math.ceil(x0), Math.floor(x1) + 1).filter((v) => v % every === 0);
    svg.append('g').attr('class', 'ax').attr('transform', 'translate(0,' + (H - m.b) + ')')
      .call(d3.axisBottom(x).tickValues(yrs).tickFormat(d3.format('d')).tickSize(5));
    const today = (paths.find((p) => p.decade_pace_tbps != null) || paths[0]).year;
    svg.append('line').attr('x1', x(today)).attr('x2', x(today)).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', '#5a4337').attr('stroke-width', 1);
    svg.append('text').attr('class', 'lbl-m').attr('x', x(today) + 5).attr('y', H - m.b - 8).text('today');
    const data = svg.append('g').attr('clip-path', 'url(#fw-rc-clip)');
    const ln = (fx, fy) => d3.line().defined((d) => fy(d) != null).x((d) => x(fx(d))).y((d) => y(fy(d)));
    const future = paths.filter((p) => p.decade_pace_tbps != null);
    // headroom band between capacity and the decade pace
    data.append('path').attr('fill', C.ice).attr('fill-opacity', 0.07)
      .attr('d', d3.area().x((d) => x(d.year)).y0((d) => y(d.decade_pace_tbps)).y1((d) => y(d.capacity_tbps))(future));
    // capacity
    data.append('path').attr('fill', 'none').attr('stroke', C.ice).attr('stroke-width', 2).attr('stroke-dasharray', '6 5')
      .attr('d', ln((d) => d.year, (d) => d.capacity_tbps)(paths));
    data.append('path').attr('fill', 'none').attr('stroke', C.ice).attr('stroke-width', 2.2).attr('filter', 'url(#fw-rc-glow)')
      .attr('d', ln((d) => d.year, (d) => d.tbps)(capacity));
    // records: decade pace and boom pace
    data.append('path').attr('fill', 'none').attr('stroke', C.amber).attr('stroke-width', 2).attr('stroke-dasharray', '6 5')
      .attr('d', ln((d) => d.year, (d) => d.decade_pace_tbps)(future));
    const meetY = st.boom_meets_year; const meetT = st.boom_meets_pbps * 1000;
    const boom = future.filter((d) => d.year <= meetY).concat([{ year: meetY, boom_pace_tbps: meetT }]);
    data.append('path').attr('fill', 'none').attr('stroke', C.ember).attr('stroke-width', 2.4).attr('stroke-dasharray', '6 5').attr('filter', 'url(#fw-rc-glow)')
      .attr('d', ln((d) => d.year, (d) => d.boom_pace_tbps)(boom));
    data.append('path').attr('fill', 'none').attr('stroke', C.ember).attr('stroke-width', 2.2).attr('filter', 'url(#fw-rc-glow)')
      .attr('d', ln((d) => d.year, (d) => d.tbps)(records));
    const dots = (rows, color) => rows.forEach((r) => data.append('circle').attr('cx', x(r.year)).attr('cy', y(r.tbps)).attr('r', 4).attr('fill', color).attr('stroke', C.bg).attr('stroke-width', 2));
    dots(capacity, C.ice); dots(records, C.ember);
    // end labels
    const endP = future[future.length - 1];
    const lbl = data.append('g');
    lbl.append('text').attr('class', 'lbl').attr('x', x(endP.year) - 4).attr('y', y(endP.capacity_tbps) - 10).attr('text-anchor', 'end').text('≈' + num(st.capacity_horizon_pbps) + ' Pbps');
    lbl.append('text').attr('class', 'lbl').attr('x', x(endP.year) - 4).attr('y', y(endP.decade_pace_tbps) + 27).attr('text-anchor', 'end').text('≈' + num(st.base_horizon_tbps) + ' Tbps');
    const lastRec = records[records.length - 1];
    lbl.append('text').attr('class', 'lbl').attr('x', x(lastRec.year) - 6).attr('y', y(lastRec.tbps) - 11).attr('text-anchor', 'end').text(num(lastRec.tbps));
    const mid = future[Math.floor(future.length * 0.62)];
    if (mid) lbl.append('text').attr('class', 'lbl-h').attr('x', x(mid.year)).attr('y', y(Math.sqrt(mid.capacity_tbps * mid.decade_pace_tbps)) + 6)
      .attr('text-anchor', 'middle').style('fill', C.icehi).style('font-size', '18px').text('headroom');
    const firstCap = capacity[0];
    lbl.append('text').attr('class', 'lbl').attr('x', x(firstCap.year) + 8).attr('y', y(firstCap.tbps) - 10).text(num(firstCap.tbps));
    // the collision
    const bx = x(meetY); const by = y(meetT);
    const burst = svg.append('g').attr('transform', 'translate(' + bx + ',' + by + ')');
    burst.append('circle').attr('class', 'pulse').attr('r', 10).attr('fill', 'none').attr('stroke', C.gold).attr('stroke-width', 2);
    burst.append('circle').attr('class', 'pulse').attr('r', 10).attr('fill', 'none').attr('stroke', C.ember).attr('stroke-width', 2).style('animation-delay', '1.1s');
    const rays = burst.append('g').attr('filter', 'url(#fw-rc-glow2)');
    d3.range(14).forEach((i) => {
      const a = (i / 14) * Math.PI * 2; const r0 = 7; const r1 = i % 2 ? 16 : 26;
      rays.append('line').attr('x1', Math.cos(a) * r0).attr('y1', Math.sin(a) * r0).attr('x2', Math.cos(a) * r1).attr('y2', Math.sin(a) * r1)
        .attr('stroke', i % 2 ? C.gold : C.ember).attr('stroke-width', 2).attr('stroke-linecap', 'round');
    });
    burst.append('circle').attr('r', 5).attr('fill', '#fff3d0');
    const narrow = W < 640;
    const note = narrow ? svg.append('g').attr('transform', 'translate(' + (m.l + 6) + ',' + (m.t + 4) + ')') : burst;
    const nx = narrow ? 0 : -30; const ny = narrow ? 0 : -24; const anchor = narrow ? 'start' : 'end';
    note.append('text').attr('class', 'lbl-h').attr('x', nx).attr('y', ny).attr('text-anchor', anchor).text('boom pace meets the network');
    note.append('text').attr('class', 'lbl-h').attr('x', nx).attr('y', ny + 20).attr('text-anchor', anchor).style('font-size', '17px').text('around ' + st.boom_meets_when + ' →');
    const anim = motion() && !played.race; played.race = true;
    if (anim) {
      clip.attr('width', m.l).transition().duration(2600).ease(d3.easeCubicInOut).attr('width', W);
      burst.attr('opacity', 0).transition().delay(2300).duration(500).attr('opacity', 1);
      if (narrow) note.attr('opacity', 0).transition().delay(2300).duration(500).attr('opacity', 1);
    } else {
      clip.attr('width', W);
    }
    // crosshair tooltip
    const tip = tipIn(el);
    const cross = svg.append('line').attr('y1', m.t).attr('y2', H - m.b).attr('stroke', C.gold).attr('stroke-opacity', 0).attr('stroke-width', 1);
    const near = (rows, t) => rows.reduce((a, r) => (Math.abs(r.year - t) < Math.abs(a.year - t) ? r : a));
    const move = (ev) => {
      const [px, py] = local(el, ev);
      const t = Math.max(x0, Math.min(x1, x.invert(px)));
      const out = [];
      let at = t;
      const c = near(capacity, t); const r = near(records, t);
      if (t < today) {
        if (Math.abs(c.year - t) < 0.35) { out.push({ color: C.ice, name: 'capacity, ' + c.when, val: num(c.tbps) + ' Tbps' }); at = c.year; }
        if (Math.abs(r.year - t) < 0.2) { out.push({ color: C.ember, name: 'record, ' + r.when, val: num(r.tbps) + ' Tbps' }); at = r.year; }
        if (!out.length) { hideTip(tip); cross.attr('stroke-opacity', 0); return; }
      } else {
        const p = near(future, t); at = p.year;
        const rnd = (v) => num(v >= 100 ? Math.round(v) : Math.round(v * 10) / 10);
        out.push({ color: C.ice, dash: true, name: 'capacity pace', val: rnd(p.capacity_tbps) + ' Tbps' });
        if (p.year <= meetY) out.push({ color: C.ember, dash: true, name: 'boom pace', val: rnd(p.boom_pace_tbps) + ' Tbps' });
        out.push({ color: C.amber, dash: true, name: 'decade pace', val: rnd(p.decade_pace_tbps) + ' Tbps' });
      }
      cross.attr('x1', x(at)).attr('x2', x(at)).attr('stroke-opacity', 0.5);
      showTip(el, tip, x(at), py, { value: t < today ? 'Actual' : yearLabel(at), rows: out, note: t < today ? '' : 'Extrapolation, not a forecast' });
    };
    svg.append('rect').attr('class', 'hit').attr('x', m.l).attr('y', m.t).attr('width', W - m.l - m.r).attr('height', H - m.t - m.b)
      .on('pointermove', move).on('pointerdown', move)
      .on('pointerleave', () => { hideTip(tip); cross.attr('stroke-opacity', 0); });
  });

  // ---------- 04 giants and swarms ----------
  function columns(el, key, rows, o) {
    el.replaceChildren();
    const W = el.clientWidth; const H = 240;
    const m = { t: 30, r: 8, b: 30, l: 8 };
    const x = d3.scaleBand().domain(rows.map((r) => r[o.label])).range([m.l, W - m.r]).padding(0.3);
    const y = d3.scaleLinear().domain([0, d3.max(rows, (r) => r[o.value]) * 1.1]).range([H - m.b, m.t]);
    const svg = svgIn(el, W, H);
    const defs = svg.append('defs');
    glow(defs, 'fw-' + key + '-glow', 10);
    blur(defs, 'fw-' + key + '-blur', 9);
    svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', H - m.b).attr('y2', H - m.b).attr('stroke', C.grid);
    svg.append('g').attr('class', 'ax').attr('transform', 'translate(0,' + (H - m.b) + ')')
      .call(d3.axisBottom(x).tickSize(0).tickPadding(9).tickFormat((d) => (o.tickFmt ? o.tickFmt(d) : d))).call((g) => g.select('.domain').remove());
    const cw = Math.min(24, x.bandwidth());
    const anim = motion() && !played[key]; played[key] = true;
    if (o.before) o.before(svg, x, y, W, H, m);
    const tip = tipIn(el);
    rows.forEach((r, i) => {
      const cx = x(r[o.label]) + x.bandwidth() / 2; const left = cx - cw / 2;
      const beam = svg.append('rect').attr('x', cx - cw * 1.1).attr('width', cw * 2.2).attr('y', y(r[o.value])).attr('height', H - m.b - y(r[o.value]))
        .attr('fill', o.color).attr('opacity', 0.28).attr('filter', 'url(#fw-' + key + '-blur)');
      const col = svg.append('path').attr('class', 'mk').attr('fill', o.color).attr('d', colPath(left, cw, anim ? H - m.b : y(r[o.value]), H - m.b));
      const val = svg.append('text').attr('class', 'lbl-b').attr('x', cx).attr('y', y(r[o.value]) - 9).attr('text-anchor', 'middle').text(num(r[o.value]));
      if (anim) {
        beam.attr('opacity', 0).transition().delay(200 + i * 260).duration(900).attr('opacity', 0.28);
        col.transition().delay(200 + i * 260).duration(900).ease(d3.easeCubicOut)
          .attrTween('d', () => (t) => colPath(left, cw, (H - m.b) + (y(r[o.value]) - (H - m.b)) * t, H - m.b));
        val.attr('opacity', 0).transition().delay(900 + i * 260).duration(300).attr('opacity', 1);
      }
      const move = (ev) => {
        const [px, py] = local(el, ev);
        col.classed('on', true);
        showTip(el, tip, px, py, { value: num(r[o.value]) + (o.unit || ''), label: r[o.label], note: r.note || '', src: srcLine(r) });
      };
      svg.append('rect').attr('class', 'hit').attr('x', x(r[o.label])).attr('width', x.bandwidth()).attr('y', m.t - 20).attr('height', H - m.t - m.b + 20)
        .on('pointermove', move).on('pointerdown', move).on('pointerleave', () => { hideTip(tip); col.classed('on', false); });
    });
  }
  dash.draw('giants', (el) => {
    const got = gate(el, ['giants']); if (!got) return;
    columns(el, 'giants', got[0], {
      label: 'quarter', value: 'attacks', color: C.ember, unit: ' attacks', tickFmt: (d) => d.replace(' 2026', ''),
      before: (svg, x, y, W, H, m) => {
        const q = x.domain(); if (q.length < 2) return;
        const bx = (x(q[0]) + x.bandwidth() + x(q[1])) / 2;
        svg.append('line').attr('x1', bx).attr('x2', bx).attr('y1', m.t - 8).attr('y2', H - m.b).attr('stroke', C.ice).attr('stroke-width', 2).attr('filter', 'url(#fw-giants-glow)');
        svg.append('line').attr('x1', bx).attr('x2', bx).attr('y1', m.t - 8).attr('y2', H - m.b).attr('stroke', C.icehi).attr('stroke-width', 1.2);
        svg.append('text').attr('class', 'lbl-h').attr('x', bx - 6).attr('y', m.t + 26).attr('text-anchor', 'end').style('font-size', '17px').style('fill', C.icehi).text('takedown');
        svg.append('text').attr('class', 'lbl-m').attr('x', bx - 6).attr('y', m.t + 42).attr('text-anchor', 'end').text('Mar 19');
      }
    });
  });
  dash.draw('swarms', (el) => {
    const got = gate(el, ['swarms']); if (!got) return;
    columns(el, 'swarms', got[0], { label: 'period', value: 'millions', color: C.amber, unit: ' million', tickFmt: (d) => (d === '2026' ? '2026*' : d) });
  });

  // ---------- 05 the botnets: one dot per DOT devices ----------
  const STATUS = { Disrupted: { color: C.off, mark: '✕' }, Active: { color: C.ember, mark: '▲' }, New: { color: C.amber, mark: '●' } };
  dash.draw('swarm', (el) => {
    const got = gate(el, ['botnets']); if (!got) return;
    const nets = got[0].filter((b) => b.devices != null).sort((a, b) => b.devices - a.devices)
      .map((b) => ({ b, n: Math.max(1, Math.round(b.devices / DOT)) }));
    if (!nets.length) { el.replaceChildren(document.createTextNode('—')); return; }
    el.replaceChildren();
    const W = el.clientWidth;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const radius = (n, c) => c * Math.sqrt(n);
    const wide = W >= 680;
    const lblH = 46;
    let c; let H; const pos = [];
    if (wide) {
      const sum = nets.reduce((s, d) => s + 2 * Math.sqrt(d.n), 0);
      c = Math.min(6.4, (W - 40 - (nets.length - 1) * 36) / sum);
      const R0 = radius(nets[0].n, c);
      H = Math.round(2 * R0 + lblH + 28);
      let cx = 20;
      nets.forEach((d) => {
        const R = radius(d.n, c);
        const slot = Math.max(2 * R, 120);
        pos.push([cx + slot / 2, 14 + R0 * 2 - R, R]);
        cx += slot + 36;
      });
      const used = cx - 36 - 20; const shift = (W - 40 - used) / 2;
      pos.forEach((p) => { p[0] += shift; });
    } else {
      const rest = nets.slice(1);
      const minSlot = 100; const gap = 10;
      const rowW = (cc) => rest.reduce((sum, d) => sum + Math.max(2 * radius(d.n, cc), minSlot), 0) + gap * Math.max(0, rest.length - 1);
      c = Math.min(6.2, (W - 24) / (2 * Math.sqrt(nets[0].n)));
      while (c > 2 && rowW(c) > W - 8) c -= 0.1;
      const R0 = radius(nets[0].n, c);
      pos.push([W / 2, 12 + R0, R0]);
      const Rmax = rest.length ? d3.max(rest, (d) => radius(d.n, c)) : 0;
      const rowY = 12 + 2 * R0 + lblH + 22 + Rmax;
      let cx = (W - rowW(c)) / 2;
      rest.forEach((d) => {
        const R = radius(d.n, c); const slot = Math.max(2 * R, minSlot);
        pos.push([cx + slot / 2, rowY + Rmax - R, R]);
        cx += slot + gap;
      });
      H = Math.round(rowY + Rmax + lblH + 12);
    }
    const svg = svgIn(el, W, H);
    const dr = Math.max(1.3, c * 0.36);
    const anim = motion() && !played.swarm; played.swarm = true;
    const tip = tipIn(el);
    nets.forEach((d, k) => {
      const [cx, cy, R] = pos[k];
      const s = STATUS[d.b.status] || STATUS.Active;
      const g = svg.append('g');
      const dots = g.selectAll('circle').data(d3.range(d.n)).join('circle')
        .attr('r', dr)
        .attr('class', (i) => (d.b.status !== 'Disrupted' && i % 5 === 0 ? 'twinkle' : null))
        .style('animation-delay', (i) => ((i * 37) % 260) / 100 + 's');
      const at = (i) => { const r = c * Math.sqrt(i + 0.5); const a = i * golden; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
      if (anim) {
        dots.attr('cx', cx).attr('cy', cy).attr('fill', C.gold).attr('opacity', 0)
          .transition().delay((i) => 150 + k * 250 + i * (1100 / d.n)).duration(700).ease(d3.easeCubicOut)
          .attr('cx', (i) => at(i)[0]).attr('cy', (i) => at(i)[1]).attr('opacity', 1).attr('fill', C.ember)
          .transition().delay(d.b.status === 'Disrupted' ? 1500 : 0).duration(d.b.status === 'Disrupted' ? 1400 : 600).attr('fill', s.color);
      } else {
        dots.attr('cx', (i) => at(i)[0]).attr('cy', (i) => at(i)[1]).attr('fill', s.color);
      }
      const ly = cy + R + 22;
      svg.append('text').attr('class', 'lbl-b').attr('x', cx).attr('y', ly).attr('text-anchor', 'middle').text(s.mark + ' ' + d.b.name);
      svg.append('text').attr('class', 'lbl-m').attr('x', cx).attr('y', ly + 17).attr('text-anchor', 'middle').text(d.b.devices_text + (W < 420 ? '' : ' devices'));
      const move = (ev) => {
        const [px, py] = local(el, ev);
        showTip(el, tip, px, py, { value: d.b.devices_text + ' devices', label: s.mark + ' ' + d.b.name + ': ' + d.b.status.toLowerCase() + ', ' + d.b.since, note: d.b.what, src: srcLine(d.b) });
      };
      svg.append('circle').attr('class', 'hit').attr('cx', cx).attr('cy', cy).attr('r', Math.max(R + 8, 22))
        .on('pointermove', move).on('pointerdown', move).on('pointerleave', () => hideTip(tip));
    });
  });

  // ---------- horizontal bars: commands, shields, where ----------
  function bars(el, key, rows, o) {
    el.replaceChildren();
    const W = el.clientWidth;
    const stacked = W < (o.stackBelow || 520);
    const labW = stacked ? 0 : o.labelWidth;
    const bh = 14; const rowH = stacked ? 44 : 32;
    const m = { t: 8, r: 12 + d3.max(rows, (r) => (num(r[o.value]) + (o.unit || '')).length) * 7.4, b: 6, l: labW };
    const H = m.t + rows.length * rowH + m.b;
    const max = o.max || d3.max(rows, (r) => r[o.value]);
    const x = d3.scaleLinear().domain([0, max]).range([0, W - m.l - m.r]);
    const svg = svgIn(el, W, H);
    const defs = svg.append('defs'); blur(defs, 'fw-' + key + '-blur', 5);
    const anim = motion() && !played[key]; played[key] = true;
    const tip = tipIn(el);
    rows.forEach((r, i) => {
      const color = o.color(r);
      const top = m.t + i * rowH;
      const by = stacked ? top + 20 : top + (rowH - bh) / 2;
      svg.append('text').attr('class', 'lbl').attr('x', stacked ? 0 : labW - 10).attr('y', stacked ? top + 13 : by + bh - 2)
        .attr('text-anchor', stacked ? 'start' : 'end').text(r[o.label]);
      const len = Math.max(2, x(r[o.value]));
      svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', by + bh / 2).attr('y2', by + bh / 2).attr('stroke', C.grid).attr('stroke-width', 1);
      const halo = svg.append('path').attr('fill', color).attr('opacity', 0.55).attr('filter', 'url(#fw-' + key + '-blur)').attr('d', barPath(m.l, anim ? 0 : len, by, bh));
      const bar = svg.append('path').attr('class', 'mk' + (o.pulse && o.pulse(r) ? ' flick' : '')).attr('fill', color).attr('d', barPath(m.l, anim ? 0 : len, by, bh));
      const val = svg.append('text').attr('class', 'lbl').attr('x', m.l + len + 8).attr('y', by + bh - 2).text(num(r[o.value]) + (o.unit || ''));
      if (anim) {
        [halo, bar].forEach((p) => p.transition().delay(200 + i * 150).duration(1000).ease(d3.easeCubicOut).attrTween('d', () => (t) => barPath(m.l, len * t, by, bh)));
        val.attr('opacity', 0).transition().delay(900 + i * 150).duration(300).attr('opacity', 1);
      }
      const move = (ev) => {
        const [px, py] = local(el, ev);
        bar.classed('on', true);
        showTip(el, tip, px, py, { value: num(r[o.value]) + (o.unit || ''), label: r[o.label], note: o.note ? o.note(r) : '', src: srcLine(r) });
      };
      svg.append('rect').attr('class', 'hit').attr('x', 0).attr('y', top).attr('width', W).attr('height', rowH)
        .on('pointermove', move).on('pointerdown', move).on('pointerleave', () => { hideTip(tip); bar.classed('on', false); });
    });
  }
  dash.draw('commands', (el) => {
    const got = gate(el, ['botnets']); if (!got) return;
    const rows = got[0].filter((b) => b.commands != null).sort((a, b) => b.commands - a.commands)
      .map((b) => ({ ...b, source: b.commands_source, ref: b.commands_ref }));
    bars(el, 'commands', rows, { label: 'name', value: 'commands', labelWidth: 96, stackBelow: 0, color: () => C.ember, note: (r) => r.commands_text + ' attack commands' });
  });
  dash.draw('shields', (el) => {
    const got = gate(el, ['shields']); if (!got) return;
    const rows = got[0].slice().sort((a, b) => b.tbps - a.tbps);
    bars(el, 'shields', rows, { label: 'name', value: 'tbps', unit: ' Tbps', labelWidth: 250, stackBelow: 760, color: (r) => (r.side === 'Attack' ? C.ember : C.ice), pulse: (r) => r.side === 'Attack', note: (r) => r.side + ': ' + r.text });
  });
  dash.draw('where', (el) => {
    const got = gate(el, ['kimwolf_countries', 'kimwolf_rest']); if (!got) return;
    const rows = got[0].slice().sort((a, b) => b.pct - a.pct).concat(got[1].map((r) => ({ ...r, rest: true })));
    bars(el, 'where', rows, { label: 'country', value: 'pct', unit: '%', labelWidth: 150, stackBelow: 480, color: (r) => (r.rest ? C.off : C.ember), note: (r) => (r.rest ? 'Computed: 100% minus the five countries listed' : 'Share of Kimwolf’s infected devices') });
  });

  // ---------- section links ----------
  const go = (id, smooth) => {
    const t = document.getElementById(id);
    if (!t) return false;
    t.scrollIntoView({ behavior: smooth && motion() ? 'smooth' : 'auto', block: 'start' });
    return true;
  };
  // In-page links anywhere on the page, including the source numbers drawn later: one listener on the root.
  document.querySelectorAll('#flare-charts').forEach((root) => {
    root.addEventListener('click', (e) => {
      const a = e.target && e.target.closest ? e.target.closest('a') : null;
      const href = a ? a.getAttribute('href') || '' : '';
      if (!href.startsWith('#') || href.length < 2) return;
      const id = decodeURIComponent(href.slice(1));
      if (!go(id, true)) return;
      e.preventDefault();
      dash.setLink(id);
      const t = document.getElementById(id);
      if (t && t.tagName === 'LI') { t.classList.add('hl'); setTimeout(() => t.classList.remove('hl'), 2400); }
    });
  });
  if (location.hash && location.hash.length > 1) setTimeout(() => go(decodeURIComponent(location.hash.slice(1)), false), 400);
})();
