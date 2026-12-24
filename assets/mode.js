
// Language: Hebrew default; US visitors get a suggestion bar to English
// (no forced redirect — see suggest() below).
// Manual HE/EN toggle persisted in localStorage 'ffi-lang'; auto-detect
// only when the visitor never chose. EN pages live under /en/.
(function(){
  var EN_PATHS={'/':1,'/abroad/nyc-with-kids/':1,'/abroad/central-park-kids/':1,
    '/abroad/brooklyn-bridge-park-kids/':1,'/abroad/childrens-museum-manhattan/':1,
    '/abroad/brooklyn-childrens-museum/':1,'/adults/nyc-for-couples/':1,
    '/weekend/this-weekend-2026-12-26/':1,'/weekend/nyc-weekend-december-2026/':1};
  var path=location.pathname;
  if(path.slice(-1)!=='/'&&path.indexOf('.')===-1)path+='/';
  var isEn=path==='/en/'||path.indexOf('/en/')===0;
  var hePath=isEn?(path.slice(3)||'/'):path;
  var enPath=EN_PATHS[hePath]?('/en'+(hePath==='/'?'/':hePath)):'/en/';
  window.__ffiLang=isEn?'en':'he';
  window.__ffiHePath=hePath; window.__ffiEnPath=enPath;
  var stored=null;
  try{stored=localStorage.getItem('ffi-lang');}catch(e){}
  function go(lang){
    try{localStorage.setItem('ffi-lang',lang);}catch(e){}
    var target=lang==='en'?enPath:hePath;
    if(target!==path)location.href=target+location.search;
  }
  window.__ffiSetLang=go;
  // Respect a stored manual choice on pages that have both versions.
  if(stored==='en'&&!isEn&&EN_PATHS[hePath]){location.replace(enPath+location.search);return;}
  if(stored==='he'&&isEn){location.replace(hePath+location.search);return;}
  if(stored)return;
  // No automatic language redirect (SEO: Googlebot crawls from the US, so
  // forced redirects made Hebrew pages report as "Page with redirect" /
  // alternate-canonical in Search Console, and Google advises hreflang +
  // user choice instead). Suggest the other language; the visitor decides.
  function suggest(lang){
    var target=lang==='en'?enPath:hePath;
    if(target===path)return;
    if(lang==='en'&&!EN_PATHS[hePath])return;
    var bar=document.createElement('div');
    bar.className='lang-suggest'; bar.setAttribute('role','region');
    bar.setAttribute('aria-label',lang==='en'?'Language suggestion':'הצעת שפה');
    var a=document.createElement('a'); a.href=target+location.search;
    a.textContent=lang==='en'?'View this page in English':'צפו בעמוד זה בעברית';
    a.addEventListener('click',function(){try{localStorage.setItem('ffi-lang',lang);}catch(e){}});
    var x=document.createElement('button'); x.type='button';
    x.textContent='\u00d7'; x.setAttribute('aria-label',lang==='en'?'Dismiss':'סגירה');
    x.addEventListener('click',function(){bar.remove();});
    bar.appendChild(a); bar.appendChild(x);
    document.body.insertBefore(bar,document.body.firstChild);
  }
  if(window.fetch){
    fetch('/cdn-cgi/trace').then(function(r){return r.text();}).then(function(t){
      var mm=t.match(/^loc=([A-Z]{2})$/m);
      if(!mm)return;
      if(mm[1]==='US'&&!isEn)suggest('en');
      else if(mm[1]==='IL'&&isEn)suggest('he');
    }).catch(function(){});
  }
  // Inject HE/EN toggle into the header (works on every page).
  function inject(){
    var wrap=document.querySelector('header .wrap');
    if(!wrap||wrap.querySelector('.lang-toggle'))return;
    var div=document.createElement('div');
    div.className='lang-toggle'; div.setAttribute('role','group');
    div.setAttribute('aria-label',isEn?'Language':'שפה');
    [['he','עברית'],['en','English']].forEach(function(pair){
      var b=document.createElement('button');
      b.type='button'; b.textContent=pair[1];
      b.setAttribute('data-set-lang',pair[0]);
      var on=(pair[0]==='en')===isEn;
      b.setAttribute('aria-pressed',on?'true':'false');
      if(on)b.className='on';
      b.addEventListener('click',function(){go(pair[0]);});
      div.appendChild(b);
    });
    wrap.appendChild(div);
    // Header height changed: let the collapse module re-measure.
    window.dispatchEvent(new Event('resize'));
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inject);
  else inject();
})();

// FamilyFunIdeas: with/without kids toggle + location default (israel | nyc | all) + search + type filter
(function(){
  var MKEY='ffi-mode', LKEY='ffi-location';
  var mode='kids', loc='all', query='', manualLoc=false, type='all';
  try{var m=localStorage.getItem(MKEY); if(m==='adults'||m==='kids')mode=m;}catch(e){}
  try{var l=localStorage.getItem(LKEY); if(l==='israel'||l==='nyc'||l==='all'){loc=l;manualLoc=true;}}catch(e){}

  var EN=window.__ffiLang==='en';
  var TYPE_LABELS=EN?{trip:'Trip',activity:'Activity',attraction:'Attraction',event:'Event',home:'At home',food:'Food & evening',stay:'Stay & weekend'}:{trip:'טיול',activity:'פעילות',attraction:'אטרקציה',event:'אירוע',home:'בבית',food:'אוכל וערב',stay:'לינה וסופ״ש'};
  var LOC_LABELS=EN?{israel:'Israel',nyc:'New York / USA',all:'All'}:{israel:'ישראל',nyc:'ניו יורק / ארה״ב',all:'הכל'};

  function guessLoc(){
    try{
      var tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';
      if(tz==='Asia/Jerusalem'||tz==='Asia/Tel_Aviv')return 'israel';
      if(tz.indexOf('America/')===0)return 'nyc';
    }catch(e){}
    var lang=(navigator.language||'').toLowerCase();
    if(lang.indexOf('he')===0)return 'israel';
    if(lang==='en-us')return 'nyc';
    return 'all';
  }
  if(!manualLoc)loc=guessLoc();

  // ignore: optional {mode,query,type,loc} flags, used to explain an empty result
  function cardVisible(el,ignore){
    ignore=ignore||{};
    var a=el.getAttribute('data-audience');
    if(!ignore.mode && a && a!=='both' && a!==mode)return false;
    if(!ignore.type && type!=='all'){var ct=el.getAttribute('data-type'); if(ct&&ct!==type)return false;}
    if(!ignore.query && query){
      var t=(el.textContent||'').toLowerCase();
      return t.indexOf(query)!==-1;
    }
    if(ignore.loc)return true;
    var scope=el.closest?el.closest('[data-location-scope="all"]'):null;
    if(scope)return true;
    var cl=el.getAttribute('data-location');
    if(!cl||loc==='all')return true;
    return cl===loc||cl==='anywhere';
  }

  var statusEl=null, statusText=null, clearBtn=null;
  function ensureStatus(){
    if(statusEl)return statusEl;
    var main=document.querySelector('main');
    if(!main)return null;
    statusEl=document.createElement('div');
    statusEl.className='ffi-status';
    statusEl.setAttribute('role','status');
    statusEl.setAttribute('aria-live','polite');
    statusText=document.createElement('span');
    statusText.className='ffi-status-text';
    clearBtn=document.createElement('button');
    clearBtn.type='button';
    clearBtn.className='ffi-clear';
    clearBtn.addEventListener('click',function(){
      if(clearBtn.dataset.action==='switch-mode'){
        mode=(mode==='kids'?'adults':'kids');
        try{localStorage.setItem(MKEY,mode);}catch(e){}
      }else{
        query=''; type='all'; loc='all'; manualLoc=true;
        try{localStorage.setItem(LKEY,loc);}catch(e){}
        var input=document.getElementById('ffi-search');
        if(input)input.value='';
      }
      apply();
    });
    statusEl.appendChild(statusText);
    statusEl.appendChild(clearBtn);
    // Results area, not above the hero: before the type filter (or first
    // grid). CSS makes it sticky under the slim header, so the count /
    // empty-state message stays visible while scrolled through results.
    var anchor=main.querySelector('.type-filter')||main.querySelector('.grid');
    if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(statusEl,anchor);
    else main.insertBefore(statusEl,main.firstChild);
    return statusEl;
  }

  function countLabel(n){
    if(EN){if(n===0)return 'No guides found';if(n===1)return '1 guide found';return n+' guides found';}
    if(n===0)return 'לא נמצאו מדריכים';
    if(n===1)return 'נמצא מדריך אחד';
    return 'נמצאו '+n+' מדריכים';
  }

  function updateStatus(cards,visibleCount){
    if(!cards.length)return;
    if(!ensureStatus())return;
    var filtering=!!query||type!=='all';
    if(visibleCount>0&&!filtering){statusEl.style.display='none';return;}
    statusEl.style.display='';
    var msg, btnLabel='', btnAction='clear';
    var modeName=EN?(mode==='kids'?'with kids':'without kids'):(mode==='kids'?'עם ילדים':'בלי ילדים');
    if(visibleCount>0){
      msg=countLabel(visibleCount);
      if(query)msg+=EN?(' for \u201c'+query+'\u201d'):(' עבור ״'+query+'״');
      if(type!=='all')msg+=EN?(' in \u201c'+(TYPE_LABELS[type]||type)+'\u201d'):(' בסינון ״'+(TYPE_LABELS[type]||type)+'״');
      msg+='.';
      btnLabel=EN?'Clear search & filters':'נקו חיפוש וסינון';
    }else{
      var anyIgnoringQuery=cards.some(function(c){return cardVisible(c,{query:true});});
      var anyIgnoringType=cards.some(function(c){return cardVisible(c,{type:true});});
      var anyIgnoringLoc=cards.some(function(c){return cardVisible(c,{loc:true});});
      var anyIgnoringMode=cards.some(function(c){return cardVisible(c,{mode:true});});
      if(query){
        msg=EN?('No guides found for \u201c'+query+'\u201d'):('לא נמצאו מדריכים עבור ״'+query+'״');
        if(type!=='all')msg+=EN?(' in \u201c'+(TYPE_LABELS[type]||type)+'\u201d'):(' בסינון ״'+(TYPE_LABELS[type]||type)+'״');
        if(loc!=='all'&&anyIgnoringLoc)msg+=EN?(' in '+LOC_LABELS[loc]):(' במיקום '+LOC_LABELS[loc]);
        msg+=EN?'. Try another word or clear the search.':'. נסו מילה אחרת או נקו את החיפוש.';
        btnLabel=EN?'Clear search & filters':'נקו חיפוש וסינון';
      }else if(type!=='all'&&anyIgnoringType){
        msg=EN?('No \u201c'+(TYPE_LABELS[type]||type)+'\u201d guides'):('אין מדריכים מסוג ״'+(TYPE_LABELS[type]||type)+'״');
        if(loc!=='all'&&anyIgnoringLoc)msg+=EN?(' in '+LOC_LABELS[loc]):(' במיקום '+LOC_LABELS[loc]);
        msg+=EN?(' in '+modeName+' mode.'):(' במצב '+modeName+'.');
        btnLabel=EN?'Clear filter':'נקו סינון';
      }else if(loc!=='all'&&anyIgnoringLoc){
        msg=EN?('No guides in '+LOC_LABELS[loc]+' in '+modeName+' mode.'):('אין מדריכים במיקום '+LOC_LABELS[loc]+' במצב '+modeName+'.');
        btnLabel=EN?'Show all':'הציגו הכל';
      }else if(anyIgnoringMode){
        msg=EN?('No guides here for '+modeName+' mode.'):('אין כאן מדריכים למצב '+modeName+'.');
        btnLabel=EN?('Switch to '+(mode==='kids'?'without kids':'with kids')):('עברו למצב '+(mode==='kids'?'בלי ילדים':'עם ילדים'));
        btnAction='switch-mode';
      }else{
        msg=EN?'No guides to show right now.':'אין מדריכים להצגה כרגע.';
        btnLabel=EN?'Clear search & filters':'נקו חיפוש וסינון';
      }
    }
    statusText.textContent=msg;
    clearBtn.textContent=btnLabel;
    clearBtn.dataset.action=btnAction;
    clearBtn.style.display=btnLabel?'':'none';
  }

  function apply(){
    document.documentElement.dataset.mode=mode;
    document.documentElement.dataset.location=loc;
    document.querySelectorAll('[data-set-mode]').forEach(function(b){
      var on=b.getAttribute('data-set-mode')===mode;
      b.setAttribute('aria-pressed',on?'true':'false'); b.classList.toggle('on',on);
    });
    document.querySelectorAll('[data-set-type]').forEach(function(b){
      var on=b.getAttribute('data-set-type')===type;
      b.setAttribute('aria-pressed',on?'true':'false'); b.classList.toggle('on',on);
    });
    document.querySelectorAll('[data-set-location]').forEach(function(b){
      var on=b.getAttribute('data-set-location')===loc;
      b.setAttribute('aria-pressed',on?'true':'false'); b.classList.toggle('on',on);
    });
    var cards=Array.prototype.slice.call(
      document.querySelectorAll('.card[data-audience], .card[data-location]'));
    var visibleCount=0;
    cards.forEach(function(el){
      var vis=cardVisible(el);
      el.style.display=vis?'':'none';
      if(vis)visibleCount++;
    });
    document.querySelectorAll('[data-mode-only]').forEach(function(el){
      if(el.classList.contains('grid')||el.classList.contains('card'))return; // grids/cards handled below
      el.style.display=(el.getAttribute('data-mode-only')===mode)?'':'none';
    });
    document.querySelectorAll('[data-mode-text]').forEach(function(el){
      var t=el.getAttribute('data-'+mode+'-text'); if(t)el.textContent=t;
    });
    // Hide grids with no visible cards, their section, and their heading —
    // no orphan headings (e.g. gymboree in adults mode) or per-grid notes.
    document.querySelectorAll('.grid').forEach(function(g){
      var gmo=g.getAttribute('data-mode-only');
      if(gmo&&gmo!==mode){g.style.display='none';return;}
      var gc=g.querySelectorAll('.card');
      if(!gc.length)return;
      var any=false;
      gc.forEach(function(c){if(c.style.display!=='none')any=true;});
      g.style.display=any?'':'none';
      var note=g.querySelector('.empty-note');
      if(note)note.style.display='none';
    });
    document.querySelectorAll('section').forEach(function(sec){
      var sc=sec.querySelectorAll('.card');
      if(!sc.length)return;
      var any=false;
      sc.forEach(function(c){if(c.style.display!=='none')any=true;});
      sec.style.display=any?'':'none';
    });
    document.querySelectorAll('main h2').forEach(function(h){
      if(h.closest('section')||h.closest('article'))return;
      var grids=[], hasFilter=false, el=h.nextElementSibling;
      while(el&&el.tagName!=='H2'&&el.tagName!=='SECTION'&&el.tagName!=='H1'){
        if(el.classList.contains('grid'))grids.push(el);
        if(el.classList.contains('type-filter'))hasFilter=true;
        el=el.nextElementSibling;
      }
      if(!grids.length)return;
      var anyGrid=grids.some(function(g){return g.style.display!=='none';});
      h.style.display=(anyGrid||hasFilter)?'':'none';
    });
    updateStatus(cards,visibleCount);
  }
  function init(){
    var params=new URLSearchParams(location.search);
    var q=params.get('q');
    var input=document.getElementById('ffi-search');
    // Listing pages (home/sections) have a type filter and live-filter
    // their cards. Guide/article pages must search the whole site:
    // typing there must not filter just the related cards on the page —
    // submitting goes to /?q=... (the form's native GET does this even
    // without JS; see action="/" name="q" in the header markup).
    var isListing=!!document.querySelector('.type-filter');
    if(q&&input&&isListing){input.value=q;query=q.trim().toLowerCase();}
    apply();
    if(q&&isListing&&statusEl&&statusEl.style.display!=='none'){
      // Arrived from a guide-page search: bring the results message
      // (and the results below it) into view under the header.
      var y=statusEl.getBoundingClientRect().top+(window.scrollY||0)-72;
      if(y>0)window.scrollTo(0,y);
    }
    document.querySelectorAll('[data-set-mode]').forEach(function(b){
      b.addEventListener('click',function(){
        mode=b.getAttribute('data-set-mode');
        try{localStorage.setItem(MKEY,mode);}catch(e){}
        apply();
      });
    });
    document.querySelectorAll('[data-set-location]').forEach(function(b){
      b.addEventListener('click',function(){
        loc=b.getAttribute('data-set-location'); manualLoc=true;
        try{localStorage.setItem(LKEY,loc);}catch(e){}
        apply();
      });
    });
    document.querySelectorAll('[data-set-type]').forEach(function(b){
      b.addEventListener('click',function(){type=b.getAttribute('data-set-type');apply();});
    });
    if(input&&isListing){
      input.addEventListener('input',function(){query=input.value.trim().toLowerCase();apply();});
      var form=input.closest('form');
      if(form)form.addEventListener('submit',function(ev){ev.preventDefault();});
    }
    // Non-listing pages: no live filtering, no submit interception —
    // the form GETs /?q=<term> and the homepage shows site-wide results.
    // Auto-detect country via Cloudflare trace; only when user never picked manually
    if(!manualLoc&&window.fetch){
      fetch('/cdn-cgi/trace').then(function(r){return r.text();}).then(function(t){
        if(manualLoc)return;
        var mm=t.match(/^loc=([A-Z]{2})$/m);
        if(!mm)return;
        var detected=mm[1]==='IL'?'israel':(mm[1]==='US'?'nyc':'all');
        if(detected!==loc){loc=detected;apply();}
      }).catch(function(){});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

// Sticky booking bar: appears only after the reader has scrolled PAST the
// first (top) booking CTA, and hides again while the bottom booking block
// is on screen. It never duplicates a CTA that is already visible.
(function(){
  var bar=document.querySelector('.book-sticky');
  if(!bar)return;
  var first=document.querySelector('.book-top')||document.querySelector('.book');
  if(!first)return;
  var bottom=document.querySelector('.book');
  var ticking=false;
  function update(){
    ticking=false;
    var headerH=64;
    var pastFirst=first.getBoundingClientRect().bottom<headerH;
    var bottomVisible=false;
    if(bottom&&bottom!==first){
      var r=bottom.getBoundingClientRect();
      bottomVisible=r.top<window.innerHeight&&r.bottom>headerH;
    }
    bar.classList.toggle('show',pastFirst&&!bottomVisible);
  }
  window.addEventListener('scroll',function(){
    if(!ticking){ticking=true;requestAnimationFrame(update);}
  },{passive:true});
  window.addEventListener('resize',function(){
    if(!ticking){ticking=true;requestAnimationFrame(update);}
  },{passive:true});
  update();
})();


// Collapse header on scroll: slim bar with logo + nav + small kids/adults
// toggle (location + search collapse away). The header is fixed and
// body::before reserves its expanded height, so collapsing never shifts
// the page. Hysteresis (shrink past 140px, expand only back under 48px)
// stops it flapping around one threshold; scroll work is rAF-throttled
// and only touches the DOM when the state actually changes.
(function(){
  var h=document.querySelector('header'); if(!h)return;
  var SHRINK_AT=140, EXPAND_AT=48;
  var shrunk=false, ticking=false;
  var collapsible=h.querySelectorAll('.loc-toggle,.site-search,.lang-toggle');

  function measure(){
    // Reserve the EXPANDED height. Never measure while shrunk or
    // mid-transition: a wrong spacer height would shift the content.
    if(shrunk)return;
    var px=h.offsetHeight;
    if(px>0)document.documentElement.style.setProperty('--header-h',px+'px');
  }
  function setShrunk(next){
    if(next===shrunk)return;
    shrunk=next;
    h.classList.toggle('shrunk',shrunk);
    collapsible.forEach(function(el){ el.inert=shrunk; });
    if(!shrunk){
      // Re-measure once the expand transition has settled (fonts or a
      // resize while shrunk may have changed the expanded height).
      setTimeout(measure,320);
    }
  }
  function update(){
    ticking=false;
    var y=window.scrollY||0;
    if(!shrunk&&y>SHRINK_AT)setShrunk(true);
    else if(shrunk&&y<EXPAND_AT)setShrunk(false);
  }
  window.addEventListener('scroll',function(){
    if(!ticking){ticking=true;requestAnimationFrame(update);}
  },{passive:true});
  window.addEventListener('resize',function(){ measure(); },{passive:true});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);

  measure();
  if((window.scrollY||0)>SHRINK_AT){
    // Page restored mid-scroll: start slim, no collapse animation.
    h.classList.add('no-trans');
    setShrunk(true);
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){ h.classList.remove('no-trans'); });
    });
  }
})();
