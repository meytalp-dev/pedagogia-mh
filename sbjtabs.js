/* ===== sbjtabs.js — כרטיסיות (טאבים) =====
   הועתק מ-bagrut.html כדי שיהיה רכיב אחד לכל האתר.
   שימוש: .sbjtabs עם כפתורי .sbjtab[data-sp], ו-.sbjpanel עם אותו id. */
/* ===== כרטיסיות תחומי הדעת במדור "חומרי למידה מהרשת" ===== */
(function subjectTabs(){
  var bar=document.querySelector('.sbjtabs'); if(!bar) return;
  var tabs=[].slice.call(bar.querySelectorAll('.sbjtab'));

  function show(id,scroll){
    tabs.forEach(function(t){
      var on=(t.dataset.sp===id);
      t.setAttribute('aria-selected',on?'true':'false');
      t.tabIndex=on?0:-1;
      t.classList.toggle('on',on);
    });
    document.querySelectorAll('.sbjpanel').forEach(function(pn){
      var on=(pn.id===id);
      pn.hidden=!on;
      pn.classList.toggle('on',on);
      /* אלמנטים מוסתרים לא נחשפים בגלילה — משחררים אותם */
      if(on) pn.querySelectorAll('.sr').forEach(function(el){ el.classList.add('in'); });
    });
    if(scroll){
      var navh=(document.querySelector('.nav')||{}).offsetHeight||64;
      var top=bar.getBoundingClientRect().top+window.scrollY-navh-14;
      if(window.scrollY>top) window.scrollTo({top:top,behavior:'smooth'});
    }
  }

  bar.addEventListener('click',function(e){
    var b=e.target.closest('.sbjtab'); if(!b) return;
    show(b.dataset.sp,true);
  });

  /* ניווט מקלדת בין הכרטיסיות — חיצים, Home ו-End (RTL: ימין = הקודם) */
  bar.addEventListener('keydown',function(e){
    var i=tabs.indexOf(document.activeElement); if(i<0) return;
    var n=null;
    if(e.key==='ArrowLeft')      n=(i+1)%tabs.length;
    else if(e.key==='ArrowRight')n=(i-1+tabs.length)%tabs.length;
    else if(e.key==='Home')      n=0;
    else if(e.key==='End')       n=tabs.length-1;
    if(n===null) return;
    e.preventDefault(); tabs[n].focus(); show(tabs[n].dataset.sp,false);
  });

  /* קישור ישיר לתחום דעת: bagrut.html#sbjp-matematika */
  function fromHash(){
    var id=location.hash.slice(1);
    if(id && document.getElementById(id) && /^sbjp-/.test(id)) show(id,true);
  }
  fromHash(); window.addEventListener('hashchange',fromHash);

  /* החיפוש הפנימי מגיע ללינק שמוסתר בכרטיסייה סגורה — פותחים אותה */
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[href^="#"]'); if(!a) return;
    var t=document.getElementById(a.getAttribute('href').slice(1));
    var pn=t&&t.closest?t.closest('.sbjpanel'):null;
    if(pn&&pn.hidden) show(pn.id,false);
  });
})();

/* ===== מדורי עמוד תחום דעת — מדור אחד בכל פעם (subject.css, תבנית v4) =====
   מופעל רק בעמוד שיש בו <nav class="sj-nav"> ומדורים <section class="sj-sec">. בשאר עמודי התחום אין סימון כזה
   ולכן לא קורה כלום. הניווט הצדדי (ובנייד שורת כפתורים) עובד כלשוניות; קישור ישיר לכל כותרת או כרטיסייה בתוך
   מדור (#mekorot-hutz, #sbjp-aravi) פותח את המדור שלה. התוכן כולו נשאר HTML סטטי בעמוד. */
(function sectionTabs(){
  var nav=document.querySelector('.sj-nav'); if(!nav) return;
  var secs=[].slice.call(document.querySelectorAll('.sj-sec')); if(!secs.length) return;
  var links=[].slice.call(nav.querySelectorAll('a[href^="#"]'));
  var strip=nav.querySelector('ol');

  function secOf(id){
    if(!id) return null;
    var el=document.getElementById(id);
    return (el&&el.closest)?el.closest('.sj-sec'):null;
  }
  function centerLink(a){
    if(!strip||!a||strip.scrollWidth<=strip.clientWidth) return;
    var r=a.getBoundingClientRect(), s=strip.getBoundingClientRect();
    strip.scrollLeft+=(r.left+r.width/2)-(s.left+s.width/2);
  }
  function show(sec,scroll){
    secs.forEach(function(s){ s.classList.toggle('on',s===sec); });
    links.forEach(function(a){
      if(a.getAttribute('href')==='#'+sec.id){ a.setAttribute('aria-current','page'); centerLink(a); }
      else a.removeAttribute('aria-current');
    });
    sec.querySelectorAll('.sr').forEach(function(el){ el.classList.add('in'); });
    if(scroll){
      var head=document.querySelector('.sj-head')||sec;
      var navh=(document.querySelector('.nav')||{}).offsetHeight||64;
      var top=head.getBoundingClientRect().bottom+window.scrollY-navh-16;
      if(window.scrollY>top) window.scrollTo({top:top,behavior:'smooth'});
    }
  }
  function open(id,scrollToTarget){
    var sec=secOf(id)||secs[0];
    show(sec,false);
    var el=id&&document.getElementById(id);
    if(scrollToTarget&&el&&el!==sec) window.requestAnimationFrame(function(){ el.scrollIntoView(); });
  }

  nav.addEventListener('click',function(e){
    var a=e.target.closest('a[href^="#"]'); if(!a) return;
    var sec=document.getElementById(a.getAttribute('href').slice(1)); if(!sec||!/(^| )sj-sec( |$)/.test(sec.className)) return;
    e.preventDefault(); show(sec,true);
    if(window.history&&history.replaceState) history.replaceState(null,'','#'+sec.id);
  });

  /* קישור פנימי אל משהו שבתוך מדור סגור (חיפוש, קישור מתוכן העמוד) */
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[href^="#"]'); if(!a||nav.contains(a)) return;
    var id=a.getAttribute('href').slice(1), sec=secOf(id);
    if(sec&&!sec.classList.contains('on')){ show(sec,false); window.requestAnimationFrame(function(){ var el=document.getElementById(id); if(el) el.scrollIntoView(); }); }
  });

  window.addEventListener('hashchange',function(){ open(location.hash.slice(1),true); });
  if(location.hash.length>1) open(location.hash.slice(1),true); else show(secs[0],false);
})();
