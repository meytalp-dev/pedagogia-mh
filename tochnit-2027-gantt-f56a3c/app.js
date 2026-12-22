/* תוכנית עבודה 2027 (11.12.26, מבנה חדש 13.12.26).
   משלבת את תוכנית העבודה של האגף ואת המלצות דוח המבקר: כל המלצה יושבת בתוך התחום שלה, עם תגית "דוח המבקר".
   השרת: Downloads\tochnit-noar-gas (Code.js) בחשבון merhav. ברשת המשרד דרך ApiRoute.
   כניסה בקישור אישי: #k=<מפתח> (נשמר בדפדפן ונמחק מהכתובת).
   מאגר ציבורי: אין כאן שמות, מיילים או תוכן — הכול מגיע מהשרת לפי המפתח.
   מסכים (ניתוב ב-#): בית · לוח המשימות · המשימות שלי · תחום (ראש על הנייר + טבעת + ציר שנה + טבלה מקופלת) · משימה (עדכון) · בעל/ת תפקיד · ניהול.
   "הורדת מצגת" בונה PowerPoint בדפדפן (pptxgen.bundle.js): שער, מפתח תחומים, ושקופית טבלה לכל תחום. */
(function () {
  'use strict';
  var API = 'https://script.google.com/macros/s/__DEPLOYMENT_ID__/exec';
  var KEY = 'tochnit_noar_k';
  var APP = document.getElementById('app');
  var SIDE = document.getElementById('side');
  var S = { k: '', me: null, year: '', title: '', org: '', people: [], topics: [], ms: [], dirty: {}, ctx: [], back: '#/', f: { t: '', p: '', st: '', audit: false, q: '' }, animT: '' };
  var STATUSES = ['לא התחיל', 'בתהליך', 'בוצע', 'נדחה'];
  var ST_CLASS = { 'לא התחיל': 'st-none', 'בתהליך': 'st-run', 'בוצע': 'st-done', 'נדחה': 'st-off' };
  var ONGOING = 'שוטף', AUDIT = 'מבקר';
  /* המלצות דוח המבקר מוסתרות לעת עתה (מיטל, 22.12.26). מחזירים ב-true, יחד עם AUDIT_ON בשרת */
  var SHOW_AUDIT = false;
  var MONTHS = ['ינו', 'פבר', 'מרץ', 'אפר', 'מאי', 'יונ', 'יול', 'אוג', 'ספט', 'אוק', 'נוב', 'דצמ'];
  /* צבע לכל תחום, לפי הסדר שלו (אותו צבע אצל כולם). כולם כהים מספיק לטקסט לבן */
  var PAL = [
    ['#1D6670', '#DDEEF0'], ['#A8461F', '#F6E3D9'], ['#574A94', '#E7E4F3'], ['#47702A', '#E4EEDA'], ['#973062', '#F4E0EA'],
    ['#2C5799', '#E0E8F5'], ['#7D5F0E', '#F2EAD3'], ['#0E6E52', '#DAEFE7'], ['#8E3434', '#F5E0E0'], ['#3F5868', '#E3E9ED']
  ];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function toast(t) { var el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 4000); }
  function isMonth(s) { return /^\d{4}-(0[1-9]|1[0-2])$/.test(s || ''); }
  function heMonth(s) { return isMonth(s) ? Number(s.slice(5, 7)) + '/' + s.slice(0, 4) : (s || ''); }
  function thisMonth() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function heDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? Number(m[3]) + '.' + Number(m[2]) + '.' + m[1].slice(2) : ''; }
  /* גאנט: אבן דרך עם מועד מדויק. "10.9.27" או "1.9–31.10.27" */
  function isDay(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || ''); }
  function hasDate(m) { return isDay(m.date); }
  function dShort(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? Number(m[3]) + '.' + Number(m[2]) : ''; }
  function whenDate(m) { return isDay(m.end) && m.end !== m.date ? (m.end.slice(0, 4) === m.date.slice(0, 4) ? dShort(m.date) : heDate(m.date)) + '–' + heDate(m.end) : heDate(m.date); }
  function ckCount(m) { var c = m.check || []; return c.length ? c.filter(function (x) { return x.d; }).length + '/' + c.length : ''; }
  /* לו"ז בכתיבה של התוכנית המקורית: 1-3/2027, 3/2027, שוטף */
  function when(m) {
    if (hasDate(m)) return whenDate(m);
    if (m.to === ONGOING) return ONGOING;
    if (!isMonth(m.to)) return '';
    if (isMonth(m.from) && m.from !== m.to) {
      if (m.from.slice(0, 4) === m.to.slice(0, 4)) return Number(m.from.slice(5, 7)) + '-' + heMonth(m.to);
      return heMonth(m.from) + '-' + heMonth(m.to);
    }
    return heMonth(m.to);
  }
  var IC = {
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    alert: '<path d="M12 4l9 16H3l9-16z"/><path d="M12 10v4M12 17h.01"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    save: '<path d="M5 12l4.5 4.5L19 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
    slides: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v3M8 20h8M7 9h6M7 12h10"/>',
    home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>',
    board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    back: '<path d="M9 6l6 6-6 6"/>',
    next: '<path d="M15 6l-6 6 6 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    gantt: '<path d="M4 4v16h16"/><path d="M14 8h4M9 12h7M7 16h5"/>'
  };
  function ic(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg>'; }

  var ERR = {
    network: 'אין חיבור לשרת. בודקים את האינטרנט ומנסים שוב.', server: 'משהו השתבש בשרת. מנסים שוב בעוד רגע.',
    busy: 'השרת עסוק. מנסים שוב בעוד רגע.', forbidden: 'השורה הזו לא באחריותך.', notfound: 'השורה לא נמצאה. מרעננים את הדף.',
    baddate: 'התאריך לא תקין.', order: 'סדר התאריכים לא תקין: ההתחלה מאוחרת מהסיום, או שההכנה מתחילה אחרי המועד.',
    nodate: 'כשיש זמן הכנה או תאריך סיום, ממלאים גם מועד.', empty: 'ממלאים לפחות משימה או אבן דרך.',
    readonly: 'זו תצוגה לאישור בלבד. שינויים לא נשמרים כאן.', noname: 'חסר שם לתחום.', bad: 'הבקשה לא תקינה. מרעננים את הדף ומנסים שוב.'
  };

  function api(a, data) {
    if (a === 'me') return Promise.resolve(JSON.parse(JSON.stringify(window.PREVIEW_DATA)));
    return Promise.resolve({ ok: false, error: 'readonly' });
  }
  function apiLive_(a, data) {
    var body = JSON.stringify(Object.assign({ a: a, k: S.k }, data || {}));
    var route = window.ApiRoute ? window.ApiRoute.url(API) : Promise.resolve(API);
    return route.then(function (u) {
      return fetch(u, { method: 'POST', credentials: 'omit', cache: 'no-store', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body });
    })
      .then(function (r) { return r.json(); })
      .catch(function () { if (window.ApiRoute) window.ApiRoute.failed(); return { ok: false, error: 'network' }; })
      .then(function (r) { return r || { ok: false, error: 'server' }; });
  }

  /* ===== כניסה ===== */
  function boot() {
    var m = /(?:^|[#&])k=([^&]+)/.exec(location.hash);
    if (m && m[1].length >= 16) {
      S.k = decodeURIComponent(m[1]);
      try { localStorage.setItem(KEY, S.k); } catch (e) {}
      history.replaceState(null, '', location.pathname + location.search + '#/');
    } else {
      try { S.k = localStorage.getItem(KEY) || ''; } catch (e) { S.k = ''; }
    }
    S.k = 'preview';
    load();
  }
  function gate(msg) {
    $('#out').hidden = true; $('#who').textContent = ''; SIDE.hidden = true; $('#menuBtn').hidden = true;
    document.body.classList.add('at-login');
    APP.innerHTML = '<div class="gate"><div class="gate-head"><img src="logo-minhal.png" alt="משרד העבודה · מינהל הכשרות מקצועיות ופיתוח כוח אדם"><div class="gate-name"><b>תוכנית עבודה 2027</b></div></div>' +
      (msg ? '<p class="msg err">' + esc(msg) + '</p>' : '') +
      '<p>הכניסה היא בקישור האישי שנשלח אליך במייל. פותחים את המייל ולוחצים על "לתוכנית העבודה שלי".</p>' +
      '<p>לא קיבלת קישור? לוחצים על "נתקלתם בבעיה?" למטה.</p></div>';
  }
  function load() {
    APP.innerHTML = '<div class="loading">טוען…</div>';
    api('me').then(function (r) {
      if (!r.ok) {
        if (r.error === 'nokey') { try { localStorage.removeItem(KEY); } catch (e) {} S.k = ''; return gate('הקישור הזה לא פעיל. משתמשים בקישור מהמייל האחרון.'); }
        APP.innerHTML = '<p class="msg err">' + esc(ERR[r.error] || ERR.server) + '</p><div class="btns"><button class="btn" id="retry">ניסיון נוסף</button></div>';
        $('#retry').onclick = load; return;
      }
      take(r);
      document.body.classList.remove('at-login');
      render();
    });
  }
  function take(r) {
    S.me = r.me; S.year = r.year; S.title = r.title || ('תוכנית עבודה ' + r.year); S.org = r.org;
    S.people = r.people || []; S.topics = r.topics || []; S.ms = (r.ms || []).filter(function (m) { return SHOW_AUDIT || !isAudit(m); }).map(function (m) { m.co = m.co || []; m.check = m.check || []; return m; });
  }
  $('#out').onclick = function () { if (!leaveOk()) return; try { localStorage.removeItem(KEY); } catch (e) {} S.k = ''; S.me = null; S.dirty = {}; gate(); };
  window.addEventListener('beforeunload', function (e) { if (Object.keys(S.dirty).length) { e.preventDefault(); e.returnValue = ''; } });

  /* ===== ניתוב ===== */
  var lastHash = location.hash;
  function leaveOk() {
    if (!Object.keys(S.dirty).length) return true;
    if (!confirm('יש שינויים שלא נשמרו. לצאת בלי לשמור?')) return false;
    S.dirty = {}; return true;
  }
  window.addEventListener('hashchange', function () {
    if (!S.me) return;
    if (/[#&]k=/.test(location.hash)) { boot(); return; }
    if (!leaveOk()) { history.replaceState(null, '', lastHash || '#/'); return; }
    closeMenu();
    render(true);
  });
  function route() {
    var h = location.hash.replace(/^#\/?/, ''), q = '';
    var qi = h.indexOf('?'); if (qi > -1) { q = h.slice(qi + 1); h = h.slice(0, qi); }
    var p = h.split('/').map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
    var qs = {}; q.split('&').forEach(function (kv) { if (!kv) return; var a = kv.split('='); qs[a[0]] = decodeURIComponent(a[1] || ''); });
    return { name: p[0] || '', id: p[1] || '', q: qs };
  }

  /* ===== עזרים לנתונים ===== */
  function person(role) { for (var i = 0; i < S.people.length; i++) if (S.people[i].role === role) return S.people[i]; return null; }
  function personName(role) { var p = person(role); return p ? (p.name || role) : (role || ''); }
  function topicById(id) { for (var i = 0; i < S.topics.length; i++) if (S.topics[i].id === id) return S.topics[i]; return null; }
  function msById(id) { for (var i = 0; i < S.ms.length; i++) if (S.ms[i].id === id) return S.ms[i]; return null; }
  function msOf(tid) { return S.ms.filter(function (m) { return m.topic === tid; }); }
  function isAudit(m) { return m.src === AUDIT; }
  function owners(m) { return (m.owner ? [m.owner] : []).concat(m.co || []); }
  function ownersText(m) { var o = owners(m); return o.length ? o.map(personName).join(', ') : ''; }
  function isMine(m) { return owners(m).indexOf(S.me.role) > -1; }
  function leads(t) { return !!S.me.role && t.owner === S.me.role; }
  function canEditTopic(t) { return S.me.admin || leads(t); }
  function canEditMs(t, m) { return S.me.admin || (t && leads(t)) || isMine(m); }
  /* מולא: בהמלצת מבקר — אחראי, לו"ז ותוכנית. במשימה רגילה — לו"ז ותוצר */
  function msFilled(m) { return isAudit(m) ? !!(owners(m).length && m.to && m.note) : !!((m.task || m.step) && m.to && m.kpi); }
  function topicFilled(t) { return !!(t.goal && msOf(t.id).length); }
  function active(m) { return m.status !== 'נדחה'; }
  /* איפה המשימה בזמן: באיחור / החודש / בהמשך / שוטף / בלי לו"ז / בוצע / נדחה */
  function bucket(m) {
    if (m.status === 'בוצע') return 'done';
    if (m.status === 'נדחה') return 'off';
    if (m.to === ONGOING) return 'ongoing';
    if (!isMonth(m.to)) return 'nodate';
    var now = thisMonth();
    if (m.to < now) return 'late';
    if (m.to === now) return 'now';
    return 'later';
  }
  var BUCKETS = [['late', 'באיחור'], ['now', 'מסתיים החודש'], ['later', 'בהמשך השנה'], ['ongoing', 'שוטף, לאורך השנה'], ['nodate', 'עוד בלי לו"ז'], ['done', 'בוצע'], ['off', 'נדחה']];
  function color(t) {
    var n = parseInt(t && t.ord, 10);
    var i = isNaN(n) ? Math.max(0, S.topics.indexOf(t)) : n - 1;
    return PAL[((i % PAL.length) + PAL.length) % PAL.length];
  }
  function tStyle(t) { var c = color(t); return '--tc:' + c[0] + ';--ts:' + c[1]; }
  function sevShort(s) { return /דחוף/.test(s) ? 'דחוף ביותר' : /מיידי/.test(s) ? 'מיידי' : /פחות/.test(s) ? 'פחות מהותי' : s ? 'ליישום' : ''; }
  function sevCls(s) { return /דחוף/.test(s) ? 'sev1' : /מיידי/.test(s) ? 'sev2' : /פחות/.test(s) ? 'sev4' : 'sev3'; }
  function progress(list) {
    var act = list.filter(active), done = act.filter(function (m) { return m.status === 'בוצע'; }).length;
    return { done: done, total: act.length, pct: act.length ? Math.round(done * 100 / act.length) : 0 };
  }
  /* משימות בתוך תחום, לפי סדר ההופעה הראשונה */
  function tasksOf(list) {
    var order = [], by = {};
    list.forEach(function (m) { var k = m.task || '—'; if (!by[k]) { by[k] = []; order.push(k); } by[k].push(m); });
    return order.map(function (k) { return { task: k, rows: by[k] }; });
  }
  function auditTag(m) { return isAudit(m) ? '<span class="tag audit">דוח המבקר · ' + esc(m.ch) + '/' + esc(m.rec) + '</span>' : ''; }

  /* מצב כטקסט עם סימן (אותם סימנים כמו במקרא של ציר השנה), לא כגלולה */
  function stTxt(m) {
    if (!msFilled(m) && m.status === 'לא התחיל') return '<span class="st st-miss"><i aria-hidden="true"></i>טרם מולא</span>';
    return '<span class="st ' + (ST_CLASS[m.status] || 'st-none') + '"><i aria-hidden="true"></i>' + esc(m.status) + '</span>' + (bucket(m) === 'late' ? '<span class="st late">באיחור</span>' : '');
  }

  /* ===== שורת משימה (בכל הרשימות): שורת טבלה — אבן דרך · אחראים · לו"ז · מצב. בטלפון נפתחת לשורות טקסט ===== */
  function msRow(m, opt) {
    opt = opt || {};
    var t = topicById(m.topic), w = when(m), who = ownersText(m);
    var sub = (opt.noTopic ? '' : '<span class="tdot"><i class="sq" aria-hidden="true"></i>' + esc(t ? t.name : '') + '</span>') +
      (m.step && m.task && !opt.noTask ? '<span>' + esc(m.task) + '</span>' : '');
    return '<a class="drow' + (opt.noWho ? ' nowho' : '') + (m.status === 'בוצע' ? ' is-done' : '') + '" href="#/m/' + esc(m.id) + '" style="' + tStyle(t) + '">' +
      '<span class="c1"><span class="mt">' + esc(m.step || m.task) + '</span>' +
      (sub ? '<span class="ms">' + sub + '</span>' : '') +
      (isAudit(m) || m.sev ? '<span class="mtags">' + auditTag(m) + (m.sev ? ' <span class="tag ' + sevCls(m.sev) + '">' + esc(sevShort(m.sev)) + '</span>' : '') + '</span>' : '') + '</span>' +
      (opt.noWho ? '' : '<span class="c2"><span class="sr">אחראים: </span>' + (who ? esc(who) : '<b class="warn">בלי אחראי</b>') + '</span>') +
      '<span class="c3 n"><span class="sr">לו"ז: </span>' + (w ? esc(w) : '<span class="muted">בלי לו"ז</span>') + '</span>' +
      '<span class="c4">' + stTxt(m) + '</span></a>';
  }
  function dhead(noWho) {
    return '<div class="dhead' + (noWho ? ' nowho' : '') + '" aria-hidden="true"><span>אבן דרך</span>' + (noWho ? '' : '<span>אחראים</span>') + '<span>לו"ז</span><span>מצב</span></div>';
  }
  /* רשימה לפי זמן. "בוצע" ו"נדחה" מקופלים */
  function bucketList(list, opt) {
    var by = {}; list.forEach(function (m) { var b = bucket(m); (by[b] = by[b] || []).push(m); });
    var ids = [], h = '';
    BUCKETS.forEach(function (b) {
      var rows = by[b[0]]; if (!rows || !rows.length) return;
      rows.sort(function (a, c) { return String(a.to).localeCompare(String(c.to)); });
      rows.forEach(function (m) { ids.push(m.id); });
      var inner = dhead(opt && opt.noWho) + '<div class="dlist">' + rows.map(function (m) { return msRow(m, opt); }).join('') + '</div>';
      if (b[0] === 'done' || b[0] === 'off' || (opt && opt.foldAll)) h += '<details class="grp bk bk-' + b[0] + '"><summary>' + esc(b[1]) + '<span class="c">' + rows.length + '</span></summary><div class="in">' + inner + '</div></details>';
      else h += '<h2 class="bkh bk-' + b[0] + '">' + esc(b[1]) + ' <span class="c">' + rows.length + '</span></h2>' + inner;
    });
    S.ctx = ids;
    return h || '<div class="state"><b>אין כאן משימות</b></div>';
  }

  /* ===== תפריט צד ===== */
  function myList() { return S.ms.filter(isMine); }
  function hasMine() { return myList().length || S.topics.some(leads); }
  function navLink(href, icon, text, on, extra) {
    return '<a href="' + href + '"' + (on ? ' class="on" aria-current="page"' : '') + '>' + icon + '<span class="nt">' + esc(text) + '</span>' + (extra || '') + '</a>';
  }
  function renderSide(r) {
    var me = S.me, h = '<div class="side-head"><b>תפריט</b><button type="button" class="icon-btn" id="menuClose" aria-label="סגירת התפריט"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="nav">';
    if (me.admin) {
      h += navLink('#/', ic('home'), 'בית', r.name === '');
      h += navLink('#/board', ic('board'), 'לוח המשימות', r.name === 'board');
      h += navLink('#/gantt', ic('gantt'), 'לוח גאנט', r.name === 'gantt');
      h += navLink('#/plan', ic('doc'), 'תוכנית עבודה', r.name === 'plan');
      if (hasMine()) h += navLink('#/mine', ic('me'), 'המשימות שלי', r.name === 'mine', '<span class="cnt">' + myList().filter(function (m) { return m.status !== 'בוצע'; }).length + '</span>');
    } else {
      h += navLink('#/', ic('me'), 'המשימות שלי', r.name === '' || r.name === 'mine');
      if (S.ms.some(hasDate)) h += navLink('#/gantt', ic('gantt'), 'לוח גאנט', r.name === 'gantt');
    }
    var curT = r.name === 't' || r.name === 'te' || r.name === 'new' ? r.id : (r.name === 'm' && msById(r.id) ? msById(r.id).topic : '');
    h += '<details class="nav-group"' + (me.admin || curT || r.name === '' ? ' open' : '') + '><summary>תחומים</summary>';
    h += S.topics.map(function (t) {
      return '<a href="#/t/' + esc(t.id) + '" style="' + tStyle(t) + '"' + (curT === t.id ? ' class="on" aria-current="page"' : '') + '><i class="dot" aria-hidden="true"></i><span class="nt">' + esc(t.name) + '</span><span class="cnt">' + msOf(t.id).length + '</span></a>';
    }).join('') + '</details>';
    if (me.admin) {
      h += '<details class="nav-group"' + (r.name === 'p' ? ' open' : '') + '><summary>בעלי תפקידים</summary>';
      h += S.people.map(function (p, i) {
        var n = S.ms.filter(function (m) { return owners(m).indexOf(p.role) > -1 && m.status !== 'בוצע'; }).length;
        return '<a href="#/p/' + i + '"' + (r.name === 'p' && +r.id === i ? ' class="on" aria-current="page"' : '') + '><span class="nt">' + esc(p.name || p.role) + (p.name ? '' : ' <small>(טרם הוזן שם)</small>') + '</span><span class="cnt">' + n + '</span></a>';
      }).join('') + '</details>';
      h += navLink('#/manage', ic('gear'), 'ניהול', r.name === 'manage');
    }
    SIDE.innerHTML = h + '</div>';
    SIDE.hidden = false;
    $('#menuBtn').hidden = false;
    $('#menuClose').onclick = closeMenu;
  }
  function openMenu() { SIDE.classList.add('open'); $('#scrim').hidden = false; $('#menuBtn').setAttribute('aria-expanded', 'true'); var a = $('a', SIDE); if (a) a.focus(); }
  function closeMenu() { SIDE.classList.remove('open'); $('#scrim').hidden = true; $('#menuBtn').setAttribute('aria-expanded', 'false'); }
  $('#menuBtn').onclick = function () { if (SIDE.classList.contains('open')) closeMenu(); else openMenu(); };
  $('#scrim').onclick = closeMenu;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && SIDE.classList.contains('open')) { closeMenu(); $('#menuBtn').focus(); } });

  /* ===== ציור ===== */
  function render(nav) {
    var me = S.me, r = route();
    lastHash = location.hash;
    $('#who').textContent = (me.name || '') + (me.name && me.role && me.role !== me.name ? ' · ' + me.role : '');
    $('#out').hidden = false;
    renderSide(r);
    var view = {
      '': me.admin ? viewHome : viewMine, mine: viewMine, board: viewBoard, t: viewTopic, te: viewTopicEdit,
      m: viewMs, 'new': viewMs, p: viewPerson, manage: viewManage, late: viewLate, updates: viewUpdates, fix: viewFix, plan: viewPlan, gantt: viewGantt
    }[r.name] || viewHome;
    if ((view === viewBoard || view === viewPerson || view === viewManage || view === viewLate || view === viewUpdates || view === viewFix || view === viewPlan) && !me.admin) view = viewMine;
    var title = view(r);
    document.title = (title ? title + ' · ' : '') + S.title;
    if (nav) { window.scrollTo(0, 0); APP.focus({ preventScroll: true }); }
  }
  function pageHead(h1, meta, side) {
    return '<div class="page-head ph"><div><h1>' + h1 + '</h1>' + (meta ? '<div class="meta">' + meta + '</div>' : '') + '</div>' + (side || '') + '</div>';
  }

  /* ציר השנה בבית: שורה לכל תחום, אבני הדרך שלו כפסים. פסים שלא חופפים חולקים נתיב */
  function homeTimeline() {
    var y = String(S.year), nowM = thisMonth().slice(0, 4) === y ? +thisMonth().slice(5, 7) : 0, none = 0, any = false, i = 0;
    var rows = S.topics.map(function (t) {
      var bars = [];
      msOf(t.id).filter(active).forEach(function (m) {
        if (m.to === ONGOING) bars.push({ m: m, a: 1, b: 12, ong: true });
        else if (isMonth(m.to) && m.to.slice(0, 4) === y) {
          var b = +m.to.slice(5, 7), a = isMonth(m.from) && m.from.slice(0, 4) === y ? +m.from.slice(5, 7) : b;
          bars.push({ m: m, a: Math.min(a, b), b: b });
        } else none++;
      });
      if (bars.length) any = true;
      bars.sort(function (p, q) { return (p.ong - q.ong) || p.a - q.a || p.b - q.b; });
      var lanes = [];
      bars.forEach(function (x) {
        for (var l = 0; l < lanes.length; l++) if (lanes[l] < x.a) break;
        lanes[l] = x.b; x.lane = l + 1;
      });
      var late = bars.filter(function (x) { return bucket(x.m) === 'late'; }).length;
      var sr = bars.length ? bars.length + ' אבני דרך בלו"ז' + (late ? ', ' + late + ' באיחור' : '') : 'אין אבני דרך בלו"ז';
      return '<a class="tl-row" href="#/t/' + esc(t.id) + '" style="' + tStyle(t) + ';--i:' + (i++) + '"><span class="tl-lb"><i class="sq" aria-hidden="true"></i>' + esc(t.name) + '</span>' +
        '<span class="tl-track"><span class="sr">' + sr + '</span>' + (bars.length ? '' : '<span class="tl-empty">טרם נקבע לו"ז</span>') + bars.map(function (x) {
          var cls = ST_CLASS[x.m.status] || 'st-none';
          if (bucket(x.m) === 'late') cls += ' late';
          return '<span class="tl-bar ' + cls + (x.ong ? ' ong' : '') + '" style="grid-column:' + x.a + ' / ' + (x.b + 1) + ';grid-row:' + x.lane + '" title="' + esc((x.m.step || x.m.task) + ' · ' + when(x.m) + ' · ' + x.m.status) + '"></span>';
        }).join('') + '</span></a>';
    }).join('');
    if (!any) return '';
    return '<details class="tl-fold" id="tlfold"><summary><span class="ft">מבט שנתי</span><span class="fs">ציר השנה ' + esc(y) + ' לכל התחומים</span></summary>' +
      '<section class="tl tl-home" aria-label="ציר השנה לכל התחומים"><div class="tl-head"><h2 class="sr">ציר השנה ' + esc(y) + '</h2><div class="tl-key">' +
      '<span><i class="k st-none"></i>לא התחיל</span><span><i class="k st-run"></i>בתהליך</span><span><i class="k st-done"></i>בוצע</span><span><i class="k late"></i>באיחור</span></div></div>' +
      '<div class="tl-grid"><div class="tl-months" aria-hidden="true">' + MONTHS.map(function (n, k) { return '<span' + (k + 1 === nowM ? ' class="now"' : '') + '>' + n + '</span>'; }).join('') + '</div>' +
      (nowM ? '<i class="tl-now" style="--m:' + nowM + '" aria-hidden="true"><b>היום ' + todayLabel() + '</b></i>' : '') + rows + '</div>' +
      (none ? '<p class="tl-none">' + ic('cal') + (none === 1 ? 'משימה אחת עוד בלי לו"ז' : none + ' משימות עוד בלי לו"ז') + '. הן מופיעות בתוך כל תחום.</p>' : '') + '</section></details>';
  }
  /* ---- בית (ניהול) = שולחן העבודה של אורית (מיטל 14.12.26): מה דורש טיפול, מה מגיע בחודשיים הקרובים, שורת התקדמות אחת.
     טבלת התחומים הוצאה — התחומים בתפריט. "מה עודכן" = עדכונים של אחרים מאז הכניסה הקודמת ---- */
  var MONTHS_FULL = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
  function todayLabel() { var d = new Date(); return d.getDate() + '.' + (d.getMonth() + 1); }
  function addMonth(ym, k) { var y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1 + k; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return y + '-' + ('0' + (m + 1)).slice(-2); }
  /* הכניסה הקודמת: נשמרת במכשיר לכל משתמש. בתוך אותה כניסה נשארת קבועה */
  function prevSeen() {
    if (S.prevSeen != null) return S.prevSeen;
    var key = 'tn-seen-' + (S.me.role || S.me.name || ''), prev = '';
    try {
      prev = sessionStorage.getItem(key);
      if (prev == null) { prev = localStorage.getItem(key) || ''; sessionStorage.setItem(key, prev); localStorage.setItem(key, new Date().toISOString()); }
    } catch (e) { prev = ''; }
    return (S.prevSeen = prev);
  }
  function byOf(x) { return String(x.by || '').replace(/^'/, ''); }
  function atMs(x) { var t = Date.parse(x.at || ''); return isNaN(t) ? 0 : t; }
  /* עדכונים של אחרים (אבני דרך ותחומים), מהחדש לישן */
  function othersUpdates(days) {
    var me = [S.me.name, S.me.role].filter(Boolean), from = Date.now() - days * 864e5;
    var a = S.ms.map(function (m) { return { m: m, at: atMs(m), by: byOf(m) }; })
      .concat(S.topics.map(function (t) { return { t: t, at: atMs(t), by: byOf(t) }; }));
    return a.filter(function (x) { return x.at >= from && x.by && me.indexOf(x.by) < 0; }).sort(function (p, q) { return q.at - p.at; });
  }
  function newCount() {
    var p = Date.parse(prevSeen()), list = othersUpdates(30);
    return p ? list.filter(function (x) { return x.at > p; }).length : othersUpdates(7).length;
  }
  /* מד התקדמות דק בראש הבית: בוצע (מרווה) ובתהליך (לילך) מתוך כל הפעילות (מיטל 14.12.26) */
  function homeBar(done, run, total) {
    var pd = total ? Math.round(done / total * 100) : 0, pr = total ? Math.round(run / total * 100) : 0;
    return '<div class="hbar" role="img" aria-label="' + pd + '% בוצעו, ' + pr + '% בתהליך"><div class="hbar-t"><i class="d" style="width:' + (total ? done / total * 100 : 0) + '%"></i><i class="r" style="width:' + (total ? run / total * 100 : 0) + '%"></i></div>' +
      '<span class="hbar-l"><b>' + pd + '%</b> בוצעו · ' + pr + '% בתהליך</span></div>';
  }
  function viewHome() {
    var ms = S.ms, act = ms.filter(active);
    var n = { done: 0, run: 0, late: 0, miss: 0, nodate: 0, noown: 0 };
    act.forEach(function (m) {
      if (m.status === 'בוצע') n.done++; else if (m.status === 'בתהליך') n.run++;
      var b = bucket(m);
      if (b === 'late') n.late++;
      if (b === 'nodate') n.nodate++;
      if (needsFix(m)) n.miss++;
      if (!owners(m).length && m.status !== 'בוצע') n.noown++;
    });
    var notYet = act.length - n.done - n.run;
    var aud = ms.filter(isAudit), audP = progress(aud), audOpen = audP.total - audP.done;
    var noGoal = S.topics.filter(function (t) { return !t.goal; });
    var d = new Date(), nc = newCount();

    var h = '<div class="page-head hp dk-head"><div><h1>תמונת מצב · ' + MONTHS_FULL[d.getMonth()] + ' ' + d.getFullYear() + '</h1>' +
      '<p class="hmeta">' + act.length + ' משימות ואבני דרך · ' + S.topics.length + ' תחומים</p>' + homeBar(n.done, n.run, act.length) + '</div>' +
      '<div class="dk-tools"><a class="dk-upd' + (nc ? ' has' : '') + '" href="#/updates">' + ic('clock') + 'מה עודכן' + (nc ? '<span class="dk-badge">' + nc + '</span>' : '') + '</a>' +
      '<button type="button" class="linkbtn" id="pptx">' + ic('slides') + 'הורדה כמצגת PowerPoint</button></div></div>';

    /* מצב: שלושה אריחים באותה שפה כמו בחירת המצב במסך אבן דרך (מיטל 14.12.26: "אהבתי את זה") */
    function stTile(cls, href, v, label) { return '<a class="dk-tile dk-st3 ' + cls + '" href="' + href + '"><i aria-hidden="true"></i><b>' + v + '</b><span>' + label + '</span></a>'; }
    h += '<section class="dk-sec" aria-label="מצב התוכנית"><div class="dk-tiles three">' +
      stTile('st-none', '#/board?st=none', notYet, 'עוד לא התחילו') +
      stTile('st-run', '#/board?st=run', n.run, 'בתהליך') +
      stTile('st-done', '#/board?st=done', n.done, 'בוצעו') + '</div></section>';

    /* דורש טיפול: אריח לכל נושא. האריח כולו לחיץ (קישור נמתח); קישורי משנה בתוכו */
    function todo(href, v, title, sub, cls) {
      return '<div class="dk-tile dk-todo-t' + (cls ? ' ' + cls : '') + '"><b class="dk-n">' + v + '</b><a class="dk-main" href="' + href + '">' + title + '</a>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
    }
    function sl(href, txt) { return '<a href="' + href + '">' + txt + '</a>'; }
    var td = '';
    td += n.late ? todo('#/late', n.late, 'באיחור', 'מייל מוכן לכל אחראי/ת', 'bad') : '<div class="dk-tile dk-todo-t ok"><b class="dk-n">0</b><span class="dk-main">אין איחורים</span></div>';
    if (n.miss) td += todo('#/fix', n.miss, 'עם פרטים חסרים', [n.noown ? sl('#/fix?f=own', n.noown + ' בלי אחראי') : '', n.nodate ? sl('#/fix?f=date', n.nodate + ' בלי לו"ז') : ''].filter(Boolean).join(' · '), 'c-miss');
    if (noGoal.length) td += todo('#/te/' + esc(noGoal[0].id), noGoal.length, noGoal.length === 1 ? 'תחום בלי מטרה' : 'תחומים בלי מטרה', noGoal.slice(0, 2).map(function (t) { return sl('#/te/' + esc(t.id), esc(t.name)); }).join(' · ') + (noGoal.length > 2 ? ' ועוד ' + (noGoal.length - 2) : ''), 'c-goal');
    if (aud.length && audOpen) td += todo('#/board?audit=1', audOpen, 'המלצות מבקר פתוחות', 'מתוך ' + audP.total + ' בדוח', 'c-aud');
    /* מקופל כברירת מחדל, עם שורת סיכום (מיטל 14.12.26: "הריבועים קטנים הרבה יותר ומקופלים") */
    var tdSum = [n.late ? n.late + ' באיחור' : 'אין איחורים', n.miss ? n.miss + ' עם חוסרים' : '', noGoal.length ? noGoal.length + ' תחומים בלי מטרה' : '', aud.length && audOpen ? audOpen + ' המלצות מבקר פתוחות' : ''].filter(Boolean).join(' · ');
    h += '<details class="dk-sec dk-fold"><summary><h2 class="dk-h">דורש טיפול</h2><span class="dk-fs">' + tdSum + '</span></summary><div class="dk-tiles dk-mini">' + td + '</div></details>';

    /* בחודשיים הקרובים: לפי חודש, אבני דרך שהמועד שלהן בחודש הזה ולא בוצעו */
    var m0 = thisMonth(), months = [m0, addMonth(m0, 1)], ids = [];
    var ag = months.map(function (ym) {
      var rows = act.filter(function (m) { return m.to === ym && m.status !== 'בוצע'; })
        .sort(function (a, b) { return S.topics.indexOf(topicById(a.topic)) - S.topics.indexOf(topicById(b.topic)); });
      rows.forEach(function (m) { ids.push(m.id); });
      var mi = +ym.slice(5, 7) - 1;
      return '<div class="dk-month"><div class="dk-mname"><b>' + MONTHS_FULL[mi] + '</b><span>' + ym.slice(0, 4) + '</span><small>' + (rows.length ? (rows.length === 1 ? 'אבן דרך אחת' : rows.length + ' אבני דרך') : 'אין מועדים') + '</small></div>' +
        (rows.length ? '<ul class="dk-items">' + rows.map(function (m) {
          var t = topicById(m.topic), who = ownersText(m);
          return '<li><a href="#/m/' + esc(m.id) + '" style="' + tStyle(t) + '"><i class="sq" aria-hidden="true"></i><span class="dk-it"><b>' + esc(m.step || m.task) + '</b><small>' + esc(t ? t.name : '') + ' · ' + (who ? esc(who) : '<span class="warn">בלי אחראי</span>') + '</small></span><span class="dk-st">' + stTxt(m) + '</span></a></li>';
        }).join('') + '</ul>' : '<p class="dk-empty">אין אבני דרך שהמועד שלהן ב' + MONTHS_FULL[mi] + '.</p>') + '</div>';
    }).join('');
    h += '<section class="dk-sec"><div class="dk-hrow"><h2 class="dk-h">בחודשיים הקרובים</h2><a href="#/board">כל הלוח</a></div><div class="dk-agenda dk-card">' + ag + '</div></section>';

    h += homeTimeline();
    APP.innerHTML = h;
    S.ctx = ids; S.back = '#/';
    $('#pptx').onclick = function () { buildPptx($('#pptx')); };
    var fold = $('#tlfold');
    if (fold) {
      try { fold.open = sessionStorage.getItem('tlfold') === '1'; } catch (e) {}
      fold.addEventListener('toggle', function () { try { sessionStorage.setItem('tlfold', fold.open ? '1' : '0'); } catch (e) {} });
    }
    return '';
  }
  /* ---- מה עודכן: מי שינה מה ב-30 הימים האחרונים. מה שחדש מאז הכניסה הקודמת מסומן ---- */
  function viewUpdates() {
    var p = Date.parse(prevSeen()), list = othersUpdates(30);
    var h = pageHead('מה עודכן', p ? 'עדכונים של אחרים ב-30 הימים האחרונים. מה שחדש מאז הכניסה הקודמת שלך (' + heDate(new Date(p).toISOString()) + ') מסומן.' : 'עדכונים של אחרים ב-30 הימים האחרונים.');
    if (!list.length) { APP.innerHTML = h + '<div class="state"><b>לא היו עדכונים מאחרים ב-30 הימים האחרונים.</b></div>'; return 'מה עודכן'; }
    var day = '', ids = [];
    h += '<div class="up-list">' + list.map(function (x) {
      var dd = heDate(new Date(x.at).toISOString()), head = dd !== day ? '<h2 class="up-day">' + dd + '</h2>' : '';
      day = dd;
      var isNew = p ? x.at > p : false, body;
      if (x.m) {
        var t = topicById(x.m.topic); ids.push(x.m.id);
        body = '<a href="#/m/' + esc(x.m.id) + '" style="' + tStyle(t) + '"><i class="sq" aria-hidden="true"></i><span class="up-t"><b>' + esc(x.m.step || x.m.task) + '</b><small>' + esc(x.by) + ' · ' + esc(t ? t.name : '') + '</small></span><span class="dk-st">' + stTxt(x.m) + '</span></a>';
      } else {
        body = '<a href="#/t/' + esc(x.t.id) + '" style="' + tStyle(x.t) + '"><i class="sq" aria-hidden="true"></i><span class="up-t"><b>התחום "' + esc(x.t.name) + '"</b><small>' + esc(x.by) + ' · עדכון בפרטי התחום</small></span><span class="dk-st"></span></a>';
      }
      return head + '<div class="up-row' + (isNew ? ' new' : '') + '">' + (isNew ? '<span class="up-new">חדש</span>' : '') + body + '</div>';
    }).join('') + '</div>';
    APP.innerHTML = h;
    S.ctx = ids; S.back = '#/updates';
    return 'מה עודכן';
  }
  /* ---- מיילים מאורית: טיוטה מוכנה בתיבת המייל שלה (mailto), ונוסח מעוצב מימין לשמאל להעתקה ---- */
  function mailtoHref(emails, subj, body) {
    return 'mailto:' + emails.map(encodeURIComponent).join(',') + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n'));
  }
  function mailHtmlOf(text) {
    return '<div dir="rtl" style="direction:rtl;text-align:right;font-family:Arial,sans-serif;font-size:15px;line-height:1.6">' +
      text.split('\n\n').map(function (p) { return '<p dir="rtl" style="margin:0 0 12px;text-align:right">' + esc(p).replace(/\n/g, '<br>').replace(/(https?:\/\/\S+)/g, '<a href="$1">לתוכנית העבודה שלי</a>') + '</p>'; }).join('') + '</div>';
  }
  function copyRich(html, text) {
    var d = document.createElement('div');
    d.contentEditable = 'true'; d.setAttribute('dir', 'rtl');
    d.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    d.innerHTML = html; document.body.appendChild(d);
    var rg = document.createRange(); rg.selectNodeContents(d);
    var sel = getSelection(); sel.removeAllRanges(); sel.addRange(rg);
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    sel.removeAllRanges(); d.remove();
    if (!ok && navigator.clipboard) { navigator.clipboard.writeText(text); ok = true; }
    return ok;
  }
  function sign() { return 'תודה,\n' + (S.me.name || S.me.role || ''); }
  function msLine(m, k) {
    var t = topicById(m.topic);
    return (k + 1) + '. ' + (m.step || m.task) + (t ? ' (' + t.name + ')' : '') + ' — מועד: ' + when(m) + ', מצב: ' + m.status;
  }
  /* כפתורי מייל: קישור mailto אמיתי (נבנה כבר בציור) + העתקת הנוסח המעוצב */
  var MAILS = [];
  function mailBtns(emails, subj, body, label) {
    var i = MAILS.push({ subj: subj, body: body }) - 1;
    return '<span class="mailbtns"><a class="btn sm" href="' + esc(mailtoHref(emails, subj, body)) + '">' + ic('mail') + esc(label) + '</a>' +
      '<button type="button" class="linkbtn" data-copymail="' + i + '">העתקת הנוסח</button></span>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-copymail]'); if (!b) return;
    var x = MAILS[+b.getAttribute('data-copymail')]; if (!x) return;
    toast(copyRich(mailHtmlOf(x.body), x.body) ? 'הנוסח הועתק. אם המייל נפתח מיושר לשמאל, מוחקים את הגוף ומדביקים (Ctrl+V).' : 'ההעתקה לא הצליחה');
  });

  /* ---- מי באיחור: לכל אחראי/ת — אבני הדרך שעברו את המועד, ומייל אחד אליו/ה ---- */
  function viewLate() {
    MAILS = [];
    var late = S.ms.filter(function (m) { return active(m) && bucket(m) === 'late'; });
    var by = {}, order = [], none = [];
    late.forEach(function (m) {
      var o = owners(m);
      if (!o.length) { none.push(m); return; }
      o.forEach(function (r) { if (!by[r]) { by[r] = []; order.push(r); } by[r].push(m); });
    });
    order.sort(function (a, b) { return by[b].length - by[a].length || personName(a).localeCompare(personName(b), 'he'); });
    var h = pageHead('באיחור', late.length ? (late.length === 1 ? 'אבן דרך אחת עברה' : late.length + ' אבני דרך עברו') + ' את המועד ועוד לא סומנו כבוצעו' : '');
    if (!late.length) { APP.innerHTML = h + '<div class="state"><b>אין אבני דרך באיחור.</b></div>'; return 'באיחור'; }
    h += '<p class="hint late-hint">הכפתור פותח טיוטה בתיבת המייל שלך, עם רשימת אבני הדרך של אותו אחראי/ת. אפשר לערוך לפני השליחה.</p>';
    h += '<div class="late-list">' + order.map(function (role) {
      var p = person(role) || {}, list = by[role], nm = p.name || role;
      var subj = S.title + ': ' + (list.length === 1 ? 'אבן דרך באיחור' : list.length + ' אבני דרך באיחור');
      var body = 'שלום ' + (p.name ? p.name.split(' ')[0] : '') + ',\n\n' +
        (list.length === 1 ? 'לפי ' + S.title + ', אבן הדרך הזו עברה את המועד ועוד לא סומנה כבוצעה:' : 'לפי ' + S.title + ', אבני הדרך האלה עברו את המועד ועוד לא סומנו כבוצעו:') + '\n' +
        list.map(msLine).join('\n') + '\n\n' +
        'אפשר לעדכן את המצב, או לכתוב מה מעכב, בקישור האישי שלך' + (p.link ? ':\n' + p.link : ' לתוכנית העבודה.') + '\n\n' + sign();
      return '<section class="late-p"><div class="lp-head"><h2>' + esc(nm) + (p.name && p.role !== p.name ? ' <small>' + esc(role) + '</small>' : '') + '</h2>' +
        (role === S.me.role ? '<span class="tag grey">המשימות שלך</span>' : p.email ? mailBtns([p.email], subj, body, 'מייל ל' + (p.name ? p.name.split(' ')[0] : nm)) : '<span class="tag grey">אין מייל במערכת</span>') + '</div>' +
        '<ol class="lp-ms">' + list.map(function (m) { var t = topicById(m.topic); return '<li><a href="#/m/' + esc(m.id) + '">' + esc(m.step || m.task) + '</a><span class="lp-sub">' + (t ? esc(t.name) + ' · ' : '') + 'מועד ' + esc(when(m)) + ' · ' + esc(m.status) + '</span></li>'; }).join('') + '</ol></section>';
    }).join('') +
      (none.length ? '<section class="late-p"><div class="lp-head"><h2>בלי אחראי</h2><span class="tag grey">אין למי לשלוח</span></div><ol class="lp-ms">' + none.map(function (m) { var t = topicById(m.topic); return '<li><a href="#/m/' + esc(m.id) + '">' + esc(m.step || m.task) + '</a><span class="lp-sub">' + (t ? esc(t.name) + ' · ' : '') + 'מועד ' + esc(when(m)) + '</span></li>'; }).join('') + '</ol></section>' : '') + '</div>';
    APP.innerHTML = h;
    S.ctx = late.map(function (m) { return m.id; }); S.back = '#/late';
    return 'באיחור';
  }
  /* כפתור במסך אבן דרך (למנהלת): מייל לכל האחראים שיש להם מייל */
  function msMailBtn(m) {
    if (!S.me.admin || !m.id) return '';
    var ps = owners(m).filter(function (r) { return r !== S.me.role; }).map(person).filter(function (p) { return p && p.email; });
    if (!ps.length) return '';
    MAILS = [];
    var t = topicById(m.topic), isLate = bucket(m) === 'late';
    var subj = S.title + ': ' + (m.step || m.task);
    var body = 'שלום' + (ps.length === 1 && ps[0].name ? ' ' + ps[0].name.split(' ')[0] : '') + ',\n\n' +
      (isLate ? 'אבן הדרך הזו עברה את המועד ועוד לא סומנה כבוצעה:' : 'רציתי לבדוק מה המצב באבן הדרך הזו:') + '\n' +
      (m.step || m.task) + (t ? ' (' + t.name + ')' : '') + '\nמועד: ' + when(m) + '\nמצב כרגע: ' + m.status + '\n\n' +
      'אפשר לעדכן את המצב, או לכתוב מה מעכב, בקישור האישי שלכם לתוכנית העבודה.\n\n' + sign();
    return '<div class="msmail">' + mailBtns(ps.map(function (p) { return p.email; }), subj, body, ps.length === 1 ? 'מייל ל' + (ps[0].name ? ps[0].name.split(' ')[0] : ps[0].role) : 'מייל לאחראים') + '</div>';
  }
  function domainCard(t) {
    var list = msOf(t.id), p = progress(list), aud = list.filter(isAudit).length;
    var noOwner = list.filter(function (m) { return !owners(m).length && active(m); }).length;
    var late = list.filter(function (m) { return bucket(m) === 'late'; }).length;
    var flags = [];
    if (!t.goal) flags.push('<span class="tag amber">בלי מטרה</span>');
    if (late) flags.push('<span class="tag red">' + late + ' באיחור</span>');
    if (noOwner) flags.push('<span class="tag amber">' + noOwner + ' בלי אחראי</span>');
    return '<a class="drow dom" href="#/t/' + esc(t.id) + '" style="' + tStyle(t) + '">' +
      '<span class="c1"><span class="mt"><i class="sq" aria-hidden="true"></i>' + esc(t.name) + (t.kind === ONGOING ? ' <small>שוטף</small>' : '') + '</span>' +
      (flags.length ? '<span class="mtags">' + flags.join('') + '</span>' : '') + '</span>' +
      '<span class="c2"><span class="sr">מוביל/ה: </span>' + (t.owner ? esc(personName(t.owner)) : '<b class="warn">בלי מוביל/ה</b>') + '</span>' +
      '<span class="c3"><span class="sr">בוצעו: </span><span class="dn">' + (p.total ? p.done + ' מתוך ' + p.total : '—') + '</span></span>' +
      '<span class="c4 n">' + list.length + (aud ? '<small> · ' + aud + ' מהמבקר</small>' : '') + '<span class="sr"> משימות</span></span></a>';
  }

  /* ---- המשימות שלי ---- */
  function viewMine() {
    var list = myList(), led = S.topics.filter(leads);
    var h = pageHead('המשימות שלי', list.length ? list.filter(function (m) { return m.status !== 'בוצע'; }).length + ' פתוחות מתוך ' + list.length : '');
    var noGoal = led.filter(function (t) { return !t.goal; });
    if (noGoal.length) h += noGoal.map(function (t) {
      return '<a class="nudge" href="#/te/' + esc(t.id) + '" style="' + tStyle(t) + '">' + ic('flag') + '<span><b>התחום "' + esc(t.name) + '" עוד בלי מטרה.</b> לחיצה כדי לכתוב אותה.</span></a>';
    }).join('');
    if (led.length) h += '<div class="ledrow">' + led.map(function (t) { return '<a class="chip" href="#/t/' + esc(t.id) + '" style="' + tStyle(t) + '"><i class="dot"></i>' + esc(t.name) + '</a>'; }).join('') + '</div>';
    if (!list.length && !led.length) h += '<div class="state"><b>עדיין לא שויכו אליך משימות.</b></div>';
    else if (!list.length) h += '<p class="muted">עדיין אין משימות על שמך. מוסיפים משימות במסך התחום.</p>';
    else h += bucketList(list, { noWho: true });
    S.back = location.hash || '#/';
    APP.innerHTML = h;
    return 'המשימות שלי';
  }

  /* ---- לוח המשימות (ניהול): הכול, עם סינון ---- */
  function viewBoard(r) {
    var f = S.f;
    if (r.q.st != null || r.q.audit != null || r.q.t != null || r.q.p != null) { f.st = r.q.st || ''; f.audit = r.q.audit === '1'; f.t = r.q.t || ''; f.p = r.q.p || ''; f.q = ''; history.replaceState(null, '', '#/board'); lastHash = '#/board'; }
    var h = pageHead('לוח המשימות', SHOW_AUDIT ? 'כל המשימות, אבני הדרך והמלצות המבקר' : 'כל המשימות ואבני הדרך');
    h += '<div class="filters" role="search">' +
      '<input type="search" id="fq" placeholder="חיפוש מילה" aria-label="חיפוש" value="' + esc(f.q) + '">' +
      '<select id="ft" aria-label="תחום"><option value="">כל התחומים</option>' + S.topics.map(function (t) { return '<option value="' + esc(t.id) + '"' + (f.t === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') + '</select>' +
      '<select id="fp" aria-label="בעל/ת תפקיד"><option value="">כל בעלי התפקידים</option><option value="-"' + (f.p === '-' ? ' selected' : '') + '>בלי אחראי</option>' + S.people.map(function (p) { return '<option value="' + esc(p.role) + '"' + (f.p === p.role ? ' selected' : '') + '>' + esc(p.name || p.role) + '</option>'; }).join('') + '</select></div>' +
      '<div class="seg" role="group" aria-label="סטטוס">' + [['', 'הכול'], ['late', 'באיחור'], ['run', 'בתהליך'], ['none', 'לא התחיל'], ['done', 'בוצע'], ['nodate', 'בלי לו"ז'], ['miss', 'פרטים חסרים']].map(function (s) {
        return '<button type="button" data-st="' + s[0] + '" aria-pressed="' + (f.st === s[0]) + '"' + (f.st === s[0] ? ' class="on"' : '') + '>' + s[1] + '</button>';
      }).join('') + (SHOW_AUDIT ? '<label class="donebox"><input type="checkbox" id="fa"' + (f.audit ? ' checked' : '') + '>רק המלצות המבקר</label>' : '') + '</div>' +
      '<p class="count-line" id="fcount" aria-live="polite"></p><div id="blist"></div>';
    APP.innerHTML = h;
    S.back = '#/board';
    function draw() {
      var q = f.q.trim();
      var list = S.ms.filter(function (m) {
        if (f.t && m.topic !== f.t) return false;
        if (f.p === '-' ? owners(m).length : (f.p && owners(m).indexOf(f.p) < 0)) return false;
        if (f.audit && !isAudit(m)) return false;
        if (f.st === 'late' && bucket(m) !== 'late') return false;
        if (f.st === 'run' && m.status !== 'בתהליך') return false;
        if (f.st === 'none' && m.status !== 'לא התחיל') return false;
        if (f.st === 'done' && m.status !== 'בוצע') return false;
        if (f.st === 'miss' && (msFilled(m) || m.status === 'בוצע')) return false;
        if (f.st === 'nodate' && bucket(m) !== 'nodate') return false;
        if (q && [m.task, m.step, m.kpi, m.note, m.partners, m.rec].join(' ').indexOf(q) < 0) return false;
        return true;
      });
      $('#fcount').textContent = list.length + ' מתוך ' + S.ms.length;
      $('#blist').innerHTML = bucketList(list, { foldAll: f.st === '' && !f.t && !f.p && !q && !f.audit && list.length > 40 });
    }
    $('#fq').oninput = function () { f.q = this.value; draw(); };
    $('#ft').onchange = function () { f.t = this.value; draw(); };
    $('#fp').onchange = function () { f.p = this.value; draw(); };
    if ($('#fa')) $('#fa').onchange = function () { f.audit = this.checked; draw(); };
    $$('[data-st]').forEach(function (b) { b.onclick = function () { f.st = b.getAttribute('data-st'); $$('[data-st]').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); draw(); }; });
    draw();
    return 'לוח המשימות';
  }

  /* ---- תחום: שער צבעוני, טבעת התקדמות, ציר שנה, ומשימות מקופלות ---- */
  function ring(pct) {
    var R = 34, C = 2 * Math.PI * R;
    return '<svg class="ring" viewBox="0 0 80 80" role="img" aria-label="' + pct + '% בוצע"><circle cx="40" cy="40" r="' + R + '" class="rbg"/>' +
      '<circle cx="40" cy="40" r="' + R + '" class="rfg" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct / 100)).toFixed(1) + '" style="--c:' + C.toFixed(1) + '"/>' +
      '<text x="40" y="46" text-anchor="middle">' + pct + '%</text></svg>';
  }
  function viewTopic(r) {
    var t = topicById(r.id);
    if (!t) { APP.innerHTML = '<div class="state"><b>התחום לא נמצא.</b></div>'; return ''; }
    var list = msOf(t.id), p = progress(list), animate = S.animT !== t.id;
    S.animT = t.id;
    var regular = list.filter(function (m) { return !isAudit(m); }), aud = list.filter(isAudit);
    var canAdd = canEditTopic(t);
    var tn = S.topics.indexOf(t) + 1;
    /* ראש התחום: שער בצבע התחום עם כותרת לבנה ודקה (מגרסה 1, מיטל 14.12.26); ציר השנה ממשיך אותו מלמטה */
    var h = '<section class="hero' + (animate ? ' anim' : '') + '">' +
      '<div class="hero-txt"><div class="eyebrow"><i class="sq" aria-hidden="true"></i>תחום ' + tn + ' מתוך ' + S.topics.length + (t.kind === ONGOING ? ' · שוטף' : '') + '</div><h1>' + esc(t.name) + '</h1>' +
      '<p class="hgoal">' + (t.goal ? esc(t.goal) : '<span class="nogoal">עוד לא נכתבה מטרה לתחום.</span>') + '</p>' +
      '<dl class="facts2"><div><dt>מוביל/ה</dt><dd>' + (t.owner ? esc(personName(t.owner)) : '<span class="warn">טרם נקבע</span>') + '</dd></div><div><dt>משימות ואבני דרך</dt><dd>' + list.length + '</dd></div>' + (aud.length ? '<div><dt>מדוח המבקר</dt><dd>' + aud.length + '</dd></div>' : '') + '</dl>' +
      '<div class="hbtns">' + (canAdd ? '<a class="btn on-color" href="#/new/' + esc(t.id) + '">' + ic('plus') + 'משימה חדשה</a><a class="btn ghost on-color" href="#/te/' + esc(t.id) + '">' + ic('edit') + (S.me.admin ? 'עריכת התחום' : 'עריכת המטרה') + '</a>' : '') + '</div></div>' +
      '<div class="hero-ring">' + ring(p.pct) + '<div class="rl">' + p.done + ' מתוך ' + p.total + ' בוצעו</div></div></section>';
    h += timeline(list);
    var ids = [];
    function group(rows, title, cls) {
      if (!rows.length) return '';
      var g = tasksOf(rows), out = '<h2 class="sec ' + (cls || '') + '">' + title + ' <span class="c">' + rows.length + '</span></h2>' + dhead();
      out += g.map(function (x) {
        x.rows.forEach(function (m) { ids.push(m.id); });
        var pg = progress(x.rows), late = x.rows.filter(function (m) { return bucket(m) === 'late'; }).length;
        var open = g.length <= 3 && rows.length <= 8;
        return '<details class="tgrp"' + (open ? ' open' : '') + '><summary><span class="tn">' + esc(x.task) + '</span>' +
          '<span class="tsum">' + (x.rows.length === 1 ? 'אבן דרך אחת' : x.rows.length + ' אבני דרך') + ' · ' + pg.done + ' בוצעו' + (late ? ' · <b class="warn">' + late + ' באיחור</b>' : '') + '</span></summary>' +
          '<div class="dlist">' + x.rows.map(function (m) { return msRow(m, { noTopic: true, noTask: true }); }).join('') + '</div>' +
          (canAdd && !isAudit(x.rows[0]) && x.task !== '—' ? '<a class="addstep" href="#/new/' + esc(t.id) + '?task=' + encodeURIComponent(x.task) + '">' + ic('plus') + 'אבן דרך למשימה הזו</a>' : '') + '</details>';
      }).join('');
      return out;
    }
    h += group(regular, 'משימות התחום') + group(aud, 'המלצות דוח המבקר', 'sec-audit');
    if (!list.length) h += '<div class="state"><b>עדיין אין משימות בתחום הזה.</b>' + (canAdd ? ' מוסיפים ב"משימה חדשה".' : '') + '</div>';
    APP.innerHTML = '<div class="tv" style="' + tStyle(t) + '">' + h + '</div>';
    S.ctx = ids; S.back = '#/t/' + t.id;
    return t.name;
  }
  /* ציר שנה: 12 חודשים. אבן דרך = פס מחודש ההתחלה לחודש הסיום. שוטף = פס לאורך כל השנה */
  function timeline(list) {
    var y = String(S.year), dated = [], ong = [], none = 0;
    list.forEach(function (m) {
      if (m.to === ONGOING) ong.push(m);
      else if (isMonth(m.to) && m.to.slice(0, 4) === y) dated.push(m);
      else none++;
    });
    if (!dated.length && !ong.length) return none ? '<p class="tl-none">' + ic('cal') + 'עוד אין לו"ז לאף משימה בתחום. הלו"ז נכנס במסך של כל משימה.</p>' : '';
    dated.sort(function (a, b) { return (a.from || a.to).localeCompare(b.from || b.to) || a.to.localeCompare(b.to); });
    var nowM = thisMonth().slice(0, 4) === y ? +thisMonth().slice(5, 7) : 0;
    var h = '<section class="tl" aria-label="ציר השנה"><div class="tl-head"><h2 class="sec">ציר השנה ' + esc(y) + '</h2><div class="tl-key">' +
      '<span><i class="k st-none"></i>לא התחיל</span><span><i class="k st-run"></i>בתהליך</span><span><i class="k st-done"></i>בוצע</span><span><i class="k late"></i>באיחור</span></div></div>' +
      '<div class="tl-grid"><div class="tl-months" aria-hidden="true">' + MONTHS.map(function (n, i) { return '<span' + (i + 1 === nowM ? ' class="now"' : '') + '>' + n + '</span>'; }).join('') + '</div>' +
      (nowM ? '<i class="tl-now" style="--m:' + nowM + '" aria-hidden="true"><b>היום ' + todayLabel() + '</b></i>' : '');
    function bar(m, i, a, b, ong) {
      var cls = ST_CLASS[m.status] || 'st-none';
      if (bucket(m) === 'late') cls += ' late';
      return '<a class="tl-row" href="#/m/' + esc(m.id) + '" style="--i:' + i + '"><span class="tl-lb">' + esc(m.step || m.task) + '</span>' +
        '<span class="tl-track"><span class="tl-bar ' + cls + (ong ? ' ong' : '') + '" style="grid-column:' + a + ' / ' + (b + 1) + '"><span class="sr">' + esc(when(m) + ' · ' + m.status) + '</span></span></span></a>';
    }
    var i = 0;
    h += dated.map(function (m) { var a = isMonth(m.from) && m.from.slice(0, 4) === y ? +m.from.slice(5, 7) : +m.to.slice(5, 7); return bar(m, i++, Math.min(a, +m.to.slice(5, 7)), +m.to.slice(5, 7)); }).join('');
    h += ong.map(function (m) { return bar(m, i++, 1, 12, true); }).join('');
    h += '</div>' + (none ? '<p class="tl-none">' + ic('cal') + (none === 1 ? 'משימה אחת עוד בלי לו"ז' : none + ' משימות עוד בלי לו"ז') + ' — מופיעות ברשימה למטה.</p>' : '') + '</section>';
    return h;
  }

  /* ---- לוח גאנט (מיטל 22.12.26): אבני דרך עם מועד. פס בהיר = זמן ההכנה, פס מלא = המועד (עד תאריך הסיום).
     שנה קלנדרית, עם חיצים לשנה הקודמת והבאה. בטלפון: רשימה לפי חודש ---- */
  function viewGantt(r) {
    var y = parseInt(r.q.y, 10) || S.gy || +S.year || new Date().getFullYear();
    S.gy = y;
    var f = S.gf = S.gf || { p: '' };
    if (r.q.p != null) f.p = r.q.p;
    var Y0 = Date.UTC(y, 0, 1), days = (Date.UTC(y + 1, 0, 1) - Y0) / 864e5;
    function dn(s) { var a = s.split('-'); return (Date.UTC(+a[0], +a[1] - 1, +a[2]) - Y0) / 864e5; }
    function pc(d) { return (Math.max(0, Math.min(days, d)) / days * 100).toFixed(2); }
    var td = new Date(), today = td.getFullYear() + '-' + ('0' + (td.getMonth() + 1)).slice(-2) + '-' + ('0' + td.getDate()).slice(-2);
    var all = S.ms.filter(function (m) { return hasDate(m) && active(m); });
    var list = all.filter(function (m) {
      if (f.p && (f.p === '-' ? owners(m).length : owners(m).indexOf(f.p) < 0)) return false;
      var a = dn(m.prep || m.date), b = dn(m.end || m.date) + 1;
      return b > 0 && a < days;
    }).sort(function (a, b) { return a.date.localeCompare(b.date) || (a.prep || a.date).localeCompare(b.prep || b.date); });
    function isLate(m) { return m.status !== 'בוצע' && (m.end || m.date) < today; }
    var side = '<div class="gt-year"><a class="icon-btn" href="#/gantt?y=' + (y - 1) + '" aria-label="שנת ' + (y - 1) + '">' + ic('back') + '</a><b>' + y + '</b>' +
      '<a class="icon-btn" href="#/gantt?y=' + (y + 1) + '" aria-label="שנת ' + (y + 1) + '">' + ic('next') + '</a></div>';
    var h = pageHead('לוח גאנט', list.length + ' אירועים ומועדים ב-' + y, side);
    if (S.me.admin) h += '<div class="filters"><select id="gp" aria-label="אחראי/ת"><option value="">כל האחראים</option><option value="-"' + (f.p === '-' ? ' selected' : '') + '>בלי אחראי</option>' +
      S.people.map(function (p) { return '<option value="' + esc(p.role) + '"' + (f.p === p.role ? ' selected' : '') + '>' + esc(p.name || p.role) + '</option>'; }).join('') + '</select></div>';
    if (!list.length) {
      h += '<div class="state"><b>אין אירועים עם מועד ב-' + y + (f.p ? ' לבחירה הזו' : '') + '.</b><br>מועד, זמן הכנה וצ\'ק ליסט מוסיפים במסך של כל אבן דרך.</div>';
      APP.innerHTML = h; bindG(); return 'לוח גאנט';
    }
    h += '<div class="tl-key gt-key"><span><i class="gk prep"></i>זמן הכנה</span><span><i class="gk ev"></i>המועד</span><span><i class="gk ev done"></i>בוצע</span><span><i class="gk ev late"></i>עבר המועד</span></div>';
    var nowP = today.slice(0, 4) === String(y) ? pc(dn(today) + .5) : '';
    /* מחשב: ציר */
    h += '<section class="gt-grid tl-grid" aria-label="לוח גאנט ' + y + '"><div class="tl-months" aria-hidden="true">' + MONTHS.map(function (n, i) { return '<span' + (nowP && i === td.getMonth() ? ' class="now"' : '') + '>' + n + '</span>'; }).join('') + '</div>' +
      (nowP ? '<i class="gt-now" style="--p:' + nowP + '" aria-hidden="true"><b>היום ' + todayLabel() + '</b></i>' : '');
    var ids = [];
    h += list.map(function (m) {
      ids.push(m.id);
      var t = topicById(m.topic), who = ownersText(m), ck = ckCount(m);
      var a = dn(m.date), b = dn(m.end || m.date) + 1, pa = m.prep ? dn(m.prep) : a;
      var cls = m.status === 'בוצע' ? ' done' : isLate(m) ? ' late' : '';
      var sr = (m.prep ? 'הכנה מ-' + heDate(m.prep) + ' · ' : '') + 'מועד ' + whenDate(m) + ' · ' + (who || 'בלי אחראי') + ' · ' + m.status + (ck ? ' · צ\'ק ליסט ' + ck : '');
      return '<a class="tl-row gt-row" href="#/m/' + esc(m.id) + '" style="' + tStyle(t) + '">' +
        '<span class="tl-lb gt-lb"><span class="gt-n"><i class="sq" aria-hidden="true"></i>' + esc(m.step || m.task) + '</span>' +
        '<small>' + esc(whenDate(m)) + ' · ' + (who ? esc(who) : '<b class="warn">בלי אחראי</b>') + (ck ? ' · ' + ck : '') + '</small></span>' +
        '<span class="tl-track gt-track"><span class="sr">' + esc(sr) + '</span>' +
        (m.prep && pa < a ? '<i class="gt-prep" style="inset-inline-start:' + pc(pa) + '%;width:' + (pc(a) - pc(pa)).toFixed(2) + '%"></i>' : '') +
        '<i class="gt-ev' + cls + (b - a <= 1 ? ' one' : '') + '" style="inset-inline-start:' + pc(a) + '%;width:' + (pc(b) - pc(a)).toFixed(2) + '%"></i></span></a>';
    }).join('') + '</section>';
    /* טלפון: לפי חודש */
    var byM = {};
    list.forEach(function (m) { var k = m.date.slice(0, 4) === String(y) ? +m.date.slice(5, 7) : (m.date < String(y) ? 0 : 13); (byM[k] = byM[k] || []).push(m); });
    h += '<div class="gt-list">' + Object.keys(byM).sort(function (a, b) { return a - b; }).map(function (k) {
      var lb = k == 0 ? 'מתחיל ב-' + (y - 1) : k == 13 ? 'ב-' + (y + 1) : MONTHS_FULL[k - 1];
      return '<h2 class="sec">' + esc(lb) + '</h2><div class="dlist">' + byM[k].map(function (m) {
        var t = topicById(m.topic), who = ownersText(m), ck = ckCount(m);
        var cls = m.status === 'בוצע' ? ' is-done' : isLate(m) ? ' gt-late' : '';
        return '<a class="gt-item' + cls + '" href="#/m/' + esc(m.id) + '" style="' + tStyle(t) + '"><b class="gt-d">' + esc(whenDate(m)) + '</b>' +
          '<span class="gt-n"><i class="sq" aria-hidden="true"></i>' + esc(m.step || m.task) + '</span>' +
          '<small>' + (who ? esc(who) : '<b class="warn">בלי אחראי</b>') + (m.prep ? ' · הכנה מ-' + esc(dShort(m.prep)) : '') + (ck ? ' · צ\'ק ליסט ' + ck : '') + (cls === ' gt-late' ? ' · <b class="warn">עבר המועד</b>' : '') + (m.status === 'בוצע' ? ' · בוצע' : '') + '</small></a>';
      }).join('') + '</div>';
    }).join('') + '</div>';
    APP.innerHTML = h;
    S.ctx = ids; S.back = '#/gantt';
    bindG();
    function bindG() { var s = $('#gp'); if (s) s.onchange = function () { f.p = this.value; render(); }; }
    return 'לוח גאנט';
  }

  /* ---- עריכת תחום (ניהול: הכול. מוביל/ה: המטרה) ---- */
  function ownerOptions(sel, withNone) {
    return (withNone ? '<option value="">— בלי אחראי —</option>' : '') + S.people.map(function (p) {
      return '<option value="' + esc(p.role) + '"' + (sel === p.role ? ' selected' : '') + '>' + esc(p.name ? p.name + ' · ' + p.role : p.role) + '</option>';
    }).join('');
  }
  function viewTopicEdit(r) {
    var t = topicById(r.id);
    if (!t || !canEditTopic(t)) { location.hash = t ? '#/t/' + t.id : '#/'; return ''; }
    var adm = S.me.admin, h = '<a class="back" href="#/t/' + esc(t.id) + '">' + ic('back') + 'חזרה לתחום</a>';
    h += '<div class="band" style="' + tStyle(t) + '"><i class="dot"></i>' + esc(t.name) + '</div>';
    h += pageHead(adm ? 'עריכת התחום' : 'מטרת התחום', '');
    h += '<form class="card form" id="tform" data-dk="t">';
    if (adm) h += fld('שם התחום', '<input type="text" id="tn" data-f="name" value="' + esc(t.name) + '" required maxlength="200">', 'tn') +
      '<div class="row3">' + fld('מוביל/ה', '<select id="to" data-f="owner">' + ownerOptions(t.owner, true) + '</select>', 'to') +
      fld('סוג', '<select id="tk" data-f="kind"><option' + (t.kind !== ONGOING ? ' selected' : '') + '>פרויקט</option><option' + (t.kind === ONGOING ? ' selected' : '') + '>שוטף</option></select>', 'tk') +
      fld('מקום ברשימה (קובע גם את הצבע)', '<input type="number" min="1" max="99" id="tr" data-f="ord" value="' + esc(t.ord) + '">', 'tr') + '</div>';
    h += fld('מטרה', '<textarea id="tg" data-f="goal" rows="3" placeholder="מה רוצים שישתנה בסוף השנה בתחום הזה">' + esc(t.goal) + '</textarea>', 'tg');
    h += '<div class="btns"><button type="submit" class="btn">' + ic('save') + 'שמירה</button>' + (adm ? '<button type="button" class="btn ghost danger" id="tdel">' + ic('trash') + 'מחיקת התחום</button>' : '') +
      (t.at ? '<span class="saved-line">נשמר ' + heDate(t.at) + (t.by ? ' · ' + esc(t.by) : '') + '</span>' : '') + '</div></form>';
    APP.innerHTML = h;
    var form = $('#tform');
    watchDirty(form, 't');
    form.onsubmit = function (e) {
      e.preventDefault();
      var d = { id: t.id }; $$('[data-f]', form).forEach(function (i) { d[i.getAttribute('data-f')] = i.value; });
      if (!adm) d = { id: t.id, goal: d.goal };
      var btn = $('button[type=submit]', form); btn.disabled = true;
      api('topic', d).then(function (res) { btn.disabled = false; if (!res.ok) return toast(ERR[res.error] || ERR.server); delete S.dirty.t; take(res); toast('נשמר'); S.animT = ''; location.hash = '#/t/' + t.id; });
    };
    var del = $('#tdel');
    if (del) del.onclick = function () {
      var n = msOf(t.id).length;
      if (!confirm('למחוק את התחום "' + t.name + '"' + (n ? ' ואת ' + n + ' המשימות שבו' : '') + '?')) return;
      api('topic', { id: t.id, del: true }).then(function (res) { if (!res.ok) return toast(ERR[res.error] || ERR.server); delete S.dirty.t; take(res); toast('התחום נמחק'); location.hash = '#/'; });
    };
    return 'עריכת ' + t.name;
  }
  function fld(lb, input, id, hint) { return '<div class="fld"><label class="lb" for="' + id + '">' + esc(lb) + '</label>' + input + (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>'; }
  function roField(lb, v, cls) { return '<div class="fld"><span class="lb">' + esc(lb) + '</span><div class="ro' + (cls ? ' ' + cls : '') + '">' + (v ? esc(v) : '<span class="muted">—</span>') + '</div></div>'; }
  function watchDirty(form, dk) { $$('[data-f]', form).forEach(function (i) { var f = function () { S.dirty[dk] = 1; }; i.addEventListener('input', f); i.addEventListener('change', f); }); }

  /* ---- משימה: עדכון מהיר (סטטוס + תוכנית ועדכונים), ופרטים מלאים למי שאחראי/ת על התחום ---- */
  function viewMs(r) {
    var isNew = r.name === 'new', t, m;
    if (isNew) {
      t = topicById(r.id);
      if (!t || !canEditTopic(t)) { location.hash = '#/'; return ''; }
      m = { id: '', topic: t.id, task: r.q.task || '', step: '', owner: t.owner, co: [], partners: '', from: '', to: '', kpi: '', status: 'לא התחיל', note: '', src: '' };
    } else {
      m = msById(r.id); t = m && topicById(m.topic);
      if (!m) { APP.innerHTML = '<a class="back" href="' + esc(S.back) + '">' + ic('back') + 'חזרה</a><div class="state"><b>המשימה לא נמצאה.</b></div>'; return ''; }
    }
    var edit = canEditMs(t, m), lead = S.me.admin || (t && leads(t)), adm = S.me.admin, aud = isAudit(m);
    var pos = isNew ? -1 : S.ctx.indexOf(m.id), prevId = pos > 0 ? S.ctx[pos - 1] : '', nextId = pos > -1 && pos < S.ctx.length - 1 ? S.ctx[pos + 1] : '';
    var h = '<div class="mnav"><a class="back" href="' + esc(isNew ? '#/t/' + t.id : S.back) + '">' + ic('back') + 'חזרה</a>' +
      (pos > -1 && S.ctx.length > 1 ? '<span class="pos">' + (pos + 1) + ' מתוך ' + S.ctx.length + '</span>' +
        '<span class="pn">' + (prevId ? '<a class="icon-btn" href="#/m/' + esc(prevId) + '" aria-label="הקודמת">' + ic('back') + '</a>' : '') +
        (nextId ? '<a class="icon-btn" href="#/m/' + esc(nextId) + '" aria-label="הבאה">' + ic('next') + '</a>' : '') + '</span>' : '') + '</div>';
    h += '<a class="band" href="#/t/' + esc(t.id) + '" style="' + tStyle(t) + '"><i class="dot"></i>' + esc(t.name) + '</a>';
    h += '<div class="mhead"><h1>' + (isNew ? 'משימה חדשה' : esc(m.step || m.task)) + '</h1>' +
      (!isNew && m.step && m.task ? '<div class="meta">משימה: ' + esc(m.task) + '</div>' : '') +
      (aud ? '<div class="tags">' + auditTag(m) + (m.sev ? '<span class="tag ' + sevCls(m.sev) + '">' + esc(m.sev) + '</span>' : '') + '</div>' : '') + '</div>';
    if (!isNew) h += msMailBtn(m);

    if (!edit) {
      h += '<div class="card"><dl class="kv">' + kv('אחראים', ownersText(m)) + kv('לו"ז', when(m)) + (isDay(m.prep) ? kv('הכנה מתחילה', heDate(m.prep)) : '') + kv('סטטוס', m.status) + kv('תוצר / מדד', m.kpi) + kv('שותפים', m.partners) + kv('תוכנית ועדכונים', m.note) +
        (aud ? kv('התייחסות המינהל', m.resp) : '') + '</dl></div>' +
        (m.check.length ? '<div class="card ckl"><h2 class="sec">צ\'ק ליסט · ' + ckCount(m) + '</h2><ul class="ck-ro">' + m.check.map(function (c) { return '<li' + (c.d ? ' class="on"' : '') + '><i aria-hidden="true"></i>' + esc(c.t) + (c.d ? '<span class="sr"> (בוצע)</span>' : '') + '</li>'; }).join('') + '</ul></div>' : '');
      APP.innerHTML = h; return m.step || m.task;
    }
    var uid = m.id || 'new';
    h += '<form id="mform" class="mform" data-dk="' + esc(uid) + '" novalidate>';
    /* 1. סטטוס — כפתורים גדולים */
    h += '<fieldset class="card stpick"><legend>מה המצב?</legend><div class="stbtns">' + STATUSES.map(function (s) {
      return '<label class="' + ST_CLASS[s] + (m.status === s ? ' on' : '') + '"><input type="radio" name="st" value="' + esc(s) + '" data-f="status"' + (m.status === s ? ' checked' : '') + '><i aria-hidden="true"></i>' + esc(s) + '</label>';
    }).join('') + '</div></fieldset>';
    /* 2. תוכנית ועדכונים */
    h += '<div class="card">' + fld(aud ? 'תוכנית העבודה ליישום ההמלצה ועדכונים' : 'תוכנית ועדכונים', '<textarea id="mn" data-f="note" rows="3" maxlength="2000" placeholder="מה עושים, מה התקדם, מה חסום">' + esc(m.note) + '</textarea>', 'mn') +
      '<div class="row3">' +
      fld('מחודש', '<input type="month" id="mf" data-f="from" value="' + esc(m.from) + '"' + (m.to === ONGOING ? ' disabled' : '') + '>', 'mf') +
      fld('עד חודש', '<input type="month" id="mu" data-f="to" value="' + esc(m.to === ONGOING ? '' : m.to) + '"' + (m.to === ONGOING ? ' disabled' : '') + '>', 'mu') +
      '<div class="fld"><span class="lb sp" aria-hidden="true">&nbsp;</span><label class="donebox"><input type="checkbox" id="mo" data-f="ongoing"' + (m.to === ONGOING ? ' checked' : '') + '>שוטף, לאורך כל השנה</label></div></div>' +
      '<div class="hint">שבוע לפני סוף החודש שבו המשימה אמורה להסתיים תישלח תזכורת במייל לאחראים ולמנהלת האגף.</div>' +
      /* לוח גאנט: מועד מדויק, זמן הכנה ותאריך סיום */
      '<div class="row3 gdates">' +
      fld('הכנה מתחילה', '<input type="date" id="mpd" data-f="prep" value="' + esc(m.prep) + '">', 'mpd') +
      fld('מועד', '<input type="date" id="mdt" data-f="date" value="' + esc(m.date) + '">', 'mdt') +
      fld('עד תאריך (אם נמשך)', '<input type="date" id="med" data-f="end" value="' + esc(m.end) + '">', 'med') + '</div>' +
      '<div class="hint">עם מועד, המשימה נכנסת ללוח הגאנט והחודשים נקבעים לפיו. התזכורת במייל יוצאת כשמתחיל זמן ההכנה, ושוב שבוע לפני המועד (במקום התזכורת של סוף החודש).</div>' +
      fld('תוצר / מדד הצלחה', '<input type="text" id="mk" data-f="kpi" value="' + esc(m.kpi) + '" maxlength="600" placeholder="איך יודעים שזה הצליח">', 'mk') + '</div>';
    /* צ'ק ליסט */
    h += '<fieldset class="card ckl"><legend>צ\'ק ליסט' + (m.check.length ? ' · ' + ckCount(m) : '') + '</legend><div id="ckl">' + m.check.map(ckItem).join('') + '</div>' +
      '<button type="button" class="btn ghost" id="ckadd">' + ic('plus') + 'הוספת סעיף</button></fieldset>';
    /* 3. פרטי המשימה */
    var detailsOpen = isNew || (lead && !msFilled(m));
    h += '<details class="card more"' + (detailsOpen ? ' open' : '') + '><summary>פרטי המשימה ואחראים</summary>';
    if (aud) {
      h += (adm ? fld('המשימה (נושא בדוח)', '<input type="text" id="mt" data-f="task" value="' + esc(m.task) + '" maxlength="300">', 'mt') +
        fld('ההמלצה', '<textarea id="ms" data-f="step" rows="3" maxlength="600">' + esc(m.step) + '</textarea>', 'ms') +
        fld('התייחסות המינהל', '<textarea id="mr" data-f="resp" rows="3" maxlength="2000">' + esc(m.resp) + '</textarea>', 'mr')
        : roField('ההמלצה', m.step) + roField('התייחסות המינהל', m.resp));
    } else if (lead) {
      h += fld('משימה', '<input type="text" id="mt" data-f="task" value="' + esc(m.task) + '" maxlength="300" placeholder="למשל: הכשרת רכזי חניכות">', 'mt') +
        fld('אבן דרך', '<textarea id="ms" data-f="step" rows="2" maxlength="600" placeholder="צעד אחד: מה יקרה">' + esc(m.step) + '</textarea>', 'ms');
    } else h += roField('משימה', m.task) + roField('אבן דרך', m.step);
    if (lead) {
      h += fld('אחראי/ת', '<select id="mw" data-f="owner">' + ownerOptions(m.owner, true) + '</select>', 'mw') +
        '<fieldset class="fld cobox"><legend class="lb">אחראים נוספים</legend><div class="cos">' + S.people.map(function (p, i) {
          return '<label><input type="checkbox" data-co value="' + esc(p.role) + '"' + (m.co.indexOf(p.role) > -1 ? ' checked' : '') + '>' + esc(p.name || p.role) + '</label>';
        }).join('') + '</div></fieldset>';
    } else h += roField('אחראים', ownersText(m));
    h += fld('שותפים', '<input type="text" id="mp" data-f="partners" value="' + esc(m.partners) + '" maxlength="400" placeholder="מחלקות, ממונים, רשתות, גופים חיצוניים">', 'mp');
    if (adm && !isNew) h += fld('העברה לתחום אחר', '<select id="mv" data-f="moveTo">' + S.topics.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === m.topic ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>', 'mv');
    h += '</details>';
    h += '<div class="btns sticky-save"><button type="submit" class="btn">' + ic('save') + (isNew ? 'הוספה' : 'שמירה') + '</button>' +
      (nextId ? '<button type="submit" class="btn ghost" data-next>' + 'שמירה ומעבר לבאה' + '</button>' : '') +
      (!isNew && lead && !aud ? '<button type="button" class="btn ghost danger" id="mdel">' + ic('trash') + 'מחיקה</button>' : '') +
      (m.at ? '<span class="saved-line">נשמר ' + heDate(m.at) + (m.by ? ' · ' + esc(m.by) : '') + '</span>' : '') + '</div></form>';
    APP.innerHTML = h;
    bindMsForm(m, t, isNew, nextId);
    return isNew ? 'משימה חדשה' : (m.step || m.task);
  }
  function kv(k, v) { return '<dt>' + esc(k) + '</dt><dd>' + (v ? esc(v) : '<span class="empty-v">—</span>') + '</dd>'; }
  function ckItem(c) {
    return '<div class="ck"><input type="checkbox" class="ckd" aria-label="בוצע"' + (c.d ? ' checked' : '') + '>' +
      '<input type="text" class="ckt" maxlength="200" value="' + esc(c.t) + '" placeholder="מה צריך לעשות" aria-label="סעיף בצ\'ק ליסט">' +
      '<button type="button" class="icon-btn ckdel" aria-label="מחיקת הסעיף">' + ic('trash') + '</button></div>';
  }
  function bindMsForm(m, t, isNew, nextId) {
    var form = $('#mform'), dk = m.id || 'new';
    watchDirty(form, dk);
    $$('[data-co]', form).forEach(function (c) { c.addEventListener('change', function () { S.dirty[dk] = 1; }); });
    var og = $('#mo');
    og.onchange = function () { $('#mf').disabled = og.checked; $('#mu').disabled = og.checked; };
    var ckl = $('#ckl');
    $('#ckadd').onclick = function () { ckl.insertAdjacentHTML('beforeend', ckItem({ t: '', d: false })); S.dirty[dk] = 1; $('.ck:last-child .ckt', ckl).focus(); };
    ckl.addEventListener('click', function (e) { var b = e.target.closest('.ckdel'); if (b) { b.parentNode.remove(); S.dirty[dk] = 1; } });
    ckl.addEventListener('input', function () { S.dirty[dk] = 1; });
    ckl.addEventListener('change', function () { S.dirty[dk] = 1; });
    $$('.stbtns input', form).forEach(function (r) { r.onchange = function () { $$('.stbtns label', form).forEach(function (l) { l.classList.toggle('on', $('input', l).checked); }); S.dirty[dk] = 1; }; });
    var goNext = false;
    var nb = $('[data-next]', form); if (nb) nb.onclick = function () { goNext = true; };
    var sb = $('button[type=submit]:not([data-next])', form); if (sb) sb.onclick = function () { goNext = false; };
    var del = $('#mdel');
    if (del) del.onclick = function () {
      if (!confirm('למחוק את המשימה?')) return;
      api('msdel', { id: m.id }).then(function (res) { if (!res.ok) return toast(ERR[res.error] || ERR.server); delete S.dirty[dk]; take(res); toast('נמחק'); location.hash = '#/t/' + t.id; });
    };
    form.onsubmit = function (e) {
      e.preventDefault();
      var g = function (f) { var i = $('[data-f=' + f + ']', form); return i ? i.value : null; };
      var st = $('[data-f=status]:checked', form);
      var data = { status: st ? st.value : 'לא התחיל', note: g('note'), kpi: g('kpi'), partners: g('partners') };
      ['task', 'step', 'resp', 'owner', 'moveTo'].forEach(function (f) { var v = g(f); if (v != null) data[f] = v; });
      if ($('[data-co]', form)) data.co = $$('[data-co]', form).filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
      if (og.checked) { data.from = ''; data.to = ONGOING; } else { data.from = g('from'); data.to = g('to'); }
      ['prep', 'date', 'end'].forEach(function (f) { data[f] = g(f) || ''; });
      data.check = $$('.ck', ckl).map(function (c) { return { t: $('.ckt', c).value.trim(), d: $('.ckd', c).checked }; }).filter(function (c) { return c.t; });
      if (!data.date && (data.prep || data.end)) { toast(ERR.nodate); return; }
      if (data.date && ((data.end && data.end < data.date) || (data.prep && data.prep > data.date))) { toast(ERR.order); return; }
      if (data.date) { delete data.from; delete data.to; }   /* החודשים נקבעים בשרת לפי התאריכים */
      if (data.from && data.to && data.to !== ONGOING && data.from > data.to) { toast(ERR.order); return; }
      if (isNew && !String(data.task || '').trim() && !String(data.step || '').trim()) { toast(ERR.empty); return; }
      if (data.moveTo === m.topic) delete data.moveTo;
      if (isNew) data.topic = t.id; else data.id = m.id;
      var was = m.status, btns = $$('button', form); btns.forEach(function (b) { b.disabled = true; });
      api('ms', data).then(function (res) {
        btns.forEach(function (b) { b.disabled = false; });
        if (!res.ok) { toast(ERR[res.error] || ERR.server); return; }
        delete S.dirty[dk]; take(res);
        var doneNow = data.status === 'בוצע' && was !== 'בוצע';
        toast(doneNow ? 'נשמר. סומן כבוצע' + (S.me.admin ? '' : ' ונשלחה הודעה למנהלת האגף') : 'נשמר');
        if (goNext && nextId) location.hash = '#/m/' + nextId;
        else if (isNew) location.hash = '#/t/' + t.id;
        else render();
      });
    };
  }

  /* ---- השלמת חסרים (ניהול): כל מה שחסר ברשימה אחת, ועדכון ישר בשורה. נשמר מיד כשמשנים שדה (מיטל 14.12.26) ---- */
  function needsFix(m) { return active(m) && m.status !== 'בוצע' && (!msFilled(m) || !owners(m).length); }
  function fixGaps(m) {
    var g = [];
    if (!owners(m).length) g.push('own');
    if (!m.to) g.push('date');
    if (isAudit(m) ? !m.note : !m.kpi) g.push('txt');
    return g;
  }
  function viewFix(r) {
    var f = r.q.f || '', list = S.ms.filter(needsFix);
    var cnt = { own: 0, date: 0, txt: 0 };
    list.forEach(function (m) { fixGaps(m).forEach(function (k) { cnt[k]++; }); });
    var shown = f ? list.filter(function (m) { return fixGaps(m).indexOf(f) > -1; }) : list;
    var h = '<a class="back" href="#/">' + ic('back') + 'חזרה לשולחן העבודה</a>' +
      pageHead('השלמת פרטים חסרים', 'משנים שדה, והוא נשמר מיד. אין צורך להיכנס לכל משימה.');
    h += '<div class="seg" role="group" aria-label="מה חסר">' + [['', 'הכול', list.length], ['own', 'בלי אחראי', cnt.own], ['date', 'בלי לו"ז', cnt.date], ['txt', 'בלי מדד / תוכנית', cnt.txt]].map(function (s) {
      return '<a href="#/fix' + (s[0] ? '?f=' + s[0] : '') + '" aria-pressed="' + (f === s[0]) + '"' + (f === s[0] ? ' class="on"' : '') + '>' + s[1] + ' <span class="c">' + s[2] + '</span></a>';
    }).join('') + '</div>';
    if (!shown.length) { APP.innerHTML = h + '<div class="state"><b>אין כאן חוסרים.</b></div>'; return 'השלמת פרטים חסרים'; }
    h += '<p class="count-line" id="fxcount" aria-live="polite">' + shown.length + ' שורות</p>';
    S.topics.forEach(function (t) {
      var rows = shown.filter(function (m) { return m.topic === t.id; });
      if (!rows.length) return;
      h += '<section class="fx-grp" style="' + tStyle(t) + '"><h2 class="fx-t"><i class="dot"></i>' + esc(t.name) + ' <span class="c">' + rows.length + '</span></h2>';
      h += rows.map(function (m) {
        var gaps = fixGaps(m), aud = isAudit(m), ong = m.to === ONGOING, id = esc(m.id);
        var miss = function (k) { return gaps.indexOf(k) > -1 ? ' miss' : ''; };
        return '<div class="fx-row" data-id="' + id + '">' +
          '<div class="fx-name"><a href="#/m/' + id + '" title="' + esc(m.step || m.task) + '">' + esc(m.step || m.task) + '</a>' + (m.step && m.task ? '<small>' + esc(m.task) + '</small>' : '') + (aud ? '<small class="fx-aud">המלצת מבקר</small>' : '') + '</div>' +
          '<div class="fx-f' + miss('own') + '"><label for="fo-' + id + '">אחראי/ת</label><select id="fo-' + id + '" data-k="owner">' + ownerOptions(m.owner, true) + '</select></div>' +
          '<div class="fx-f fx-d' + miss('date') + '"><span class="lb">לו"ז</span><div class="fx-dates">' +
          '<input type="month" data-k="from" aria-label="מחודש" value="' + esc(m.from) + '"' + (ong ? ' disabled' : '') + '><span aria-hidden="true">עד</span>' +
          '<input type="month" data-k="to" aria-label="עד חודש" value="' + esc(ong ? '' : m.to) + '"' + (ong ? ' disabled' : '') + '>' +
          '<label class="fx-ong"><input type="checkbox" data-k="ongoing"' + (ong ? ' checked' : '') + '>שוטף</label></div></div>' +
          (gaps.indexOf('txt') > -1 ? '<div class="fx-f fx-txt miss"><label for="fk-' + id + '">' + (aud ? 'תוכנית ליישום' : 'תוצר / מדד') + '</label><input type="text" id="fk-' + id + '" data-k="' + (aud ? 'note' : 'kpi') + '" maxlength="' + (aud ? 2000 : 600) + '" placeholder="' + (aud ? 'מה עושים כדי ליישם' : 'איך יודעים שזה הצליח') + '"></div>' : '') +
          '<span class="fx-st" aria-live="polite"></span></div>';
      }).join('') + '</section>';
    });
    APP.innerHTML = h;
    S.ctx = shown.map(function (m) { return m.id; }); S.back = location.hash;
    $$('.fx-row').forEach(function (row) {
      var id = row.getAttribute('data-id'), st = $('.fx-st', row);
      var inp = function (k) { return $('[data-k=' + k + ']', row); };
      function save(data) {
        st.className = 'fx-st'; st.textContent = 'שומר…';
        api('ms', data).then(function (res) {
          if (!res.ok) { st.className = 'fx-st bad'; st.textContent = 'לא נשמר'; return toast(ERR[res.error] || ERR.server); }
          take(res);
          var m = msById(id), gaps = m ? fixGaps(m) : [];
          ['own', 'date', 'txt'].forEach(function (k) {
            var el = k === 'own' ? inp('owner') : k === 'date' ? inp('to') : (inp('kpi') || inp('note'));
            var box = el && el.closest('.fx-f'); if (box) box.classList.toggle('miss', gaps.indexOf(k) > -1);
          });
          var ok = m && !needsFix(m);
          row.classList.toggle('ok', !!ok);
          st.className = 'fx-st ' + (ok ? 'full' : 'saved');
          st.innerHTML = ic('save') + (ok ? 'הושלם' : 'נשמר');
        });
      }
      inp('owner').onchange = function () { save({ id: id, owner: this.value }); };
      function dates() {
        var from = inp('from').value, to = inp('to').value;
        if (from && to && from > to) { st.className = 'fx-st bad'; st.textContent = ''; return toast(ERR.order); }
        save({ id: id, from: from, to: to });
      }
      inp('from').onchange = dates; inp('to').onchange = dates;
      inp('ongoing').onchange = function () {
        var on = this.checked; inp('from').disabled = on; inp('to').disabled = on;
        if (on) save({ id: id, from: '', to: ONGOING }); else { inp('to').focus(); save({ id: id, from: inp('from').value, to: inp('to').value }); }
      };
      var tx = inp('kpi') || inp('note');
      if (tx) tx.onchange = function () { var d = { id: id }; d[this.getAttribute('data-k')] = this.value; save(d); };
    });
    return 'השלמת פרטים חסרים';
  }

  /* ---- תוכנית עבודה (ניהול): התוכנית עצמה לקריאה ולהדפסה, בסדר של המצגת. בלי סטטוסים וחוסרים (מיטל 14.12.26) ---- */
  function viewPlan() {
    var d = new Date();
    var h = '<div class="plan-doc"><div class="page-head ph plan-head"><div><h1>' + esc(S.title) + '</h1><div class="meta">' + esc(S.org || '') + ' · עדכני ל-' + d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() + '</div></div>' +
      '<button type="button" class="btn ghost no-print" id="planPrint">' + ic('doc') + 'הדפסה / שמירה כ-PDF</button></div>';
    /* מפתח התחומים */
    h += '<section class="plan-key"><h2 class="sec">התחומים</h2><table class="ptab key"><thead><tr><th>תחום</th><th>מוביל/ה</th><th>מטרה</th><th>משימות</th></tr></thead><tbody>' +
      S.topics.map(function (t) {
        return '<tr style="' + tStyle(t) + '"><td data-l="תחום"><a href="#plan-' + esc(t.id) + '" class="pk-name"><i class="dot"></i>' + esc(t.name) + (t.kind === ONGOING ? ' <small>שוטף</small>' : '') + '</a></td>' +
          '<td data-l="מוביל/ה">' + esc(t.owner ? personName(t.owner) : '') + '</td><td data-l="מטרה">' + esc(t.goal || '') + '</td><td data-l="משימות" class="num">' + msOf(t.id).filter(active).length + '</td></tr>';
      }).join('') + '</tbody></table></section>';
    /* תחום: מטרה, מוביל/ה, וטבלת המשימות. המשימה מופיעה פעם אחת, אבני הדרך שלה מתחתיה */
    S.topics.forEach(function (t) {
      var all = msOf(t.id).filter(active);
      h += '<section class="plan-t" id="plan-' + esc(t.id) + '" style="' + tStyle(t) + '"><h2>' + esc(t.name) + (t.kind === ONGOING ? ' <small>שוטף</small>' : '') + '</h2>' +
        '<dl class="plan-facts">' + (t.goal ? '<div><dt>מטרה</dt><dd>' + esc(t.goal) + '</dd></div>' : '') + '<div><dt>מוביל/ה</dt><dd>' + esc(t.owner ? personName(t.owner) : '—') + '</dd></div></dl>';
      function tab(rows, audit) {
        if (!rows.length) return '';
        return (audit ? '<h3 class="plan-sub">המלצות דוח המבקר</h3>' : '') + '<table class="ptab"><thead><tr><th>משימה</th><th>' + (audit ? 'המלצה' : 'אבן דרך') + '</th><th>אחראי</th><th>שותפים</th><th>לו"ז</th><th>תוצר / מדד</th></tr></thead><tbody>' +
          tasksOf(rows).map(function (g) {
            return g.rows.map(function (m, j) {
              return '<tr' + (j === 0 ? ' class="first"' : '') + '><td data-l="משימה" class="pt-task">' + (j === 0 ? esc(m.task === '—' ? '' : m.task) : '') + '</td>' +
                '<td data-l="' + (audit ? 'המלצה' : 'אבן דרך') + '">' + (audit ? '<small class="pt-aud">' + esc(m.ch) + '/' + esc(m.rec) + '</small> ' : '') + esc(m.step || '') + '</td>' +
                '<td data-l="אחראי">' + esc(ownersText(m)) + '</td><td data-l="שותפים">' + esc(m.partners || '') + '</td>' +
                '<td data-l="לו&quot;ז" class="pt-when">' + esc(when(m)) + '</td><td data-l="תוצר / מדד">' + esc(m.kpi || '') + '</td></tr>';
            }).join('');
          }).join('') + '</tbody></table>';
      }
      h += all.length ? tab(all.filter(function (m) { return !isAudit(m); })) + tab(all.filter(isAudit), true) : '<p class="muted">עדיין לא הוזנו משימות לתחום הזה.</p>';
      h += '</section>';
    });
    APP.innerHTML = h + '</div>';
    $('#planPrint').onclick = function () { window.print(); };
    $$('.pk-name').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var el = document.getElementById(a.getAttribute('href').slice(1)); if (el) el.scrollIntoView({ behavior: 'smooth' }); }; });
    return 'תוכנית עבודה';
  }

  /* ---- בעל/ת תפקיד (ניהול) ---- */
  function viewPerson(r) {
    var p = S.people[+r.id];
    if (!p) { location.hash = '#/'; return ''; }
    var list = S.ms.filter(function (m) { return owners(m).indexOf(p.role) > -1; }), led = S.topics.filter(function (t) { return t.owner === p.role; });
    var h = pageHead(esc(p.name || p.role), esc(p.name ? p.role : 'טרם הוזן שם בלשונית "אחראים"'),
      p.link ? '<button type="button" class="btn ghost" id="plink">' + ic('copy') + 'העתקת הקישור האישי</button>' : '');
    if (!p.hasMail) h += '<p class="note">אין מייל בלשונית "אחראים", ולכן אין קישור ותזכורות.</p>';
    if (led.length) h += '<div class="ledrow"><span class="muted">מוביל/ה:</span>' + led.map(function (t) { return '<a class="chip" href="#/t/' + esc(t.id) + '" style="' + tStyle(t) + '"><i class="dot"></i>' + esc(t.name) + '</a>'; }).join('') + '</div>';
    h += list.length ? bucketList(list, { noWho: false }) : '<div class="state"><b>אין משימות על שם בעל/ת התפקיד.</b></div>';
    APP.innerHTML = h;
    S.back = location.hash;
    var pl = $('#plink'); if (pl) pl.onclick = function () { copy(p.link, 'הקישור הועתק'); };
    return p.name || p.role;
  }

  /* ---- ניהול: הוספת תחום, מי טרם מילא, הקישורים ---- */
  function missingList() {
    var out = [];
    S.people.forEach(function (p) {
      var tps = S.topics.filter(function (t) { return t.owner === p.role && !topicFilled(t); });
      var mss = S.ms.filter(function (m) { return owners(m).indexOf(p.role) > -1 && !msFilled(m) && m.status !== 'בוצע' && active(m); });
      if (tps.length || mss.length) out.push({ p: p, t: tps, m: mss });
    });
    return out;
  }
  function missText(x) {
    var a = [];
    if (x.t.length) a.push(x.t.length === 1 ? 'תחום "' + x.t[0].name + '" חסר מטרה או משימות' : x.t.length + ' תחומים חסרים מטרה או משימות');
    if (x.m.length) a.push(x.m.length === 1 ? 'משימה אחת לא מולאה' : x.m.length + ' משימות לא מולאו');
    return a.join(' · ');
  }
  function viewManage() {
    var list = missingList(), noOwner = S.ms.filter(function (m) { return !owners(m).length && active(m); }), noLead = S.topics.filter(function (t) { return !t.owner; });
    var h = pageHead('ניהול', '');
    h += '<section class="card"><h2>' + ic('alert') + ' מי טרם מילא</h2>';
    if (noOwner.length) h += '<p class="note"><a href="#/board?st=">' + noOwner.length + ' משימות בלי אחראי</a>. משייכים במסך של כל משימה, ב"פרטי המשימה ואחראים".</p>';
    if (noLead.length) h += '<p class="note">' + noLead.length + ' תחומים בלי מוביל/ה.</p>';
    h += list.length ? '<ul class="who-list">' + list.map(function (x) {
      return '<li><a class="nm" href="#/p/' + S.people.indexOf(x.p) + '">' + esc(x.p.name || x.p.role) + '</a><span class="rl">' + esc(x.p.name ? x.p.role : 'טרם הוזן שם') + '</span><span class="tag amber">' + esc(missText(x)) + '</span></li>';
    }).join('') + '</ul><div class="btns"><button type="button" class="btn ghost" id="copyMissing">' + ic('copy') + 'העתקת הרשימה</button></div>' : '<p>כל האחראים מילאו.</p>';
    h += '</section>';
    h += '<section class="card"><h2>' + ic('plus') + ' הוספת תחום</h2><form id="addTopic" data-dk="nt">' +
      fld('שם התחום', '<input type="text" id="nt-name" data-f="name" required maxlength="200">', 'nt-name') +
      '<div class="row2">' + fld('מוביל/ה', '<select id="nt-owner" data-f="owner">' + ownerOptions('', true) + '</select>', 'nt-owner') +
      fld('סוג', '<select id="nt-kind" data-f="kind"><option>פרויקט</option><option>שוטף</option></select>', 'nt-kind') + '</div>' +
      '<div class="btns"><button type="submit" class="btn">' + ic('plus') + 'הוספת התחום</button></div></form></section>';
    h += '<section class="card"><h2>' + ic('link') + ' הקישורים האישיים</h2><p class="muted">כל קישור פותח רק את המשימות של אותו אדם. לא מעבירים קישור של אחד לאחר.</p><ul class="who-list">' +
      S.people.map(function (p) {
        return '<li><span class="nm">' + esc(p.name || '— טרם הוזן שם') + '</span><span class="rl">' + esc(p.role) + '</span>' +
          (p.email ? '<span class="rl" dir="ltr">' + esc(p.email) + '</span>' : '<span class="tag grey">אין מייל, לא יקבל תזכורות</span>') +
          '<span class="act">' + (p.link ? '<button type="button" class="btn ghost sm" data-copylink="' + esc(p.link) + '">' + ic('copy') + 'העתקת קישור</button>' : '') + '</span></li>';
      }).join('') + '</ul></section>';
    APP.innerHTML = h;
    $$('[data-copylink]').forEach(function (b) { b.onclick = function () { copy(b.getAttribute('data-copylink'), 'הקישור הועתק'); }; });
    var cm = $('#copyMissing');
    if (cm) cm.onclick = function () {
      copy(S.title + ' — מי טרם מילא:\n' + missingList().map(function (x) { return '• ' + (x.p.name || x.p.role) + (x.p.name ? ' (' + x.p.role + ')' : '') + ': ' + missText(x); }).join('\n'), 'הרשימה הועתקה');
    };
    var af = $('#addTopic');
    watchDirty(af, 'nt');
    af.onsubmit = function (e) {
      e.preventDefault();
      var d = {}; $$('[data-f]', af).forEach(function (i) { d[i.getAttribute('data-f')] = i.value; });
      api('topic', d).then(function (res) { if (!res.ok) return toast(ERR[res.error] || ERR.server); delete S.dirty.nt; take(res); toast('התחום נוסף'); location.hash = '#/t/' + res.saved; });
    };
    return 'ניהול';
  }
  function copy(t, msg) {
    function fb() { var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(msg); } catch (e) { toast('ההעתקה לא הצליחה'); } ta.remove(); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(function () { toast(msg); }, fb); else fb();
  }

  /* ===== מצגת PowerPoint ===== */
  function logoData() {
    return fetch('logo-minhal.png').then(function (r) { return r.blob(); }).then(function (b) {
      return new Promise(function (done) { var fr = new FileReader(); fr.onload = function () { done(fr.result); }; fr.onerror = function () { done(''); }; fr.readAsDataURL(b); });
    }).catch(function () { return ''; });
  }
  /* רכיב המצגת (כ-470KB) נטען רק כשלוחצים על הכפתור */
  function loadLib() {
    if (window.PptxGenJS) return Promise.resolve(true);
    return new Promise(function (done) {
      var sc = document.createElement('script');
      sc.src = 'pptxgen.bundle.js?v=3.12.0';
      sc.onload = function () { done(!!window.PptxGenJS); };
      sc.onerror = function () { done(false); };
      document.head.appendChild(sc);
    });
  }
  function buildPptx(btn) {
    btn.disabled = true;
    Promise.all([loadLib(), logoData()]).then(function (r) {
      var logo = r[1];
      if (!r[0]) { btn.disabled = false; toast('רכיב המצגת לא נטען. בודקים את החיבור ומנסים שוב.'); return; }
      try { makeDeck(logo); toast('המצגת ירדה למחשב'); } catch (e) { console.error(e); toast('יצירת המצגת נכשלה'); }
      btn.disabled = false;
    });
  }
  function makeDeck(logo) {
    var NAVY = '26505E', INK = '243B42', MUTED = '56605F', LINE = 'C9BFAE', HEADBG = 'E4EEF0', ALT = 'FAF7F0';
    var FONT = 'Arial';
    var pptx = new window.PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';   /* 13.33 × 7.5 אינץ' */
    pptx.rtlMode = true;
    pptx.title = S.title;
    pptx.author = 'המרחב הפדגוגי';
    var W = 13.33, M = 0.45;
    var tx = function (o) { return Object.assign({ fontFace: FONT, rtlMode: true, lang: 'he-IL', align: 'right', color: INK }, o); };
    var LOGO_W = 2.6, LOGO_H = LOGO_W * 247 / 1296;
    var hex = function (t) { return color(t)[0].slice(1).toUpperCase(); };

    function frame(slide, title, sub, accent) {
      slide.background = { color: 'FFFFFF' };
      slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.09, fill: { color: accent || NAVY }, line: { color: accent || NAVY } });
      if (logo) slide.addImage({ data: logo, x: M, y: 0.28, w: LOGO_W * 0.75, h: LOGO_H * 0.75 });
      slide.addText(title, tx({ x: M + 2.2, y: 0.22, w: W - 2 * M - 2.2, h: 0.6, fontSize: 24, bold: true, color: accent || NAVY }));
      if (sub) slide.addText(sub, tx({ x: M, y: 0.82, w: W - 2 * M, h: 0.45, fontSize: 13, color: MUTED }));
      slide.addShape(pptx.ShapeType.line, { x: M, y: 7.0, w: W - 2 * M, h: 0, line: { color: LINE, width: 0.75 } });
      slide.addText(S.title + ' · ' + S.org, tx({ x: M, y: 7.02, w: W - 2 * M, h: 0.35, fontSize: 10, color: MUTED }));
    }
    /* טבלה מימין לשמאל: העמודה הראשונה בצד ימין, לכן הופכים את סדר העמודות */
    function cellOpts(o) { return tx(Object.assign({ fontSize: 11, valign: 'top', margin: [0.04, 0.06, 0.04, 0.06], border: [{ type: 'solid', color: LINE, pt: 0.75 }, { type: 'solid', color: LINE, pt: 0.75 }, { type: 'solid', color: LINE, pt: 0.75 }, { type: 'solid', color: LINE, pt: 0.75 }] }, o || {})); }
    function head(cols) { return cols.map(function (c) { return { text: c, options: cellOpts({ bold: true, color: NAVY, fill: { color: HEADBG }, fontSize: 12 }) }; }).reverse(); }
    function table(slide, rows, colW, y) { slide.addTable(rows, { x: M, y: y, w: W - 2 * M, colW: colW.slice().reverse(), autoPage: false }); }

    /* שער */
    var s = pptx.addSlide();
    s.background = { color: 'FFFFFF' };
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.16, fill: { color: NAVY }, line: { color: NAVY } });
    if (logo) s.addImage({ data: logo, x: (W - LOGO_W * 1.6) / 2, y: 1.2, w: LOGO_W * 1.6, h: LOGO_H * 1.6 });
    s.addText(S.title, tx({ x: M, y: 3.1, w: W - 2 * M, h: 1.1, fontSize: 48, bold: true, color: NAVY, align: 'center' }));
    s.addText(S.org, tx({ x: M, y: 4.3, w: W - 2 * M, h: 0.5, fontSize: 18, color: MUTED, align: 'center' }));

    /* מפתח: תחום, סוג, מוביל, מטרה, היקף */
    var topics = S.topics;
    var keyRows = topics.map(function (t, i) {
      var f = { fill: { color: i % 2 ? ALT : 'FFFFFF' } }, list = msOf(t.id), na = list.filter(isAudit).length;
      return [
        { text: t.name, options: cellOpts(Object.assign({ bold: true, color: hex(t) }, f)) },
        { text: t.kind || '', options: cellOpts(f) },
        { text: t.owner ? personName(t.owner) : '', options: cellOpts(f) },
        { text: t.goal || '', options: cellOpts(f) },
        { text: list.length + (na ? ' (מהן ' + na + ' מדוח המבקר)' : ''), options: cellOpts(f) }
      ].reverse();
    });
    var perKey = 9;
    for (var k = 0; k < Math.max(1, keyRows.length); k += perKey) {
      var ks = pptx.addSlide();
      frame(ks, 'תחומים ומובילי משימה' + (k ? ' (המשך)' : ''), S.title);
      table(ks, [head(['תחום', 'סוג', 'מוביל/ה', 'מטרה', 'משימות'])].concat(keyRows.slice(k, k + perKey)), [2.9, 1.0, 2.2, 4.63, 1.7], 1.35);
    }

    /* שקופית לכל תחום. שורות ארוכות → שקופית המשך. המשימה מופיעה פעם אחת, כמו במקור. המלצת מבקר מסומנת במספר שלה */
    var COLS = ['המשימה', 'אבן דרך / המלצה', 'אחראי', 'שותפים', 'לו"ז', 'תוצר / מדד', 'סטטוס'];
    var COLW = [2.0, 2.9, 1.5, 1.9, 0.95, 2.0, 1.18];
    var CAP = 5.2;   /* גובה זמין לטבלה (אינץ') */
    function rowH(m) {
      var lines = function (s, w) { return Math.max(1, Math.ceil(String(s || '').length * 0.075 / w)); };
      return 0.12 + 0.2 * Math.max(lines(m.task, COLW[0]), lines(m.step, COLW[1]), lines(m.partners, COLW[3]), lines(m.kpi, COLW[5]), 1);
    }
    topics.forEach(function (t) {
      var list = [], all = msOf(t.id);
      tasksOf(all.filter(function (m) { return !isAudit(m); })).concat(tasksOf(all.filter(isAudit))).forEach(function (g) { g.rows.forEach(function (m, j) { list.push({ m: m, first: j === 0 }); }); });
      var title = t.name + (t.kind === ONGOING ? ' – שוטף' : '');
      var sub = (t.goal ? 'מטרה: ' + t.goal : '') + (t.owner ? (t.goal ? '   ·   ' : '') + 'מוביל/ה: ' + personName(t.owner) : '');
      var pages = [], cur = [], hsum = 0;
      list.forEach(function (x) {
        var hh = rowH(x.m);
        if (cur.length && hsum + hh > CAP) { pages.push(cur); cur = []; hsum = 0; }
        cur.push(x); hsum += hh;
      });
      pages.push(cur);
      pages.forEach(function (pg, pi) {
        var sl = pptx.addSlide();
        frame(sl, title + (pi ? ' (המשך)' : ''), sub, hex(t));
        if (!pg.length) {
          sl.addText('עדיין לא הוזנו משימות לתחום הזה.', tx({ x: M, y: 1.6, w: W - 2 * M, h: 0.5, fontSize: 14, color: MUTED }));
          return;
        }
        var rows = [head(COLS)];
        pg.forEach(function (x, i) {
          var m = x.m, f = { fill: { color: i % 2 ? ALT : 'FFFFFF' } };
          var showTask = x.first || i === 0;
          rows.push([
            { text: showTask ? (m.task || '') : '', options: cellOpts(Object.assign({ bold: true }, f)) },
            { text: (isAudit(m) ? 'המלצת מבקר ' + m.ch + '/' + m.rec + ': ' : '') + (m.step || ''), options: cellOpts(f) },
            { text: ownersText(m), options: cellOpts(f) },
            { text: m.partners || '', options: cellOpts(f) },
            { text: when(m), options: cellOpts(f) },
            { text: m.kpi || '', options: cellOpts(f) },
            { text: m.status || '', options: cellOpts(f) }
          ].reverse());
        });
        table(sl, rows, COLW, 1.35);
      });
    });
    return pptx.writeFile({ fileName: S.title + '.pptx' });
  }
  boot();
})();
