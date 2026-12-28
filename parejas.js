/* ================= Liga por parejas: la clasificación del 2 contra 2 =================
   Va aparte de las copas del 1 contra 1. Mismos rangos (competi.js), premios propios y temporada de un mes. Todas las cartas van a nivel 1.
   P.d2={s mes, p puntos, t mejor marca del mes, c rangos cobrados}. Nunca se baja del rango que ya tienes, solo dentro de él. */
const RAN2=[0,{mon:150},{gem:15,cofre:1},{com:3,cofre:2},{gem:40,cofre:2},{gem:50,cofre:3},{gem:100,cofre:3}];
function d2P(){const m=month(),d=P.d2;if(!d||!Array.isArray(d.c))P.d2={s:m,p:0,t:0,c:[]};else if(d.s!==m){const p=d.p<=200?d.p:200+Math.round((d.p-200)/2);P.d2={s:m,p,t:p,c:[]}}return P.d2}
const d2N=()=>{const r=d2P(),k=ranDe(r.t).i;let n=0;for(let i=1;i<=k;i++)if(!r.c.includes(i))n++;return n};
/* contra personas vale más. Entre amigos de la misma sala no hay puntos: si no, bastaría con turnarse para ganar */
const d2Per=c=>!(c.jug[1].maq&&c.jug[3].maq),d2Vale=c=>!(c.am&&d2Per(c));
const d2Da=(c,w)=>{if(!d2Vale(c)||w===2)return 0;const p=d2P().p;return w===0?d2Per(c)?30:20:-Math.min(d2Per(c)?20:10,p-RAN[ranDe(p).i].c)};
function d2Suma(c,w){const r=d2P(),a=ranDe(r.p),q=d2Da(c,w);r.p+=q;r.t=Math.max(r.t,r.p);c.d2=q;const b=ranDe(r.p),va=a.i*3+a.d,vb=b.i*3+b.d;tablaPon();return vb>va?`¡Subís a ${b.n} por parejas!`:vb<va?`Bajas a ${b.n} por parejas`:''}
/* salir a mitad cuenta como derrota */
function d2Sale(){if(ctx?.type==='duos'&&G&&G.over===null&&!(G.pre>0)){d2Suma(ctx,1);save()}}
const d2Aviso=()=>ctx?.type==='duos'&&d2Da(ctx,1)<0?` Pierdes ${-d2Da(ctx,1)} puntos de la liga por parejas.`:'';
const d2Res=c=>{if(c.d2===undefined)return'';const r=d2P(),k=ranDe(r.p);return`<div class="d2r">${escudo(k.i,k.d,38)}<span><b>${k.n}</b><small>${d2Vale(c)?`${fmt(r.p)} puntos por parejas`:'Entre amigos no hay puntos'}</small></span>${d2Vale(c)?`<b class="num">${c.d2>0?'+':''}${c.d2}</b>`:''}</div>`};
/* ---- ventana del competitivo: una pestaña por liga ---- */
let rkT=0;
const rkTabs=()=>`<div class="rkt" role="group" aria-label="Ligas"><button data-lt="0" aria-pressed="${!rkT}">1 contra 1${rsN()?`<b class="dot">${rsN()}</b>`:''}</button><button data-lt="1" aria-pressed="${!!rkT}">Parejas${d2N()?`<b class="dot">${d2N()}</b>`:''}</button></div>`,rkTabsPon=()=>$('modal').querySelectorAll('[data-lt]').forEach(b=>b.onclick=()=>{rkT=+b.dataset.lt;snd('ui');competi()});
let pjS=null,pjL=null;
function parejasOye(){if(!NUBE||pjS)return;pjS=NUBE.db.collection('tabla').orderBy('d','desc').limit(100).onSnapshot(s=>{pjL=s.docs.map(z=>{const x=z.data();return{id:z.id,n:(typeof x.n==='string'?x.n:'').slice(0,14)||'Jugador',av:CARDS[x.av]?x.av:'canon',t:Number.isFinite(x.d)?clamp(Math.floor(x.d),0,99999):0,s:x.s}}).filter(z=>z.s===month()&&z.t>0);const e=$('tbd');if(e){e.innerHTML=tablaH(pjL);paint(e)}},()=>{pjS=null})}
function ligaPj(){const r=d2P(),k=ranDe(r.p),m=ranDe(r.t).i;tablaPon();parejasOye();
 modal(`${rkTabs()}<div class="rkc">${escudo(k.i,k.d,120)}<h2>${k.n}</h2>${k.sig?`<div class="xpb"><i style="width:${clamp((r.p-k.ini)/(k.sig-k.ini),0,1)*100}%"></i></div><small>${fmt(r.p)} puntos · te faltan ${k.sig-r.p} para subir</small>`:`<small>${fmt(r.p)} puntos</small>`}</div><button class="gold go" id="rju">Buscar pareja</button><p class="don">Ganar suma 30 puntos contra personas y 20 contra máquinas. Perder resta 20 o 10, pero nunca bajas de rango. Quedan ${daysLeft()} días.</p>
 <h3 class="rz">Premios de esta temporada</h3><div class="rkl">${RAN.map((z,i)=>i?`<div class="clf ${i===m?'yo':''}">${escudo(i,2,40)}<span><b>${z.n}</b><small>Desde ${fmt(z.c)} puntos</small></span>${r.c.includes(i)?'<span class="tag p">Cobrado</span>':`<button data-rk="${i}" class="${i<=m?'gold':''}" ${i<=m?'':'disabled'}>${premR(RAN2[i])}</button>`}</div>`:'').reverse().join('')}</div>${NUBE?`<h3 class="rz">Los mejores por parejas</h3><div class="rkl" id="tbd">${tablaH(pjL)}</div>`:''}`,{cl:'rkm'});rkTabsPon();
 $('rju').onclick=()=>{close();cola2()};
 $('modal').querySelectorAll('[data-rk]').forEach(b=>b.onclick=()=>{const i=+b.dataset.rk,q=d2P(),p=RAN2[i];if(q.c.includes(i)||i>ranDe(q.t).i)return;q.c.push(i);daP(p);save();snd('level');head();if(p.cofre!=null)abrir(p.cofre,arenaDe(P.top),()=>{tab(cur);competi()});else competi()})}
