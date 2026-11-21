/* ===== article-safa.js — מסמך קריאה בשפת העיצוב החדשה =====
   מוסיף לעמוד מאמר (main.sd-doc עם section.sd-sec; בעמודי מאמר רגילים הקובץ בונה את המדורים מתוך h2.sub-sec):
   1) תוכן עניינים בצד שמסמן איפה נמצאים (במחשב), ומתקפל בנייד
   2) מתג אופציונלי: "כל המסמך" / "חלק אחד בכל פעם"
   התוכן עצמו תמיד HTML סטטי בעמוד. הקובץ בונה רק את הניווט, ואם הוא לא נטען
   העמוד נשאר מסמך רציף תקין.
   המחלקות והעיצוב ב-article.css (קטע sd-). */
(function () {
  'use strict';
  var main = document.querySelector('main.sd-doc') || document.getElementById('main');
  if (!main) return;

  /* עמוד מאמר קיים (ללא סימון sd-): מקבצים את המדורים מתוך המבנה הרגיל
     (כל h2.sub-sec פותח מדור, והתוכן שאחריו שייך לו). לא משנים טקסט, רק עוטפים. */
  if (!main.querySelector('article section.sd-sec')) {
    main.classList.add('sd-doc', 'sd-gen');
    buildSections();
  }
  var secs = [].slice.call(main.querySelectorAll('article section.sd-sec'));
  if (secs.length < 3) { main.classList.add('sd-notoc'); return; }

  function cleanText(el) {
    var c = el.cloneNode(true);
    [].forEach.call(c.querySelectorAll('.tag,.tag-soon,.soon,small,sup,button,.n,.c,.vh,.sr-only'), function (x) { x.remove(); });
    return c.textContent.replace(/\s+/g, ' ').trim();
  }

  function buildSections() {
    var hs = [].filter.call(main.querySelectorAll('h2.sub-sec'), function (h) {
      return !h.closest('.hero,.nohal-brief,details,.card,.callout,.pn,.pcards-wrap,dialog,template');
    });
    hs = hs.filter(function (h) { return !h.closest('.cat-panel,[role=tabpanel],form'); });
    /* אם הכותרות מפוזרות בכמה מכלים, בונים מהמכל הגדול (לפחות שלוש) והשאר נשארות כמות שהן */
    var groups = [];
    hs.forEach(function (h) {
      var g = groups.filter(function (x) { return x.host === h.parentNode; })[0];
      if (!g) groups.push(g = { host: h.parentNode, hs: [] });
      g.hs.push(h);
    });
    groups.sort(function (a, b) { return b.hs.length - a.hs.length; });
    if (!groups.length || groups[0].hs.length < 3) return;
    var host = groups[0].host;
    hs = groups[0].hs;
    if (!host.closest('article') || host === main) return;
    var kids = [].slice.call(host.childNodes);
    var firstIdx = kids.indexOf(hs[0]);
    /* בסוף המסמך: קופסאות מקור וניווט "הבא/הקודם" נשארות מחוץ למדורים */
    var tailStart = kids.length;
    for (var i = kids.length - 1; i > firstIdx; i--) {
      var k = kids[i];
      if (k.nodeType === 3 && !k.textContent.trim()) { continue; }
      if (k.nodeType === 8) { continue; }
      if (k.nodeType === 1 && k.matches('.pagerow,.source-box')) { tailStart = i; continue; }
      break;
    }
    var cur = null, n = 0;
    for (var j = firstIdx; j < tailStart; j++) {
      var node = kids[j];
      if (node === hs[n]) {
        cur = document.createElement('section');
        cur.className = 'sd-sec';
        cur.id = 'sd-g' + (n + 1);
        cur.setAttribute('data-t', cleanText(node));
        host.insertBefore(cur, node);
        n++;
      }
      cur.appendChild(node);
    }
    if (tailStart < kids.length) {
      var end = document.createElement('div');
      end.className = 'sd-end';
      host.appendChild(end);
      for (var t = tailStart; t < kids.length; t++) end.appendChild(kids[t]);
    }
  }
  var ARROW_R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var ARROW_L = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  var CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var STORE = 'pmh:doc-mode';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function title(s) { return s.getAttribute('data-t') || (s.querySelector('h2') || {}).textContent || ''; }

  var items = secs.map(function (s, i) { return '<li><a href="#' + s.id + '" data-i="' + i + '">' + esc(title(s)) + '</a></li>'; }).join('');

  /* תוכן עניינים בצד */
  var toc = document.createElement('aside');
  toc.className = 'sd-toc';
  toc.setAttribute('aria-label', 'תוכן העניינים');
  toc.innerHTML = '<p>בעמוד הזה</p><nav><ol class="sd-route"><span class="sd-fill" aria-hidden="true"></span>' + items + '</ol></nav>';
  main.insertBefore(toc, main.firstChild);
  main.classList.add('sd-has-toc');

  /* מתג אופן הקריאה + תוכן עניינים מתקפל לנייד */
  var tools = document.createElement('div');
  tools.className = 'sd-tools';
  tools.innerHTML =
    '<div class="sd-mode" role="group" aria-label="אופן הקריאה">' +
    '<button type="button" data-m="all" aria-pressed="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14M5 10h14M5 15h14M5 20h9"/></svg>כל המסמך</button>' +
    '<button type="button" data-m="parts" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h6M9 13h6"/></svg>חלק אחד בכל פעם</button>' +
    '</div>' +
    '<details class="sd-mtoc"><summary>בעמוד הזה ' + CHEV + '</summary><ol>' + items + '</ol></details>';
  var hero = main.querySelector('.hero .article') || main.querySelector('.hero');
  var firstBlock = main.querySelector('article .article') || main.querySelector('article');
  if (hero) hero.appendChild(tools); else if (firstBlock) firstBlock.insertBefore(tools, firstBlock.firstChild);

  /* מעבר בין חלקים (מוצג רק במצב "חלק אחד") */
  var pager = document.createElement('div');
  pager.className = 'sd-pager';
  pager.innerHTML =
    '<button class="sd-prev" type="button">' + ARROW_R + 'הקודם</button>' +
    '<div class="sd-dots" aria-hidden="true">' + secs.map(function () { return '<i></i>'; }).join('') + '</div>' +
    '<button class="sd-nxt" type="button"><span class="sd-nxt-l">הבא</span><span class="o">' + ARROW_L + '</span></button>';
  var end = main.querySelector('.sd-end');
  if (end) end.parentNode.insertBefore(pager, end);
  else secs[secs.length - 1].insertAdjacentElement('afterend', pager);

  var prev = pager.querySelector('.sd-prev'), nxt = pager.querySelector('.sd-nxt'), nxtL = pager.querySelector('.sd-nxt-l');
  var dots = [].slice.call(pager.querySelectorAll('.sd-dots i'));
  var links = [].slice.call(toc.querySelectorAll('.sd-route a'));
  var fill = toc.querySelector('.sd-fill');
  var mode = 'all', part = 0;

  function mark(cur) {
    links.forEach(function (a, j) {
      a.classList.toggle('read', j < cur);
      if (j === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
    var a = links[cur];
    if (a && fill) fill.style.height = Math.max(0, a.offsetTop + a.offsetHeight / 2 - 10) + 'px';
  }

  function showPart(i, scroll) {
    part = Math.max(0, Math.min(secs.length - 1, i));
    secs.forEach(function (s, j) { s.classList.toggle('on', j === part); });
    dots.forEach(function (d, j) { d.className = j === part ? 'on' : (j < part ? 'done' : ''); });
    prev.disabled = part === 0;
    var last = part === secs.length - 1;
    nxtL.textContent = last ? 'סוף המסמך' : 'הבא: ' + title(secs[part + 1]);
    nxt.disabled = last;
    if (end) end.classList.toggle('last', last);
    mark(part);
    if (scroll) secs[part].scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function spy() {
    if (mode === 'parts') return;
    var cur = 0;
    secs.forEach(function (s, i) { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = i; });
    mark(cur);
  }

  function setMode(m) {
    mode = m;
    main.classList.toggle('parts', m === 'parts');
    [].forEach.call(tools.querySelectorAll('.sd-mode button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-m') === m ? 'true' : 'false'); });
    try { localStorage.setItem(STORE, m); } catch (e) {}
    if (m === 'parts') showPart(part);
    else { secs.forEach(function (s) { s.classList.remove('on'); }); if (end) end.classList.remove('last'); spy(); }
  }

  [].forEach.call(tools.querySelectorAll('.sd-mode button'), function (b) {
    b.addEventListener('click', function () { setMode(b.getAttribute('data-m')); });
  });
  prev.addEventListener('click', function () { showPart(part - 1, true); });
  nxt.addEventListener('click', function () { showPart(part + 1, true); });

  /* בחירה מתוכן העניינים: במסמך מלא קופצים, בחלק אחד מציגים את החלק */
  [].forEach.call(document.querySelectorAll('.sd-route a, .sd-mtoc a'), function (a) {
    a.addEventListener('click', function (e) {
      var i = parseInt(a.getAttribute('data-i'), 10);
      if (isNaN(i)) i = -1;
      if (a.closest('.sd-mtoc')) a.closest('details').open = false;
      if (mode === 'parts' && i > -1) { e.preventDefault(); showPart(i, true); }
    });
  });

  addEventListener('scroll', spy, { passive: true });
  addEventListener('resize', function () { spy(); }, { passive: true });

  var saved = 'all';
  try { saved = localStorage.getItem(STORE) || 'all'; } catch (e) {}
  function idxOfHash() {
    var id = decodeURIComponent((location.hash || '').slice(1)), t = id && document.getElementById(id);
    var sec = t && t.closest ? t.closest('section.sd-sec') : null;
    return sec ? secs.indexOf(sec) : -1;
  }
  var hashIdx = idxOfHash();
  if (hashIdx > -1) part = hashIdx;
  setMode(saved === 'parts' ? 'parts' : 'all');
  /* קישור פנימי לתוך מדור מוסתר (במצב "חלק אחד") פותח את המדור */
  addEventListener('hashchange', function () {
    var h = idxOfHash();
    if (mode === 'parts' && h > -1 && h !== part) showPart(h, true);
  });
})();
