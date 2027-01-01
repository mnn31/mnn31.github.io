// a toy quantum annealer. each qubit is an arrow: up = 0, down = 1, sideways = both at once.
// neighbors are wired to match or differ so that the lowest-energy answer is a hidden picture.
// the update rule is spin-vector monte carlo, a standard simplified model of these machines.
const FONT={A:'01110 10001 10001 11111 10001 10001 10001',L:'10000 10000 10000 10000 10000 10000 11111',O:'01110 10001 10001 10001 10001 10001 01110',H:'10001 10001 10001 11111 10001 10001 10001',M:'10001 11011 10101 10101 10001 10001 10001',N:'10001 11001 10101 10011 10001 10001 10001',E:'11111 10000 10000 11110 10000 10000 11111',Y:'10001 10001 01010 00100 00100 00100 00100',
  '<':'0110110 1111111 1111111 1111111 0111110 0011100 0001000'};
const quantum={};
run('qubits',(w,h)=>{
  const top=28,m=9,s=(h-top-4)/m,n=Math.floor(w/s),ox=(w-n*s)/2,N=n*m,words=n>=32?['ALOHA','MANAN','<<<']:['HEY','<','YAY'];
  const slider=document.getElementById('qubits-slide'),th=new Float32Array(N),shown=new Float32Array(N).fill(Math.PI/2);
  let want,word=-1,t,sweep=0,hand=0,poked=0;
  const next=()=>{word=(word+1)%words.length;t=0;want=new Int8Array(N).fill(1);const L=[...words[word]].map(c=>FONT[c].split(' ')),W=L.reduce((a,l)=>a+l[0].length+1,-1);
    let x=Math.floor((n-W)/2);for(const l of L){l.forEach((r,j)=>[...r].forEach((b,i)=>{if(b==='1')want[(j+1)*n+x+i]=-1;}));x+=l[0].length+1;}
    for(let q=0;q<N;q++)th[q]=Math.PI/2+rnd(-.5,.5);};next();
  const BOTH=1.3,PICK=6,DONE=4.5,amount=()=>hand>0?+slider.value/100:Math.max(0,Math.min(1,(t-BOTH)/PICK));
  const update=p=>{const A=2.6*(1-p)**1.5,B=.05+1.15*p,T=.16+.7*(1-p)**2;for(let k=0;k<N;k++){const q=Math.floor(Math.random()*N),i=q%n,z=r=>want[r]*Math.cos(th[r]);
      const f=want[q]*((i?z(q-1):0)+(i<n-1?z(q+1):0)+(q>=n?z(q-n):0)+(q<N-n?z(q+n):0)+.5),o=Math.random()<.3?rnd(0,Math.PI):Math.max(0,Math.min(Math.PI,th[q]+rnd(-.5,.5)));
      const e=-A*(Math.sin(o)-Math.sin(th[q]))-B*f*(Math.cos(o)-Math.cos(th[q]));if(e<=0||Math.random()<Math.exp(-e/T))th[q]=o;}};
  const poke=(x,y,r)=>{const X=(x-ox)/s,Y=(y-top)/s;for(let j=0;j<m;j++)for(let i=0;i<n;i++)if(Math.hypot(i+.5-X,j+.5-Y)<r){const q=j*n+i;shown[q]=th[q]=want[q]>0?rnd(1.6,Math.PI):rnd(0,1.5);}poked=2.4;if(t>BOTH+PICK)t=BOTH+PICK;};
  quantum.slide=()=>{hand=4;t=BOTH+PICK;};
  return{step(d){if(hand>0)hand-=d;else t+=d;poked-=d;if(t>BOTH+PICK+DONE)next();const p=amount();if(hand<=0)slider.value=p*100;
      sweep+=d*16;while(sweep>1){sweep--;update(p);}for(let q=0;q<N;q++)shown[q]+=(th[q]-shown[q])*Math.min(1,d*6);},
    draw(c){const p=amount(),dim=Math.max(0,Math.min(1,(p-.55)/.4)),zero=[22,104,227].map((v,i)=>v+([150,190,236][i]-v)*dim); // fade the 0s at the end so the picture stands out
      const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),bg=p<.5?mix([255,176,164],[226,204,242],p*2):mix([226,204,242],[190,218,252],p*2-1);c.fillStyle=`rgb(${bg.map(Math.round).join(' ')})`;c.fillRect(0,0,w,h);
      c.font='600 14px system-ui';c.textAlign='left';c.textBaseline='middle';c.fillStyle=INK;
      c.fillText(p<.12?'🔥 hot: every qubit is 0 AND 1 at once':p<.85?'🌡️ cooling: they check their neighbors...':poked>0?'🫨 oof. watch them fix it':'🧊 cold: they found the picture! ✨',8,top/2);
      for(let q=0;q<N;q++){const x=ox+(q%n+.5)*s,y=top+(Math.floor(q/n)+.5)*s,a=shown[q],u=Math.cos(a),k=Math.abs(u),e=u>0?zero:[232,30,24],b=[196,178,228];
        c.fillStyle=`rgb(${b.map((v,i)=>Math.round(v*(1-k)+e[i]*k)).join(' ')})`;c.beginPath();c.arc(x,y,s*.46,0,7);c.fill();
        const X=Math.sin(a)*s*.31,Y=-Math.cos(a)*s*.31;c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.moveTo(x-X,y-Y);c.lineTo(x+X,y+Y);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(x+X,y+Y,s*.13,0,7);c.fill();}},
    solved(){let g=0;for(let q=0;q<N;q++)if(Math.cos(th[q])*want[q]>.3)g++;return g/N;},
    tap(x,y){poke(x,y,2.6);},move(x,y){poke(x,y,1.5);}};
});
document.getElementById('qubits-slide').oninput=()=>quantum.slide();
