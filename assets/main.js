document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
  const t=b.getAttribute('data-copy');
  try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}
  const n=document.getElementById('toast');if(n){n.classList.add('show');setTimeout(()=>n.classList.remove('show'),1500)}
}));

const y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();

/* Blowing leaves — canvas particles */
(function(){
  const canvas=document.getElementById('leaves-canvas');
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  let w,h,leaves=[],raf;
  const N=36;
  function resize(){
    w=canvas.width=window.innerWidth;
    h=canvas.height=window.innerHeight;
  }
  function spawn(partial){
    return {
      x: partial ? Math.random()*w : -20-Math.random()*60,
      y: Math.random()*h,
      z: .4+Math.random()*.9,
      s: 3+Math.random()*7,
      vx: .4+Math.random()*1.4,
      vy: -.15+Math.random()*.5,
      rot: Math.random()*Math.PI*2,
      vr: (-.02+Math.random()*.04),
      a: .45+Math.random()*.4,
      hue: 38+Math.random()*12
    };
  }
  function init(){
    resize();
    leaves=[];
    for(let i=0;i<N;i++){
      const L=spawn(true);
      leaves.push(L);
    }
  }
  function drawLeaf(L){
    ctx.save();
    ctx.translate(L.x,L.y);
    ctx.rotate(L.rot);
    ctx.scale(L.z,L.z);
    ctx.globalAlpha=L.a;
    ctx.fillStyle=`hsla(${L.hue},70%,55%,1)`;
    ctx.beginPath();
    ctx.moveTo(0,-L.s);
    ctx.quadraticCurveTo(L.s*.7,-L.s*.2,0,L.s);
    ctx.quadraticCurveTo(-L.s*.7,-L.s*.2,0,-L.s);
    ctx.fill();
    ctx.restore();
  }
  function tick(){
    ctx.clearRect(0,0,w,h);
    for(let i=0;i<leaves.length;i++){
      const L=leaves[i];
      L.x+=L.vx*L.z;
      L.y+=L.vy*L.z + Math.sin((L.x+L.y)*.01)*.15;
      L.rot+=L.vr;
      if(L.x>w+40||L.y<-40||L.y>h+40){
        leaves[i]=spawn(false);
        leaves[i].y=Math.random()*h;
      }else drawLeaf(L);
    }
    raf=requestAnimationFrame(tick);
  }
  init();
  tick();
  window.addEventListener('resize',()=>{
    resize();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(raf)}
    else{tick()}
  });
})();

/* Coin info toggle + open on #coin, #buy, #how-to-buy, or #coin-fold */
(function(){
  const fold=document.getElementById('coin-fold');
  const btn=document.getElementById('coin-fold-toggle');
  if(!fold||!btn)return;
  const ids=new Set(['coin','buy','how-to-buy','coin-fold']);
  function setOpen(open){
    fold.hidden=!open;
    btn.setAttribute('aria-expanded',open?'true':'false');
  }
  function reveal(hash){
    const id=(hash||'').replace(/^#/,'');
    if(!ids.has(id))return false;
    setOpen(true);
    const el=document.getElementById(id)||fold;
    requestAnimationFrame(()=>{el.scrollIntoView({behavior:'smooth',block:'start'})});
    return true;
  }
  btn.addEventListener('click',()=>{
    setOpen(fold.hidden);
  });
  window.addEventListener('hashchange',()=>reveal(location.hash));
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a)return;
    let u;
    try{u=new URL(a.getAttribute('href'),location.href)}catch(err){return}
    const home=u.pathname==='/'||u.pathname===''||u.pathname==='/index.html';
    const here=location.pathname==='/'||location.pathname===''||location.pathname==='/index.html';
    if(u.origin===location.origin && home && here && ids.has((u.hash||'').slice(1))){
      reveal(u.hash);
    }
  });
  if(location.hash)reveal(location.hash);
})();
