/**
 * VoltMind AI — AI readiness self-assessment (design system v2 page)
 *
 * Scores the answers out of 100, shows a level, recommendations and next steps,
 * and lets the visitor send the result to VoltMind through /api/lead.
 * Needs js/site.js (window.VMSite) for the shared lead-submission helpers.
 */
(function () {
  'use strict';

  var form = document.getElementById('aiAssessmentForm');
  if (!form) return;

  var RAW_MAX = 105;   // 20 (size) + 10 (industry) + 30 (in place) + 20 (goals) + 25 (familiarity)
  var el = function (id) { return document.getElementById(id); };
  var last = null;

  function checked(prefix) {
    var boxes = form.querySelectorAll('[name^="' + prefix + '"]'), on = [];
    for (var i = 0; i < boxes.length; i++) if (boxes[i].checked) on.push(boxes[i].name);
    return { on: on, total: boxes.length };
  }
  function labelOf(select) { return select.options[select.selectedIndex] ? select.options[select.selectedIndex].text : ''; }

  // Pure scoring so it can be tested: returns { score, level, recommendations, nextSteps }.
  function assess(a) {
    var raw = 0, rec = [], next = [];
    raw += a.size === '200+' ? 20 : (a.size === '11-50' || a.size === '51-200') ? 15 : a.size === '1-10' ? 10 : 0;
    if (a.industry) raw += 10;
    raw += a.techTotal ? (a.tech.length / a.techTotal) * 30 : 0;
    raw += a.needTotal ? (a.needs.length / a.needTotal) * 20 : 0;
    raw += a.knowledge === 'advanced' ? 25 : a.knowledge === 'moderate' ? 20 : a.knowledge === 'basic' ? 10 : 0;
    var score = Math.max(0, Math.min(100, Math.round(raw / RAW_MAX * 100)));

    if (a.tech.indexOf('hasCloudTools') < 0) rec.push('Move core work onto cloud-based tools. It makes AI far easier to connect.');
    if (a.tech.indexOf('hasDataAnalytics') < 0) rec.push('Start tracking a few key numbers, so you can tell whether a change helped.');
    if (a.tech.indexOf('hasAutomation') < 0) rec.push('Pick one repetitive task and automate it with simple tools first.');
    if (a.knowledge === 'none') rec.push('Give your team a basic grounding in what AI can and cannot do.');
    if (!a.needs.length) rec.push('Decide what you want to improve. A clear goal matters more than the technology.');
    if (!rec.length) rec.push('The basics are in place. Choose one workflow and test AI on it.');

    var level;
    if (score >= 80) { level = 'Ready to start: choose a first project'; next = ['Pick the workflow with the clearest payoff', 'Agree how you will measure it', 'Plan a small first build']; }
    else if (score >= 60) { level = 'Nearly there: firm up the foundations'; next = ['Tidy up how key data is collected', 'Give the team hands-on time with AI tools', 'Start with one simple automation']; }
    else if (score >= 40) { level = 'Early stage: some groundwork first'; next = ['Move core processes off paper and spreadsheets', 'Adopt cloud-based tools where it is easy', 'Begin collecting and organizing your data']; }
    else { level = 'Starting out: get the basics in place'; next = ['List the tools and systems you rely on today', 'Choose one process to digitize first', 'Come back to AI once that is running']; }
    return { score: score, level: level, recommendations: rec, nextSteps: next };
  }
  window.VMAssessment = { assess: assess };   // exposed for tests

  function fill(list, items) {
    list.textContent = '';
    items.forEach(function (text) { var li = document.createElement('li'); li.textContent = text; list.appendChild(li); });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var size = el('companySize'), industry = el('industry'), status = el('assessmentStatus');
    var site = window.VMSite;
    if (!size.value) { if (site) site.invalid(size, status, 'Choose your company size.'); else size.focus(); return; }
    if (!industry.value) { if (site) site.invalid(industry, status, 'Choose your industry.'); else industry.focus(); return; }
    if (site) site.setStatus(status, '', null);

    var tech = checked('has'), needs = checked('need'), knowledge = el('aiKnowledge');
    var answers = { size: size.value, industry: industry.value, tech: tech.on, techTotal: tech.total, needs: needs.on, needTotal: needs.total, knowledge: knowledge.value };
    var r = assess(answers);
    last = { answers: answers, result: r, labels: { size: labelOf(size), industry: labelOf(industry), knowledge: labelOf(knowledge) } };

    el('readinessScore').textContent = String(r.score);
    el('readinessBar').style.transform = 'scaleX(' + (r.score / 100) + ')';
    el('readinessLevel').textContent = r.level;
    el('readinessEmpty').hidden = true;
    fill(el('aiRecommendations'), r.recommendations);
    fill(el('nextSteps'), r.nextSteps);
    el('readinessDetail').hidden = false;
    var panel = el('assessmentResults');
    if (panel.getBoundingClientRect().top > window.innerHeight * 0.6 || panel.getBoundingClientRect().top < 0) {
      panel.scrollIntoView({ behavior: document.documentElement.classList.contains('motion') ? 'smooth' : 'auto', block: 'start' });
    }
  });

  // Send the result to VoltMind. Uses the "contact" lead type so the answers arrive in the message.
  var send = el('emailForm');
  if (send) {
    send.addEventListener('submit', function (e) {
      e.preventDefault();
      var site = window.VMSite, status = el('emailStatus'), btn = send.querySelector('button[type="submit"]');
      var name = el('assess-name'), email = el('assess-email'), consent = el('assess-privacy'), hp = send.querySelector('[name="website"]');
      if (!site || !last) return;
      var value = email.value.trim();
      if (!site.EMAIL_RE.test(value)) return site.invalid(email, status, 'Enter a valid email address, like name@company.com.');
      if (!consent.checked) return site.invalid(consent, status, 'Tick the box to agree before sending.');
      var a = last.answers, r = last.result;
      var message = 'AI readiness self-assessment result: ' + r.score + ' out of 100 (' + r.level + '). ' +
        'Company size: ' + last.labels.size + '. Industry: ' + last.labels.industry + '. ' +
        'In place: ' + (a.tech.join(', ') || 'none ticked') + '. Wants to improve: ' + (a.needs.join(', ') || 'none ticked') + '. ' +
        'Familiarity with AI: ' + last.labels.knowledge + '.';
      site.setStatus(status, '', null);
      site.busy(btn, true, 'Sending…');
      site.submitLead('contact', {
        firstname: name.value.trim(), lastname: '', email: value, phone: '', company: '', industry: a.industry,
        interest: 'AI readiness self-assessment', budget: '', message: message, privacy: consent.checked, website: hp ? hp.value : ''
      }).then(function () {
        send.reset();
        site.setStatus(status, 'Sent. We will reply to ' + value + '.', 'success');
      }).catch(function (err) {
        site.setStatus(status, err.message, 'error');
      }).then(function () { site.busy(btn, false); });
    });
  }
})();
