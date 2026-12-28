/* ================= Carrera relámpago =================
   Cinco corren a ver quién pinta antes 2.000 casillas. Tú sumas lo que pintes en cualquier partida; los otros cuatro son máquinas y avanzan
   solo cuando tú acabas una, así que no hay prisa ni reloj. Su paso se sortea al salir y no cambia según cómo vayas.
   P.rl={d día en que salió, y tus casillas, r [{k rival, b paso, t casillas, f vuelta en que llegó}], n partidas, p puesto final, c cobrado, x corridas de hoy} */
const RLM=2000,RLP=[0,{cofre:2,gem:15},{cofre:1,mon:120},{mon:150},{mon:80},{mon:50}],RLB=[300,350,392,432];
function rlP(){const r=P.rl;if(!r||typeof r!=='object'||!Array.isArray(r.r))P.rl={d:0,y:0,r:[],n:0,p:0,c:1,x:0,h:0};return P.rl}
const rlOn=()=>{const r=rlP();return r.r.length>0&&!r.p},rlCob=()=>{const r=rlP();return r.p>0&&!r.c},rlLibre=()=>!rlOn()&&!rlCob()&&rlP().h!==day();
function rlSale(){const r=rlP(),x=r.h===day()?r.x+1:1,b=shuf([...RLB]);P.rl={d:day(),y:0,r:shuf([...RK]).slice(0,4).map((k,i)=>({k,b:b[i],t:0,f:0})),n:0,p:0,c:0,x,h:day()};save()}
/* una vuelta: n casillas tuyas y otra partida de cada máquina. Termina al llegar tú, o si te quedas el último en pista */
function rlVuelta(n,rn=Math.random){const r=rlP();r.n++;r.y=Math.min(RLM,Math.round(r.y+n));for(const z of r.r)if(!z.f){z.t=Math.min(RLM,Math.round(z.t+z.b*(.65+rn()*.7)));if(z.t>=RLM)z.f=r.n}const an=r.r.filter(z=>z.f&&z.f<r.n).length,ya=r.r.filter(z=>z.f).length;if(r.y>=RLM)r.p=an+1;else if(ya>=4)r.p=5;return r}
const rlPos=()=>{const r=rlP();return r.p||1+r.r.filter(z=>z.f||z.t>r.y).length};
/* al acabar cualquier partida que cuente */
function rlFin(c){if(!rlOn()||c.type==='2p'||c.type==='pr')return;const n=Math.round(G.pl[0].bl);if(n<20)return;rlVuelta(n);c.rl=n}
const rlH=c=>{if(!c.rl)return'';const r=rlP(),p=rlPos();return`<div class="d2r rlr"><i class="bdr"></i><span><b>${r.p?p===1?'¡Has ganado la carrera!':`Carrera terminada: ${p}.º`:`Carrera: vas ${p}.º`}</b><small>${r.p?'Tu premio te espera en Modos':`${fmt(r.y)} de ${fmt(RLM)} casillas`}</small></span><b class="num">+${c.rl}</b></div>`};
function carrera(){const r=rlP(),on=rlOn(),fin=r.p>0&&!r.c;snd('ui');
 const L=[{k:null,t:r.y,yo:1},...r.r].sort((a,b)=>(b.t>=RLM)-(a.t>=RLM)||(a.yo?r.p||99:a.f||99)-(b.yo?r.p||99:b.f||99)||b.t-a.t),pr=p=>p.cofre!=null?`${COFRES[p.cofre].n}${p.gem?` y ${p.gem}${gem}`:''}${p.mon?` y ${coin}${p.mon}`:''}`:coin+p.mon,vi=!rlLibre()&&!on&&!fin&&r.x<2&&vidOk('carr');
 modal(`<h2>Carrera relámpago</h2><p class="don">${on?`Vas ${rlPos()}.º. Cada partida que acabes, los demás también corren.`:fin?r.p===1?'¡Primero! Menuda carrera.':`Has llegado ${r.p}.º`:`Pinta ${fmt(RLM)} casillas entre varias partidas antes que cuatro máquinas.`}</p>
 ${on||fin?`<div class="rlt">${L.map((z,i)=>`<div class="${z.yo?'yo':''}"><em>${i+1}</em><span class="rlc"><i style="width:${z.t/RLM*100}%"></i><u style="left:${z.t/RLM*100}%">${avc(z.yo?P.av:RV[z.k].av,z.yo?0:1,'',90)}</u></span><small>${z.yo?esc(P.name):RV[z.k].n}<b>${z.t>=RLM?'Meta':fmt(z.t)}</b></small></div>`).join('')}</div>`:''}
 <div class="rlp">${RLP.map((p,i)=>i?`<div class="${on&&rlPos()===i||fin&&r.p===i?'yo':''}"><b>${i}.º</b><span>${pr(p)}</span></div>`:'').join('')}</div>
 ${fin?'<button class="gold go" id="rlc">Cobrar</button>':on?'<button class="gold go" id="rlj">¡A pintar!</button>':rlLibre()?'<button class="gold go" id="rls">Salir a correr</button>':vi?'<button class="vd" id="rlv">▶ Otra carrera con un vídeo</button>':'<p>Mañana, otra carrera gratis.</p>'}
 <small class="pw">Los rivales son máquinas y solo avanzan cuando acabas una partida: no hay prisa. Vale cualquier modo menos las pruebas y dos en un móvil.</small>`,{cl:'lar'});
 if($('rlj'))$('rlj').onclick=()=>{close();jugar()};if($('rls'))$('rls').onclick=()=>{if(!rlLibre())return;rlSale();snd('go');carrera()};if($('rlv'))$('rlv').onclick=async()=>{if(rlOn()||!await vidPide('carr'))return;rlSale();snd('go');carrera()};
 if($('rlc'))$('rlc').onclick=()=>{const q=rlP();if(!rlCob())return;q.c=1;const p=RLP[q.p];daP(p);save();snd('level');if(cur==='inicio'||cur)tab(cur);if(p.cofre!=null)abrir(p.cofre,arenaDe(P.top),()=>{tab(cur);carrera()});else carrera()}}
