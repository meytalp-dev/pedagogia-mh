/* ועדה מלווה — המצגת (4.11.26). מקור אחד לשקפים ושני פלטים:
   VAADA_DECK.collect(o)  → { slides, missing }: מצגת האב, כל מה שמולא.
   VAADA_DECK.agenda(o)   → { slides, missing }: השקפים הנבחרים לפי סדר היום: הצלחות, נתונים, תחנות, היוועצות, סיכום.
   VAADA_DECK.toHtml(slide, meta) → שקף להצגה דיגיטלית, בעיצוב של מעגל (סגול וזהב).
   VAADA_DECK.toPptx(o)   → קובץ PowerPoint בעיצוב של שנה שעברה (deck/*.png, גופן David). מ-7.11.26 אין לו כפתור
   בממשק (מיטל: רק הצגה דיגיטלית); נשאר כאן ובבדיקות למקרה שיחזור.
   תחום שלא מולא לא מקבל שקף. אין כאן שמות תלמידים, כי הם לא נשמרים במערכת.
   כל ערך נקרא דרך VAADA_PREFILL.deckValue: מה שנשמר גובר. נתון מוכן בלי שורת שנה נכנס רק אחרי אישור בית הספר.
   בגרף ערך חסר הוא null ולא 0: אפס אמיתי מקבל תווית, ערך חסר לא מצויר. */
var VAADA_DECK = (function () {
  'use strict';

  var FONT = 'David';
  var C = { blue: '3088C9', green: '359937', red: 'EB5859', purple: '9481BB', gold: 'A2752C', ink: '1A1A1A', muted: '595959', line: '8C8C8C', dark: '156082' };
  var TINT = { '3088C9': 'A6CAEC', '359937': 'B4E5A2', 'EB5859': 'FBD5D1', '9481BB': 'DDD3EC', '156082': 'A6CAEC' };
  var SEC_COLOR = { dualit: C.green, gmar: C.green, chanichut: C.green, taasuka: C.green, mgamot: C.green, hatmada: C.purple, chevrati: C.red, yeutz: C.purple, shiluv: C.purple, aklim: C.purple, rigshi: C.purple, sal: C.gold };
  /* ממוצעי התמדה (מיטל, 11.12.26): ארצי, רשת ומגזר (יהודי / חרדי / ערבי, לפי מגזר בפריסת הפיקוח; מיטל אישרה את החלוקה).
     סכום המסיימים חלקי סכום המתחילים בכל מחזור, מ-oz6r1 (Metrics.js). בלי 42925, 64101, 64103 — אין להם נתוני התמדה.
     AVG: nat / net:<רשת> / sec:<מגזר> → [מחזור תשפ"ג, מחזור תשפ"ד], כל אחד [שיעור, מספר בתי ספר]. SCH: סמל → [רשת, מגזר].
     נוצר ב-רויטל\vaada-gas\data\pavg-gen.cjs (לא לערוך ידנית; להריץ שוב כש-Metrics.js מתעדכן). רשת עם בית ספר אחד לא נכנסת — מוצג "—" */
  var PAVG = {"AVG":{"nat":[[0.703,55],[0.677,61]],"net:סכנין":[[0.758,14],[0.777,15]],"sec:ערבי":[[0.734,20],[0.718,24]],"net:עמל":[[0.732,10],[0.673,10]],"net:אורט":[[0.757,7],[0.745,7]],"net:עתיד":[[0.654,12],[0.604,16]],"sec:יהודי":[[0.723,26],[0.695,27]],"sec:חרדי":[[0.495,9],[0.466,10]],"net:דרור":[[0.614,5],[0.638,6]]},"GAVG":{"nat":[-0.068,61],"net:סכנין":[-0.065,15],"sec:ערבי":[-0.125,24],"net:עמל":[-0.175,10],"net:אורט":[-0.056,7],"net:עתיד":[-0.052,16],"sec:יהודי":[-0.031,27],"sec:חרדי":[0.032,10],"net:דרור":[0.001,6]},"SCH":{"42919":["עתיד","יהודי"],"42924":["עתיד","חרדי"],"42925":["עתיד","חרדי"],"43403":["דרור","יהודי"],"44008":["עמל","יהודי"],"44011":["עמל","ערבי"],"44050":["עמל","יהודי"],"45001":["אורט","יהודי"],"45002":["אורט","יהודי"],"45005":["אורט","יהודי"],"45007":["אורט","יהודי"],"46101":["נחלים","חרדי"],"51511":["רימונים","יהודי"],"52901":["עתיד","יהודי"],"52909":["עתיד","ערבי"],"52916":["עתיד","ערבי"],"52918":["עתיד","ערבי"],"52919":["עתיד","יהודי"],"52920":["עתיד","יהודי"],"52921":["עתיד","יהודי"],"52922":["עתיד","ערבי"],"52923":["עתיד","חרדי"],"53403":["דרור","יהודי"],"53405":["דרור","יהודי"],"54008":["עמל","ערבי"],"54009":["עמל","חרדי"],"54017":["עמל","יהודי"],"54021":["עמל","יהודי"],"54040":["עמל","יהודי"],"54100":["סכנין","ערבי"],"54101":["סכנין","ערבי"],"54102":["סכנין","ערבי"],"54105":["סכנין","ערבי"],"54106":["סכנין","ערבי"],"54107":["סכנין","ערבי"],"54108":["סכנין","ערבי"],"54109":["סכנין","ערבי"],"54112":["סכנין","ערבי"],"54113":["סכנין","ערבי"],"55003":["אורט","ערבי"],"55400":["ישיבת חנוך לנער","חרדי"],"55501":["כפר זיתים","חרדי"],"55621":["בית אל","יהודי"],"58801":["טל חרמון","חרדי"],"61902":["בית שולמית","חרדי"],"62903":["עתיד","חרדי"],"63401":["דרור","יהודי"],"64001":["עמל","יהודי"],"64100":["סכנין","ערבי"],"64101":["סכנין","ערבי"],"64102":["סכנין","ערבי"],"64103":["סכנין","ערבי"],"65007":["אורט","יהודי"],"65079":["אורט","יהודי"],"82918":["עתיד","יהודי"],"82921":["עתיד","יהודי"],"82922":["עתיד","חרדי"],"82923":["עתיד","יהודי"],"83424":["דרור","יהודי"],"83425":["דרור","ערבי"],"84003":["עמל","ערבי"],"84101":["סכנין","ערבי"],"84102":["סכנין","ערבי"],"84104":["סכנין","ערבי"]}};

  function txt(v) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/\r/g, '').trim(); }
  function filled(v) {
    if (v == null) return false;
    if (typeof v === 'string') return !!v.trim();
    if (Array.isArray(v)) return v.some(filled);
    if (typeof v === 'object') return Object.keys(v).some(function (k) { return filled(v[k]); });
    return true;
  }
  function numOf(v) { var n = parseFloat(txt(v)); return isNaN(n) ? null : n; }
  function dmy(d) { return d ? String(d).slice(0, 10).split('-').reverse().join('.') : ''; }
  function pct(a, b) { return a != null && b > 0 ? Math.round(a / b * 100) : null; }
  function series(labels, rows, idx, name) {
    return { name: name, labels: labels, values: rows.map(function (r) { return numOf(r[idx]); }) };
  }
  function fieldOf(sec, k) { return sec.fields.filter(function (x) { return x.k === k; })[0]; }
  /* יש בשדה נתון בפועל. שם מגמה לבד הוא רק מילוי מראש של השורה */
  function hasValue(f, value) {
    if (f.t === 'file') return false;
    if (f.prefill !== 'megamotName') return filled(value);
    return (value || []).some(function (r) {
      return f.t === 'repeat'
        ? f.fields.some(function (x) { return x.k !== 'name' && filled(r[x.k]); })
        : filled((r || []).slice(1));
    });
  }

  /* ===== איסוף: שקף = כותרת, צבע, תחום ורשימת בלוקים (טבלה / גרף / תמונה) ===== */
  /* edit: לאן "עריכה" בהצגה מובילה (מזהה תחום, 'prep' או 'recs'). kick: השורה הקטנה מעל הכותרת */
  function Slide(title, color, sec) { this.title = title; this.color = color || C.blue; this.sec = sec || ''; this.edit = sec || ''; this.kick = ''; this.blocks = []; }
  Slide.prototype.table = function (colW, head, rows, opts) {
    this.blocks.push({ type: 'table', colW: colW, head: head, rows: rows.map(function (r) { return r.map(txt); }), opts: opts || {} });
    return this;
  };
  /* סדרה או קטגוריה בלי אף ערך לא נכנסות. הצבע והמקרא נשארים של הסדרה המקורית */
  Slide.prototype.chart = function (ser, opts, h) {
    var palette = (opts && opts.colors) || (ser.length === 1 ? [C.blue] : [C.blue, C.green, C.purple, C.red, 'EEAC34']);
    var keep = ser.map(function (d, i) { return i; }).filter(function (i) { return ser[i].values.some(function (x) { return x != null; }); });
    if (!keep.length) return this;
    var cats = ser[0].labels.map(function (l, c) { return c; }).filter(function (c) { return keep.some(function (i) { return ser[i].values[c] != null; }); });
    this.blocks.push({
      type: 'chart', h: h || 2.6,
      series: keep.map(function (i) {
        return { name: ser[i].name, labels: cats.map(function (c) { return ser[i].labels[c]; }), values: cats.map(function (c) { return ser[i].values[c]; }) };
      }),
      opts: Object.assign({}, opts, { colors: keep.map(function (i) { return palette[i % palette.length]; }), legend: ser.length > 1 })
    });
    return this;
  };
  Slide.prototype.image = function (im) { this.blocks.push({ type: 'image', im: im }); return this; };
  /* בלוקים חזותיים להצגה (7.12.26): כרטיס יעד, אזורי מגמה, עוגנים, מספרים, צמד.
     alt = אותו תוכן כטבלאות, בשביל PowerPoint */
  Slide.prototype.vis = function (b, alt) { b.alt = alt || []; this.blocks.push(b); return this; };
  function tb(colW, head, rows, opts) { return { type: 'table', colW: colW, head: head, rows: rows.map(function (r) { return r.map(txt); }), opts: opts || {} }; }
  /* יעד מתוכנית עבודה: היעד בגדול, הפעולות ברשימה, המשאבים כתגיות, המדדים בפס "איך נדע שהצלחנו" */
  function goalBlock(g, n, heads) {
    var rows = (g.rows || []).filter(filled);
    function colOf(i) { return rows.map(function (r) { return txt(r[i]); }).filter(Boolean); }
    return { type: 'goal', n: n, title: txt(g.g), acts: colOf(0), res: colOf(1), meas: colOf(2), heads: heads };
  }
  function goalAlt(g, label, heads) {
    var rows = (g.rows || []).filter(filled);
    return [tb([1, 1, 1], heads, rows.length ? rows : [['', '', '']], { heading: label + ': ' + txt(g.g) })];
  }
  Slide.prototype.set = function (o) { for (var k in o) this[k] = o[k]; return this; };

  function collect(o) {
    var V = o.V, v = V.v, images = o.images || [], slides = [], missing = [];
    /* השינויים של 11.12.26 (צבעים, ממוצעים, חסרים, אתגר מודגש) — רק בוועדות מכאן והלאה; ועדה שהתקיימה נשארת כמו שהייתה */
    var NEWD = isNewDeck(v);
    var domName = {};
    (o.doms || []).forEach(function (d) { domName[d[0]] = d[1]; });
    function S(title, color, sec) {
      var s = new Slide(title, color, sec), def = sec && o.sectionOf ? o.sectionOf(sec) : null;
      /* "כללי" לא אומר כלום בשקף: בתחומים הכלליים כותרת-העל היא הקבוצה ("נתוני בית הספר", "כיוון השנה"), כמו בשקפי הנתונים (13.12.26) */
      if (def && def.dom === 'general' && def.g) s.kick = def.g;
      else if (def && domName[def.dom]) s.kick = domName[def.dom];
      slides.push(s); return s;
    }
    function val(sec, f) { return VAADA_PREFILL.deckValue(V, sec.id, f); }

    function tableRows(f, value) {
      var out = [];
      if (f.rows) f.rows.forEach(function (l, i) {
        var r = (value && value[i]) || [];
        if (filled(r)) out.push([l].concat(f.cols.map(function (c, j) { return txt(r[j]); })));
      });
      else (value || []).forEach(function (r) { if (filled(r)) out.push(f.cols.map(function (c, j) { return txt(r[j]); })); });
      return out;
    }
    function addFormTable(sl, f, value, opts) {
      var rows = tableRows(f, value);
      /* sum: בלי שורות שיש בהן רק שם מגמה, ובסוף שורת "סך הכל" מחושבת (מיטל, 22.12.26) */
      if (f.sum) {
        rows = rows.filter(function (r) { return r.slice(1).some(function (x) { return x !== ''; }); });
        if (rows.length) rows.push(f.cols.map(function (c, j) {
          if (j === 0) return 'סך הכל';
          var s = 0, any = false;
          rows.forEach(function (r) { var n = numOf(r[j]); if (n != null) { s += n; any = true; } });
          return any ? String(Math.round(s * 100) / 100) : '';
        }));
      }
      if (!rows.length) return false;
      var head = (f.rows ? [''] : []).concat(f.cols.map(function (c) { return c.l; }));
      var cw = opts && opts.colW ? opts.colW : head.map(function (h, i) { return f.rows && i === 0 ? 1.5 : 1; });
      sl.table(cw, head, rows, Object.assign({ heading: f.l, labelFirst: !!f.rows, fs: head.length > 5 ? 13 : undefined }, opts || {}));
      return true;
    }
    function addPlan(sl, p) {
      if (!filled(p)) return;
      var kv = [];
      if (txt(p.pride)) kv.push(['הגאווה הבית ספרית שלנו בתחום', txt(p.pride)]);
      if (txt(p.chal)) kv.push(['אתגרים מרכזיים', txt(p.chal)]);
      /* האתגרים מובלטים: מהם נגזרים היעדים והפעולות (מיטל, 11.12.26). pair: הגאווה, ואחריה האתגר בהדגשה */
      if (kv.length && !NEWD) sl.table([3, 9], null, kv, { labelFirst: true });
      else if (kv.length) sl.vis({ type: 'pair', items: kv.map(function (r) { return [r[0], r[1], r[0] === 'אתגרים מרכזיים' ? 'ch' : 'pr']; }) }, [tb([3, 9], null, kv, { labelFirst: true })]);
      var heads = ['פעולות מרכזיות', 'משאבים / תכניות / מענים / יוזמות', 'מדדי הצלחה (איך נדע שהשגנו את היעד)'];
      (p.goals || []).forEach(function (g, i) {
        if (!filled(g)) return;
        sl.vis(goalBlock(g, 'יעד ' + (i + 1), ['פעולות מרכזיות', 'משאבים ותוכניות', 'איך נדע שהצלחנו']), goalAlt(g, 'יעד מרכזי ' + (i + 1), heads));
      });
    }

    /* פתיחה */
    var cover = S('', C.gold, '');
    cover.cover = { year: v.year, school: txt(v.school), date: dmy(v.date), rec: txt(v.recName) };

    /* סיכום מהוועדה הקודמת (השם מ-7.12.26, קודם "מה סיכמנו"). בוועדות החדשות אחרי שקף הסיפור הבית ספרי, ולא מיד אחרי הפתיחה (מיטל, 22.12.26) */
    function prevSlides() {
    var prev = (V.prev && V.prev.tasks) || [];
    var prevDone = prev.filter(function (t) { return t.draft !== 'כן' || t.refStatus; });
    if (prevDone.length) {
      S('סיכום מהוועדה הקודמת').set({ kick: txt(V.prev.label) || 'הוועדה הקודמת' }).table([5, 1.5, 4.2, 1.1], ['משימה', 'סטטוס', 'מה למדנו', 'ממשיכים'],
        prevDone.map(function (t) { return [t.text + (t.owner ? ' (' + t.owner + ')' : ''), t.refStatus, t.refNote, t.refCont]; }));
    }
    var prevGaps = ((V.prev && V.prev.recs) || []).filter(function (r) { return r.ref; });
    if (prevGaps.length) S('הפערים שזוהו ב' + V.prev.label).set({ kick: 'הוועדה הקודמת' }).table([6, 6], ['פער', 'מה קרה'], prevGaps.map(function (r) { return [r.text, r.ref]; }));
    }
    if (!NEWD) prevSlides();

    /* תמונות שהועלו לתחום ("תמונות לשקפים"): שקף לכל תמונה, אחרי התחום */
    function imgSlides(sec) {
      var list = images.filter(function (i) { return i.sec === sec.id && i.field === 'img'; });
      /* בוועדות החדשות: עד 4 תמונות בשקף, בלי שם הקובץ בכותרת (מיטל, 20.12.26: 19 תמונות = 19 שקפים, וכותרות כמו "f15e137a-...") */
      if (NEWD) {
        for (var k = 0; k < list.length; k += 4) {
          var ps = S(sec.title + ' · תמונות' + (list.length > 4 ? ' (' + (k / 4 + 1) + ')' : ''), SEC_COLOR[sec.id] || C.blue, sec.id);
          list.slice(k, k + 4).forEach(function (im) { ps.image(im); });
        }
        return;
      }
      list.forEach(function (im) {
        S(sec.title + ' · ' + txt(im.name).replace(/\.[a-z0-9]+$/i, ''), SEC_COLOR[sec.id] || C.blue, sec.id).image(im);
      });
    }
    /* "שקפים שלנו": כל פריט = שקף. own=true מסמן את מה שנכנס גם לשקפים הנבחרים */
    function ownSlides(sec) {
      var f = fieldOf(sec, 'list');
      (val(sec, f) || []).filter(function (it) { return txt(it.name) || txt(it.body); }).forEach(function (it) {
        var s = S(txt(it.name) || 'שקף של בית הספר', C.gold, sec.id).set({ kick: 'שקפים שלנו', own: txt(it.sel) === 'כן' });
        if (txt(it.body)) s.table([12], null, [[txt(it.body)]]);
      });
    }
    /* סל התוכניות (מיטל, 24.12.26): במצגת האב בלבד. שקפים לכל רכיב, רק אחרי שהמנהל.ת התחיל.ה לסמן; לפני כן שקף אחד שאומר שטרם סומן.
       החלוקה לשקפים כאן ולא ב-paginate, כי צבעי התאים (mk) נקבעים לפי מספר השורה בשקף */
    function salSlides(sec) {
      var rows = VAADA.salList((V.tuva || {}).salForm || null, V.sal, val(sec, sec.fields[0])), any = rows.some(function (r) { return r.dn || r.go || r.ni != null; });
      if (!any) {
        if (rows.length && v.status !== 'closed') S(sec.title, SEC_COLOR.sal, sec.id).set({ empty: true, kick: sec.g }).table([12], null, [['התוכניות טרם סומנו · ממלא.ת: ' + sec.who]]);
        return;
      }
      var colW = [5, 1.5, 1.4, 1.4, 1.4, 1.5], head = ['תוכנית', 'שכבות', 'עלות', 'ביצוע', 'הצלחה', VAADA.SAL_MARKS[2][1]], none = 'טרם סומן';
      VAADA.SAL_COMP.forEach(function (c) {
        var list = rows.filter(function (r) { return r.k === c[0]; }), pages = [[]], left = PAGE_LINES - 1.4;
        list.forEach(function (r) {
          var cells = [r.n, r.g, r.c == null ? '' : Math.round(r.c).toLocaleString('en-US') + ' ₪', VAADA.salText('dn', r.dn) || none, r.dn === 'y' ? VAADA.salText('ok', r.ok) || none : '—', VAADA.salText('go', r.go) || none];
          var L = rowLines({ colW: colW, opts: { fs: 14 } }, cells) + 0.3;
          if (L > left && pages[pages.length - 1].length) { pages.push([]); left = PAGE_LINES - 1.4; }
          left -= L;
          pages[pages.length - 1].push({ r: r, cells: cells });
        });
        if (list.length) pages.forEach(function (pg, i) {
          var mk = {};
          pg.forEach(function (x, ri) {
            if (x.r.dn === 'y' || x.r.dn === 'p') mk[ri + ',3'] = 'good'; else if (x.r.dn === 'n') mk[ri + ',3'] = 'bad';
            if (x.r.ok) mk[ri + ',4'] = x.r.ok === 'y' ? 'good' : 'bad';
            if (x.r.go === 'y') mk[ri + ',5'] = 'good';
          });
          S(sec.title + ' · ' + c[1] + (pages.length > 1 ? ' (' + (i + 1) + ' מתוך ' + pages.length + ')' : ''), SEC_COLOR.sal, sec.id).set({ kick: sec.g })
            .table(colW, head, pg.map(function (x) { return x.cells; }), { fs: 14, mk: mk });
        });
      });
    }
    /* התחומים לפי סדר המצגת */
    function oneSec(sec) {
      /* קובץ ב"תמונות לשקפים" מקבל שקף משלו, ולא מחזיק לבד שקף ריק של התחום */
      var hasFile = (V.files || []).some(function (x) { return x.sec === sec.id && x.field !== 'img'; });
      if (sec.id === 'shkafim') return ownSlides(sec);
      if (sec.id === 'sal') return salSlides(sec);
      /* ציוני האקלים נכנסים רק כשקפים משלהם, לא כטבלה נוספת בשקף התחום */
      var scoresF = sec.id === 'aklim' ? fieldOf(sec, 'scores') : null;
      var aklimT = scoresF ? aklimSlides(val(sec, scoresF), scoresF, sec.id) : [];
      aklimT.forEach(function (s) { s.kick = domName[sec.dom] || ''; slides.push(s); });
      var has = sec.fields.some(function (f) { return f !== scoresF && hasValue(f, val(sec, f)); });
      /* נתוני התעסוקה של המשרד נכנסים גם כשבית הספר עוד לא מילא */
      var megOff = sec.id === 'taasuka' && V.rasmi && !(v && v.status === 'closed') ? V.rasmi : null;
      if (megOff && !megOff.noCh && !(megOff.meg || []).length) megOff = null;
      if (!has && !hasFile && !megOff) {
        /* תחום חובה ריק: שקף עם הודעה במצגת האב, כדי שהוועדה תראה שהוא קיים ולא מולא (מיטל, 22.11.26).
           empty=true: בשקפים הנבחרים הוא לא נכנס, שם יש שקף מרוכז "תחומים שטרם מולאו" */
        if (!sec.opt && !aklimT.length) {
          missing.push(sec.title);
          S(sec.title, SEC_COLOR[sec.id] || C.blue, sec.id).set({ empty: true })
            .table([12], null, [['התחום טרם מולא' + (sec.who ? ' · ממלא.ת: ' + sec.who : '')]]);
        }
        return;
      }
      var color = SEC_COLOR[sec.id] || C.blue, sl = S(sec.title, color, sec.id);
      function get(k) { var f = fieldOf(sec, k); return { f: f, v: f ? val(sec, f) : null }; }

      if (sec.id === 'netunim') {
        var st = get('students'), rows = tableRows(st.f, st.v);
        var numeric = rows.filter(function (r) { return numOf(r[1]) != null; });
        if (numeric.length >= 2) sl.chart([{ name: 'מספר תלמידים', labels: numeric.map(function (r) { return r[0]; }), values: numeric.map(function (r) { return numOf(r[1]); }) }], { title: 'מספר תלמידים (נובמבר)', half: true }, 3.0);
        else if (rows.length) addFormTable(sl, st.f, st.v);
        var kv = sec.fields.filter(function (f) { return f.t !== 'table'; }).map(function (f) { return [f.l, txt(val(sec, f))]; }).filter(function (r) { return r[1]; });
        if (!NEWD) { if (kv.length) sl.table([3, 9], null, kv, { labelFirst: true }); return; }
        /* מעוצב (מיטל, 11.12.26): תכנון תשפ"ז מאושר מול הלומדים בנובמבר תשפ"ז, והפער — ירוק מעל התכנון, אדום מתחת, בלי צבע כשדומה (עד 2%).
           התכנון: V.plan מהשרת (תכנון 22.10). נובמבר: מספר הלומדים בתשפ"ז מקובץ המדדים (oz6r1), ואם אין — מה שבית הספר הקליד */
        var plan = numOf(V.plan), nov = V.metrics && V.metrics.g && V.metrics.g[0] ? V.metrics.g[0] : numOf(((st.v || [])[st.f.rows.length - 1] || [])[0]);
        if (plan != null || nov != null) {
          var gapI = ['הפער', ''], tone = '';
          if (plan && nov != null) {
            var dd = nov - plan, rel = Math.abs(dd) / plan;
            tone = rel <= 0.02 ? '' : dd > 0 ? 'good' : 'bad';
            gapI = ['הפער מהתכנון', (dd > 0 ? '▲ ' : dd < 0 ? '▼ ' : '') + Math.abs(dd) + (dd ? ' (' + Math.round(rel * 100) + '%)' : ''), tone];
          }
          sl.vis({ type: 'stats', items: [['תכנון תשפ"ז מאושר', plan == null ? '' : String(plan)], ['לומדים בנובמבר תשפ"ז', nov == null ? '' : String(nov)], gapI] },
            [tb([4, 2], null, [['תכנון תשפ"ז מאושר', plan == null ? '' : String(plan)], ['לומדים בנובמבר תשפ"ז', nov == null ? '' : String(nov)], [gapI[0], gapI[1]]], { labelFirst: true })]);
        }
        if (kv.length) sl.vis({ type: 'stats', text: true, items: kv }, [tb([3, 9], null, kv, { labelFirst: true })]);
        return;
      }
      if (sec.id === 'koach' && NEWD) {
        /* כוח אדם (מיטל, 11.12.26): תפקיד בלי שם = "חסר" באדום; משתתף בהכשרה — כן בירוק, לא באדום. כל התפקידים מוצגים, גם החסרים */
        var stf = get('staff');
        if (hasValue(stf.f, stf.v)) addFormTable(sl, stf.f, stf.v, { colW: [4, 1] });
        var ro = get('roles'), rv = ro.v || [];
        if (hasValue(ro.f, rv)) {
          var rmk = {}, rrows = ro.f.rows.map(function (l, i) {
            var r = rv[i] || [], name = txt(r[0]), tr = txt(r[2]);
            if (!name) rmk[i + ',1'] = 'bad';
            if (tr === 'כן') rmk[i + ',3'] = 'good'; else if (tr === 'לא') rmk[i + ',3'] = 'bad';
            return [l, name || 'חסר'].concat(ro.f.cols.slice(1).map(function (c, j) { return txt(r[j + 1]); }));
          });
          /* בעלי התפקידים בשקף משלהם: שתי הטבלאות יחד הקטינו את השקף לחצי מגודל הכתב של שאר השקפים (13.12.26) */
          var rs = sl.blocks.length ? S(sl.title + ' · בעלי תפקידים', sl.color, sec.id) : sl;
          rs.table([1.6, 2, 1, 1.4, 0.9], [''].concat(ro.f.cols.map(function (c) { return c.l; })), rrows, { heading: ro.f.l, labelFirst: true, fs: 13, mk: rmk });
        }
        if (!sl.blocks.length) slides.splice(slides.indexOf(sl), 1);
        return;
      }
      if (sec.id === 'gmar') {
        var el = get('elig'), er = tableRows(el.f, el.v);
        /* בשנים שיש להן נתון רשמי, הערך כבר מוחלף ב-deckValue (prefill.js); כאן רק התווית (מיטל, 11.12.26) */
        var elOff = VAADA_PREFILL.official(V, sec.id, el.f);
        if (elOff) sl.src = el.f.rows.filter(function (l, i) { return elOff[i]; }).join(', ') + ': ' + VAADA_PREFILL.RASMI_LABEL;
        if (er.length) {
          /* אחוז זכאות = זכאים לתעודת מקצוע מתוך הבוגרים, מחושב (מיטל, 8.12.26) */
          sl.table([1.5, 1, 1, 1], [''].concat(el.f.cols.map(function (c) { return c.l; })).concat(['אחוז זכאות']),
            er.map(function (r) { var p = pct(numOf(r[2]), numOf(r[1])); return r.concat([p == null ? '' : p + '%']); }),
            { heading: el.f.l, labelFirst: true, fs: 14 });
          var ok = er.filter(function (r) { return r.slice(1, 3).some(function (x) { return numOf(x) != null; }); });
          if (ok.length >= 2) {
            var labs = ok.map(function (r) { return r[0]; });
            sl.chart([series(labs, ok, 1, 'מספר בוגרים'), series(labs, ok, 2, 'זכאים לתעודת מקצוע')], { title: 'בוגרים וזכאות לתעודת מקצוע לאורך השנים' }, 2.9);
          }
        }
        /* תכנון בשקף משלו: הכול בשקף אחד לא נכנס בלי גלילה (מיטל, 17.11.26) */
        var sl2 = er.length ? null : sl;
        /* הסיכום (בוגרים וזכאים לאורך השנים) נשאר ברצף; הפירוט — בגרות לפי מקצוע ותכנון — נפתח מכפתור (מיטל, 8.12.26).
           הבגרות ירדה ב-11.12 וחזרה ב-13.12.26 (מיטל), וגם במצגת הוועדה — כקישור משקף הגמר */
        function bsl() { return sl2 || (sl2 = S(sec.title + ' · בגרות ותכנון', color, sec.id).set({ aside: 'פירוט: בגרות ותכנון' })); }
        if (!er.length) sl.aside = 'פירוט: בגרות ותכנון';
        var bg = get('bagrut');
        if (txt(bg.v)) bsl().table([3, 9], null, [['זכאות לבגרות', txt(bg.v)]], { labelFirst: true });
        ['bsubj', 'trackm', 'tracks'].forEach(function (k) { var x = get(k); if (hasValue(x.f, x.v)) addFormTable(bsl(), x.f, x.v, { fs: 14 }); });
        return;
      }
      if (sec.id === 'taasuka') {
        /* קודם נתוני המשרד לתשפ"ו, לכל מגמה (י"א+י"ב יחד: המשרד לא מפרק לפי שכבה), ואחריהם שקף לכל שכבה
           ממה שבית הספר מילא (מיטל, 11.12.26). התאמת השמות לשורות הטופס לא חד-חד-ערכית, ולכן שני הבלוקים נפרדים */
        var usedT = false;
        if (megOff) {
          usedT = true;
          sl.title = sec.title + ' · תשפ"ו · נתוני המשרד';
          sl.src = VAADA_PREFILL.RASMI_LABEL;
          sl.megRasmi = true;
          if (megOff.noCh) sl.table([12], null, [['בית הספר לא בחניכות']]);
          else {
            sl.table([3.4, 1, 1, 1], ['מגמה', 'לומדים', 'מועסקים', '% מועסקים'], megOff.meg.map(function (m) { return [m[0], String(m[1]), String(m[2]), m[3] + '%']; }),
              { heading: 'תשפ"ו · ממוצע חודשי (אוקטובר–יוני) · י"א+י"ב יחד', labelFirst: true, fs: megOff.meg.length > 7 ? 12 : 14 });
          }
        }
        ['yod_a', 'yod_b'].forEach(function (k) {
          var x = get(k), rows = tableRows(x.f, x.v);
          if (!hasValue(x.f, x.v)) return;
          var tsl = usedT ? S(sec.title + ' · ' + x.f.l, color, sec.id) : sl;
          if (!usedT) sl.title = sec.title + ' · ' + x.f.l;
          usedT = true;
          addFormTable(tsl, x.f, x.v, { fs: 13, colW: [2.6, 1, 1, 1, 1, 1.3].slice(0, x.f.cols.length) });
          var good = rows.filter(function (r) { return numOf(r[1]) > 0 || numOf(r[3]) > 0; });
          if (good.length) {
            var L = good.map(function (r) { return r[0]; });
            tsl.chart([
              { name: 'תשפ"ו', labels: L, values: good.map(function (r) { return pct(numOf(r[2]), numOf(r[1])); }) },
              { name: 'תשפ"ז', labels: L, values: good.map(function (r) { return pct(numOf(r[4]), numOf(r[3])); }) }
            ], { title: 'אחוז המועסקים לפי מגמה · ' + x.f.l, percent: true, colors: [C.purple, C.green] }, 2.5);
          }
        });
        return;
      }
      if (sec.id === 'mgamot') {
        slides.pop();
        var list = get('list'), fs0 = sec.fields[0].fields;
        /* שקף מגמה בשלושה אזורים: המצב היום · מה עושים · האתגר (מיטל: "עמוס ולא מובן", 7.12.26).
           שם קצר לכל שדה, כי הכותרת של האזור כבר אומרת את ההקשר. מגמה ארוכה מתפצלת לשני שקפים */
        var SHORT = { teachers: 'מורים', workshop: 'הסדנה', employ: 'תעסוקה', certs: 'תעודות מקצוע', partners: 'עסק בית ספרי', collab: 'שיתופי פעולה', tours: 'סיורים', projects: 'פרויקטים', multi: 'ריבוי תעודות' };
        var NOW = ['teachers', 'workshop', 'employ', 'certs'], DO = ['partners', 'collab', 'tours', 'projects', 'multi'];
        (list.v || []).filter(function (it) { return fs0.some(function (x) { return x.k !== 'name' && txt(it[x.k]); }); }).forEach(function (it) {
          var name = txt(it.name) || 'מגמה';
          function items(keys) { return keys.filter(function (k) { return txt(it[k]); }).map(function (k) { return [SHORT[k], txt(it[k])]; }); }
          var now = items(NOW), act = items(DO), chal = txt(it.chal), lead = txt(it.lead);
          var alt = [tb([3, 9], null, fs0.filter(function (x) { return x.k !== 'name' && txt(it[x.k]); }).map(function (x) { return [x.l, txt(it[x.k])]; }), { labelFirst: true })];
          var len = now.concat(act).reduce(function (a, r) { return a + r[1].length; }, 0) + chal.length;
          var zNow = { t: 'המצב היום', items: now }, zDo = { t: 'מה עושים', items: act };
          if (len <= 1100 || !now.length || !act.length) {
            S('מקצוע ומגמה · ' + name, color, sec.id).vis({ type: 'zones', lead: lead, zones: [zNow, zDo].filter(function (z) { return z.items.length; }), chal: chal }, alt);
          } else {
            S('מקצוע ומגמה · ' + name + ' · המצב היום', color, sec.id).vis({ type: 'zones', lead: lead, zones: [zNow], chal: chal }, alt);
            S('מקצוע ומגמה · ' + name + ' · מה עושים', color, sec.id).vis({ type: 'zones', lead: lead, zones: [zDo], chal: '' }, []);
          }
        });
        return;
      }
      if (sec.id === 'chevrati') {
        /* ארבעה כרטיסי עוגן: בכל אחד ערך ← מיומנות ← פעולה. עוגן שסומן "מוקד השנה" מודגש.
           מעל: הגאווה והאתגר. תמונת עתיד בשקף משלה כמספרים גדולים (מיטל, 7.12.26) */
        var pr = txt(get('pride').v), ch = txt(get('chal').v), gr = get('grid'), gv = gr.v || [], fc = get('focus'), fv = fc.v || [];
        var pairAlt = [], pairs = [];
        if (pr) pairs.push(['הגאווה שלנו בתחום', pr]);
        if (ch) pairs.push(['האתגר המרכזי', ch]);
        if (pairs.length) { sl.vis({ type: 'pair', items: pairs.map(function (r) { return [r[0], r[1], r[0] === 'האתגר המרכזי' ? 'ch' : 'pr']; }) }, [tb([3, 9], null, pairs, { labelFirst: true })]); }
        /* המבנה החדש (מיטל, 11.12.26): 3 יעדים קבועים — כרטיס יעד עם הפעולות ו"איך נדע שהצלחנו"; ואחריהם 2 מיומנויות ופעולות */
        var g3 = get('goals3'), g3v = g3.v || [];
        if (g3.f && hasValue(g3.f, g3v)) {
          /* 13.12.26 (מיטל): בוועדות החדשות כל החינוך החברתי בשקף אחד — גאווה ואתגר, 3 היעדים, 2 המיומנויות ותמונת עתיד */
          var gsl3 = sl.blocks.length && !NEWD ? S(sec.title + ' · 3 היעדים', color, sec.id) : sl;
          g3.f.rows.forEach(function (l, i) {
            var r = g3v[i] || [];
            if (!txt(r[0]) && !txt(r[1])) return;
            gsl3.vis({ type: 'goal', n: 'יעד ' + (i + 1), title: l, acts: txt(r[0]) ? [txt(r[0])] : [], res: [], meas: txt(r[1]) ? [txt(r[1])] : [], heads: ['מה הפעולות', '', 'איך נדע שהצלחנו'] },
              [tb([1, 1], ['מה הפעולות', 'איך נדע שהצלחנו'], [[txt(r[0]), txt(r[1])]], { heading: 'יעד ' + (i + 1) + ': ' + l })]);
          });
        }
        var sk = get('skills');
        if (sk.f && hasValue(sk.f, sk.v)) addFormTable(g3.f && hasValue(g3.f, g3v) && !NEWD ? slides[slides.length - 1] : sl, sk.f, sk.v, { colW: [1, 3, 8] });
        if (gr.f && hasValue(gr.f, gv)) {
          /* שורות הטבלה בטופס: 0 מיומנויות, 1 ערכים, 2 פעולות. בכרטיס: ערך, מיומנות, פעולה */
          var ORDER = [[1, 'ערכים'], [0, 'מיומנויות'], [2, 'פעולות']];
          var pillars = gr.f.cols.map(function (c, j) {
            return { name: c.l, focus: txt((fv[j] || [])[0]) === 'כן', rows: ORDER.map(function (o) { return [o[1], txt((gv[o[0]] || [])[j])]; }).filter(function (r) { return r[1]; }) };
          }).filter(function (p) { return p.rows.length; });
          if (pillars.length) {
            var gsl = sl;   /* הגאווה והאתגר באותו שקף, מעל העוגנים */
            gsl.vis({ type: 'pillars', items: pillars }, [] );
            addFormTable({ table: function (cw, h, r, op) { gsl.blocks[gsl.blocks.length - 1].alt.push(tb(cw, h, r, op)); } }, gr.f, gv);
          }
        }
        /* תמונת עתיד בפורמט האחיד (מיטל, 22.12.26): מספר ואחוז מתוך בוגרי המחזור. לא מולא — הטבלה הקודמת, כמו קודם */
        var fu = get('future'), fr = tableRows(fu.f, fu.v), fuHead = fu.f ? fu.f.l : 'תמונת עתיד', fNote = '', fTiles = null;
        var fn = get('futN'), ft = get('fut'), fN = numOf(txt(fn.v));
        var ftr = ft.f ? tableRows(ft.f, ft.v).filter(function (r) { return numOf(r[1]) != null; }) : [];
        if (ftr.length) {
          /* בכרטיס: האחוז גדול, מספר התלמידים בכותרת ("המספרים מבלבלים", מיטל). בטבלה: שניהם */
          fuHead = 'תמונת עתיד';
          fTiles = ftr.map(function (r) { var n = numOf(r[1]); return fN ? [r[0] + ' · ' + n + ' בוגרים', Math.round(n / fN * 100) + '%'] : [r[0], String(n)]; });
          fr = ftr.map(function (r) { var n = numOf(r[1]); return [r[0], fN ? n + ' (' + Math.round(n / fN * 100) + '%)' : String(n)]; });
          if (fN) { fTiles.unshift(['בוגרי המחזור', String(fN)]); fr.unshift(['בוגרי המחזור', String(fN)]); }
          fNote = txt(get('futNote').v);
        }
        /* "לא רלוונטי" לא תופס כרטיס גדול בשקף (מיטל, 20.12.26) */
        if (NEWD) fr = fr.filter(function (r) { return !/^\s*(לא רלוונטי|לא רלבנטי|אין|-|—)?\s*$/.test(r[1] || ''); });
        if (fr.length) {
          var fsl = sl.blocks.length && !NEWD ? S(sec.title + ' · תמונת עתיד', color, sec.id) : sl;
          fsl.future = !NEWD;   /* במצגת הוועדה: עם הנתונים הרוחביים בהתחלה (מיטל, 11.12.26) */
          if (fsl === sl && !NEWD) sl.title = sec.title + ' · תמונת עתיד';
          fsl.vis({ type: 'stats', items: fTiles || fr.map(function (r) { return [r[0], r[1]]; }) }, [tb([3, 9], null, fr, { labelFirst: true, heading: fuHead })]);
          if (fNote) fsl.table([3, 9], null, [['תמונת עתיד: הערות', fNote]], { labelFirst: true });
        }
        if (!sl.blocks.length) slides.splice(slides.indexOf(sl), 1);
        return;
      }
      if (sec.id === 'hatmada') {
        var pl = get('plan'), dt = get('data'), dr = tableRows(dt.f, dt.v);
        addPlan(sl, pl.v);
        if (!sl.blocks.length) slides.pop();
        if (dr.length) {
          var sd = S('התמדה ונשירה · נתונים', color, sec.id);
          addFormTable(sd, dt.f, dt.v, { fs: 12, colW: [1, 1, 1.1, 1.1, 0.8, 1.6, 1.4, 2.4] });
          var G = dr.filter(function (r) { return numOf(r[5]) != null || numOf(r[6]) != null; });
          if (G.length) {
            var GL = G.map(function (r) { return r[0]; });
            sd.chart([series(GL, G, 5, 'נשירה גלויה'), series(GL, G, 6, 'נשירה סמויה')], { title: 'נשירה גלויה וסמויה לפי שכבה', colors: [C.purple, C.red] }, 2.8);
          }
        }
        return;
      }

      /* ברירת מחדל: השדות לפי הסדר */
      var pending = [];
      function flushKv() { if (pending.length) { sl.table([3, 9], null, pending, { labelFirst: true, labelFill: sec.id === 'sipur' ? 'C5E8F7' : null }); pending = []; } }
      sec.fields.forEach(function (f) {
        if (f === scoresF || f.k === 'diyun') return;
        var value = val(sec, f);
        if (f.t === 'text' || f.t === 'num' || f.t === 'area') { if (txt(value)) pending.push([f.l, txt(value)]); return; }
        flushKv();
        if (f.t === 'table') addFormTable(sl, f, value, f.k === 'jumps' ? { darkHead: true, colW: [1, 5, 3, 3] } : f.k === 'proud' ? { colW: [1, 11] } : {});
        else if (f.t === 'plan') addPlan(sl, value);
        else if (f.t === 'file') {
          var imgs = images.filter(function (i) { return i.sec === sec.id && i.field === f.k; });
          imgs.forEach(function (im) { S(sec.title + ' · ' + txt(im.name).replace(/\.[a-z0-9]+$/i, ''), color, sec.id).image(im); });
          var others = (V.files || []).filter(function (x) { return x.sec === sec.id && x.field === f.k && !imgs.some(function (i) { return i.id === x.id; }); });
          if (others.length) sl.table([3, 9], null, [['קבצים מצורפים במערכת', others.map(function (x) { return x.name; }).join('\n')]], { labelFirst: true });
        }
      });
      flushKv();
      if (!sl.blocks.length) slides.splice(slides.indexOf(sl), 1);
      /* נושא לדיון (מיטל, 11.12.26): שקף משלו. בשקפים הנבחרים הוא עובר לפני הסיכום (diyun=true) */
      var dyF = fieldOf(sec, 'diyun'), dyV = dyF ? txt(val(sec, dyF)) : '';
      if (dyV) S('נושא לדיון', C.gold, sec.id).set({ diyun: true }).table([12], null, [[dyV]]);
    }
    /* מדדי צמיחה והתמדה מהמנהל (V.metrics מהשרת, oz6r1). שקף לקריאה בלבד אחרי נתוני ביה"ס; sec=netunim כדי שייכנס גם לשקפים הנבחרים.
       יחס הצמיחה מוצג כערך מוחלט, כמו במערכת התכנון (מיטל: "המינוס בטעות"). 0 לומדים / 0 מתחילים = בית הספר עוד לא פעל, תא ריק (מיטל, 10.12.26) */
    function metricsSlide() {
      var M = V.metrics;
      if (!M || (!M.g && !M.p)) return;
      function n0(x) { return x == null || x === 0 ? '' : String(x); }
      function pc(x) { return x == null || x === '' ? '' : Math.round(Math.abs(Number(x)) * 100) + '%'; }
      var ms = S('מדדי צמיחה והתמדה', C.blue, 'netunim').set({ kick: 'נתוני בית הספר', edit: '' });
      if (M.g) {
        var g = M.g;
        /* צמיחה בירוק, ירידה באדום (מיטל, 11.12.26). הכיוון לפי הלומדים בתשפ"ז מול ממוצע 3 השנים, לא לפי הסימן שבקובץ */
        var gmk = {};
        if (NEWD && g[0] && g[4]) { gmk['0,4'] = gmk['0,6'] = g[0] >= g[4] ? 'good' : 'bad'; }
        ms.table([1.4, 1, 1, 1, 1, 1.4, 1.4], ['', 'תשפ"ד', 'תשפ"ה', 'תשפ"ו', 'תשפ"ז', 'ממוצע 3 שנים שקדמו', 'יחס צמיחה / יציבות'],
          [['מספר לומדים', n0(g[3]), n0(g[2]), n0(g[1]), n0(g[0]), n0(g[4]), g[4] ? pc(g[5]) : '']], { heading: 'מדד צמיחה / יציבות', labelFirst: true, fs: 14, mk: gmk });
        /* ממוצעי צמיחה להשוואה, כמו בהתמדה (מיטל, 16.12.26: "ממוצע"). בלי צבע, חץ קטן: ▲ בית הספר מעל הממוצע, ▼ מתחת (מיטל, 22.12.26).
           כאן במילים (עלייה/ירידה) ולא בסימן, כי בטבלה שמעל היחס מוצג בערך מוחלט */
        if (NEWD && g[4] && g[5] != null && g[5] !== '') {
          var gwho = PAVG.SCH[String(v.semel)] || [txt(V.school && V.school.network), ''];
          var gs = Number(g[5]), cmk = {};
          var gw = function (x) { var n = Math.round(Math.abs(x) * 100); return n === 0 ? 'יציב (0%)' : (x > 0 ? 'עלייה ' : 'ירידה ') + n + '%'; };
          var gav = function (key, ci) {
            var a = PAVG.GAVG && PAVG.GAVG[key]; if (!(a && a[1] > 1)) return '—';
            var d = Math.round((gs - a[0]) * 100);
            if (d > 0) cmk['0,' + ci] = 'up'; else if (d < 0) cmk['0,' + ci] = 'down';
            return gw(a[0]);
          };
          ms.table([2.2, 1.2, 1.2, 1.2, 1.2], ['', 'בית הספר', 'ממוצע ארצי', 'ממוצע רשת' + (gwho[0] ? ' ' + gwho[0] + ' (בתי הספר המקצועיים)' : ''), 'ממוצע מגזר' + (gwho[1] ? ' ' + gwho[1] : '')],
            [['תשפ"ז מול ממוצע 3 השנים שקדמו', gw(gs), gav('nat', 2), gav('net:' + gwho[0], 3), gav('sec:' + gwho[1], 4)]], { heading: 'צמיחה / יציבות מול הממוצע', labelFirst: true, fs: 13, mk: cmk });
        }
      }
      if (M.p) {
        var p = M.p, rows = [];
        /* ממוצעים להשוואה (מיטל, 11.12.26). רשת עם בית ספר אחד — בלי ממוצע רשת (זה בית הספר עצמו) */
        var who = PAVG.SCH[String(v.semel)] || [txt(V.school && V.school.network), ''];
        /* כל ממוצע: האחוז וחץ קטן — ▲ בית הספר מעליו, ▼ מתחתיו. בלי צבע (מיטל, 22.12.26) ובלי הפער בנקודות (21.12.26: "המספרים מבלבלים") */
        var pmk = {};
        function av(key, c, r, ri, ci) {
          var a = PAVG.AVG[key]; if (!(a && a[c] && a[c][1] > 1)) return '—';
          var d = Math.round((Number(r) - a[c][0]) * 100);
          if (d > 0) pmk[ri + ',' + ci] = 'up'; else if (d < 0) pmk[ri + ',' + ci] = 'down';
          return pc(a[c][0]);
        }
        function prow(label, s, f, r, c) { var x = [label, String(s), String(f), pc(r)], ri = rows.length; return NEWD ? x.concat([av('nat', c, r, ri, 4), av('net:' + who[0], c, r, ri, 5), av('sec:' + who[1], c, r, ri, 6)]) : x; }
        if (p[0]) rows.push(prow('מחזור תשפ"ג (מסיימים תשפ"ה)', p[0], p[1], p[2], 0));
        if (p[3]) rows.push(prow('מחזור תשפ"ד (מסיימים תשפ"ו)', p[3], p[4], p[5], 1));
        if (rows.length) {
          if (NEWD) ms.table([2.2, 1, 1, 1, 1, 1.2, 1.2], ['', 'מספר מתחילים', 'מספר מסיימים', 'שיעור התמדה', 'ממוצע ארצי', 'ממוצע רשת' + (who[0] ? ' ' + who[0] + ' (בתי הספר המקצועיים)' : ''), 'ממוצע מגזר' + (who[1] ? ' ' + who[1] : '')], rows, { heading: 'מדד התמדה', labelFirst: true, fs: 13, mk: pmk });
          else ms.table([2.2, 1, 1, 1], ['', 'מספר מתחילים', 'מספר מסיימים', 'שיעור התמדה'], rows, { heading: 'מדד התמדה', labelFirst: true, fs: 14 });
          /* בית ספר צומח עם מחזור אחד: בקובץ היחס הוא ממוצע עם שנה ריקה, ולכן לא מוצג (מיטל, 10.12.26) */
          if (rows.length === 2) ms.table([3, 9], null, [['יחס התמדה', pc(p[6])]], { labelFirst: true });
        }
      }
      if (!ms.blocks.length) slides.pop();
    }
    /* חניכות וגמר לאורך השנים מנתוני המשרד (V.rasmi, Rasmi.js). אחרי המדדים, sec=netunim כדי שייכנס גם לשקפים הנבחרים.
       תא בלי נתון = "—". בית ספר שלא בחניכות: "לא בחניכות". הגרף בשקף משלו, כמו אקלים לאורך השנים (מיטל, 11.12.26) */
    var YH = { 5782: 'תשפ"ב', 5783: 'תשפ"ג', 5784: 'תשפ"ד', 5785: 'תשפ"ה', 5786: 'תשפ"ו' };
    /* נתוני המשרד לאורך השנים — שני שקפים נפרדים (מיטל, 11.12.26: "כל אחד בנפרד"): חניכות, ואחריו גמר. בכל אחד טבלה וגרף אחוזים */
    function rasmiSlide() {
      var R = V.rasmi;
      if (!R || (v && v.status === 'closed')) return;
      function d(x) { return x == null || x === '' ? '—' : String(x); }
      function pc(x) { return x == null || x === '' ? '—' : x + '%'; }
      var ch = R.ch || {}, z = R.z || {}, gr = R.gr || {};
      var rc = S('חניכות לאורך השנים · נתוני המשרד', C.blue, 'netunim').set({ kick: 'נתוני בית הספר', edit: '', src: VAADA_PREFILL.RASMI_LABEL });
      if (R.noCh) rc.table([12], null, [['לא בחניכות']]);
      else {
        var cy = [5783, 5784, 5785, 5786];
        rc.table([1.2, 1, 1, 1, 1.2, 1.2], ['', 'לומדים', 'מועסקים', '% מועסקים', 'מועסקים בתוך ביה"ס', 'מועסקים מחוץ לביה"ס'],
          cy.map(function (y) { var c = ch[y] || {}; return [YH[y], d(c.learners), d(c.emp), pc(c.pct), d(c['in']), d(c.out)]; }),
          { heading: 'חניכות · ממוצע חודשי (אוקטובר–יוני)', labelFirst: true, fs: 14 });
        rc.chart([{ name: '% מועסקים בחניכות', labels: cy.map(function (y) { return YH[y]; }), values: cy.map(function (y) { return ch[y] && ch[y].pct != null ? ch[y].pct : null; }) }],
          { title: '% מועסקים בחניכות לאורך השנים', percent: true, colors: [C.purple] }, 2.6);
      }
      var gy = [5782, 5783, 5784, 5785, 5786];
      var rg = S('גמר לאורך השנים · נתוני המשרד', C.blue, 'netunim').set({ kick: 'נתוני בית הספר', edit: '', src: VAADA_PREFILL.RASMI_LABEL });
      rg.table([1.2, 1, 1, 1, 1, 1.1, 1], ['', 'לומדים', 'נבחנים', 'זכאים', '% זכאות', 'ממוצע ציונים', '% 60 ומעלה'],
        gy.map(function (y) { var a = z[y] || {}, g = gr[y] || {}; return [YH[y], d(a.lomdim), d(a.nivchanim), d(a.zakaim), pc(a.pct), d(g.avg), pc(g.p60)]; }),
        { heading: 'גמר · תעודת מקצוע וציונים', labelFirst: true, fs: 14 });
      rg.chart([{ name: '% זכאות לתעודת מקצוע', labels: gy.map(function (y) { return YH[y]; }), values: gy.map(function (y) { return z[y] && z[y].pct != null ? z[y].pct : null; }) }],
        { title: '% זכאות לתעודת מקצוע לאורך השנים', percent: true, colors: ['D9A441'] }, 2.6);
    }
    o.sections.forEach(function (sec) { oneSec(sec); imgSlides(sec); if (sec.id === 'sipur' && NEWD) prevSlides(); if (sec.id === 'netunim') { metricsSlide(); rasmiSlide(); } });

    /* המלצות המפקח.ת */
    var recs = V.recs || [];
    if (recs.length) S('המלצות המפקח.ת').set({ kick: 'הפיקוח', edit: 'recs' }).table([12], ['המלצות לוועדה הזו'], recs.map(function (r) { return [r.text]; }));

    /* פרוטוקול: מופיע רק אם כבר התקבלו החלטות */
    if ((V.tasks || []).length) {
      var P = S('פרוטוקול ועדה מלווה · שנת ' + v.year).set({ kick: 'פרוטוקול' });
      var info = [['שם בית ספר', txt(v.school)], ['שם הרשת', txt(V.school.network)]];
      if (txt(v.parts)) info.push(['משתתפים', txt(v.parts)]);
      P.table([3, 9], null, info, { labelFirst: true });
      (o.doms || []).forEach(function (d) {
        var ts = V.tasks.filter(function (t) { var s = o.sectionOf(t.sec); return (s ? s.dom : 'general') === d[0]; });
        if (!ts.length) return;
        P.table([4, 1.8, 2.5, 2.5, 1.5], ['החלטות', 'גורם מרכזי ליישום', 'משאבים / תכניות / מענים / יוזמות', 'מדדי הצלחה', 'מועד מעקב ודיווח למפקח'],
          ts.map(function (t) { return [t.text, t.owner, t.res, t.measure, dmy(t.follow)]; }), { heading: d[1], fs: 14 });
      });
    }
    return { slides: fold(NEWD ? paginate(slides) : slides), missing: missing };
  }

  /* ===== חלוקה לשקפי המשך (מיטל, 20.12.26: שקפים שיצאו פי 3–8 מגובה שקף, והכתב הוקטן עד שלא קראו) =====
     הערכה גסה של מספר השורות בשקף ברוחב 1280 (כויל מול מדידה בדפדפן: כ-14.5 שורות = גובה שקף אחד בלי הקטנה).
     התקציב: כ-1.6 גובה, כלומר הקטנה של עד כ-0.65 — כמו שקף מדדי הצמיחה, שנקרא טוב. שקף שעובר את התקציב מתחלק:
     כל בלוק עובר שלם לשקף הבא; טבלה ארוכה מתחלקת לפי שורות, יעד ארוך — לפעולות / משאבים / "איך נדע" (הכותרת חוזרת),
     ועוגנים — שניים בכל שקף. השקף הראשון שומר את הכותרת, ההמשך "· המשך". רק בוועדות החדשות */
  var PAGE_LINES = 23, LINE_CH = 92;
  function tLines(t, ch) { t = txt(t); if (!t) return 0; return t.split('\n').reduce(function (a, p) { return a + Math.max(1, Math.ceil(p.length / Math.max(8, ch))); }, 0); }
  function rowLines(b, r) {
    var tot = b.colW.reduce(function (a, c) { return a + c; }, 0), k = (b.opts.fs && b.opts.fs < 15 ? 1.15 : 1);
    return Math.max(1, Math.max.apply(null, r.map(function (c, j) { return tLines(c, LINE_CH * k * (b.colW[j] || 1) / tot - 2); })));
  }
  function blockLines(b) {
    if (b.type === 'table') return (b.opts.heading ? 1.4 : 0) + (b.head ? 1.4 : 0) + b.rows.reduce(function (a, r) { return a + rowLines(b, r) + 0.3; }, 0);
    if (b.type === 'goal') {
      var side = Math.max(b.acts.reduce(function (a, t) { return a + tLines(t, 62); }, 0), b.res.reduce(function (a, t) { return a + tLines(t, 40) + 0.3; }, 0));
      return 2.5 + tLines(b.title, 60) + side + b.meas.reduce(function (a, t) { return a + tLines(t, 80); }, 0) + (b.meas.length ? 1.5 : 0);
    }
    if (b.type === 'pair') return 2 + Math.max.apply(null, b.items.map(function (r) { return tLines(r[1], 40); }));
    if (b.type === 'pillars') return 3 + Math.max.apply(null, b.items.map(function (p) { return p.rows.reduce(function (a, r) { return a + 1 + tLines(r[1], Math.max(14, 80 / b.items.length)); }, 0); }));
    if (b.type === 'stats') return b.text ? 1 + b.items.reduce(function (a, r) { return a + tLines(r[1], 80); }, 0) : 4;
    if (b.type === 'zones') return 0;   /* שקף מגמה כבר מתפצל לפי אורך (len > 1100) */
    if (b.type === 'chart') return 9;
    if (b.type === 'image') return 14;
    return 2;
  }
  function paginate(slides) {
    var out = [];
    slides.forEach(function (s) {
      if (s.cover || !s.blocks.length || s.blocks.every(function (b) { return b.type === 'image'; }) || s.blocks.some(function (b) { return b.type === 'zones' || b.type === 'agenda'; })) { out.push(s); return; }
      var total = s.blocks.reduce(function (a, b) { return a + blockLines(b); }, 0);
      if (total <= PAGE_LINES * 1.15) { out.push(s); return; }
      /* יחידות: בלוק שלם, וטבלה ארוכה — חלקים לפי שורות */
      var units = [];
      s.blocks.forEach(function (b) {
        var L = blockLines(b);
        if (L > PAGE_LINES && b.type === 'goal') {
          /* יעד ארוך: חלקים לפי עמודה, וכל עמודה ארוכה — לפי פריטים. כותרת היעד חוזרת בכל חלק */
          var base = { type: 'goal', n: b.n, title: b.title, heads: b.heads, acts: [], res: [], meas: [], alt: [] }, gp = Object.assign({}, base, { alt: b.alt });
          var parts = [gp], cap = Math.min(PAGE_LINES, L / Math.ceil(L / PAGE_LINES) * 1.12);   /* חלקים מאוזנים, בלי זנב קטן בשקף משלו */
          ['acts', 'res', 'meas'].forEach(function (k) {
            b[k].forEach(function (t) {
              var cur = parts[parts.length - 1], tryB = Object.assign({}, cur); tryB[k] = cur[k].concat([t]);
              if (blockLines(tryB) > cap && (cur.acts.length || cur.res.length || cur.meas.length)) { cur = Object.assign({}, base, { n: b.n + ' · המשך' }); cur[k] = [t]; parts.push(cur); }
              else parts[parts.length - 1] = tryB;
            });
          });
          parts.forEach(function (x) { units.push({ b: x, l: blockLines(x) }); });
          return;
        }
        if (L > PAGE_LINES && b.type === 'pillars' && b.items.length > 2) {
          for (var q = 0; q < b.items.length; q += 2) { var pb = Object.assign({}, b, { items: b.items.slice(q, q + 2), alt: q ? [] : b.alt }); units.push({ b: pb, l: blockLines(pb) }); }
          return;
        }
        if (b.type !== 'table' || L <= PAGE_LINES || b.rows.length < 2) { units.push({ b: b, l: L }); return; }
        var head = (b.opts.heading ? 1.4 : 0) + (b.head ? 1.4 : 0), cur = [], cl = head, tcap = Math.min(PAGE_LINES, head + (L - head) / Math.ceil(L / PAGE_LINES) * 1.12);
        b.rows.forEach(function (r) {
          var rl = rowLines(b, r) + 0.3;
          if (cur.length && cl + rl > tcap) { units.push({ b: Object.assign({}, b, { rows: cur }), l: cl }); cur = []; cl = head; }
          cur.push(r); cl += rl;
        });
        if (cur.length) units.push({ b: Object.assign({}, b, { rows: cur }), l: cl });
      });
      var pages = [[]], pl = 0;
      units.forEach(function (u) {
        if (pages[pages.length - 1].length && pl + u.l > PAGE_LINES) { pages.push([]); pl = 0; }
        pages[pages.length - 1].push(u.b); pl += u.l;
      });
      pages.forEach(function (bl, i) {
        if (!i) { s.blocks = bl; out.push(s); return; }
        var c = new Slide(s.title.replace(/( · המשך)+$/, '') + ' · המשך', s.color, s.sec);
        for (var k in s) if (s.hasOwnProperty(k) && k !== 'blocks' && k !== 'title' && k !== 'more') c[k] = s[k];
        c.blocks = bl;
        out.push(c);
      });
      /* כפתור "נתונים נוספים" עובר לשקף האחרון של הרצף */
      if (s.more && pages.length > 1) { out[out.length - 1].more = s.more; delete s.more; }
    });
    return out;
  }

  /* שקף עם aside (שם הכפתור) יוצא מהרצף של שתי המצגות ונפתח מכפתור בשקף שלפניו.
     היום: פירוט הבגרות והתכנון שבנתוני גמר ובגרות (מיטל, 8.12.26; הסיכום נשאר ברצף).
     השקף שמקבל את הכפתור: האחרון שלפניו שאינו פתיחה ואינו "טרם מולא", כדי שיופיע גם בשקפים הנבחרים */
  function fold(slides) {
    var out = [];
    slides.forEach(function (s) {
      if (!s.aside) { out.push(s); return; }
      for (var i = out.length - 1; i >= 0; i--) {
        var p = out[i];
        if (p.cover || p.empty) continue;
        p.more = p.more || [];
        var m = p.more.filter(function (x) { return x.label === s.aside; })[0];
        if (!m) p.more.push(m = { sec: s.sec, label: s.aside, slides: [] });
        m.slides.push(s);
        return;
      }
    });
    return out;
  }

  /* שדה ציוני האקלים: שקף לכל קהל, עם טבלה רב-שנתית וגרף.
     סדר העמודות בשורה: קהל, ממד, תשפ"ה, תשפ"ו, בתי ספר דומים */
  function aklimSlides(value, f, secId) {
    var groups = {}, order = [], out = [];
    (value || []).filter(function (r) { return filled((r || []).slice(1)); }).forEach(function (r) {
      var g = txt(r[0]);
      if (!groups[g]) { groups[g] = []; order.push(g); }
      groups[g].push(r);
    });
    order.forEach(function (g) {
      var list = groups[g], s = new Slide('אקלים' + (g ? ' · ' + g : ''), C.purple, secId);
      var has = function (i) { return list.some(function (r) { return txt(r[i]); }); };
      var cols = [2, 3, 4, 5].filter(has), labels = list.map(function (r) { return txt(r[1]); });
      /* חץ עלייה/ירידה מול השנה הקודמת (מיטל, 8.12.26). כיוון בלבד, בלי "טוב/רע": במצוקה עלייה היא רעה */
      function trend(r) {
        var v = [2, 3, 4].map(function (i) { return numOf(r[i]); }).filter(function (x) { return x != null; });
        if (v.length < 2) return '';
        var d = Math.round((v[v.length - 1] - v[v.length - 2]) * 10) / 10;
        return d > 0 ? '▲ ' + d : d < 0 ? '▼ ' + Math.abs(d) : '=';
      }
      var years = cols.filter(function (i) { return i < 5; }), rest = cols.filter(function (i) { return i === 5; });
      var withT = list.some(function (r) { return trend(r); });
      s.table([4].concat(years.map(function () { return 1; }), withT ? [1] : [], rest.map(function () { return 1; })),
        [f.cols[1].l].concat(years.map(function (i) { return f.cols[i].l; }), withT ? ['שינוי'] : [], rest.map(function (i) { return f.cols[i].l; })),
        list.map(function (r) { return [txt(r[1])].concat(years.map(function (i) { return txt(r[i]); }), withT ? [trend(r)] : [], rest.map(function (i) { return txt(r[i]); })); }),
        { labelFirst: true, fs: list.length > 9 ? 12 : 14, trendCol: withT ? 1 + years.length : -1 });
      out.push(s);
      /* הגרף בשקף משלו וגדול, עם כל השנים שיש להן נתון (מיטל, 8.12.26: "יוצא קטן ולא ברור") */
      if (list.length <= 10) {
        var cs = new Slide('אקלים' + (g ? ' · ' + g : '') + ' · לאורך השנים', C.purple, secId);
        cs.chart([2, 3, 4].map(function (i) { return series(labels, list, i, f.cols[i].l); }), { title: 'אקלים' + (g ? ' ' + g : '') + ' לאורך השנים', colors: ['D9A441', C.purple, C.green], max100: true, dec: true, big: true }, 4.6);
        if (cs.blocks.length) out.push(cs);
      }
    });
    return out;
  }

  /* ===== השקפים הנבחרים: סדר היום של הוועדה (נייר יעקבזון, 3.11.26) ===== */
  /* מצגת הוועדה בסדר החדש (הערות מיטל, 11.12.26) — "מכאן והלאה": ועדה סגורה או שתאריכה לפני 11.12.26 נשארת בסדר הקודם */
  var NEW_FROM = '2026-12-11';
  function isNewDeck(v) { return v && v.status !== 'closed' && !(v.date && String(v.date).slice(0, 10) < NEW_FROM); }
  function agenda(o) {
    if (isNewDeck(o.V.v)) return agendaNew(o);
    var V = o.V, master = collect(o), prep = (V.docs && V.docs.prep) || {}, slides = [];
    function S(title, color, sec) { var s = new Slide(title, color, sec); slides.push(s); return s; }
    function bySec(id) { return master.slides.filter(function (s) { return s.sec === id; })[0]; }
    slides.push(master.slides[0]);   /* פתיחה */

    var open = S('פתיחה ובמת הצלחות', C.blue, 'gaava').set({ kick: 'סדר היום · פתיחה' });
    var gaava = o.sectionOf('gaava'), proudF = gaava ? fieldOf(gaava, 'proud') : null;
    var proud = proudF ? VAADA_PREFILL.deckValue(V, 'gaava', proudF) : null;
    var proudRows = (proud || []).map(function (r) { return txt(r[0]); }).filter(Boolean);
    open.table([12], ['3 דברים שאנחנו גאים בהם במיוחד'], proudRows.length ? proudRows.map(function (t) { return [t]; }) : [['טרם מולא']]);

    var data = S('נתונים בולטים ורצף רב-שנתי', C.blue, 'netunim').set({ kick: 'סדר היום · נתונים' });
    var net = bySec('netunim');
    if (net) net.blocks.filter(function (b) { return b.type === 'chart'; }).forEach(function (b) { data.blocks.push(b); });
    var prevT = ((V.prev && V.prev.tasks) || []).filter(function (t) { return t.draft !== 'כן' || t.refStatus; });
    if (prevT.length) data.table([5, 1.5, 4.2, 1.1], ['החלטות הוועדה הקודמת', 'סטטוס', 'מה למדנו', 'ממשיכים'], prevT.map(function (t) { return [t.text, t.refStatus, t.refNote, t.refCont]; }));
    var prevG = ((V.prev && V.prev.recs) || []).filter(function (r) { return r.ref; });
    if (prevG.length) data.table([6, 6], ['הפערים שזוהו בוועדה הקודמת', 'מה קרה'], prevG.map(function (r) { return [r.text, r.ref]; }));
    if (!data.blocks.length) data.table([12], null, [['טרם מולא']]);

    /* כל שקפי הנתונים של תחום ממצגת האב (טבלאות, גרפים, תמונות). כל תחום נכנס פעם אחת (מיטל, 15.11.26) */
    var used = {};
    function secSlides(id) {
      if (!id || id === 'shkafim' || id === 'sal' || used[id]) return;   /* סל התוכניות: במצגת האב בלבד (מיטל, 24.12.26) */
      used[id] = true;
      master.slides.filter(function (s) { return s.sec === id && !s.empty && !s.diyun; }).forEach(function (s) { slides.push(s); });
    }

    /* רקע לפני התחנות: השקפים הראשונים של מצגת האב, בסדר שלה — נתוני בית הספר (סיפור, נתונים, כוח אדם, פיתוח מקצועי)
       וכיוון השנה (גאווה וקפיצות מדרגה). קודם גאווה נדחקה אחרי כל התחנות (מיטל, 24.11.26). תחום שנבחר כתחנה נשאר ליד התחנה שלו */
    var stSecs = {};
    (prep.stations || []).forEach(function (st) { if (txt(st.title) && st.sec) stSecs[st.sec] = true; });
    o.sections.filter(function (sec) { return sec.g === 'נתוני בית הספר' || sec.g === 'כיוון השנה'; })
      .forEach(function (sec) { if (!stSecs[sec.id]) secSlides(sec.id); });

    /* תחנה: צורך ← מטרה ומדדים ← פעולות ← משאבים, ואחריה הנתונים המלאים של התחום */
    (prep.stations || []).filter(function (st) { return txt(st.title); }).forEach(function (st, si) {
      var color = SEC_COLOR[st.sec] || C.blue, s = S(txt(st.title), color, st.sec || 'station').set({ kick: 'תחנה ' + (si + 1), edit: 'prep' });
      var kv = [];
      if (txt(st.lead)) kv.push(['מוביל.ת התחנה', txt(st.lead)]);
      /* צורך ריק לא מוצג: עמוד ההכנה ירד ב-11.12.26 ואין איפה לכתוב אותו (מיטל, 16.12.26, אחרי אורט אורמת) */
      if (txt(st.need)) kv.push(['צורך', txt(st.need)]);
      if (txt(st.data)) kv.push(['הנתון שעליו הצורך נשען', txt(st.data)]);
      if (kv.length) s.table([3, 9], null, kv, { labelFirst: true });
      var sec = st.sec ? o.sectionOf(st.sec) : null, planF = sec ? sec.fields.filter(function (f) { return f.t === 'plan'; })[0] : null;
      var plan = planF ? VAADA_PREFILL.deckValue(V, sec.id, planF) : null;
      ((plan && plan.goals) || []).forEach(function (g, i) {
        if (!filled(g)) return;
        s.vis(goalBlock(g, 'מטרה ' + (i + 1), ['פעולות', 'משאבים', 'איך נדע שהצלחנו']), goalAlt(g, 'מטרה ' + (i + 1), ['פעולות', 'משאבים', 'מדדי הצלחה']));
      });
      if (txt(st.res)) s.table([3, 9], null, [['משאבים מסל התוכניות', txt(st.res)]], { labelFirst: true });
      if (!s.blocks.length) slides.pop();   /* תחנה בלי שום תוכן: בלי שקף ריק */
      secSlides(st.sec);
    });

    /* שאר התחומים שמולאו, גם אם לא נבחרו כתחנה: הוועדה רואה את כל הנתונים והגרפים */
    o.sections.forEach(function (sec) { secSlides(sec.id); });

    /* שקף אחד מרוכז לתחומים שלא מולאו, כדי שהוועדה תדע מה חסר (תחומי רשות לא נספרים) */
    if (master.missing.length) S('תחומים שטרם מולאו', C.blue, '').set({ kick: 'סדר היום · נתונים' }).table([12], null, master.missing.map(function (t) { return [t]; }));

    /* שקפים של בית הספר שסומנו לשקפים הנבחרים, ואחריהם התמונות שהועלו אליהם */
    master.slides.filter(function (s) { return s.sec === 'shkafim' && (s.own || s.blocks.some(function (b) { return b.type === 'image'; })); }).forEach(function (s) { slides.push(s); });

    /* נושא לדיון מהטופס (מיטל, 11.12.26: מחליף את סוגיית הליבה). ועדה ישנה עם סוגיית ליבה שמורה — במת היוועצות כמו קודם */
    var STEPS = [['שאלות בהרה', 'שאלות להבנה בלבד, בלי הצעות ובלי שיפוט.'], ['רעיונות וכיוונים', 'הצעות, ניסיון ומשאבים. המנהל מקשיב ורושם, בלי להגיב ובלי להצדיק.'], ['שיקוף', 'מה אני לוקח מכאן, ומה הצעד הראשון.']];
    var dy = master.slides.filter(function (s) { return s.diyun; })[0];
    var iss = prep.issue || {};
    if (dy) {
      S('נושא לדיון', C.gold, dy.sec).set({ kick: 'סדר היום · נושא לדיון' }).set({ blocks: dy.blocks.slice() })
        .table([1.6, 10.4], ['שלב', 'מה קורה'], STEPS, { labelFirst: true });
    } else if (filled(iss.data) || filled(iss.price) || filled(iss.question)) {
      S('במת היוועצות', C.gold, 'consult').set({ kick: 'סדר היום · היוועצות', edit: 'prep' }).table([3, 9], null, [['הנתונים והבעיה', txt(iss.data)], ['המחירים', txt(iss.price)], ['שאלת ההיוועצות', txt(iss.question)]].filter(function (r) { return r[1]; }), { labelFirst: true })
        .table([1.6, 10.4], ['שלב', 'מה קורה'], [['שאלות בהרה', 'שאלות להבנה בלבד, בלי הצעות ובלי שיפוט.'], ['רעיונות וכיוונים', 'הצעות, ניסיון ומשאבים. המנהל מקשיב ורושם, בלי להגיב ובלי להצדיק.'], ['שיקוף', 'מה אני לוקח מכאן, ומה הצעד הראשון.']], { labelFirst: true });
    }

    /* סיכום: מה, מי, עד מתי */
    var sum = S('מסכמים וסוגרים: ההחלטות שלנו', C.blue, 'summary').set({ kick: 'סדר היום · סיכום', edit: '' });
    var ts = V.tasks || [];
    sum.table([4.6, 2.4, 3.4, 1.6], ['מה הוחלט', 'מי', 'איך נדע שהצלחנו', 'עד מתי'], ts.length ? ts.map(function (t) { return [t.text, [t.owner, t.party].filter(Boolean).join(' · '), t.measure, dmy(t.follow)]; }) : [['עדיין אין החלטות', '', '', '']]);
    return { slides: slides, missing: master.missing };
  }

  /* סיכום האקלים במצגת הוועדה (מיטל, 11.12.26): ארבעה סיכומים — תלמידים פדגוגי, תלמידים רגשי־חברתי, מורים פדגוגי, מורים רגשי.
     החלוקה אושרה על ידי מיטל. בכל סיכום: ממוצע הממדים של בית הספר מול ממוצע ההשוואה (רק ממדים שיש להם שני הערכים).
     צבע: 10% ומעלה מתחת להשוואה (יחסית לה) = אדום; מעל = ירוק. שורות "פדגוגיה" שבתובה הן כפילות של אותם ממדים — לא נספרות.
     שורות של יחידה (למשל "תלמידים · פנימיה") נכנסות רק כשאין לקהל שורות בלי יחידה */
  var AK_GROUPS = [
    ['תלמידים', 'פדגוגי', function (d) { return /חוויית הלמידה/.test(d); }],
    ['תלמידים', 'רגשי־חברתי', function (d) { return !/חוויית הלמידה/.test(d); }],
    ['מורים', 'פדגוגי', function (d) { return /פדגוגיה|מסוגלות/.test(d); }],
    ['מורים', 'רגשי', function (d) { return !/פדגוגיה|מסוגלות/.test(d); }]
  ];
  function aklimSummary(value, secId) {
    var all = (value || []).map(function (r) { r = r || []; return { aud: txt(r[0]), dim: txt(r[1]), last: [4, 3, 2].map(function (i) { return numOf(r[i]); }).filter(function (x) { return x != null; })[0], sim: numOf(r[5]) }; })
      .filter(function (x) { return x.dim && x.last != null; });
    var rows = [], mk = {};
    AK_GROUPS.forEach(function (g) {
      var base = all.filter(function (x) { return x.aud === g[0]; });
      if (!base.length) base = all.filter(function (x) { return x.aud.indexOf(g[0] + ' ·') === 0; });
      var list = base.filter(function (x) { return g[2](x.dim); });
      if (!list.length) return;
      var both = list.filter(function (x) { return x.sim != null; });
      function avg(a, k) { return a.length ? Math.round(a.reduce(function (s, x) { return s + x[k]; }, 0) / a.length * 10) / 10 : null; }
      var mine = avg(list, 'last'), sm = avg(both, 'sim'), mb = avg(both, 'last');
      var d = sm ? Math.round((mb - sm) / sm * 1000) / 10 : null, ri = rows.length;
      if (d != null) { if (d <= -10) mk[ri + ',1'] = mk[ri + ',3'] = 'bad'; else if (d > 0) mk[ri + ',1'] = mk[ri + ',3'] = 'good'; }
      /* ממוצע בית הספר על אותם ממדים שיש להם השוואה, כדי שהפער יתאים למספרים שבשורה (ממד בלי השוואה — רק כשאין אף אחד עם השוואה) */
      /* במקום רשימת כל הממדים (גוש טקסט): שני הממדים הרחוקים ביותר מבתי הספר הדומים (מיטל, 20.12.26) */
      var far = both.slice().sort(function (a, b) { return (a.last - a.sim) - (b.last - b.sim); }).slice(0, 2)
        .map(function (x) { var dd = Math.round((x.last - x.sim) * 10) / 10; return x.dim + ' (' + (dd > 0 ? '+' : '') + dd + ')'; });
      rows.push([g[0] + ' · ' + g[1], String(both.length ? mb : mine), sm == null ? '' : String(sm), d == null ? '' : d > 0 ? '▲ ' + d + '%' : d < 0 ? '▼ ' + Math.abs(d) + '%' : '=', far.length ? far.join('\n') : list.length + ' ממדים']);
    });
    if (!rows.length) return null;
    var s = new Slide('אקלים · סיכום', C.purple, secId).set({ kick: 'נתוני בית הספר', edit: secId });
    s.table([2.2, 1.3, 1.3, 1.4, 5.6], ['', 'ממוצע בית הספר', 'ממוצע ההשוואה', 'הפער', 'הכי רחוק מבתי ספר דומים'], rows, { labelFirst: true, fs: 15, mk: mk });
    return s;
  }

  /* ===== מצגת הוועדה, הסדר החדש (מיטל, 11.12.26, אחרי סבב הערות שני) =====
     לו"ז ← חלק המנהל.ת: סיפור, נתוני ביה"ס (בלי מספר התלמידים), כוח אדם, ליווי ופיתוח, גאווה, ואז נתונים כלליים: צמיחה והתמדה,
     חניכות וגמר לאורך השנים (נתוני המשרד), 4 סיכומי אקלים, תמונת עתיד ← פדגוגיה דואלית ← חינוך חברתי ← חניכות ותעסוקה ←
     מגמות ← ייעוצי (התמדה, תחום ייעוצי, שילוב) ← תוכנית פדגוגית ← נושא לדיון ← סיכום.
     סיכום הוועדה הקודמת: שורה בראש השקף הראשון של כל חלק. יורדים ממצגת הוועדה (נשארים במצגת האב): נתוני הגמר שבית הספר ממלא,
     שקפי האקלים המפורטים, עבודה רגשית, ליווי בוגרים, אחר, פירוט סלי השילוב */
  /* ליווי בוגרים חוזר למצגת הוועדה, בתוך החינוך החברתי (מיטל, 13.12.26) */
  var DROP_NEW = { rigshi: 1, acher: 1, gmar: 1 };
  var SIPUR_DROP = { stones: 1, pop: 1, needs: 1, grad: 1 };
  var PREV_PART = { dualit: 'dualit', gmar: 'dualit', pedagogit: 'dualit', chevrati: 'chevrati', bogrim: 'chevrati', chanichut: 'chanichut', taasuka: 'chanichut', mgamot: 'mgamot', hatmada: 'yeutz', yeutz: 'yeutz', rigshi: 'yeutz', shiluv: 'yeutz', aklim: 'yeutz' };
  /* שורות בטבלת בעלי התפקידים (koach.roles) לפי מי שמציג.ה */
  var ROLE_ROW = { principal: 0, ped: 2, chan: 3, chev: 4, yeutz: 5 };
  function agendaNew(o) {
    var V = o.V, master = collect(o), prep = (V.docs && V.docs.prep) || {}, slides = [];
    function S(title, color, sec) { var s = new Slide(title, color, sec); slides.push(s); return s; }
    function sec(id) { return o.sectionOf(id); }
    function sval(id, k) { var d = sec(id), f = d ? fieldOf(d, k) : null; return f ? VAADA_PREFILL.deckValue(V, id, f) : null; }
    /* תמונות שבית הספר העלה נכנסות גם למצגת הוועדה, אחרי שקפי התחום (מיטל, 20.12.26; מבטל את 11.12.26) */
    function isImg(s) { return s.blocks.length && s.blocks.every(function (b) { return b.type === 'image'; }); }
    function ofSec(id) { return master.slides.filter(function (s) { return s.sec === id && !s.empty && !s.diyun; }); }
    function imgsOf(id) { return master.slides.filter(function (s) { return s.sec === id && isImg(s); }); }
    function clone(s, blocks) { var c = new Slide(s.title, s.color, s.sec); for (var k in s) if (s.hasOwnProperty(k)) c[k] = s[k]; c.blocks = blocks; return c; }

    /* סיכום הוועדה הקודמת: שקף נפרד לפני שקפי החלק, בטבלה בגודל רגיל (מיטל, 20.12.26: "בקטן ועמוס בראש הדף ולא רואים כלום";
       מבטל את "שורה רגילה, לפני הטבלה") */
    var PART_LABEL = { general: 'נתוני בית הספר', dualit: 'פדגוגיה דואלית', chanichut: 'חניכות ותעסוקה', mgamot: 'מקצוע ומגמה', chevrati: 'חינוך חברתי ערכי וליווי בוגרים', yeutz: 'ייעוץ־טיפול' };
    var prevT = ((V.prev && V.prev.tasks) || []).filter(function (t) { return t.draft !== 'כן' || t.refStatus; });
    var prevG = ((V.prev && V.prev.recs) || []).filter(function (r) { return r.ref; });
    function prevItems(part) {
      var it = prevT.filter(function (t) { return (PREV_PART[t.sec] || 'general') === part; }).map(function (t) { return [t.text + (t.owner ? ' (' + t.owner + ')' : ''), t.refStatus || 'טרם עודכן', t.refNote]; });
      if (part === 'general') prevG.forEach(function (r) { it.push([r.text, 'פער', r.ref]); });
      return it;
    }
    var pending = null, pendingP = '';   /* החלק הנוכחי: שקף הסיכום נכנס לפני השקף הראשון שנוסף אחריו */
    function part(p) { pending = prevItems(p); pendingP = p; if (!pending.length) pending = null; }
    function prevSlide() {
      var s = new Slide('סיכום מהוועדה הקודמת · ' + (PART_LABEL[pendingP] || 'כללי'), SEC_COLOR[pendingP] || C.blue, '');
      s.set({ kick: txt(V.prev && V.prev.label) || 'הוועדה הקודמת', edit: '' });
      s.table([6, 2, 4], ['מה הוחלט בוועדה הקודמת', 'סטטוס', 'מה למדנו'], pending, { fs: pending.length > 6 ? 14 : 16 });
      pending = null;
      slides.push(s);
    }
    /* פירוט הגמר והבגרות (כפתור במצגת האב) — במצגת הוועדה כקישור בשקף "גמר לאורך השנים" (מיטל, 13.12.26) */
    var gmarMore = [];
    master.slides.forEach(function (s) { (s.more || []).forEach(function (m) { if (m.sec === 'gmar') gmarMore.push(m); }); });
    function add(s, blocks) {
      var c = clone(s, (blocks || s.blocks).slice());
      if (c.more) { c.more = c.more.filter(function (m) { return m.sec !== 'gmar'; }); if (!c.more.length) delete c.more; }
      if (pending) prevSlide();
      slides.push(c);
    }
    function addAll(list) { list.forEach(function (s) { add(s); }); }
    /* תמצית בנקודות (מיטל, 20.12.26: "יותר מדי, תתמצת בבוגרים ובייעוצי בנקודות"): במצגת הוועדה רק הפעולות, במשפט הראשון,
       והפירוט המלא — שקפי מצגת האב — נפתח מכפתור "פירוט מלא". בלי AI: המשפט הראשון כפי שנכתב, "…" כשיש עוד */
    function brief(t, max) {
      max = max || 160;
      t = txt(t).replace(/^\s*\d+\s*[-–.)]*\s*/, '');
      var line = t.split('\n')[0], m = line.match(/^.*?[.!?](\s|$)/), first = (m ? m[0] : line).trim();   /* בלי lookbehind: לא נתמך בספארי ישן */
      if (first.length > max + 10) { var cut = first.lastIndexOf(' ', max); first = first.slice(0, cut > max / 2 ? cut : max); }
      return first.length < t.trim().length ? first.replace(/[\s.,;:!?]+$/, '') + '…' : first;
    }
    function fullMore(id, label) { var ms = master.slides.filter(function (s) { return s.sec === id && !isImg(s) && !s.empty; }); return ms.length ? [{ sec: id, label: label, slides: ms }] : null; }
    /* חלק בלי אף שקף, אבל עם החלטות מהוועדה הקודמת — שקף הסיכום לבד, כדי שלא ייעלמו */
    function flush() { if (pending) prevSlide(); }

    slides.push(master.slides[0]);   /* פתיחה */

    /* לו"ז: מי מציג.ה — השם מטבלת בעלי התפקידים, ואם אין — התפקיד (מיטל: "השמות האמיתיים") */
    var roles = sval('koach', 'roles') || [];
    function who(k, role) { var n = txt(((roles[ROLE_ROW[k]] || [])[0])); return n ? n + ' · ' + role : role; }
    var megs = (sval('mgamot', 'list') || []).filter(function (it) { return it && txt(it.name); });
    if (!megs.length) megs = (sval('sipur', 'megamot') || []).map(function (r) { return { name: txt((r || [])[0]) }; }).filter(function (x) { return x.name; });
    var lz = [['30', 'פתיחה: הסיפור הבית ספרי ונתוני בית הספר', who('principal', 'המנהל.ת')],
      ['15', 'פדגוגיה דואלית', who('ped', 'הרכז.ת הפדגוגי.ת')],
      ['20', 'חניכות ותעסוקה', who('chan', 'רכז.ת החניכות')]];
    /* יותר משלוש מגמות: שורה אחת עם כל השמות, כדי שהלו"ז ייכנס בכתב קריא (מיטל, 20.12.26) */
    if (megs.length > 3) lz.push([String(20 * megs.length), 'מגמות (20 דקות לכל מגמה): ' + megs.map(function (m) { return txt(m.name); }).join(' · '), 'רכזי.ות המגמות']);
    else (megs.length ? megs : [{}]).forEach(function (m) { lz.push(['20', 'מגמה' + (m.name ? ': ' + txt(m.name) : ' (לכל מגמה)'), txt(m.lead) ? txt(m.lead) + ' · רכז.ת המגמה' : 'רכז.ת המגמה']); });
    /* החינוך החברתי לפני הייעוצי, כמו בשקפים (מיטל, 13.12.26) */
    lz.push(['15', 'חינוך חברתי ערכי וליווי בוגרים', who('chev', 'הרכז.ת החברתי.ת')]);
    lz.push(['30', 'תחום ייעוצי טיפולי', who('yeutz', 'היועץ.ת')]);
    lz.push(['', 'נושא לדיון', 'כל המשתתפים']);
    lz.push(['10', 'מסכמים וסוגרים: החלטות, אחראי, מדד ומועד', who('principal', 'המנהל.ת')]);
    S('לוח הזמנים של הוועדה', C.gold, '').set({ kick: 'סדר היום', edit: '' })
      .vis({ type: 'agenda', items: lz }, [tb([1.4, 7, 3], ['דקות', 'מה', 'מציג.ה'], lz, { fs: lz.length > 9 ? 13 : 15 })]);

    /* חלק המנהל.ת. סיכום הוועדה הקודמת של החלק הכללי — אחרי הסיפור הבית ספרי ("תעודת הזהות" של בית הספר), לא לפניו (מיטל, 22.12.26) */
    var dropL = {};
    (sec('sipur') ? sec('sipur').fields : []).forEach(function (f) { if (SIPUR_DROP[f.k]) dropL[f.l] = 1; });
    ofSec('sipur').forEach(function (s) {
      var bl = s.blocks.map(function (b) {
        if (b.type !== 'table' || b.head || !b.opts.labelFirst) return b;
        var r = b.rows.filter(function (x) { return !dropL[x[0]]; });
        return r.length ? Object.assign({}, b, { rows: r }) : null;
      }).filter(Boolean);
      if (bl.length) add(s, bl);
    });
    part('general');
    var netT = sec('netunim') ? sec('netunim').title : '', stL = sec('netunim') ? fieldOf(sec('netunim'), 'students').l : '';
    var netRest = [];
    ofSec('netunim').forEach(function (s) {
      if (s.title !== netT && s.title !== netT + ' · המשך') { netRest.push(s); return; }
      var bl = s.blocks.filter(function (b) { return b.type !== 'chart' && !(b.opts && b.opts.heading === stL); });
      if (bl.length) add(s, bl);
    });
    addAll(ofSec('koach')); addAll(ofSec('pituach')); addAll(ofSec('gaava'));
    /* נתונים כלליים על בית הספר: מדדי צמיחה והתמדה ונתוני המשרד (באותו סדר, צמודים), 4 סיכומי אקלים, תמונת עתיד */
    addAll(netRest);
    var ak = sec('aklim'), akS = ak ? aklimSummary(VAADA_PREFILL.deckValue(V, 'aklim', fieldOf(ak, 'scores')), 'aklim') : null;
    if (akS) add(akS);
    addAll(master.slides.filter(function (s) { return s.future; }));
    flush('כללי');

    /* ועדה שכבר בחרה תחנות לפני שהבחירה ירדה (מיטל: "להשאיר בוועדות האלה") */
    (prep.stations || []).filter(function (st) { return txt(st.title); }).forEach(function (st, si) {
      var s = S(txt(st.title), SEC_COLOR[st.sec] || C.blue, st.sec || 'station').set({ kick: 'תחנה ' + (si + 1), edit: 'prep' });
      var kv = [];
      if (txt(st.lead)) kv.push(['מוביל.ת התחנה', txt(st.lead)]);
      kv.push(['צורך', txt(st.need) || 'טרם נכתב']);
      if (txt(st.data)) kv.push(['הנתון שעליו הצורך נשען', txt(st.data)]);
      s.table([3, 9], null, kv, { labelFirst: true });
      var ssec = st.sec ? sec(st.sec) : null, planF = ssec ? ssec.fields.filter(function (f) { return f.t === 'plan'; })[0] : null;
      var plan = planF ? VAADA_PREFILL.deckValue(V, ssec.id, planF) : null;
      ((plan && plan.goals) || []).forEach(function (g, i) {
        if (!filled(g)) return;
        s.vis(goalBlock(g, 'מטרה ' + (i + 1), ['פעולות', 'משאבים', 'איך נדע שהצלחנו']), goalAlt(g, 'מטרה ' + (i + 1), ['פעולות', 'משאבים', 'מדדי הצלחה']));
      });
      if (txt(st.res)) s.table([3, 9], null, [['משאבים מסל התוכניות', txt(st.res)]], { labelFirst: true });
    });

    /* התחומים לפי הלו"ז */
    part('dualit'); addAll(ofSec('dualit')); flush('פדגוגיה דואלית');
    if (gmarMore.length) {
      var gTo = slides.filter(function (s) { return /^גמר לאורך השנים/.test(s.title); })[0] || slides[slides.length - 1];
      gTo.more = (gTo.more || []).concat(gmarMore);
    }
    /* נתוני התעסוקה של המשרד לפי מגמה יורדים ממצגת הוועדה, נשארים במצגת האב (מיטל, 13.12.26) */
    part('chanichut'); addAll(ofSec('chanichut')); addAll(ofSec('taasuka').filter(function (s) { return !s.megRasmi; })); flush('חניכות ותעסוקה');
    /* מגמות: רכז.ת המגמה והאתגר הפדגוגי (הפירוט במצגת האב). כל מגמה שמולא בה משהו, ותמונות שהועלו למגמות */
    part('mgamot');
    /* השקף המלא של מצגת האב: האתגר, המצב היום ומה עושים (מיטל, 13.12.26: "זה ממש דל") */
    addAll(ofSec('mgamot'));
    flush('מקצוע ומגמה');
    /* ייעוצי: התמדה (הנתונים קודם), התחום הייעוצי, מספר הזכאים לסלי שילוב. בלי שקפי האקלים — הסיכום כבר הוצג (מיטל) */
    /* חינוך חברתי ערכי וליווי בוגרים: לפני התמדה ונשירה (מיטל, 13.12.26) */
    part('chevrati');
    addAll(ofSec('chevrati').filter(function (s) { return !s.future; }));
    /* ליווי בוגרים בתמצית: המטרה, שורה לכל שלב בתוכנית, יעד סוף השנה */
    (function () {
      var d = sec('bogrim'); if (!d) return;
      var goal = txt(sval('bogrim', 'goal')), pf = fieldOf(d, 'plan'), pv = sval('bogrim', 'plan') || [], meas = txt(sval('bogrim', 'measure'));
      var acts = (pf && pf.rows || []).map(function (l, i) { var a = txt((pv[i] || [])[0]); return a ? l + ': ' + brief(a, 110) : ''; }).filter(Boolean);
      if (!goal && !acts.length && !meas) { addAll(ofSec('bogrim')); return; }
      var b = new Slide(d.title, SEC_COLOR.bogrim || SEC_COLOR.chevrati, 'bogrim');
      b.kick = (master.slides.filter(function (x) { return x.sec === 'bogrim'; })[0] || {}).kick || '';
      b.vis({ type: 'goal', n: 'המטרה', title: goal ? brief(goal) : 'טרם נכתב', acts: acts, res: [], meas: meas ? [meas] : [], heads: ['תוכנית השנה בנקודות', '', 'יעד לסוף השנה'] },
        [tb([3, 9], null, [['המטרה', goal]].concat(acts.map(function (a) { return ['', a]; }), meas ? [['יעד לסוף השנה', meas]] : []), { labelFirst: true })]);
      b.more = fullMore('bogrim', 'פירוט מלא: ליווי בוגרים');
      add(b);
      addAll(imgsOf('bogrim'));
    })();
    flush('חינוך חברתי ערכי');
    part('yeutz');
    var yeutzFrom = slides.length;
    function noImg(s) { return !isImg(s); }
    var ht = ofSec('hatmada').filter(noImg);
    addAll(ht.filter(function (s) { return / · נתונים( · המשך)?$/.test(s.title); }).concat(ht.filter(function (s) { return !/ · נתונים( · המשך)?$/.test(s.title); })));
    /* התחום הייעוצי בתמצית: הגאווה והאתגרים כמו שהם, ולכל יעד — רשימת הפעולות המרכזיות (בלי משאבים ו"איך נדע") */
    (function () {
      var d = sec('yeutz'), pf = d && d.fields.filter(function (f) { return f.t === 'plan'; })[0], p = pf ? VAADA_PREFILL.deckValue(V, 'yeutz', pf) : null;
      var goals = ((p && p.goals) || []).filter(filled);
      if (!goals.length) { addAll(ofSec('yeutz').filter(noImg)); return; }
      var ys = ofSec('yeutz').filter(noImg);
      var head = ys[0] && ys[0].blocks.filter(function (b) { return b.type === 'pair'; });
      var y = new Slide(d.title, SEC_COLOR.yeutz, 'yeutz');
      y.kick = (ys[0] || {}).kick || '';
      goals.forEach(function (g, i) {
        var acts = (g.rows || []).filter(filled).map(function (r) { return brief(r[0]); }).filter(Boolean);
        y.vis({ type: 'goal', n: 'יעד ' + (i + 1), title: brief(g.g), acts: acts, res: [], meas: [], heads: ['פעולות מרכזיות', '', ''] }, goalAlt(g, 'יעד ' + (i + 1), ['פעולות מרכזיות', 'משאבים ותוכניות', 'איך נדע שהצלחנו']));
      });
      y.more = fullMore('yeutz', 'פירוט מלא: תחום ייעוצי טיפולי');
      if (head && head.length) { var h = new Slide(d.title, SEC_COLOR.yeutz, 'yeutz'); h.kick = y.kick; h.blocks = head; add(h); }
      add(y);
    })();
    var shT = txt(sval('shiluv', 'total'));
    if (shT) {
      var sh = new Slide('תלמידים זכאים לסלי שילוב', SEC_COLOR.shiluv, 'shiluv').set({ kick: 'ייעוץ־טיפול' });
      sh.vis({ type: 'stats', items: [['מספר התלמידים הזכאים לסלי שילוב', shT]] }, [tb([3, 9], null, [['מספר התלמידים הזכאים לסלי שילוב', shT]], { labelFirst: true })]);
      /* בתוך השקף שלפניו (האחרון של חלק הייעוץ־טיפול), לא בשקף משלו (מיטל, 13.12.26). לא בשקף סיכום הוועדה הקודמת */
      var shTo = slides.length > yeutzFrom ? slides[slides.length - 1] : null;
      if (shTo && shTo.sec) shTo.blocks = shTo.blocks.concat(sh.blocks);
      else add(sh);
    }
    /* התמונות של חלק הייעוץ־טיפול בסוף החלק, כדי שמספר הזכאים לא ייכנס לשקף תמונה */
    ['hatmada', 'yeutz', 'shiluv', 'aklim'].forEach(function (id) { addAll(imgsOf(id)); });
    flush('ייעוץ־טיפול');

    /* בסוף: התוכנית הפדגוגית ושקפים של בית הספר שסומנו */
    addAll(ofSec('pedagogit'));
    master.slides.filter(function (s) { return s.sec === 'shkafim' && s.own; }).forEach(function (s) { slides.push(s); });

    var dropT = {};
    Object.keys(DROP_NEW).forEach(function (id) { if (sec(id)) dropT[sec(id).title] = 1; });
    var miss = master.missing.filter(function (t) { return !dropT[t]; });
    if (miss.length) S('תחומים שטרם מולאו', C.blue, '').set({ kick: 'סדר היום · נתונים' }).table([12], null, miss.map(function (t) { return [t]; }));

    var STEPS = [['שאלות בהרה', 'שאלות להבנה בלבד, בלי הצעות ובלי שיפוט.'], ['רעיונות וכיוונים', 'הצעות, ניסיון ומשאבים. המנהל מקשיב ורושם, בלי להגיב ובלי להצדיק.'], ['שיקוף', 'מה אני לוקח מכאן, ומה הצעד הראשון.']];
    var dy = master.slides.filter(function (s) { return s.diyun; })[0], iss = prep.issue || {};
    if (dy) S('נושא לדיון', C.gold, dy.sec).set({ kick: 'סדר היום · נושא לדיון', blocks: dy.blocks.slice() }).table([1.6, 10.4], ['שלב', 'מה קורה'], STEPS, { labelFirst: true });
    else if (filled(iss.data) || filled(iss.price) || filled(iss.question)) {
      S('במת היוועצות', C.gold, 'consult').set({ kick: 'סדר היום · היוועצות', edit: 'prep' }).table([3, 9], null, [['הנתונים והבעיה', txt(iss.data)], ['המחירים', txt(iss.price)], ['שאלת ההיוועצות', txt(iss.question)]].filter(function (r) { return r[1]; }), { labelFirst: true })
        .table([1.6, 10.4], ['שלב', 'מה קורה'], STEPS, { labelFirst: true });
    }
    var sum = S('מסכמים וסוגרים: ההחלטות שלנו', C.blue, 'summary').set({ kick: 'סדר היום · סיכום', edit: '' });
    var ts = V.tasks || [];
    sum.table([4.6, 2.4, 3.4, 1.6], ['מה הוחלט', 'מי', 'איך נדע שהצלחנו', 'עד מתי'], ts.length ? ts.map(function (t) { return [t.text, [t.owner, t.party].filter(Boolean).join(' · '), t.measure, dmy(t.follow)]; }) : [['עדיין אין החלטות', '', '', '']]);
    /* שקפים שנבנו כאן (סיכום הוועדה הקודמת, נושא לדיון, סיכום) — אותה חלוקה לשקפי המשך */
    var outS = [];
    /* שקפי המשך שהתרוקנו חלקית (שורות שירדו ממצגת הוועדה) מתאחדים בחזרה כשהם נכנסים יחד */
    paginate(slides).forEach(function (x) {
      var p = outS[outS.length - 1], L = function (sl) { return sl.blocks.reduce(function (a, b) { return a + blockLines(b); }, 0); };
      if (p && / · המשך$/.test(x.title) && p.title.replace(/ · המשך$/, '') === x.title.replace(/ · המשך$/, '') && !p.blocks.some(function (b) { return b.type === 'image'; }) && L(p) + L(x) <= PAGE_LINES) { p.blocks = p.blocks.concat(x.blocks); if (x.more) p.more = x.more; return; }
      outS.push(x);
    });
    /* "· המשך" רק אחרי שקף מאותו רצף (למשל בסיפור הבית ספרי, כשהחלק הראשון ירד ממצגת הוועדה) */
    outS.forEach(function (x, i) {
      var base = x.title.replace(/ · המשך$/, ''), p = outS[i - 1];
      if (base !== x.title && !(p && p.title.replace(/ · המשך$/, '') === base)) x.title = base;
    });
    return { slides: outS, missing: miss };
  }

  /* ===== PowerPoint ===== */
  /* אזור התוכן: בין הכותרת לבין הלוגואים שבתחתית */
  var X = 0.5, W = 12.33, TOP = 1.0, BOTTOM = 6.4;
  var FS = 16, LINE = 0.285, PAD = 0.13, CH = 0.102;

  /* כמה שורות תתפוס מחרוזת בעמודה ברוחב w. הערכה זהירה, כדי שטבלה לא תחרוג מהשקף */
  function linesOf(s, w, fs) {
    var per = Math.max(4, Math.floor((w - 0.2) / (CH * (fs || FS) / FS)));
    return txt(s).split('\n').reduce(function (n, p) { return n + Math.max(1, Math.ceil(p.length / per)); }, 0);
  }
  function rowHeight(cells, colW, fs) {
    var m = 1;
    cells.forEach(function (c) {
      var w = c.span ? colW.slice(c.at, c.at + c.span).reduce(function (a, b) { return a + b; }, 0) : colW[c.at];
      m = Math.max(m, linesOf(c.t, w, fs));
    });
    return m * LINE * ((fs || FS) / FS) + PAD;
  }
  /* תא ארוך מדי לעמוד אחד: חותכים בין מילים, וההמשך עובר לשקף הבא */
  function cutText(s, w, maxLines) {
    var per = Math.max(4, Math.floor((w - 0.2) / CH)), limit = per * maxLines;
    if (s.length <= limit) return [s, ''];
    var at = s.lastIndexOf(' ', limit);
    if (at < limit * 0.6) at = limit;
    return [s.slice(0, at).trim(), s.slice(at).trim()];
  }
  function cell(t, o) {
    var opt = { align: 'right', rtlMode: true, valign: 'top', fontFace: FONT, fontSize: o.fs || FS, bold: !!o.bold, color: o.color || C.ink, margin: 0.05 };
    if (o.fill) opt.fill = { color: o.fill };
    if (o.colspan) opt.colspan = o.colspan;
    return { text: t || '', options: opt };
  }

  function toPptx(o) {
    var out = o.selected ? agenda(o) : collect(o), v = o.V.v, base = o.base || '';
    var pres = new o.PptxGenJS();
    pres.layout = 'LAYOUT_WIDE';
    pres.rtlMode = true;
    pres.title = 'ועדה מלווה ' + v.year + ' · ' + v.school;
    pres.author = 'המרחב הפדגוגי';
    pres.company = 'המנהל להכשרה מקצועית';
    pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
    pres.defineSlideMaster({ title: 'CONTENT', background: { path: base + 'deck/bg-content.png' } });
    pres.defineSlideMaster({ title: 'COVER', background: { path: base + 'deck/bg-cover.png' } });

    function coverSlide(c) {
      var S = pres.addSlide({ masterName: 'COVER' });
      var box = { x: 2.0, w: 9.3, fontFace: FONT, align: 'center', rtlMode: true, isTextBox: true, margin: 0 };
      S.addText('ועדה מלווה ' + c.year, Object.assign({ y: 1.85, h: 0.65, fontSize: 38, bold: true, color: C.gold }, box));
      S.addText('תוכנית עבודה', Object.assign({ y: 2.5, h: 0.55, fontSize: 28, bold: true, color: C.gold }, box));
      S.addText('חינוך יוצר בית ספר מקצועי', Object.assign({ y: 3.05, h: 0.55, fontSize: 28, bold: true, color: C.gold }, box));
      S.addText('שם ביה"ס: ' + c.school, Object.assign({ y: 3.75, h: 0.45, fontSize: 22, bold: true, color: C.ink }, box));
      S.addText('תאריך: ' + c.date, Object.assign({ y: 4.2, h: 0.42, fontSize: 20, bold: true, color: C.ink }, box));
      if (c.rec) S.addText('רשם פרוטוקול הוועדה: ' + c.rec, Object.assign({ y: 4.95, h: 0.4, fontSize: 16, color: C.ink }, box));
    }
    function addChart(S, b, x, y, w, h) {
      var data = b.series, O = b.opts;
      S.addChart('bar', data.map(function (d) { return { name: d.name, labels: d.labels, values: d.values }; }), {
        x: x, y: y, w: w, h: h, barDir: 'col', barGrouping: 'clustered', barGapWidthPct: 60,
        chartColors: O.colors, displayBlanksAs: 'gap',
        showTitle: !!O.title, title: O.title, titleFontFace: FONT, titleFontSize: 15, titleColor: C.ink,
        showLegend: !!O.legend, legendPos: 'b', legendFontFace: FONT, legendFontSize: 12, legendColor: C.ink,
        showValue: true, dataLabelPosition: 'outEnd', dataLabelFontFace: FONT, dataLabelFontSize: 12, dataLabelColor: C.ink,
        dataLabelFormatCode: O.percent ? '0"%"' : O.dec ? '0.0' : '#,##0',
        catAxisLabelFontFace: FONT, catAxisLabelFontSize: 12, catAxisLabelColor: C.ink, catAxisOrientation: 'maxMin',
        valAxisHidden: true, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, valAxisMinVal: 0, valAxisMaxVal: O.percent || O.max100 ? 100 : undefined
      });
    }

    out.slides.forEach(function (sl) {
      if (sl.cover) return coverSlide(sl.cover);
      var page = 0, slide = null, y = TOP;
      function open() {
        page++;
        slide = pres.addSlide({ masterName: 'CONTENT' });
        slide.addText(sl.title + (page > 1 ? ' (המשך)' : ''), { x: X, y: 0.22, w: W, h: 0.68, fontFace: FONT, fontSize: 28, bold: true, color: sl.color, align: 'right', rtlMode: true, valign: 'middle', isTextBox: true, margin: 0, fit: 'shrink' });
        y = TOP;
      }
      function need(h) { if (!slide || y + h > BOTTOM) open(); }
      sl.blocks.forEach(function (b) {
        if (b.alt) { b.alt.forEach(addTable); return; }
        if (b.type === 'chart') {
          var h = Math.max(2.3, Math.min(b.h, BOTTOM - TOP));
          if (slide && BOTTOM - y >= 2.3) h = Math.min(h, BOTTOM - y - 0.1);
          need(h);
          addChart(slide, b, b.opts.half ? X : X, y, b.opts.half ? 6.0 : W, h);
          y += h + 0.15;
          return;
        }
        if (b.type === 'image') {
          open();
          var r = Math.min(W / (b.im.w || 1), (BOTTOM - TOP) / (b.im.h || 1)), iw = (b.im.w || 1) * r, ih = (b.im.h || 1) * r;
          slide.addImage({ data: b.im.data, x: X + (W - iw) / 2, y: TOP + (BOTTOM - TOP - ih) / 2, w: iw, h: ih, altText: txt(b.im.name) });
          return;
        }
        addTable(b);
      });
      if (!slide) open();

      /* טבלה שמתחלקת בין שקפים לפי הערכת גובה */
      function addTable(b) {
        var opts = b.opts, fs = opts.fs || FS, tint = TINT[sl.color] || TINT[C.blue];
        var total = b.colW.reduce(function (a, c) { return a + c; }, 0), scale = W / total;
        var colW = b.colW.map(function (w) { return w * scale; });
        var headRows = [];
        if (opts.heading) headRows.push({ kind: 'heading', cells: [{ t: opts.heading, at: 0, span: colW.length }] });
        if (b.head) headRows.push({ kind: 'head', cells: b.head.map(function (t, i) { return { t: t, at: i }; }) });
        var queue = b.rows.map(function (r) { return r.slice(); });
        var headH = headRows.reduce(function (s, r) { return s + rowHeight(r.cells, colW, fs); }, 0);
        while (queue.length) {
          need(headH + 0.5);
          var avail = BOTTOM - y - headH, used = 0, rows = [];
          while (queue.length) {
            var r = queue[0], h = rowHeight(r.map(function (t, i) { return { t: t, at: i }; }), colW, fs);
            if (used + h <= avail) { rows.push(queue.shift()); used += h; continue; }
            var fullPage = BOTTOM - TOP - headH;
            if (h > fullPage || (avail - used > 1.2 && h > 1.2)) {
              var maxL = Math.floor((avail - used - PAD) / LINE);
              if (maxL >= 2) {
                var first = [], rest = [];
                r.forEach(function (t, i) { var c = cutText(t, colW[i], maxL); first.push(c[0]); rest.push(c[1]); });
                rows.push(first); queue[0] = rest; used = avail;
                continue;
              }
            }
            break;
          }
          if (!rows.length) { open(); continue; }
          var data = headRows.map(function (hr) {
            return hr.kind === 'heading'
              ? [cell(hr.cells[0].t, { bold: true, fill: tint, colspan: colW.length, fs: fs })]
              : hr.cells.map(function (c) { return cell(c.t, { bold: true, fill: opts.darkHead ? C.dark : tint, color: opts.darkHead ? 'FFFFFF' : C.ink, fs: fs }); }).reverse();
          }).concat(rows.map(function (row) {
            return row.map(function (t, i) {
              var lab = opts.labelFirst && i === 0;
              return cell(t, { bold: lab, fill: lab ? (opts.labelFill || 'F2F2F2') : null, fs: fs });
            }).reverse();
          }));
          slide.addTable(data, { x: X, y: y, w: W, colW: colW.slice().reverse(), fontFace: FONT, fontSize: fs, border: { type: 'solid', pt: 0.75, color: C.line }, valign: 'top', autoPage: false });
          y += headH + used + 0.22;
          if (queue.length) open();
        }
      }
    });
    return { pres: pres, missing: out.missing };
  }

  /* ===== הצגה דיגיטלית: בעיצוב של מעגל, סגול וזהב (מיטל, 7.11.26) =====
     צבעי התחומים של PowerPoint מתורגמים לפלטה של מעגל: צבע מבטא לכל תחום, וגוון רך לכותרות הטבלה */
  var HC = { '3088C9': '4A2F52', '156082': '4A2F52', '359937': '5E7D6F', 'EB5859': 'B8791C', '9481BB': '6F4F78', 'A2752C': 'B8791C', 'EEAC34': 'D9A441' };
  var HT = { '4A2F52': 'F0E9F1', '5E7D6F': 'E3E9DC', 'B8791C': 'F3E6CF', '6F4F78': 'EDE4EF' };
  function hc(c) { return HC[c] || c; }
  var RING = '<svg class="dk-ring" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke-width="17" stroke-linecap="round" transform="rotate(-62 50 50)">' +
    '<circle cx="50" cy="50" r="38" stroke="currentColor" stroke-dasharray="132 239"/><circle cx="50" cy="50" r="38" stroke="#C4862A" stroke-dasharray="26 239" stroke-dashoffset="-164"/>' +
    '<circle cx="50" cy="50" r="38" stroke="#7F9A8E" stroke-dasharray="20 239" stroke-dashoffset="-204"/></g></svg>';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* כיתוב ארוך מתחת לעמודות נשבר לשורות ברוחב העמודה, כדי שלא יעלה על השכן (31.12.26) */
  function wrapLabel(l, max) {
    var lines = [];
    String(l == null ? '' : l).split(/\s+/).forEach(function (w) {
      var last = lines.length - 1;
      if (last >= 0 && (lines[last] + ' ' + w).length <= max) lines[last] += ' ' + w; else lines.push(w);
    });
    return lines;
  }
  function chartHtml(b) {
    var data = b.series, O = b.opts, labels = data[0].labels, colors = O.colors.map(hc);
    var maxV = O.percent || O.max100 ? 100 : Math.max.apply(null, data.map(function (d) { return Math.max.apply(null, d.values.concat([1])); }));
    var W0 = 720, H0 = 230, base = 195, top = 22, group = W0 / labels.length, bar = Math.min(62, (group * 0.72) / data.length);
    var wrapped = labels.map(function (l) { return wrapLabel(l, Math.max(6, Math.floor((group - 6) / 6.6))); });
    var rows = Math.max.apply(null, wrapped.map(function (w) { return w.length; })), labFs = rows > 1 ? 13 : 14, valFs = bar < 30 ? 11.5 : 14;
    H0 += (rows - 1) * 15;
    var h = '<figure class="dk-chart' + (O.big ? ' big' : '') + '">' + (O.title && !O.big ? '<figcaption>' + esc(O.title) + '</figcaption>' : '') + '<svg viewBox="0 0 ' + W0 + ' ' + H0 + '" role="img" aria-label="' + esc(O.title || 'גרף') + '">';
    labels.forEach(function (l, i) {
      /* השנה הראשונה בצד ימין */
      var gx = W0 - group * (i + 1), start = gx + (group - bar * data.length) / 2;
      data.forEach(function (d, j) {
        var val = d.values[i], bh = (val / maxV) * (base - top), x = start + bar * (data.length - 1 - j);
        if (val != null) {
          h += '<rect x="' + x.toFixed(1) + '" y="' + (base - bh).toFixed(1) + '" width="' + (bar - 3).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="4" fill="#' + colors[j % colors.length] + '"></rect>';
          h += '<text x="' + (x + (bar - 3) / 2).toFixed(1) + '" y="' + (base - bh - 6).toFixed(1) + '" text-anchor="middle" font-size="' + valFs + '" font-weight="700">' + val + (O.percent ? '%' : '') + '</text>';
        }
      });
      h += '<text x="' + (gx + group / 2).toFixed(1) + '" y="' + (base + 21) + '" text-anchor="middle" font-size="' + labFs + '" class="lab">' + wrapped[i].map(function (w, k) { return '<tspan x="' + (gx + group / 2).toFixed(1) + '"' + (k ? ' dy="15"' : '') + '>' + esc(w) + '</tspan>'; }).join('') + '</text>';
    });
    h += '<line x1="0" x2="' + W0 + '" y1="' + base + '" y2="' + base + '" stroke="#616868" stroke-width="1.5"></line></svg>';
    if (O.legend) h += '<div class="dk-legend">' + data.map(function (d, j) { return '<span><i style="background:#' + colors[j % colors.length] + '"></i>' + esc(d.name) + '</span>'; }).join('') + '</div>';
    return h + '</figure>';
  }
  function tableHtml(b, accent) {
    var O = b.opts, tint = HT[accent] || HT['4A2F52'], total = b.colW.reduce(function (a, c) { return a + c; }, 0);
    var h = '<table class="dk-tb' + (b.head ? '' : ' kv') + '"><colgroup>' + b.colW.map(function (w) { return '<col style="width:' + (w / total * 100).toFixed(1) + '%">'; }).join('') + '</colgroup>';
    if (O.heading || b.head) h += '<thead>';
    if (O.heading) h += '<tr><th colspan="' + b.colW.length + '" class="hd" style="background:#' + accent + '">' + esc(O.heading) + '</th></tr>';
    if (b.head) h += '<tr>' + b.head.map(function (t) { return '<th style="background:#' + tint + '">' + esc(t) + '</th>'; }).join('') + '</tr>';
    if (O.heading || b.head) h += '</thead>';
    h += '<tbody>' + b.rows.map(function (r, ri) {
      return '<tr>' + r.map(function (t, i) {
        var lab = O.labelFirst && i === 0, l = b.head && b.head[i] ? ' data-l="' + esc(b.head[i]) + '"' : '';
        var cls = lab ? 'lab' : O.trendCol === i && t ? 'trend' + (t.charAt(0) === '▲' ? ' up' : t.charAt(0) === '▼' ? ' down' : '') : '';
        /* צבע לתא (מיטל, 11.12.26): O.mk['שורה,עמודה'] = good (ירוק) · bad (אדום) · up/down (חץ קטן בלי צבע). רק בהצגה וב-PDF, לא ב-PowerPoint */
        var mk = O.mk && O.mk[ri + ',' + i];
        if (mk) cls = (cls ? cls + ' ' : '') + 'mk-' + mk;
        return '<td' + l + (cls ? ' class="' + cls + '"' : '') + '>' + esc(t) + '</td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody></table>';
    return h;
  }
  /* ===== בלוקים חזותיים (7.12.26) ===== */
  var IC = {
    target: '<svg class="dk-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/></svg>',
    flag: '<svg class="dk-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>',
    chart: '<svg class="dk-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h16"/><path d="M7 16v-5M12 16V7M17 16v-8"/></svg>',
    star: '<svg class="dk-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>'
  };
  function lines(t) { return esc(t); }
  function goalHtml(b) {
    var h = '<section class="dk-goal"><header><span class="gn">' + esc(b.n) + '</span><h3>' + lines(b.title || 'טרם נכתב') + '</h3></header>';
    if (b.acts.length || b.res.length) {
      h += '<div class="gb' + (b.acts.length && b.res.length ? '' : ' one') + '">';
      if (b.acts.length) h += '<div class="gc"><h4>' + esc(b.heads[0]) + '</h4><ul>' + b.acts.map(function (t) { return '<li>' + lines(t) + '</li>'; }).join('') + '</ul></div>';
      if (b.res.length) h += '<div class="gc"><h4>' + esc(b.heads[1]) + '</h4><div class="chips">' + b.res.map(function (t) { return '<span>' + lines(t) + '</span>'; }).join('') + '</div></div>';
      h += '</div>';
    }
    if (b.meas.length) h += '<div class="gm">' + IC.target + '<b>' + esc(b.heads[2]) + '</b><ul>' + b.meas.map(function (t) { return '<li>' + lines(t) + '</li>'; }).join('') + '</ul></div>';
    return h + '</section>';
  }
  function dl(items) { return '<dl>' + items.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + lines(r[1]) + '</dd></div>'; }).join('') + '</dl>'; }
  function zonesHtml(b) {
    var h = '<div class="dk-mg">' + (b.lead ? '<p class="mg-lead">רכז.ת המגמה / מורה מוביל: <b>' + esc(b.lead) + '</b></p>' : '');
    if (b.chal) h += '<div class="mg-chal">' + IC.flag + '<div><b>האתגר הפדגוגי המרכזי לתשפ"ז</b><p>' + lines(b.chal) + '</p></div></div>';
    if (b.zones.length) h += '<div class="mg-z n' + b.zones.length + '">' + b.zones.map(function (z) { return '<section class="mg-zone"><h3>' + esc(z.t) + '</h3>' + dl(z.items) + '</section>'; }).join('') + '</div>';
    return h + '</div>';
  }
  function pairHtml(b) {
    /* r[2]: 'pr' (גאווה) או 'ch' (אתגר, מודגש). בלי r[2] — הראשון גאווה והשני אתגר, כמו קודם */
    return '<div class="dk-pair">' + b.items.map(function (r, i) { var k = r[2] || (i ? 'ch' : 'pr'); return '<section class="' + k + '">' + (k === 'ch' ? IC.flag : IC.star) + '<div><h3>' + esc(r[0]) + '</h3><p>' + lines(r[1]) + '</p></div></section>'; }).join('') + '</div>';
  }
  function pillarsHtml(b) {
    var any = b.items.some(function (p) { return p.focus; });
    return '<div class="dk-pil' + (any ? ' has-focus' : '') + '" style="--n:' + b.items.length + '">' + b.items.map(function (p) {
      return '<section class="pil' + (p.focus ? ' on' : '') + '"><h3>' + (p.focus ? '<span class="fb">מוקד השנה</span>' : '') + esc(p.name) + '</h3>' + dl(p.rows) + '</section>';
    }).join('') + '</div>';
  }
  function statsHtml(b) {
    /* r[2]: good / bad — צבע לכרטיס (11.12.26). b.text: הכול כטקסט, בלי מספר גדול */
    return '<div class="dk-stats' + (b.text ? ' txtonly' : '') + '">' + b.items.map(function (r) {
      var v = txt(r[1]), big = !b.text && v.length <= 14;
      return '<div class="st' + (r[2] ? ' mk-' + r[2] : '') + '"><span>' + esc(r[0]) + '</span><b class="' + (big ? 'big' : 'txt') + '">' + lines(v || '—') + '</b></div>';
    }).join('') + '</div>';
  }
  function groupGoals(blocks) {
    var out = [];
    blocks.forEach(function (b) {
      var last = out[out.length - 1];
      if (b.type === 'goal') { if (Array.isArray(last)) last.push(b); else out.push([b]); }
      else out.push(b);
    });
    return out;
  }
  /* לו"ז הוועדה (מיטל, 11.12.26: "מעוצב יותר", עם השמות): שורה לכל חלק — דקות בעיגול, מה, ומי מציג.ה */
  function agendaHtml(b) {
    return '<ol class="dk-lz">' + b.items.map(function (r) {
      return '<li' + (r[0] ? '' : ' class="end"') + '><span class="lz-t">' + (r[0] ? '<b>' + esc(r[0]) + '</b><small>דקות</small>' : '') + '</span><span class="lz-w">' + esc(r[1]) + '</span><span class="lz-p">' + esc(r[2]) + '</span></li>';
    }).join('') + '</ol>';
  }
  /* סיכום הוועדה הקודמת בראש התחום: שורה רגילה לכל החלטה (מיטל, 11.12.26) */
  function prevHtml(b) {
    return '<div class="dk-prev"><b>' + esc(b.label) + ':</b><ul>' + b.items.map(function (r) {
      return '<li>' + esc(r[0]) + ' <span class="pst">' + esc(r[1]) + '</span>' + (r[2] ? ' <span class="pnote">· ' + esc(r[2]) + '</span>' : '') + '</li>';
    }).join('') + '</ul></div>';
  }
  function blockHtml(b, accent) {
    if (b.type === 'table') return tableHtml(b, accent);
    if (b.type === 'chart') return chartHtml(b);
    if (b.type === 'goal') return goalHtml(b);
    if (b.type === 'zones') return zonesHtml(b);
    if (b.type === 'pair') return pairHtml(b);
    if (b.type === 'pillars') return pillarsHtml(b);
    if (b.type === 'stats') return statsHtml(b);
    if (b.type === 'agenda') return agendaHtml(b);
    if (b.type === 'prevline') return prevHtml(b);
    return '<img class="dk-img" data-img="' + esc(b.im.id) + '" alt="' + esc(b.im.name) + '">';
  }
  /* meta: { n, of, kind, live } — מספר השקף ושם המצגת, בפס העליון. live: בהצגה (לא ב-PDF) מופיעים כפתורי "נתונים נוספים" */
  function toHtml(sl, meta) {
    meta = meta || {};
    if (sl.cover) {
      var c = sl.cover;
      return '<div class="dk-cover">' + RING + '<div class="dk-plate"><img src="logo-minhal.png" alt="המנהל להכשרה מקצועית · משרד העבודה"></div>' +
        '<div class="dk-hero"><p class="k">מעגל · הוועדה המלווה</p><h2>ועדה מלווה ' + esc(c.year) + '</h2><p class="g">תוכנית עבודה · חינוך יוצר בית ספר מקצועי</p>' +
        '<p class="sc">' + esc(c.school) + '</p>' + (c.date ? '<p class="dt">' + esc(c.date) + '</p>' : '') + (c.rec ? '<p class="s">רשם.ת פרוטוקול הוועדה: ' + esc(c.rec) + '</p>' : '') + '</div></div>';
    }
    var accent = hc(sl.color);
    return '<div class="dk-bar"><img src="logo-minhal.png" alt=""><span class="sep"></span><span class="dk-lock">' + RING + '<b>מעגל</b><small>הוועדה המלווה</small></span>' +
      (meta.of ? '<span class="dk-cnt">' + esc(meta.kind || '') + ' · ' + meta.n + ' מתוך ' + meta.of + '</span>' : '') + '</div>' +
      '<div class="dk-main" style="--ac:#' + accent + '">' + (sl.kick ? '<div class="dk-kick">' + esc(sl.kick) + '</div>' : '') + '<h2 class="dk-title">' + esc(sl.title) + '</h2>' + (sl.src ? '<p class="dk-src">' + esc(sl.src) + '</p>' : '') + '<div class="dk-body">' + (sl.blocks.length > 1 && sl.blocks.every(function (b) { return b.type === 'image'; })
        /* כמה תמונות בשקף אחד: רשת (מיטל, 20.12.26) */
        ? '<div class="dk-imgs n' + sl.blocks.length + '">' + sl.blocks.map(function (b) { return blockHtml(b, accent); }).join('') + '</div>'
        : groupGoals(sl.blocks).map(function (b) {
        /* יעדים רצופים זה לצד זה, עד שלושה בשורה: בשקף רחב זה נקרא יותר טוב מערימה */
        if (!Array.isArray(b)) return blockHtml(b, accent);
        /* יעד ארוך בעמודה צרה מכריח הקטנה של כל השקף: מעל 220 תווים ליעד שתי עמודות, מעל 400 אחד מתחת לשני */
        var avg = b.reduce(function (a, g) { return a + [g.title].concat(g.acts, g.res, g.meas).join('').length; }, 0) / b.length;
        var cols = Math.min(b.length, avg > 400 ? 1 : avg > 220 ? 2 : 3);
        return '<div class="dk-goals n' + cols + '">' + b.map(goalHtml).join('') + '</div>';
      }).join('')) +
      (meta.live && sl.more && sl.more.length ? '<div class="dk-more">' + sl.more.map(function (m, i) {
        return '<button type="button" class="dk-morebtn" data-more="' + i + '">' + IC.chart + esc(m.label) + '<span aria-hidden="true">←</span></button>';
      }).join('') + '</div>' : '') + '</div></div>';
  }

  return { collect: collect, agenda: agenda, toPptx: toPptx, toHtml: toHtml, filled: filled };
})();
