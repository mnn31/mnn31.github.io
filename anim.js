const BG=[234,244,252], BLUE=[10,99,184], TEAL=[34,181,165], INK='#14263a';
const rnd=(a,b)=>a+Math.random()*(b-a);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

// runs one canvas: make(w,h) returns {step(dt), draw(ctx), tap(x,y)}. stops when paused or scrolled away
function run(id, make) {
  const c=document.getElementById(id), btn=document.getElementById(id+'-btn'), ctx=c.getContext('2d'); let g, w, h, last=0, on=!calm, seen=true;
  const size=()=>{ const r=devicePixelRatio||1; w=c.clientWidth; h=c.clientHeight; c.width=w*r; c.height=h*r; ctx.setTransform(r,0,0,r,0,0); g=make(w,h); if(calm) for(let i=0;i<80;i++) g.step(.03); };
  const paint=()=>{ ctx.clearRect(0,0,w,h); g.draw(ctx); };
  const label=()=>{ btn.innerHTML=`<svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="${on?'M2 1h3v10H2zM7 1h3v10H7z':'M2 .5v11L11 6z'}"/></svg>`; btn.ariaLabel=btn.title=on?'pause':'play'; };
  size(); paint(); label();
  addEventListener('resize',()=>{ if(c.clientWidth!==w){ size(); paint(); } });
  c.onclick=e=>{ g.tap(e.offsetX,e.offsetY); paint(); };
  c.onpointermove=e=>{ if(g.move) g.move(e.offsetX,e.offsetY); };
  btn.onclick=()=>{ on=!on; label(); };
  new IntersectionObserver(e=>seen=e[e.length-1].isIntersecting).observe(c);
  requestAnimationFrame(function f(t){ if(on&&seen){ g.step(Math.min(.05,(t-last)/1000)); paint(); } last=t; requestAnimationFrame(f); });
}
