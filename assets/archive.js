/* Lore archive: tabs (?a=), search (?q=), highlight, counts. Static, client-side only. */
(function(){
  var list=document.getElementById('arc-list');
  if(!list)return;
  var ACCOUNTS=['all','toadgod1017','ahushbeforedawn','sat0ai'];
  var posts=[].slice.call(list.querySelectorAll('.arc-post'));
  var years=[].slice.call(list.querySelectorAll('.arc-year'));
  var input=document.getElementById('arc-q');
  var clearBtn=document.getElementById('arc-clear');
  var countEl=document.getElementById('arc-count');
  var none=document.getElementById('arc-none');
  var tabs=[].slice.call(document.querySelectorAll('.arc-tab'));
  var jumps=[].slice.call(document.querySelectorAll('.arc-jump a'));
  var form=document.getElementById('arc-search-form');
  var current='all';

  // sticky offsets: keep posts from hiding under the nav + controls
  var nav=document.querySelector('nav');
  var ctl=document.getElementById('arc-controls');
  function measure(){
    var nh=nav?nav.offsetHeight:64;
    document.documentElement.style.setProperty('--nav-h',nh+'px');
    if(ctl){
      ctl.style.top=nh+'px';
      document.documentElement.style.setProperty('--ctl-h',ctl.offsetHeight+'px');
    }
  }
  measure();
  window.addEventListener('resize',measure);

  // cache original text-node content for highlight/unhighlight
  posts.forEach(function(p){
    var t=p.querySelector('.arc-text');
    p._text=t;
    p._hay=(t.textContent+' @'+p.getAttribute('data-a')).toLowerCase();
  });

  function params(){return new URLSearchParams(location.search)}
  function readState(){
    var p=params();
    var a=(p.get('a')||'').toLowerCase();
    current=ACCOUNTS.indexOf(a)>=0?a:'all';
    input.value=p.get('q')||'';
  }

  function clearMarks(root){
    var ms=root.querySelectorAll('mark.arc-hit');
    for(var i=0;i<ms.length;i++){
      var m=ms[i],parent=m.parentNode;
      while(m.firstChild)parent.insertBefore(m.firstChild,m);
      parent.removeChild(m);
    }
    root.normalize();
  }
  function highlight(root,q){
    if(!q)return;
    var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);
    var nodes=[],n;
    while((n=walker.nextNode()))nodes.push(n);
    nodes.forEach(function(node){
      var text=node.nodeValue,low=text.toLowerCase(),idx=low.indexOf(q);
      if(idx<0)return;
      var frag=document.createDocumentFragment(),pos=0;
      while(idx>=0){
        if(idx>pos)frag.appendChild(document.createTextNode(text.slice(pos,idx)));
        var mk=document.createElement('mark');
        mk.className='arc-hit';
        mk.appendChild(document.createTextNode(text.slice(idx,idx+q.length)));
        frag.appendChild(mk);
        pos=idx+q.length;
        idx=low.indexOf(q,pos);
      }
      if(pos<text.length)frag.appendChild(document.createTextNode(text.slice(pos)));
      node.parentNode.replaceChild(frag,node);
    });
  }

  function apply(updateUrl){
    var raw=input.value.trim();
    var q=raw.toLowerCase();
    var inTab=0,shown=0;
    var yearHas={};
    posts.forEach(function(p){
      var a=p.getAttribute('data-a');
      var tabOk=current==='all'||a===current;
      if(tabOk)inTab++;
      var ok=tabOk&&(!q||p._hay.indexOf(q)>=0);
      clearMarks(p._text);
      if(ok&&q)highlight(p._text,q);
      p.hidden=!ok;
      if(ok){shown++;yearHas[p.getAttribute('data-year')]=true}
    });
    years.forEach(function(y){y.hidden=!yearHas[y.getAttribute('data-year')]});
    jumps.forEach(function(j){j.classList.toggle('is-empty',!yearHas[j.getAttribute('data-year')])});
    tabs.forEach(function(t){
      var on=t.getAttribute('data-a')===current;
      if(on)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current');
      var u=new URL(t.getAttribute('href'),location.origin);
      if(raw)u.searchParams.set('q',raw);else u.searchParams.delete('q');
      t.setAttribute('href',u.pathname+u.search);
    });
    none.hidden=shown!==0;
    posts.forEach(function(p){
      if(p.hidden){var v=p.querySelector('video');if(v&&!v.paused)v.pause()}
    });
    var scope=current==='all'?'':(' in @'+current);
    if(q)countEl.textContent=shown+' of '+inTab+' posts'+scope;
    else countEl.textContent=inTab+' posts'+scope;
    clearBtn.hidden=!input.value;
    if(updateUrl){
      var u=new URL(location.href);
      if(current==='all'&&!u.searchParams.has('a')){} else u.searchParams.set('a',current);
      if(raw)u.searchParams.set('q',raw);else u.searchParams.delete('q');
      history.replaceState(null,'',u.pathname+u.search+u.hash);
    }
    updateShare();
  }

  // Share the public archive, preserving the current search and account tab.
  var share=document.getElementById('arc-share');
  var shareText="the lore archive 🌀 every original post from @toadgod1017, @ahushbeforedawn and @sat0ai, kept by the pond 🍃 #TobyWorld";
  function updateShare(){
    if(!share)return;
    var p=params();
    var target="https://bushidotoadz7.xyz/lore/archive/";
    if((p.get('q')||'').trim()||p.has('a'))target+=location.search;
    share.setAttribute('href','https://x.com/intent/post?text='+encodeURIComponent(shareText)+'&url='+encodeURIComponent(target));
  }

  readState();
  apply(false);

  var timer;
  input.addEventListener('input',function(){
    clearTimeout(timer);
    timer=setTimeout(function(){apply(true)},60);
  });
  form.addEventListener('submit',function(e){e.preventDefault();apply(true)});
  clearBtn.addEventListener('click',function(){
    input.value='';apply(true);input.focus();
  });
  input.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&input.value){input.value='';apply(true)}
  });
  tabs.forEach(function(t){
    t.addEventListener('click',function(e){
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0)return;
      e.preventDefault();
      current=t.getAttribute('data-a');
      var u=new URL(location.href);
      u.searchParams.set('a',current);
      history.pushState(null,'',u.pathname+u.search);
      apply(true);
    });
  });
  // quoted-post links inside the archive: switch to "all" so the target is visible
  list.addEventListener('click',function(e){
    var a=e.target.closest('a.arc-quote');
    if(!a)return;
    var id=(a.getAttribute('href').split('#')[1])||'';
    var target=id&&document.getElementById(id);
    if(!target)return;
    e.preventDefault();
    current='all';input.value='';
    var u=new URL(location.href);
    u.searchParams.set('a','all');u.searchParams.delete('q');
    history.pushState(null,'',u.pathname+u.search+'#'+id);
    apply(false);
    target.scrollIntoView({behavior:'instant',block:'start'});
  });
  ['pointerdown','keydown','focus','click','auxclick','contextmenu'].forEach(function(type){
    if(!share)return;
    share.addEventListener(type,function(){
      if(timer){clearTimeout(timer);timer=null;apply(true)}
      updateShare();
    });
  });

  list.addEventListener('play',function(e){
    if(e.target.tagName!=='VIDEO')return;
    list.querySelectorAll('video').forEach(function(v){if(v!==e.target&&!v.paused)v.pause()});
  },true);

  window.addEventListener('popstate',function(){readState();apply(false)});

  // deep link to a post: make sure it is visible, then land on it.
  // Images above the target load lazily and can shift layout, so re-land once they settle.
  function landOnHash(){
    if(!location.hash)return;
    var el=document.getElementById(location.hash.slice(1));
    if(!el)return;
    if(el.classList.contains('arc-post')&&el.hidden){current='all';input.value='';apply(false)}
    var jump=function(){el.scrollIntoView({behavior:'instant',block:'start'})};
    jump();
    var imgs=[].slice.call(document.images).filter(function(im){
      return !im.complete && (im.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    var pending=imgs.length;
    imgs.forEach(function(im){
      var done=function(){pending--; if(pending<=0)jump()};
      im.addEventListener('load',done,{once:true});
      im.addEventListener('error',done,{once:true});
    });
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){jump()});
    window.addEventListener('load',function(){setTimeout(jump,50)},{once:true});
  }
  landOnHash();
  window.addEventListener('hashchange',landOnHash);
})();
