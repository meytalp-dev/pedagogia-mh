/* ===== space-karov.js — "מה קרוב" בשער המרחב הפדגוגי (5.12.26) =====
   קורא את יומני המנוי שכבר נבנים אוטומטית (cal/*.ics) ומציג את המועד הקרוב
   מכל סוג: בחינה (בגרות/גמר), הדרכה מקצועית בתחומי הדעת, מפגש מנור (מת״לים).
   מועד שעבר — לא מוצג. אין מקום נוסף לעדכן: הטבלאות באתר הן המקור.
   אם הקריאה נכשלת — נשארים הקישורים הסטטיים שבעמוד. */
(function () {
  'use strict';
  var box = document.getElementById('karov');
  if (!box || !window.fetch) return;

  var HORIZON = 60; // ימים קדימה
  var DAY = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
  var GROUPS = [
    { key: 'exam', label: 'בחינה', files: ['exam', 'gmar'], href: 'luach-mivchanim.html' },
    { key: 'daat', label: 'הדרכה מקצועית', files: ['daat-math', 'daat-hebrew', 'daat-english', 'daat-english-arab', 'daat-history-arab', 'daat-history-civics-haredi', 'daat-literature-haredi', 'daat-tanakh'], href: 'hadrachot-miktzoiot.html' },
    { key: 'matal', label: 'מנור · מת״לים', files: ['matalA', 'matalB'], href: 'hishtalmuyot.html#matalim' }
  ];

  function unesc(s) { return s.replace(/\\n/g, ' ').replace(/\\([,;\\])/g, '$1').trim(); }

  function parse(txt, file) {
    var lines = txt.replace(/\r\n[ \t]/g, '').split(/\r?\n/), out = [], ev = null;
    lines.forEach(function (l) {
      if (l === 'BEGIN:VEVENT') ev = {};
      else if (l === 'END:VEVENT') { if (ev && ev.date) { ev.file = file; out.push(ev); } ev = null; }
      else if (ev) {
        var i = l.indexOf(':'); if (i < 0) return;
        var k = l.slice(0, i), v = l.slice(i + 1);
        if (/^DTSTART/.test(k)) {
          var m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/.exec(v);
          if (m) { ev.date = new Date(+m[1], +m[2] - 1, +m[3]); ev.time = m[4] ? m[4] + ':' + m[5] : ''; }
        } else if (k === 'SUMMARY') ev.title = unesc(v);
        else if (k === 'URL') ev.url = v.trim();
      }
    });
    return out;
  }

  function get(file) {
    return fetch('cal/' + file + '.ics', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (t) { return parse(t, file); })
      .catch(function () { return []; });
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(d) { return 'יום ' + DAY[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1); }
  function local(url, fb) {
    if (!url) return fb;
    return url.replace(/^https?:\/\/(www\.)?pedagogiamh\.co\.il\//, '') || fb;
  }

  var today = new Date(); today.setHours(0, 0, 0, 0);
  var until = new Date(today.getTime() + HORIZON * 864e5);
  function upcoming(evs) {
    return evs.filter(function (e) { return e.date >= today && e.date <= until; })
      .sort(function (a, b) { return a.date - b.date || (a.time > b.time ? 1 : -1); });
  }

  function row(label, title, when, href, d) {
    return { d: d, h: '<a href="' + esc(href) + '"><span class="kr-when">' + esc(when) + '</span>' +
      '<span><span class="kr-cat">' + esc(label) + '</span><span class="sg-t">' + esc(title) + '</span></span>' +
      '<span class="sg-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></span></a>' };
  }

  Promise.all(GROUPS.map(function (g) {
    return Promise.all(g.files.map(get)).then(function (lists) { return [].concat.apply([], lists); });
  })).then(function (all) {
    var html = [];
    GROUPS.forEach(function (g, gi) {
      var evs = upcoming(all[gi]);
      if (!evs.length) return;
      var e = evs[0];
      if (g.key === 'exam') {
        var same = evs.filter(function (x) { return +x.date === +e.date; }).length;
        var t = e.title.replace(/^בחינת (בגרות|גמר):\s*/, function (m0, w) { return w + ' · '; });
        html.push(row(g.label, t + (same > 1 ? ' ועוד ' + (same - 1) + ' באותו יום' : ''), fmt(e.date), g.href, e.date));
      } else if (g.key === 'matal') {
        var base = function (x) { return x.title.replace(/\s*·\s*מת״לים.*$/, ''); };
        var a = evs.filter(function (x) { return x.file === 'matalA'; })[0];
        var b = evs.filter(function (x) { return x.file === 'matalB'; })[0];
        if (a && b && base(a) === base(b)) {
          html.push(row(g.label, base(a), 'ימי א׳ ' + a.date.getDate() + '.' + (a.date.getMonth() + 1) + ' · ימי ב׳ ' + b.date.getDate() + '.' + (b.date.getMonth() + 1), local(a.url, g.href), a.date));
        } else {
          [a, b].filter(Boolean).sort(function (x, y) { return x.date - y.date; }).forEach(function (x) {
            html.push(row(g.label, base(x) + (x.file === 'matalA' ? ' · ימי א׳' : ' · ימי ב׳'), fmt(x.date) + (x.time ? ' · ' + x.time : ''), local(x.url, g.href), x.date));
          });
        }
      } else {
        /* הדרכה מקצועית: שם המקצוע בלבד (הנושא המלא בעמוד ההדרכות) */
        html.push(row(g.label, e.title.split(' · ')[0], fmt(e.date) + (e.time ? ' · ' + e.time : ''), g.href, e.date));
      }
    });
    if (html.length) box.innerHTML = html.sort(function (x, y) { return x.d - y.d; }).map(function (x) { return x.h; }).join('');
  });
})();
