/**
 * VoltMind AI — savings estimate core (no DOM).
 *
 * Shared by the savings estimator page and the contact page, which rebuilds the
 * visitor's numbers from the link instead of trusting any text in it.
 *
 * Honesty rules (do not change without Tony's say-so):
 * - Every number comes from the visitor. The site supplies only the formula and
 *   the default of 50 working weeks, which the visitor can change.
 * - The range is the visitor's own "from / to" share, never a multiplier we pick.
 * - Costs start empty. No net figure or break-even is shown until a cost is typed.
 * - One task row of 5 people x 8 h x $35 x 40% must equal the homepage's $28,000.
 */
(function (root) {
  'use strict';

  var FORMAT = 1;
  var MAX_ROWS = 8, MAX_LABEL = 40;
  // [min, max] for every visitor-typed number; anything outside is clamped
  var LIMITS = {
    people: [0, 1000], hours: [0, 60], rate: [0, 1000], lo: [0, 100], hi: [0, 100],
    count: [0, 100000], cost: [0, 1000000], weeks: [1, 52], build: [0, 10000000], monthly: [0, 1000000]
  };

  function num(v, key) {
    var n = typeof v === 'number' ? v : parseFloat(v);
    if (!isFinite(n)) return 0;
    var l = LIMITS[key];
    return n < l[0] ? l[0] : (n > l[1] ? l[1] : n);
  }
  // A cost the visitor has not typed stays null, which means "not given".
  function optional(v, key) {
    if (v === null || v === undefined || v === '') return null;
    var n = parseFloat(v);
    return isFinite(n) ? num(n, key) : null;
  }
  function cleanLabel(s) {
    return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX_LABEL);
  }
  function orderRange(lo, hi) { return lo <= hi ? [lo, hi] : [hi, lo]; }

  /** Normalise any input into a safe state object. */
  function normalise(s) {
    s = s || {};
    var rows = (Array.isArray(s.rows) ? s.rows : []).slice(0, MAX_ROWS).map(function (r) {
      r = r || {};
      var range = orderRange(num(r.lo, 'lo'), num(r.hi, 'hi'));
      return { label: cleanLabel(r.label), people: num(r.people, 'people'), hours: num(r.hours, 'hours'), rate: num(r.rate, 'rate'), lo: range[0], hi: range[1] };
    });
    var e = s.errors || {};
    var er = orderRange(num(e.lo, 'lo'), num(e.hi, 'hi'));
    return {
      weeks: s.weeks == null || s.weeks === '' ? 50 : num(s.weeks, 'weeks'),
      rows: rows,
      errors: { count: num(e.count, 'count'), cost: num(e.cost, 'cost'), lo: er[0], hi: er[1] },
      build: optional(s.build, 'build'),
      monthly: optional(s.monthly, 'monthly')
    };
  }

  /** The whole calculation, as one pure function. */
  function estimate(input) {
    var s = normalise(input);
    var out = { state: s, rows: [], low: { savings: 0, hours: 0 }, high: { savings: 0, hours: 0 }, errorsYear: 0 };
    s.rows.forEach(function (r) {
      var hoursYear = r.people * r.hours * s.weeks;
      var costYear = hoursYear * r.rate;
      var row = {
        hoursYear: hoursYear, costYear: costYear,
        low: { savings: costYear * r.lo / 100, hours: hoursYear * r.lo / 100 },
        high: { savings: costYear * r.hi / 100, hours: hoursYear * r.hi / 100 }
      };
      out.rows.push(row);
      out.low.savings += row.low.savings; out.low.hours += row.low.hours;
      out.high.savings += row.high.savings; out.high.hours += row.high.hours;
    });
    var e = s.errors;
    out.errorsYear = e.count * 12 * e.cost;
    out.low.savings += out.errorsYear * e.lo / 100;
    out.high.savings += out.errorsYear * e.hi / 100;
    out.mid = { savings: (out.low.savings + out.high.savings) / 2, hours: (out.low.hours + out.high.hours) / 2 };

    out.hasCosts = s.build !== null || s.monthly !== null;
    if (out.hasCosts) {
      var build = s.build || 0, monthly = s.monthly || 0;
      ['low', 'mid', 'high'].forEach(function (k) {
        var sc = out[k];
        sc.monthlyNet = sc.savings / 12 - monthly;
        sc.firstYearNet = sc.savings - build - monthly * 12;
        // null = never pays back at these numbers
        sc.breakEvenMonths = sc.monthlyNet > 0 ? build / sc.monthlyNet : null;
      });
    }
    return out;
  }

  // ---- link format: compact, versioned, numbers only (labels only in share links) ----
  function n(x) { return String(Math.round(x * 100) / 100); }

  function encode(input, withLabels) {
    var s = normalise(input), p = [];
    p.push('f=' + FORMAT);
    if (s.weeks !== 50) p.push('w=' + n(s.weeks));
    if (s.rows.length) p.push('t=' + s.rows.map(function (r) { return [r.people, r.hours, r.rate, r.lo, r.hi].map(n).join('-'); }).join('_'));
    if (withLabels && s.rows.some(function (r) { return r.label; })) p.push('l=' + s.rows.map(function (r) { return encodeURIComponent(r.label); }).join('|'));
    var e = s.errors;
    if (e.count || e.cost || e.lo || e.hi) p.push('e=' + [e.count, e.cost, e.lo, e.hi].map(n).join('-'));
    if (s.build !== null) p.push('b=' + n(s.build));
    if (s.monthly !== null) p.push('m=' + n(s.monthly));
    return p.join('&');
  }

  function decode(str) {
    var q = {};
    String(str || '').replace(/^[#?]/, '').split('&').forEach(function (kv) {
      var i = kv.indexOf('=');
      if (i > 0) q[kv.slice(0, i)] = kv.slice(i + 1);
    });
    if (q.f !== String(FORMAT) || !q.t) return null;
    var labels = q.l ? q.l.split('|') : [];
    var rows = q.t.split('_').slice(0, MAX_ROWS).map(function (chunk, i) {
      var v = chunk.split('-');
      var label = '';
      try { label = labels[i] ? decodeURIComponent(labels[i]) : ''; } catch (err) { label = ''; }
      return { label: label, people: v[0], hours: v[1], rate: v[2], lo: v[3], hi: v[4] };
    });
    var ev = q.e ? q.e.split('-') : [];
    return normalise({
      weeks: q.w, rows: rows,
      errors: { count: ev[0], cost: ev[1], lo: ev[2], hi: ev[3] },
      build: q.b, monthly: q.m
    });
  }

  var api = { FORMAT: FORMAT, MAX_ROWS: MAX_ROWS, MAX_LABEL: MAX_LABEL, LIMITS: LIMITS, normalise: normalise, estimate: estimate, encode: encode, decode: decode };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VMEstimate = api;
})(this);
