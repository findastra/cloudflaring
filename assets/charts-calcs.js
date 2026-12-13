/* Flare Watch: the charts. Worked-out figures, computed in the browser from data/monitor.js (see charts-host.js). */
dash.calc('stats', {
  title: 'Headline figures (computed)',
  description: 'Shares, growth multiples and projections worked out from the records, capacity, model, giants and shields files.',
  inputs: ['records', 'capacity', 'model', 'giants', 'shields'],
  fn: (records, capacity, model, giants, shields) => {
    if (!records.length || !capacity.length || !model.length) return [];
    const m = model[0];
    const r1 = (v) => Math.round(v * 10) / 10;
    const pick = (rows, better) => rows.reduce((a, r) => (better(r, a) ? r : a));
    const record = pick(records, (r, a) => r.tbps > a.tbps);
    const firstRecord = pick(records, (r, a) => r.year < a.year);
    const cap = pick(capacity, (r, a) => r.year > a.year);
    const firstCap = pick(capacity, (r, a) => r.year < a.year);
    const shield = shields.filter((s) => s.side === 'Shield');
    const biggestShield = shield.length ? pick(shield, (r, a) => r.tbps > a.tbps) : null;
    // Boom case: record x boom^(t - today) meets capacity_from x (1 + capacity_rate)^(t - capacity_from_year)
    const lb = Math.log(m.boom_multiple);
    const lc = Math.log(1 + m.capacity_rate);
    const meet = (Math.log(m.capacity_from_tbps) - Math.log(m.record_tbps) + m.today * lb - m.capacity_from_year * lc) / (lb - lc);
    const meetTbps = m.record_tbps * Math.pow(m.boom_multiple, meet - m.today);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const q2 = giants.find((g) => g.quarter === 'Q2 2026');
    const q3 = giants.find((g) => g.quarter === 'Q3 2026');
    return [{
      record_tbps: record.tbps,
      capacity_tbps: cap.tbps,
      share_pct: r1(record.tbps / cap.tbps * 100),
      share_biggest_shield_pct: biggestShield ? r1(record.tbps / biggestShield.tbps * 100) : null,
      record_growth_x: r1(record.tbps / firstRecord.tbps),
      capacity_growth_x: r1(cap.tbps / firstCap.tbps),
      base_rate_pct: Math.round(m.base_rate * 100),
      capacity_rate_pct: Math.round(m.capacity_rate * 100),
      boom_x: m.boom_multiple,
      boom_meets_year: r1(meet),
      boom_meets_when: months[Math.floor((meet - Math.floor(meet)) * 12)] + ' ' + Math.floor(meet),
      boom_meets_pbps: r1(meetTbps / 1000),
      base_horizon_tbps: Math.round(m.record_tbps * Math.pow(1 + m.base_rate, m.horizon - m.today)),
      capacity_horizon_pbps: r1(m.capacity_from_tbps * Math.pow(1 + m.capacity_rate, m.horizon - m.capacity_from_year) / 1000),
      giants_drop_pct: q2 && q3 ? Math.round((q2.attacks - q3.attacks) / q2.attacks * 100) : null
    }];
  }
});

dash.calc('paths', {
  title: 'Projection lines (computed)',
  description: 'Month-by-month extrapolation of Cloudflare’s own growth rates from the model file: not a forecast.',
  inputs: ['model'],
  fn: (model) => {
    if (!model.length) return [];
    const m = model[0];
    const rows = [];
    for (let year = m.capacity_from_year; year <= m.horizon + 1e-9; year += 1 / 12) {
      const after = year >= m.today;
      rows.push({
        year: Math.round(year * 1000) / 1000,
        capacity_tbps: Math.round(m.capacity_from_tbps * Math.pow(1 + m.capacity_rate, year - m.capacity_from_year) * 10) / 10,
        decade_pace_tbps: after ? Math.round(m.record_tbps * Math.pow(1 + m.base_rate, year - m.today) * 10) / 10 : null,
        boom_pace_tbps: after ? Math.round(m.record_tbps * Math.pow(m.boom_multiple, year - m.today) * 10) / 10 : null
      });
    }
    return rows;
  }
});

dash.calc('kimwolf_rest', {
  title: 'Kimwolf: rest of the world (computed)',
  description: 'The share of Kimwolf’s infected devices outside the five countries listed: 100% minus their shares.',
  inputs: ['kimwolf_countries'],
  fn: (countries) => {
    if (!countries.length) return [];
    const listed = countries.reduce((sum, c) => sum + c.pct, 0);
    return [{ country: 'Rest of the world', pct: Math.round((100 - listed) * 100) / 100 }];
  }
});
