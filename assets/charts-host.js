/* Flare Watch: the charts. Turns window.FLARE (data/monitor.js) into the rows each chart reads, works out the
   computed figures (charts-calcs.js) and draws every [data-draw] element inside #flare-charts (charts.js).
   No numbers live here: change data/monitor.js, not this file. By Astra. Built with Claude, 2026-12-13. */
(function () {
  const F = window.FLARE;
  const S = F.SOURCES;
  const C = F.charts;
  const ref = (n) => ({ source: S[n].p + ': ' + S[n].t, source_url: S[n].u, ref: n });
  const has = (v) => v !== undefined && v !== null;
  const M = F.model;

  const sets = {
    records: F.records.map((r) => ({ when: r.when, year: r.x, tbps: r.tbps, note: r.note, ...ref(r.src) })),
    capacity: F.capacity.map((r) => ({ when: r.when, year: r.x, tbps: r.tbps, ...ref(r.src) })),
    model: [{
      today: M.now, horizon: M.end, record_tbps: M.record, base_rate: M.baseRate, boom_multiple: M.boomMultiple,
      capacity_rate: M.capacityRate, capacity_from_year: M.capacityFrom.x, capacity_from_tbps: M.capacityFrom.tbps,
      long_run_rate: M.longRunRate, early_capacity_rate: M.earlyCapacityRate
    }],
    q3_2026: C.q3.map((r) => ({ metric: r.metric, value: r.value, label: r.label, ...ref(r.src) })),
    // 'Q1 26' -> 'Q1 2026'
    giants: F.giants.bars.map((b) => ({ quarter: b.label.replace(/^(Q\d) (\d\d)$/, '$1 20$2'), attacks: b.n, ...ref(b.src) })),
    swarms: F.swarms.bars.map((b) => ({ period: b.label.replace('*', ''), millions: b.n, note: b.note || '', ...ref(b.src) })),
    botnets: C.botnets.map((b) => ({
      name: b.name, status: b.status, since: b.since,
      devices: has(b.devices) ? b.devices : null, devices_text: b.devicesText || '',
      commands: has(b.commands) ? b.commands : null, commands_text: b.commandsText || '',
      what: b.what, ...ref(b.src),
      commands_ref: has(b.commands) ? b.commandsSrc : null,
      commands_source: has(b.commands) ? S[b.commandsSrc].p + ': ' + S[b.commandsSrc].t : ''
    })),
    shields: C.shields.map((s) => ({ name: s.name, side: s.side, tbps: s.tbps, text: s.text, ...ref(s.src) })),
    kimwolf_countries: F.sources.kimwolf.rows.map((r) => ({ country: r.name, pct: r.pct, ...ref(F.sources.kimwolf.src) })),
    ddos_sources_h1: F.sources.h1.rows.map((r, i) => ({ rank: i + 1, country: r.name, pct: r.pct, ...ref(F.sources.h1.src) })),
    references: S.map((s, n) => s && { n, title: s.t, publisher: s.p, date: s.d, url: s.u }).filter(Boolean)
  };

  // The small part of a dashboard runtime that charts.js and charts-calcs.js use.
  const calcs = {};
  const draws = [];
  const data = (id) => {
    if (calcs[id]) return calcs[id].res || { status: 'loading', data: null };
    return sets[id] ? { status: 'ok', data: sets[id] } : { status: 'missing', data: [] };
  };
  window.dash = {
    data,
    calc(id, spec) { calcs[id] = { spec }; },
    draw(name, spec) { draws.push({ name, spec }); },
    setLink(id) { try { history.replaceState(null, '', '#' + id); } catch (e) { /* file:// pages */ } }
  };

  function runCalcs() {
    for (const id in calcs) {
      const c = calcs[id];
      const ins = c.spec.inputs.map(data);
      if (!ins.every((r) => r.status === 'ok')) continue;
      try { c.res = { status: 'ok', data: c.spec.fn(...ins.map((r) => r.data)) }; } catch (e) { c.res = { status: 'error', data: null }; console.error('charts: ' + id, e); }
    }
  }

  function run() {
    const root = document.getElementById('flare-charts');
    if (!root) return;
    draws.forEach(({ name, spec }) => root.querySelectorAll('[data-draw="' + name + '"]').forEach((el) => {
      try {
        if (typeof spec === 'function') spec(el);
        else {
          if (!el.__fw) { el.replaceChildren(); el.__fw = spec.mount(el) || {}; }
          if (spec.update) spec.update(el, el.__fw);
        }
      } catch (e) { console.error('charts: ' + name, e); }
    }));
  }

  // Scripts sit at the end of <body>, so every chart is registered by DOMContentLoaded.
  document.addEventListener('DOMContentLoaded', () => {
    runCalcs();
    run();
    const root = document.getElementById('flare-charts');
    if (!root || !window.ResizeObserver) return;
    let w = root.clientWidth;
    new ResizeObserver(() => { if (root.clientWidth !== w) { w = root.clientWidth; run(); } }).observe(root);
  });
})();
