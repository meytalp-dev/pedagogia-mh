/* "טרם נרשמו למנור" במבט המפקח.ת (22.10.26, מיטל: "כן תפתח") — כל בתי הספר בפריסת הפיקוח שלי.
   נתונים: registration.inspector (מפתח staff — השרת בודק מי המפקח/ת ומחזיר רק את בתי הספר שלו/ה).
   אותם כללים כמו בלשונית של מבט בית הספר (admin-school/reg.js): הרשימה לפי אדם, ומי שנרשם/ה
   באחד המקצועות נחשב/ת רשום/ה. בית ספר עם חוסרים נפתח לשמות + העתקה. */
(function () {
  if (typeof TS === 'undefined') return;   // TS = const ב-app.js, לא על window

  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var norm = function (n) { return String(n || '').replace(/\s+/g, ' ').trim(); };
  var toks = function (n) { return norm(n).split(/[\s\-]+/).filter(Boolean).sort().join(' '); };
  var st = (window.TS_staff && TS_staff.get()) || {};
  if (!st.k) return;   // בלי כניסת בעלי תפקידים — לא מציגים כלום
  var teacherUrl = location.origin + ((window.TS_staff && TS_staff.ROOT) || '/hadrachot/') + 'teacher/';
  var isHq = (st.roles || []).some(function (r) { return r.role === 'ministry'; });
  var insp = (typeof INSP !== 'undefined') ? INSP : null;   // const ב-mabat.js — לא על window

  function bySchool(rows) {
    var all = {}, reg = {}, people = {}, order = [];
    rows.forEach(function (r) {
      if (r.state === 'leave') return;
      var t = toks(r.name);
      all[t] = 1;
      if (r.state !== 'none' && r.state !== 'started') reg[t] = 1;
    });
    rows.slice().sort(function (a, b) {
      return (a.subject || '').localeCompare(b.subject || '', 'he') || (a.name || '').localeCompare(b.name || '', 'he');
    }).forEach(function (r) {
      if (r.state !== 'none' && r.state !== 'started') return;
      var t = toks(r.name);
      if (reg[t]) return;
      var p = people[t];
      if (!p) { p = people[t] = { name: norm(r.name), subjects: [], started: false }; order.push(t); }
      if (p.subjects.indexOf(r.subject) < 0) p.subjects.push(r.subject);
      if (r.state === 'started') p.started = true;
    });
    return { total: Object.keys(all).length, list: order.map(function (t) { return people[t]; }) };
  }

  /* 11.12.26 — הנתונים עוברים לשורות בתי הספר ולשורת הדשבורד (mabat.js: renderSchools/renderDashboard).
     המקטע הנפרד "טרם נרשמו למנור" כבר לא מוצג. */
  function render(d) {
    var rowsBy = {};
    (d.rows || []).forEach(function (r) { (rowsBy[r.school] = rowsBy[r.school] || []).push(r); });
    var out = { schools: {}, total: 0, miss: 0 };
    (d.schools || []).forEach(function (s) {
      var x = bySchool(rowsBy[s.id] || []);
      out.schools[s.id] = { name: s.name, total: x.total, list: x.list,
        principalName: s.principalName || '', principalEmail: s.principalEmail || '' };
      out.total += x.total; out.miss += x.list.length;
    });
    window.INSP_REG = out;
    window.INSP_REG_URL = teacherUrl;
    if (window.INSP_refresh) window.INSP_refresh();
  }

  var params = { sk: st.k };
  if (isHq && insp && insp.name) params.name = insp.name;   // מטה צופה במבט של מפקח/ת
  TS.api('registration.inspector', params, { cache: 'no' }).then(function (r) {
    if (r && r.ok && r.data) render(r.data);
  }).catch(function () {});
})();
