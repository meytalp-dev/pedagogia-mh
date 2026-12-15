/* מדור בני ובנות השירות — לוגיקה משותפת (דף המדבקות, 5.12.26).
   החוזה מול השרת: רויטל\kenes-sherut-chazon\API.md. כל תוכן מהשרת עובר esc() לפני שהוא נכנס לדף. */
(function () {
  'use strict';
  var qs = new URLSearchParams(location.search);
  var apiQ = qs.get('api'), API = (window.SHERUT_API || '').trim();
  // ?api= רק לשרתים שלנו או לבדיקה מקומית
  if (apiQ && /^(https:\/\/script\.google\.com\/|https:\/\/api\.pedagogiamh\.co\.il\/|http:\/\/localhost:\d+)/.test(apiQ)) API = apiQ;
  var TOPICS = ['הפסקה פעילה', 'חג ומועד', 'טקס', 'היכרות וגיבוש', 'מוגנות ושייכות', 'שיח ערכי', 'יצירה', 'אחר'];
  var COL = { 'הפסקה פעילה': ['var(--mint)'], 'חג ומועד': ['var(--sun)', 1], 'טקס': ['var(--navy)'], 'היכרות וגיבוש': ['var(--pink)'], 'מוגנות ושייכות': ['var(--sky)'], 'שיח ערכי': ['var(--plum)'], 'יצירה': ['var(--orange)'], 'אחר': ['#9AA3B5'] };
  var SCHOOLS = ['אורט אורמת', 'אורט בית הערבה', 'אורט תל נוף', 'אורט תעשייה אווירית', "אנרג'י טק", 'בית אל', 'בית דוד', 'דן גורמה', 'דרור גליל', 'הדר', 'התיכון החברתי חיפה', 'חוש"ן', 'מצפה רמון', 'עמל אשדוד', 'עמל טק אין', 'עתיד באר שבע', 'עתיד בת עמי', 'עתיד כרמיאל', 'עתיד פלמחים', 'צור ברק', 'צור ים', 'קמ"ג דימונה', 'רימונים', 'רמת דוד', 'תיכון החממה', 'תיכון חברתי ת"א', 'עתיד זוקו', 'תיכון שיח', 'תפן ליזמות'];
  var ROT = [-3, 2, -1.5, 3, -2, 1];
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function getCards() { return fetch(API + '?mode=cards', { credentials: 'omit' }).then(function (r) { return r.json(); }).then(function (r) { if (!r.ok) throw r; return r.cards || []; }); }
  function col(t) { return COL[t] || COL['אחר']; }
  function steps(s) { return String(s || '').split('\n').map(function (x) { return x.replace(/^\s*\d+[.)]\s*/, '').trim(); }).filter(String); }

  var page = document.body.getAttribute('data-page');

  /* ---------- בית ---------- */
  if (page === 'home') {
    var c = $('count');
    if (!API) { c.innerHTML = 'המאגר ייפתח אחרי הכנס'; return; }
    getCards().then(function (l) { c.innerHTML = '<b>' + l.length + '</b>' + (l.length === 1 ? 'פעילות במאגר' : 'פעילויות במאגר'); })
      .catch(function () { c.textContent = 'המאגר לא זמין כרגע'; });
  }

  /* ---------- מאגר ---------- */
  if (page === 'maagar') {
    var ALL = [], T = '', D = 0, Q = '';
    var DUR = [[0, 'כל זמן'], [15, 'עד 15 דק׳'], [30, 'עד 30 דק׳'], [45, 'עד 45 דק׳'], [999, 'יותר']];
    $('topics').innerHTML = ['הכול'].concat(TOPICS).map(function (t, i) { return '<button class="chip" aria-pressed="' + (i === 0) + '" data-t="' + (i ? esc(t) : '') + '">' + esc(t) + '</button>'; }).join('');
    $('durs').innerHTML = DUR.map(function (d, i) { return '<button class="chip" aria-pressed="' + (i === 0) + '" data-d="' + d[0] + '">' + d[1] + '</button>'; }).join('');
    $('topics').onclick = function (e) { var b = e.target.closest('.chip'); if (!b) return; T = b.getAttribute('data-t'); press(this, b); draw(); };
    $('durs').onclick = function (e) { var b = e.target.closest('.chip'); if (!b) return; D = +b.getAttribute('data-d'); press(this, b); draw(); };
    $('q').oninput = function () { Q = this.value.trim(); draw(); };
    function press(g, b) { g.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }
    function fits(a) {
      var m = parseInt(a.duration, 10) || 0;
      if (D === 999 && m <= 45) return false; if (D && D !== 999 && (!m || m > D)) return false;
      if (T && a.topic !== T) return false;
      if (Q) { var hay = [a.title, a.summary, a.topicFree, a.goal, a.materials, a.steps, a.school, a.topic, a.tip].join(' '); if (hay.indexOf(Q) < 0) return false; }
      return true;
    }
    function who(a) { return [a.authors, a.school].filter(Boolean).join(' · '); }
    function draw() {
      var l = ALL.filter(fits), sh = $('sheet');
      if (!ALL.length) { sh.innerHTML = '<div class="empty"><b>הדף עוד ריק</b>' + (API ? 'הפעילויות שבני ובנות השירות בונים בכנס יופיעו כאן.' : 'המאגר ייפתח אחרי הכנס.') + '</div>'; return; }
      sh.innerHTML = l.length ? l.map(function (a, i) {
        var c = col(a.topic);
        return '<button class="st s' + (i % 4) + (c[1] ? ' dark' : '') + '" style="background:' + c[0] + ';--r:' + ROT[i % 6] + 'deg" data-id="' + esc(a.id) + '"><b>' + esc(a.title) + '</b><small>' + (a.duration ? esc(a.duration) + ' דק׳' : esc(a.topicFree || a.topic)) + (a.ages ? ' · ' + esc(a.ages) : '') + '</small>' + (who(a) ? '<i class="who">' + esc(who(a)) + '</i>' : '') + '<span class="peel"></span></button>';
      }).join('') : '<div class="empty"><b>אין מדבקה כזו</b>נסו נושא אחר או זמן אחר.</div>';
    }
    $('sheet').onclick = function (e) {
      var b = e.target.closest('.st'); if (!b) return;
      var a = ALL.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0], c = col(a.topic)
      var lnk = (Array.isArray(a.links) ? a.links : []).filter(function (l) { return l && l.n && /^https:\/\/\S+$/.test(l.u || ''); });
      $('panel').innerHTML = '<div class="hd"><div class="badge" style="background:' + c[0] + (c[1] ? ';color:var(--ink)' : '') + '">' + (a.duration ? esc(a.duration) + '<span>דקות</span>' : '<span>' + esc(a.topic) + '</span>') + '</div><div><h2 id="pt">' + esc(a.title) + '</h2><div class="tp">' + esc(a.topic) + (a.ages ? ' · ' + esc(a.ages) : '') + '</div>' + (who(a) ? '<div class="whop">' + esc(who(a)) + '</div>' : '') + '</div></div>' +
        (a.summary ? '<p style="margin:18px 0 0;font-size:1.05rem">' + esc(a.summary) + '</p>' : '') +
        (a.goal || a.participants || a.place ? '<div class="tags">' + [a.topicFree, a.goal, a.participants, a.place].filter(Boolean).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') +
        (lnk.length ? '<h4>הקישורים לפעילות</h4><div class="lnks">' + lnk.map(function (l) { return '<a class="btn ghost" href="' + esc(l.u) + '" target="_blank" rel="noopener">' + esc(l.n) + '</a>'; }).join('') + '</div>' : '') +
        (a.materials ? '<h4>מה צריך</h4><p style="margin:0">' + esc(a.materials) + '</p>' : '') +
        (a.steps ? '<h4>איך עושים</h4><ol class="steps">' + steps(a.steps).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' : '') +
        (a.tip ? '<div class="tip"><b>טיפ:</b> ' + esc(a.tip) + '</div>' : '') +
        '<div class="acts">' + (/^https:\/\/\S+$/.test(a.link || '') ? '<a class="btn" href="' + esc(a.link) + '" target="_blank" rel="noopener">לפעילות המלאה</a>' : '') + (a.prompt ? '<button class="btn ghost" id="cpp">העתיקו את הפרומפט</button>' : '') + '<button class="btn ghost" id="pp">הדפסה</button><button class="btn ghost" id="pc">סגירה</button></div>';
      $('ov').classList.add('on'); $('pc').focus();
      $('pc').onclick = close;
      if ($('cpp')) $('cpp').onclick = function () { var b = this, ok = function () { b.textContent = 'הועתק'; }; if (navigator.clipboard) navigator.clipboard.writeText(a.prompt).then(ok); };
      $('pp').onclick = function () { document.body.classList.add('print-one'); window.print(); setTimeout(function () { document.body.classList.remove('print-one'); }, 500); };
    };
    function close() { $('ov').classList.remove('on'); }
    $('ov').onclick = function (e) { if (e.target === this) close(); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    if (!API) draw();
    else getCards().then(function (l) { ALL = l; draw(); }).catch(function () { $('sheet').innerHTML = '<div class="empty"><b>המאגר לא נטען</b>נסו לרענן בעוד רגע.</div>'; });
  }

  /* ---------- העלאה ---------- */
  if (page === 'haalaa') {
    var f = $('f');
    $('topic').innerHTML = '<option value="" disabled selected>בחרו נושא</option>' + TOPICS.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('');
    $('school').innerHTML = '<option value="" disabled selected>בחרו בית ספר</option>' + SCHOOLS.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('') + '<option value="other">אחר</option>';
    $('school').onchange = function () { $('ow').hidden = this.value !== 'other'; };
    if (!API) { $('closed').hidden = false; f.querySelector('button[type=submit]').disabled = true; }
    var FIELDS = { title: 'כתבו שם לפעילות.', topic: 'בחרו נושא.', duration: 'כתבו כמה דקות היא לוקחת, במספר.', steps: 'כתבו את שלבי הפעילות.', school: 'בחרו בית ספר.', other: 'כתבו את שם בית הספר.', authors: 'כתבו מי בנה את הפעילות.' };
    function setErr(id, msg) { var el = $(id), e = $('e_' + id); el.setAttribute('aria-invalid', msg ? 'true' : 'false'); e.textContent = msg || ''; }
    f.onsubmit = function (ev) {
      ev.preventDefault();
      var v = function (id) { return $(id).value.trim(); }, bad = null;
      var chk = { title: v('title'), topic: v('topic'), duration: /^\d{1,3}$/.test(v('duration')) ? v('duration') : '', steps: v('steps'), school: v('school'), authors: v('authors') };
      if (chk.school === 'other') chk.other = v('other');
      Object.keys(chk).forEach(function (k) { var m = chk[k] ? '' : FIELDS[k]; setErr(k, m); if (m && !bad) bad = k; });
      if (chk.school !== 'other') setErr('other', '');
      if (bad) { $(bad).focus(); return; }
      var btn = f.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'שולח...';
      fetch(API, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ a: 'card', title: chk.title, topic: chk.topic, ages: v('ages'), duration: chk.duration, materials: v('materials'), steps: chk.steps, tip: v('tip'), school: chk.school === 'other' ? chk.other : chk.school, authors: chk.authors }) })
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (!r.ok) throw r;
          f.hidden = true; $('done').hidden = false; $('done').focus();
        })
        .catch(function () { btn.disabled = false; btn.textContent = 'שליחה'; $('e_send').textContent = 'הפעילות לא נשלחה. בדקו את החיבור ונסו שוב.'; });
    };
    $('again').onclick = function () { f.reset(); $('ow').hidden = true; f.hidden = false; $('done').hidden = true; var b = f.querySelector('button[type=submit]'); b.disabled = false; b.textContent = 'שליחה'; $('title').focus(); };
  }

  /* ---------- מחולל ---------- */
  if (page === 'machollel') {
    var mc = $('mc');
    if (!API || !window.MACH) { mc.innerHTML = '<div class="notice">המחולל ייפתח בקרוב.</div>'; }
    else window.MACH.mount(mc, {
      askSchool: true, schools: SCHOOLS,
      post: function (o) { return fetch(API, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o) }).then(function (r) { return r.json(); }); },
      toast: function (m) { var t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 2400); }
    });
  }

  /* ---------- חומרים ---------- */
  if (page === 'chomarim') {
    $('ptpl').onclick = function () { document.body.classList.add('print-tpl'); window.print(); setTimeout(function () { document.body.classList.remove('print-tpl'); }, 500); };
  }
})();
