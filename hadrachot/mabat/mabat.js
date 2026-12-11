/* ============================================================
   מבט המפקח.ת — קריאה בלבד
   נטען לפי mabat/?i=<slug> מתוך window.TS_INSPECTORS.
   הסדר (10.12.26): בתי הספר שבפיקוחי → המדריכים שבאחריותי (מקופל) →
   תחומי הדעת שבאחריותי (מקופל). מציג רק את בתי הספר והמקצועות של המפקח.ת:
   אין כאן נתוני מפקחים אחרים, אין עריכה ואין מחיקה.
   ============================================================ */

const inspectorSlug = TS.urlParam('i', '');
const INSP = (window.TS_resolveInspector ? window.TS_resolveInspector(inspectorSlug) : null);

let state = {
  teachers: [],
  guides: [],
  // מרחב המדריכה — שלוש מפות לפי slug. ריק עד שהשרת מחזיר (או אם הפריסה
  // עדיין בלי guide.workspace — אז הכרטיסים פשוט מציגים 0 ולא נשברים).
  ws: { files: {}, messages: {}, hours: {} }
};
let currentSubject = '';   // '' = כל המקצועות שבאחריותי
let currentTrack = '';     // '' = הכל · 'bagrut' · 'gemer'

document.addEventListener('DOMContentLoaded', async () => {
  document.getElementById('teacher-search').addEventListener('input', renderTeachers);
  if (!INSP) { renderNoInspector(); return; }
  initGuideWorkspaceUI();
  await loadData();
  reportSeen();
});

/* תיעוד פתיחה (16.9.26) — ראו את אותה פונקציה ב-guide/dashboard.js.
   בלי await ובתוך try: כשל כאן לא ייראה למפקח.ת ולא יעכב את הדף. */
function reportSeen() {
  if (!INSP || !INSP.slug) return;
  // מיטל נכנסת מדף האדמין — לא פתיחה של המפקח.ת
  if (new URLSearchParams(location.search).get('by') === 'admin') return;
  // כניסת מטה (staff.js, 24.9.26) — צפייה של מיטל/רויטל אינה פתיחה של הקישור
  try { if (((window.TS_staff && TS_staff.get()) || {}).roles.some(r => r.role === 'ministry')) return; } catch (e) {}
  try {
    TS.api('link.seen', { kind: 'inspector', slug: INSP.slug, name: INSP.name || '' },
           { cache: 'no' });
  } catch (e) { /* לא שובר את הדף */ }
}

async function loadData() {
  if (!TS.getAppsScriptUrl()) { renderNoInspector(); return; }

  state.guides = (window.TS_guidesOfInspector ? window.TS_guidesOfInspector(INSP.slug) : []);

  /* 23.9.26 — רשימת המורים נטענת לבד, ורק אחריה מרחב המדריכה והנוכחות.
     קודם שלוש הקריאות רצו במקביל והטבלה חיכתה לאיטית שבהן: Apps Script מטפל
     בבקשות של אותו משתמש בטור, וכשקריאה אחת נופלת ל-404 רגעי (302→404) הניסיון
     החוזר שלה נעמד בתור מאחורי השתיים האחרות. נמדד בחי: 35 שניות של "טוען..."
     בלי שום חיווי, והמפקחת הבינה שהדף לא נטען. */
  const container = document.getElementById('teachers-container');
  const hint = setTimeout(() => {
    if (container && /^טוען/.test(container.textContent.trim())) {
      container.innerHTML = `<div class="empty" style="padding:32px; line-height:1.8;">
        עדיין טוען…<br><span style="color:var(--text-muted); font-size:14px;">השרת מושך את רשימת המורים. לפעמים זה לוקח עד חצי דקה — לא צריך לרענן.</span></div>`;
    }
  }, 6000);

  /* בתי הספר שבפיקוחי (10.12.26, מיטל): כל מפקח.ת פדגוגי.ת אחראי.ת קודם כל על
     בתי ספר — לפי פריסת הפיקוח באתר. בתי הספר הם המקטע הראשון בדף, לכל המפקחים.
     ההתאמה לפי מזהה בית הספר, ולגיבוי לפי השם.
     רביב ושרונה (bySchool, 8.10.26) בלי מקצוע: אצלם גם "המורים שלי" = מורי בתי הספר. */
  let mySchools = null;
  try {
    const m = await (await fetch('../_data/inspector-map-2027.json', { cache: 'no-cache' })).json();
    mySchools = { ids: {}, names: {}, list: [] };
    (m.schools || []).filter(s => s.inspector === INSP.name).forEach(s => {
      const name = String(s.name || '').trim();
      mySchools.ids[s.id] = s.id; mySchools.names[name] = s.id;
      mySchools.list.push({ id: s.id, name: name });
    });
    mySchools.list.sort((a, b) => a.name.localeCompare(b.name, 'he'));
  } catch (e) {
    if (INSP.bySchool) { clearTimeout(hint); renderApiError(); return; }
    mySchools = null;   // מפקח.ת עם מקצועות — המבט המקצועי ממשיך לעבוד גם בלי הפריסה
  }
  state.schools = mySchools ? mySchools.list : null;

  const res = await TS.api('teachers.list', {});
  clearTimeout(hint);

  if (!res || !res.ok) {
    renderApiError();
  } else {
    const teachers = [];        // "המורים שלי": במקצועות שבאחריותי (או בבתי הספר — רביב ושרונה)
    const schoolTeachers = [];  // כל המורים בבתי הספר שבפיקוחי, בכל המקצועות
    (res.data || []).forEach(t => {
      const sector = t.sector || 'kelali';
      const schoolId = mySchools
        ? (mySchools.ids[t.school] || mySchools.names[String(t.schoolName || '').trim()] || '') : '';
      /* הצלבה של subjects×sectors לא מספיקה מאז 9.9.26: יששכר הוא תנ"ך ארצי
         ובנוסף רבי המלל במגזר החרדי בלבד, וליאת ארצית באנגלית ובספרות אבל לא
         בעברית לדוברי ערבית. TS_inspectorCovers היא הבדיקה היחידה הנכונה. */
      const mine = INSP.bySchool ? !!schoolId : window.TS_inspectorCovers(INSP, t.subject, sector);
      if (!mine && !schoolId) return;
      const netKey = (t.network || '').toString().replace(/^net_/, '');
      const row = ({
        id: t.id,
        name: t.name || '',
        subject: t.subject,
        schoolName: t.schoolName || '— ללא שיוך —',
        network: netKey,
        networkName: TS.netById(netKey).name || netKey,
        type: t.type === 'gemer' ? 'gemer' : 'bagrut',
        sector: sector,
        // לחישוב הנוכחות: שיוך לקבוצת המדריכ/ה לפי יח"ל (שירה/גל), כמו בדשבורד המדריכ/ה
        units: (t.units || '').toString().trim(),
        school: t.school || '',
        trainingStatus: String(t.trainingStatus || ''),
        mySchoolId: schoolId
      });
      if (mine) teachers.push(row);
      if (schoolId) schoolTeachers.push(row);
    });
    state.schoolTeachers = schoolTeachers;

    teachers.sort((a, b) => {
      if (a.subject !== b.subject) return a.subject.localeCompare(b.subject, 'he');
      if (a.schoolName !== b.schoolName) return a.schoolName.localeCompare(b.schoolName, 'he');
      return a.name.localeCompare(b.name, 'he');
    });
    state.teachers = teachers;
    if (INSP.bySchool && mySchools) {
      /* רביב ושרונה: המקצועות והמדריכים נגזרים מהמורים שבבתי הספר.
         שאר המפקחים: המקצועות מ-coverage והמדריכים מ-TS_guidesOfInspector — לא משתנים. */
      INSP.subjects = Array.from(new Set(teachers.map(t => t.subject))).sort((a, b) => a.localeCompare(b, 'he'));
      const all = window.TS_GUIDES || {};
      state.guides = Object.keys(all).map(k => Object.assign({ slug: k }, all[k])).filter(g =>
        teachers.some(t => window.TS_guideTeaches(g, t.subject) && (!(g.sectors || []).length || g.sectors.indexOf(t.sector) >= 0) && window.TS_guideHasSchool(g, t)));
    }
    renderAll();
    // שאלת ההשתלמות המקצועית (28.9.26) — מקטע מקופל מתחת למדריכות
    const trn = document.getElementById('training-card');
    if (trn && window.TS_training) {
      trn.hidden = false;
      TS_training.mount(document.getElementById('training-container'), teachers);
    }
  }

  // מרחב המדריכה והנוכחות — לא חוסמים את הטבלה. עד שהם מגיעים הכרטיסים
  // מציגים 0 והנוכחות "טוען נוכחות…", ואז מצטיירים מחדש.
  await Promise.all([
    loadWorkspace(),
    window.MEET_load ? window.MEET_load() : null
  ]);
  renderGuides();
  if (window.MEET_render) window.MEET_render();
  if (state.teachers.length) renderTeachers();
  if (state.schools) renderSchools();
}

// cache:'no' — קובץ שהועלה או הודעה שנשלחה חייבים להופיע מיד, לא אחרי TTL
async function loadWorkspace() {
  if (!state.guides.length) return;
  const slugs = state.guides.map(g => g.slug).join(',');
  const res = await TS.api('guide.workspace', { guides: slugs }, { cache: 'no' });
  if (res && res.ok && res.data) state.ws = res.data;
}

function renderNoInspector() {
  /* שני מקרים שונים, ואסור לבלבל ביניהם: קישור בלי ?i= (מישהו הגיע לכתובת
     החשופה), לעומת קישור עם slug שכבר אינו בפריסה — למשל מפקח.ת שיצא.ה
     מהפריסה. להגיד לו "הקישור חסר זיהוי" זה פשוט לא נכון, והוא ינסה שוב. */
  const stale = !!inspectorSlug;
  // ההודעה נכתבת ל-teachers-container, שנמצא בתוך המקטע המקופל — פותחים אותו
  const subjCard = document.getElementById('subjects-card');
  if (subjCard) subjCard.open = true;
  document.getElementById('page-title').textContent = stale ? 'המבט אינו פעיל' : 'לא זוהה מפקח.ת';
  document.getElementById('page-subtitle').textContent = 'המבט נפתח רק דרך הקישור האישי';
  document.getElementById('teachers-container').innerHTML = stale ? `
    <div class="empty" style="padding:40px; text-align:center;">
      <div style="font-size:17px; font-weight:700; margin-bottom:8px;">הקישור הזה אינו פעיל יותר</div>
      <div style="color:var(--text-muted); line-height:1.8;">
        פריסת הפיקוח עודכנה, והמבט שהקישור הזה הוביל אליו אינו קיים עוד.<br>
        לבירור — מיטל פלג.
      </div>
    </div>` : `
    <div class="empty" style="padding:40px; text-align:center;">
      <div style="font-size:17px; font-weight:700; margin-bottom:8px;">הקישור חסר את זיהוי המפקח.ת</div>
      <div style="color:var(--text-muted); line-height:1.8;">
        יש להיכנס דרך הקישור האישי שקיבלת (בצורה <code>mabat/?i=...</code>).<br>
        לא קיבלת קישור? פנו למיטל פלג.
      </div>
    </div>`;
  ['stat-teachers', 'stat-schools', 'stat-subjects', 'stat-guides']
    .forEach(id => document.getElementById(id).textContent = '0');
}

function renderApiError() {
  document.getElementById('page-title').textContent = INSP.name;
  document.getElementById('page-subtitle').textContent = (INSP.bySchool ? '' : INSP.subjects.join(' · ') + ' · ') + INSP.society;
  document.getElementById('user-name').textContent = INSP.name;
  document.getElementById('teachers-container').innerHTML = `
    <div class="empty" style="padding:40px; text-align:center;">
      <div style="font-size:17px; font-weight:700; margin-bottom:8px;">רשימת המורים לא נטענה</div>
      <div style="color:var(--text-muted); line-height:1.8;">
        תקלה רגעית בשרת. רעננו את העמוד בעוד רגע.<br>
        אם זה חוזר — פנו למיטל פלג.
      </div>
    </div>`;
  const sc = document.getElementById('schools-container');
  if (sc) { sc.innerHTML = document.getElementById('teachers-container').innerHTML; document.getElementById('schools-card').hidden = false; }
  ['stat-teachers', 'stat-schools'].forEach(id => document.getElementById(id).textContent = '—');
  document.getElementById('stat-subjects').textContent = INSP.subjects.length;
  document.getElementById('stat-guides').textContent = state.guides.length;
  // כרטיסי המדריכות עולים גם כשרשימת המורים נפלה — הקבצים, ההודעות
  // והשעות הפרטניות אינם תלויים בה, ואין סיבה לחסום אותם בגלל תקלה רגעית.
  renderGuides();
}

function renderAll() {
  const bagrutN = state.teachers.filter(t => t.type !== 'gemer').length;
  const gemerN = state.teachers.length - bagrutN;
  // בתי הספר שבפיקוחי — מהפריסה (גם בית ספר שעוד אין בו מורים רשומים נספר)
  const schools = state.schools ? state.schools.length : new Set(state.teachers.map(t => t.schoolName)).size;

  document.getElementById('user-name').textContent = INSP.name;
  document.getElementById('page-title').textContent = INSP.name;
  document.getElementById('page-subtitle').textContent =
    schools + ' בתי ספר בפיקוחי · ' +
    (INSP.bySchool ? '' : INSP.subjects.join(' · ') + ' (' + INSP.society + ') · ') +
    state.teachers.length + (INSP.bySchool ? ' מורים' : ' מורים במקצועות שלי') + ' (' + bagrutN + ' בגרות · ' + gemerN + ' גמר)';

  document.getElementById('stat-teachers').textContent = state.teachers.length;
  document.getElementById('stat-schools').textContent = schools;
  document.getElementById('stat-subjects').textContent = INSP.subjects.length;
  document.getElementById('stat-guides').textContent = state.guides.length;

  const st = document.getElementById('subjects-title');
  if (st && INSP.bySchool) st.textContent = 'כל המורים לפי מקצוע';
  renderSchools();
  renderGuides();
  if (window.MEET_render) window.MEET_render();
  renderTeachers();
}

/* בתי הספר שבפיקוחי (10.12.26) — המקטע הראשון בדף. שורה מקופלת לכל בית ספר
   מהפריסה, גם כשעוד אין בו מורים במנור. בפתיחה: כל המורים בבית הספר, בכל המקצועות. */
function renderSchools() {
  const box = document.getElementById('schools-container');
  const card = document.getElementById('schools-card');
  if (!box || !card) return;
  card.hidden = false;
  if (!state.schools) {
    box.innerHTML = '<div class="empty" style="padding:20px;">פריסת בתי הספר לא נטענה — רעננו את העמוד בעוד רגע.</div>';
    return;
  }
  if (!state.schools.length) {
    box.innerHTML = '<div class="empty" style="padding:20px;">לא נמצאו בתי ספר בפריסת הפיקוח שלך.</div>';
    return;
  }
  const open = {};
  box.querySelectorAll('details.sch-row[open]').forEach(d => { open[d.dataset.school] = 1; });
  const sumEl = document.getElementById('schools-summary');
  if (sumEl) sumEl.textContent = state.schools.length + ' בתי ספר · ' + state.schoolTeachers.length + ' מורים במנור';
  box.innerHTML = state.schools.map(s => {
    const rows = state.schoolTeachers.filter(t => t.mySchoolId === s.id).sort((a, b) =>
      a.subject.localeCompare(b.subject, 'he') || a.name.localeCompare(b.name, 'he'));
    const bagrutN = rows.filter(t => t.type !== 'gemer').length;
    const subjects = new Set(rows.map(t => t.subject)).size;
    const meta = rows.length
      ? `${rows.length} מורים · ${subjects} מקצועות · <span class="track-chip bagrut">בגרות ${bagrutN}</span> <span class="track-chip gemer">גמר ${rows.length - bagrutN}</span>`
      : 'עדיין אין מורים רשומים במנור';
    return `
      <details class="sch-row" data-school="${escapeAttr(s.id)}"${open[s.id] ? ' open' : ''}>
        <summary><span class="sch-name">${escapeHtml(s.name)}</span><span class="sch-meta">${meta}</span></summary>
        ${rows.length ? `<div class="table-wrap" style="border:none;">
          <table class="t-grid">
            <thead><tr><th>שם המורה</th><th>מקצוע</th><th>מסלול</th><th title="מפגשים שהשתתף בהם מתוך המפגשים שהתקיימו">נוכחות</th></tr></thead>
            <tbody>
              ${rows.map(t => `
                <tr>
                  <td class="school-row-name">${escapeHtml(t.name)}</td>
                  <td>${escapeHtml(t.subject)}</td>
                  <td><span class="track-chip ${t.type}">${t.type === 'gemer' ? 'גמר' : 'בגרות'}</span></td>
                  <td>${window.MEET_cell ? window.MEET_cell(t.id) : ''}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>` : ''}
      </details>`;
  }).join('');
}

const ICON_FILE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>';
const ICON_MSG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 1-3.9-.9L3 21l1.9-5a8.4 8.4 0 0 1-.9-3.9 8.4 8.4 0 0 1 8.4-9 8.4 8.4 0 0 1 8.6 8.4z"/></svg>';
const ICON_CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const ICON_CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>';

function wsOf(slug, kind) {
  return (state.ws && state.ws[kind] && state.ws[kind][slug]) || [];
}

/* כפתורי מרחב המדריכה (קבצים · הודעות · שעות · תוכנית) — משותפים לכרטיס
   הזמני שכאן ולכרטיס המלא ש-meet.js מצייר אחרי שהנוכחות נטענת (24.9.26). */
function guideActionsHtml(g) {
  const files = wsOf(g.slug, 'files').length;
  const msgs = wsOf(g.slug, 'messages').length;
  const hoursRows = wsOf(g.slug, 'hours');
  const plan = window.TS_planFor ? window.TS_planFor(g.slug) : null;
  const btn = (kind, icon, label, count) => `
    <button type="button" class="gm-btn" data-guide="${escapeAttr(g.slug)}" data-open="${kind}" title="${escapeAttr(label)} — ${escapeAttr(g.name)}">
      ${icon}<span>${label}</span><span class="n ${count ? '' : 'zero'}">${count}</span>
    </button>`;
  return `
    <div class="gm-actions">
      ${btn('files', ICON_FILE, 'קבצים', files)}
      ${btn('messages', ICON_MSG, 'הודעות', msgs)}
      ${btn('hours', ICON_CLOCK, 'שעות', hoursRows.length)}
      ${plan ? btn('plan', ICON_CAL, 'תוכנית', plan.meetings.length) : ''}
    </div>`;
}
function bindGuideActions(root) {
  root.querySelectorAll('[data-open]').forEach(b =>
    b.addEventListener('click', () => openGuideWorkspace(b.dataset.guide, b.dataset.open)));
}

/* כרטיס זמני — עד שהנוכחות נטענת. אחר כך meet.js (MEET_render) מחליף אותו
   בכרטיס המלא והמצומצם, באותו מקום. */
function renderGuides() {
  if (!state.guides.length) return;
  const card = document.getElementById('guides-card');
  card.hidden = false;
  const grid = document.getElementById('guides-grid');
  grid.classList.remove('gx');
  grid.innerHTML = state.guides.map(g => {
    const n = state.teachers.filter(t => window.TS_guideTeaches(g, t.subject) && window.TS_guideHasSchool(g, t)).length;
    const plan = window.TS_planFor ? window.TS_planFor(g.slug) : null;
    const nextMeet = plan && window.TS_nextMeeting ? window.TS_nextMeeting(plan) : null;
    return `
      <div class="guide-mini">
        <span class="gm-name">${escapeHtml(g.name)}</span>
        <span class="gm-sub">${escapeHtml(window.TS_guideSubjects(g).join(' · '))}</span>
        <span class="gm-count">${n} מורים</span>
        ${nextMeet ? `<span class="gm-next">המפגש הבא: ${escapeHtml(nextMeet.label)}</span>` : ''}
        ${guideActionsHtml(g)}
      </div>`;
  }).join('');
  bindGuideActions(grid);
}

// 1.5 ולא 1.50, 2 ולא 2.0
function fmtHours(n) {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  return Number.isInteger(v) ? String(v) : String(v);
}

function renderPills() {
  // סרגל מקצועות — רק המקצועות שבאחריות המפקח.ת
  const sBar = document.getElementById('subject-filter');
  const sPill = (val, label, n) => `
    <button type="button" class="subject-pill ${currentSubject === val ? 'active' : ''}" data-subject="${escapeAttr(val)}">
      ${escapeHtml(label)}${n !== null ? ` (${n})` : ''}
    </button>`;
  sBar.innerHTML = '<span class="filter-label">מקצוע</span>' +
    sPill('', 'הכל', state.teachers.length) +
    INSP.subjects.map(s => sPill(s, s, state.teachers.filter(t => t.subject === s).length)).join('');
  sBar.querySelectorAll('[data-subject]').forEach(b =>
    b.addEventListener('click', () => { currentSubject = b.dataset.subject; renderTeachers(); }));

  // סרגל מסלול — נספר בתוך המקצוע שנבחר
  const inSubject = state.teachers.filter(t => !currentSubject || t.subject === currentSubject);
  const bagrutN = inSubject.filter(t => t.type !== 'gemer').length;
  const gemerN = inSubject.length - bagrutN;
  const tBar = document.getElementById('track-filter');
  const tPill = (val, label, n) => `
    <button type="button" class="subject-pill ${currentTrack === val ? 'active' : ''}" data-track="${val}">
      ${label}${n !== null ? ` (${n})` : ''}
    </button>`;
  tBar.innerHTML = '<span class="filter-label">מסלול</span>' +
    tPill('', 'הכל', null) + tPill('bagrut', 'בגרות', bagrutN) + tPill('gemer', 'גמר', gemerN);
  tBar.querySelectorAll('[data-track]').forEach(b =>
    b.addEventListener('click', () => { currentTrack = b.dataset.track; renderTeachers(); }));
}

function renderTeachers() {
  renderPills();
  const search = (document.getElementById('teacher-search').value || '').trim().toLowerCase();
  const filtered = state.teachers.filter(t =>
    (!currentSubject || t.subject === currentSubject) &&
    (!currentTrack || t.type === currentTrack) &&
    (!search || t.name.toLowerCase().includes(search) || t.schoolName.toLowerCase().includes(search))
  );

  const container = document.getElementById('teachers-container');
  if (!filtered.length) {
    container.innerHTML = '<div class="empty" style="padding:32px;">לא נמצאו מורים</div>';
    return;
  }

  // קיבוץ: מקצוע → בית ספר
  const bySubject = {};
  filtered.forEach(t => {
    if (!bySubject[t.subject]) bySubject[t.subject] = [];
    bySubject[t.subject].push(t);
  });

  container.innerHTML = Object.keys(bySubject).map(subject => {
    const rows = bySubject[subject];
    const schools = new Set(rows.map(t => t.schoolName)).size;
    const bagrutN = rows.filter(t => t.type !== 'gemer').length;
    // מדריכה רב-מקצועית משויכת לכל אחת מקבוצות המקצוע שלה
    const guide = state.guides.find(g => window.TS_guideTeaches(g, subject));
    return `
      <div class="subj-group">
        <div class="subj-header">
          <h3>${escapeHtml(subject)}</h3>
          <span class="meta">
            ${rows.length} מורים ·
            <span class="track-chip bagrut">בגרות ${bagrutN}</span>
            <span class="track-chip gemer">גמר ${rows.length - bagrutN}</span>
            · ${schools} בתי ספר${guide ? ' · מדריכה: ' + escapeHtml(guide.name) : ''}
          </span>
        </div>
        <div class="table-wrap" style="border:none;">
          <table class="t-grid">
            <thead>
              <tr>
                <th>שם המורה</th>
                <th>בית ספר</th>
                <th>רשת</th>
                <th>מסלול</th>
                <th title="מפגשים שהשתתף בהם מתוך המפגשים שהתקיימו">נוכחות</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(t => `
                <tr>
                  <td class="school-row-name">${escapeHtml(t.name)}</td>
                  <td>${escapeHtml(t.schoolName)}</td>
                  <td><span class="net-chip ${escapeAttr(t.network)}">${escapeHtml(t.networkName || t.network)}</span></td>
                  <td><span class="track-chip ${t.type}">${t.type === 'gemer' ? 'גמר' : 'בגרות'}</span></td>
                  <td>${window.MEET_cell ? window.MEET_cell(t.id) : ''}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }).join('');
}

/* ============================================================
   מרחב המדריכה — קבצים · הודעות · שעות פרטניות
   נפתח מכרטיס המדריכה שבראש העמוד. שאר העמוד נשאר קריאה בלבד:
   הכתיבה כאן היא של המפקח.ת אל המדריכה, ולא נגיעה בנתוני המורים.
   מ-11.9.26 המדריכה עצמה מעלה חומרים ומפרסמת הודעות לקבוצה שלה
   (guide/space.js), והם מופיעים גם כאן. מה שהמפקח.ת כותב.ת או מעלה
   מכאן נשמר עם byRole 'inspector' — מגיע למדריכה בלבד, לא לעמוד הקבוצה.
   ============================================================ */

const MAX_FILE_BYTES = 15 * 1024 * 1024;   // זהה לתקרה בצד השרת
let wsGuide = null;                        // המדריכה שהחלון פתוח עליה

function initGuideWorkspaceUI() {
  const modal = document.getElementById('guide-modal');

  document.getElementById('gw-close').addEventListener('click', closeGuideWorkspace);
  modal.addEventListener('click', e => { if (e.target === modal) closeGuideWorkspace(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeGuideWorkspace();
  });

  document.querySelectorAll('.ws-tab').forEach(t =>
    t.addEventListener('click', () => switchWsTab(t.dataset.tab)));

  // ---- קבצים ----
  const dz = document.getElementById('drop-zone');
  const input = document.getElementById('file-input');
  dz.addEventListener('click', () => input.click());
  input.addEventListener('change', () => { uploadFiles(input.files); input.value = ''; });
  ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => {
    e.preventDefault(); dz.classList.add('over');
  }));
  ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => {
    e.preventDefault(); dz.classList.remove('over');
  }));
  dz.addEventListener('drop', e => uploadFiles(e.dataTransfer.files));

  // ---- הודעות ----
  document.getElementById('msg-send').addEventListener('click', sendMessage);

  // שעות פרטניות — צפייה בלבד (14.9.26, קביעת מיטל): המדריכה רושמת
  // ומעדכנת בדשבורד שלה (guide/space.js), המפקח.ת רואה כאן.
}

function openGuideWorkspace(slug, tab) {
  wsGuide = state.guides.find(g => g.slug === slug);
  if (!wsGuide) return;
  document.getElementById('gw-title').textContent = wsGuide.name;
  document.getElementById('gw-sub').textContent =
    window.TS_guideSubjects(wsGuide).join(' · ') + ' · ' +
    state.teachers.filter(t => window.TS_guideTeaches(wsGuide, t.subject) && window.TS_guideHasSchool(wsGuide, t)).length + ' מורים';
  switchWsTab(tab || 'files');
  renderWsPanes();
  document.getElementById('guide-modal').classList.add('open');
}

function closeGuideWorkspace() {
  document.getElementById('guide-modal').classList.remove('open');
  wsGuide = null;
}

function switchWsTab(tab) {
  document.querySelectorAll('.ws-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  document.querySelectorAll('.ws-pane').forEach(p => p.classList.toggle('active', p.id === 'pane-' + tab));
}

function renderWsPanes() {
  renderWsFiles();
  renderWsMessages();
  renderWsHours();
  renderWsPlan();
}

// ---------- תוכנית שנתית — מועדי מפגשי ההדרכה (assets/plans.js) ----------
function renderWsPlan() {
  const tab = document.getElementById('ws-tab-plan');
  const body = document.getElementById('plan-pane-body');
  if (!body) return;
  const plan = window.TS_planFor ? window.TS_planFor(wsGuide.slug) : null;
  if (!plan) {
    if (tab) tab.hidden = true;
    body.innerHTML = '';
    return;
  }
  if (tab) tab.hidden = false;
  const next = window.TS_nextMeeting ? window.TS_nextMeeting(plan) : null;
  const rows = plan.meetings.map(m => {
    const isNext = next && m.date === next.date;
    const isPast = next ? m.date < next.date : true;
    return `
      <div class="pl-row ${isNext ? 'next' : ''} ${isPast ? 'past' : ''}">
        <div class="pl-when">
          <span class="pl-date">${escapeHtml(m.label)}</span>
          <span class="pl-time">${escapeHtml(m.time)}</span>
        </div>
        <div>
          ${isNext ? '<span class="pl-next-chip">המפגש הבא</span>' : ''}
          <div class="pl-topic">${escapeHtml(m.topic)}</div>
          ${m.goal ? `<div class="pl-goal">${escapeHtml(m.goal)}</div>` : ''}
          ${m.examples ? `<div class="pl-goal">דוגמאות: ${escapeHtml(m.examples)}</div>` : ''}
          ${m.note ? `<div class="pl-goal"><b>${escapeHtml(m.note)}</b></div>` : ''}
        </div>
      </div>`;
  }).join('');
  const notes = (plan.notes && plan.notes.length)
    ? '<div class="ws-hint" style="margin-top:12px;"><b>הערות לתוכנית:</b> ' +
      plan.notes.map(escapeHtml).join(' ') + '</div>'
    : '';
  body.innerHTML = `<div class="pl-title">${escapeHtml(plan.title)}</div>` +
    (plan.timeNote ? `<div class="ws-hint">${escapeHtml(plan.timeNote)}</div>` : '') +
    rows + notes;
}

// אחרי כל כתיבה — מושכים מחדש ומרעננים גם את המונים שעל הכרטיסים
async function refreshWorkspace() {
  await loadWorkspace();
  renderGuides();
  // הכרטיס המלא (meet.js) מצויר מעל הזמני — אחרת כתיבה הייתה מחזירה את הזמני
  if (window.MEET_render) window.MEET_render();
  if (wsGuide) renderWsPanes();
}

// ---------- קבצים ----------
function renderWsFiles() {
  const rows = wsOf(wsGuide.slug, 'files');
  const el = document.getElementById('files-list');
  if (!rows.length) {
    el.innerHTML = '<div class="empty" style="padding:20px;">עדיין לא הועלו קבצים</div>';
    return;
  }
  el.innerHTML = rows.map(f => `
    <div class="file-row">
      <span class="fr-icon">${ICON_FILE}</span>
      <div class="fr-body">
        <a class="fr-name" href="${escapeAttr(f.fileUrl)}" target="_blank" rel="noopener">${escapeHtml(f.fileName)}</a>
        <div class="fr-meta"><bdi dir="ltr">${fmtSize(f.size)}</bdi>${f.uploadedBy ? ' · ' + escapeHtml(f.uploadedBy) : ''} · ${fmtWhen(f.createdAt)} · ${f.uploaderRole === 'inspector' ? 'למדריכה בלבד' : 'מוצג בעמוד הקבוצה'}</div>
      </div>
      <button type="button" class="row-del" data-del-file="${escapeAttr(f.id)}" title="מחיקה">מחיקה</button>
    </div>`).join('');

  el.querySelectorAll('[data-del-file]').forEach(b => b.addEventListener('click', async () => {
    if (!confirm('למחוק את הקובץ? הוא יעבור לסל המיחזור בדרייב.')) return;
    b.disabled = true;
    const res = await TS.apiPost('guide.file.delete', { id: b.dataset.delFile });
    if (res && res.ok) { TS.toast('הקובץ נמחק'); await refreshWorkspace(); }
    else { b.disabled = false; TS.toast('המחיקה נכשלה'); }
  }));
}

async function uploadFiles(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length || !wsGuide) return;
  const status = document.getElementById('files-status');
  let done = 0;

  for (const file of files) {
    if (file.size > MAX_FILE_BYTES) {
      status.textContent = `"${file.name}" גדול מדי (${fmtSize(file.size)}) — עד 15MB לקובץ.`;
      continue;
    }
    status.textContent = `מעלה את "${file.name}" (${done + 1} מתוך ${files.length})...`;
    let data;
    try { data = await fileToBase64(file); }
    catch (e) { status.textContent = `קריאת "${file.name}" נכשלה.`; continue; }

    const res = await TS.apiPost('guide.file.add', {
      guide: wsGuide.slug,
      guideName: wsGuide.name,
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      data: data,
      byName: INSP.name,
      byRole: 'inspector'   // למדריכה בלבד — לא יופיע בעמוד הקבוצה
    });
    if (res && res.ok) done++;
    else status.textContent = `העלאת "${file.name}" נכשלה` + (res && res.error ? ' (' + res.error + ')' : '') + '.';
  }

  if (done) {
    status.textContent = done === files.length ? '' : status.textContent;
    TS.toast(done === 1 ? 'הקובץ הועלה' : done + ' קבצים הועלו');
    await refreshWorkspace();
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    // readAsDataURL ולא ArrayBuffer: המרה ידנית ל-base64 על קובץ של מגהבייטים
    // חוסמת את הדפדפן. כאן הדפדפן עושה את זה, ואנחנו רק חותכים את הקידומת.
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

// ---------- הודעות ----------
function renderWsMessages() {
  const rows = wsOf(wsGuide.slug, 'messages');
  const el = document.getElementById('msg-list');
  if (!rows.length) {
    el.innerHTML = '<div class="empty" style="padding:20px;">אין עדיין הודעות</div>';
    return;
  }
  el.innerHTML = rows.map(m => `
    <div class="msg ${m.authorRole === 'inspector' ? 'mine' : ''}">
      <div class="msg-head">
        <span class="msg-author">${escapeHtml(m.authorName || 'ללא שם')}${m.authorRole === 'inspector' ? ' · מפקח.ת · למדריכה בלבד' : ' · הודעה לקבוצה'}</span>
        <span class="msg-time">${fmtWhen(m.createdAt)}</span>
      </div>
      <div class="msg-text">${escapeHtml(m.text)}</div>
    </div>`).join('');
  el.scrollTop = el.scrollHeight;   // ההודעה האחרונה תמיד בשדה הראייה
}

async function sendMessage() {
  const box = document.getElementById('msg-text');
  const text = box.value.trim();
  if (!text || !wsGuide) return;
  const btn = document.getElementById('msg-send');
  const status = document.getElementById('msg-status');
  btn.disabled = true;
  status.textContent = 'שולח...';

  const res = await TS.apiPost('guide.message.add', {
    guide: wsGuide.slug,
    guideName: wsGuide.name,
    text: text,
    byName: INSP.name,
    byRole: 'inspector'
  });
  btn.disabled = false;
  if (res && res.ok) {
    box.value = '';
    status.textContent = '';
    await refreshWorkspace();
  } else {
    status.textContent = 'ההודעה לא נשמרה. נסו שוב.';
  }
}

// ---------- שעות פרטניות ----------
function renderWsHours() {
  const rows = wsOf(wsGuide.slug, 'hours');
  const total = document.getElementById('hours-total');
  const el = document.getElementById('hours-list');

  if (!rows.length) {
    total.hidden = true;
    el.innerHTML = '<div class="empty" style="padding:20px;">עדיין לא נרשמו שעות פרטניות</div>';
    return;
  }
  const sum = rows.reduce((s, h) => s + (Number(h.hours) || 0), 0);
  total.hidden = false;
  total.textContent = `סה"כ ${fmtHours(sum)} שעות · ` +
    (rows.length === 1 ? 'מפגש אחד' : rows.length + ' מפגשים');

  el.innerHTML = `
    <div class="table-wrap" style="border:none;">
      <table class="t-grid">
        <thead>
          <tr><th>מורה</th><th>מקצוע</th><th>בית ספר</th><th>נושא ומה נעשה</th><th>תאריך</th><th>שעות</th></tr>
        </thead>
        <tbody>
          ${rows.map(h => `
            <tr>
              <td class="school-row-name">${escapeHtml((h.firstName + ' ' + h.lastName).trim())}</td>
              <td>${escapeHtml(h.subject || '—')}</td>
              <td>${escapeHtml(h.schoolName || '—')}</td>
              <td>${escapeHtml(h.topic || '—')}${h.notes ? `<div style="font-size:12px; color:var(--text-2); line-height:1.6; white-space:pre-wrap; margin-top:3px;">${escapeHtml(h.notes)}</div>` : ''}</td>
              <td>${fmtDateOnly(h.date)}</td>
              <td>${fmtHours(h.hours)}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;

}

// ---------- עיצוב ערכים ----------
function fmtSize(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return Math.round(n / 1024) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

function fmtWhen(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return String(iso);
  return d.toLocaleDateString('he-IL') + ' · ' +
         d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
}

// התאריך נשמר כטקסט yyyy-mm-dd. new Date() עליו מפרש UTC ומזיז יום
// אחורה בשעון ישראל — לכן מפרקים ידנית ולא דרך אובייקט Date.
function fmtDateOnly(v) {
  const s = String(v || '').slice(0, 10);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : (s || '—');
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
/* ערכים שנכנסים לתוך מרכאות של אטריביוט — כולל מקצועות עם גרש (תנ"ך) */
function escapeAttr(s) { return escapeHtml(s); }
