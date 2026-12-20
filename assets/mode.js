// FamilyFunIdeas: with/without kids toggle + location default (israel | nyc | all) + search
(function(){
  var MKEY='ffi-mode', LKEY='ffi-location';
  var mode='kids', loc='all', query='', manualLoc=false, type='all';
  try{var m=localStorage.getItem(MKEY); if(m==='adults'||m==='kids')mode=m;}catch(e){}
  try{var l=localStorage.getItem(LKEY); if(l==='israel'||l==='nyc'||l==='all'){loc=l;manualLoc=true;}}catch(e){}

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

  function cardVisible(el){
    var a=el.getAttribute('data-audience');
    if(a && a!=='both' && a!==mode)return false;
    if(type!=='all'){var ct=el.getAttribute('data-type'); if(ct&&ct!==type)return false;}
    if(query){
      var t=(el.textContent||'').toLowerCase();
      return t.indexOf(query)!==-1;
    }
    var scope=el.closest?el.closest('[data-location-scope="all"]'):null;
    if(scope)return true;
    var cl=el.getAttribute('data-location');
    if(!cl||loc==='all')return true;
    return cl===loc||cl==='anywhere';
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
    document.querySelectorAll('.card[data-audience], .card[data-location]').forEach(function(el){
      el.style.display=cardVisible(el)?'':'none';
    });
    document.querySelectorAll('[data-mode-only]').forEach(function(el){
      el.style.display=(el.getAttribute('data-mode-only')===mode)?'':'none';
    });
    document.querySelectorAll('[data-mode-text]').forEach(function(el){
      var t=el.getAttribute('data-'+mode+'-text'); if(t)el.textContent=t;
    });
    // empty-state note per grid
    document.querySelectorAll('.grid').forEach(function(g){
      if(g.style.display==='none')return;
      var cards=g.querySelectorAll('.card');
      if(!cards.length)return;
      var any=false;
      cards.forEach(function(c){if(c.style.display!=='none')any=true;});
      var note=g.querySelector('.empty-note');
      if(!any&&!note){
        note=document.createElement('p'); note.className='empty-note';
        note.textContent='אין מדריכים במיקום שנבחר. נסו ״הכל״ למעלה או חפשו בחיפוש.';
        g.appendChild(note);
      }
      if(note)note.style.display=any?'none':'';
    });
  }
  function init(){
    var params=new URLSearchParams(location.search);
    var q=params.get('q');
    var input=document.getElementById('ffi-search');
    if(q&&input){input.value=q;query=q.trim().toLowerCase();}
    apply();
    document.querySelectorAll('[data-set-mode]').forEach(function(b){
      b.addEventListener('click',function(){
        mode=b.getAttribute('data-set-mode');
        try{localStorage.setItem(MKEY,mode);}catch(e){}
        apply();
      });
    });
    document.querySelectorAll('[data-set-type]').forEach(function(b){
      var on=b.getAttribute('data-set-type')===type;
      b.setAttribute('aria-pressed',on?'true':'false'); b.classList.toggle('on',on);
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
    if(input){
      input.addEventListener('input',function(){query=input.value.trim().toLowerCase();apply();});
      var form=input.closest('form');
      if(form)form.addEventListener('submit',function(ev){
        ev.preventDefault();
        if(!document.querySelector('.card'))location.href='/?q='+encodeURIComponent(input.value.trim());
      });
    }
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

// Hide sticky booking bar while the in-page booking block is visible
(function(){
  var bar=document.querySelector('.book-sticky');
  if(!bar||!('IntersectionObserver' in window))return;
  var targets=document.querySelectorAll('.book-top,.book');
  if(!targets.length)return;
  var visible=new Set();
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){ e.isIntersecting?visible.add(e.target):visible.delete(e.target); });
    bar.classList.toggle('hide',visible.size>0);
  },{threshold:0.15});
  targets.forEach(function(t){io.observe(t);});
})();


// Collapse header on scroll: slim bar with logo + nav only.
// The header is fixed and body::before reserves its expanded height, so
// collapsing never shifts the page. Hysteresis (shrink past 140px, expand
// only back under 48px) stops it flapping when scrolling around one
// threshold; scroll work is rAF-throttled and only touches the DOM when
// the state actually changes.
(function(){
  var h=document.querySelector('header'); if(!h)return;
  var SHRINK_AT=140, EXPAND_AT=48;
  var shrunk=false, ticking=false;
  var collapsible=h.querySelectorAll('.mode-toggle,.loc-toggle,.site-search');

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
