/* Copy public archive links and open the native share sheet on phones. */
(function(){
  var live=document.createElement('div');
  live.className='arc-copy-live';
  live.setAttribute('role','status');
  live.setAttribute('aria-live','polite');
  live.setAttribute('aria-atomic','true');
  document.body.appendChild(live);
  var liveTimer;

  function announce(text){
    clearTimeout(liveTimer);
    live.textContent='';
    // Allow repeated copies to be announced again.
    requestAnimationFrame(function(){live.textContent=text});
    liveTimer=setTimeout(function(){live.textContent=''},2500);
  }

  function target(link){
    if(link.id==='arc-share'){
      var url=new URL('https://bushidotoadz7.xyz/lore/archive/');
      var current=new URL(location.href);
      var input=document.getElementById('arc-q');
      var active=document.querySelector('.arc-tab[aria-current="page"]');
      var a=active?active.getAttribute('data-a'):current.searchParams.get('a');
      var q=input?input.value.trim():(current.searchParams.get('q')||'').trim();
      if(a&&(a!=='all'||current.searchParams.has('a')))url.searchParams.set('a',a);
      if(q)url.searchParams.set('q',q);
      // Keep the same URL encoding and parameter order as the existing X link
      // when there is no pending search input.
      var existing=new URL(new URL(link.href).searchParams.get('url'));
      if((existing.searchParams.get('a')||'')===(url.searchParams.get('a')||'')&&
         (existing.searchParams.get('q')||'').trim()===q)return existing.href;
      return url.href;
    }
    return new URL(link.href).searchParams.get('url');
  }

  function legacyCopy(text,button){
    var area=document.createElement('textarea');
    area.value=text;
    area.setAttribute('readonly','');
    area.setAttribute('aria-hidden','true');
    area.tabIndex=-1;
    area.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px;pointer-events:none;';
    var selection=window.getSelection();
    var ranges=[];
    if(selection)for(var i=0;i<selection.rangeCount;i++)ranges.push(selection.getRangeAt(i));
    document.body.appendChild(area);
    var ok=false;
    try{
      area.focus({preventScroll:true});
      area.select();
      area.setSelectionRange(0,text.length);
      ok=document.execCommand('copy');
    }catch(e){ok=false}
    area.remove();
    try{button.focus({preventScroll:true})}catch(e){button.focus()}
    if(selection){
      selection.removeAllRanges();
      ranges.forEach(function(r){selection.addRange(r)});
    }
    return ok;
  }

  function manual(text,button){
    var old=document.querySelector('.arc-copy-manual');
    if(old)old.remove();
    var box=document.createElement('div');
    box.className='arc-copy-manual';
    box.setAttribute('role','dialog');
    box.setAttribute('aria-label','copy link');
    var label=document.createElement('label');
    label.textContent='copy this link:';
    var input=document.createElement('input');
    input.type='text';input.readOnly=true;input.value=text;
    label.appendChild(input);
    var close=document.createElement('button');
    close.type='button';close.className='arc-copy';close.textContent='close';
    function dismiss(){box.remove();button.focus({preventScroll:true})}
    close.addEventListener('click',dismiss);
    box.addEventListener('keydown',function(e){if(e.key==='Escape')dismiss()});
    box.appendChild(label);box.appendChild(close);
    document.body.appendChild(box);
    input.focus({preventScroll:true});input.select();
    announce('could not copy automatically. copy the selected link.');
  }

  var all=document.getElementById('arc-share');
  var ua=navigator.userAgent||'';
  var phone=/Android|iPhone|iPod|Windows Phone/i.test(ua)||
    !!(navigator.userAgentData&&navigator.userAgentData.mobile)||
    !!(window.matchMedia&&window.matchMedia('(pointer: coarse) and (max-width: 800px)').matches);
  var native=phone&&typeof navigator.share==='function';

  document.querySelectorAll('.arc-copy[data-copy-link]').forEach(function(button){
    var group=button.parentElement;
    var link=group.querySelector('#arc-share,.arc-post-share');
    if(!link)return;
    var label=button.querySelector('.arc-copy-text');
    var timer;
    function finish(ok,text){
      if(!ok){manual(text,button);return}
      clearTimeout(timer);
      label.textContent='copied';
      button.classList.add('is-copied');
      announce('copied');
      timer=setTimeout(function(){
        label.textContent='copy link';
        button.classList.remove('is-copied');
      },1800);
    }
    button.addEventListener('click',function(){
      var text=target(link);
      if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
        try{
          navigator.clipboard.writeText(text).then(function(){finish(true,text)},function(){
            finish(legacyCopy(text,button),text);
          });
        }catch(e){finish(legacyCopy(text,button),text)}
      }else finish(legacyCopy(text,button),text);
    });

    if(native){
      var more=document.createElement('button');
      more.type='button';
      more.className='arc-copy arc-native-share';
      more.textContent='share…';
      var post=link.closest('.arc-post');
      var name=post?post.querySelector('.arc-handle').textContent+' · '+post.querySelector('.arc-num').textContent:'';
      var title=post?name+' — the lore archive':'the lore archive | Bushidø Toadz7';
      more.setAttribute('aria-label',post?'share '+name+' through another app':'share the lore archive through another app');
      more.addEventListener('click',function(){
        try{
          var result=navigator.share({title:title,url:target(link)});
          if(result&&result.catch)result.catch(function(e){
            if(!e||e.name!=='AbortError')manual(target(link),more);
          });
        }catch(e){manual(target(link),more)}
      });
      button.insertAdjacentElement('afterend',more);
    }
  });
})();
