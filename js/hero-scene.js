/**
 * VoltMind AI — hero scene
 *
 * A code-rendered "film" scrubbed by scroll: scattered manual work (documents,
 * emails, spreadsheets, tickets) -> an AI core ignites -> everything is read,
 * routed and stacked into the systems a business already uses.
 *
 * The whole picture is a pure function of (progress 0..1, time). Nothing is
 * accumulated between frames, so scrubbing backwards is exact. Time only adds
 * ambient drift on top.
 *
 * Canvas 2D on purpose: crisp text, tiny payload, sprites pre-rendered once.
 * Exposes window.VMHero = { create(canvas, opts), still(canvas, progress) }.
 */
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var FONT = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
  var C = {
    navy: '#0F172A', deep: '#0A101F', electric: '#2563EB', paper: '#F8FAFC',
    border: '#E2E8F0', rule: '#CBD5E1', slate: '#64748B', slate4: '#94A3B8',
    success: '#059669', amber: '#F59E0B', red: '#DC2626', white: '#FFFFFF'
  };

  // ---- timeline (scroll progress) -----------------------------------------
  var T = {
    ign0: 0.33, ign1: 0.40,        // core ignition
    proc0: 0.45, proc1: 0.87,      // cards are processed inside this window
    dur: 0.13,                     // one card's journey
    split: 0.48                    // share of the journey spent reaching the core
  };

  // ---- math ----------------------------------------------------------------
  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function bez(p0, p1, p2, p3, t) {
    var u = 1 - t;
    return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
  }

  // ---- card artwork ----------------------------------------------------------
  var TYPES = {
    doc:     { w: 132, h: 168, chaos: ['Needs review', C.amber], done: 'Filed',    lane: 3 },
    email:   { w: 176, h: 112, chaos: ['Unread',       C.red],   done: 'Replied',  lane: 0 },
    sheet:   { w: 176, h: 128, chaos: ['Out of date',  C.amber], done: 'Synced',   lane: 1 },
    ticket:  { w: 168, h: 104, chaos: ['Waiting',      C.amber], done: 'Resolved', lane: 2 },
    invoice: { w: 132, h: 168, chaos: ['Overdue',      C.red],   done: 'Matched',  lane: 1 },
    form:    { w: 132, h: 156, chaos: ['Incomplete',   C.amber], done: 'Entered',  lane: 0 }
  };
  var TYPE_MIX = ['email', 'email', 'email', 'email', 'doc', 'doc', 'doc', 'sheet', 'sheet', 'sheet',
    'ticket', 'ticket', 'ticket', 'ticket', 'invoice', 'invoice', 'invoice', 'form', 'form'];
  var OUTPUTS = ['CRM', 'Accounting', 'Help desk', 'Shared drive'];
  var INPUTS = ['Email', 'Web forms', 'Documents', 'Calls & chat'];
  var SS = 2;      // sprite supersampling
  var PAD = 14;    // sprite padding (room for blur)

  function rrect(ctx, x, y, w, h, r) {
    if (ctx.beginPath) ctx.beginPath();   // Path2D has no beginPath
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function bar(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    rrect(ctx, x, y, w, h, h / 2);
    ctx.fill();
  }

  function drawCard(ctx, name, done) {
    var t = TYPES[name], w = t.w, h = t.h, i;
    rrect(ctx, 0, 0, w, h, 10);
    ctx.fillStyle = C.paper; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = C.border; ctx.stroke();

    if (name === 'doc') {
      bar(ctx, 14, 16, 64, 8, C.navy);
      var dw = [104, 92, 100, 58, 0, 104, 84, 96];
      for (i = 0; i < dw.length; i++) if (dw[i]) bar(ctx, 14, 38 + i * 11, dw[i], 5, C.rule);
    } else if (name === 'email') {
      ctx.fillStyle = '#D3E0FB'; ctx.beginPath(); ctx.arc(26, 26, 12, 0, TAU); ctx.fill();
      bar(ctx, 46, 18, 62, 7, C.navy);
      bar(ctx, 46, 30, 40, 5, C.rule);
      bar(ctx, w - 38, 19, 24, 5, C.rule);
      ctx.fillStyle = C.navy; ctx.font = '600 11px ' + FONT; ctx.textBaseline = 'alphabetic';
      ctx.fillText('Re: Fwd: Invoice?', 14, 60);
      bar(ctx, 14, 68, 148, 5, C.rule);
    } else if (name === 'sheet') {
      ctx.fillStyle = C.electric; rrect(ctx, 12, 12, w - 24, 16, 3); ctx.fill();
      ctx.strokeStyle = C.border; ctx.lineWidth = 1;
      for (i = 1; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(12, 28 + i * 14); ctx.lineTo(w - 12, 28 + i * 14); ctx.stroke(); }
      for (i = 1; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(12 + i * 38, 28); ctx.lineTo(12 + i * 38, 84); ctx.stroke(); }
      for (i = 0; i < 12; i++) {
        var col = i % 4, row = (i / 4) | 0;
        if (!done && i === 6) { ctx.fillStyle = '#FBE0E0'; ctx.fillRect(12 + col * 38 + 1, 28 + row * 14 + 1, 36, 12); }
        bar(ctx, 18 + col * 38, 33 + row * 14, 14 + ((i * 7) % 12), 4, (!done && i === 6) ? C.red : C.rule);
      }
    } else if (name === 'ticket') {
      ctx.fillStyle = done ? C.success : C.amber; rrect(ctx, 0, 0, 5, h, 2); ctx.fill();
      ctx.fillStyle = C.navy; ctx.font = '700 14px ' + FONT; ctx.textBaseline = 'alphabetic';
      ctx.fillText('#4821', 18, 30);
      bar(ctx, 18, 42, 112, 6, C.rule);
      bar(ctx, 18, 54, 84, 6, C.rule);
    } else if (name === 'invoice') {
      ctx.fillStyle = C.slate; ctx.font = '600 11px ' + FONT; ctx.textBaseline = 'alphabetic';
      ctx.fillText('Invoice', 14, 26);
      bar(ctx, w - 44, 18, 30, 6, C.rule);
      for (i = 0; i < 4; i++) {
        bar(ctx, 14, 44 + i * 14, 52 + ((i * 11) % 18), 5, C.rule);
        bar(ctx, w - 38, 44 + i * 14, 24, 5, C.rule);
      }
      ctx.fillStyle = C.border; ctx.fillRect(14, 104, w - 28, 1);
      bar(ctx, 14, 114, 30, 7, C.navy);
      bar(ctx, w - 50, 114, 36, 7, C.navy);
    } else if (name === 'form') {
      bar(ctx, 14, 16, 56, 8, C.navy);
      for (i = 0; i < 4; i++) {
        var on = done || i < 2;
        rrect(ctx, 14, 38 + i * 20, 11, 11, 3);
        if (on) { ctx.fillStyle = C.electric; ctx.fill(); }
        else { ctx.strokeStyle = C.slate4; ctx.lineWidth = 1.2; ctx.stroke(); }
        bar(ctx, 34, 41 + i * 20, 60 + ((i * 13) % 24), 5, C.rule);
      }
    }

    // status pill
    var label = done ? t.done : t.chaos[0];
    var color = done ? C.success : t.chaos[1];
    ctx.font = '600 10px ' + FONT;
    var pw = Math.ceil(ctx.measureText(label).width) + 30, ph = 20, px = 12, py = h - 30;
    rrect(ctx, px, py, pw, ph, 10);
    ctx.fillStyle = C.white; ctx.fill();
    ctx.strokeStyle = C.border; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(px + 11, py + 10, done ? 6 : 4, 0, TAU); ctx.fill();
    if (done) {
      ctx.strokeStyle = C.white; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(px + 8.2, py + 10.2); ctx.lineTo(px + 10.3, py + 12.3); ctx.lineTo(px + 14, py + 8); ctx.stroke();
    }
    ctx.fillStyle = C.navy; ctx.textBaseline = 'middle';
    ctx.fillText(label, px + 21, py + 10.5);
  }

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.ceil(w); c.height = Math.ceil(h);
    return c;
  }
  // Sprites are drawn once and then only read from, so keep them as plain CPU
  // bitmaps. Chrome would otherwise give each one its own GPU surface, which
  // makes start-up slow on a cold GPU process.
  function spriteCtx(c) { return c.getContext('2d', { willReadFrequently: true }); }

  function buildType(out, name) {
    var t = TYPES[name], cw = (t.w + PAD * 2) * SS, ch = (t.h + PAD * 2) * SS;
    var set = { chaos: [], done: null };
    ['chaos', 'done'].forEach(function (state) {
      var c = makeCanvas(cw, ch), x = spriteCtx(c);
      x.setTransform(SS, 0, 0, SS, PAD * SS, PAD * SS);
      drawCard(x, name, state === 'done');
      if (state === 'done') { set.done = c; return; }
      // [sharp, soft, softer]: the depth-of-field variants start as the sharp
      // sprite and are blurred later, off the critical path (see refine()).
      set.chaos = [c, c, c];
      if (out.canBlur) { out.pending.push([name, 1, 2.2]); out.pending.push([name, 2, 5]); }
    });
    out.cards[name] = set;
    if (typeof Path2D === 'function') {
      var p = new Path2D();
      rrect(p, -t.w / 2, -t.h / 2, t.w, t.h, 10);
      out.paths[name] = p;
    }
  }

  function buildSprites() {
    var out = { cards: {}, paths: {}, pending: [], todo: Object.keys(TYPES) };
    out.canBlur = typeof spriteCtx(makeCanvas(2, 2)).filter === 'string';

    // light sprites (additive)
    function radial(size, stops) {
      var c = makeCanvas(size, size), x = spriteCtx(c);
      var g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
      x.fillStyle = g; x.fillRect(0, 0, size, size);
      return c;
    }
    out.glow = radial(256, [[0, 'rgba(37,99,235,1)'], [0.12, 'rgba(37,99,235,0.62)'], [0.32, 'rgba(37,99,235,0.24)'], [0.6, 'rgba(37,99,235,0.07)'], [1, 'rgba(37,99,235,0)']]);
    out.hot = radial(128, [[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(226,236,255,0.92)'], [0.42, 'rgba(120,160,250,0.42)'], [1, 'rgba(37,99,235,0)']]);
    out.dot = radial(32, [[0, 'rgba(214,226,255,1)'], [0.3, 'rgba(120,160,250,0.55)'], [1, 'rgba(37,99,235,0)']]);
    var sc = makeCanvas(4, 128), sx = spriteCtx(sc), sg = sx.createLinearGradient(0, 0, 0, 128);
    sg.addColorStop(0, 'rgba(15,23,42,0)'); sg.addColorStop(0.38, 'rgba(15,23,42,0.82)'); sg.addColorStop(1, 'rgba(15,23,42,0.96)');
    sx.fillStyle = sg; sx.fillRect(0, 0, 4, 128);
    out.scrim = sc;
    out.vignette = radial(256, [[0, 'rgba(10,16,31,0)'], [0.55, 'rgba(10,16,31,0)'], [1, 'rgba(10,16,31,0.82)']]);
    return out;
  }

  function blurOne(out) {
    var job = out.pending.shift();
    if (!job) return;
    var src = out.cards[job[0]].chaos[0];
    var bc = makeCanvas(src.width, src.height), bx = spriteCtx(bc);
    bx.filter = 'blur(' + (job[2] * SS) + 'px)';
    bx.drawImage(src, 0, 0);
    out.cards[job[0]].chaos[job[1]] = bc;
  }
  var idle = window.requestIdleCallback
    ? function (fn) { window.requestIdleCallback(fn, { timeout: 400 }); }
    : function (fn) { setTimeout(fn, 40); };
  // Blur one sprite per idle slice so start-up never produces a long task.
  function refine(out, onStep) {
    if (!out.pending.length) return;
    idle(function run() {
      blurOne(out);
      if (onStep) onStep();
      if (out.pending.length) idle(run);
    });
  }

  // ---- scene ----------------------------------------------------------------
  function buildCards(portrait, count) {
    var rnd = mulberry32(portrait ? 90210 : 20261128);
    var cards = [], i, c, k;
    for (i = 0; i < count; i++) {
      var z = -0.12 + 1.42 * Math.pow(rnd(), 1.1);
      var far = z > 0.95;
      var ps0 = 1.6 / (1.6 + z);                 // perspective at the first frame
      var best = null, bestD = -1;
      for (c = 0; c < 22; c++) {
        // sample where the card will appear on screen, then un-project
        var up = (rnd() * 2 - 1) * 1.12, vp = (rnd() * 2 - 1) * 1.08;
        var u = up / ps0, v = vp / ps0;
        var inText = portrait
          ? (vp > -0.56 && vp < 0.62)
          : (Math.pow(up / 0.6, 2) + Math.pow((vp + 0.02) / 0.58, 2) < 1);
        // phones have little room around the headline, so some cards sit behind it (dimmed until it leaves)
        if (inText && !far && (!portrait || rnd() < 0.6)) continue;
        if (vp < (portrait ? -0.8 : -0.72) && vp > -1.04) continue;   // keep the header clear
        if (vp > 0.66 && Math.abs(up) < (portrait ? 0.6 : 0.22)) continue;   // and the scroll cue
        var d = 9;
        for (k = 0; k < cards.length; k++) {
          var dd = Math.hypot(up - cards[k].up, vp - cards[k].vp) + Math.abs(z - cards[k].z) * 0.25;
          if (dd < d) d = dd;
        }
        if (d > bestD) { bestD = d; best = { u: u, v: v, up: up, vp: vp, inText: inText }; }
      }
      if (!best) { best = { up: (rnd() < 0.5 ? -1 : 1) * 0.9, vp: (rnd() < 0.5 ? -1 : 1) * 0.9, inText: false }; best.u = best.up / ps0; best.v = best.vp / ps0; }
      var name = TYPE_MIX[i % TYPE_MIX.length];
      cards.push({
        type: name, t: TYPES[name], lane: TYPES[name].lane,
        u: best.u, v: best.v, up: best.up, vp: best.vp, z: z, inText: best.inText,
        rot: (rnd() * 2 - 1) * 0.55,
        tx: 0.74 + rnd() * 0.26, ty: 0.8 + rnd() * 0.2,
        ax: 6 + rnd() * 10, ay: 5 + rnd() * 9,
        wx: 0.18 + rnd() * 0.22, wy: 0.15 + rnd() * 0.2, wr: 0.12 + rnd() * 0.16,
        ph: rnd() * TAU, ph2: rnd() * TAU,
        deckRot: (rnd() * 2 - 1) * 0.012,
        key: Math.hypot(best.up, best.vp * 0.7) + rnd() * 0.4
      });
    }
    // processing order: roughly nearest to the core first, so the vortex grows outward
    var byKey = cards.slice().sort(function (a, b) { return a.key - b.key; });
    var laneCount = [0, 0, 0, 0];
    byKey.forEach(function (card, idx) {
      card.order = idx;
      card.start = T.proc0 + (T.proc1 - T.proc0 - T.dur) * (idx / (count - 1));
      card.rank = laneCount[card.lane]++;
    });
    // "manual handoff" tangles between neighbours
    var tangles = [];
    for (i = 0; i < Math.round(count * 0.45); i++) {
      var a = (rnd() * count) | 0, bestK = -1, bd = 9;
      for (k = 0; k < count; k++) {
        if (k === a) continue;
        var dist = Math.hypot(cards[a].up - cards[k].up, cards[a].vp - cards[k].vp) + rnd() * 0.5;
        if (dist < bd) { bd = dist; bestK = k; }
      }
      tangles.push([a, bestK, (rnd() * 2 - 1) * 0.3]);
    }
    var dust = [];
    for (i = 0; i < (portrait ? 44 : 80); i++) {
      dust.push({ u: rnd() * 2 - 1, v: rnd() * 2 - 1, z: rnd() * 1.6 - 0.2, s: 0.6 + rnd() * 1.6, ph: rnd() * TAU, w: 0.05 + rnd() * 0.1 });
    }
    return {
      cards: cards,
      byDepth: cards.slice().sort(function (a, b) { return b.z - a.z; }),
      byOrder: byKey, laneCount: laneCount, tangles: tangles, dust: dust
    };
  }

  function layout(S, W, H) {
    var portrait = H > W * 1.05;
    var count = portrait ? 26 : 36;
    if (!S.set || S.portrait !== portrait) { S.set = buildCards(portrait, count); }
    S.portrait = portrait; S.W = W; S.H = H; S.count = count;
    var U = S.U = clamp(Math.min(W, H) / 880, 0.6, 1.15);
    S.cx = W / 2;
    S.cy = portrait ? H * 0.36 : H * 0.455 - clamp((760 - H) * 0.12, 0, 30);
    S.R = Math.min(W, H) * 0.5;

    var i, lanes = [], ins = [];
    var maxCount = Math.max.apply(null, S.set.laneCount);
    if (!portrait) {
      var gap = clamp(H * 0.118, 68, 106);
      var nodeW = S.nodeW = Math.round(152 * clamp(U, 0.94, 1.1)), nodeH = S.nodeH = Math.round(40 * clamp(U, 0.9, 1.1));
      var inX = S.cx - Math.min(W * 0.3, 410), outX = S.cx + Math.min(W * 0.235, 330);
      // filed cards line up in a row at one shared height
      var deckH = S.deckSize = Math.round(58 * U);
      var deckLeft = outX + nodeW / 2 + 20;
      var widest = deckH * 176 / 112;
      var step = clamp((W - 24 - widest - deckLeft) / Math.max(1, maxCount - 1), 4, 15 * U);
      for (i = 0; i < 4; i++) {
        var y = S.cy + (i - 1.5) * gap;
        lanes.push({ nx: outX, ny: y, x0: S.cx, y0: S.cy, x1: S.cx + (outX - S.cx) * 0.55, y1: S.cy, x2: S.cx + (outX - S.cx) * 0.45, y2: y, x3: outX - nodeW / 2, y3: y, left: deckLeft, top: y, sx: step, sy: 0 });
        ins.push({ nx: inX, ny: y, x0: inX + nodeW / 2, y0: y, x1: inX + (S.cx - inX) * 0.55, y1: y, x2: inX + (S.cx - inX) * 0.45, y2: S.cy, x3: S.cx, y3: S.cy, ex: -20, ey: y });
      }
    } else {
      var nW = S.nodeW = Math.min(88, Math.round((W - 24) / 4 - 6)), nH = S.nodeH = 42;
      var inY = Math.max(H * 0.19, 150), outY = H * 0.52;
      // filed cards stack downward at one shared width
      var deckW = S.deckSize = Math.round(Math.min(40, nW * 0.5));
      var deckTop = outY + nH / 2 + 12;
      var tallest = deckW * 168 / 132;
      var stepY = clamp((H * 0.675 - deckTop - tallest) / Math.max(1, maxCount - 1), 2.5, 8);
      for (i = 0; i < 4; i++) {
        var x = W * (0.5 + (i - 1.5) * 0.24);
        lanes.push({ nx: x, ny: outY, x0: S.cx, y0: S.cy, x1: S.cx, y1: S.cy + (outY - S.cy) * 0.55, x2: x, y2: S.cy + (outY - S.cy) * 0.45, x3: x, y3: outY - nH / 2, left: x, top: deckTop, sx: 0, sy: stepY });
        ins.push({ nx: x, ny: inY, x0: x, y0: inY + nH / 2, x1: x, y1: inY + (S.cy - inY) * 0.55, x2: S.cx, y2: inY + (S.cy - inY) * 0.45, x3: S.cx, y3: S.cy, ex: x, ey: -20 });
      }
    }
    [lanes, ins].forEach(function (list) {
      list.forEach(function (l) {
        l.pts = [];
        for (var s = 0; s <= 36; s++) {
          var t = s / 36;
          l.pts.push(bez(l.x0, l.x1, l.x2, l.x3, t), bez(l.y0, l.y1, l.y2, l.y3, t));
        }
      });
    });
    S.lanes = lanes; S.ins = ins;
  }

  // small line icons for the system nodes, drawn in a 14px box centred at 0,0
  function icon(ctx, kind) {
    ctx.beginPath();
    switch (kind) {
      case 'Email': ctx.rect(-7, -5, 14, 10); ctx.moveTo(-7, -4.5); ctx.lineTo(0, 1); ctx.lineTo(7, -4.5); break;
      case 'Web forms': ctx.rect(-6, -7, 12, 14); ctx.moveTo(-3, -3); ctx.lineTo(3, -3); ctx.moveTo(-3, 0.5); ctx.lineTo(3, 0.5); ctx.moveTo(-3, 4); ctx.lineTo(0.5, 4); break;
      case 'Documents': ctx.moveTo(-5.5, -7); ctx.lineTo(2, -7); ctx.lineTo(5.5, -3.5); ctx.lineTo(5.5, 7); ctx.lineTo(-5.5, 7); ctx.closePath(); ctx.moveTo(2, -7); ctx.lineTo(2, -3.5); ctx.lineTo(5.5, -3.5); break;
      case 'Calls & chat': ctx.moveTo(-7, -6); ctx.lineTo(7, -6); ctx.lineTo(7, 3); ctx.lineTo(-1, 3); ctx.lineTo(-4.5, 6.5); ctx.lineTo(-4.5, 3); ctx.lineTo(-7, 3); ctx.closePath(); break;
      case 'CRM': ctx.arc(0, -3, 3.2, 0, TAU); ctx.moveTo(-6.5, 7); ctx.quadraticCurveTo(-6.5, 1.5, 0, 1.5); ctx.quadraticCurveTo(6.5, 1.5, 6.5, 7); break;
      case 'Accounting': ctx.moveTo(-6, 7); ctx.lineTo(-6, 1); ctx.moveTo(-2, 7); ctx.lineTo(-2, -3); ctx.moveTo(2, 7); ctx.lineTo(2, -1); ctx.moveTo(6, 7); ctx.lineTo(6, -7); break;
      case 'Help desk': ctx.arc(0, 0, 7, 0, TAU); ctx.moveTo(3, 0); ctx.arc(0, 0, 3, 0, TAU); break;
      default: ctx.moveTo(-7, -5); ctx.lineTo(-2, -5); ctx.lineTo(0, -3); ctx.lineTo(7, -3); ctx.lineTo(7, 6); ctx.lineTo(-7, 6); ctx.closePath();
    }
    ctx.stroke();
  }

  function drawNode(ctx, S, x, y, label, alpha, countText, complete) {
    if (alpha <= 0.01) return;
    var w = S.nodeW, h = S.nodeH, portrait = S.portrait;
    ctx.globalAlpha = alpha;
    rrect(ctx, x - w / 2, y - h / 2, w, h, 8);
    ctx.fillStyle = '#131C31'; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = complete ? 'rgba(5,150,105,0.9)' : 'rgba(148,163,184,0.38)'; ctx.stroke();
    ctx.lineWidth = 1.4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = '#9DB9F6';
    ctx.textBaseline = 'middle';
    if (!portrait) {
      ctx.save(); ctx.translate(x - w / 2 + 20, y); icon(ctx, label); ctx.restore();
      ctx.fillStyle = C.white; ctx.font = '600 ' + Math.round(clamp(h * 0.33, 12, 14)) + 'px ' + FONT; ctx.textAlign = 'left';
      ctx.fillText(label, x - w / 2 + 36, y + 0.5);
      if (countText != null) {
        ctx.textAlign = 'right'; ctx.fillStyle = complete ? '#34B58A' : '#9DB9F6';
        ctx.fillText(countText, x + w / 2 - 12, y + 0.5);
      }
    } else {
      ctx.fillStyle = C.white; ctx.font = '600 10.5px ' + FONT; ctx.textAlign = 'center';
      if (countText != null) {
        ctx.fillText(label, x, y - 7);
        ctx.fillStyle = complete ? '#34B58A' : '#9DB9F6'; ctx.font = '600 11px ' + FONT;
        ctx.fillText(countText, x, y + 8);
      } else {
        ctx.save(); ctx.translate(x, y - 8); ctx.scale(0.86, 0.86); icon(ctx, label); ctx.restore();
        ctx.fillText(label, x, y + 10);
      }
    }
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }

  function strokePts(ctx, pts, upto) {
    var n = Math.max(1, Math.round((pts.length / 2 - 1) * upto));
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (var i = 1; i <= n; i++) ctx.lineTo(pts[i * 2], pts[i * 2 + 1]);
    ctx.stroke();
  }
  function ptAt(pts, t) {
    var n = pts.length / 2 - 1, f = clamp(t, 0, 1) * n, i = Math.min(n - 1, f | 0), k = f - i;
    return [lerp(pts[i * 2], pts[i * 2 + 2], k), lerp(pts[i * 2 + 1], pts[i * 2 + 3], k)];
  }

  /**
   * Draw one frame. Pure in (p, time, mx, my).
   * Returns the number of cards the core has handled at this progress.
   */
  function render(ctx, S, G, p, time, mx, my, dpr) {
    var W = S.W, H = S.H, U = S.U, cx = S.cx, cy = S.cy, R = S.R;
    var set = S.set, cards = set.cards, i, card;

    var ign = smooth(T.ign0, T.ign1, p);                // core on/off
    var order = smooth(0.52, 0.7, p);                   // pipelines drawn
    var inflow = smooth(0.62, 0.82, p);                 // inputs drawn
    var settle = smooth(0.84, 0.97, p);                 // final breathing state
    var dolly = 0.4 * smooth(0, 0.44, p);
    var heroText = 1 - smooth(0.08, 0.17, p);           // headline still on screen
    var par = lerp(1, 0.25, order);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = C.navy; ctx.fillRect(0, 0, W, H);

    // ---- ambient + core light (behind everything) ----
    ctx.globalCompositeOperation = 'lighter';
    var breathe = 0.5 + 0.5 * Math.sin(time * 1.1);
    var pilot = 0.16 * (1 - ign);
    if (pilot > 0.005) {
      ctx.globalAlpha = pilot;
      var pr = R * 1.5;
      ctx.drawImage(G.glow, cx - pr, cy - pr, pr * 2, pr * 2);
    }
    var flash = smooth(T.ign0 + 0.005, T.ign0 + 0.04, p) * (1 - smooth(T.ign0 + 0.05, T.ign1 + 0.1, p));
    // every card entering the core gives it a pulse
    var pulse = 0;
    for (i = 0; i < cards.length; i++) {
      var dp = (p - (cards[i].start + T.dur * T.split)) / 0.007;
      if (dp > -3 && dp < 3) pulse += Math.exp(-dp * dp);
    }
    pulse = Math.min(1, pulse);
    if (ign > 0.001) {
      var big = R * (1.25 + 0.5 * flash + 0.06 * breathe + 0.1 * pulse);
      ctx.globalAlpha = clamp(ign * (0.5 + 0.5 * flash + 0.12 * pulse), 0, 1);
      ctx.drawImage(G.glow, cx - big, cy - big, big * 2, big * 2);
    }

    // ---- dust ----
    var dust = set.dust;
    for (i = 0; i < dust.length; i++) {
      var d = dust[i];
      var dz = d.z - dolly, ds = 1.6 / (1.6 + dz);
      var dxp = cx + (d.u * W * 0.6 + Math.sin(time * d.w + d.ph) * 18) * ds - mx * 14 * ds * par;
      var dyp = cy + (d.v * H * 0.6 + Math.cos(time * d.w * 0.8 + d.ph) * 14) * ds - my * 10 * ds * par;
      var near = 1 - clamp(Math.hypot(dxp - cx, dyp - cy) / (R * 1.7), 0, 1);
      ctx.globalAlpha = clamp(0.1 + 0.55 * ign * near, 0, 0.7) * (1 - 0.5 * order);
      var dr = d.s * ds * 2.2;
      ctx.drawImage(G.dot, dxp - dr, dyp - dr, dr * 2, dr * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;

    // ---- per-card state ----
    var handled = 0;
    for (i = 0; i < cards.length; i++) {
      card = cards[i];
      var local = clamp((p - card.start) / T.dur, 0, 1);
      var A = clamp(local / T.split, 0, 1), B = clamp((local - T.split) / (1 - T.split), 0, 1);
      if (local >= T.split) handled++;
      var calm = ign * 0.45;
      var zc = card.z - dolly;
      var ps = 1.6 / (1.6 + zc);
      var x0 = card.u * W * 0.5 + Math.sin(time * card.wx + card.ph) * card.ax * (1 - calm);
      var y0 = card.v * H * 0.5 + Math.cos(time * card.wy + card.ph2) * card.ay * (1 - calm);
      var sx = cx + x0 * ps - mx * 22 * ps * par;
      var sy = (H / 2) + y0 * ps - my * 14 * ps * par;
      var rot = (card.rot + Math.sin(time * card.wr + card.ph) * 0.05) * (1 - calm * 0.75);
      var sc = ps * U, tx = lerp(card.tx, 1, calm), ty = lerp(card.ty, 1, calm);
      // gentle pull toward the core once it is lit
      sx = lerp(sx, cx, 0.07 * ign); sy = lerp(sy, cy, 0.07 * ign);
      card._cx = sx; card._cy = sy;                       // chaos position (for tangles/beams)

      if (A > 0) {
        var e = A * A * (3 - 2 * A); e = Math.pow(e, 1.25);
        var ddx = sx - cx, ddy = sy - cy, rr = Math.hypot(ddx, ddy), th = Math.atan2(ddy, ddx) + 1.5 * e * e;
        sx = cx + Math.cos(th) * rr * (1 - e); sy = cy + Math.sin(th) * rr * (1 - e);
        sc = lerp(sc, 0.1 * U, e); rot = rot + 1.6 * e; tx = lerp(tx, 1, e); ty = lerp(ty, 1, e);
      }
      if (B > 0) {
        var ln = S.lanes[card.lane], e2 = easeOut(B);
        var dsc = S.portrait ? S.deckSize / card.t.w : S.deckSize / card.t.h;
        var slotX = S.portrait ? ln.left : ln.left + card.t.w * dsc / 2 + ln.sx * card.rank;
        var slotY = S.portrait ? ln.top + card.t.h * dsc / 2 + ln.sy * card.rank : ln.top;
        var bx = bez(ln.x0, ln.x1, ln.x2, slotX, e2), by = bez(ln.y0, ln.y1, ln.y2, slotY, e2);
        sx = bx; sy = by; sc = lerp(0.1 * U, dsc, e2); rot = lerp(1.6, card.deckRot, easeOut(Math.min(1, B * 1.6))); tx = ty = 1;
      }
      card._x = sx; card._y = sy; card._s = sc; card._r = rot; card._tx = tx; card._ty = ty;
      card._A = A; card._B = B; card._zc = zc; card._local = local;
      card._att = smooth(card.start - 0.035, card.start, p) * (1 - A);
    }

    // ---- chaos tangles: the manual handoffs ----
    var tangleA = (1 - smooth(T.ign0, T.ign1 + 0.06, p)) * (0.5 + 0.5 * (1 - heroText));
    if (tangleA > 0.01) {
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(148,163,184,' + (0.3 * tangleA).toFixed(3) + ')';
      ctx.setLineDash([3, 5]);
      for (i = 0; i < set.tangles.length; i++) {
        var tg = set.tangles[i], a = cards[tg[0]], b = cards[tg[1]];
        var mxp = (a._cx + b._cx) / 2 + (b._cy - a._cy) * tg[2], myp = (a._cy + b._cy) / 2 - (b._cx - a._cx) * tg[2];
        ctx.beginPath(); ctx.moveTo(a._cx, a._cy); ctx.quadraticCurveTo(mxp, myp, b._cx, b._cy); ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // ---- pipelines ----
    if (order > 0.001 || inflow > 0.001) {
      ctx.lineWidth = 1.5; ctx.lineCap = 'round';
      for (i = 0; i < 4; i++) {
        var lo = smooth(i * 0.12, 0.64 + i * 0.12, order);
        if (lo > 0.01) { ctx.strokeStyle = 'rgba(96,140,246,' + (0.6 * lo).toFixed(3) + ')'; strokePts(ctx, S.lanes[i].pts, lo); }
        var li = smooth(i * 0.12, 0.64 + i * 0.12, inflow);
        if (li > 0.01) {
          var ip = S.ins[i];
          ctx.strokeStyle = 'rgba(96,140,246,' + (0.5 * li).toFixed(3) + ')';
          strokePts(ctx, ip.pts, li);
          ctx.strokeStyle = 'rgba(148,163,184,' + (0.28 * li).toFixed(3) + ')';
          ctx.setLineDash([2, 6]);
          ctx.beginPath();
          if (S.portrait) { ctx.moveTo(ip.ex, ip.ey); ctx.lineTo(ip.nx, ip.ny - S.nodeH / 2); }
          else { ctx.moveTo(ip.ex, ip.ey); ctx.lineTo(ip.nx - S.nodeW / 2, ip.ny); }
          ctx.stroke(); ctx.setLineDash([]);
        }
      }
      // packets travelling the lines
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < 4; i++) {
        for (var j = 0; j < 2; j++) {
          var ft = (time * 0.2 + i * 0.37 + j * 0.5) % 1;
          if (order > 0.6) {
            var q = ptAt(S.lanes[i].pts, ft);
            ctx.globalAlpha = (order - 0.6) / 0.4 * Math.sin(ft * Math.PI);
            ctx.drawImage(G.dot, q[0] - 9, q[1] - 9, 18, 18);
          }
          if (inflow > 0.6) {
            var q2 = ptAt(S.ins[i].pts, (ft + 0.3) % 1);
            ctx.globalAlpha = (inflow - 0.6) / 0.4 * Math.sin(((ft + 0.3) % 1) * Math.PI);
            ctx.drawImage(G.dot, q2[0] - 9, q2[1] - 9, 18, 18);
          }
        }
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }

    // ---- "reading" beams from the core to the next cards ----
    if (ign > 0.5) {
      ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 1.2;
      for (i = 0; i < cards.length; i++) {
        card = cards[i];
        if (card._att > 0.02) {
          ctx.strokeStyle = 'rgba(120,160,250,' + (0.4 * card._att).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(card._x, card._y); ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    // ---- cards: waiting / inbound, far to near ----
    var list = set.byDepth;
    for (i = 0; i < list.length; i++) {
      card = list[i];
      if (card._B > 0) continue;
      drawOne(card, false);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // ---- core ----
    if (p > T.ign0 - 0.035) {
      ctx.globalCompositeOperation = 'lighter';
      var spark = smooth(T.ign0 - 0.035, T.ign0, p) * (1 - ign);
      if (spark > 0.01) {
        var fl = 0.7 + 0.3 * Math.sin(time * 23) * Math.sin(time * 7.3);
        ctx.globalAlpha = spark * fl;
        ctx.drawImage(G.hot, cx - 16, cy - 16, 32, 32);
      }
      if (ign > 0.001) {
        var mid = R * (0.3 + 0.12 * flash + 0.02 * breathe + 0.06 * pulse) * (0.6 + 0.4 * ign);
        ctx.globalAlpha = clamp(ign * (0.85 + 0.15 * pulse), 0, 1);
        ctx.drawImage(G.glow, cx - mid, cy - mid, mid * 2, mid * 2);
        var hot = (26 + 30 * flash + 3 * breathe + 9 * pulse) * clamp(U, 0.75, 1.1) * (0.5 + 0.5 * ign);
        ctx.drawImage(G.hot, cx - hot, cy - hot, hot * 2, hot * 2);

        // shockwave
        var sw = smooth(T.ign0 + 0.01, T.ign1 + 0.14, p);
        if (sw > 0 && sw < 1) {
          ctx.strokeStyle = '#7FA6F8';
          ctx.beginPath(); ctx.arc(cx, cy, R * 1.9 * easeOut(sw), 0, TAU);
          ctx.globalAlpha = (1 - sw) * 0.1; ctx.lineWidth = 22; ctx.stroke();
          ctx.globalAlpha = (1 - sw) * 0.5; ctx.lineWidth = 1.5; ctx.stroke();
        }
        // orbiting rings
        var ringR = (44 + 6 * settle) * clamp(U, 0.75, 1.1);
        for (var r = 0; r < 3; r++) {
          var ang = time * (0.22 + r * 0.09) * (r % 2 ? -1 : 1) + r * 1.1;
          var rx = ringR * (1 + r * 0.42), ry = rx * (0.36 + 0.1 * r);
          ctx.globalAlpha = ign * (0.5 - r * 0.11);
          ctx.strokeStyle = '#8FB0F8'; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, ang, 0, TAU); ctx.stroke();
          var oa = time * (0.9 - r * 0.2) + r * 2.1;
          var ox = Math.cos(oa) * rx, oy = Math.sin(oa) * ry;
          ctx.globalAlpha = ign * 0.9;
          ctx.drawImage(G.dot, cx + ox * Math.cos(ang) - oy * Math.sin(ang) - 7, cy + ox * Math.sin(ang) + oy * Math.cos(ang) - 7, 14, 14);
        }
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }

    // ---- cards: outbound + stacked, in arrival order ----
    list = set.byOrder;
    for (i = 0; i < list.length; i++) {
      card = list[i];
      if (card._B > 0) drawOne(card, true);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // ---- system nodes ----
    var laneDone = [0, 0, 0, 0];
    for (i = 0; i < cards.length; i++) if (cards[i]._B > 0.85) laneDone[cards[i].lane]++;
    for (i = 0; i < 4; i++) {
      var na = smooth(0.25 + i * 0.1, 0.7 + i * 0.1, order);
      drawNode(ctx, S, S.lanes[i].nx, S.lanes[i].ny, OUTPUTS[i], na, String(laneDone[i]), laneDone[i] >= set.laneCount[i]);
      drawNode(ctx, S, S.ins[i].nx, S.ins[i].ny, INPUTS[i], smooth(0.1 + i * 0.1, 0.6 + i * 0.1, inflow), null, false);
    }

    // ---- vignette ----
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(G.vignette, -W * 0.25, -H * 0.25, W * 1.5, H * 1.5);
    // caption scrim: keeps the words readable over whatever drifts behind them
    var scrim = S.noScrim ? 0 : 1 - heroText;
    if (scrim > 0.01) {
      ctx.globalAlpha = scrim;
      var sy0 = H * (S.portrait ? 0.66 : 0.63);
      ctx.drawImage(G.scrim, 0, sy0, W, H - sy0);
      ctx.globalAlpha = 1;
    }

    return handled;

    function drawOne(c, isDone) {
      var t = c.t, s = c._s;
      if (s < 0.02) return;
      var hw = t.w * s * 0.75;
      if (c._x < -hw || c._x > W + hw || c._y < -hw * 1.4 || c._y > H + hw * 1.4) return;
      var cos = Math.cos(c._r), sin = Math.sin(c._r), sxx = s * c._tx, syy = s * c._ty;
      ctx.setTransform(dpr * cos * sxx, dpr * sin * sxx, -dpr * sin * syy, dpr * cos * syy, dpr * c._x, dpr * c._y);
      var sprite, shade, rim = 0;
      if (isDone) {
        sprite = G.cards[c.type].done; shade = 0.03;
      } else {
        var blur = 0;
        if (c._A === 0) { blur = c._zc > 1.02 ? 2 : (c._zc > 0.62 || c._zc < -0.44 ? 1 : 0); }
        sprite = G.cards[c.type].chaos[blur];
        var depth = clamp((c._zc + 0.5) / 1.8, 0, 1);
        shade = lerp(0.2, 0.66, depth);
        if (c.inText) shade = lerp(shade, 0.86, heroText);
        var dist = Math.hypot(c._x - cx, c._y - cy);
        var lit = ign * clamp(1.15 - dist / (R * 2.3), 0, 1);
        shade *= 1 - 0.8 * lit;
        rim = lit * 0.45 + c._att * 0.5;
        shade = lerp(shade, 0.02, c._A);
      }
      ctx.drawImage(sprite, -t.w / 2 - PAD, -t.h / 2 - PAD, t.w + PAD * 2, t.h + PAD * 2);
      var path = G.paths[c.type];
      if (path) {
        if (shade > 0.02) { ctx.fillStyle = 'rgba(15,23,42,' + shade.toFixed(3) + ')'; ctx.fill(path); }
        if (rim > 0.02) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = 'rgba(96,140,246,' + Math.min(0.9, rim).toFixed(3) + ')';
          ctx.lineWidth = 1.6 / s; ctx.stroke(path);
          ctx.globalCompositeOperation = 'source-over';
        }
      }
    }
  }

  // ---- public: a still frame (reduced motion, posters) ----------------------
  var shared = null;
  function sprites(sync) {
    if (!shared) shared = buildSprites();
    while (shared.todo.length) buildType(shared, shared.todo.shift());
    if (sync) while (shared.pending.length) blurOne(shared);
    return shared;
  }
  // Draw the card sprites two at a time across separate tasks, then call back.
  function prepare(done) {
    if (!shared) shared = buildSprites();
    (function step() {
      if (!shared.todo.length) { done(); return; }
      buildType(shared, shared.todo.shift());
      if (shared.todo.length) buildType(shared, shared.todo.shift());
      setTimeout(step, 0);
    })();
  }

  function still(canvas, p, opts) {
    opts = opts || {};
    var rect = canvas.getBoundingClientRect();
    var W = opts.width || Math.max(1, Math.round(rect.width)), H = opts.height || Math.max(1, Math.round(rect.height));
    var dpr = opts.dpr || Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var ctx = canvas.getContext('2d', { alpha: false });
    var S = { noScrim: opts.scrim === false }; layout(S, W, H);
    return render(ctx, S, sprites(true), p, opts.time == null ? 4 : opts.time, 0, 0, dpr);
  }

  // ---- public: the live, scroll-driven scene --------------------------------
  function create(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d', { alpha: false });
    var S = {}, G = sprites();
    var dpr = 1, running = false, raf = 0, last = 0, time = 0;
    var p = 0, target = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
    var lastHandled = -1, firstFrame = true, lastW = 0, lastH = 0;
    var adapt = { on: true, warm: 0, sum: 0, n: 0, trial: null };
    var failed = false;
    if (!ctx) throw new Error('2D canvas is not available');
    var maxDpr = Math.min(window.devicePixelRatio || 1, 2);
    var stat = { n: 0, sum: 0, max: 0 };

    function resize(force) {
      var W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W || !H) return;
      if (!force && W === lastW && H === lastH) return;
      lastW = W; lastH = H;
      // keep the backing store under ~3.6 megapixels (the sprites are soft-edged; more buys nothing)
      dpr = Math.min(maxDpr, Math.sqrt(3.6e6 / (W * H)));
      dpr = Math.max(Math.min(1, maxDpr), Math.floor(dpr * 4) / 4);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      layout(S, W, H);
      if (!running) draw();
    }
    function draw() {
      if (!S.W || failed) return;
      var handled;
      try { handled = render(ctx, S, G, p, time, mx, my, dpr); }
      catch (err) {
        failed = true; running = false; cancelAnimationFrame(raf);
        if (opts.onError) opts.onError(err);
        return;
      }
      if (opts.onFrame) opts.onFrame(p);
      if (handled !== lastHandled) {
        lastHandled = handled;
        if (opts.onStats) opts.onStats(handled, S.count);
      }
      if (firstFrame) { firstFrame = false; if (opts.onReady) opts.onReady(); }
    }
    function frame(now) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now;
      time += dt;
      var k = 1 - Math.exp(-dt * 9);
      p += (target - p) * k;
      if (Math.abs(target - p) < 0.0002) p = target;
      mx += (tmx - mx) * (1 - Math.exp(-dt * 4)); my += (tmy - my) * (1 - Math.exp(-dt * 4));
      var d0 = performance.now();
      draw();
      d0 = performance.now() - d0; stat.n++; stat.sum += d0; if (d0 > stat.max) stat.max = d0;
      // Adaptive resolution. Compare 50-frame averages: if frames run long, try a
      // lower resolution; keep it only if the frame time really improves. A device
      // that is simply capped at 30fps (low-power mode) gets its resolution back.
      if (adapt.on && ++adapt.warm > 90 && dt < 0.09) {
        adapt.sum += dt; adapt.n++;
        if (adapt.n >= 50) {
          var avg = adapt.sum / adapt.n; adapt.sum = 0; adapt.n = 0;
          if (adapt.trial) {
            if (avg > adapt.trial.avg * 0.85) { maxDpr = adapt.trial.prev; adapt.on = false; resize(true); }
            else adapt.trial = null;
          } else if (avg > 0.024 && maxDpr > 0.75) {
            adapt.trial = { avg: avg, prev: maxDpr };
            maxDpr = Math.max(0.75, maxDpr - (maxDpr > 1 ? 0.5 : 0.25));
            resize(true);
          }
        }
      }
    }
    function onPointer(e) {
      tmx = (e.clientX / window.innerWidth) * 2 - 1;
      tmy = (e.clientY / window.innerHeight) * 2 - 1;
    }
    if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('pointermove', onPointer, { passive: true });
    }
    resize(true);
    refine(G, function () { if (!running) draw(); });

    return {
      setProgress: function (v, immediate) { target = clamp(v, 0, 1); if (immediate) p = target; if (!running) draw(); },
      start: function () { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); },
      stop: function () { running = false; cancelAnimationFrame(raf); },
      resize: resize,
      rebuildSprites: function () { shared = null; G = sprites(); refine(G, function () { if (!running) draw(); }); if (!running) draw(); },
      // test hook: cost of one render() in ms
      measure: function (n) {
        var t0 = performance.now();
        for (var i = 0; i < n; i++) { render(ctx, S, G, (i % 100) / 100, i * 0.016, 0, 0, dpr); if (arguments[1]) ctx.getImageData(0, 0, 1, 1); }
        return (performance.now() - t0) / n;
      },
      info: function () {
        var r = { dpr: dpr, w: canvas.width, h: canvas.height, count: S.count, frames: stat.n, drawAvgMs: stat.n ? +(stat.sum / stat.n).toFixed(2) : 0, drawMaxMs: +stat.max.toFixed(2) };
        stat = { n: 0, sum: 0, max: 0 };
        return r;
      }
    };
  }

  window.VMHero = { create: create, still: still, prepare: prepare };
})();
