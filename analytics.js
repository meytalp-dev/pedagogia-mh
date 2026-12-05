/* מדידת טראפיק — Google Analytics 4 + ניהול הסכמה (Google Consent Mode)
   קובץ מרכזי אחד לכל האתר. לשינוי המזהה — לשנות כאן בלבד.

   עקרון: ברירת המחדל היא דחייה. סקריפט gtag אינו נטען כלל ואינו יוצר עוגיות
   עד שהמשתמש בוחר במפורש "אישור" בבאנר. הבחירה נשמרת ומכובדת בביקורים הבאים.

   שינוי הבחירה בדיעבד:
     window.pmhConsent.open()   — פתיחה מחדש של הבאנר (למשל מעמוד הפרטיות)
     window.pmhConsent.get()    — 'granted' | 'denied' | null
     window.pmhConsent.grant()  — אישור ישיר
     window.pmhConsent.deny()   — דחייה ישירה
     window.pmhConsent.reset()  — מחיקת הבחירה והצגת הבאנר מחדש
   בנוסף: כל אלמנט בעמוד עם התכונה data-pmh-consent-open יפתח את הבאנר בלחיצה,
   בלי צורך בקוד נוסף בעמוד. */
(function () {
  var GA_ID      = 'G-FYEE26HSRP';
  var STORE_KEY  = 'pmh-consent';       // הערך: 'granted' או 'denied'
  var LEGACY_KEY = 'pmh-cookies-ok';    // המפתח הישן — היה "הבנתי" בלבד, לא בחירה

  // ---------- שכבת ההסכמה: נטענת תמיד, לא יוצרת שום בקשת רשת ----------
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;

  // ברירת מחדל — דחייה. חייב להידחף לפני כל טעינה אפשרית של gtag.
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted'
  });

  // ---------- שמירה וקריאה של הבחירה ----------
  function readChoice() {
    var v = null;
    try { v = localStorage.getItem(STORE_KEY); } catch (e) {}
    if (!v) {
      var m = document.cookie.match(/(?:^|;\s*)pmh-consent=(granted|denied)/);
      if (m) v = m[1];
    }
    return (v === 'granted' || v === 'denied') ? v : null;
  }
  function writeChoice(v) {
    try { localStorage.setItem(STORE_KEY, v); } catch (e) {}
    // גיבוי לדפדפנים שחוסמים localStorage — עוגיית העדפה לשנה
    document.cookie = STORE_KEY + '=' + v + '; path=/; max-age=31536000; samesite=lax';
  }
  function clearChoice() {
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    try { localStorage.removeItem(LEGACY_KEY); } catch (e) {}
    document.cookie = STORE_KEY + '=; path=/; max-age=0; samesite=lax';
    document.cookie = LEGACY_KEY + '=; path=/; max-age=0; samesite=lax';
  }

  // ---------- טעינת GA — רק אחרי הסכמה מפורשת ----------
  // לא למדוד תצוגה מקומית (file:// או localhost) — רק את האתר החי
  function measurableHost() {
    var h = location.hostname;
    if (!h || h === 'localhost' || h === '127.0.0.1' || location.protocol === 'file:') return false;
    return true;
  }

  var t0 = Date.now(), sent = false, gaLoaded = false, engagementOn = false;

  /* מדידת זמן שהייה אמיתי: GA4 לבדו לא סופר את הדף האחרון בביקור.
     שולחים את משך השהייה בדף בעת יציאה — כך "זמן ממוצע בדף" מדויק.
     רץ רק אם ניתנה הסכמה. */
  function sendEngagement() {
    if (sent) return; sent = true;
    var sec = Math.round((Date.now() - t0) / 1000);
    if (sec < 1 || sec > 7200) return;
    gtag('event', 'page_exit', {
      seconds_on_page: sec,
      page_path: location.pathname,
      page_title: document.title
    });
  }
  function onHide() { if (document.visibilityState === 'hidden') sendEngagement(); }

  function startEngagement() {
    if (engagementOn) return; engagementOn = true;
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', sendEngagement);
  }

  function loadGA() {
    if (gaLoaded) return; gaLoaded = true;
    if (!GA_ID || GA_ID.indexOf('REPLACE') > -1) return;
    if (!measurableHost()) return;

    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);

    gtag('js', new Date());
    gtag('config', GA_ID);
    startEngagement();
  }

  function grant() {
    writeChoice('granted');
    gtag('consent', 'update', { analytics_storage: 'granted' });
    loadGA();
  }
  function deny() {
    writeChoice('denied');
    gtag('consent', 'update', { analytics_storage: 'denied' });
    // לא נטען דבר. אם GA כבר נטען בביקור הזה — האחסון נחסם ע״י Consent Mode.
  }

  // ---------- הבאנר ----------
  /* באנר תחתון: מסביר מה נאסף ומאפשר לבחור — אישור או דחייה.
     מזריק את העיצוב בעצמו — כך שהוא עובד בכל עמוד שטוען את הקובץ הזה,
     גם עמודים ללא style.css. רץ גם בתצוגה מקומית (לבדיקה), אף שהמדידה עצמה כבויה שם. */
  var wrap = null, styleAdded = false;

  function injectCSS() {
    if (styleAdded) return; styleAdded = true;
    var css = document.createElement('style');
    css.textContent =
      '#pmh-cookies{position:fixed;inset-inline:0;bottom:0;z-index:9000;display:flex;justify-content:center;' +
      'padding:0 14px 14px;pointer-events:none;font-family:"IBM Plex Sans Hebrew","Assistant","Noto Sans Hebrew",sans-serif}' +
      '#pmh-cookies .pmh-c-box{pointer-events:auto;direction:rtl;text-align:right;width:100%;max-width:760px;' +
      'background:#fffdf8;color:#0f2f52;border:1px solid #e6dccb;border-radius:18px;' +
      'box-shadow:0 20px 60px rgba(15,47,82,.14);padding:16px 18px;' +
      'display:flex;align-items:flex-start;gap:14px;flex-wrap:wrap;' +
      'transform:translateY(120%);opacity:0;transition:transform .5s cubic-bezier(.16,1,.3,1),opacity .4s ease}' +
      '#pmh-cookies.on .pmh-c-box{transform:none;opacity:1}' +
      '#pmh-cookies .pmh-c-ico{flex:none;color:#2b5a7a;margin-top:2px}' +
      '#pmh-cookies .pmh-c-txt{flex:1 1 320px;min-width:240px;font-size:.95rem;line-height:1.6;color:#5a6b7c}' +
      '#pmh-cookies .pmh-c-txt b{color:#0f2f52;font-weight:800}' +
      '#pmh-cookies .pmh-c-more{display:none;margin-top:8px;font-size:.88rem;color:#5a6b7c}' +
      '#pmh-cookies.open .pmh-c-more{display:block}' +
      '#pmh-cookies .pmh-c-act{flex:none;display:flex;align-items:center;gap:10px;' +
      'margin-inline-start:auto;flex-wrap:wrap}' +
      '#pmh-cookies .pmh-c-btn{cursor:pointer;border-radius:999px;padding:10px 26px;font-weight:700;' +
      'font-size:.95rem;font-family:inherit;line-height:1.2;' +
      'transition:transform .2s,box-shadow .2s,background .2s}' +
      '#pmh-cookies .pmh-c-ok{border:1.5px solid transparent;color:#fff;' +
      'background:linear-gradient(#0f2f52,#0f2f52)}' +
      '#pmh-cookies .pmh-c-ok:hover{transform:translateY(-1px);box-shadow:0 10px 24px rgba(15,47,82,.22)}' +
      '#pmh-cookies .pmh-c-no{border:1.5px solid #5fb3a6;color:#0f2f52;background:#fff}' +
      '#pmh-cookies .pmh-c-no:hover{transform:translateY(-1px);background:#fffdf8;' +
      'box-shadow:0 10px 24px rgba(15,47,82,.12)}' +
      '#pmh-cookies .pmh-c-link{background:none;border:none;cursor:pointer;font-family:inherit;font-size:.9rem;' +
      'font-weight:700;color:#2b5a7a;text-decoration:underline;padding:2px 4px;border-radius:6px}' +
      '#pmh-cookies .pmh-c-btn:focus-visible,#pmh-cookies .pmh-c-link:focus-visible{' +
      'outline:3px solid #2b5a7a;outline-offset:2px}' +
      /* בנייד: באנר קומפקטי — בלי אייקון, טקסט קטן, הכפתורים והקישור בשורה אחת (גל 5, 5.12.26) */
      '@media(max-width:560px){#pmh-cookies{padding:0 8px 8px}' +
      '#pmh-cookies .pmh-c-box{padding:12px 14px;gap:8px;border-radius:16px}' +
      '#pmh-cookies .pmh-c-ico{display:none}' +
      '#pmh-cookies .pmh-c-txt{flex:1 1 100%;min-width:0;font-size:.8rem;line-height:1.5}' +
      '#pmh-cookies .pmh-c-more{font-size:.78rem}' +
      '#pmh-cookies .pmh-c-act{width:100%;gap:8px;flex-wrap:nowrap}' +
      '#pmh-cookies .pmh-c-btn{flex:1 1 0;width:auto;min-width:0;margin:0;padding:8px 10px;font-size:.88rem}' +
      '#pmh-cookies .pmh-c-link{flex:none;width:auto;margin:0;font-size:.8rem}' +
      /* עוגן הצף וכפתור המשוב יושבים בפינה התחתונה ומכסים את "אישור" — מוסתרים רק כל עוד הבאנר פתוח */
      'body.pmh-c-open .ogenw-launcher,body.pmh-c-open .ogenw-launcher-label,body.pmh-c-open .fb-btn{' +
      'opacity:0 !important;visibility:hidden !important;pointer-events:none !important}}' +
      '@media(prefers-reduced-motion:reduce){#pmh-cookies .pmh-c-box{transition:none;transform:none;opacity:1}' +
      '#pmh-cookies .pmh-c-btn:hover{transform:none}}';
    document.head.appendChild(css);
  }

  function close() {
    if (!wrap) return;
    var w = wrap; wrap = null;
    w.classList.remove('on');
    document.body.classList.remove('pmh-c-open');
    setTimeout(function () { if (w.parentNode) w.remove(); }, 500);
  }

  function build(focusFirst) {
    if (wrap) { // כבר פתוח — רק להחזיר את המיקוד
      if (focusFirst) { var b = wrap.querySelector('.pmh-c-ok'); if (b) b.focus(); }
      return;
    }
    injectCSS();

    wrap = document.createElement('div');
    wrap.id = 'pmh-cookies';
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', 'בחירת הסכמה לשימוש בעוגיות');
    wrap.innerHTML =
      '<div class="pmh-c-box">' +
        '<svg class="pmh-c-ico" width="26" height="26" viewBox="0 0 24 24" fill="none" ' +
          'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M12 2.5a9.5 9.5 0 1 0 9.5 9.5 4 4 0 0 1-5-5 3.6 3.6 0 0 1-4.5-4.5Z"/>' +
          '<circle cx="9" cy="10" r="1"/><circle cx="14" cy="14.5" r="1"/><circle cx="8.5" cy="15.5" r="1"/>' +
        '</svg>' +
        '<div class="pmh-c-txt">' +
          '<b>מדידת שימוש — רק באישורך</b> — האתר יכול למדוד שימוש אנונימי, ' +
          'כדי לדעת אילו תכנים מועילים ולשפר אותם. איננו אוספים מידע מזהה. ' +
          'בלי אישור לא תתבצע מדידה ולא ייטענו עוגיות מדידה.' +
          '<div class="pmh-c-more">באישור נטען Google Analytics, ששומר מזהה ביקור אנונימי ' +
          '(אילו עמודים נצפו וכמה זמן). אין שמירה של שם, טלפון, דוא״ל או כל פרט מזהה אחר, ' +
          'ואין העברת מידע לגורמים מסחריים. ' +
          'בדחייה לא נטען דבר, ונשמרת אצלך רק העובדה שבחרת לדחות — כדי לא לשאול שוב. ' +
          'אפשר לשנות את הבחירה בכל רגע, וכן למחוק את העוגיות דרך הגדרות הדפדפן.</div>' +
        '</div>' +
        '<div class="pmh-c-act">' +
          '<button type="button" class="pmh-c-link">פרטים</button>' +
          '<button type="button" class="pmh-c-btn pmh-c-no">דחייה</button>' +
          '<button type="button" class="pmh-c-btn pmh-c-ok">אישור</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    document.body.classList.add('pmh-c-open');

    var box = wrap;
    box.querySelector('.pmh-c-link').addEventListener('click', function () {
      var open = box.classList.toggle('open');
      this.textContent = open ? 'סגירת הפרטים' : 'פרטים';
    });
    box.querySelector('.pmh-c-ok').addEventListener('click', function () {
      grant(); close();
    });
    box.querySelector('.pmh-c-no').addEventListener('click', function () {
      deny(); close();
    });

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (box.parentNode) box.classList.add('on');
        if (focusFirst) { var b = box.querySelector('.pmh-c-ok'); if (b) b.focus(); }
      });
    });
  }

  function whenReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  // ---------- ממשק ציבורי לשינוי הבחירה בדיעבד ----------
  window.pmhConsent = {
    get: readChoice,
    grant: function () { grant(); close(); },
    deny:  function () { deny();  close(); },
    open:  function () { whenReady(function () { build(true); }); },
    reset: function () {
      clearChoice();
      gtag('consent', 'update', { analytics_storage: 'denied' });
      whenReady(function () { build(true); });
    }
  };

  // כפתור/קישור בעמוד הפרטיות: <button data-pmh-consent-open>הגדרות עוגיות</button>
  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest && ev.target.closest('[data-pmh-consent-open]');
    if (!el) return;
    ev.preventDefault();
    window.pmhConsent.open();
  });

  // ---------- אירועי מדידה (T88) — חמישה שאומרים איפה התוכן חסר ----------
  /* search / search_no_results — נשלחים מ-search.js ומעמוד החיפוש.
     resource_open — פתיחת מסמך (PDF, דרייב, קובץ להורדה).
     ogen_ask / ogen_unanswered — שאלה לעוגן, ושאלה שעוגן לא מצא לה תשובה במקורות.
     נשלח רק אחרי הסכמה. מספרים ארוכים (טלפון, ת״ז) מוסרים מהטקסט לפני השליחה. */
  function scrub(t) {
    return String(t || '').replace(/\d[\d\s.\/\-]{5,}\d/g, '#').slice(0, 120);
  }
  // עמוד מאחורי שער (auth.js data-space) — לא שולחים טקסט חופשי כלל, רק ספירות.
  // נבדק בזמן השליחה ולא בטעינת הסקריפט: pmhTrack רץ על פעולת משתמש, כש-DOM
  // כבר מלא, ולכן זה עובד גם כש-analytics.js נטען לפני תגית auth.js בעמוד.
  function isGated() { return !!document.querySelector('script[src*="auth.js"][data-space]'); }
  var FREETEXT = { search_term: 1, question: 1, resource_title: 1, resource_url: 1 };
  window.pmhTrack = function (name, params) {
    if (readChoice() !== 'granted' || !measurableHost()) return;
    var gated = isGated();
    var p = {};
    for (var k in (params || {})) if (Object.prototype.hasOwnProperty.call(params, k)) {
      if (gated && FREETEXT[k]) continue; // לא לחשוף תוכן חופשי מעמוד מוגן
      p[k] = typeof params[k] === 'string' ? scrub(params[k]) : params[k];
    }
    p.page_path = location.pathname;
    gtag('event', name, p);
  };

  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    var isDoc = /\.(pdf|docx?|xlsx?|pptx?|ics)(\?|#|$)/i.test(h) || /^docs\//i.test(h) ||
      /drive\.google|docs\.google/i.test(h) || a.hasAttribute('download');
    if (!isDoc) return;
    window.pmhTrack('resource_open', { resource_url: h, resource_title: (a.textContent || '').trim().slice(0, 80) });
  }, true);

  /* הווידג׳ט של עוגן חי ברפו אחר ולא משדר אירועים — מאזינים להודעות שנוספות לחלון השיחה */
  function watchOgen() {
    if (!window.MutationObserver) return;
    var lastQ = '';
    function onMsg(node) {
      if (!node || node.nodeType !== 1 || !node.classList) return;
      var txt = (node.textContent || '').trim();
      if (node.classList.contains('ogenw-msg-user')) {
        lastQ = txt;
        window.pmhTrack('ogen_ask', { question: txt });
      } else if (node.classList.contains('ogenw-msg-bot') && !node.classList.contains('ogenw-typing') &&
        (txt.indexOf('לא מצאתי לזה תשובה') === 0 || txt.indexOf('משהו השתבש') === 0)) {
        window.pmhTrack('ogen_unanswered', { question: lastQ, reason: txt.indexOf('משהו השתבש') === 0 ? 'error' : 'no_source' });
      }
    }
    var attached = null;
    function attach() {
      var body = document.querySelector('.ogenw-body');
      if (!body || body === attached) return;
      attached = body;
      new MutationObserver(function (muts) {
        muts.forEach(function (m) { [].forEach.call(m.addedNodes, onMsg); });
      }).observe(body, { childList: true });
    }
    attach();
    if (!attached) new MutationObserver(function () { attach(); }).observe(document.body, { childList: true, subtree: true });
  }
  whenReady(watchOgen);

  // ---------- הפעלה ----------
  var choice = readChoice();
  if (choice === 'granted') {
    gtag('consent', 'update', { analytics_storage: 'granted' });
    loadGA();
  } else if (choice === 'denied') {
    // מכבדים את הדחייה — לא טוענים דבר ולא מציגים את הבאנר שוב
  } else {
    // אין בחירה עדיין (כולל מי שראה רק את ההודעה הישנה "הבנתי") — שואלים.
    // המתנה קצרה — שהבאנר לא יתחרה באנימציות הכניסה של העמוד
    whenReady(function () { setTimeout(function () { build(false); }, 700); });
  }
})();
