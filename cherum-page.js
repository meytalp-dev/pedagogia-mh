/* "למידה בחירום" — בחירת תפקיד, כניסה לבעלי תפקידים ו"בית הספר שלי" (2.1.27).
   התוכן של מנהל.ת, רכז.ת פדגוגי.ת ורכז.ת תקשוב לא נמצא בדף: הוא מגיע מהשרת אחרי כניסה במייל.
   תוכן המורים ומדף ההעשרה נשארים בדף ופתוחים לכולם. */
(function(){
  'use strict';
  var MENOR='https://script.google.com/macros/s/AKfycbwLs0UR-N58hb9lx7-8gso9LyeUbXGrfA-IhB8g4EkgiQMRlXcDVyOPHGMWi6aZI9nv9Q/exec';
  var MERACHOK='https://script.google.com/macros/s/AKfycbx1rc-lfpe2fNg_KuJU0Czrk1HFwfrCBrO468Cgwp5MQn22pzau6Q0AwehWiQkrfYxS/exec';
  var SURVEY='https://pedagogiamh.co.il/mipui-merachok.html?s=';
  var KEY_ROLE='pmh:cherum:role', KEY_K='pmh:cherum:k', KEY_OUT='pmh:cherum:out';
  var ROLE_NAME={menahel:'מנהל.ת',rakaz:'רכז.ת פדגוגי.ת',tikshuv:'רכז.ת תקשוב'};

  var bar=document.getElementById('ptabs'), rolesBox=document.getElementById('roles');
  if(!bar||!rolesBox) return;
  var login=document.getElementById('p-login'), beit=document.getElementById('p-beit'), closed=document.getElementById('sagur');
  var nav=document.querySelector('.nav');
  var role='more', loaded={}, want=null, mail='', waiting=0;
  function $(id){ return document.getElementById(id); }
  function ls(k,v){ try{ if(v===undefined) return localStorage.getItem(k); if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} return null; }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  /* ===== קריאה לשרת. תשובה שאבדה בדרך נשלפת ב-GET לפי rid ===== */
  function rid(){ var a=new Uint8Array(16); crypto.getRandomValues(a); return Array.prototype.map.call(a,function(b){ return ('0'+b.toString(16)).slice(-2); }).join(''); }
  function call(api,body){
    var id=rid(); body.rid=id;
    return ApiRoute.url(api).then(function(u){
      var ctl=window.AbortController?new AbortController():null, tm=setTimeout(function(){ if(ctl) ctl.abort(); },60000);
      function recover(n){
        return new Promise(function(ok){ setTimeout(ok,1500); })
          .then(function(){ return fetch(u+'?rid='+id); }).then(function(r){ return r.json(); })
          .then(function(d){ if(!d||d.error==='rid_pending') throw 0; return d; })
          .catch(function(){ return n<4?recover(n+1):null; });
      }
      return fetch(u,{method:'POST',body:JSON.stringify(body),signal:ctl?ctl.signal:undefined})
        .then(function(r){ return r.json(); })
        .then(function(d){ if(!d||(!d.ok&&/^unknown_action:\s*$/.test(d.error||''))||d.service) throw 0; return d; })
        .catch(function(){ return recover(1); })
        .then(function(d){ clearTimeout(tm); if(!d) ApiRoute.failed(); return d||{ok:false,error:'net'}; });
    });
  }

  /* ===== המפתח: של הדף הזה, או של מי שכבר נכנסו למנור באותו דפדפן ===== */
  function key(){
    var k=ls(KEY_K); if(k) return k;
    if(ls(KEY_OUT)) return '';
    try{ return (JSON.parse(localStorage.getItem('ts.staff.v1')||'null')||{}).k||''; }catch(e){ return ''; }
  }

  /* ===== כרטיסיות ===== */
  function setNavH(){ document.documentElement.style.setProperty('--navh',((nav&&nav.offsetHeight)||64)+'px'); }
  setNavH(); addEventListener('resize',setNavH); addEventListener('load',setNavH);
  function navH(){ return parseInt(getComputedStyle(document.documentElement).getPropertyValue('--navh'))||64; }

  /* עוגן בתוך העמוד -> הכרטיסייה שמכילה אותו */
  var MAP={achshav:'p-m-achshav',mipuy:'p-m-mipuy',hodaot:'p-m-hodaot',maarechet:'p-r-maarechet',
           tiaduf:'p-r-tichnun',shavua:'p-r-tichnun',tirgul:'p-r-tichnun',chaser:'p-r-chaser',kelim:'p-t-kelim',hadrachot:'p-t-kelim',hadracha:'p-t-hadracha',batuach:'p-t-batuach',maasi:'p-maasi',megamot:'p-maasi',
           model:'p-shiur',mecholel:'p-shiur',ptichot:'p-shiur',yetzia:'p-shiur',
           lomasach:'p-nomask',kesher:'p-kesher',rigshi:'p-kesher',
           talmidim:'p-talmid',madaf:'p-madaf',korsim:'p-madaf'};
  function tabOf(id){ return bar.querySelector('.ptab[data-p="'+id+'"]'); }
  function has(t,r){ return (' '+t.dataset.role+' ').indexOf(' '+r+' ')>=0; }
  function open(r){ return r==='more'||!!loaded[r]; }

  function setRole(r,save){
    role=r;
    rolesBox.querySelectorAll('.role').forEach(function(b){ b.setAttribute('aria-pressed',b.dataset.r===r?'true':'false'); });
    bar.querySelectorAll('.ptab').forEach(function(t){
      var on=t.dataset.role==='all'||(has(t,r)&&open(r));
      if(t.dataset.p==='p-beit') on=on&&loaded[r].schools.length>0;
      t.hidden=!on;
    });
    $('divuach').hidden=(r==='more'||r==='tikshuv');
    $('mipuy-morim').hidden=(r!=='more');
    bar.scrollLeft=0;
    if(save) ls(KEY_ROLE,r);
  }
  function firstTab(r){
    var t=[].slice.call(bar.querySelectorAll('.ptab')).filter(function(x){ return !x.hidden&&has(x,r); })[0];
    return t?t.dataset.p:'p-madaf';
  }
  function show(id,focusId,quiet){
    var panel=$(id); if(!panel) return;
    bar.querySelectorAll('.ptab').forEach(function(t){
      var on=(t.dataset.p===id);
      t.classList.toggle('on',on); t.setAttribute('aria-selected',on?'true':'false');
    });
    document.querySelectorAll('.ppanel').forEach(function(pn){ pn.classList.toggle('on',pn.id===id); });
    /* אלמנטים שהוסתרו לא נחשפו בגלילה — משחררים אותם */
    panel.querySelectorAll('.sr').forEach(function(el){ el.classList.add('in'); });
    if(quiet) return;
    var t=focusId&&$(focusId);
    if(t){ setTimeout(function(){ scrollTo({top:t.getBoundingClientRect().top+scrollY-navH()-bar.offsetHeight-10,behavior:'smooth'}); },50); return; }
    var top=bar.getBoundingClientRect().top+scrollY-navH()-6;
    if(scrollY>top) scrollTo({top:top,behavior:'smooth'});
  }
  function hash(h){ history.replaceState(null,'','#'+h); }

  /* מעבר למדור. מדור של בעל תפקיד שעוד לא נפתח -> קודם כניסה, ואחריה ממשיכים אליו */
  function go(id,focusId,quiet){
    var t=tabOf(id); if(!t) return;
    var r=t.dataset.role==='all'||has(t,role)?role:t.dataset.role.split(' ')[0];
    if(t.dataset.role!=='all'&&!open(r)){ want={p:id,f:focusId}; enter(r,false,quiet); return; }
    if(r!==role) setRole(r);
    if(t.hidden) id=firstTab(r);
    show(id,focusId,quiet);
  }
  function enter(r,save,quiet){
    setRole(r,save);
    if(open(r)){ land(r,quiet); return; }
    if(key()) fetchRole(r,quiet); else form('',quiet);
  }
  function land(r,quiet){
    setRole(r);
    var w=want; want=null;
    var t=w&&tabOf(w.p);
    if(t&&has(t,r)&&!t.hidden) show(w.p,w.f,quiet); else show(firstTab(r),null,quiet);
  }

  /* ===== כניסה ===== */
  var ERR={bad_input:'כדאי לבדוק את כתובת המייל.',cooldown:'קוד כבר נשלח בדקה האחרונה. כדאי לבדוק את תיבת המייל, וגם את תיקיית הספאם.',
    quota:'נשלחו היום יותר מדי קודים. אפשר לנסות שוב מחר, או לפנות אלינו.',expired:'תוקף הקוד הסתיים. אפשר לבקש קוד חדש.',
    too_many:'היו יותר מדי ניסיונות. אפשר לבקש קוד חדש.',wrong_code:'הקוד לא נכון. כדאי להעתיק אותו שוב מהמייל.',
    not_found:'המייל הזה לא רשום כמנהל.ת, כרכז.ת פדגוגי.ת או כרכז.ת תקשוב. אם יש לכם מייל נוסף, אפשר לנסות אותו, ואפשר גם לפנות אלינו.'};
  function errText(e){ return ERR[e]||'החיבור נכשל. אפשר לנסות שוב בעוד רגע.'; }
  function help(){
    var b='שלום רב,\n\nהכניסה לדף "למידה בחירום" לא הצליחה.\n\nשם:\nבית ספר:\nתפקיד: '+(ROLE_NAME[role]||'')+'\nהמייל שבו ניסיתי להיכנס: '+mail+'\n';
    return 'mailto:merhav@pedagogiamh.co.il?subject='+encodeURIComponent('כניסה לדף "למידה בחירום"')+'&body='+encodeURIComponent(b.replace(/\n/g,'\r\n'));
  }
  function box(inner,quiet){ login.innerHTML='<div class="pad"><div class="card kn">'+inner+'</div></div>'; show('p-login',null,quiet);
    /* בטלפון הטופס נמצא מתחת לקו המסך — גוללים אליו */
    if(!quiet){ var y=login.getBoundingClientRect().top; if(y>innerHeight*.5) scrollTo({top:y+scrollY-navH()-bar.offsetHeight-8,behavior:'smooth'}); } }
  function foot(){ return '<p class="kn-foot">לא הצלחתם להיכנס? <a id="kn-help" href="'+esc(help())+'">כתבו לנו</a>: <span dir="ltr">merhav@pedagogiamh.co.il</span></p>'; }
  function msg(t,good){ var m=$('kn-msg'); if(!m) return; m.textContent=t||''; m.className='kn-msg'+(good?' ok':''); m.hidden=!t; var h=$('kn-help'); if(h) h.href=help(); }
  function busy(b,t){ if(t){ b.dataset.t=b.textContent; b.textContent=t; b.disabled=true; } else { b.textContent=b.dataset.t; b.disabled=false; } }

  function form(note,quiet){
    waiting++;
    box('<h2>כניסה: '+ROLE_NAME[role]+'</h2><p>התוכן הזה פתוח לבעלי תפקידים. כתבו את המייל שרשום אצלנו, ונשלח אליו קוד. נכנסים פעם אחת בכל מכשיר.</p>'+
      '<form id="kn-f1" novalidate><label for="kn-mail">מייל</label><input id="kn-mail" type="email" dir="ltr" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" value="'+esc(mail)+'">'+
      '<button class="btn primary" id="kn-send">שליחת קוד למייל</button></form><div id="kn-msg" class="kn-msg" role="alert" hidden></div>'+foot(),quiet);
    msg(note);
    $('kn-f1').addEventListener('submit',function(e){
      e.preventDefault();
      mail=$('kn-mail').value.replace(/[\s\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g,'').toLowerCase();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)){ msg(ERR.bad_input); return; }
      var b=$('kn-send'), w=waiting; msg(''); busy(b,'שולחים…');
      call(MENOR,{action:'cherum.codeSend',email:mail}).then(function(d){
        if(w!==waiting) return;
        if(d.ok||d.error==='cooldown') code(d.ok?'':ERR.cooldown); else { busy(b); msg(errText(d.error)); }
      });
    });
  }
  function code(note){
    waiting++;
    box('<h2>הקוד נשלח</h2><p>שלחנו קוד בן 6 ספרות אל <bdi dir="ltr">'+esc(mail)+'</bdi>. הוא תקף ל-20 דקות.</p>'+
      '<form id="kn-f2" novalidate><label for="kn-code">הקוד מהמייל</label><input id="kn-code" dir="ltr" inputmode="numeric" autocomplete="one-time-code" maxlength="8">'+
      '<button class="btn primary" id="kn-ok">כניסה</button></form><div id="kn-msg" class="kn-msg" role="alert" hidden></div>'+
      '<p class="kn-foot"><button type="button" class="kn-lk" id="kn-back">שינוי המייל או קוד חדש</button></p>'+foot());
    msg(note); $('kn-code').focus({preventScroll:true});
    $('kn-back').addEventListener('click',function(){ form(); });
    $('kn-f2').addEventListener('submit',function(e){
      e.preventDefault();
      var c=$('kn-code').value.replace(/\D/g,''); if(c.length!==6){ msg('הקוד הוא 6 ספרות.'); return; }
      var b=$('kn-ok'), w=waiting; msg(''); busy(b,'בודקים…');
      call(MENOR,{action:'cherum.codeVerify',email:mail,code:c}).then(function(d){
        if(w!==waiting) return;
        if(!d.ok||!d.data||!d.data.key){ busy(b); msg(errText(d.error)); return; }
        ls(KEY_K,d.data.key); ls(KEY_OUT,null); loaded={}; closed.innerHTML='';
        fetchRole(role,false,true);
      });
    });
  }

  /* התוכן של תפקיד אחד. fresh = מיד אחרי כניסה: נכנסים לתפקיד של הנכנס.ת גם אם נבחר תפקיד אחר */
  function fetchRole(r,quiet,fresh){
    var w=++waiting;
    box('<p class="kn-load" role="status"><i></i>טוענים את התוכן…</p>',quiet);
    call(MERACHOK,{action:'cherumOpen',auth:{k:key()},role:r}).then(function(d){
      if(w!==waiting) return;
      if(!d.ok){
        if(d.error==='badlogin'||d.error==='nologin'){ ls(KEY_K,null); ls(KEY_OUT,'1'); form('',quiet); return; }
        box('<h2>התוכן לא נטען</h2><p>'+errText('net')+'</p><button type="button" class="btn primary" id="kn-again">ניסיון נוסף</button>'+foot(),quiet);
        $('kn-again').addEventListener('click',function(){ fetchRole(r); });
        return;
      }
      put(d);
      if(d.role===r){ land(r,quiet); return; }
      if(fresh){ want=null; setRole(d.role,true); land(d.role,quiet); return; }
      box('<h2>התוכן הזה פתוח ל'+ROLE_NAME[r]+'</h2><p>נכנסתם'+(d.name?' בשם '+esc(d.name):'')+', והתפקיד הרשום הוא '+ROLE_NAME[d.role]+'.</p>'+
        '<div class="kn-row"><button type="button" class="btn primary" id="kn-mine">לתוכן של '+ROLE_NAME[d.role]+'</button><button type="button" class="btn line" id="kn-other">כניסה במייל אחר</button></div>'+foot(),quiet);
      $('kn-mine').addEventListener('click',function(){ want=null; setRole(d.role,true); land(d.role); hash(firstTab(d.role)); });
      $('kn-other').addEventListener('click',function(){ form(); });
    });
  }
  function put(d){
    loaded[d.role]=d;
    Object.keys(d.html).forEach(function(id){
      var s=$(id);
      if(!s){ s=document.createElement('section'); s.className='ppanel'; s.id=id; s.setAttribute('role','tabpanel'); closed.appendChild(s); }
      s.innerHTML=d.html[id];
    });
    if(d.schools.length) drawBeit(d,0);
  }
  function logout(){ ls(KEY_K,null); ls(KEY_OUT,'1'); ls(KEY_ROLE,null); loaded={}; closed.innerHTML=''; beit.innerHTML=''; mail=''; want=null; setRole('more'); show(firstTab('more')); hash(firstTab('more')); }

  /* ===== בית הספר שלי ===== */
  function drawBeit(d,i){
    var s=d.schools[i], h='';
    h+='<div class="sechead"><div class="kicker">'+ROLE_NAME[d.role]+'</div><h2>'+esc(s.name)+'</h2>';
    if(d.schools.length>1) h+='<label class="bt-pick">בית ספר <select id="bt-sel">'+d.schools.map(function(x,j){ return '<option value="'+j+'"'+(j===i?' selected':'')+'>'+esc(x.name)+'</option>'; }).join('')+'</select></label>';
    h+='</div><div class="bt-top"><div class="card msg"><h3>שאלון מיפוי למידה מרחוק, לצוות</h3><div class="msgtx" id="bt-msg">צוות יקר,\n'+
      'אנחנו אוספים תמונת מצב קצרה על הלמידה מרחוק, כדי לדעת מה יעזור לכם.\nשש שאלות, כשתי דקות, בלי שם:\n'+SURVEY+esc(s.semel)+'\nתודה!</div>'+
      '<div class="kn-row"><button type="button" class="shelf-copy" data-copy="bt-msg">העתקת ההודעה</button><a class="bt-lk" href="mipui-merachok.html?s='+esc(s.semel)+'" target="_blank" rel="noopener">לצפייה בשאלון<span class="sr-only"> (נפתח בלשונית חדשה)</span></a></div></div>'+
      '<div class="card bt-n"><b>'+s.n+'</b><span>'+(s.n===1?'תשובה':'תשובות')+' לשאלון'+'</span>'+
      (s.q?'':'<p>התוצאות מוצגות אחרי '+s.min+' תשובות לפחות, כדי שלא יהיה אפשר לזהות מי ענו.</p>')+
      '<button type="button" class="shelf-copy" id="bt-new">רענון הנתונים</button></div></div>';
    if(s.q){
      h+='<div class="bt-q">'+s.q.map(function(q){
        return '<div class="card"><h3>'+esc(q.t)+'</h3><ul>'+q.o.map(function(o){
          var p=Math.round(o.n/s.n*100);
          return '<li><span>'+esc(o.t)+'</span><b>'+o.n+'</b><i><em style="width:'+p+'%"></em></i></li>'; }).join('')+'</ul></div>'; }).join('')+
        '<div class="card bt-free"><h3>מה עובד, ואפשר לשתף</h3>'+(s.free.length?'<ul class="plain">'+s.free.map(function(f){ return '<li>'+esc(f)+'</li>'; }).join('')+'</ul>':'<p>עוד לא נכתבו תשובות.</p>')+'</div></div>';
    }
    h+='<p class="bt-out">'+(d.name?'נכנסתם בשם '+esc(d.name)+' · ':'')+'<button type="button" class="kn-lk" id="bt-exit">יציאה</button></p>';
    beit.innerHTML=h;
    if($('bt-sel')) $('bt-sel').addEventListener('change',function(){ drawBeit(d,+this.value); });
    $('bt-exit').addEventListener('click',logout);
    $('bt-new').addEventListener('click',function(){
      var b=this; busy(b,'טוענים…');
      call(MERACHOK,{action:'cherumOpen',auth:{k:key()},role:d.role}).then(function(n){
        if(!n.ok||n.role!==d.role||!n.schools[i]){ busy(b); b.textContent='הרענון נכשל, נסו שוב'; return; }
        loaded[d.role]=n; if(role===d.role) drawBeit(n,i);
      });
    });
  }

  /* ===== אירועים ===== */
  rolesBox.addEventListener('click',function(e){
    var b=e.target.closest('.role'); if(!b) return;
    want=null; waiting++;
    var r=b.dataset.r;
    enter(r,true);
    if(open(r)){ if(loaded[r]&&loaded[r].schools.length) drawBeit(loaded[r],0); hash(firstTab(r)); }
  });
  bar.addEventListener('click',function(e){
    var b=e.target.closest('.ptab'); if(!b) return;
    waiting++; go(b.dataset.p); hash(b.dataset.p);
  });
  /* קישורי עוגן והעתקה — גם בתוכן שנטען מהשרת */
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[href^="#"]');
    if(a){
      var id=a.getAttribute('href').slice(1);
      if(MAP[id]){ e.preventDefault(); go(MAP[id],id); hash(id); }
      else if(id&&tabOf(id)){ e.preventDefault(); go(id); hash(id); }
      return;
    }
    var b=e.target.closest('[data-copy]'); if(!b) return;
    var el=$(b.dataset.copy), old=b.dataset.old||(b.dataset.old=b.textContent);
    function done(){ b.textContent='הועתק'; b.classList.add('ok'); setTimeout(function(){ b.textContent=old; b.classList.remove('ok'); },1800); }
    function manual(){ var s=getSelection(),g=document.createRange(); g.selectNodeContents(el); s.removeAllRanges(); s.addRange(g); if(document.execCommand('copy')) done(); }
    if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(el.textContent).then(done,manual); else manual();
  });

  /* ===== פתיחה ===== */
  var saved=ls(KEY_ROLE), h='';
  try{ h=decodeURIComponent(location.hash.slice(1)); }catch(e){}
  if(!rolesBox.querySelector('.role[data-r="'+(/^\w+$/.test(saved||'')?saved:'-')+'"]')) saved='more';
  var target=MAP[h]||(tabOf(h)?h:''), t=target&&tabOf(target);
  role=saved;
  if(t&&t.dataset.role!=='all'){ if(!has(t,role)) role=t.dataset.role.split(' ')[0]; }
  setRole(role);
  if(target) go(target,MAP[h]?h:null,!MAP[h]); else enter(role,false,true);
})();
