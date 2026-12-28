/* Entrada épica: las legendarias y prismáticas caen del cielo con un haz de luz, golpean el suelo y salpican tinta de su bando.
   Solo cambia lo que se ve y se oye: ni fuerza, ni tiempos, ni lo que viaja por la red. La primera vez que sale cada una en la partida, además, su cartel. */
const EPI={v:new Set(),t:0,q:0,cola:[],c:{l:['#ffb92e','#fff3b0'],p:['#ff7ae0','#8fe9ff']},z:k=>CARDS[k]&&(RZ[k]==='l'||RZ[k]==='p')?RZ[k]:null};
function epiEmpieza(){EPI.v.clear();EPI.q=0;V.parada=0;clearTimeout(EPI.t);for(const t of EPI.cola)clearTimeout(t);EPI.cola=[];document.querySelectorAll('.epi').forEach(e=>e.remove());
 /* los retratos se preparan durante la cuenta atrás, para que el cartel no dé un tirón */
 const L=[...new Set(G.pl.flatMap((p,q)=>(p.hand||[]).concat(p.q||[]).filter(EPI.z).map(k=>k+lado(q))))];EPI.cola=L.map((s,i)=>setTimeout(()=>{if(mode==='play')V.icon(epiLienzo(),s.slice(0,-1),+s.slice(-1))},500+i*260))}
const epiLienzo=()=>{const c=document.createElement('canvas');c.width=c.height=132;return c};
/* cartel: el tuyo entra por la izquierda y abajo; el del rival, por la derecha y arriba */
function epiCartel(k,o){const s=k+o;if(mode!=='play'||EPI.v.has(s))return false;EPI.v.add(s);const a=ctx.type==='2p'?o:o===0?0:1,d=document.createElement('div');document.querySelectorAll('.epi.'+(a?'r':'m')).forEach(e=>e.remove());d.className=`epi ${a?'r':'m'} ${EPI.z(k)}`;d.setAttribute('aria-hidden','true');d.innerHTML=`<i></i><span><b>${CARDS[k].n}</b><small>${EPI.z(k)==='p'?'Prismática':'Legendaria'}</small></span>`;const c=epiLienzo();V.icon(c,k,o);d.append(c);$('bw').append(d);setTimeout(()=>d.remove(),1500);return true}
/* fase 0: cayendo (b de 0 a 1) · fase 1: toca el suelo · fase 2: hechizo prismático */
V.epica=(fase,k,o,x,z,b,dt)=>{const r=EPI.z(k);if(!r)return;const[c1,c2]=EPI.c[r],q=COL[o],C1=Fx.rgb(c1),C2=Fx.rgb(c2);
 if(fase===2){if(epiCartel(k,o))snd('epica',k);return}
 if(fase===0){const f=1-b;Fx.q(Fx.SUAVE,x,.3,z,.8+b*3,.8+b*3,0,[.04,.03,.1],.25+b*.45,0,1);Fx.q(Fx.MAGIA,x,.34,z,4.4-b*1.4,4.4-b*1.4,b*3,C1,.25+b*.7,1,1);if(V.calm)return;
  Fx.q(Fx.SUAVE,x,4.6,z,1.3+f*.9,11,0,C1,.75*Math.min(1,b*4),1);Fx.q(Fx.SUAVE,x,4.6,z,.5+f*.4,11,0,C2,.8*Math.min(1,b*4),1);
  if(dt>0&&Math.random()<(V.low?.3:.9)){const a=Fx.ale(0,Math.PI*2);Fx.p({k:Fx.CHISPA,x:x+Math.cos(a)*1.7,y:.4,z:z+Math.sin(a)*1.7,vx:-Math.cos(a)*3.4,vz:-Math.sin(a)*3.4,vy:Fx.ale(1,3),s0:.6,s1:.1,l:.4,vr:6,c:'#ffffff',c2:Math.random()<.5?c1:c2,luz:1})}return}
 const nueva=epiCartel(k,o),n=V.low?8:18,g=r==='p'?1.25:1;if(mode==='play')snd('epica',k);
 Fx.p({k:Fx.MANCHA,x,y:.287,z,s0:.5,s1:4.6*g,l:.8,c:q.m,a:.9,suelo:1,r:Fx.ale(0,6)});Fx.p({k:Fx.MANCHA,x,y:.29,z,s0:.3,s1:2.9*g,l:.6,c:q.l,a:.85,suelo:1,r:Fx.ale(0,6)});Fx.onda(x,z,2.5*g,c1,.45,1);
 if(V.calm)return;Fx.onda(x,z,1.7*g,c2,.6,.8);Fx.destello(x,.9,z,3*g,c1,.2);
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Fx.ale(-.2,.2),v=Fx.ale(3,6.4)*g;Fx.p({k:Fx.MANCHA,x,y:.7,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:Fx.ale(3,7),g:16,fr:.8,s0:Fx.ale(.35,.7),s1:.2,l:Fx.ale(.45,.8),r:a,vr:6,c:i%3?q.m:q.l,c2:q.m});if(i%2)Fx.p({k:Fx.CHISPA,x,y:1,z,vx:Math.cos(a)*v*1.2,vz:Math.sin(a)*v*1.2,vy:Fx.ale(1,4),g:6,fr:1,s0:.8,s1:.08,l:.55,vr:7,c:'#ffffff',c2:i%4>1?c1:c2,luz:1})}
 if(mode!=='play')return;G.shake=Math.max(G.shake||0,nueva?r==='p'?.34:.26:.16);
 /* golpe seco: el juego se clava un instante para los dos. En línea no, porque el reloj es compartido */
 const h=performance.now();if(!ctx.role&&h-EPI.q>900){EPI.q=h;V.parada=nueva?r==='p'?.24:.17:.06}
 if(nueva&&P.set.vib)try{navigator.vibrate?.(35)}catch{}};
