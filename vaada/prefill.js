/* ועדה מלווה — הערך של שדה בטופס (5.11.26).
   סדר העדיפות: מה שבית הספר שמר, נתון מוכן (V.seed), ומה שכבר ידוע במערכת (מפקח, מגמות, בעלי תפקידים, אקלים).
   שמירה של ריק נחשבת שמירה: הנתון המוכן לא חוזר. ערך שלא נמצא נשאר ריק.
   למצגת (deckValue): נתון מוכן של שנה קודמת נכנס רק אחרי שבית הספר אישר אותו, חוץ מטבלאות שיש בהן שורת שנה.
   ES5 בלבד, בלי תלות ב-app.js. */
window.VAADA_PREFILL = (function () {
  'use strict';

  /* התאמת שורות הטבלה לשמות התפקידים בנספח */
  var ROLE_MATCH = { 'מנהל.ת': /^מנהל/, 'סגן.ית מנהל.ת': /סגן/, 'רכז פדגוגי': /פדגוג/, 'רכז חניכות': /חניכות/, 'רכז חברתי': /חברתי/, 'יועץ/יועצים': /יוע[ץצ]|ייעוץ/, 'מת"לית': /מת.?ל/, 'רכז הכלה ושילוב': /הכלה|שילוב/ };

  /* בנספח רכז.ת פדגוגי.ת וסגן.ית מנהל.ת רשומים תחת שם משולב אחד, והפירוט אומר מי מהם (מיטל, 31.12.26).
     בלי פירוט = רכז.ת פדגוגי.ת. סגן.ית רק למי שסומן.ה כך */
  var COMBO = 'רכז.ת פדגוגי.ת · סגן.ית מנהל.ת';
  function roleName(r) {
    if (str(r.role).trim() !== COMBO) return str(r.role);
    var d = str(r.detail).trim();
    return d === 'שני התפקידים' ? 'רכז.ת פדגוגי.ת וסגן.ית מנהל.ת' : /סגן/.test(d) ? 'סגן.ית מנהל.ת' : 'רכז.ת פדגוגי.ת';
  }
  /* הפירוט להצגה: בתפקיד המשולב הוא כבר בשם */
  function roleDetail(r) { return str(r.role).trim() === COMBO ? '' : str(r.detail); }

  function str(x) { return x == null ? '' : String(x); }
  function filled(x) {
    if (x == null) return false;
    if (typeof x === 'string') return x.trim() !== '';
    if (Array.isArray(x)) return x.some(filled);
    if (typeof x === 'object') return Object.keys(x).some(function (k) { return filled(x[k]); });
    return true;
  }
  function savedData(V, secId) { return ((V.secs || {})[secId] || {}).data || {}; }
  function isSaved(V, secId, f) { return savedData(V, secId)[f.k] !== undefined; }
  function seedOf(V, secId, f) {
    if (V.v && V.v.status === 'closed') return null;
    var e = ((V.seed || {})[secId] || {})[f.k];
    return e && filled(e.v) ? e : null;
  }

  function megamotRows(V, f) {
    var m = (V.school || {}).megamot || [];
    if (f.prefill === 'megamot') return m.map(function (x) { return [x[0], x[1]]; });
    if (f.prefill === 'megamotName') return m.map(function (x) { return [x[0]]; });
    return [];
  }
  /* שמות מהנספח. חברות בהנהלה והכשרה ממלאים ידנית */
  function rolesRows(V, f) {
    return f.rows.map(function (l) {
      var names = V.tuva.roles.filter(function (r) { return !r.vacant && r.name && ROLE_MATCH[l] && ROLE_MATCH[l].test(roleName(r)); }).map(function (r) { return r.name; });
      /* המנהל.ת לא ברשימת הנספח: השם מקובץ המנהלים */
      var pr = ((V.seed || {}).sipur || {}).principal;
      if (l === 'מנהל.ת' && !names.length && pr && filled(pr.v)) names = [pr.v];
      return [names.join(', '), '', ''];
    });
  }
  /* סדר העמודות: קהל, ממד, תשפ"ד, תשפ"ה, תשפ"ו, בתי ספר דומים. תא חסר נשאר ריק */
  function aklimRows(V) {
    return ((V.tuva || {}).aklim || []).map(function (r) {
      return [str(r['קהל']) + (str(r['יחידה']) ? ' · ' + str(r['יחידה']) : ''), str(r['ממד']), str(r['תשפ"ד']), str(r['תשפ"ה']), str(r['תשפ"ו']), str(r['השוואה'])];
    });
  }

  function isTuvaField(secId, f) { return (secId === 'koach' && f.k === 'roles') || f.prefill === 'aklim'; }
  /* מה שידוע במערכת, בלי מה שנשמר ובלי נתון מוכן */
  function known(V, secId, f) {
    if (secId === 'sipur' && f.k === 'sup') return ((V.school || {}).sups || []).join(' · ');
    if (secId === 'koach' && f.k === 'roles' && (V.tuva || {}).roles) return rolesRows(V, f);
    if (f.prefill === 'aklim') return aklimRows(V);
    if (f.t === 'table' && f.add) return megamotRows(V, f);
    if (f.t === 'repeat' && f.prefill) return megamotRows(V, f).map(function (r) { return { name: r[0] }; });
    return undefined;
  }

  function value(V, secId, f) {
    if (isSaved(V, secId, f)) return savedData(V, secId)[f.k];
    var e = seedOf(V, secId, f);
    return e ? e.v : known(V, secId, f);
  }
  /* נתוני המשרד (V.rasmi מהשרת, Rasmi.js) גוברים על מה שבית הספר הקליד (מיטל, 11.12.26: "אלו הנתונים הרשמיים").
     היום: נתוני גמר — מספר בוגרים = לומדים בפעולות מסיימות, זכאים = זכאים לתעודת גמר, בכל שנה שיש לה נתון.
     מחזיר מטריצה כמו הטבלה, null בתא בלי נתון רשמי (שם בית הספר ממלא). מה שבית הספר שמר נשאר בשמירה, רק לא מוצג.
     ועדה סגורה לא מקבלת: הפרוטוקול קפוא */
  var RASMI_LABEL = 'נתון רשמי · משרד העבודה';
  var YEAR_NUM = { 'תשפ"ב': '5782', 'תשפ"ג': '5783', 'תשפ"ד': '5784', 'תשפ"ה': '5785', 'תשפ"ו': '5786' };
  function official(V, secId, f) {
    var R = V.rasmi;
    if (!R || !R.z || (V.v && V.v.status === 'closed') || secId !== 'gmar' || f.k !== 'elig' || !f.rows) return null;
    var any = false, out = f.rows.map(function (l) {
      var z = R.z[YEAR_NUM[l]];
      if (!z) return null;
      var r = [z.lomdim, z.zakaim].map(function (x) { return x == null || x === '' ? null : String(x); });
      if (r[0] != null || r[1] != null) { any = true; return r; }
      return null;
    });
    return any ? out : null;
  }
  /* למצגת: מה שמתאים להציג כנתון של השנה. שדה בלי שורת שנה (צוות, שילוב, בעלי תפקידים) עובר רק אחרי אישור בית הספר */
  var DECK_SEED = { netunim: { students: 1, classes: 1 }, gmar: { elig: 1 }, taasuka: { yod_a: 1, yod_b: 1 }, sipur: { principal: 1 }, aklim: { scores: 1 } };
  function deckValue(V, secId, f) {
    var base;
    if (isSaved(V, secId, f)) base = savedData(V, secId)[f.k];
    else {
      var e = seedOf(V, secId, f);
      base = e && (DECK_SEED[secId] || {})[f.k] ? e.v : known(V, secId, f);
    }
    return withOfficial(V, secId, f, base);
  }
  /* הערך עם נתוני המשרד במקומם. בשימוש במצגת, ב-PDF ובתצוגה לקריאה */
  function withOfficial(V, secId, f, base) {
    var O = official(V, secId, f);
    if (!O) return base;
    return O.map(function (o, i) {
      var r = ((base || [])[i] || []).slice();
      while (r.length < f.cols.length) r.push('');
      if (o) o.forEach(function (x, j) { if (x != null) r[j] = x; });
      return r;
    });
  }
  /* מאיפה הגיע ערך שעוד לא נשמר. ריק: אין מה לסמן */
  function source(V, secId, f) {
    if (isSaved(V, secId, f)) return '';
    var e = seedOf(V, secId, f);
    if (e) return str(e.src);
    return isTuvaField(secId, f) && filled(known(V, secId, f)) ? 'תובה' : '';
  }
  /* יש בתחום נתון מוכן שעוד לא נשמר */
  function hasAny(V, secId) {
    var sec = VAADA.section(V.v.stage, secId);
    return !!sec && sec.fields.some(function (f) { return source(V, secId, f) !== ''; });
  }

  return { roleName: roleName, roleDetail: roleDetail, value: value, deckValue: deckValue, source: source, hasAny: hasAny, official: official, withOfficial: withOfficial, RASMI_LABEL: RASMI_LABEL };
})();
