/**
 * VoltMind AI — savings estimator page (savings-estimator.html).
 * All math lives in js/estimate-core.js (window.VMEstimate), which is tested on its own.
 * Visitor input is only ever written back through .value and textContent.
 */
(function () {
  'use strict';
  var E = window.VMEstimate;
  var form = document.querySelector('[data-estimator]');
  if (!E || !form) return;

  var doc = document;
  var rowsEl = form.querySelector('[data-est-rows]');
  var tpl = doc.getElementById('est-row-template');
  var addBtn = form.querySelector('[data-est-add]');
  var panel = doc.querySelector('.est-result');
  function out(name) { return panel.querySelector('[data-est-out="' + name + '"]'); }
  var contactLink = panel.querySelector('[data-est-contact]');
  var copyBtn = panel.querySelector('[data-est-copy]');
  var money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  var count = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  var rowSeq = 0, liveTimer = 0;

  function $m(x) { return money.format(Math.round(x)); }
  function range(a, b, fmt) { return Math.round(a) === Math.round(b) ? fmt(a) : fmt(a) + ' to ' + fmt(b); }

  // ---- rows ------------------------------------------------------------------
  function addRow(values) {
    if (rowsEl.children.length >= E.MAX_ROWS) return null;
    var li = tpl.content.firstElementChild.cloneNode(true);
    var id = 'est-r' + (++rowSeq);
    li.querySelectorAll('[data-row]').forEach(function (input) {
      var key = input.getAttribute('data-row');
      input.id = id + '-' + key;
      var label = li.querySelector('[data-for="' + key + '"]');
      if (label) label.setAttribute('for', input.id);
      if (values && values[key] !== undefined && values[key] !== null && values[key] !== '') input.value = values[key];
    });
    li.querySelector('[data-est-remove]').addEventListener('click', function () {
      var next = li.nextElementSibling || li.previousElementSibling;
      li.remove();
      if (!rowsEl.children.length) addRow();
      renumber(); update();
      var focusTo = next && next.querySelector('input');
      (focusTo || addBtn).focus();
    });
    rowsEl.appendChild(li);
    renumber();
    return li;
  }
  function renumber() {
    var rows = rowsEl.children, only = rows.length === 1;
    for (var i = 0; i < rows.length; i++) {
      rows[i].querySelector('.est__row-num').textContent = 'Task ' + (i + 1);
      rows[i].querySelector('[data-est-remove]').hidden = only;
      rows[i].querySelector('[data-est-remove]').setAttribute('aria-label', 'Remove task ' + (i + 1));
    }
    addBtn.hidden = rows.length >= E.MAX_ROWS;
  }

  // ---- read the form into a state object (blank inputs stay blank) ------------
  function val(el) { return el ? el.value.trim() : ''; }
  function field(name) { return form.querySelector('[data-est="' + name + '"]'); }
  function readState() {
    var rows = [];
    Array.prototype.forEach.call(rowsEl.children, function (li) {
      var r = {};
      li.querySelectorAll('[data-row]').forEach(function (input) { r[input.getAttribute('data-row')] = val(input); });
      rows.push(r);
    });
    return {
      weeks: val(field('weeks')),
      rows: rows,
      errors: { count: val(field('errors.count')), cost: val(field('errors.cost')), lo: val(field('errors.lo')), hi: val(field('errors.hi')) },
      build: val(field('build')),
      monthly: val(field('monthly'))
    };
  }
  function rowIsFilled(r) { return r.people > 0 && r.hours > 0 && r.rate > 0 && r.hi > 0; }

  // ---- render ----------------------------------------------------------------
  function update() {
    var raw = readState();
    var res = E.estimate(raw), s = res.state;
    var any = s.rows.some(rowIsFilled) || res.errorsYear > 0 && s.errors.hi > 0;

    out('empty').hidden = any;
    out('range').textContent = range(res.low.savings, res.high.savings, $m);
    out('mid').textContent = any && Math.round(res.low.savings) !== Math.round(res.high.savings) ? 'Middle of your range: ' + $m(res.mid.savings) : '';
    out('hours').textContent = any && res.high.hours > 0 ? range(res.low.hours, res.high.hours, function (h) { return count.format(h); }) + ' hours of work handed back to your team' : '';

    // costs: only once the visitor has typed one
    var costs = out('costs');
    costs.hidden = !(any && res.hasCosts);
    if (any && res.hasCosts) {
      out('monthly').textContent = range(res.low.monthlyNet, res.high.monthlyNet, $m);
      out('year1').textContent = range(res.low.firstYearNet, res.high.firstYearNet, $m);
      var pb;
      if (res.high.breakEvenMonths === null) pb = 'Not at these numbers. The running cost is as large as the savings or larger.';
      else if (res.low.breakEvenMonths === null) pb = 'Only at the hopeful end of your range, in about ' + months(res.high.breakEvenMonths) + '.';
      else if (res.high.breakEvenMonths === 0) pb = 'From the first month.';
      else pb = 'In about ' + (Math.ceil(res.low.breakEvenMonths) === Math.ceil(res.high.breakEvenMonths) ? months(res.low.breakEvenMonths) : Math.max(1, Math.ceil(res.high.breakEvenMonths)) + ' to ' + months(res.low.breakEvenMonths)) + '.';
      out('payback').textContent = pb;
    }

    // the working, line by line
    var ul = out('formula');
    ul.textContent = '';
    s.rows.forEach(function (r, i) {
      if (!rowIsFilled(r)) return;
      line(ul, (r.label || 'Task ' + (i + 1)) + ': ' + fmtN(r.people) + ' × ' + fmtN(r.hours) + ' h × ' + fmtN(s.weeks) + ' weeks × $' + fmtN(r.rate) +
        ' = ' + $m(res.rows[i].costYear) + ' a year, × ' + pct(r.lo, r.hi));
    });
    if (res.errorsYear > 0) line(ul, 'Mistakes: ' + fmtN(s.errors.count) + ' a month × 12 × $' + fmtN(s.errors.cost) + ' = ' + $m(res.errorsYear) + ' a year, × ' + pct(s.errors.lo, s.errors.hi));
    if (res.hasCosts) line(ul, 'Costs: ' + $m(s.build || 0) + ' once, plus ' + $m(s.monthly || 0) + ' a month');
    if (!ul.children.length) line(ul, 'Your numbers and the formula will be listed here.');

    // hand-offs carry validated numbers, never prose (labels stay out of the contact link)
    contactLink.href = 'contact.html?source=savings-estimator&' + E.encode(s, false);
    var hash = any ? E.encode(s, true) : '';
    if (window.history && history.replaceState) history.replaceState(null, '', hash ? '#' + hash : location.pathname + location.search);
    copyBtn.disabled = !any;
    out('copied').textContent = '';

    peekText = any ? range(res.low.savings, res.high.savings, $m) + ' a year' : '';
    if (peek) peek.querySelector('.est-peek__value').textContent = peekText;
    syncPeek();

    clearTimeout(liveTimer);
    liveTimer = setTimeout(function () {
      out('live').textContent = any ? 'Estimate ' + range(res.low.savings, res.high.savings, $m) + ' per year.' : '';
    }, 800);
  }
  // Phone summary bar: shown while the visitor is filling the form and the result is off screen.
  var peek = doc.querySelector('[data-est-peek]'), peekText = '', resultInView = false;
  function syncPeek() { if (peek) peek.classList.toggle('is-on', !!peekText && !resultInView); }
  if (peek && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { resultInView = en[0].isIntersecting; syncPeek(); }).observe(panel);
  }
  function line(ul, text) { var li = doc.createElement('li'); li.textContent = text; ul.appendChild(li); }
  function fmtN(x) { return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(x); }
  function pct(lo, hi) { return lo === hi ? fmtN(lo) + '%' : fmtN(lo) + '% to ' + fmtN(hi) + '%'; }
  function months(m) { var n = Math.max(1, Math.ceil(m)); return n + (n === 1 ? ' month' : ' months'); }

  // ---- start: from a share link or the homepage hand-off, else one empty row ---
  function load(state) {
    rowsEl.textContent = '';
    state.rows.forEach(function (r) { addRow(r); });
    if (!state.rows.length) addRow();
    if (state.weeks !== 50) field('weeks').value = state.weeks;
    var e = state.errors;
    if (e.count || e.cost || e.lo || e.hi) {
      field('errors.count').value = e.count; field('errors.cost').value = e.cost; field('errors.lo').value = e.lo; field('errors.hi').value = e.hi;
    }
    if (state.build !== null) field('build').value = state.build;
    if (state.monthly !== null) field('monthly').value = state.monthly;
  }
  var initial = E.decode(location.hash) || E.decode(location.search);
  if (initial) load(initial); else addRow();

  form.addEventListener('input', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  addBtn.addEventListener('click', function () {
    var li = addRow();
    update();
    if (li) li.querySelector('input').focus();
  });
  copyBtn.addEventListener('click', function () {
    var url = location.href, msg = out('copied');
    function done(ok) { msg.textContent = ok ? 'Link copied. Anyone with it sees these numbers.' : 'Copy this link from the address bar.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
    else done(false);
  });
  update();
})();
