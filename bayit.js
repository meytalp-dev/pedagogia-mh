/* =====================================================================
   bayit.js — דף הבית: המצפן, הכרטיס שנפתח במקום הטקסט, והתצוגה המקדימה
   של "השבוע במינהל" ושל ההודעות.
   התוכן עצמו (רשימות התחומים, השבוע במינהל, ההשתלמויות) כתוב ב-HTML הסטטי
   של index.html — החיפוש, knowledge.json ועוגן קוראים אותו משם. כאן רק מציירים
   את המצפן ומחליפים איזה כרטיס גלוי. ההודעות נטענות חיות ב-hodaot.js (#hcards).
   ===================================================================== */
(function () {
  'use strict';
  var svg = document.getElementById('bt-wheel');
  var intro = document.getElementById('bt-intro');
  if (!svg || !intro) return;

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = matchMedia('(hover:hover)').matches;
  var NS_ICON = {
    book: '<path d="M3 6.5c3-1.6 6-1.6 9 0V19c-3-1.6-6-1.6-9 0z"/><path d="M12 6.5c3-1.6 6-1.6 9 0V19c-3-1.6-6-1.6-9 0z"/>',
    path: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h5a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5"/>',
    doc: '<path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7z"/><path d="M14 3v4h4M9 12h6M9 16h4"/>',
    role: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/>',
    social: '<circle cx="8" cy="9" r="2.6"/><circle cx="16" cy="9" r="2.6"/><path d="M3 19c0-2.8 2.2-4.6 5-4.6 1.6 0 3 .6 4 1.6 1-1 2.4-1.6 4-1.6 2.8 0 5 1.8 5 4.6"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'
  };

  /* התחומים נקראים מהכרטיסים הסטטיים: data-s (שם קצר), data-tags, data-ic, --c */
  var panels = [].slice.call(document.querySelectorAll('.bt-panel[data-dom]'));
  var D = panels.map(function (p) {
    var t = p.querySelector('.bt-ptitle');
    var gate = p.querySelector('.bt-pfoot a');
    return {
      el: p,
      t: t ? t.textContent.trim() : '',
      s: p.getAttribute('data-s'),
      tags: p.getAttribute('data-tags') || '',
      ic: p.getAttribute('data-ic'),
      c: p.style.getPropertyValue('--c').trim(),
      k: p.querySelectorAll('.bt-plist li').length,
      gate: gate ? gate.getAttribute('href') : ''
    };
  });
  var n = D.length;
  if (!n) return;

  /* ---------- ציור המצפן ---------- */
  var r0 = 104, r1 = 192, gap = .06, RB = 218;
  function pt(r, a) { return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)]; }
  function arc(a0, a1, ri, ro) {
    var p0 = pt(ro, a0), p1 = pt(ro, a1), p2 = pt(ri, a1), p3 = pt(ri, a0);
    return 'M' + p0[0] + ' ' + p0[1] + 'A' + ro + ' ' + ro + ' 0 0 1 ' + p1[0] + ' ' + p1[1] +
      'L' + p2[0] + ' ' + p2[1] + 'A' + ri + ' ' + ri + ' 0 0 0 ' + p3[0] + ' ' + p3[1] + 'Z';
  }
  function mid(i) { return -Math.PI / 2 + (i + .5) / n * 2 * Math.PI; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var h = '<circle class="w-band-bg" r="' + RB + '"/><circle class="w-dial" r="' + (RB + 14) + '"/><circle class="w-dial2" r="' + (RB - 14) + '"/><g>';
  for (var t = 0; t < 144; t++) {
    var a = t / 144 * 2 * Math.PI, q0 = pt(RB + 14, a), q1 = pt(RB + (t % 6 ? 11.5 : 9.5), a);
    h += '<line class="w-tick" x1="' + q0[0] + '" y1="' + q0[1] + '" x2="' + q1[0] + '" y2="' + q1[1] + '"/>';
  }
  h += '</g><defs>';
  D.forEach(function (d, i) {
    var a0 = -Math.PI / 2 + i / n * 2 * Math.PI + .07, a1 = -Math.PI / 2 + (i + 1) / n * 2 * Math.PI - .07;
    var bottom = Math.sin(mid(i)) > 0.01, r = RB - 3.5 + (bottom ? 7 : 0);
    var p0 = pt(r, bottom ? a1 : a0), p1 = pt(r, bottom ? a0 : a1);
    h += '<path id="w-tp' + i + '" d="M' + p0[0] + ' ' + p0[1] + 'A' + r + ' ' + r + ' 0 0 ' + (bottom ? 0 : 1) + ' ' + p1[0] + ' ' + p1[1] + '"/>';
  });
  h += '</defs>';
  D.forEach(function (d, i) {
    h += '<text class="w-arc" data-i="' + i + '" aria-hidden="true"><textPath href="#w-tp' + i + '" startOffset="50%">' + esc(d.tags) + '</textPath></text>';
  });
  for (var g = 0; g < n; g++) {
    var ag = -Math.PI / 2 + g / n * 2 * Math.PI, pg = pt(RB, ag);
    h += '<path class="w-gem" d="M0 -5 L4 0 L0 5 L-4 0Z" transform="translate(' + pg[0] + ' ' + pg[1] + ') rotate(' + (ag * 180 / Math.PI + 90) + ')"/>';
  }
  h += '<path class="w-north" d="M0 -' + (RB + 26) + ' L5 -' + (RB + 17) + ' L-5 -' + (RB + 17) + 'Z"/>';
  D.forEach(function (d, i) {
    var a0 = -Math.PI / 2 + i / n * 2 * Math.PI + gap / 2, a1 = -Math.PI / 2 + (i + 1) / n * 2 * Math.PI - gap / 2, am = mid(i);
    var l = pt((r0 + r1) / 2 + 4, am), o = pt(8, am);
    h += '<g class="w-seg" data-i="' + i + '" tabindex="0" role="button" aria-label="' + esc(d.t) + ', ' + d.k + ' פריטים" aria-controls="' + d.el.id + '" style="--ox:' + o[0] + 'px;--oy:' + o[1] + 'px;--c:' + d.c + '">' +
      '<path class="w-shape" d="' + arc(a0, a1, r0, r1) + '"/>' +
      '<path class="w-band" d="' + arc(a0 + .03, a1 - .03, r1 - 6, r1 - 3) + '"/>' +
      '<g class="w-ico" transform="translate(' + (l[0] - 12) + ' ' + (l[1] - 27) + ')">' + (NS_ICON[d.ic] || '').replace(/\/>/g, ' pathLength="1"/>') + '</g>' +
      '<text class="w-lab" x="' + l[0] + '" y="' + (l[1] + 13) + '">' + esc(d.s) + '</text></g>';
  });
  h += '<circle class="w-face" r="' + (r0 - 10) + '"/><circle class="w-face2" r="' + (r0 - 22) + '"/><circle class="w-face3" r="' + (r0 - 44) + '"/><g class="w-rose">';
  for (var k = 0; k < 4; k++) h += '<path d="M0 -' + (r0 - 26) + ' L7 -7 L0 0 L-7 -7Z" transform="rotate(' + (k * 90) + ')"/>';
  for (var k2 = 0; k2 < 4; k2++) h += '<path class="r2" d="M0 -' + (r0 - 46) + ' L4 -4 L0 0 L-4 -4Z" transform="rotate(' + (45 + k2 * 90) + ')"/>';
  h += '</g><g class="w-needle" id="w-needle"><path class="w-n-n" d="M0 -' + (r0 - 18) + ' L10 0 L-10 0Z"/><path class="w-n-s" d="M0 ' + (r0 - 38) + ' L10 0 L-10 0Z"/><circle class="w-pin" r="6"/><circle class="w-pin2" r="2.2"/></g>';
  svg.innerHTML = h;

  /* ---------- בחירה במצפן (ריחוף / מקלדת / סיבוב אוטומטי) ---------- */
  var needle = document.getElementById('w-needle');
  var nowT = document.getElementById('bt-nowT'), nowN = document.getElementById('bt-nowN');
  var navLinks = D.map(function (d) {
    return d.gate ? document.querySelector('.nav>.navitem>a.lnk[href="' + d.gate + '"],.govbar .gov-mid>.navitem>a.lnk[href="' + d.gate + '"]') : null;
  });
  var cur = -1, auto = null, touched = false, needleDeg = 0;
  function select(i) {
    if (i === cur) return; cur = i; var d = D[i];
    [].forEach.call(svg.querySelectorAll('.w-seg'), function (s) { var on = +s.getAttribute('data-i') === i; s.classList.toggle('on', on); s.setAttribute('aria-pressed', on); });
    [].forEach.call(svg.querySelectorAll('.w-arc'), function (s) { s.classList.toggle('on', +s.getAttribute('data-i') === i); });
    var target = mid(i) * 180 / Math.PI + 90, delta = ((target - needleDeg) % 360 + 540) % 360 - 180;
    needleDeg += delta; needle.style.transform = 'rotate(' + needleDeg + 'deg)';
    navLinks.forEach(function (a, j) { if (a) a.classList.toggle('bt-on', j === i); });
    nowT.textContent = d.t; nowN.textContent = d.k + ' פריטים';
  }
  function stop() { clearInterval(auto); auto = null; touched = true; }

  /* ---------- כרטיס במקום הטקסט (בטלפון: מסך נפרד) ---------- */
  var all = [].slice.call(document.querySelectorAll('.bt-panel'));
  var open = null, lastFocus = null;
  function openPanel(p) {
    stop();
    var di = D.map(function (d) { return d.el; }).indexOf(p);
    if (di > -1) select(di);
    lastFocus = document.activeElement;
    all.forEach(function (x) { x.hidden = x !== p; });
    intro.hidden = true; open = p; p.scrollTop = 0;
    document.documentElement.classList.add('bt-panel-open');
    var c = p.querySelector('.bt-pclose'); if (c) c.focus({ preventScroll: true });
  }
  function closePanel() {
    if (!open) return;
    open.hidden = true; open = null; intro.hidden = false;
    document.documentElement.classList.remove('bt-panel-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  all.forEach(function (p) {
    var c = p.querySelector('.bt-pclose'); if (c) c.addEventListener('click', closePanel);
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && open && !document.body.classList.contains('sbox-open')) closePanel();
  });
  svg.addEventListener('click', function (e) { var s = e.target.closest('.w-seg'); if (s) openPanel(D[+s.getAttribute('data-i')].el); });
  document.getElementById('bt-now').addEventListener('click', function () { openPanel(D[cur].el); });
  svg.addEventListener('keydown', function (e) {
    var s = e.target.closest('.w-seg'); if (!s) return; var i = +s.getAttribute('data-i'), j = null;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPanel(D[i].el); return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') j = (i + 1) % n;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') j = (i - 1 + n) % n;
    if (j !== null) { e.preventDefault(); stop(); select(j); svg.querySelector('.w-seg[data-i="' + j + '"]').focus(); }
  });
  if (canHover) {
    svg.addEventListener('pointerover', function (e) { var s = e.target.closest('.w-seg'); if (s) { stop(); select(+s.getAttribute('data-i')); } });
    navLinks.forEach(function (a, i) { if (a) a.addEventListener('pointerenter', function () { stop(); select(i); }); });
  }
  [].forEach.call(document.querySelectorAll('[data-bt-open]'), function (b) {
    b.addEventListener('click', function () { var p = document.getElementById(b.getAttribute('data-bt-open')); if (p) openPanel(p); });
  });
  /* ---------- "אני…": התפקיד שנבחר נשמר בדפדפן ומסומן בפעם הבאה ---------- */
  var roleBtns = [].slice.call(document.querySelectorAll('.bt-role'));
  function markRole(r) { roleBtns.forEach(function (b) { b.classList.toggle('mine', b.getAttribute('data-role') === r); }); }
  try { markRole(localStorage.getItem('pmh-role')); } catch (e) {}
  roleBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var r = b.getAttribute('data-role'); markRole(r);
      try { localStorage.setItem('pmh-role', r); } catch (e) {}
    });
  });
  select(0);
  if (!reduce) auto = setInterval(function () { if (!touched) select((cur + 1) % n); }, 3800);

  /* ---------- הכותרת ---------- */
  [].forEach.call(document.querySelectorAll('.bt-h1 .w'), function (w, i) { w.style.transitionDelay = (120 + i * 100) + 'ms'; });
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add('bt-ready'); }); });

  /* ---------- תצוגה מקדימה: השבוע במינהל (מהבלוק הידני) ---------- */
  var wk = document.querySelector('.week-strip');
  var wkCard = document.querySelector('[data-bt-open="bt-p-week"]');
  var wkPrev = document.getElementById('bt-wk-prev');
  if (wkCard) {
    var first = wk && !wk.hidden ? wk.querySelector('li') : null;
    if (!first) wkCard.hidden = true;
    else {
      var tag = first.querySelector('.wk-tag'), tx = first.querySelector('.wk-tx');
      wkPrev.textContent = '';
      if (tag) { var sp = document.createElement('span'); sp.className = 'bt-lv-tag'; sp.textContent = tag.textContent.trim(); wkPrev.appendChild(sp); }
      wkPrev.appendChild(document.createTextNode(tx ? tx.textContent.replace(/\s+/g, ' ').trim() : ''));
    }
  }

  /* ---------- תצוגה מקדימה: ההודעה האחרונה (hodaot.js ממלא את #hcards) ---------- */
  var hcards = document.getElementById('hcards'), hdPrev = document.getElementById('bt-hd-prev');
  function hdUpdate() {
    if (!hcards || !hdPrev) return;
    var a = hcards.querySelector('.ann');
    if (a) {
      var b = a.querySelector('b'), tg = a.querySelector('.tag');
      hdPrev.textContent = '';
      if (tg && tg.textContent.trim()) { var s2 = document.createElement('span'); s2.className = 'bt-lv-tag'; s2.textContent = tg.textContent.trim(); hdPrev.appendChild(s2); }
      hdPrev.appendChild(document.createTextNode(b ? b.textContent.trim() : ''));
    } else {
      var p = hcards.textContent.replace(/\s+/g, ' ').trim();
      hdPrev.textContent = p || 'אין כרגע הודעות פעילות.';
    }
  }
  if (hcards && 'MutationObserver' in window) new MutationObserver(hdUpdate).observe(hcards, { childList: true, subtree: true });

  /* ---------- עוגן: לחיצה על התווית שליד הכפתור הצף פותחת אותו ---------- */
  document.addEventListener('click', function (e) {
    var lb = e.target.closest && e.target.closest('.ogenw-launcher-label');
    if (lb) { var l = document.querySelector('.ogenw-launcher'); if (l) l.click(); }
  });
})();
