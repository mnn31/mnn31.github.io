run('tris',(w,h)=>{
  let Q=[]; const mk=(x,y)=>{ const a=rnd(0,7); return {x,y,u:Math.cos(a)*rnd(6,16),v:Math.sin(a)*rnd(6,16)}; };
  const fixed=[0,.25,.5,.75,1].flatMap(t=>[{x:t*w,y:-2},{x:t*w+.7,y:h+2}]).concat([{x:-2,y:h*.52},{x:w+2,y:h*.47}]).map((p,i)=>({...p,x:p.x+i*.013,u:0,v:0,f:1}));
  for(let i=0;i<26;i++) Q.push(mk(rnd(10,w-10),rnd(10,h-10)));
  const circ=(a,b,c)=>{ const d=2*(a.x*(b.y-c.y)+b.x*(c.y-a.y)+c.x*(a.y-b.y))||1e-9, A=a.x*a.x+a.y*a.y, E=b.x*b.x+b.y*b.y, K=c.x*c.x+c.y*c.y;
    const x=(A*(b.y-c.y)+E*(c.y-a.y)+K*(a.y-b.y))/d, y=(A*(c.x-b.x)+E*(a.x-c.x)+K*(b.x-a.x))/d; return {p:[a,b,c],x,y,r:(a.x-x)**2+(a.y-y)**2}; };
  const mesh=pts=>{ const S=[{x:-9e3,y:-9e3},{x:9e3,y:-9e3},{x:0,y:18e3}]; let T=[circ(...S)];
    for(const p of pts){ const bad=T.filter(t=>(t.x-p.x)**2+(t.y-p.y)**2<t.r), E=[]; for(const t of bad) for(let i=0;i<3;i++){ const a=t.p[i],b=t.p[(i+1)%3], k=E.findIndex(e=>e[0]===b&&e[1]===a||e[0]===a&&e[1]===b); k<0?E.push([a,b]):E.splice(k,1); }
      T=T.filter(t=>!bad.includes(t)); for(const [a,b] of E) T.push(circ(a,b,p)); } return T.filter(t=>!t.p.some(p=>S.includes(p))); };
  return { step(dt){ for(const p of Q){ p.x+=p.u*dt; p.y+=p.v*dt; if(p.x<6||p.x>w-6){ p.u=Math.abs(p.u)*(p.x<6?1:-1); } if(p.y<6||p.y>h-6){ p.v=Math.abs(p.v)*(p.y<6?1:-1); } } },
    draw(c){ for(const t of mesh([...fixed,...Q])){ const cx=(t.p[0].x+t.p[1].x+t.p[2].x)/3/w, cy=(t.p[0].y+t.p[1].y+t.p[2].y)/3/h; c.beginPath(); t.p.forEach(p=>c.lineTo(p.x,p.y)); c.closePath(); c.fillStyle=`hsl(${215-60*cx} ${60+20*cx}% ${84-20*cy}%)`; c.fill(); c.strokeStyle='#eaf4fc'; c.lineWidth=1.2; c.stroke(); }
      for(const p of Q){ c.beginPath(); c.arc(p.x,p.y,3,0,7); c.fillStyle=INK; c.fill(); } },
    tap(x,y){ Q.push(mk(x,y)); if(Q.length>60) Q.shift(); } };
});
