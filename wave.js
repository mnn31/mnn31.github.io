// a real (small) simulation of the Schrodinger equation, color = phase, brightness = how likely the particle is there
run('wave',(w,h)=>{
  const s=4, n=Math.round(w/s), m=Math.round(h/s), N=n*m, wx=Math.round(n*.36), sx=n-7, dt=.2;
  const wall=new Uint8Array(N), damp=new Float32Array(N).fill(1); let R,I,hits,t;
  const gap=j=>Math.abs(Math.abs(j-(m-1)/2)-6.5)<2.2;
  for(let j=0;j<m;j++) for(let i=0;i<n;i++){ if((i===wx||i===wx+1)&&!gap(j)) wall[j*n+i]=1;
    const e=Math.min(i,j,n-1-i,m-1-j); if(e<7) damp[j*n+i]=1-.05*((7-e)/7)**2; }
  const puff=(x,y,a,b,k,amp)=>{ for(let j=1;j<m-1;j++) for(let i=1;i<n-1;i++){ const q=j*n+i; if(wall[q]) continue; const g=amp*Math.exp(-((i-x)**2)/(2*a*a)-((j-y)**2)/(2*b*b)); if(g<1e-4) continue; R[q]+=g*Math.cos(k*(i-x)); I[q]+=g*Math.sin(k*(i-x)); } };
  const fire=()=>{ t=0; R=new Float32Array(N); I=new Float32Array(N); puff(wx*.42,(m-1)/2,Math.min(6,wx*.17),9,1.05,1); };
  hits=[]; fire();
  const half=(A,C,g)=>{ for(let j=1;j<m-1;j++) for(let i=1,q=j*n+1;i<n-1;i++,q++) if(!wall[q]) A[q]=(A[q]+g*dt*(-.5)*(C[q-1]+C[q+1]+C[q-n]+C[q+n]-4*C[q]))*damp[q]; };
  const off=document.createElement('canvas'); off.width=n; off.height=m; const o=off.getContext('2d'), im=o.createImageData(n,m); let debt=0;
  return { step(d){ debt+=d*170; while(debt>1){ debt--; t+=dt; half(R,I,1); half(I,R,-1);
        for(let j=2;j<m-2;j++){ const q=j*n+sx; if(Math.random()<(R[q]*R[q]+I[q]*I[q])*.11) hits.push([sx*s+rnd(-5,14),(j+Math.random())*s]); } }
      if(hits.length>420) hits.splice(0,hits.length-420); if(t>(n*1.35+40)) fire(); },
    draw(c){ for(let q=0;q<N;q++){ const a=Math.min(1,Math.hypot(R[q],I[q])*(q%n>wx?3.1:1.25)), f=Math.atan2(I[q],R[q]), k=q*4;
        const mix=(1+Math.cos(f))/2; for(let e=0;e<3;e++) im.data[k+e]=BG[e]*(1-a)+a*(BLUE[e]*mix+TEAL[e]*(1-mix)); im.data[k+3]=255; }
      o.putImageData(im,0,0); c.imageSmoothingEnabled=true; c.drawImage(off,0,0,w,h);
      c.fillStyle='#35506b'; for(let j=0;j<m;j++) if(!gap(j)) c.fillRect(wx*s,j*h/m,s*2,h/m+.5);
      c.fillStyle='#d1360f'; for(const [x,y] of hits) c.fillRect(x,y,2,2); },
    tap(x,y){ puff(x/s,y/s,1.6,1.6,0,1.6); } };
});
